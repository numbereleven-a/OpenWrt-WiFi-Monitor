'use strict';
'require view';
'require rpc';
'require poll';

var callStatus = rpc.declare({ object: 'wifi-monitor', method: 'status', expect: {} });
var callEvents = rpc.declare({ object: 'wifi-monitor', method: 'events', params: ['limit'], expect: {} });
var callScan = rpc.declare({ object: 'wifi-monitor', method: 'scan', params: ['iface'], expect: {} });
var callDisconnect = rpc.declare({ object: 'wifi-monitor', method: 'disconnect', params: ['iface', 'mac', 'ban_time', 'reason'], expect: {} });
var callSteer = rpc.declare({ object: 'wifi-monitor', method: 'steer', params: ['iface', 'mac', 'target_iface'], expect: {} });

var luciLanguage = typeof L !== 'undefined' && L.env && L.env.lang;
var language = ((luciLanguage && luciLanguage !== 'auto' ? luciLanguage : '') ||
    (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) ||
    (typeof navigator !== 'undefined' && navigator.language) || 'en').toLowerCase();
var russian = language.indexOf('ru') === 0;

var ru = {
    'Wi-Fi Monitor': 'Wi-Fi монитор',
    'Current connections, radio health, signal quality, events and channel congestion.': 'Текущие подключения, состояние эфира, качество сигнала, события и загруженность каналов.',
    'Overview': 'Обзор',
    'Events': 'События',
    'Channel Scanner': 'Сканер каналов',
    'Refresh': 'Обновить',
    'Refreshing…': 'Обновление…',
    'Updated': 'Обновлено',
    'Auto-refresh': 'Автообновление',
    'Off': 'Выключено',
    '2 s (Walk Test)': '2 с (тест покрытия)',
    '5 seconds': '5 секунд',
    '10 seconds': '10 секунд',
    '30 seconds': '30 секунд',
    '60 seconds': '60 секунд',
    'Export CSV': 'Экспорт CSV',
    'Export JSON': 'Экспорт JSON',
    'Total': 'Всего',
    'Weak signal': 'Слабый сигнал',
    'High retries': 'Высокие повторы',
    'Radio & Airspace Health': 'Состояние радиомодулей и эфира',
    'Ch': 'Кан.',
    'Busy': 'Эфир',
    'Noise': 'Шум',
    'clients': 'кл.',
    'DFS scanning': 'DFS-сканирование',
    'DFS active': 'Режим DFS',
    'Roaming peers (usteer)': 'Соседние точки (usteer)',
    'Name, alias, IP, MAC, SSID or PHY': 'Имя, заметка, IP, MAC, SSID или PHY',
    'Search devices': 'Поиск устройств',
    'Band': 'Диапазон',
    'All bands': 'Все диапазоны',
    'Filter': 'Фильтр',
    'All clients': 'Все клиенты',
    'Weak signal only': 'Только слабый сигнал',
    'High retries only': 'Только высокие повторы',
    'Unknown / New': 'Незнакомые / Новые',
    'Recent': 'Недавние',
    'All': 'Все',
    'Connected devices': 'Подключённые устройства',
    'Recently connected': 'Недавно подключившиеся',
    'Only devices that are currently online. Connection time is shown in the browser time zone.': 'Только устройства, которые сейчас в сети. Время подключения показано в часовом поясе браузера.',
    'Connected': 'Подключился',
    'Device': 'Устройство',
    'Band / SSID': 'Диапазон / SSID',
    'Signal': 'Сигнал',
    'Quality / PHY': 'Качество / PHY',
    'Online': 'В сети',
    'Link / Traffic': 'Канал / Трафик',
    'Mbps': 'Мбит/с',
    'No devices match the selected filters.': 'Нет устройств по выбранным условиям.',
    'Invalid response from the router': 'Некорректный ответ роутера',
    'Unable to list Wi-Fi interfaces': 'Не удалось получить список Wi-Fi интерфейсов',
    'Unknown Wi-Fi interface': 'Неизвестный Wi-Fi интерфейс',
    'Invalid target Wi-Fi interface': 'Некорректный целевой Wi-Fi интерфейс',
    'Invalid MAC address': 'Некорректный MAC-адрес',
    'logread is unavailable': 'Команда logread недоступна',
    'hostapd rejected client disconnect': 'hostapd отклонил отключение клиента',
    '802.11k/v neighbor report is unavailable on the target interface': '802.11k/v neighbor report недоступен на целевом интерфейсе',
    '802.11v steering request failed': 'Запрос перевода 802.11v не выполнен',
    'Could not read interfaces:': 'Не удалось прочитать интерфейсы:',
    'Refresh error:': 'Ошибка обновления:',
    'Previous data remains on screen.': 'На экране предыдущие данные.',
    'Random MAC': 'Приватный MAC',
    'New': 'Новое',
    'Unauth': 'Не авторизован',
    'idle': 'простой',
    'Retries': 'Повторы',
    'Failed': 'Сбои',
    'Expected': 'Ожид. скорость',
    'Chains': 'Антенны',
    'Session traffic': 'Трафик за сессию',
    'Live speed': 'Текущая скорость',
    'Flags': 'Флаги',
    'Interface': 'Интерфейс',
    'Signal history (dBm)': 'История сигнала (dBm)',
    'Enable auto-refresh or click Refresh to collect more points.': 'Включите автообновление или нажмите «Обновить», чтобы накопить точки графика.',
    'Walk Test (2s)': 'Тест покрытия (2с)',
    'Stop Walk Test': 'Остановить тест',
    'Walk Test': 'Тест покрытия',
    'Device offline or disconnected': 'Устройство не в сети или отключилось',
    'Alias / note': 'Имя / заметка',
    'Save': 'Сохранить',
    'Known device': 'Известное',
    'Mark known': 'Отметить известным',
    'Reconnect (5s)': 'Переподключить (5с)',
    'Ban 10 min': 'Бан 10 мин',
    'Confirm ban?': 'Подтвердить бан?',
    'Cancel': 'Отмена',
    'Steer →': 'Перевести →',
    'DHCP Leases': 'DHCP-аренды',
    'Client disconnected.': 'Клиент отключён.',
    'Steering request sent.': 'Запрос перевода (802.11v) отправлен.',
    'Action failed:': 'Ошибка действия:',
    'Copied': 'Скопировано',
    'Click to copy': 'Нажмите, чтобы скопировать',
    'Details': 'Подробности',
    'RX / TX is the radio link rate reported by the router; live speed is calculated from byte deltas between refreshes. IPv4/IPv6 addresses combine DHCP leases, ARP/neighbor table and static hosts.': 'RX / TX — скорость радиоканала по данным роутера; текущая скорость рассчитывается по изменению счётчика байт между обновлениями. IPv4/IPv6 объединяют DHCP-аренды, таблицу ARP/соседей и статические записи.',
    'Wi-Fi Events (RAM log)': 'События Wi-Fi (из ОЗУ)',
    'Reads hostapd events directly from the in-memory logread ring buffer without writing to flash storage.': 'Читает события hostapd напрямую из кольцевого буфера logread в ОЗУ без записи на флеш-память.',
    'Load events': 'Загрузить события',
    'Loading…': 'Загрузка…',
    'Limit': 'Лимит',
    'Event type': 'Тип события',
    'All events': 'Все события',
    'Connections': 'Подключения',
    'Roaming': 'Роуминг',
    'Auth / Password': 'Авторизация / Пароль',
    'DFS / Radar': 'DFS / Радар',
    'Search events': 'Поиск по событиям',
    'Flapping devices (≥ 3 events)': 'Частые переподключения (≥ 3)',
    'Wrong password attempts': 'Попытки с неверным паролем',
    'DFS / Radar events': 'События DFS / Радар',
    'Time': 'Время',
    'Event': 'Событие',
    'Connected event': 'Подключение',
    'Disconnected event': 'Отключение',
    'Wrong password': 'Неверный пароль',
    'Deauth': 'Деавторизация',
    'Auth failed': 'Ошибка входа',
    'Roaming (802.11v)': 'Роуминг (802.11v)',
    'Roaming (802.11r)': 'Роуминг (802.11r)',
    'Radar detected': 'Обнаружен радар',
    'DFS CAC': 'DFS CAC',
    'No Wi-Fi events found in the current RAM log.': 'В текущем буфере ОЗУ событий Wi-Fi не найдено.',
    'Channel Scanner & Congestion': 'Сканер каналов и загруженность',
    'Runs on demand only. Scanning on an active AP interface may briefly interrupt Wi-Fi traffic for 100–300 ms.': 'Запускается только вручную. Сканирование на активном AP-интерфейсе может кратковременно прервать Wi-Fi на 100–300 мс.',
    'All radios': 'Все радиомодули',
    'Scan now': 'Сканировать',
    'Scanning…': 'Сканирование…',
    'Click "Scan now" to inspect nearby Wi-Fi networks and channel congestion.': 'Нажмите «Сканировать», чтобы оценить соседние Wi-Fi сети и загруженность каналов.',
    'Recommended channel:': 'Рекомендуемый канал:',
    'Current': 'Текущий',
    'Recommended': 'Рекомендуется',
    'Neighbor networks': 'Соседние сети',
    'Channel': 'Канал',
    'Width': 'Ширина',
    'Security': 'Защита',
    'Own': 'Своя',
    'Hidden SSID': 'Скрытый SSID',
    'No neighboring networks found.': 'Соседние сети не обнаружены.',
    'events': 'соб.',
    'APs': 'ТД'
};

