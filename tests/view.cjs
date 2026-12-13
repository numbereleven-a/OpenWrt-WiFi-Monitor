const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

// Synthetic fixtures only; no captured client data.
function makeSnapshot(overrides) {
  return Object.assign({
    timestamp: 1789110000,
    warning: '',
    radios: [
      { iface: 'demo1', bssid: 'aa:bb:cc:dd:ee:05', ssid: 'Demo-5G', band: '5', channel: 36, freq: 5180, width: 80, txpower: 20, noise: -92, active_ms: 100000, busy_ms: 22000, dfs_state: 'cac:30', clients: 2 },
      { iface: 'demo0', bssid: 'aa:bb:cc:dd:ee:02', ssid: 'Demo-2G', band: '2.4', channel: 6, freq: 2437, width: 20, txpower: 18, noise: -90, active_ms: 100000, busy_ms: 68000, dfs_state: '', clients: 1 }
    ],
    devices: [
      { hostname: 'Phone-Aster', ip: '192.168.50.42', ipv6: '', ip_source: 'dhcp', mac: '02:7a:91:3c:58:e4', iface: 'demo1', ssid: 'Demo-5G', band: '5', channel: 36, signal: -64, signal_chains: '-66,-68', noise: -92, snr: 28, duration: 2220, inactive_ms: 120, rx: 6, tx: 780, rx_bytes: 1000000, tx_bytes: 5000000, tx_packets: 1000, tx_retries: 200, tx_failed: 2, expected_mbps: 420.5, phy: 'Wi-Fi 6', width: 80, nss: 2, authorized: true, mfp: true, wme: true, powersave: false },
      { hostname: 'Tablet-Birch', ip: '192.168.50.87', ipv6: '', ip_source: 'arp', mac: '06:2d:b8:61:af:30', iface: 'demo0', ssid: 'Demo-2G', band: '2.4', channel: 6, signal: -56, signal_chains: '-56', noise: -90, snr: 34, duration: 2460, inactive_ms: 45000, rx: 26, tx: 1, rx_bytes: 500000, tx_bytes: 1000000, tx_packets: 500, tx_retries: 10, tx_failed: 0, expected_mbps: 18, phy: 'Wi-Fi 4', width: 20, nss: 1, authorized: true, mfp: false, wme: true, powersave: true },
      { hostname: '', ip: '', ipv6: 'fd00::99', ip_source: '', mac: '0a:94:5e:27:c1:68', iface: 'demo1', ssid: 'Demo-5G', band: '5', channel: 36, signal: -78, signal_chains: '', noise: -92, snr: 14, duration: null, inactive_ms: null, rx: null, tx: null, rx_bytes: null, tx_bytes: null, tx_packets: null, tx_retries: null, tx_failed: null, expected_mbps: null, phy: '', width: null, nss: null, authorized: false, mfp: null, wme: null, powersave: null }
    ],
    usteer: [{ node: 'ap2#phy1', ssid: 'Demo-5G', freq: 5180, clients: 4, load: 12 }]
  }, overrides || {});
}

class Element {
  constructor(tag, attrs, children) {
    this.tag = tag;
    this.attrs = attrs || {};
    this.style = {};
    this.className = this.attrs.class || '';
    this.value = this.attrs.value != null ? String(this.attrs.value) : '';
    this.disabled = !!this.attrs.disabled;
    this.children = Array.isArray(children) ? children : children == null ? [] : [children];
  }
  get textContent() { return text(this); }
  set textContent(v) { this.children = v === '' || v == null ? [] : [String(v)]; }
  replaceChildren(...children) { this.children = children; }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
}

function E(tag, attrs, children) { return new Element(tag, attrs, children); }
function all(root, pred) {
  if (!(root instanceof Element)) return [];
  return (pred(root) ? [root] : []).concat(root.children.flatMap(c => all(c, pred)));
}
function text(root) {
  if (!(root instanceof Element)) return root == null ? '' : String(root);
  return root.children.map(text).filter(s => s !== '').join(' ');
}
const tick = () => new Promise(r => setImmediate(r));
const source = fs.readFileSync(path.join(__dirname, '../files/wifi-monitor.js'), 'utf8');

