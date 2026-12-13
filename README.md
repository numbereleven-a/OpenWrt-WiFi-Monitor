# OpenWrt Wi-Fi Monitor

**English** | [Русский](README.ru.md)

**See who is connected to Wi-Fi right now, how healthy the radio airspace is, why clients disconnect, and which channel is cleanest — on one LuCI page.**

Wi-Fi Monitor adds **Services → Wi-Fi Monitor** to LuCI. It reads active AP radios and associated stations via `iw`, enriches them with IPv4/IPv6 addresses and hostnames from DHCP leases, neighbor/ARP tables, UCI static hosts and `/etc/ethers`, reads `hostapd` events directly from RAM (`logread`), and offers an on-demand channel congestion scanner — without a background daemon or flash writes. The interface follows the LuCI language and supports English and Russian.

[Installation](#installation) · [Features](#features) · [Why DHCP leases are not enough](#why-dhcp-leases-are-not-enough) · [Limitations](#limitations)

![Wi-Fi Monitor overview with counters, search, band filters and connected stations](docs/images/overview.png)

## Why DHCP leases are not enough

A DHCP lease answers **“which address was assigned to this device, and for how long is the lease valid?”** It does not prove that the device is currently associated with Wi-Fi. A phone may have left the network while its lease remains active, and the lease table can also contain wired clients.

Wi-Fi Monitor answers **“which stations does the Wi-Fi driver see now, how healthy is each link and channel, and what events happened recently?”** Associations come from `iw ... station dump`; DHCP, neighbor/ARP tables, UCI static hosts and `/etc/ethers` enrich each MAC with IPv4/IPv6 and hostname hints.

| Information | DHCP leases | Wi-Fi Monitor |
| --- | --- | --- |
| Assigned IP address and hostname | Yes | Yes, from DHCP, ARP/neighbor, UCI static hosts & `/etc/ethers` |
| Remaining lease time | Yes | Not displayed |
| Current Wi-Fi association | A lease does not guarantee it | Reported by the Wi-Fi driver (`AP` interfaces) |
| Duration of the current association | Lease time is different | Displayed as time online + idle time |
| Most recently connected stations | Cannot be determined reliably | Dedicated list ordered by connection time |
| Band, SSID, channel, signal & SNR | Not in the lease table | Displayed for every station and radio |
| PHY standard, width, MIMO & TX retries | Not in the lease table | Displayed when reported by the driver |
| Session traffic & live speed | Not in the lease table | Total bytes + live Mbps delta during refresh |
| Client with a manually configured IP | May be absent | Visible via Wi-Fi driver; IP resolved via ARP/neighbor |

### How is it more convenient than the standard Wi-Fi status?

LuCI already provides an **Associated Stations** table. Wi-Fi Monitor brings everyday troubleshooting tools together on one page:

- **Radio & airspace health:** channel, width, TX power, noise floor, channel busy % (airtime), DFS/CAC state and `usteer` peers.
- **Connection quality beyond dBm:** TX retries %, Wi-Fi 4/5/6/7 standard, width, MIMO streams, per-chain signal, SNR, session traffic and live throughput.
- **Walk Test & live SVG sparkline:** click any device for full details, a live signal chart and a 2-second pinned Walk Test mode.
- **RAM Wi-Fi event log:** inspect `hostapd` connects, disconnects, decoded IEEE 802.11 reason codes, flapping devices, wrong-password attempts and DFS radar alerts without touching flash storage.
- **On-demand channel scanner:** visualize 2.4 / 5 / 6 GHz overlap and congestion with least-crowded channel recommendations.
- **Quick client controls:** soft reconnect/kick, temporary 10-minute ban and 802.11v band steering under a separate `write` ACL.

## Features

- English and Russian interface selected automatically from the LuCI language, with light and dark theme support.
- Clickable KPI cards (total, 2.4 / 5 / dynamic 6 GHz, weak signal, high retries) that act as instant filters.
- Radio health cards with live/cumulative channel busy % (`iw survey dump`), noise floor, DFS/CAC status and `usteer` peer summary.
- Search by alias, hostname, IPv4/IPv6, MAC (colon, dash or bare hex), SSID, interface or PHY; stable sorting with missing values kept at the bottom.
- Private/Random MAC indicator, unauthorized-station badge, local MAC aliases/known-device markers, click-to-copy IP/MAC and CSV/JSON export.
- Expandable station drawer with inline SVG signal history graph, 2-second Walk Test mode and quick `disconnect` / `steer` actions.
- **Events** tab reading `hostapd` entries from RAM (`logread`) with flapping detection and human-readable reason codes.
- Manual **Channel Scanner** tab with 2.4 / 5 / 6 GHz congestion map and neighbor network table.
- Manual refresh and optional auto-refresh (2, 5, 10, 30 or 60 seconds). Auto-refresh is off by default, registers no poll loop while off, and pauses when the tab is hidden.
- Data is collected only when requested. There is no background daemon and no history written to flash storage.

## Recently connected

![Recently connected stations with connection time, name, IP, MAC, band and time online](docs/images/recent-connections.png)

The **Recently connected** table shows only stations that are still connected when the page is refreshed. For historical disconnects, flapping clients, wrong-password attempts and DFS radar alerts, open the **Events** tab, which reads the router's in-memory `logread` ring buffer.

## Compatibility

Tested on **OpenWrt 24.10.1 with LuCI and the mac80211 driver on MediaTek Filogic** (compatible with OpenWrt 23.05+ mac80211 setups). Some optional metrics (noise floor, airtime survey, per-chain signal, 802.11v steering, `usteer`) depend on driver/package support and degrade gracefully when unavailable.

Required components are LuCI, `rpcd`, `ubus`, `iw` and `/usr/share/libubox/jshn.sh` (`jshn`). Optional helpers used automatically when present: `ip`, `uci`, `logread`, `hostapd` ubus, `usteer` and `sha256sum`.

## Installation

Connect to the router over SSH as root and run one command:

```sh
(wm_installer=$(mktemp /tmp/wifi-monitor-install.XXXXXX) && trap 'rm -f "$wm_installer"' EXIT && wget -O "$wm_installer" https://raw.githubusercontent.com/numbereleven-a/OpenWrt-WiFi-Monitor/main/install.sh && sh "$wm_installer" --download)
```

The same command updates an existing installation, even when run from an old source directory. Download failures and SHA-256 checksum mismatches return a nonzero exit status. The installer downloads all four component files from its matching release tag, verifies checksums (when `sha256sum` is available), stages all replacements, backs up existing files, clears LuCI caches and restores previous files if replacement or RPC registration fails.

For a manual installation, download and unpack the complete source:

```sh
mkdir -p /tmp/wifi-monitor-install
cd /tmp/wifi-monitor-install
wget -O source.tar.gz https://github.com/numbereleven-a/OpenWrt-WiFi-Monitor/archive/refs/tags/v1.2.0.tar.gz
tar -xzf source.tar.gz
cd OpenWrt-WiFi-Monitor-1.2.0
sh install.sh
```

Open **Services → Wi-Fi Monitor**. The direct path relative to the router address is `/cgi-bin/luci/admin/services/wifi-monitor`.

If the menu item does not appear, sign out of LuCI and sign in again. If the browser shows an older page, force-refresh it.

The installer copies four files, clears LuCI's index/module cache and restarts `rpcd` to register the RPC methods. The current LuCI session may require a new sign-in. **The router and Wi-Fi are not rebooted or restarted.** Wireless and DHCP settings are not changed.

| File | Purpose |
| --- | --- |
| `/usr/libexec/rpcd/wifi-monitor` | Data collection and RPC methods (`status`, `events`, `scan`, `disconnect`, `steer`) |
| `/www/luci-static/resources/view/wifi-monitor.js` | LuCI view |
| `/usr/share/luci/menu.d/luci-app-wifi-monitor.json` | Menu entry |
| `/usr/share/rpcd/acl.d/luci-app-wifi-monitor.json` | Split `read` (monitoring) and `write` (client controls) ACL |

### Updating, sysupgrade and removing

To update, run the one-line command above or download the latest release and run `sh install.sh`. Existing files are backed up under `/root/wifi-monitor-backups/<timestamp>-<pid>/original/` (fresh installs leave no empty backup folder).

To keep Wi-Fi Monitor across firmware upgrades (`sysupgrade`), append the four installed file paths above to `/etc/sysupgrade.conf`.

To remove the component from the source directory:

```sh
sh uninstall.sh
```

Only the four component files are removed and RPC registration/LuCI cache are refreshed. Backups are preserved.

## Limitations

- **Online means the duration of the current Wi-Fi association**, not DHCP lease time or device uptime.
- **RX / TX link rates** are radio PHY rates, whereas **live speed** is computed from byte counter deltas between refreshes (requires at least two snapshots).
- **Signal uses `signal avg` (< 0 dBm)**, falling back to `signal` when `signal avg` is absent or `0`.
- **Channel scanning** on an active AP radio may briefly pause Wi-Fi traffic for 100–300 ms, so it only runs when you click **Scan now**.
- **Events tab** shows only what remains in the router's RAM `logread` ring buffer (`system.@system[0].log_size`).
- **802.11v band steering** requires `ieee80211k` and `ieee80211v` (`bss_transition`) enabled on the target AP interface and client support.
- **MAC randomization** may make the same device appear under a new MAC; locally administered addresses are labeled **Random MAC**.

## Verification

On the router:

```sh
ubus call wifi-monitor status
ubus call wifi-monitor events '{"limit":20}'
```

On a computer with Node.js and POSIX `sh`:

```sh
node --check files/wifi-monitor.js
node tests/view.cjs
sh tests/backend.sh
sh tests/install.sh
```

All tests use synthetic fixtures only.

Version: **1.2.0**. See the [release notes](docs/releases/v1.2.0.md).

## How it works

```text
LuCI page → ubus / rpcd → iw: AP radios, survey airtime, stations, on-demand scan
                       → DHCP leases + ip neigh/ARP + UCI hosts + /etc/ethers
                       → logread: in-memory hostapd Wi-Fi events
                       → hostapd / usteer ubus: DFS state, kick/ban, 802.11v steering
```

Each status refresh produces one snapshot used for summary cards, radio health, device tables, sparklines and live deltas. Search, filtering, sorting and export run in the browser.

OpenWrt references: [listing connected clients](https://openwrt.org/faq/how_to_get_a_list_of_connected_clients), [DHCP and DNS configuration](https://openwrt.org/docs/guide-user/base-system/dhcp), and the [standard LuCI station table source](https://github.com/openwrt/luci/blob/openwrt-24.10/modules/luci-mod-status/htdocs/luci-static/resources/view/status/include/60_wifi.js).

## License

Released under the [MIT License](LICENSE).

## ☕ Support development

If you find this project useful, you can support its continued development.

- **Boosty** — [boosty.to/numbereleven](https://boosty.to/numbereleven)
- **Telegram Wallet** — USDT on the TON network

![TON wallet QR code](.github/assets/TON.png)

~~~
UQCPR4mSZ_FgQ54Ng-0pHg8ZuBA3OtPQFccw9CKCyFGWBPFU
~~~

Thank you for your support!
