#!/bin/sh
set -eu

version=1.2.0
source_ref=v1.2.0
sha_wifi_monitor=3f90ef04162b29f5b69ba62aaed6fc701ee950554de354e0447b1ff7a98f8d90
sha_wifi_monitor_js=66c66c67366e391b4fe6930bba1b55dc4453ed56714666e88481646fe665f597
sha_menu_json=2f1967782175cc919fae0efa9d7bb55e297e73cdec1b30e7198127730130757a
sha_acl_json=a3cb9d1735057dd73211d5094d8644628227955c271af07af7b00ca0a4f14018

root=${DESTDIR:-}
mode=${1:-auto}
case "$mode" in auto|--download) ;; *) echo 'Usage: sh install.sh [--download]' >&2; exit 1;; esac

# DESTDIR supports installation checks in an isolated filesystem tree.
if [ -n "$root" ]; then
    case "$root" in /*) ;; *) echo 'DESTDIR must be absolute.' >&2; exit 1;; esac
    root=${root%/}
    [ -n "$root" ] || { echo 'Use an empty DESTDIR for live installation.' >&2; exit 1; }
else
    [ "$(id -u)" = 0 ] || { echo 'Run as root on the router.' >&2; exit 1; }
    for cmd in iw ubus; do
        command -v "$cmd" >/dev/null || { echo "Missing dependency: $cmd" >&2; exit 1; }
    done
    for file in /usr/share/libubox/jshn.sh /etc/init.d/rpcd /www/luci-static/resources/luci.js; do
        [ -f "$file" ] || { echo "Missing dependency: $file" >&2; exit 1; }
    done
    [ -d /www/luci-static/resources/view ] || { echo 'Missing LuCI view directory.' >&2; exit 1; }
fi

paths='/usr/libexec/rpcd/wifi-monitor
/www/luci-static/resources/view/wifi-monitor.js
/usr/share/luci/menu.d/luci-app-wifi-monitor.json
/usr/share/rpcd/acl.d/luci-app-wifi-monitor.json'
download_dir=''
backup=''
has_backup=false
transaction=false
restart_attempted=false

clear_luci_cache() {
    rm -rf /tmp/luci-indexcache /tmp/luci-indexcache.* /tmp/luci-modulecache
}

refresh_rpc() {
    clear_luci_cache
    /etc/init.d/rpcd restart || return 1
    for attempt in 1 2 3 4 5; do
        if ubus -S list wifi-monitor 2>/dev/null | grep -qx 'wifi-monitor'; then return 0; fi
        sleep 1
    done
    return 1
}

expected_sha() {
    case "$1" in
        wifi-monitor) printf '%s' "$sha_wifi_monitor" ;;
        wifi-monitor.js) printf '%s' "$sha_wifi_monitor_js" ;;
        luci-app-wifi-monitor.json) printf '%s' "$sha_menu_json" ;;
        acl-wifi-monitor.json) printf '%s' "$sha_acl_json" ;;
        *) return 1 ;;
    esac
}

verify_sha256() {
    command -v sha256sum >/dev/null 2>&1 || return 0
    expected=$(expected_sha "$1") || return 1
    actual=$(sha256sum "$2" | awk '{print $1}')
    [ "$actual" = "$expected" ] || { echo "Checksum mismatch: $1" >&2; return 1; }
}

finish() {
    result=$?
    trap - EXIT HUP INT TERM
    # Free staged files before rollback so restoration can succeed on tight flash.
    for target in $paths; do
        rm -f "$root$target.wifi-monitor-$$" 2>/dev/null || true
    done
    if [ "$transaction" = true ]; then
        echo 'Installation failed; restoring the previous files.' >&2
        rollback_failed=false
        for target in $paths; do
            # Only destinations whose replacement was attempted need restoring.
            [ -f "$backup/changed$target" ] || continue
            if [ -f "$backup/original$target" ]; then
                if ! cp -p "$backup/original$target" "$root$target"; then rollback_failed=true; fi
            elif ! rm -f "$root$target"; then rollback_failed=true
            fi
        done
        if [ "$restart_attempted" = true ]; then
            clear_luci_cache || true
            if ! /etc/init.d/rpcd restart; then rollback_failed=true; fi
        fi
        if [ "$rollback_failed" = true ]; then
            echo "Automatic restoration was incomplete. Restore files from: $backup/original" >&2
        else
            echo 'Previous files restored.' >&2
        fi
        [ "$result" -ne 0 ] || result=1
    fi
    if [ -n "$backup" ]; then
        rm -rf "$backup/changed" 2>/dev/null || true
        if [ "$has_backup" = false ]; then
            rm -rf "$backup" 2>/dev/null || true
            rmdir "$root/root/wifi-monitor-backups" 2>/dev/null || true
        fi
    fi
    if [ -n "$download_dir" ]; then
        rm -rf "$download_dir" 2>/dev/null || true
    fi
    exit "$result"
}
trap finish EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

src=''
# A shell reading stdin has no installation directory. Never use its cwd.
if [ "$mode" = auto ]; then
    case "$0" in
        sh|ash|dash|bash|*/sh|*/ash|*/dash|*/bash|-*) ;;
        *)
            if [ -f "$0" ]; then
                candidate=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
                if [ -f "$candidate/VERSION" ] && [ "$(cat "$candidate/VERSION")" = "$version" ]; then
                    src=$candidate
                fi
            fi
            ;;
    esac
