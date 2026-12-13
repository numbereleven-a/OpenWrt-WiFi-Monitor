#!/bin/sh
set -eu

src=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

mkdir -p "$work/bin"

cat > "$work/dhcp.leases" <<'EOF'
1789111000 02:7a:91:3c:58:e4 192.168.50.10 Old-Lease 01:02:7a:91:3c:58:e4
1789120000 02:7a:91:3c:58:e4 192.168.50.42 Phone-Aster 01:02:7a:91:3c:58:e4
1789115000 06:2d:b8:61:af:30 192.168.50.87 * 01:06:2d:b8:61:af:30
EOF

cat > "$work/ethers" <<'EOF'
# synthetic ethers
06:2d:b8:61:af:30 Tablet-Birch
EOF

cat > "$work/arp" <<'EOF'
IP address       HW type     Flags       HW address            Mask     Device
192.168.50.99    0x1         0x2         0a:94:5e:27:c1:68     *        br-lan
192.168.50.101   0x1         0x0         00:00:00:00:00:00     *        br-lan
EOF

cat > "$work/bin/uci" <<'EOF'
#!/bin/sh
if [ "$1" = '-q' ] && [ "$2" = 'get' ]; then
    exit 1
fi
if [ "$1" = 'show' ] && [ "$2" = 'dhcp' ]; then
    cat <<'OUT'
dhcp.@host[0]=host
dhcp.@host[0].name='Camera-Static'
dhcp.@host[0].mac='0a:94:5e:27:c1:68' '12:34:56:78:9a:bc'
dhcp.@host[0].ip='192.168.50.99'
OUT
    exit 0
fi
exit 1
EOF

cat > "$work/bin/ip" <<'EOF'
#!/bin/sh
if [ "$1" = 'neigh' ]; then
    cat <<'OUT'
192.168.50.99 dev br-lan lladdr 0a:94:5e:27:c1:68 REACHABLE
fd00::99 dev br-lan lladdr 0a:94:5e:27:c1:68 REACHABLE
fe80::1 dev br-lan lladdr 0a:94:5e:27:c1:68 STALE
192.168.50.200 dev br-lan FAILED
OUT
    exit 0
fi
exit 1
EOF

cat > "$work/bin/iw" <<'EOF'
#!/bin/sh
if [ "$1" = 'dev' ] && [ $# -eq 1 ]; then
    cat <<'OUT'
phy#1
	Unnamed/non-netdev interface
		wdev 0x1
		type P2P-device
	Interface phy1-ap0
		ifindex 12
		addr aa:bb:cc:dd:ee:05
		ssid \xd0\x94\xd0\xbe\xd0\xbc-5G
		type AP
		link 0:
			channel 36 (5180 MHz), width: 80 MHz, center1: 5210 MHz
			txpower 20.00 dBm
		link 1:
			channel 1 (2412 MHz), width: 20 MHz, center1: 2412 MHz
	Interface phy1-mon0
		ifindex 15
		type monitor
	Interface phy1-sta0
		ifindex 16
		type managed
		ssid Upstream-AP
		channel 44 (5220 MHz), width: 80 MHz
phy#0
	Interface phy0-ap0
		ifindex 11
		addr aa:bb:cc:dd:ee:02
		ssid Demo-2G
		type AP
		channel 6 (2437 MHz), width: 20 MHz, center1: 2437 MHz
		txpower 18.00 dBm
	Interface phy0-ap1
		ifindex 14
		addr aa:bb:cc:dd:ee:12
		ssid Broken-AP
		type AP
		channel 6 (2437 MHz), width: 20 MHz
OUT
    exit 0
fi

if [ "$1" = 'dev' ] && [ "$3" = 'survey' ] && [ "$4" = 'dump' ]; then
    if [ "$2" = 'phy1-ap0' ]; then
        cat <<'OUT'
Survey data from phy1-ap0
	frequency:			5180 MHz [in use]
	noise:				-92 dBm
	channel active time:		100000 ms
	channel busy time:		22000 ms
	channel receive time:		15000 ms
	channel transmit time:		5000 ms
OUT
    elif [ "$2" = 'phy0-ap0' ]; then
        cat <<'OUT'
Survey data from phy0-ap0
	frequency:			2437 MHz [in use]
	noise:				-90 dBm
	channel active time:		100000 ms
	channel busy time:		68000 ms
OUT
    fi
    exit 0
fi

if [ "$1" = 'dev' ] && [ "$3" = 'station' ] && [ "$4" = 'dump' ]; then
    case "$2" in
        phy1-ap0)
            cat <<'OUT'