var REASON_EN = {
    1: 'Unspecified reason',
    2: 'Previous auth no longer valid',
    3: 'Client leaving BSS',
    4: 'Inactivity timeout',
    5: 'AP unable to handle all clients',
    6: 'Class 2 frame from non-authenticated STA',
    7: 'Class 3 frame from non-associated STA',
    8: 'Client leaving (disassociated)',
    14: 'MIC failure',
    15: '4-way handshake timeout (wrong password?)',
    16: 'Group key handshake timeout',
    23: 'IEEE 802.1X authentication failed',
    34: 'Disassociated for low ACK / poor signal'
};

var REASON_RU = {
    1: 'Неуказанная причина',
    2: 'Предыдущая авторизация недействительна',
    3: 'Клиент сам отключился',
    4: 'Таймаут неактивности',
    5: 'Точка доступа перегружена / сброс',
    6: 'Кадр без аутентификации',
    7: 'Кадр без ассоциации',
    8: 'Клиент покинул сеть',
    14: 'Ошибка проверки MIC',
    15: 'Таймаут 4-way handshake (возможно, неверный пароль)',
    16: 'Таймаут обновления группового ключа',
    23: 'Ошибка аутентификации 802.1X',
    34: 'Отключён из-за потерь ACK / плохого сигнала'
};

var REPO_URL = 'https://github.com/numbereleven-a/OpenWrt-WiFi-Monitor';
var STORAGE_KEY = 'openwrt_wifi_monitor_v1';

function t(s) { return russian && ru[s] ? ru[s] : s; }

function reasonText(code) {
    if (code == null) return '';
    var map = russian ? REASON_RU : REASON_EN;
    return map[code] ? ('#' + code + ': ' + map[code]) : ('reason=' + code);
}

function bandLabel(band) {
    if (band === '2.4') return russian ? '2,4 ГГц' : '2.4 GHz';
    if (band === '5') return russian ? '5 ГГц' : '5 GHz';
    if (band === '6') return russian ? '6 ГГц' : '6 GHz';
    return '—';
}

function bandOrder(band) {
    if (band === '2.4') return 1;
    if (band === '5') return 2;
    if (band === '6') return 3;
    return 99;
}

function isRandomMac(mac) {
    if (!mac || mac.length < 2) return false;
    var first = parseInt(mac.slice(0, 2), 16);
    return !isNaN(first) && (first & 2) !== 0 && (first & 1) === 0;
}

function normalizeMacQuery(s) {
    return String(s || '').toLowerCase().replace(/[:\-\s.]/g, '');
}

function duration(s) {
    if (s == null || typeof s !== 'number' || !isFinite(s) || s < 0) return '—';
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    if (russian) return d ? d + ' д ' + h + ' ч' : h ? h + ' ч ' + m + ' мин' : m ? m + ' мин' : Math.floor(s) + ' с';
    return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + m + ' min' : m ? m + ' min' : Math.floor(s) + ' s';
}

function formatBytes(b) {
    if (b == null || typeof b !== 'number' || !isFinite(b) || b < 0) return '—';
    var units = russian ? ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'] : ['B', 'KB', 'MB', 'GB', 'TB'];
    var i = 0, val = b;
    while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
    return (i === 0 ? Math.round(val) : val >= 100 ? val.toFixed(0) : val.toFixed(1)) + ' ' + units[i];
}

function formatRate(mbps) {
    if (mbps == null || typeof mbps !== 'number' || !isFinite(mbps) || mbps < 0) return '—';
    if (mbps < 0.05) return '0';
    return mbps >= 100 ? mbps.toFixed(0) : mbps.toFixed(1);
}

function retryPct(d) {
    if (d.tx_retries == null || d.tx_packets == null || d.tx_packets <= 0) return null;
    return (d.tx_retries / d.tx_packets) * 100;
}

function signalClass(sig) {
    if (sig == null || typeof sig !== 'number') return '';
    if (sig >= -60) return 'wm-sig-good';
    if (sig >= -70) return 'wm-sig-warn';
    return 'wm-sig-bad';
}

function retryClass(pct) {
    if (pct == null) return '';
    if (pct >= 25) return 'wm-sig-bad';
    if (pct >= 10) return 'wm-sig-warn';
    return 'wm-sig-good';
}

function loadPrefs() {
    try {
        if (typeof localStorage === 'undefined') return {};
        var raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        return {};
    }
}

function savePrefs(prefs) {
    try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (e) {}
}

function svgEl(tag, attrs, children) {
    if (typeof document !== 'undefined' && typeof document.createElementNS === 'function') {
        var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        if (attrs) {
            Object.keys(attrs).forEach(function(k) { el.setAttribute(k, String(attrs[k])); });
        }
        if (children != null) {
            (Array.isArray(children) ? children : [children]).forEach(function(c) {
                if (c == null) return;
                el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
            });
        }
        return el;
    }
    return E(tag, attrs || {}, children || []);
}

function buildSparkline(points) {
    var w = 360, h = 84, padL = 34, padR = 10, padT = 8, padB = 14;
    var minY = -95, maxY = -30;
    function yFor(v) {
        var clamped = Math.max(minY, Math.min(maxY, v));
        return padT + ((maxY - clamped) / (maxY - minY)) * (h - padT - padB);
    }
    var innerW = w - padL - padR;
    var valid = points.filter(function(p) { return typeof p.signal === 'number'; });
    var nodes = [
        svgEl('line', { x1: padL, y1: yFor(-60), x2: w - padR, y2: yFor(-60), stroke: '#248746', 'stroke-opacity': '0.35', 'stroke-dasharray': '3,3' }),
        svgEl('line', { x1: padL, y1: yFor(-70), x2: w - padR, y2: yFor(-70), stroke: '#c43d3d', 'stroke-opacity': '0.4', 'stroke-dasharray': '3,3' }),
        svgEl('text', { x: 2, y: yFor(-60) + 3, fill: 'currentColor', 'font-size': '9', opacity: '0.65' }, '-60'),
        svgEl('text', { x: 2, y: yFor(-70) + 3, fill: 'currentColor', 'font-size': '9', opacity: '0.65' }, '-70')
    ];
    if (valid.length >= 2) {
        var coords = valid.map(function(p, idx) {
            var x = padL + (idx / (valid.length - 1)) * innerW;
            return x.toFixed(1) + ',' + yFor(p.signal).toFixed(1);
        }).join(' ');
        nodes.push(svgEl('polyline', { fill: 'none', stroke: '#3b82f6', 'stroke-width': '2', points: coords }));
    }
    if (valid.length >= 1) {
        var lastP = valid[valid.length - 1];
        var lastX = valid.length === 1 ? padL + innerW / 2 : w - padR;
        nodes.push(svgEl('circle', { cx: lastX.toFixed(1), cy: yFor(lastP.signal).toFixed(1), r: '3.5', fill: '#3b82f6' }));
    }
    return svgEl('svg', { viewBox: '0 0 ' + w + ' ' + h, 'class': 'wm-spark' }, nodes);
}

function copyText(value, el) {
    if (!value) return;
    function flash() {
        if (!el) return;
        var prev = el.title;
        el.title = t('Copied');
        el.setAttribute && el.setAttribute('data-copied', '1');
        setTimeout(function() {
            el.title = prev;
            el.removeAttribute && el.removeAttribute('data-copied');
        }, 1200);
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(flash).catch(function() {});
    }
}

function downloadBlob(filename, content, mime) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !document.createElement) return;
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
}