function load(language, opts) {
  opts = opts || {};
  let snapshot = opts.snapshot || makeSnapshot();
  let eventsPayload = opts.events || {
    timestamp: 1789110000,
    events: [
      { time: 'Sun Dec 13 08:15:06 2026', type: 'dfs_radar', iface: 'demo1', mac: '', hostname: '', ip: '', reason: null, detail: 'DFS-RADAR-DETECTED freq=5260' },
      { time: 'Sun Dec 13 08:14:05 2026', type: 'psk_mismatch', iface: 'demo1', mac: '0a:94:5e:27:c1:68', hostname: '', ip: '', reason: null, detail: 'AP-STA-POSSIBLE-PSK-MISMATCH' },
      { time: 'Sun Dec 13 08:13:04 2026', type: 'deauth', iface: 'demo1', mac: '0a:94:5e:27:c1:68', hostname: '', ip: '', reason: 15, detail: 'deauthenticated reason=15' },
      { time: 'Sun Dec 13 08:12:00 2026', type: 'disconnect', iface: 'demo1', mac: '0a:94:5e:27:c1:68', hostname: '', ip: '', reason: 4, detail: 'AP-STA-DISCONNECTED' },
      { time: 'Sun Dec 13 08:11:00 2026', type: 'connect', iface: 'demo1', mac: '0a:94:5e:27:c1:68', hostname: '', ip: '', reason: null, detail: 'AP-STA-CONNECTED' }
    ]
  };
  let scanPayload = opts.scan || {
    timestamp: 1789110000,
    warning: '',
    networks: [
      { bssid: 'aa:bb:cc:dd:ee:02', ssid: 'Demo-2G', band: '2.4', channel: 6, freq: 2437, width: 20, signal: -40, security: 'WPA2/WPA3', own: true },
      { bssid: '10:22:33:44:55:01', ssid: 'Busy-1A', band: '2.4', channel: 1, freq: 2412, width: 40, signal: -52, security: 'WPA2', own: false },
      { bssid: '10:22:33:44:55:02', ssid: 'Busy-6A', band: '2.4', channel: 6, freq: 2437, width: 20, signal: -55, security: 'WPA2', own: false },
      { bssid: '10:22:33:44:55:05', ssid: 'Neighbor-5G', band: '5', channel: 36, freq: 5180, width: 80, signal: -60, security: 'WPA3', own: false }
    ]
  };

  const counts = { status: 0, events: 0, scan: 0, disconnect: 0, steer: 0 };
  const rpcCalls = [];
  let failure = false, rawReject = false;
  const polls = [];
  const store = {};
  const localStorage = {
    getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); }
  };
  const doc = { hidden: false, documentElement: { lang: language } };

  const rpc = {
    declare: spec => async (...args) => {
      counts[spec.method] = (counts[spec.method] || 0) + 1;
      rpcCalls.push({ method: spec.method, args });
      if (spec.method === 'status') {
        if (rawReject) throw 'raw-network-failure';
        if (failure) throw new Error('Test failure');
        return snapshot;
      }
      if (spec.method === 'events') return eventsPayload;
      if (spec.method === 'scan') return scanPayload;
      if (spec.method === 'disconnect') return { ok: true };
      if (spec.method === 'steer') return { ok: true };
      return {};
    }
  };
  const poll = {
    add: (fn, interval) => { polls.push({ fn, interval }); },
    remove: fn => {
      const idx = polls.findIndex(p => p.fn === fn);
      if (idx !== -1) polls.splice(idx, 1);
    }
  };
  const L = {
    env: { lang: language },
    hasViewPermission: () => opts.canWrite !== false
  };

  const page = new Function('view', 'rpc', 'poll', 'E', 'document', 'L', 'navigator', 'localStorage', source)(
    { extend: x => x }, rpc, poll, E, doc, L, { language }, localStorage
  );
  return {
    page, counts, rpcCalls, polls, doc, store,
    set snapshot(v) { snapshot = v; },
    set failure(v) { failure = v; },
    set rawReject(v) { rawReject = v; }
  };
}