Station 02:7a:91:3c:58:e4 (on phy1-ap0)
	inactive time:	120 ms
	rx bytes:	5368709120
	tx bytes:	10737418240
	tx packets:	10000
	tx retries:	2000
	tx failed:	5
	signal:  	-61 [-63, -65] dBm
	signal avg:	0 dBm
	tx bitrate:	1200.9 MBit/s 80MHz HE-MCS 11 HE-NSS 2 HE-GI 0
	rx bitrate:	866.7 MBit/s VHT-MCS 9 80MHz short GI VHT-NSS 2
	expected throughput:	642.5Mbps
	authorized:	yes
	authenticated:	yes
	associated:	yes
	WME/WMM:	yes
	MFP:		yes
	connected time:	2220 seconds
Station 0a:94:5e:27:c1:68 (on phy1-ap0)
	inactive time:	45000 ms
	signal:  	-75 dBm
	signal avg:	-74 dBm
	tx bitrate:	144.4 MBit/s MCS 15 20MHz
	authorized:	no
	connected time:	120 seconds
OUT
            exit 0
            ;;
        phy0-ap0)
            cat <<'OUT'
Station 06:2d:b8:61:af:30 (on phy0-ap0)
	inactive time:	500 ms
	rx bytes:	1048576
	tx bytes:	2097152
	tx packets:	500
	tx retries:	10
	tx failed:	0
	signal:  	-56 dBm
	signal avg:	-55 dBm
	tx bitrate:	144.4 MBit/s MCS 15 40MHz
	rx bitrate:	72.2 MBit/s MCS 7
	authorized:	yes
	MFP:		no
	connected time:	2460 seconds
OUT
            exit 0
            ;;
        phy0-ap1)
            exit 1
            ;;
    esac
fi

if [ "$1" = 'dev' ] && [ "$3" = 'scan' ]; then
    case "$2" in
        phy0-ap0)
            cat <<'OUT'
BSS aa:bb:cc:dd:ee:02(on phy0-ap0)
	freq: 2437
	signal: -42.00 dBm
	capability: ESS Privacy
	SSID: Demo-2G
	DS Parameter set: channel 6
	RSN:	 * Version: 1
		 * Authentication suites: PSK SAE
BSS 10:22:33:44:55:01(on phy0-ap0)
	freq: 2412
	signal: -62.00 dBm
	capability: ESS Privacy
	SSID: Neighbor-One
	DS Parameter set: channel 1
	HT operation:
		 * primary channel: 1
		 * secondary channel offset: above
	RSN:	 * Version: 1
		 * Authentication suites: PSK
OUT
            ;;
        phy1-ap0)
            cat <<'OUT'
BSS aa:bb:cc:dd:ee:05(on phy1-ap0)
	freq: 5180
	signal: -38.00 dBm
	capability: ESS Privacy
	SSID: \xd0\x94\xd0\xbe\xd0\xbc-5G
	VHT operation:
		 * channel width: 1 (80 MHz)
	RSN:	 * Version: 1
		 * Authentication suites: SAE
BSS 10:22:33:44:55:05(on phy1-ap0)
	freq: 5220
	signal: -70.00 dBm
	capability: ESS
	SSID: Open-Cafe
OUT
            ;;
    esac
    exit 0
fi
exit 1
EOF

cat > "$work/bin/ubus" <<'EOF'
#!/bin/sh
# Log calls for assertions
printf '%s\n' "$*" >> "$WM_UBUS_LOG"
# Strip -t N and -S flags
while [ $# -gt 0 ]; do
    case "$1" in
        -t) shift 2 ;;
        -S) shift ;;
        *) break ;;
    esac
done
if [ "$1" = 'list' ] && [ "$2" = 'usteer' ]; then
    echo 'usteer'
    exit 0
fi
if [ "$1" = 'call' ] && [ "$2" = 'usteer' ] && [ "$3" = 'remote_info' ]; then
    cat <<'OUT'
{
	"192.168.50.2#phy1-ap0": {
		"freq": 5180,
		"n_assoc": 4,
		"ssid": "Mesh-5G",
		"load": 18
	}
}
OUT
    exit 0
fi
if [ "$1" = 'call' ] && [ "$2" = 'hostapd.phy1-ap0' ] && [ "$3" = 'get_status' ]; then
    echo '{"state":"DFS","cac_time_left_seconds":42}'
    exit 0
fi
if [ "$1" = 'call' ] && [ "$2" = 'hostapd.phy1-ap0' ] && [ "$3" = 'rrm_nr_get_own' ]; then
    echo '{"value":["aa:bb:cc:dd:ee:05","Demo-5G","aabbccddee05ef190000802409"]}'
    exit 0
