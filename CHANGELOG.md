# Changelog

## 1.2.0 — 2026-12-13

### Added
- Radio & airspace health cards: channel, width, TX power, noise floor, live/cumulative channel busy % (`iw survey dump`), DFS/CAC state, and `usteer` roaming peers.
- Extended station telemetry: TX retries %, TX failed, Wi-Fi standard / width / MIMO (`PHY`), expected throughput, per-chain signal, SNR, inactive time, auth/MFP/WME/powersave flags, session traffic, and live throughput delta (Mbps).
- Static IP and hostname resolution fallback via `ip neigh` / `/proc/net/arp`, UCI static hosts, `/etc/ethers`, IPv6 addresses, and a Private/Random MAC badge.
- Expandable device details with an inline SVG signal sparkline, 2-second Walk Test mode, local aliases/known-device markers, click-to-copy IP/MAC, and CSV/JSON export.
- **Events** tab reading `hostapd` logs directly from RAM (`logread`), with decoded IEEE 802.11 reason codes, flapping-device counter, wrong-password attempts, and DFS radar alerts.
- On-demand **Channel Scanner** tab with 2.4 / 5 / 6 GHz congestion bars, least-crowded channel recommendations, and neighbor AP table.
- Client actions under a separate `write` ACL: temporary disconnect/reconnect (`del_client`) and 802.11v band steering (`bss_transition_request`).
- Backend unit test suite (`tests/backend.sh`) and SHA-256 verification for downloaded release files.

### Fixed
- Filtered `iw dev` to AP interfaces (`AP` / `AP/VLAN`), ignoring `monitor`, `managed` (STA uplink), and `P2P-device` interfaces.
- Fixed multi-line channel parsing on Wi-Fi 7 MLO interfaces and UTF-8 `\xNN` SSID unescaping.
- Prevented `signal avg: 0 dBm` from overwriting valid `signal` readings and avoided 32-bit overflow on byte counters.
- Replaced per-station `awk` forks with a single-pass parser and custom `leasefile` lookup (picking newest lease by expiry).
- Fixed table sorting for empty hostnames/IPs, `Band / SSID`, and `Link / Traffic`, plus normalized MAC search and dark-theme signal contrast.
- Stopped registering a permanent 1-second LuCI poll loop while auto-refresh is disabled.
- Fixed LuCI menu cache cleanup (`/tmp/luci-indexcache*`, `/tmp/luci-modulecache`), rollback staging cleanup order, and empty backup folders on fresh installs.

## 1.1.0 — 2026-09-12

- Fixed one-line updates silently installing outdated files from the current directory.
- Fixed failed updates leaving a mixture of old and new files by preparing replacements and restoring previous files on failure.
- Fixed installer download failures incorrectly returning a successful exit status.

## 1.0.0

- Added the Wi-Fi Monitor page under Services in LuCI.
- Added current and recent connections, search, sorting and band filtering.
- Added manual and automatic refresh, counters and weak-signal highlighting.
- Added installation with backups and a removal script.
- Added documentation comparing Wi-Fi associations with DHCP leases.