async function testEnglishCoreAndFixes() {
  const app = load('en');
  const root = app.page.render();
  await tick();

  // No polling registered when Auto-refresh is Off
  assert.equal(app.polls.length, 0, 'Must not register poll callback when Auto-refresh is Off');

  const rendered = text(root);
  assert.match(rendered, /Wi-Fi Monitor/);
  assert.ok(all(root, e => e.tag === 'a' && e.attrs.href === 'https://github.com/numbereleven-a/OpenWrt-WiFi-Monitor').length === 1, 'GitHub link must be present');
  assert.match(rendered, /Total 3/);
  assert.match(rendered, /2\.4 GHz 1/);
  assert.match(rendered, /5 GHz 2/);
  assert.doesNotMatch(rendered, /6 GHz 0/, '6 GHz summary card should stay hidden when count is 0');
  assert.match(rendered, /Weak signal.*1/);
  assert.match(rendered, /High retries.*1/);
  assert.match(rendered, /Radio & Airspace Health/);
  assert.match(rendered, /DFS scanning \(30 s\)/);
  assert.match(rendered, /Busy: 22%/);
  assert.match(rendered, /Roaming peers \(usteer\)/);
  assert.match(rendered, /Wi-Fi 6 · 80M · 2×2/);
  assert.match(rendered, /Retries 20\.0%/);
  assert.match(rendered, /SNR 28 dB/);
  assert.match(rendered, /Random MAC/);
  assert.match(rendered, /ARP/);
  assert.match(rendered, /Unauth/);

  // Normalized MAC search (dash and bare hex)
  const search = all(root, e => e.attrs.type === 'search' && e.attrs['aria-label'] === 'Search devices')[0];
  search.attrs.input({ target: { value: '02-7A-91-3C-58-E4' } });
  assert.match(text(root), /Connected devices · 1/);
  search.attrs.input({ target: { value: '027a913c58e4' } });
  assert.match(text(root), /Connected devices · 1/);
  search.attrs.input({ target: { value: 'no-such-device' } });
  assert.match(text(root), /No devices match the selected filters/);
  search.attrs.input({ target: { value: '' } });

  // Sorting: empty hostname & IP must stay at bottom in BOTH ascending and descending order
  const sortDevice = () => all(root, e => e.tag === 'button' && e.attrs.class === 'wm-sort' && text(e).startsWith('Device'))[0];
  sortDevice().attrs.click(); // asc
  let tbody = all(root, e => e.tag === 'tbody')[0];
  assert.match(text(tbody.children[0]), /Phone-Aster/);
  assert.match(text(tbody.children[2]), /0a:94:5e:27:c1:68/, 'Empty hostname must stay at bottom (asc)');
  sortDevice().attrs.click(); // desc
  tbody = all(root, e => e.tag === 'tbody')[0];
  assert.match(text(tbody.children[0]), /Tablet-Birch/);
  assert.match(text(tbody.children[2]), /0a:94:5e:27:c1:68/, 'Empty hostname must stay at bottom (desc)');

  // Sorting by Link / Traffic uses max(tx, rx), not idle rx
  const sortLink = () => all(root, e => e.tag === 'button' && e.attrs.class === 'wm-sort' && text(e).startsWith('Link / Traffic'))[0];
  sortLink().attrs.click(); // asc: Tablet-Birch (26) < Phone-Aster (780), null at bottom
  tbody = all(root, e => e.tag === 'tbody')[0];
  assert.match(text(tbody.children[0]), /Tablet-Birch/);
  assert.match(text(tbody.children[1]), /Phone-Aster/);
  assert.match(text(tbody.children[2]), /0a:94:5e:27:c1:68/);

  // Clickable KPI card filters Weak signal
  const weakCard = all(root, e => e.tag === 'button' && e.attrs.class && e.attrs.class.includes('wm-card') && text(e).includes('Weak signal'))[0];
  weakCard.attrs.click();
  assert.match(text(root), /Connected devices · 1/);
  weakCard.attrs.click(); // toggle off
  assert.match(text(root), /Connected devices · 3/);

  // Auto-refresh registers and removes poll properly
  const autoSelect = all(root, e => e.attrs['aria-label'] === 'Auto-refresh')[0];
  autoSelect.attrs.change({ target: { value: '10' } });
  assert.equal(app.polls.length, 1);
  assert.equal(app.polls[0].interval, 10);
  autoSelect.attrs.change({ target: { value: '0' } });
  assert.equal(app.polls.length, 0);

  // Second refresh computes live throughput delta & live airtime delta + 6 GHz dynamic card
  const snap2 = makeSnapshot({ timestamp: 1789110010 });
  snap2.radios[0].active_ms = 110000;
  snap2.radios[0].busy_ms = 27000; // 5000 / 10000 = 50% live busy
  snap2.devices[0].tx_bytes = 5000000 + 12500000; // +12.5 MB in 10s = 10.0 Mbps
  snap2.devices.push({
    hostname: 'Laptop-6E', ip: '192.168.50.60', ipv6: '', ip_source: 'dhcp', mac: '22:33:44:55:66:77',
    iface: 'demo2', ssid: 'Demo-6G', band: '6', channel: 37, signal: -58, signal_chains: '-58',
    noise: -94, snr: 36, duration: 100, inactive_ms: 10, rx: 1200, tx: 2400,
    rx_bytes: 1000, tx_bytes: 2000, tx_packets: 100, tx_retries: 1, tx_failed: 0,
    expected_mbps: 1500, phy: 'Wi-Fi 7', width: 160, nss: 2, authorized: true, mfp: true, wme: true, powersave: false
  });
  app.snapshot = snap2;
  const refreshBtn = all(root, e => e.tag === 'button' && e.attrs.class === 'cbi-button cbi-button-apply' && text(e) === 'Refresh')[0];
  await Promise.all([refreshBtn.attrs.click(), refreshBtn.attrs.click()]);
  assert.equal(app.counts.status, 2, 'Concurrent refreshes share one request');
  assert.match(text(root), /6 GHz 1/, 'Dynamic 6 GHz card appears when 6 GHz clients exist');
  assert.match(text(root), /Busy: 50%/, 'Live airtime delta computed');
  assert.match(text(root), /↓ 10\.0 \/ ↑ 0 Mbps/, 'Live throughput delta computed');

  // Expand detail drawer, save alias, start/stop Walk Test, kick & steer
  const expandBtn = all(root, e => e.tag === 'button' && e.attrs.class === 'wm-expand')[0];
  expandBtn.attrs.click();
  assert.ok(all(root, e => e.tag === 'svg').length >= 1, 'SVG sparkline rendered in detail drawer');
  const aliasInput = all(root, e => e.attrs.class === 'wm-alias-input')[0];
  aliasInput.value = 'My Kitchen Sensor';
  const saveAliasBtn = all(root, e => e.tag === 'button' && text(e) === 'Save')[0];
  saveAliasBtn.attrs.click();
  assert.match(text(root), /My Kitchen Sensor/);

  const walkBtn = all(root, e => e.tag === 'button' && text(e) === 'Walk Test (2s)')[0];
  walkBtn.attrs.click();
  assert.equal(app.polls.length, 1);
  assert.equal(app.polls[0].interval, 2, 'Walk Test enables 2s polling');
  assert.match(text(root), /Stop Walk Test/);
  const stopWalkBtn = all(root, e => e.tag === 'button' && text(e) === 'Stop Walk Test')[0];
  stopWalkBtn.attrs.click();
  assert.equal(app.polls.length, 0, 'Stopping Walk Test restores previous Off interval');

  const kickBtn = all(root, e => e.tag === 'button' && text(e) === 'Reconnect (5s)')[0];
  await kickBtn.attrs.click();
  await tick();
  assert.equal(app.counts.disconnect, 1);

  const steerBtn = all(root, e => e.tag === 'button' && text(e).startsWith('Steer →'))[0];
  await steerBtn.attrs.click();
  await tick();
  assert.equal(app.counts.steer, 1);

  // Error handling: null response, raw string rejection, warning spacing
  app.snapshot = null;
  await refreshBtn.attrs.click();
  assert.match(all(root, e => e.attrs.role === 'status')[0].textContent, /Invalid response from the router/);

  app.rawReject = true;
  await refreshBtn.attrs.click();
  assert.match(all(root, e => e.attrs.role === 'status')[0].textContent, /raw-network-failure/);
  app.rawReject = false;

  app.snapshot = makeSnapshot({ warning: 'demo1', devices: [] });
  await refreshBtn.attrs.click();
  assert.equal(all(root, e => e.attrs.role === 'status')[0].textContent, 'Could not read interfaces: demo1');
}