fi
if [ -z "$src" ]; then
    command -v wget >/dev/null || { echo 'Missing dependency: wget' >&2; exit 1; }
    download_dir=$(mktemp -d /tmp/wifi-monitor.XXXXXX)
    mkdir -p "$download_dir/files"
    base="https://raw.githubusercontent.com/numbereleven-a/OpenWrt-WiFi-Monitor/$source_ref/files"
    for name in wifi-monitor wifi-monitor.js luci-app-wifi-monitor.json acl-wifi-monitor.json; do
        wget -O "$download_dir/files/$name" "$base/$name" || { echo "Failed to download: $name" >&2; exit 1; }
        verify_sha256 "$name" "$download_dir/files/$name"
    done
    src=$download_dir
fi
for name in wifi-monitor wifi-monitor.js luci-app-wifi-monitor.json acl-wifi-monitor.json; do
    [ -s "$src/files/$name" ] || { echo "Missing source: $name" >&2; exit 1; }
done
sh -n "$src/files/wifi-monitor"
backup="$root/root/wifi-monitor-backups/$(date +%Y%m%d-%H%M%S)-$$"
mkdir -p "$backup"

# Back up every destination and stage all replacements on their destination
# filesystems before changing any installed file.
for target in $paths; do
    name=${target##*/}
    case "$target" in */acl.d/*) name=acl-wifi-monitor.json;; esac
    mkdir -p "$root$(dirname "$target")" "$backup/changed$(dirname "$target")"
    if [ -e "$root$target" ]; then
        [ -f "$root$target" ] || { echo "Destination is not a file: $target" >&2; exit 1; }
        mkdir -p "$backup/original$(dirname "$target")"
        cp -p "$root$target" "$backup/original$target"
        has_backup=true
    fi
    cp "$src/files/$name" "$root$target.wifi-monitor-$$"
    case "$target" in /usr/libexec/rpcd/*) perm=755;; *) perm=644;; esac
    chmod "$perm" "$root$target.wifi-monitor-$$"
done
transaction=true
for target in $paths; do
    : > "$backup/changed$target"
    mv -f "$root$target.wifi-monitor-$$" "$root$target"
done
if [ -z "$root" ]; then
    restart_attempted=true
    refresh_rpc || { echo 'RPC registration failed.' >&2; exit 1; }
fi
transaction=false
if [ "$has_backup" = true ]; then
    printf 'Installed Wi-Fi Monitor %s. Backup: %s/original\n' "$version" "$backup"
else
    printf 'Installed Wi-Fi Monitor %s.\n' "$version"
fi
echo 'Open LuCI: Services -> Wi-Fi Monitor. Sign in again if necessary.'