function csvCell(v) {
    var s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function cell(value, attrs) {
    return E('td', Object.assign({ 'class': 'td' }, attrs || {}), value == null || value === '' ? '—' : value);
}

function computeChannelAdvice(networks, radios) {
    var ownByBand = { '2.4': {}, '5': {}, '6': {} };
    (radios || []).forEach(function(r) {
        if (r.band && r.channel != null && ownByBand[r.band]) ownByBand[r.band][r.channel] = true;
    });
    var result = {};
    ['2.4', '5', '6'].forEach(function(band) {
        var nets = (networks || []).filter(function(n) { return n.band === band && n.channel != null; });
        var hasOwn = Object.keys(ownByBand[band]).length > 0;
        if (!nets.length && !hasOwn) return;

        var channels = [];
        if (band === '2.4') {
            for (var c = 1; c <= 13; c++) channels.push(c);
        } else {
            var chSet = {};
            (band === '5' ? [36, 40, 44, 48, 52, 56, 60, 64, 100, 104, 108, 112, 116, 132, 136, 140, 149, 153, 157, 161] : [1, 5, 9, 13, 17, 21, 33, 37, 49, 53]).forEach(function(x) { chSet[x] = true; });
            nets.forEach(function(n) { chSet[n.channel] = true; });
            Object.keys(ownByBand[band]).forEach(function(k) { chSet[Number(k)] = true; });
            channels = Object.keys(chSet).map(Number).sort(function(a, b) { return a - b; });
        }

        var stats = channels.map(function(ch) {
            var direct = 0, score = 0, maxRssi = null;
            nets.forEach(function(n) {
                if (n.own) return;
                var weight = 0;
                if (band === '2.4') {
                    var dist = Math.abs(n.channel - ch);
                    var span = (n.width && n.width >= 40) ? 4 : 2;
                    if (dist === 0) { direct++; weight = 1.0; }
                    else if (dist <= span) { weight = (span + 1 - dist) / (span + 1); }
                } else {
                    if (n.channel === ch) { direct++; weight = 1.0; }
                    else if (n.width && n.width >= 80 && Math.abs(n.channel - ch) <= 12) { weight = 0.45; }
                    else if (n.width && n.width >= 40 && Math.abs(n.channel - ch) <= 4) { weight = 0.5; }
                }
                if (weight > 0) {
                    var sigStrength = n.signal != null ? Math.max(0.15, (n.signal + 100) / 60) : 0.4;
                    score += weight * sigStrength * 100;
                    if (n.signal != null && (maxRssi == null || n.signal > maxRssi)) maxRssi = n.signal;
                }
            });
            return { channel: ch, direct: direct, score: Math.round(score), maxRssi: maxRssi, current: !!ownByBand[band][ch] };
        });

        var candidates = band === '2.4'
            ? stats.filter(function(s) { return s.channel === 1 || s.channel === 6 || s.channel === 11; })
            : stats.filter(function(s) { return band !== '5' || s.channel <= 48 || s.channel >= 149; });
        if (!candidates.length) candidates = stats;
        var best = candidates.slice().sort(function(a, b) { return a.score - b.score || a.direct - b.direct || a.channel - b.channel; })[0];
        result[band] = { stats: stats, recommended: best ? best.channel : null };
    });
    return result;
}

return view.extend({
    handleSaveApply: null, handleSave: null, handleReset: null,
    render: function() {
        var prefs = loadPrefs();
        var canWrite = typeof L === 'undefined' || typeof L.hasViewPermission !== 'function' || L.hasViewPermission();

        var data = null, busy = false, last = 0, activeTab = 'overview';
        var query = '', band = prefs.band || '', quickFilter = prefs.quickFilter || '';
        var sort = prefs.sort || 'duration', direction = prefs.direction === -1 ? -1 : 1;
        var limit = typeof prefs.limit === 'number' ? prefs.limit : 10;
        var interval = 0; // Auto-refresh is always off on initial page load unless user enables it
        var aliases = prefs.aliases && typeof prefs.aliases === 'object' ? prefs.aliases : {};
        var known = prefs.known && typeof prefs.known === 'object' ? prefs.known : {};

        var expandedMac = '', walkTestMac = '', confirmBanMac = '', prevIntervalBeforeWalk = 0;
        var prevSnapshot = null, historyByMac = {}, prevRadios = {};
        var pollFn = null;

        var eventsData = null, eventsBusy = false, eventsLimit = 150, eventsFilter = '', eventsQuery = '', eventsError = '';
        var scanData = null, scanBusy = false, scanIface = '', scanError = '';

        var summaryEl = E('div'), radioEl = E('div'), walkEl = E('div'), tablesEl = E('div');
        var messageEl = E('div', { 'class': 'wm-banner', role: 'status', style: 'display:none' });
        var stampEl = E('span', { 'class': 'wm-stamp' });
        var tabBarEl = E('div', { 'class': 'wm-tabs' });
        var overviewPane = E('div'), eventsPane = E('div', { style: 'display:none' }), scanPane = E('div', { style: 'display:none' });
        var intervalSelectEl, bandSelectEl, quickFilterEl;

        function persist() {
            savePrefs({
                band: band, quickFilter: quickFilter, sort: sort, direction: direction,
                limit: limit, aliases: aliases, known: known
            });
        }

        function setBanner(text, kind) {
            if (!text) {
                messageEl.textContent = '';
                messageEl.style.display = 'none';
                messageEl.className = 'wm-banner';
                return;
            }
            messageEl.textContent = text;
            messageEl.style.display = '';
            messageEl.className = 'wm-banner' + (kind ? ' wm-banner-' + kind : '');
        }

        function updatePoll(newInterval) {
            interval = Number(newInterval) || 0;
            if (pollFn && typeof poll.remove === 'function') {
                try { poll.remove(pollFn); } catch (e) {}
                pollFn = null;
            }
            if (interval > 0) {
                pollFn = function() {
                    if (!interval || (typeof document !== 'undefined' && document.hidden)) return;
                    if (Date.now() - last >= Math.max(500, interval * 1000 - 500)) return refresh();
                };
                poll.add(pollFn, interval);
            }
        }

        function isKnownDevice(mac) {
            var keys = Object.keys(known);
            if (!keys.length) return true;
            return !!known[mac];
        }

        function displayName(d) {
            return aliases[d.mac] || d.hostname || '';
        }

        function computeLiveRates(cur) {
            var rates = {};
            if (!prevSnapshot || !cur || !cur.timestamp || !prevSnapshot.timestamp) return rates;
            var dt = cur.timestamp - prevSnapshot.timestamp;
            if (dt <= 0 || dt > 300) return rates;
            var prevMap = {};
            (prevSnapshot.devices || []).forEach(function(d) { prevMap[d.mac + '|' + d.iface] = d; });
            (cur.devices || []).forEach(function(d) {
                var p = prevMap[d.mac + '|' + d.iface];
                if (!p) return;
                var rxMbps = (d.rx_bytes != null && p.rx_bytes != null && d.rx_bytes >= p.rx_bytes)
                    ? ((d.rx_bytes - p.rx_bytes) * 8) / (dt * 1000000) : null;
                var txMbps = (d.tx_bytes != null && p.tx_bytes != null && d.tx_bytes >= p.tx_bytes)
                    ? ((d.tx_bytes - p.tx_bytes) * 8) / (dt * 1000000) : null;
                rates[d.mac + '|' + d.iface] = { rxMbps: rxMbps, txMbps: txMbps };
            });
            return rates;
        }

        function recordHistory(cur, liveRates) {
            if (!cur || !Array.isArray(cur.devices)) return;
            cur.devices.forEach(function(d) {
                var key = d.mac;
                if (!historyByMac[key]) historyByMac[key] = [];
                var lr = liveRates[d.mac + '|' + d.iface] || {};
                historyByMac[key].push({
                    ts: cur.timestamp,
                    signal: d.signal,
                    snr: d.snr,
                    retries: retryPct(d),
                    txMbps: lr.txMbps,
                    rxMbps: lr.rxMbps
                });
                if (historyByMac[key].length > 60) historyByMac[key].shift();
            });
        }

        function radioBusyInfo(r) {
            if (r.active_ms == null || r.busy_ms == null || r.active_ms <= 0) return null;
            var prev = prevRadios[r.iface];
            if (prev && prev.active_ms != null && prev.busy_ms != null && r.active_ms > prev.active_ms && r.busy_ms >= prev.busy_ms) {
                var da = r.active_ms - prev.active_ms;
                var db = r.busy_ms - prev.busy_ms;
                return { pct: Math.min(100, Math.round((db / da) * 100)), live: true };
            }
            return { pct: Math.min(100, Math.round((r.busy_ms / r.active_ms) * 100)), live: false };
        }

        function drawRadios() {
            if (!data || !Array.isArray(data.radios) || !data.radios.length) {
                radioEl.replaceChildren();
                return;
            }
            var cards = data.radios.map(function(r) {
                var busyInfo = radioBusyInfo(r);
                var meta = [];
                if (r.channel != null) meta.push(t('Ch') + ' ' + r.channel);
                if (r.width != null) meta.push(r.width + ' MHz');
                if (r.txpower != null) meta.push(r.txpower + ' dBm');
                if (r.noise != null) meta.push(t('Noise') + ' ' + r.noise + ' dBm');

                var dfsBadge = null;
                if (r.dfs_state) {
                    var dfsLabel = r.dfs_state.indexOf('cac:') === 0
                        ? t('DFS scanning') + ' (' + r.dfs_state.slice(4) + ' s)'
                        : t('DFS active') + ' (' + r.dfs_state + ')';
                    dfsBadge = E('span', { 'class': 'wm-badge wm-badge-warn' }, dfsLabel);
                }

                var busyRow = null;
                if (busyInfo) {
                    var barClass = busyInfo.pct >= 70 ? 'wm-bar-bad' : busyInfo.pct >= 45 ? 'wm-bar-warn' : 'wm-bar-good';
                    busyRow = E('div', { 'class': 'wm-radio-busy' }, [
                        E('span', { 'class': 'wm-muted' }, t('Busy') + ': ' + busyInfo.pct + '%'),
                        E('div', { 'class': 'wm-bar' }, E('div', { 'class': 'wm-bar-fill ' + barClass, style: 'width:' + busyInfo.pct + '%' }))
                    ]);
                }

                return E('div', { 'class': 'wm-radio-card' }, [
                    E('div', { 'class': 'wm-radio-head' }, [
                        E('strong', {}, bandLabel(r.band) + ' · ' + (r.ssid || r.iface)),
                        E('span', { 'class': 'wm-badge' }, (r.clients || 0) + ' ' + t('clients'))
                    ]),
                    E('div', { 'class': 'wm-radio-meta wm-muted' }, meta.join(' · ') || r.iface),
                    dfsBadge,
                    busyRow
                ].filter(Boolean));
            });

            var blocks = [
                E('h3', { 'class': 'wm-section-title' }, t('Radio & Airspace Health')),
                E('div', { 'class': 'wm-radios' }, cards)
            ];

            if (Array.isArray(data.usteer) && data.usteer.length) {
                blocks.push(E('div', { 'class': 'wm-usteer wm-muted' }, [
                    E('strong', {}, t('Roaming peers (usteer)') + ': '),
                    data.usteer.map(function(u) {
                        return (u.ssid || u.node) + (u.freq ? ' (' + u.freq + ' MHz)' : '') + ': ' + (u.clients != null ? u.clients : 0) + ' ' + t('clients');
                    }).join(' · ')
                ]));
            }
            radioEl.replaceChildren.apply(radioEl, blocks);
        }

        function drawWalkTest(liveRates) {
            if (!walkTestMac || !data) {
                walkEl.replaceChildren();
                return;
            }
            var dev = data.devices.filter(function(d) { return d.mac === walkTestMac; })[0];
            var stopBtn = E('button', {
                'class': 'cbi-button',
                click: function() {
                    walkTestMac = '';
                    updatePoll(prevIntervalBeforeWalk);
                    if (intervalSelectEl) intervalSelectEl.value = String(interval);
                    draw();
                }
            }, t('Stop Walk Test'));

            if (!dev) {
                walkEl.replaceChildren(E('div', { 'class': 'wm-walk-card' }, [
                    E('div', { 'class': 'wm-walk-head' }, [
                        E('strong', {}, t('Walk Test') + ': ' + (aliases[walkTestMac] || walkTestMac)),
                        stopBtn
                    ]),
                    E('p', { 'class': 'wm-sig-bad' }, t('Device offline or disconnected'))
                ]));
                return;
            }

            var pts = historyByMac[dev.mac] || [];
            var rp = retryPct(dev);
            var lr = liveRates[dev.mac + '|' + dev.iface] || {};
            var phyText = [dev.phy, dev.width ? dev.width + ' MHz' : '', dev.nss ? dev.nss + '×' + dev.nss : ''].filter(Boolean).join(' · ');

            walkEl.replaceChildren(E('div', { 'class': 'wm-walk-card' }, [
                E('div', { 'class': 'wm-walk-head' }, [
                    E('div', {}, [
                        E('strong', {}, t('Walk Test') + ': ' + (displayName(dev) || dev.mac)),
                        E('span', { 'class': 'wm-muted' }, ' · ' + bandLabel(dev.band) + ' · ' + (dev.ssid || dev.iface))
                    ]),
                    stopBtn
                ]),
                E('div', { 'class': 'wm-walk-body' }, [
                    E('div', { 'class': 'wm-walk-metric' }, [
                        E('div', { 'class': 'wm-walk-big ' + signalClass(dev.signal) }, dev.signal == null ? '—' : dev.signal + ' dBm'),
                        E('div', { 'class': 'wm-muted' }, [
                            dev.snr != null ? 'SNR ' + dev.snr + ' dB' : '',
                            dev.signal_chains ? t('Chains') + ': [' + dev.signal_chains + ']' : '',
                            phyText,
                            rp != null ? t('Retries') + ': ' + rp.toFixed(1) + '%' : '',
                            lr.txMbps != null ? '↓ ' + formatRate(lr.txMbps) + ' / ↑ ' + formatRate(lr.rxMbps) + ' ' + t('Mbps') : ''
                        ].filter(Boolean).join(' · '))
                    ]),
                    E('div', { 'class': 'wm-walk-chart' }, buildSparkline(pts))
                ])
            ]));
        }

        function renderDetailRow(d, colCount, liveRates) {
            var pts = historyByMac[d.mac] || [];
            var rp = retryPct(d);
            var lr = liveRates[d.mac + '|' + d.iface] || {};
            var aliasInput = E('input', {
                type: 'text',
                value: aliases[d.mac] || '',
                placeholder: t('Alias / note'),
                'class': 'wm-alias-input',
                keydown: function(e) {
                    if (e.key === 'Enter') {
                        var v = aliasInput.value.trim();
                        if (v) aliases[d.mac] = v; else delete aliases[d.mac];
                        persist();
                        draw();
                    }
                }
            });
            var saveAliasBtn = E('button', {
                'class': 'cbi-button',
                click: function() {
                    var v = aliasInput.value.trim();
                    if (v) aliases[d.mac] = v; else delete aliases[d.mac];
                    persist();
                    draw();
                }
            }, t('Save'));

            var knownBtn = E('button', {
                'class': 'cbi-button',
                click: function() {
                    if (known[d.mac]) delete known[d.mac]; else known[d.mac] = 1;
                    persist();
                    draw();
                }
            }, known[d.mac] ? t('Known device') + ' ✓' : t('Mark known'));

            var walkBtn = E('button', {
                'class': 'cbi-button cbi-button-apply',
                click: function() {
                    prevIntervalBeforeWalk = interval;
                    walkTestMac = d.mac;
                    updatePoll(2);
                    if (intervalSelectEl) intervalSelectEl.value = '2';
                    draw();
                }
            }, t('Walk Test (2s)'));

            var actions = [walkBtn, knownBtn];
            if (canWrite) {
                actions.push(E('button', {
                    'class': 'cbi-button',
                    click: function() {
                        callDisconnect(d.iface, d.mac, 5000, 5).then(function(res) {
                            if (res && res.error) throw new Error(t(res.error));
                            setBanner(t('Client disconnected.'), 'ok');
                            setTimeout(refresh, 800);
                        }).catch(function(err) {
                            setBanner(t('Action failed:') + ' ' + ((err && err.message) || String(err)), 'err');
                        });
                    }
                }, t('Reconnect (5s)')));

                if (confirmBanMac === d.mac) {
                    actions.push(E('button', {
                        'class': 'cbi-button cbi-button-negative',
                        click: function() {
                            confirmBanMac = '';
                            callDisconnect(d.iface, d.mac, 600000, 5).then(function(res) {
                                if (res && res.error) throw new Error(t(res.error));
                                setBanner(t('Client disconnected.'), 'ok');
                                setTimeout(refresh, 800);
                            }).catch(function(err) {
                                setBanner(t('Action failed:') + ' ' + ((err && err.message) || String(err)), 'err');
                            });
                        }
                    }, t('Confirm ban?')));
                    actions.push(E('button', {
                        'class': 'cbi-button',
                        click: function() { confirmBanMac = ''; draw(); }
                    }, t('Cancel')));
                } else {
                    actions.push(E('button', {
                        'class': 'cbi-button',
                        click: function() { confirmBanMac = d.mac; draw(); }
                    }, t('Ban 10 min')));
                }

                var otherRadios = (data.radios || []).filter(function(r) { return r.iface !== d.iface; });
                otherRadios.forEach(function(r) {
                    actions.push(E('button', {
                        'class': 'cbi-button',
                        click: function() {
                            callSteer(d.iface, d.mac, r.iface).then(function(res) {
                                if (res && res.error) throw new Error(t(res.error));
                                setBanner(t('Steering request sent.'), 'ok');
                                setTimeout(refresh, 1500);
                            }).catch(function(err) {
                                setBanner(t('Action failed:') + ' ' + ((err && err.message) || String(err)), 'err');
                            });
                        }
                    }, t('Steer →') + ' ' + bandLabel(r.band) + (r.ssid && r.ssid !== d.ssid ? ' (' + r.ssid + ')' : '')));
                });
            }

            actions.push(E('a', { href: '/cgi-bin/luci/admin/network/dhcp', 'class': 'cbi-button' }, t('DHCP Leases')));

            var flags = [];
            if (d.authorized === true) flags.push('Auth');
            else if (d.authorized === false) flags.push('Unauth');
            if (d.mfp === true) flags.push('MFP');
            if (d.wme === true) flags.push('WME');
            if (d.powersave === true) flags.push('PowerSave');

            var facts = [
                [t('Interface'), d.iface + (d.channel != null ? ' (' + t('Ch') + ' ' + d.channel + ')' : '')],
                [t('Chains'), d.signal_chains ? '[' + d.signal_chains + '] dBm' : '—'],
                ['SNR / ' + t('Noise'), (d.snr != null ? d.snr + ' dB' : '—') + ' / ' + (d.noise != null ? d.noise + ' dBm' : '—')],
                [t('Expected'), d.expected_mbps != null ? d.expected_mbps.toFixed(1) + ' ' + t('Mbps') : '—'],
                [t('Retries') + ' / ' + t('Failed'), (rp != null ? rp.toFixed(1) + '% (' + d.tx_retries + '/' + d.tx_packets + ')' : '—') + (d.tx_failed != null ? ' · ' + d.tx_failed : '')],
                [t('Session traffic'), '↓ ' + formatBytes(d.tx_bytes) + ' / ↑ ' + formatBytes(d.rx_bytes)],
                [t('Live speed'), lr.txMbps != null ? '↓ ' + formatRate(lr.txMbps) + ' / ↑ ' + formatRate(lr.rxMbps) + ' ' + t('Mbps') : '—'],
                ['IPv6', d.ipv6 || '—'],
                [t('Flags'), flags.join(', ') || '—']
            ];

            return E('tr', { 'class': 'tr wm-detail-row' }, E('td', { 'class': 'td', colspan: colCount }, E('div', { 'class': 'wm-detail' }, [
                E('div', { 'class': 'wm-detail-grid' }, facts.map(function(f) {
                    return E('div', { 'class': 'wm-fact' }, [
                        E('span', { 'class': 'wm-muted' }, f[0]),
                        E('strong', {}, f[1])
                    ]);
                })),
                E('div', { 'class': 'wm-detail-chart' }, [
                    E('div', { 'class': 'wm-muted wm-small' }, t('Signal history (dBm)') + ' (' + pts.length + ')'),
                    buildSparkline(pts),
                    pts.length < 2 ? E('div', { 'class': 'wm-muted wm-small' }, t('Enable auto-refresh or click Refresh to collect more points.')) : null
                ].filter(Boolean)),
                E('div', { 'class': 'wm-detail-tools' }, [
                    E('div', { 'class': 'wm-alias-bar' }, [aliasInput, saveAliasBtn]),
                    E('div', { 'class': 'wm-action-bar' }, actions)
                ])
            ])));
        }

        function sortValue(d, key) {
            if (key === 'hostname') return displayName(d) || null;
            if (key === 'ip') return d.ip || null;
            if (key === 'mac') return d.mac || null;
            if (key === 'band') return d.band && d.band !== 'unknown' ? (bandOrder(d.band) + '|' + (d.ssid || d.iface || '')) : null;
            if (key === 'signal') return typeof d.signal === 'number' ? d.signal : null;
            if (key === 'retries') return retryPct(d);
            if (key === 'duration') return typeof d.duration === 'number' ? d.duration : null;
            if (key === 'rx') {
                if (typeof d.tx === 'number' && typeof d.rx === 'number') return Math.max(d.tx, d.rx);
                if (typeof d.tx === 'number') return d.tx;
                if (typeof d.rx === 'number') return d.rx;
                return null;
            }
            var v = d[key];
            return v === '' ? null : v;
        }

        function compareDevices(a, b) {
            var x = sortValue(a, sort), y = sortValue(b, sort);
            if (x == null && y == null) return String(a.mac || '').localeCompare(String(b.mac || ''));
            if (x == null) return 1;
            if (y == null) return -1;
            var cmp = typeof x === 'number' && typeof y === 'number'
                ? x - y
                : String(x).localeCompare(String(y), russian ? 'ru' : 'en', { numeric: true });
            if (cmp !== 0) return direction * cmp;
            return String(a.mac || '').localeCompare(String(b.mac || ''));
        }

        function renderDeviceTable(devices, recent, liveRates) {
            var columns = recent
                ? [['connected', t('Connected')], ['hostname', t('Device')], ['ip', 'IP'], ['mac', 'MAC'], ['band', t('Band / SSID')], ['duration', t('Online')]]
                : [['hostname', t('Device')], ['ip', 'IP'], ['mac', 'MAC'], ['band', t('Band / SSID')], ['signal', t('Signal')], ['retries', t('Quality / PHY')], ['duration', t('Online')], ['rx', t('Link / Traffic')]];

            var head = E('thead', {}, E('tr', { 'class': 'tr table-titles' }, columns.map(function(c) {
                return E('th', { 'class': 'th' }, recent ? c[1] : E('button', {
                    'class': 'wm-sort',
                    click: function() {
                        direction = sort === c[0] ? -direction : 1;
                        sort = c[0];
                        persist();
                        draw();
                    }
                }, c[1] + (sort === c[0] ? (direction === 1 ? ' ↑' : ' ↓') : '')));
            })));

            var bodyRows = [];
            devices.forEach(function(d) {
                var isExpanded = !recent && expandedMac === d.mac;
                var cells = columns.map(function(c) {
                    if (c[0] === 'connected') {
                        var tsValid = typeof data.timestamp === 'number' && isFinite(data.timestamp);
                        return cell(d.duration == null || !tsValid ? null : new Date((data.timestamp - d.duration) * 1000).toLocaleString(russian ? 'ru-RU' : 'en-US'));
                    }
                    if (c[0] === 'hostname') {
                        var name = displayName(d);
                        var parts = [];
                        if (!recent) {
                            parts.push(E('button', {
                                'class': 'wm-expand',
                                'aria-label': t('Details'),
                                click: function() {
                                    expandedMac = expandedMac === d.mac ? '' : d.mac;
                                    confirmBanMac = '';
                                    draw();
                                }
                            }, isExpanded ? '▾' : '▸'));
                        }
                        parts.push(E('span', { 'class': 'wm-dev-name' }, name || '—'));
                        if (aliases[d.mac] && d.hostname && aliases[d.mac] !== d.hostname) {
                            parts.push(E('small', { 'class': 'wm-muted wm-sub' }, d.hostname));
                        }
                        if (isRandomMac(d.mac)) parts.push(E('span', { 'class': 'wm-badge wm-badge-muted' }, t('Random MAC')));
                        if (!isKnownDevice(d.mac)) parts.push(E('span', { 'class': 'wm-badge wm-badge-info' }, t('New')));
                        if (d.authorized === false) parts.push(E('span', { 'class': 'wm-badge wm-badge-bad' }, t('Unauth')));
                        return E('td', { 'class': 'td' }, parts);
                    }
                    if (c[0] === 'ip') {
                        if (!d.ip) return cell(null);
                        var ipBtn = E('button', { 'class': 'wm-copy', title: (d.ipv6 ? d.ipv6 + ' · ' : '') + t('Click to copy'), click: function(e) { copyText(d.ip, e.currentTarget); } }, d.ip);
                        var extras = [ipBtn];
                        if (d.ip_source && d.ip_source !== 'dhcp') {
                            extras.push(E('span', { 'class': 'wm-badge wm-badge-muted' }, d.ip_source.toUpperCase()));
                        }
                        return E('td', { 'class': 'td' }, extras);
                    }
                    if (c[0] === 'mac') {
                        return E('td', { 'class': 'td' }, E('button', { 'class': 'wm-copy wm-mono', title: t('Click to copy'), click: function(e) { copyText(d.mac, e.currentTarget); } }, d.mac));
                    }
                    if (c[0] === 'band') {
                        var chHint = d.channel != null ? ' · ' + t('Ch') + ' ' + d.channel : '';
                        return E('td', { 'class': 'td', title: d.iface }, [
                            E('strong', {}, bandLabel(d.band)),
                            E('br'),
                            E('small', { 'class': 'wm-muted' }, (d.ssid || d.iface) + chHint)
                        ]);
                    }
                    if (c[0] === 'signal') {
                        return E('td', { 'class': 'td' }, [
                            E('span', { 'class': 'wm-signal ' + signalClass(d.signal) }, d.signal == null ? '—' : d.signal + ' dBm'),
                            d.snr != null ? E('br') : null,
                            d.snr != null ? E('small', { 'class': 'wm-muted' }, 'SNR ' + d.snr + ' dB') : null
                        ].filter(Boolean));
                    }
                    if (c[0] === 'retries') {
                        var phyBits = [d.phy, d.width ? d.width + 'M' : '', d.nss ? d.nss + '×' + d.nss : ''].filter(Boolean).join(' · ');
                        var rp = retryPct(d);
                        return E('td', { 'class': 'td' }, [
                            E('span', {}, phyBits || '—'),
                            rp != null ? E('br') : null,
                            rp != null ? E('small', { 'class': retryClass(rp) }, t('Retries') + ' ' + rp.toFixed(1) + '%') : null
                        ].filter(Boolean));
                    }
                    if (c[0] === 'duration') {
                        var idleHint = d.inactive_ms != null && d.inactive_ms >= 30000
                            ? t('idle') + ' ' + Math.round(d.inactive_ms / 1000) + (russian ? ' с' : ' s') : '';
                        return E('td', { 'class': 'td' }, [
                            E('span', {}, duration(d.duration)),
                            idleHint ? E('br') : null,
                            idleHint ? E('small', { 'class': 'wm-muted' }, idleHint) : null
                        ].filter(Boolean));
                    }
                    if (c[0] === 'rx') {
                        var linkStr = (typeof d.rx === 'number' ? d.rx.toFixed(1) : '—') + ' / ' + (typeof d.tx === 'number' ? d.tx.toFixed(1) : '—') + ' ' + t('Mbps');
                        var lr = liveRates[d.mac + '|' + d.iface] || {};
                        var subStr = lr.txMbps != null
                            ? '↓ ' + formatRate(lr.txMbps) + ' / ↑ ' + formatRate(lr.rxMbps) + ' ' + t('Mbps')
                            : (d.tx_bytes != null || d.rx_bytes != null ? '↓ ' + formatBytes(d.tx_bytes) + ' / ↑ ' + formatBytes(d.rx_bytes) : '');
                        return E('td', { 'class': 'td' }, [
                            E('span', {}, linkStr),
                            subStr ? E('br') : null,
                            subStr ? E('small', { 'class': 'wm-muted' }, subStr) : null
                        ].filter(Boolean));
                    }
                    return cell(d[c[0]]);
                });
                bodyRows.push(E('tr', { 'class': 'tr' + (isExpanded ? ' wm-row-open' : '') }, cells));
                if (isExpanded) bodyRows.push(renderDetailRow(d, columns.length, liveRates));
            });

            if (!bodyRows.length) {
                bodyRows.push(E('tr', { 'class': 'tr' }, E('td', { 'class': 'td', colspan: columns.length }, t('No devices match the selected filters.'))));
            }
            return E('div', { style: 'overflow-x:auto' }, E('table', { 'class': 'table wm-table' }, [head, E('tbody', {}, bodyRows)]));
        }

        function getFilteredDevices() {
            if (!data || !Array.isArray(data.devices)) return [];
            var qNorm = normalizeMacQuery(query);
            return data.devices.filter(function(d) {
                if (band && d.band !== band) return false;
                if (quickFilter === 'weak' && !(typeof d.signal === 'number' && d.signal < -70)) return false;
                if (quickFilter === 'retries') {
                    var rp = retryPct(d);
                    if (rp == null || rp < 15) return false;
                }
                if (quickFilter === 'unknown' && isKnownDevice(d.mac)) return false;
                if (!query) return true;
                var hay = [aliases[d.mac], d.hostname, d.ip, d.ipv6, d.mac, d.ssid, d.iface, d.phy].join(' ').toLowerCase();
                if (hay.indexOf(query) !== -1) return true;
                return qNorm.length >= 4 && normalizeMacQuery(d.mac).indexOf(qNorm) !== -1;
            });
        }

        function draw() {
            if (!data) return;
            var liveRates = computeLiveRates(data);
            var devices = data.devices;
            var count24 = devices.filter(function(d) { return d.band === '2.4'; }).length;
            var count5 = devices.filter(function(d) { return d.band === '5'; }).length;
            var count6 = devices.filter(function(d) { return d.band === '6'; }).length;
            var countWeak = devices.filter(function(d) { return typeof d.signal === 'number' && d.signal < -70; }).length;
            var countRetries = devices.filter(function(d) { var rp = retryPct(d); return rp != null && rp >= 15; }).length;

            var kpis = [
                { label: t('Total'), value: devices.length, active: !band && !quickFilter, click: function() { band = ''; quickFilter = ''; syncFilterInputs(); persist(); draw(); } },
                { label: bandLabel('2.4'), value: count24, active: band === '2.4', click: function() { band = band === '2.4' ? '' : '2.4'; syncFilterInputs(); persist(); draw(); } },
                { label: bandLabel('5'), value: count5, active: band === '5', click: function() { band = band === '5' ? '' : '5'; syncFilterInputs(); persist(); draw(); } }
            ];
            if (count6 > 0) {
                kpis.push({ label: bandLabel('6'), value: count6, active: band === '6', click: function() { band = band === '6' ? '' : '6'; syncFilterInputs(); persist(); draw(); } });
            }
            kpis.push({
                label: t('Weak signal') + ' (< −70 dBm)', value: countWeak, warn: countWeak > 0,
                active: quickFilter === 'weak',
                click: function() { quickFilter = quickFilter === 'weak' ? '' : 'weak'; syncFilterInputs(); persist(); draw(); }
            });
            if (countRetries > 0 || devices.some(function(d) { return d.tx_packets != null; })) {
                kpis.push({
                    label: t('High retries') + ' (≥ 15%)', value: countRetries, warn: countRetries > 0,
                    active: quickFilter === 'retries',
                    click: function() { quickFilter = quickFilter === 'retries' ? '' : 'retries'; syncFilterInputs(); persist(); draw(); }
                });
            }

            summaryEl.replaceChildren(E('div', { 'class': 'wm-cards' }, kpis.map(function(k) {
                return E('button', {
                    'class': 'wm-card' + (k.active ? ' wm-card-active' : '') + (k.warn ? ' wm-card-warn' : ''),
                    click: k.click
                }, [
                    E('span', { 'class': 'wm-card-label' }, k.label),
                    E('span', { 'class': 'wm-card-val' }, String(k.value))
                ]);
            })));

            drawRadios();
            drawWalkTest(liveRates);

            var filtered = getFilteredDevices();
            var ordered = filtered.slice().sort(compareDevices);
            var recent = filtered.filter(function(d) { return typeof d.duration === 'number'; }).sort(function(a, b) {
                return a.duration - b.duration || String(a.mac || '').localeCompare(String(b.mac || ''));
            });

            tablesEl.replaceChildren(
                E('h3', {}, t('Connected devices') + ' · ' + filtered.length),
                renderDeviceTable(ordered, false, liveRates),
                E('h3', {}, t('Recently connected')),
                E('p', { 'class': 'wm-muted' }, t('Only devices that are currently online. Connection time is shown in the browser time zone.')),
                renderDeviceTable(limit ? recent.slice(0, limit) : recent, true, liveRates)
            );
        }

        function syncFilterInputs() {
            if (bandSelectEl) bandSelectEl.value = band;
            if (quickFilterEl) quickFilterEl.value = quickFilter;
        }

        function refresh() {
            if (busy) return Promise.resolve();
            busy = true;
            refreshBtn.disabled = true;
            refreshBtn.textContent = t('Refreshing…');
            return callStatus().then(function(result) {
                if (!result || result.error || !Array.isArray(result.devices)) {
                    throw new Error(result && result.error ? t(result.error) : t('Invalid response from the router'));
                }
                if (data) {
                    prevSnapshot = data;
                    prevRadios = {};
                    (data.radios || []).forEach(function(r) { prevRadios[r.iface] = r; });
                }
                data = result;
                last = Date.now();
                var liveRates = computeLiveRates(data);
                recordHistory(data, liveRates);
                if (typeof data.timestamp === 'number' && isFinite(data.timestamp)) {
                    stampEl.textContent = t('Updated') + ': ' + new Date(data.timestamp * 1000).toLocaleTimeString(russian ? 'ru-RU' : 'en-US');
                }
                var warn = result.warning ? String(result.warning).trim() : '';
                setBanner(warn ? t('Could not read interfaces:') + ' ' + warn : '', warn ? 'warn' : '');
                draw();
            }).catch(function(error) {
                var msg = (error && error.message) ? error.message : String(error);
                setBanner(t('Refresh error:') + ' ' + msg + (data ? ' ' + t('Previous data remains on screen.') : ''), 'err');
                last = Date.now();
            }).finally(function() {
                busy = false;
                refreshBtn.disabled = false;
                refreshBtn.textContent = t('Refresh');
            });
        }

        function eventBadge(type) {
            var map = {
                connect: ['Connected event', 'wm-badge-ok'],
                disconnect: ['Disconnected event', 'wm-badge-muted'],
                psk_mismatch: ['Wrong password', 'wm-badge-bad'],
                auth_fail: ['Auth failed', 'wm-badge-bad'],
                deauth: ['Deauth', 'wm-badge-warn'],
                roam_btm: ['Roaming (802.11v)', 'wm-badge-info'],
                roam_ft: ['Roaming (802.11r)', 'wm-badge-info'],
                dfs_radar: ['Radar detected', 'wm-badge-bad'],
                dfs_cac: ['DFS CAC', 'wm-badge-warn']
            };
            var pair = map[type] || [type || '—', 'wm-badge-muted'];
            return E('span', { 'class': 'wm-badge ' + pair[1] }, t(pair[0]));
        }

        var eventsLoadBtn = E('button', { 'class': 'cbi-button cbi-button-apply', click: loadEvents }, t('Load events'));
        var eventsBodyEl = E('div');
        eventsPane.replaceChildren(
            E('h3', {}, t('Wi-Fi Events (RAM log)')),
            E('p', { 'class': 'wm-muted' }, t('Reads hostapd events directly from the in-memory logread ring buffer without writing to flash storage.')),
            E('div', { 'class': 'wm-controls' }, [
                eventsLoadBtn,
                E('label', {}, [t('Limit'), E('select', {
                    change: function(e) { eventsLimit = Number(e.target.value); loadEvents(); }
                }, [100, 150, 300, 500].map(function(n) { return E('option', { value: n, selected: eventsLimit === n ? '' : null }, String(n)); }))]),
                E('select', {
                    'aria-label': t('Event type'),
                    change: function(e) { eventsFilter = e.target.value; drawEvents(); }
                }, [
                    ['', 'All events'], ['conn', 'Connections'], ['roam', 'Roaming'], ['auth', 'Auth / Password'], ['dfs', 'DFS / Radar']
                ].map(function(o) { return E('option', { value: o[0] }, t(o[1])); })),
                E('input', {
                    type: 'search', placeholder: t('Search events'), 'aria-label': t('Search events'),
                    input: function(e) { eventsQuery = e.target.value.trim(); drawEvents(); }
                })
            ]),
            eventsBodyEl
        );

        function drawEvents() {
            eventsLoadBtn.disabled = eventsBusy;
            eventsLoadBtn.textContent = eventsBusy ? t('Loading…') : t('Load events');

            var list = eventsData && Array.isArray(eventsData.events) ? eventsData.events : [];
            var countsByMac = {}, pskCount = 0, dfsCount = 0;
            list.forEach(function(ev) {
                if (ev.mac && (ev.type === 'disconnect' || ev.type === 'deauth' || ev.type === 'connect')) {
                    countsByMac[ev.mac] = (countsByMac[ev.mac] || 0) + 1;
                }
                if (ev.type === 'psk_mismatch' || ev.type === 'auth_fail') pskCount++;
                if (ev.type === 'dfs_radar' || ev.type === 'dfs_cac') dfsCount++;
            });
            var flapping = Object.keys(countsByMac).filter(function(m) { return countsByMac[m] >= 3; })
                .sort(function(a, b) { return countsByMac[b] - countsByMac[a]; });

            var filtered = list.filter(function(ev) {
                if (eventsFilter === 'conn' && ev.type !== 'connect' && ev.type !== 'disconnect' && ev.type !== 'deauth') return false;
                if (eventsFilter === 'roam' && ev.type !== 'roam_btm' && ev.type !== 'roam_ft') return false;
                if (eventsFilter === 'auth' && ev.type !== 'psk_mismatch' && ev.type !== 'auth_fail') return false;
                if (eventsFilter === 'dfs' && ev.type !== 'dfs_radar' && ev.type !== 'dfs_cac') return false;
                if (!eventsQuery) return true;
                var q = eventsQuery.toLowerCase();
                var hay = [ev.time, ev.type, ev.iface, ev.mac, aliases[ev.mac], ev.hostname, ev.ip, ev.detail].join(' ').toLowerCase();
                return hay.indexOf(q) !== -1;
            });

            var head = E('thead', {}, E('tr', { 'class': 'tr table-titles' }, [
                t('Time'), t('Event'), t('Device'), 'MAC', t('Interface'), t('Details')
            ].map(function(h) { return E('th', { 'class': 'th' }, h); })));

            var rows = filtered.map(function(ev) {
                var devLabel = (ev.mac && aliases[ev.mac]) || ev.hostname || ev.ip || '—';
                var reasonHint = ev.reason != null ? reasonText(ev.reason) : '';
                return E('tr', { 'class': 'tr' }, [
                    cell(ev.time),
                    E('td', { 'class': 'td' }, eventBadge(ev.type)),
                    cell(devLabel),
                    cell(ev.mac, { 'class': 'td wm-mono' }),
                    cell(ev.iface),
                    E('td', { 'class': 'td wm-wrap' }, [
                        reasonHint ? E('strong', {}, reasonHint + ' ') : null,
                        E('span', { 'class': 'wm-muted' }, ev.detail || '')
                    ].filter(Boolean))
                ]);
            });
            if (!rows.length) {
                rows.push(E('tr', { 'class': 'tr' }, E('td', { 'class': 'td', colspan: 6 }, t('No Wi-Fi events found in the current RAM log.'))));
            }

            eventsBodyEl.replaceChildren.apply(eventsBodyEl, [
                eventsError ? E('div', { 'class': 'wm-banner wm-banner-err' }, eventsError) : null,
                E('div', { 'class': 'wm-cards' }, [
                    E('div', { 'class': 'wm-card' + (flapping.length ? ' wm-card-warn' : '') }, [
                        E('span', { 'class': 'wm-card-label' }, t('Flapping devices (≥ 3 events)')),
                        E('span', { 'class': 'wm-card-val' }, String(flapping.length)),
                        flapping.length ? E('small', { 'class': 'wm-muted' }, flapping.slice(0, 3).map(function(m) {
                            return (aliases[m] || m) + ' (' + countsByMac[m] + ' ' + t('events') + ')';
                        }).join(', ')) : null
                    ].filter(Boolean)),
                    E('div', { 'class': 'wm-card' + (pskCount ? ' wm-card-warn' : '') }, [
                        E('span', { 'class': 'wm-card-label' }, t('Wrong password attempts')),
                        E('span', { 'class': 'wm-card-val' }, String(pskCount))
                    ]),
                    E('div', { 'class': 'wm-card' + (dfsCount ? ' wm-card-warn' : '') }, [
                        E('span', { 'class': 'wm-card-label' }, t('DFS / Radar events')),
                        E('span', { 'class': 'wm-card-val' }, String(dfsCount))
                    ])
                ]),
                E('div', { style: 'overflow-x:auto' }, E('table', { 'class': 'table wm-table' }, [head, E('tbody', {}, rows)]))
            ].filter(Boolean));
        }

        function loadEvents() {
            if (eventsBusy) return Promise.resolve();
            eventsBusy = true;
            eventsError = '';
            drawEvents();
            return callEvents(eventsLimit).then(function(res) {
                if (!res || res.error || !Array.isArray(res.events)) {
                    throw new Error(res && res.error ? t(res.error) : t('Invalid response from the router'));
                }
                eventsData = res;
            }).catch(function(err) {
                eventsError = t('Refresh error:') + ' ' + ((err && err.message) || String(err));
            }).finally(function() {
                eventsBusy = false;
                drawEvents();
            });
        }

        function drawScan() {
            var radioOpts = [E('option', { value: '' }, t('All radios'))].concat((data && data.radios ? data.radios : []).map(function(r) {
                return E('option', { value: r.iface, selected: scanIface === r.iface ? '' : null }, bandLabel(r.band) + ' · ' + (r.ssid || r.iface) + ' (' + r.iface + ')');
            }));

            var content = [
                E('h3', {}, t('Channel Scanner & Congestion')),
                E('p', { 'class': 'wm-muted' }, t('Runs on demand only. Scanning on an active AP interface may briefly interrupt Wi-Fi traffic for 100–300 ms.')),
                E('div', { 'class': 'wm-controls' }, [
                    E('select', { change: function(e) { scanIface = e.target.value; } }, radioOpts),
                    E('button', { 'class': 'cbi-button cbi-button-apply', disabled: scanBusy, click: runScan }, scanBusy ? t('Scanning…') : t('Scan now'))
                ]),
                scanError ? E('div', { 'class': 'wm-banner wm-banner-err' }, scanError) : null
            ];

            if (!scanData) {
                content.push(E('p', { 'class': 'wm-muted' }, t('Click "Scan now" to inspect nearby Wi-Fi networks and channel congestion.')));
                scanPane.replaceChildren.apply(scanPane, content.filter(Boolean));
                return;
            }

            var advice = computeChannelAdvice(scanData.networks, data && data.radios);
            Object.keys(advice).forEach(function(b) {
                var info = advice[b];
                var maxScore = Math.max.apply(null, [20].concat(info.stats.map(function(s) { return s.score; })));
                content.push(E('div', { 'class': 'wm-chan-block' }, [
                    E('div', { 'class': 'wm-chan-head' }, [
                        E('strong', {}, bandLabel(b)),
                        info.recommended != null ? E('span', { 'class': 'wm-badge wm-badge-ok' }, t('Recommended channel:') + ' ' + info.recommended) : null
                    ].filter(Boolean)),
                    E('div', { 'class': 'wm-chan-bars' }, info.stats.map(function(s) {
                        var pct = Math.min(100, Math.round((s.score / maxScore) * 100));
                        var cls = s.score >= 150 ? 'wm-bar-bad' : s.score >= 60 ? 'wm-bar-warn' : 'wm-bar-good';
                        return E('div', { 'class': 'wm-chan-row' }, [
                            E('span', { 'class': 'wm-chan-num' }, t('Ch') + ' ' + s.channel),
                            E('div', { 'class': 'wm-bar' }, E('div', { 'class': 'wm-bar-fill ' + cls, style: 'width:' + pct + '%' })),
                            E('span', { 'class': 'wm-chan-meta wm-muted' }, [
                                s.direct + ' ' + t('APs') + (s.maxRssi != null ? ' · ' + s.maxRssi + ' dBm' : ''),
                                s.current ? E('span', { 'class': 'wm-badge wm-badge-info' }, t('Current')) : null,
                                info.recommended === s.channel ? E('span', { 'class': 'wm-badge wm-badge-ok' }, t('Recommended')) : null
                            ].filter(Boolean))
                        ]);
                    }))
                ]));
            });

            var nets = (scanData.networks || []).slice().sort(function(a, b) {
                var sa = typeof a.signal === 'number' ? a.signal : -999;
                var sb = typeof b.signal === 'number' ? b.signal : -999;
                return sb - sa;
            });
            var head = E('thead', {}, E('tr', { 'class': 'tr table-titles' }, [
                'SSID', 'BSSID', t('Band'), t('Channel'), t('Width'), t('Signal'), t('Security')
            ].map(function(h) { return E('th', { 'class': 'th' }, h); })));

            var rows = nets.map(function(n) {
                return E('tr', { 'class': 'tr' }, [
                    E('td', { 'class': 'td' }, [
                        E('span', {}, n.ssid || t('Hidden SSID')),
                        n.own ? E('span', { 'class': 'wm-badge wm-badge-info' }, t('Own')) : null
                    ].filter(Boolean)),
                    cell(n.bssid, { 'class': 'td wm-mono' }),
                    cell(bandLabel(n.band)),
                    cell(n.channel),
                    cell(n.width ? n.width + ' MHz' : '—'),
                    E('td', { 'class': 'td' }, E('span', { 'class': 'wm-signal ' + signalClass(n.signal) }, n.signal != null ? n.signal + ' dBm' : '—')),
                    cell(n.security)
                ]);
            });
            if (!rows.length) {
                rows.push(E('tr', { 'class': 'tr' }, E('td', { 'class': 'td', colspan: 7 }, t('No neighboring networks found.'))));
            }
            content.push(E('h4', {}, t('Neighbor networks') + ' · ' + nets.length));
            content.push(E('div', { style: 'overflow-x:auto' }, E('table', { 'class': 'table wm-table' }, [head, E('tbody', {}, rows)])));
            scanPane.replaceChildren.apply(scanPane, content.filter(Boolean));
        }

        function runScan() {
            if (scanBusy) return Promise.resolve();
            scanBusy = true;
            scanError = '';
            drawScan();
            return callScan(scanIface || '').then(function(res) {
                if (!res || res.error || !Array.isArray(res.networks)) {
                    throw new Error(res && res.error ? t(res.error) : t('Invalid response from the router'));
                }
                scanData = res;
                if (res.warning && String(res.warning).trim()) {
                    scanError = t('Could not read interfaces:') + ' ' + String(res.warning).trim();
                }
            }).catch(function(err) {
                scanError = t('Refresh error:') + ' ' + ((err && err.message) || String(err));
            }).finally(function() {
                scanBusy = false;
                drawScan();
            });
        }

        function switchTab(tab) {
            activeTab = tab;
            overviewPane.style.display = tab === 'overview' ? '' : 'none';
            eventsPane.style.display = tab === 'events' ? '' : 'none';
            scanPane.style.display = tab === 'scan' ? '' : 'none';
            drawTabs();
            if (tab === 'events' && !eventsData && !eventsBusy) loadEvents();
            if (tab === 'scan') drawScan();
        }

        function drawTabs() {
            var tabs = [
                ['overview', t('Overview')],
                ['events', t('Events')],
                ['scan', t('Channel Scanner')]
            ];
            tabBarEl.replaceChildren.apply(tabBarEl, tabs.map(function(item) {
                return E('button', {
                    'class': 'wm-tab' + (activeTab === item[0] ? ' wm-tab-active' : ''),
                    click: function() { switchTab(item[0]); }
                }, item[1]);
            }));
        }

        var refreshBtn = E('button', { 'class': 'cbi-button cbi-button-apply', click: refresh }, t('Refresh'));
        intervalSelectEl = E('select', {
            'aria-label': t('Auto-refresh'),
            change: function(e) { updatePoll(e.target.value); }
        }, [
            E('option', { value: 0 }, t('Off')),
            E('option', { value: 2 }, t('2 s (Walk Test)')),
            E('option', { value: 5 }, t('5 seconds')),
            E('option', { value: 10 }, t('10 seconds')),
            E('option', { value: 30 }, t('30 seconds')),
            E('option', { value: 60 }, t('60 seconds'))
        ]);

        var exportCsvBtn = E('button', {
            'class': 'cbi-button',
            click: function() {
                if (!data) return;
                var rows = [['Alias', 'Hostname', 'IP', 'IPv6', 'MAC', 'Band', 'SSID', 'Channel', 'Signal_dBm', 'SNR_dB', 'PHY', 'Width_MHz', 'NSS', 'TX_Retries_Pct', 'Online_s', 'RX_Mbps', 'TX_Mbps', 'RX_Bytes', 'TX_Bytes']];
                getFilteredDevices().forEach(function(d) {
                    var rp = retryPct(d);
                    rows.push([aliases[d.mac] || '', d.hostname || '', d.ip || '', d.ipv6 || '', d.mac || '', d.band || '', d.ssid || '', d.channel, d.signal, d.snr, d.phy || '', d.width, d.nss, rp != null ? rp.toFixed(1) : '', d.duration, d.rx, d.tx, d.rx_bytes, d.tx_bytes]);
                });
                var csv = rows.map(function(r) { return r.map(csvCell).join(','); }).join('\n');
                downloadBlob('wifi-monitor-' + (data.timestamp || Date.now()) + '.csv', csv, 'text/csv;charset=utf-8');
            }
        }, t('Export CSV'));

        var exportJsonBtn = E('button', {
            'class': 'cbi-button',
            click: function() {
                if (!data) return;
                downloadBlob('wifi-monitor-' + (data.timestamp || Date.now()) + '.json', JSON.stringify(data, null, 2), 'application/json');
            }
        }, t('Export JSON'));

        bandSelectEl = E('select', {
            'aria-label': t('Band'),
            change: function(e) { band = e.target.value; persist(); draw(); }
        }, [
            E('option', { value: '' }, t('All bands')),
            E('option', { value: '2.4' }, bandLabel('2.4')),
            E('option', { value: '5' }, bandLabel('5')),
            E('option', { value: '6' }, bandLabel('6'))
        ]);
        bandSelectEl.value = band;

        quickFilterEl = E('select', {
            'aria-label': t('Filter'),
            change: function(e) { quickFilter = e.target.value; persist(); draw(); }
        }, [
            E('option', { value: '' }, t('All clients')),
            E('option', { value: 'weak' }, t('Weak signal only')),
            E('option', { value: 'retries' }, t('High retries only')),
            E('option', { value: 'unknown' }, t('Unknown / New'))
        ]);
        quickFilterEl.value = quickFilter;

        var recentSelectEl = E('select', {
            change: function(e) { limit = Number(e.target.value); persist(); draw(); }
        }, [
            E('option', { value: 10 }, '10'),
            E('option', { value: 20 }, '20'),
            E('option', { value: 0 }, t('All'))
        ]);
        recentSelectEl.value = String(limit);

        overviewPane.replaceChildren(
            summaryEl,
            walkEl,
            radioEl,
            E('div', { 'class': 'wm-controls' }, [
                E('input', {
                    type: 'search',
                    'class': 'wm-search',
                    placeholder: t('Name, alias, IP, MAC, SSID or PHY'),
                    'aria-label': t('Search devices'),
                    input: function(e) { query = e.target.value.trim().toLowerCase(); draw(); }
                }),
                bandSelectEl,
                quickFilterEl,
                E('label', {}, [t('Recent'), recentSelectEl])
            ]),
            tablesEl,
            E('p', { 'class': 'wm-muted wm-footnote' }, t('RX / TX is the radio link rate reported by the router; live speed is calculated from byte deltas between refreshes. IPv4/IPv6 addresses combine DHCP leases, ARP/neighbor table and static hosts.'))
        );

        drawTabs();
        drawEvents();
        drawScan();

        var css = '' +
            '.wm{--wm-good:var(--success-color-high,#248746);--wm-warn:var(--warn-color-high,#a46a00);--wm-bad:var(--error-color-high,#c43d3d);--wm-border:#8884;--wm-bg-soft:#8881;--wm-accent:#2563eb}' +
            '@media (prefers-color-scheme:dark){.wm{--wm-good:var(--success-color-high,#4ade80);--wm-warn:var(--warn-color-high,#fbbf24);--wm-bad:var(--error-color-high,#f87171);--wm-border:#fff2;--wm-bg-soft:#fff1;--wm-accent:#60a5fa}}' +
            '.wm-tabs{display:flex;gap:6px;border-bottom:1px solid var(--wm-border);margin:12px 0 16px}' +
            '.wm-tab{background:none;border:0;border-bottom:2px solid transparent;padding:8px 14px;cursor:pointer;color:inherit;font:inherit;font-weight:600;opacity:.75}' +
            '.wm-tab-active{opacity:1;border-bottom-color:var(--wm-accent)}' +
            '.wm-controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0}' +
            '.wm-controls label{display:flex;align-items:center;gap:6px}' +
            '.wm-search{min-width:270px}' +
            '.wm-header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:10px}' +
            '.wm-header h2{margin-bottom:4px}' +
            '.wm-repo{font-size:13px;font-weight:600;color:var(--wm-accent);text-decoration:none}' +
            '.wm-repo:hover{text-decoration:underline}' +
            '.wm-banner{padding:10px 12px;border-radius:6px;margin:10px 0;border:1px solid var(--wm-border);background:var(--wm-bg-soft)}' +
            '.wm-banner-err{border-color:var(--wm-bad);color:var(--wm-bad)}' +
            '.wm-banner-warn{border-color:var(--wm-warn);color:var(--wm-warn)}' +
            '.wm-banner-ok{border-color:var(--wm-good);color:var(--wm-good)}' +
            '.wm-cards{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}' +
            '.wm-card{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 14px;border:1px solid var(--wm-border);border-radius:8px;flex:1;min-width:130px;background:none;color:inherit;text-align:left;cursor:pointer;font:inherit}' +
            'div.wm-card{cursor:default}' +
            '.wm-card-active{border-color:var(--wm-accent);background:var(--wm-bg-soft)}' +
            '.wm-card-warn .wm-card-val{color:var(--wm-bad)}' +
            '.wm-card-label{font-size:12px;opacity:.75}' +
            '.wm-card-val{font-size:22px;font-weight:700;line-height:1.1}' +
            '.wm-radios{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 14px}' +
            '.wm-radio-card{flex:1;min-width:220px;padding:10px 12px;border:1px solid var(--wm-border);border-radius:8px}' +
            '.wm-radio-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}' +
            '.wm-radio-meta{font-size:12px;margin-bottom:6px}' +
            '.wm-radio-busy{display:flex;align-items:center;gap:8px;font-size:12px}' +
            '.wm-bar{flex:1;height:8px;border-radius:4px;background:var(--wm-border);overflow:hidden;min-width:60px}' +
            '.wm-bar-fill{height:100%;border-radius:4px}' +
            '.wm-bar-good{background:var(--wm-good)}.wm-bar-warn{background:var(--wm-warn)}.wm-bar-bad{background:var(--wm-bad)}' +
            '.wm-sort{background:none;border:0;color:inherit;font:inherit;font-weight:bold;cursor:pointer;padding:0;white-space:nowrap}' +
            '.wm-table td{white-space:nowrap;vertical-align:top}.wm-table td.wm-wrap{white-space:normal;min-width:200px}' +
            '.wm-signal{font-weight:600}.wm-sig-good{color:var(--wm-good)}.wm-sig-warn{color:var(--wm-warn)}.wm-sig-bad{color:var(--wm-bad)}' +
            '.wm-muted{opacity:.75}.wm-small{font-size:12px}.wm-mono{font-family:monospace}.wm-footnote{margin-top:16px;font-size:12px}' +
            '.wm-badge{display:inline-block;padding:1px 6px;border-radius:10px;font-size:11px;font-weight:600;margin-left:5px;border:1px solid var(--wm-border)}' +
            '.wm-badge-ok{color:var(--wm-good);border-color:var(--wm-good)}.wm-badge-warn{color:var(--wm-warn);border-color:var(--wm-warn)}.wm-badge-bad{color:var(--wm-bad);border-color:var(--wm-bad)}.wm-badge-info{color:var(--wm-accent);border-color:var(--wm-accent)}.wm-badge-muted{opacity:.75}' +
            '.wm-expand{background:none;border:0;color:inherit;cursor:pointer;padding:0 6px 0 0;font-size:12px}' +
            '.wm-copy{background:none;border:0;color:inherit;font:inherit;padding:0;cursor:pointer;text-align:left}' +
            '.wm-copy:hover{text-decoration:underline}.wm-copy[data-copied="1"]{color:var(--wm-good)}' +
            '.wm-sub{display:block;margin-left:18px}' +
            '.wm-detail{padding:10px 6px;display:flex;flex-direction:column;gap:12px;white-space:normal}' +
            '.wm-detail-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}' +
            '.wm-fact{display:flex;flex-direction:column;gap:2px;font-size:12px;padding:6px 8px;border:1px solid var(--wm-border);border-radius:6px}' +
            '.wm-detail-tools{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center}' +
            '.wm-alias-bar,.wm-action-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
            '.wm-alias-input{max-width:190px}' +
            '.wm-spark{width:100%;max-width:380px;height:84px;display:block;border:1px solid var(--wm-border);border-radius:6px;background:var(--wm-bg-soft)}' +
            '.wm-walk-card{padding:14px;border:2px solid var(--wm-accent);border-radius:8px;margin:12px 0;background:var(--wm-bg-soft)}' +
            '.wm-walk-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}' +
            '.wm-walk-body{display:flex;flex-wrap:wrap;gap:16px;align-items:center}' +
            '.wm-walk-big{font-size:34px;font-weight:700;line-height:1.1;margin-bottom:4px}' +
            '.wm-walk-chart{flex:1;min-width:240px}' +
            '.wm-chan-block{margin:14px 0;padding:12px;border:1px solid var(--wm-border);border-radius:8px}' +
            '.wm-chan-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}' +
            '.wm-chan-bars{display:flex;flex-direction:column;gap:6px}' +
            '.wm-chan-row{display:flex;align-items:center;gap:10px;font-size:12px}' +
            '.wm-chan-num{min-width:54px;font-weight:600}.wm-chan-meta{min-width:170px}' +
            '.wm-usteer{font-size:12px;margin:4px 0 12px}.wm h3{margin-top:20px}';

        var root = E('div', { 'class': 'wm' }, [
            E('style', {}, css),
            E('div', { 'class': 'wm-header' }, [
                E('h2', {}, t('Wi-Fi Monitor')),
                E('a', { href: REPO_URL, target: '_blank', rel: 'noopener noreferrer', 'class': 'wm-repo' }, 'GitHub ↗')
            ]),
            E('p', { 'class': 'wm-muted' }, t('Current connections, radio health, signal quality, events and channel congestion.')),
            E('div', { 'class': 'wm-controls' }, [
                refreshBtn,
                stampEl,
                E('label', {}, [t('Auto-refresh'), intervalSelectEl]),
                exportCsvBtn,
                exportJsonBtn
            ]),
            messageEl,
            tabBarEl,
            overviewPane,
            eventsPane,
            scanPane
        ]);

        refresh();
        return root;
    }
});