fi
if [ "$1" = 'call' ] && [ "$3" = 'del_client' ]; then
    echo '{}'
    exit 0
fi
if [ "$1" = 'call' ] && [ "$3" = 'bss_transition_request' ]; then
    echo '{}'
    exit 0
fi
exit 1
EOF

cat > "$work/bin/logread" <<'EOF'
#!/bin/sh
cat <<'OUT'
Sun Dec 13 08:10:01 2026 daemon.notice hostapd: phy1-ap0: AP-STA-CONNECTED 02:7a:91:3c:58:e4
Sun Dec 13 08:11:02 2026 daemon.info hostapd: phy1-ap0: STA 0a:94:5e:27:c1:68 IEEE 802.11: deauthenticated due to local deauth request reason=15
Sun Dec 13 08:12:03 2026 daemon.notice hostapd: phy1-ap0: AP-STA-POSSIBLE-PSK-MISMATCH 0a:94:5e:27:c1:68
Sun Dec 13 08:13:04 2026 daemon.notice hostapd: phy1-ap0: AP-STA-DISCONNECTED 0a:94:5e:27:c1:68
Sun Dec 13 08:14:05 2026 daemon.notice hostapd: phy1-ap0: BSS-TM-RESP 02:7a:91:3c:58:e4 status_code=0
Sun Dec 13 08:15:06 2026 daemon.warn hostapd: phy1-ap0: DFS-RADAR-DETECTED freq=5260
Sun Dec 13 08:16:07 2026 kern.info kernel: unrelated kernel line
OUT
EOF

chmod 755 "$work/bin/uci" "$work/bin/ip" "$work/bin/iw" "$work/bin/ubus" "$work/bin/logread"

export PATH="$work/bin:$PATH"
export WM_JSHN_SH="$src/tests/mocks/jshn.sh"
export WM_JSHN_STATE="$work/jshn-state.json"
export WM_JSHN_LOAD="$work/jshn-load.json"
export WM_DHCP_LEASES="$work/dhcp.leases"
export WM_ETHERS_FILE="$work/ethers"
export WM_ARP_FILE="$work/arp"
export WM_UBUS_LOG="$work/ubus.log"
: > "$WM_UBUS_LOG"

# 1. list
list_out=$(sh "$src/files/wifi-monitor" list)
node -e '
const assert = require("node:assert/strict");
const j = JSON.parse(process.argv[1]);
for (const m of ["status", "events", "scan", "disconnect", "steer"]) assert.ok(j[m], "missing method " + m);
' "$list_out"

# 2. status
status_out=$(sh "$src/files/wifi-monitor" call status)
node -e '
const assert = require("node:assert/strict");
const j = JSON.parse(process.argv[1]);
assert.equal(j.warning, "phy0-ap1", "warning must be trimmed with no leading space");
assert.equal(j.radios.length, 3, "only AP interfaces included (no monitor/managed/P2P)");
const r5 = j.radios.find(r => r.iface === "phy1-ap0");
assert.equal(r5.ssid, "Дом-5G", "UTF-8 SSID must be unescaped");
assert.equal(r5.channel, 36, "MLO must pick primary channel without crashing");
assert.equal(r5.width, 80);
assert.equal(r5.noise, -92);
assert.equal(r5.busy_ms, 22000);
assert.equal(r5.dfs_state, "cac:42");

assert.equal(j.devices.length, 3);
const phone = j.devices.find(d => d.mac === "02:7a:91:3c:58:e4");
assert.equal(phone.ip, "192.168.50.42", "must pick newest DHCP lease by expiry");
assert.equal(phone.hostname, "Phone-Aster");
assert.equal(phone.ip_source, "dhcp");
assert.equal(phone.signal, -61, "must ignore signal avg == 0 and fall back to signal");
assert.equal(phone.signal_chains, "-63,-65");
assert.equal(phone.snr, 31);
assert.equal(phone.phy, "Wi-Fi 6");
assert.equal(phone.width, 80);
assert.equal(phone.nss, 2);
assert.equal(phone.rx_bytes, 5368709120, "64-bit byte counter must not overflow int32");
assert.equal(phone.tx_bytes, 10737418240);
assert.equal(phone.tx_retries, 2000);
assert.equal(phone.expected_mbps, 642.5);
assert.equal(phone.authorized, true);
assert.equal(phone.mfp, true);