async function testEventsAndScanner() {
  const app = load('en');
  const root = app.page.render();
  await tick();

  // Switch to Events tab -> auto-loads events
  const eventsTab = all(root, e => e.tag === 'button' && e.attrs.class && e.attrs.class.includes('wm-tab') && text(e) === 'Events')[0];
  eventsTab.attrs.click();
  await tick();
  assert.equal(app.counts.events, 1);
  const evText = text(root);
  assert.match(evText, /Flapping devices.*1/);
  assert.match(evText, /Wrong password attempts 1/);
  assert.match(evText, /DFS \/ Radar events 1/);
  assert.match(evText, /#15: 4-way handshake timeout/);

  // Switch to Channel Scanner -> must NOT auto-scan
  const scanTab = all(root, e => e.tag === 'button' && e.attrs.class && e.attrs.class.includes('wm-tab') && text(e) === 'Channel Scanner')[0];
  scanTab.attrs.click();
  await tick();
  assert.equal(app.counts.scan, 0, 'Channel scanner must only run on explicit button click');

  const scanBtn = all(root, e => e.tag === 'button' && text(e) === 'Scan now')[0];
  await scanBtn.attrs.click();
  await tick();
  assert.equal(app.counts.scan, 1);
  const scanText = text(root);
  assert.match(scanText, /Recommended channel: 11/, 'Must recommend channel 11 when channels 1 and 6 are busy');
  assert.match(scanText, /Neighbor networks · 4/);
  assert.match(scanText, /Busy-1A/);
  assert.match(scanText, /Own/);
}

async function testRussian() {
  const app = load('ru', { canWrite: false });
  const root = app.page.render();
  await tick();
  const rendered = text(root);
  assert.match(rendered, /Wi-Fi монитор/);
  assert.match(rendered, /Состояние радиомодулей и эфира/);
  assert.match(rendered, /Всего 3/);
  assert.match(rendered, /2,4 ГГц 1/);
  assert.match(rendered, /5 ГГц 2/);
  assert.match(rendered, /Подключённые устройства/);
  assert.match(rendered, /Недавно подключившиеся/);
  assert.match(rendered, /Приватный MAC/);

  // Read-only ACL hides disconnect/steer buttons
  const expandBtn = all(root, e => e.tag === 'button' && e.attrs.class === 'wm-expand')[0];
  expandBtn.attrs.click();
  assert.equal(all(root, e => e.tag === 'button' && text(e) === 'Переподключить (5с)').length, 0);

  // Russian events tab & decoded reason code
  const eventsTab = all(root, e => e.tag === 'button' && e.attrs.class && e.attrs.class.includes('wm-tab') && text(e) === 'События')[0];
  eventsTab.attrs.click();
  await tick();
  assert.match(text(root), /Таймаут 4-way handshake/);
}

(async () => {
  await testEnglishCoreAndFixes();
  await testEventsAndScanner();
  await testRussian();
  console.log('PASS: English & Russian UI, sorting fixes, polling lifecycle, live throughput/airtime deltas, 6 GHz card, detail drawer, SVG sparkline, Walk Test, client actions, read-only ACL, events log, channel scanner');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