const cam = j.devices.find(d => d.mac === "0a:94:5e:27:c1:68");
assert.equal(cam.ip, "192.168.50.99", "static IP resolved via ip neigh");
assert.equal(cam.ip_source, "arp");
assert.equal(cam.ipv6, "fd00::99", "global/ULA IPv6 preferred over fe80::");
assert.equal(cam.hostname, "Camera-Static", "static hostname resolved from UCI multi-MAC host");
assert.equal(cam.authorized, false);
assert.equal(cam.phy, "Wi-Fi 4");
assert.equal(cam.nss, 2);

const tab = j.devices.find(d => d.mac === "06:2d:b8:61:af:30");
assert.equal(tab.hostname, "Tablet-Birch", "fallback hostname from /etc/ethers when DHCP is *");

assert.equal(j.usteer.length, 1);
assert.equal(j.usteer[0].clients, 4);
' "$status_out"

# 3. events
events_out=$(printf '{"limit":50}' | sh "$src/files/wifi-monitor" call events)
node -e '
const assert = require("node:assert/strict");
const j = JSON.parse(process.argv[1]);
assert.equal(j.events.length, 6, "must filter only hostapd Wi-Fi events");
assert.equal(j.events[0].type, "dfs_radar", "newest event first");
const psk = j.events.find(e => e.type === "psk_mismatch");
assert.equal(psk.mac, "0a:94:5e:27:c1:68");
assert.equal(psk.hostname, "Camera-Static");
const deauth = j.events.find(e => e.type === "deauth");
assert.equal(deauth.reason, 15);
const btm = j.events.find(e => e.type === "roam_btm");
assert.equal(btm.hostname, "Phone-Aster");
' "$events_out"

# 4. scan
scan_out=$(printf '{}' | sh "$src/files/wifi-monitor" call scan)
node -e '
const assert = require("node:assert/strict");
const j = JSON.parse(process.argv[1]);
assert.equal(j.networks.length, 4);
const own5 = j.networks.find(n => n.bssid === "aa:bb:cc:dd:ee:05");
assert.equal(own5.own, true);
assert.equal(own5.ssid, "Дом-5G");
assert.equal(own5.width, 80);
assert.equal(own5.security, "WPA3");
const n1 = j.networks.find(n => n.bssid === "10:22:33:44:55:01");
assert.equal(n1.own, false);
assert.equal(n1.width, 40);
assert.equal(n1.security, "WPA2");
const open = j.networks.find(n => n.bssid === "10:22:33:44:55:05");
assert.equal(open.security, "Open");
assert.equal(open.channel, 44);
' "$scan_out"

bad_scan=$(printf '{"iface":"phy1-ap0;id"}' | sh "$src/files/wifi-monitor" call scan)
node -e 'const assert = require("node:assert/strict"); assert.equal(JSON.parse(process.argv[1]).error, "Unknown Wi-Fi interface");' "$bad_scan"

# 5. disconnect & steer validation and execution
bad_mac=$(printf '{"iface":"phy1-ap0","mac":"not-a-mac"}' | sh "$src/files/wifi-monitor" call disconnect)
node -e 'const assert = require("node:assert/strict"); assert.equal(JSON.parse(process.argv[1]).error, "Invalid MAC address");' "$bad_mac"

ok_kick=$(printf '{"iface":"phy1-ap0","mac":"02:7A:91:3C:58:E4","ban_time":5000,"reason":5}' | sh "$src/files/wifi-monitor" call disconnect)
node -e 'const assert = require("node:assert/strict"); assert.equal(JSON.parse(process.argv[1]).ok, true);' "$ok_kick"

ok_steer=$(printf '{"iface":"phy0-ap0","mac":"06:2d:b8:61:af:30","target_iface":"phy1-ap0"}' | sh "$src/files/wifi-monitor" call steer)
node -e 'const assert = require("node:assert/strict"); assert.equal(JSON.parse(process.argv[1]).ok, true);' "$ok_steer"

no_nr=$(printf '{"iface":"phy1-ap0","mac":"02:7a:91:3c:58:e4","target_iface":"phy0-ap0"}' | sh "$src/files/wifi-monitor" call steer)
node -e 'const assert = require("node:assert/strict"); assert.match(JSON.parse(process.argv[1]).error, /802\.11k\/v/);' "$no_nr"

grep -q 'hostapd.phy1-ap0 del_client' "$WM_UBUS_LOG"
grep -q 'hostapd.phy0-ap0 bss_transition_request' "$WM_UBUS_LOG"

echo 'PASS: backend status (AP filter, MLO, UTF-8 SSID, signal avg=0 fallback, SNR, airtime, DFS, 64-bit bytes, DHCP/ARP/UCI/ethers/IPv6, usteer), events, scan, disconnect, steer'
