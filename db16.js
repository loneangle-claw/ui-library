/* DB-16 Lumora 玻璃管理後台（四頁共用同一組玻璃面板，切頁時面板重新排位）
   近黑底＋三團會隨頁面漂移的極光色塊（靛紫、青綠、洋紅）；左側浮動玻璃側欄、頂部瀏覽器外框（網址跟著頁面變）。
   九塊毛玻璃面板是同一批 DOM：切頁時內容先淡出 → 空白玻璃滑動／變形到新位置（多的面板併入鄰塊並淡掉）→ 內容依序淡入，
   數字從 0 跑到定值（$0.00 → $2.41M）、線圖由左畫出、長條長高、環圈掃開、點陣地圖的點逐顆亮起、城市光暈脈動。
   頁面：Home（KPI、30 天營收線圖含 Black Friday 標記、Today 達成環＋每小時長條、最近訂單、地區營收、AI assistant）、
   Users（KPI、點陣世界地圖熱區、Top countries、每週新註冊、裝置環圈、留存世代表）、
   Finance（營收 vs 支出雙線＋盈虧填色與交叉點、6M／1Y／All、2×2 KPI、支出環圈、AI 成本堆疊長條、單位經濟）、
   Products（四張產品卡、6 個月堆疊銷量、庫存對再訂購點、評分與退貨率）。右上可換 5 種主題。
   設計尺寸 1440×900，以 --s 等比縮放。對外：oqHTML(name)、initOqs()。外觀在 style.css 的 .oqx。 */
const OQ = {W: 1440, H: 900, MW: 1182, G: 16};
const oqS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const OQ_I = {
  home: '<path d="M4 11 12 4.5l8 6.5"/><path d="M6 9.6V19.5h12V9.6"/><path d="M10 19.5v-5h4v5"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.2 13.8a5.4 5.4 0 0 1 3.3 5.2"/>',
  wallet: '<rect x="3.5" y="6" width="17" height="13" rx="2.6"/><path d="M3.5 10h17"/><path d="M15.5 14.6h2"/>',
  box: '<path d="M12 3.5 19.5 7.5v9L12 20.5 4.5 16.5v-9z"/><path d="M4.5 7.5 12 11.5l7.5-4M12 11.5v9"/>',
  cart: '<path d="M3.5 4.5h2.2l2.1 10.2h10.4l1.9-7.4H6.6"/><circle cx="9.3" cy="18.6" r="1.4"/><circle cx="16.6" cy="18.6" r="1.4"/>',
  report: '<path d="M6.5 3.5h8l3.5 3.5v13.5h-11.5z"/><path d="M9.5 16v-3M12.3 16v-5M15 16v-2"/>',
  msg: '<path d="M4.5 5.5h15v10.5h-9l-4.5 3.5V16h-1.5z"/>',
  mega: '<path d="M4 10v4h3l7 4.5v-13L7 10z"/><path d="M17.5 9.2a4 4 0 0 1 0 5.6"/>',
  help: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.3"/><path d="m6.3 6.3 3.4 3.4M14.3 14.3l3.4 3.4M17.7 6.3l-3.4 3.4M9.7 14.3l-3.4 3.4"/>',
  plug: '<circle cx="6.5" cy="6.5" r="2.2"/><circle cx="17.5" cy="6.5" r="2.2"/><circle cx="6.5" cy="17.5" r="2.2"/><path d="M14.5 15h6M17.5 12v6M8.7 6.5h6.6M6.5 8.7v6.6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
  search: '<circle cx="11" cy="11" r="6.3"/><path d="m16 16 4 4"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  chevD: '<path d="m7 10 5 5 5-5"/>',
  spark: '<path d="M12 4.5l1.6 5.9 5.9 1.6-5.9 1.6L12 19.5l-1.6-5.9L4.5 12l5.9-1.6z"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  palette: '<path d="M12 3.8a8.2 8.2 0 1 0 0 16.4c1.3 0 1.8-.9 1.3-2-.6-1.2.1-2.5 1.5-2.5h2.1a3.4 3.4 0 0 0 3.3-3.6A8.5 8.5 0 0 0 12 3.8z"/><circle cx="7.8" cy="11.2" r="1.1"/><circle cx="10.4" cy="7.6" r="1.1"/><circle cx="14.6" cy="7.8" r="1.1"/>',
  lock: '<rect x="6" y="10.5" width="12" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  reload: '<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19.2 4.5v3.8h-3.8"/>',
  logo: '<path d="M3 15.5c4.5-1 9.5-3.5 13.5-8" stroke-width="2"/><path d="M4.5 9.5h6M3 12.5h5" /><path d="M18.5 3.2l.8 2.3 2.3.8-2.3.8-.8 2.3-.8-2.3-2.3-.8 2.3-.8z" fill="currentColor"/>',
  dl: '<path d="M12 4.5v10M7.5 10.5l4.5 4.5 4.5-4.5M5 19.5h14"/>',
  check: '<path d="m5.5 12.5 4.2 4.2L18.5 8"/>'
};
const oqI = (k, w) => oqS(OQ_I[k], w);
const OQ_TH = [
  {n: 'Aurora', a: '#8b7bff', b: ['#4b3df0', '#0f9aa0', '#a8226a'], base: '#07070d'},
  {n: 'Ocean', a: '#4ea8ff', b: ['#1d4ed8', '#0891b2', '#312e81'], base: '#050a13'},
  {n: 'Ember', a: '#ff9a4d', b: ['#c2410c', '#9f1239', '#6b2a0c'], base: '#0c0706'},
  {n: 'Forest', a: '#3fd99a', b: ['#047857', '#0e7490', '#3f6212'], base: '#050c09'},
  {n: 'Rose', a: '#f472b6', b: ['#be185d', '#7e22ce', '#9d174d'], base: '#0d0610'}
];
/* 每頁三團極光的位置（px，設計座標） */
const OQ_BLOB = {
  home: [[-120, -420], [880, 40], [420, 520]], users: [[60, -460], [980, 160], [-200, 480]],
  finance: [[700, -480], [-260, 140], [880, 560]], products: [[380, -500], [-300, 420], [1000, 360]]
};
const OQ_PG = {
  home: {t: 'Good morning, Ram', sub: 'Friday, 19 December · 3 things need you today', url: '', sun: 1, exp: 0},
  users: {t: 'Users', sub: 'Who uses Lumora, and where', url: '/users', exp: 1},
  finance: {t: 'Finance', sub: 'Revenue, spend, AI cost and margins', url: '/finance', exp: 1},
  products: {t: 'Products', sub: 'Four devices · sales, stock and reviews', url: '/products', exp: 1}
};
const OQ_ORDER = ['home', 'users', 'finance', 'products'];
/* 點陣世界地圖（100×42，每列 25 位十六進位） */
const OQ_MAP = ["00010201ff80000201f800000","000bcbe0ff8000047fffff808","7ffe5d70fc001fd7ffffffff8","fffffc70e0e03b3fffffffffa","7ffff8e06000e7fffffffffe0","30fff8780000a7fffffffc100","003ffe7c000427fffffff8300","001fff7e000efffffffffc200","000ffff30003fffffffffe000","000ffff80003fe77fffff8000","000fffe0000f3c37ffffe2000","000fffc0000e0bf7ffffc0000","0007ffc00005c3ffffff24000","0003ff80000fc0ffffff10000","0003ff00000fffffffff00000","0000f000001fff77ffff00000","00007000003ffffc7ffe00000","00007240003fffbe3ef000000","00003c00003fffbc1c7080000","00000700003fffd0183800000","00000020003fffe8081840000","0000017c001ffff8002040000","0000007f000cfff0004100000","0000007f80007fe0003200000","000000ffc0007fc0001690000","000000fff0003fc000108e000","0000007ff8003fc0000c07000","0000007ff8003fc0000000800","0000007ff0003fc8000012000","0000003ff0003fd800007a008","0000001ff0003f100000ff000","0000001fe0001f900003ff800","0000001f80001f000003ff800","0000001f80001e000001ff800","0000001f00000e000001cf800","0000001e00000000000007000","0000003c00000000000002010","0000003800000000000001020","0000003000000000000000040","0000003000000000000000000","0000003000000000000000000","0000001000000000000000000"];
const OQ_CITY = [[-122.4, 37.8, 1], [-118.2, 34, .9], [-74, 40.7, 1], [-87.6, 41.9, .6], [-79.4, 43.7, .5], [-99.1, 19.4, .5], [-46.6, -23.5, .8], [-0.1, 51.5, .9], [13.4, 52.5, .7], [2.3, 48.9, .6], [3.4, 6.5, .4], [55.3, 25.2, .5], [72.8, 19, 1], [77.2, 28.6, .9], [77.6, 13, .8], [103.8, 1.3, .6], [139.7, 35.7, .8], [127, 37.5, .5], [151.2, -33.9, .5]];
const OQ_RING = [0, 1, 2, 6, 7, 12, 13, 16];

/* ---------- 共用小工具 ---------- */
const oqF = n => Math.round(n).toLocaleString('en-US');
function oqFmt(v, f){
  switch (f) {
    case 'usd': return v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? '$' + Math.round(v / 1e3) + 'K' : '$' + v.toFixed(2);
    case 'usdk1': return v >= 1e3 ? '$' + (v / 1e3).toFixed(1) + 'K' : '$' + v.toFixed(2);
    case 'usd2': return '$' + v.toFixed(2);
    case 'int': return oqF(v);
    case 'pct1': return v.toFixed(1) + '%';
    case 'pct0': return Math.round(v) + '%';
    case 'mreq': return v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : oqF(v);
    case 'dec2': return v.toFixed(2);
    case 'ms': return Math.round(v) + ' ms';
    case 'x1': return v.toFixed(1) + '×';
    case 'mo': return v.toFixed(1) + ' mo';
    default: return String(v);
  }
}
const oqN = (v, f, cls, pre) => `<b class="oqn${cls ? ' ' + cls : ''}" data-nv="${v}" data-f="${f}"${pre ? ` data-p="${pre}"` : ''}>${pre || ''}${oqFmt(v, f)}</b>`;
const oqC = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'];
/* Catmull-Rom 取樣成平滑折線 */
function oqCurve(vals, W, H, mn, mx, pad){
  pad = pad || 0; const n = vals.length, X = i => pad + i / (n - 1) * (W - 2 * pad), Y = v => H - (v - mn) / (mx - mn) * H;
  const P = vals.map((v, i) => [X(i), Y(v)]), out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
    for (let k = 0; k < 14; k++) { const t = k / 14, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(P[n - 1]); return {pts: out, P, X, Y};
}
const oqD = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
let oqUid = 0;
/* 迷你走勢線（KPI 用） */
function oqSpark(vals, w, h, col){
  const id = 'oqg' + (++oqUid), mn = Math.min(...vals), mx = Math.max(...vals), c = oqCurve(vals, w, h - 6, mn - (mx - mn) * .15, mx + (mx - mn) * .05), e = c.P[c.P.length - 1];
  return `<svg class="oqsp" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="--k:${col}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
<g transform="translate(0 4)"><path class="oqar" d="${oqD(c.pts)}L${w} ${h}L0 ${h}Z" fill="url(#${id})"/><path class="oqdl" pathLength="1" d="${oqD(c.pts)}" stroke="${col}" stroke-width="2" fill="none" stroke-linecap="round"/><circle class="oqed" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="3" fill="${col}" stroke="rgba(255,255,255,.75)" stroke-width="1.2"/></g></svg>`;
}
/* 環圈：segs = [[值,色],…]；data-a／data-l 以周長換算，JS 依序掃開 */
function oqRing(size, sw, segs, center, grad){
  const r = (size - sw) / 2, C = 2 * Math.PI * r, tot = segs.reduce((s, x) => s + x[0], 0), gap = segs.length > 1 ? 2.2 : 0; let a = 0; const id = 'oqr' + (++oqUid);
  const cs = segs.map(([v, col]) => { const l = Math.max(0, v / tot * C - gap); const h = `<circle class="oqrs" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${grad ? `url(#${id})` : col}" stroke-width="${sw}" stroke-linecap="${segs.length > 1 ? 'butt' : 'round'}" data-a="${a.toFixed(2)}" data-l="${l.toFixed(2)}" data-c="${C.toFixed(2)}" stroke-dasharray="${l.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-a).toFixed(2)}"/>`; a += v / tot * C; return h; }).join('');
  return `<div class="oqrg" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${grad ? `<defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="var(--c2)"/><stop offset="1" stop-color="var(--c1)"/></linearGradient></defs>` : ''}<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="${sw}"/><g transform="rotate(-90 ${size / 2} ${size / 2})">${cs}</g></svg><div class="oqrc">${center}</div></div>`;
}
const oqHead = (t, s, right) => `<div class="oqph"><div><h3>${t}</h3>${s ? `<p>${s}</p>` : ''}</div>${right || ''}</div>`;
const oqChip = (v, up, good) => `<span class="oqchip ${good === false ? 'bad' : ''}">${up ? '▲' : '▼'} ${v}</span>`;
const oqLeg = items => `<div class="oqleg">${items.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`;
const oqHb = (w, c, d) => `<div class="oqhb"><i style="--w:${w}%;background:${c};--bd:${d || 0}s"></i></div>`;

/* ---------- 產品插畫（淺灰攝影棚底） ---------- */
function oqProd(k){
  const id = 'oqpd' + (++oqUid);
  const bg = `<defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f6f8"/><stop offset="1" stop-color="#d6d6db"/></linearGradient>
<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcdce1"/></linearGradient>
<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b5d63"/><stop offset=".28" stop-color="#d9dbe0"/><stop offset=".52" stop-color="#8c8f96"/><stop offset=".8" stop-color="#e4e5e9"/><stop offset="1" stop-color="#6a6c72"/></linearGradient>
<radialGradient id="${id}o" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#55555b"/><stop offset=".55" stop-color="#1c1c20"/><stop offset="1" stop-color="#060607"/></radialGradient>
<radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd09a"/><stop offset=".45" stop-color="#ff8a2a"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><rect width="200" height="120" fill="url(#${id}b)"/>`;
  const art = {
    buds: `<ellipse cx="104" cy="104" rx="60" ry="8" fill="url(#${id}s)"/>
<g transform="rotate(-9 100 62)"><rect x="64" y="30" width="72" height="30" rx="14" fill="url(#${id}w)" stroke="#c9c9cf" stroke-width=".8"/><rect x="70" y="40" width="60" height="16" rx="8" fill="#e9e9ed"/></g>
<rect x="66" y="56" width="70" height="42" rx="17" fill="url(#${id}w)" stroke="#c6c6cc" stroke-width=".8"/><path d="M68 60h66" stroke="#e7b98a" stroke-width="1.6"/><ellipse cx="101" cy="60" rx="32" ry="4.5" fill="#d8d8de"/>
<g fill="#fbfbfc" stroke="#bdbdc4" stroke-width=".7"><circle cx="88" cy="54" r="6.5"/><circle cx="113" cy="53" r="6.5"/></g><circle cx="88" cy="54" r="2.2" fill="#7c7c84"/><circle cx="113" cy="53" r="2.2" fill="#7c7c84"/>
<g transform="rotate(-24 150 92)"><rect x="147" y="86" width="7" height="22" rx="3.5" fill="url(#${id}w)" stroke="#bdbdc4" stroke-width=".7"/><circle cx="150.5" cy="86" r="8" fill="url(#${id}w)" stroke="#bdbdc4" stroke-width=".7"/><circle cx="148" cy="84" r="2.4" fill="#6f6f77"/></g>
<g transform="rotate(16 172 84)"><rect x="169" y="80" width="7" height="20" rx="3.5" fill="url(#${id}w)" stroke="#bdbdc4" stroke-width=".7"/><circle cx="172.5" cy="80" r="7.5" fill="url(#${id}w)" stroke="#bdbdc4" stroke-width=".7"/></g>`,
    ring: `<ellipse cx="110" cy="106" rx="52" ry="7" fill="url(#${id}s)"/><ellipse cx="108" cy="60" rx="38" ry="46" fill="url(#${id}m)"/><ellipse cx="114" cy="60" rx="27" ry="37" fill="#26262b"/><ellipse cx="117" cy="60" rx="22" ry="33" fill="#e2e2e6"/>
<path d="M84 26q-8 34 0 68" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M122 28q8 30 0 64" stroke="#3a3a40" stroke-width="3" fill="none"/>`,
    orb: `<ellipse cx="100" cy="106" rx="46" ry="7" fill="url(#${id}s)"/><circle cx="100" cy="62" r="40" fill="url(#${id}o)"/>
<path d="M62 52a40 40 0 0 1 76 0z" fill="#9aa0aa" fill-opacity=".22"/><ellipse cx="100" cy="52" rx="38" ry="7" fill="#0b0b0d" stroke="#8a8f98" stroke-opacity=".5"/><ellipse cx="100" cy="54" rx="24" ry="9" fill="url(#${id}g)"/>
<path d="M76 34q20-14 46-4" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="84" cy="80" r="16" fill="#fff" fill-opacity=".04"/>`,
    lens: `<ellipse cx="100" cy="98" rx="78" ry="6" fill="url(#${id}s)"/><path d="M150 50 182 36l6 8-30 14" fill="#141416"/><path d="M47 52 22 40l-5 7 26 13" fill="#141416"/>
<rect x="40" y="46" width="52" height="38" rx="11" fill="#fff" fill-opacity=".45" stroke="#121214" stroke-width="6"/><rect x="106" y="44" width="54" height="38" rx="11" fill="#fff" fill-opacity=".45" stroke="#121214" stroke-width="6"/>
<path d="M92 56q7-6 14 0" stroke="#121214" stroke-width="5" fill="none"/><path d="M48 54l10-4M114 52l10-4" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>`
  }[k];
  return `<svg class="oqpi" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">${bg}${art}</svg>`;
}
const oqTh = k => `<i class="oqth">${oqProd(k)}</i>`;
const OQ_PROD = [
  ['buds', 'Lumora Buds', 'AUDIO', 199, 4.8, '2,914', 4820, '60 days', 96, 'var(--c1)', 2410, 'Best seller', [1.2, 1.4, 1.5, 1.7, 1.8, 2.1, 2.4]],
  ['ring', 'Lumora Ring', 'HEALTH', 349, 4.7, '1,386', 1240, 'Low stock', 22, 'var(--rd)', 1180, '', [.7, .8, .82, .9, 1, 1.05, 1.18]],
  ['orb', 'Lumora Orb', 'HOME', 279, 4.6, '1,102', 3060, '96 days', 55, 'var(--c3)', 960, '', [.6, .65, .7, .72, .8, .86, .96]],
  ['lens', 'Lumora Lens', 'VISION', 449, 4.5, '418', 690, 'Low stock', 12, 'var(--rd)', 640, 'New', [.1, .15, .25, .3, .4, .5, .64]]
];
const oqStars = r => `<span class="oqst">${[0, 1, 2, 3, 4].map(i => `<i class="${r - i >= .75 ? 'f' : r - i >= .25 ? 'h' : ''}">★</i>`).join('')}</span>`;
const oqAv = (n, h) => `<i class="oqav" style="--h:${h}">${n.split(' ').map(s => s[0]).join('')}</i>`;

/* ---------- 版位：九塊面板在每頁的位置 ---------- */
function oqSplit(y, h, ws, x0, W){
  x0 = x0 || 0; W = W || OQ.MW; const tot = ws.reduce((a, b) => a + b, 0), free = W - OQ.G * (ws.length - 1); let x = x0;
  return ws.map(w => { const ww = Math.round(free * w / tot); const r = [x, y, ww, h]; x += ww + OQ.G; return r; });
}
function oqLayout(p){
  const G = OQ.G, R1 = [0, 128], R2 = [144, 316], R3 = [476, 286];
  if (p === 'home') { const a = oqSplit(...R1, [1, 1, 1, 1]), b = oqSplit(...R2, [767, 418]), c = oqSplit(...R3, [555, 295, 323]); return [...a, ...b, ...c]; }
  if (p === 'users') { const a = oqSplit(...R1, [1, 1, 1, 1]), b = oqSplit(...R2, [826, 361]), c = oqSplit(...R3, [484, 295, 396]); return [...a, ...b, ...c]; }
  if (p === 'finance') {
    const [big, col] = oqSplit(0, 460, [826, 361]); const k1 = oqSplit(0, 222, [1, 1], col[0], col[2]), k2 = oqSplit(238, 222, [1, 1], col[0], col[2]);
    const c = oqSplit(...R3, [390, 418, 361]);
    return [k1[0], k1[1], k2[0], k2[1], big, c[2], c[0], c[1], {hide: 5}];
  }
  const a = oqSplit(0, 360, [1, 1, 1, 1]), c = oqSplit(376, 386, [555, 347, 267]);
  return [...a, c[0], c[2], c[1], {hide: 4}, {hide: 5}];
}

/* ---------- 各頁內容（傳入面板寬高，圖表用實際像素） ---------- */
function oqKpi(ic, col, label, v, f, chip, up, good, sub, sp, pre){
  return `<div class="oqkp"><div class="oqkh"><i class="oqic" style="--k:${col}">${oqI(ic)}</i><span>${label}</span>${oqChip(chip, up, good)}</div>${oqN(v, f, 'big', pre)}<small>${sub}</small><div class="oqks">${oqSpark(sp, 120, 46, col)}</div></div>`;
}
function oqFinKpi(ic, col, label, v, f, chip, up, good, sub, sp){
  return `<div class="oqfk"><div class="oqkh"><i class="oqic" style="--k:${col}">${oqI(ic)}</i>${oqChip(chip, up, good)}</div><span class="oqfl">${label}</span>${oqN(v, f, 'big')}<small>${sub}</small><div class="oqfs">${oqSpark(sp, 150, 52, good === false ? 'var(--rd)' : col)}</div></div>`;
}
const OQ_REV = {
  rev: {lab: ['Nov 20', 'Nov 25', 'Nov 30', 'Dec 5', 'Dec 10', 'Dec 15', 'Dec 19'], mx: 173, y: ['$173K', '$130K', '$86K', '$43K', '$0K'], f: v => '$' + v.toFixed(1) + 'K',
    v: [58, 57, 54, 60, 62, 63, 61, 64, 165, 92, 58, 124, 70, 62, 66, 65, 63, 66, 69, 64, 60, 64, 67, 62, 65, 68, 67, 64, 67, 72]},
  usr: {lab: ['Nov 20', 'Nov 25', 'Nov 30', 'Dec 5', 'Dec 10', 'Dec 15', 'Dec 19'], mx: 120, y: ['120K', '90K', '60K', '30K', '0'], f: v => v.toFixed(1) + 'K DAU',
    v: [84, 86, 85, 88, 90, 89, 91, 93, 112, 101, 94, 106, 95, 92, 93, 94, 92, 95, 96, 94, 93, 95, 96, 94, 95, 97, 96, 95, 96, 98]}
};
function oqLine(mode, W, H){
  const D = OQ_REV[mode], c = oqCurve(D.v, W, H, 0, D.mx), id = 'oql' + (++oqUid), pk = D.v.indexOf(Math.max(...D.v)), P = c.P[pk];
  return `<div class="oqan oqlc" data-ch="rev" data-mode="${mode}"><div class="oqyx">${D.y.map(s => `<span>${s}</span>`).join('')}</div><div class="oqplot" style="width:${W}px;height:${H}px">
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" overflow="visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c1)" stop-opacity=".42"/><stop offset="1" stop-color="var(--c1)" stop-opacity="0"/></linearGradient></defs>
${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${(i * H / 4).toFixed(1)}H${W}" stroke="rgba(255,255,255,.06)"/>`).join('')}
<path class="oqar" d="${oqD(c.pts)}L${W} ${H}L0 ${H}Z" fill="url(#${id})"/><path class="oqdl" pathLength="1" d="${oqD(c.pts)}" stroke="var(--c1)" stroke-width="2.2" fill="none"/>
<circle class="oqed" cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="4" fill="#fff" stroke="var(--c1)" stroke-width="2"/></svg>
<span class="oqtag oqed" style="left:${P[0].toFixed(0)}px;top:${(P[1] - 30).toFixed(0)}px">Black Friday</span>
<div class="oqhov"><i></i><b></b><span></span></div></div><div class="oqxx" style="width:${W}px">${D.lab.map(s => `<span>${s}</span>`).join('')}</div></div>`;
}
function oqHome(L){
  const k = [
    oqKpi('wallet', 'var(--c1)', 'Revenue', 2410000, 'usd', '11.5%', 1, 1, 'vs last month', [1.6, 1.7, 1.75, 1.9, 2, 2.1, 2.25, 2.41]),
    oqKpi('users', 'var(--c2)', 'Active users', 284600, 'int', '8.4%', 1, 1, 'vs last month', [240, 248, 252, 260, 266, 272, 279, 284.6]),
    oqKpi('cart', 'var(--c3)', 'Orders', 4986, 'int', '14.2%', 1, 1, 'vs last month', [3.9, 3.8, 4, 4.1, 4.05, 4.3, 4.5, 4.98]),
    oqKpi('spark', 'var(--gr)', 'Net profit', 706000, 'usd', '30.3%', 1, 1, 'vs last month', [480, 500, 470, 520, 540, 600, 640, 706])
  ];
  const rw = L[4][2] - 36 - 48, rev = `<div class="oqc0">${oqHead('Revenue', 'Last 30 days · by day', `<div class="oqseg" data-g="rev"><button class="on" data-a="seg" data-v="rev">Revenue</button><button data-a="seg" data-v="usr">Users</button></div>`)}<div class="oqlw">${oqLine('rev', rw, 190)}</div></div>`;
  const hrs = [3, 2.4, 2, 1.8, 2, 2.6, 4, 6, 8, 9.5, 10.5, 11, 12, 13.4, 12.6, 11.8];
  const today = `<div class="oqc0">${oqHead('Today', 'Friday, 19 December', '<span class="oqlive"><i></i>Live</span>')}
<div class="oqtd">${oqRing(124, 12, [[86, '']], `${oqN(86, 'pct0')}<small>of daily goal</small>`, 1)}<div class="oqtl">${[['Revenue', 'var(--c1)', 86400, 'usdk1'], ['Orders', 'var(--c2)', 612, 'int'], ['Sign-ups', 'var(--c3)', 1048, 'int'], ['AI requests', 'var(--c4)', 2410000, 'mreq']].map(([n, c, v, f]) => `<div><i style="background:${c}"></i><span>${n}</span>${oqN(v, f)}</div>`).join('')}</div></div>
<div class="oqrh"><span>Revenue by hour</span><span>00:00 – now</span></div><div class="oqhr">${Array.from({length: 24}, (_, i) => i < hrs.length ? `<i class="oqbr" style="height:${(hrs[i] / 13.4 * 100).toFixed(0)}%;--bd:${(i * .03).toFixed(2)}s"></i>` : '<i class="fu"></i>').join('')}</div></div>`;
  const ord = [['buds', 'Lumora Buds', '#48213 · 2 × $199', 'Maya Chen', 28, '$398', 'Paid', '2 min'], ['lens', 'Lumora Lens', '#48212 · 1 × $449', 'Aarav Shah', 200, '$449', 'Shipped', '9 min'], ['ring', 'Lumora Ring', '#48211 · 1 × $349', 'Lena Fischer', 330, '$349', 'Paid', '14 min'], ['orb', 'Lumora Orb', '#48210 · 1 × $279', 'Rafael Costa', 150, '$279', 'Refunded', '22 min'], ['buds', 'Lumora Buds', '#48209 · 1 × $199', 'Grace Kim', 270, '$199', 'Shipped', '31 min']];
  const orders = `<div class="oqc0">${oqHead('Recent orders', '4,986 orders in the last 30 days', '<button class="oqlink" data-a="nx" data-m="Opening all orders…">View all</button>')}<div class="oqol">${ord.map((o, i) => `<div class="oqor" style="--bd:${(i * .06).toFixed(2)}s">${oqTh(o[0])}<div class="oqon"><b>${o[1]}</b><small>${o[2]}</small></div><div class="oqoc">${oqAv(o[3], o[4])}<span>${o[3]}</span></div><b class="oqoa">${o[5]}</b><span class="oqsts ${o[6].toLowerCase()}">${o[6]}</span><small class="oqot">${o[7]}</small></div>`).join('')}</div></div>`;
  const reg = [['North America', 38, 'var(--c1)'], ['Europe', 27, 'var(--c2)'], ['Asia Pacific', 26, 'var(--c3)'], ['Latin America', 6, 'var(--c4)'], ['Africa &amp; ME', 3, 'rgba(255,255,255,.35)']];
  const region = `<div class="oqc0">${oqHead('Revenue by region', 'Last 30 days')}<div class="oqrl">${reg.map(([n, v, c], i) => `<div><div class="oqrr"><span>${n}</span>${oqN(v, 'pct0')}</div>${oqHb(v / 40 * 100, c, i * .06)}</div>`).join('')}</div></div>`;
  const ai = `<div class="oqc0">${oqHead('AI assistant', 'Today', `<button class="oqmini" data-a="nx" data-m="AI assistant settings">${oqI('spark')}</button>`)}<div class="oqai">${oqN(2410000, 'mreq', 'big')}<span>requests</span></div>
<div class="oqas"><div><small>Latency p50</small>${oqN(412, 'ms')}</div><div><small>Cost today</small>${oqN(13900, 'usdk1')}</div><div><small>Success</small>${oqN(99.8, 'pct1')}</div></div>
<div class="oqstk">${[[50, 'var(--c1)'], [26, 'var(--c2)'], [16, 'var(--c3)'], [8, 'var(--c4)']].map(([v, c], i) => `<i style="--w:${v}%;background:${c};--bd:${(i * .08).toFixed(2)}s"></i>`).join('')}</div>
<div class="oqal">${[['Reasoning', 50, 'var(--c1)'], ['Voice', 26, 'var(--c2)'], ['Vision', 16, 'var(--c3)'], ['Embeddings', 8, 'var(--c4)']].map(([n, v, c]) => `<div><i style="background:${c}"></i><span>${n}</span><b>${v}%</b></div>`).join('')}</div></div>`;
  return [...k, rev, today, orders, region, ai];
}
function oqUsers(L){
  const k = [
    oqKpi('users', 'var(--c1)', 'Active users', 284600, 'int', '8.4%', 1, 1, 'monthly active', [240, 248, 252, 260, 266, 272, 279, 284.6]),
    oqKpi('spark', 'var(--c2)', 'Daily active', 96240, 'int', '5.9%', 1, 1, '33.8% of monthly', [80, 82, 84, 86, 88, 90, 93, 96]),
    oqKpi('cal', 'var(--c3)', 'New sign-ups', 31480, 'int', '12.1%', 1, 1, 'last 30 days', [22, 24, 23, 26, 25, 28, 30, 31.5]),
    oqKpi('users', 'var(--gr)', 'Retention (D30)', 46.2, 'pct1', '1.8 pts', 1, 1, 'still active after 30 days', [41, 42, 41.5, 43, 44, 44.5, 45.6, 46.2])
  ];
  const map = `<div class="oqc0">${oqHead('Where your users are', 'Active users by city · last 30 days', '<div class="oqscale"><span>Fewer</span><i></i><span>More</span></div>')}<div class="oqan oqmap"><canvas width="1520" height="520"></canvas></div></div>`;
  const ct = [['US', 'United States', 72410, 25.4], ['IN', 'India', 48920, 17.2], ['GB', 'United Kingdom', 26310, 9.2], ['DE', 'Germany', 21780, 7.7], ['BR', 'Brazil', 18240, 6.4], ['JP', 'Japan', 16920, 5.9]];
  const top = `<div class="oqc0">${oqHead('Top countries', '284,600 active users')}<div class="oqct">${ct.map(([c, n, v, p], i) => `<div><div class="oqcr"><em>${c}</em><span>${n}</span>${oqN(v, 'int')}<small>${p}%</small></div>${oqHb(p / 26 * 100, 'var(--c1)', i * .05)}</div>`).join('')}</div></div>`;
  const su = [5.2, 5.6, 5.8, 5.6, 5.3, 5.5, 5.6, 5.2, 5.2, 5.1, 4.8, 4.9], xl = ['Oct 6', '', 'Oct 20', '', 'Nov 3', '', 'Nov 17', '', 'Dec 1', '', 'Dec 15', ''];
  const sign = `<div class="oqc0">${oqHead('New sign-ups', 'Per week, last 12 weeks', oqN(31480, 'int', 'hd', '+'))}<div class="oqbc"><div class="oqyx">${['9K', '6K', '3K', '0K'].map(s => `<span>${s}</span>`).join('')}</div><div class="oqbars">${su.map((v, i) => `<div><i class="oqbr" style="height:${(v / 9 * 100).toFixed(1)}%;background:linear-gradient(180deg,var(--c2),color-mix(in srgb,var(--c2) 70%,#0a3a44));--bd:${(i * .04).toFixed(2)}s"></i><small>${xl[i]}</small></div>`).join('')}</div></div></div>`;
  const dv = [['iOS', 44, 'var(--c1)'], ['Android', 31, 'var(--c2)'], ['Web', 17, 'var(--c3)'], ['macOS', 8, 'var(--c4)']];
  const dev = `<div class="oqc0">${oqHead('Devices', 'Share of sessions')}<div class="oqdv">${oqRing(112, 14, dv.map(d => [d[1], d[2]]), `${oqN(75, 'pct0')}<small>mobile</small>`)}<div class="oqtl sm">${dv.map(([n, v, c]) => `<div><i style="background:${c}"></i><span>${n}</span><b>${v}%</b></div>`).join('')}</div></div></div>`;
  const coh = [['Jun \u201926', [100, 47, 43, 39, 36, 34]], ['Jul \u201926', [100, 50, 46, 42, 38]], ['Aug \u201926', [100, 53, 49, 45]], ['Sep \u201926', [100, 56, 51]], ['Oct \u201926', [100, 59]], ['Nov \u201926', [100]]];
  const cohort = `<div class="oqc0">${oqHead('Retention by cohort', 'Share still active, by month after joining')}<div class="oqch"><span></span>${['M0', 'M1', 'M2', 'M3', 'M4', 'M5'].map(m => `<span class="h">${m}</span>`).join('')}${coh.map(([n, r], i) => `<span class="l">${n}</span>${[0, 1, 2, 3, 4, 5].map(j => r[j] != null ? `<i class="oqcc" style="--o:${(r[j] / 100 * .85 + .1).toFixed(2)};--cd:${((i + j) * .07).toFixed(2)}s">${r[j]}</i>` : '<i class="em"></i>').join('')}`).join('')}</div></div>`;
  return [...k, map, top, sign, dev, cohort];
}
const OQ_FIN = {
  lab: ['Jun \u201925', 'Jul', 'Aug \u201925', 'Sep', 'Oct \u201925', 'Nov', 'Dec \u201925', 'Jan', 'Feb \u201926', 'Mar', 'Apr \u201926', 'May', 'Jun \u201926', 'Jul', 'Aug \u201926', 'Sep', 'Oct', 'Nov'],
  rev: [.55, .62, .72, .86, 1.02, 1.18, 1.12, 1.0, .98, 1.05, 1.2, 1.35, 1.5, 1.65, 1.8, 1.98, 2.18, 2.41],
  exp: [.9, .94, .96, .92, .88, .9, 1.0, 1.08, 1.16, 1.22, 1.25, 1.24, 1.26, 1.32, 1.4, 1.5, 1.6, 1.71]
};
function oqPnl(range, W, H){
  const n = {m6: 6, y1: 12, all: 18}[range], rv = OQ_FIN.rev.slice(-n), ex = OQ_FIN.exp.slice(-n), lab = OQ_FIN.lab.slice(-n);
  const lo = Math.floor(Math.min(...rv, ...ex) * 2) / 2 - (range === 'all' ? 0 : .25), hi = Math.max(2.5, Math.ceil(Math.max(...rv, ...ex) * 2) / 2);
  const mn = Math.max(0, lo), A = oqCurve(rv, W, H, mn, hi), B = oqCurve(ex, W, H, mn, hi), id = 'oqf' + (++oqUid);
  const bw = oqD(A.pts) + 'L' + B.pts.slice().reverse().map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  const aboveB = oqD(B.pts) + `L${W} -20L0 -20Z`, aboveA = oqD(A.pts) + `L${W} -20L0 -20Z`;
  const xs = []; for (let i = 1; i < A.pts.length; i++) { const d0 = A.pts[i - 1][1] - B.pts[i - 1][1], d1 = A.pts[i][1] - B.pts[i][1]; if (d0 * d1 < 0) { const u = d0 / (d0 - d1); xs.push([A.pts[i - 1][0] + (A.pts[i][0] - A.pts[i - 1][0]) * u, A.pts[i - 1][1] + (A.pts[i][1] - A.pts[i - 1][1]) * u]); } }
  const ticks = []; for (let v = hi; v >= mn - 1e-6; v -= (hi - mn) / 4) ticks.push(v >= 1 ? '$' + v.toFixed(2) + 'M' : '$' + Math.round(v * 1000) + 'K');
  const step = n > 12 ? 2 : n > 6 ? 2 : 1, xl = lab.map((s, i) => (i % step === 0 || i === n - 1) ? s.replace(/^(\w+)$/, '$1') : '');
  return `<div class="oqan oqlc oqpnl" data-ch="pnl" data-r="${range}"><div class="oqyx">${ticks.map(s => `<span>${s}</span>`).join('')}</div><div class="oqplot" style="width:${W}px;height:${H}px">
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" overflow="visible"><defs><clipPath id="${id}g"><path d="${aboveB}"/></clipPath><clipPath id="${id}r"><path d="${aboveA}"/></clipPath><clipPath id="${id}w"><rect class="oqwipe" x="-6" y="-30" width="0" height="${H + 60}"/></clipPath>
<linearGradient id="${id}gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gr)" stop-opacity=".55"/><stop offset="1" stop-color="var(--gr)" stop-opacity=".18"/></linearGradient><linearGradient id="${id}rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--rd)" stop-opacity=".5"/><stop offset="1" stop-color="var(--rd)" stop-opacity=".2"/></linearGradient></defs>
${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${(i * H / 4).toFixed(1)}H${W}" stroke="rgba(255,255,255,.06)"/>`).join('')}
<g clip-path="url(#${id}w)"><path d="${bw}" fill="url(#${id}gg)" clip-path="url(#${id}g)"/><path d="${bw}" fill="url(#${id}rg)" clip-path="url(#${id}r)"/>
<path d="${oqD(B.pts)}" stroke="var(--c4)" stroke-width="2.2" fill="none"/><path d="${oqD(A.pts)}" stroke="var(--c2)" stroke-width="2.4" fill="none"/>
${xs.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.2" fill="#15151c" stroke="#fff" stroke-width="1.6"/>`).join('')}</g></svg>
<div class="oqhov"><i></i><b></b><span></span></div></div><div class="oqxx" style="width:${W}px">${xl.map(s => `<span>${s}</span>`).join('')}</div></div>`;
}
function oqFinance(L){
  const k = [
    oqFinKpi('wallet', 'var(--c2)', 'Revenue', 2410000, 'usd', '11.5%', 1, 1, 'vs last month', [1.6, 1.7, 1.75, 1.9, 2, 2.1, 2.25, 2.41]),
    oqFinKpi('cart', 'var(--rd)', 'Expenses', 1710000, 'usd', '5.2%', 1, false, 'vs last month', [1.5, 1.52, 1.66, 1.58, 1.55, 1.6, 1.64, 1.71]),
    oqFinKpi('spark', 'var(--c3)', 'AI cost', 418000, 'usd', '9.6%', 1, false, 'inference, 30 days', [300, 320, 330, 350, 370, 380, 400, 418]),
    oqFinKpi('users', 'var(--c2)', 'Cost per user', 5.99, 'usd2', '2.9%', 0, 1, 'all costs ÷ users', [6.6, 6.5, 6.55, 6.3, 6.35, 6.2, 6.1, 5.99])
  ];
  const big = `<div class="oqc0">${oqHead('Revenue vs expenses', `<span class="oqpl">${oqN(706000, 'usd', 'hd', '+')}<span>net profit in November</span><em>Profitable 6 months running</em></span>`, `<div class="oqseg" data-g="pnl"><button data-a="rng" data-v="m6">6M</button><button data-a="rng" data-v="y1">1Y</button><button class="on" data-a="rng" data-v="all">All</button></div>`)}
${oqLeg([['Revenue', 'var(--c2)'], ['Expenses', 'var(--c4)'], ['Profit', 'var(--gr)'], ['Loss', 'var(--rd)']]).replace('oqleg', 'oqleg ln')}<div class="oqlw">${oqPnl('all', L[4][2] - 36 - 56, 300)}</div></div>`;
  const ex = [['Payroll', 702, 41, 'var(--c1)'], ['AI inference', 418, 25, 'var(--c3)'], ['Cloud', 236, 14, 'var(--c2)'], ['Marketing', 214, 13, 'var(--c4)'], ['Manufacturing', 96, 6, 'var(--gr)'], ['Other', 40, 2, 'rgba(255,255,255,.4)']];
  const money = `<div class="oqc0">${oqHead('Where the money goes', 'Expenses in November')}<div class="oqmg">${oqRing(132, 15, ex.map(e => [e[2], e[3]]), `<small>Total</small>${oqN(1710000, 'usd')}`)}<div class="oqml">${ex.map(([n, v, p, c]) => `<div><i style="background:${c}"></i><span>${n}</span><b>$${v}K</b><small>${p}%</small></div>`).join('')}</div></div></div>`;
  const wk = ['Oct 27', 'Nov 3', 'Nov 10', 'Nov 17', 'Nov 24', 'Dec 1', 'Dec 8', 'Dec 15'], tot = [62, 66, 70, 74, 79, 85, 92, 100];
  const aic = `<div class="oqc0">${oqHead('AI cost by model', 'Per week, last 8 weeks', '<b class="oqhv">$100K / week</b>')}${oqLeg([['Reasoning', 'var(--c1)'], ['Voice', 'var(--c2)'], ['Vision', 'var(--c3)'], ['Embeddings', 'var(--c4)']])}
<div class="oqbc st"><div class="oqyx">${['$120K', '$80K', '$40K', '$0K'].map(s => `<span>${s}</span>`).join('')}</div><div class="oqbars">${tot.map((t, i) => `<div><div class="oqsb" style="height:${(t / 120 * 100).toFixed(1)}%;--bd:${(i * .05).toFixed(2)}s">${[[8, 'var(--c4)'], [16, 'var(--c3)'], [26, 'var(--c2)'], [50, 'var(--c1)']].map(([p, c]) => `<i style="flex:${p};background:${c}"></i>`).join('')}</div><small>${wk[i]}</small></div>`).join('')}</div></div></div>`;
  const unit = `<div class="oqc0">${oqHead('Unit economics', 'Per active user, monthly', '<b class="oqhv">$8.48 / user</b>')}<div class="oqstk ue">${[[1.47, 'var(--c3)'], [4.52, 'var(--c2)'], [2.49, 'var(--gr)']].map(([v, c], i) => `<i style="--w:${(v / 8.48 * 100).toFixed(1)}%;background:${c};--bd:${(i * .08).toFixed(2)}s"></i>`).join('')}</div>${oqLeg([['AI per user', 'var(--c3)'], ['Other cost', 'var(--c2)'], ['Margin', 'var(--gr)']])}
<div class="oqtiles">${[['Revenue per user', 8.48, 'usd2'], ['Cost per user', 5.99, 'usd2'], ['AI cost per user', 1.47, 'usd2'], ['Operating margin', 29.3, 'pct1'], ['LTV : CAC', 4.2, 'x1'], ['Payback', 5.1, 'mo']].map(([n, v, f]) => `<div><small>${n}</small>${oqN(v, f)}</div>`).join('')}</div></div>`;
  return [...k, big, unit, money, aic, ''];
}
function oqProducts(L){
  const cards = OQ_PROD.map(p => `<div class="oqpc"><div class="oqim">${oqProd(p[0])}${p[11] ? `<em>${p[11]}</em>` : ''}</div><div class="oqpr"><small>${p[2]}</small><b>$${p[3]}</b></div><h4>${p[1]}</h4>
<div class="oqrt">${oqStars(p[4])}<b>${p[4]}</b><small>(${p[5]})</small></div><div class="oqsk"><span>${oqF(p[6])} in stock</span><span class="${p[7] === 'Low stock' ? 'low' : ''}">${p[7]}</span></div>${oqHb(p[8], p[9])}
<div class="oqsd"><div><small>Sold, 30 days</small>${oqN(p[10], 'int')}</div>${oqSpark(p[12], 96, 38, p[9] === 'var(--rd)' ? ['var(--c2)', 'var(--c2)', 'var(--c3)', 'var(--c4)'][OQ_PROD.indexOf(p)] : p[9])}</div></div>`);
  const mo = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], st = [[1400, 600, 700, 0], [1600, 650, 700, 0], [1750, 700, 750, 50], [1900, 800, 800, 150], [2150, 850, 850, 250], [2410, 1180, 960, 640]];
  const units = `<div class="oqc0">${oqHead('Units sold by product', 'Last 6 months', `<b class="oqhv">${oqN(5190, 'int')} this month</b>`)}${oqLeg([['Buds', 'var(--c1)'], ['Ring', 'var(--c2)'], ['Orb', 'var(--c3)'], ['Lens', 'var(--c4)']])}
<div class="oqbc st tall"><div class="oqyx">${['6.0K', '4.0K', '2.0K', '0'].map(s => `<span>${s}</span>`).join('')}</div><div class="oqbars">${st.map((s, i) => { const t = s.reduce((a, b) => a + b, 0); return `<div><div class="oqsb thin" style="height:${(t / 6000 * 100).toFixed(1)}%;--bd:${(i * .06).toFixed(2)}s">${[[s[3], 'var(--c4)'], [s[2], 'var(--c3)'], [s[1], 'var(--c2)'], [s[0], 'var(--c1)']].filter(x => x[0]).map(([p, c]) => `<i style="flex:${p};background:${c}"></i>`).join('')}</div><small>${mo[i]}</small></div>`; }).join('')}</div></div></div>`;
  const inv = [['buds', 'Lumora Buds', 4820, 1500, 'Healthy', 'var(--c1)'], ['ring', 'Lumora Ring', 1240, 1100, 'Reorder', 'var(--rd)'], ['orb', 'Lumora Orb', 3060, 900, 'Healthy', 'var(--c3)'], ['lens', 'Lumora Lens', 690, 800, 'Reorder', 'var(--rd)']];
  const invH = `<div class="oqc0">${oqHead('Inventory', 'Stock against reorder point')}<div class="oqiv">${inv.map(([k, n, s, r, t, c], i) => `<div><div class="oqir">${oqTh(k)}<div><b>${n}</b><small>${oqF(s)} units · reorder at ${oqF(r)}</small></div><span class="oqsts ${t === 'Healthy' ? 'paid' : 'refunded'}">${t}</span></div><div class="oqhb mk">${`<i style="--w:${(s / 5000 * 100).toFixed(1)}%;background:${c};--bd:${(i * .06).toFixed(2)}s"></i>`}<u style="left:${(r / 5000 * 100).toFixed(1)}%"></u></div></div>`).join('')}</div></div>`;
  const ret = [['Buds', 2.1, 'var(--c1)'], ['Ring', 3.4, 'var(--c2)'], ['Orb', 1.8, 'var(--c3)'], ['Lens', 4.6, 'var(--rd)']];
  const rat = `<div class="oqc0">${oqHead('Ratings &amp; returns', 'All products')}<div class="oqrv">${oqN(4.72, 'dec2', 'big')}<div>${oqStars(4.72)}<small>5,820 reviews</small></div></div><p class="oqrlab">Return rate</p>
<div class="oqrl sm">${ret.map(([n, v, c], i) => `<div><div class="oqrr"><span>${n}</span><b class="${v > 4 ? 'bad' : ''}">${v}%</b></div>${oqHb(v / 5 * 100, c, i * .06)}</div>`).join('')}</div></div>`;
  return [...cards, units, rat, invH, '', ''];
}
const OQ_CT = {home: oqHome, users: oqUsers, finance: oqFinance, products: oqProducts};

/* ---------- 外殼 ---------- */
function oqHTML(name){
  const nav = (p, ic, n, extra) => `<button class="oqni" data-a="${p ? 'go' : 'nx'}" ${p ? `data-p="${p}"` : `data-m="${n} isn’t part of this demo"`}>${oqI(ic)}<span>${n}</span>${extra || ''}</button>`;
  return `<div class="oqx" role="img" aria-label="${name}">
<div class="oqst0"><div class="oqpg" data-th="0">
<div class="oqbg"><i class="oqb oqb1"></i><i class="oqb oqb2"></i><i class="oqb oqb3"></i><i class="oqgr"></i></div>
<div class="oqchr"><span class="oqtl3"><i></i><i></i><i></i></span><div class="oqurl">${oqI('lock', 2)}<span>admin.lumora.app<b></b></span>${oqI('reload', 1.8)}</div></div>
<aside class="oqside"><div class="oqbrand"><i class="oqlogo">${oqI('logo', 1.8)}</i><b>Lumora</b><em>Admin</em></div>
<label class="oqsr">${oqI('search')}<span class="oqin"><input type="text" placeholder="Search" aria-label="Search pages"></span><kbd>⌘K</kbd></label>
<p class="oqsec">Overview</p>${nav('home', 'home', 'Home')}${nav('users', 'users', 'Users')}${nav('finance', 'wallet', 'Finance')}${nav('products', 'box', 'Products')}
<p class="oqsec">Workspace</p>${nav('', 'cart', 'Orders')}${nav('', 'report', 'Reports')}${nav('', 'msg', 'Messages', '<em>12</em>')}${nav('', 'mega', 'Marketing')}${nav('', 'help', 'Support')}${nav('', 'plug', 'Integrations')}
<div class="oqsp2"></div>${nav('', 'gear', 'Settings')}<div class="oqfill"></div>
<div class="oqme">${oqAv('Ram', 260)}<div><b>Ram</b><small>Super admin</small></div><i class="oqon"></i></div></aside>
<header class="oqhd"><div class="oqtt"><h1><i class="oqsun">${oqI('sun', 1.8)}</i><span></span></h1><p></p></div>
<div class="oqtools"><button class="oqpill" data-a="date">${oqI('cal')}<span>Last 30 days</span>${oqI('chevD', 2)}</button><button class="oqsq" data-a="nx" data-m="3 alerts · 1 low-stock warning">${oqI('bell')}<i></i></button>
<button class="oqexp" data-a="exp">Export</button><button class="oqthb" data-a="thm" aria-label="Theme">${oqI('palette')}</button></div>
<div class="oqmenu oqdm">${['Today', 'Last 7 days', 'Last 30 days', 'Last 90 days', 'This year'].map(s => `<button data-a="dpick" data-v="${s}"${s === 'Last 30 days' ? ' class="on"' : ''}>${s}</button>`).join('')}</div>
<div class="oqmenu oqtm"><p>Theme</p>${OQ_TH.map((t, i) => `<button data-a="th" data-i="${i}"${i ? '' : ' class="on"'}><i style="background:radial-gradient(circle at 30% 30%,${t.b[0]},${t.b[2]} 60%,${t.b[1]})"></i>${t.n}${oqI('check', 2.2)}</button>`).join('')}</div></header>
<main class="oqmain">${Array.from({length: 9}, (_, i) => `<section class="oqp" data-i="${i}"><div class="oqc"></div></section>`).join('')}</main>
<div class="oqtoast"></div>
<div class="oqcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="oqbar2"><b>Lumora 玻璃後台</b><button type="button" data-oq="zoom">放大</button><button type="button" data-oq="auto" class="on">自動示範</button></div>
<p class="oqhint">左側 Home／Users／Finance／Products 切頁：九塊玻璃面板重新排位、數字從 0 跑上來｜Home 圖表 Revenue／Users 切換、滑過看數值｜Finance 6M／1Y／All｜右上調色盤換 5 種主題｜Last 30 days 可選期間｜搜尋輸入頁名按 Enter</p></div>`;
}

/* ---------- 控制 ---------- */
let oqIO = null;
function initOqs(){
  if (!oqIO && 'IntersectionObserver' in window) oqIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.oqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.oqst0'), pg = q('.oqpg'), panes = qa('.oqp'), cur = q('.oqcur'), toastEl = q('.oqtoast');
    const S = {page: null, th: 0, zoom: 0, scale: 1, auto: true, tok: 0, idle: 0, autoWas: 0, timers: [], L: null, busy: 0, map: null};
    const now = () => performance.now() / 1000;
    function fit(){ const w = st.clientWidth || 360, s = S.zoom ? Math.max(.62, w / OQ.W) : w / OQ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (OQ.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / OQ.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (oqIO) oqIO.observe(x);
    let tt = 0; function toast(m){ toastEl.textContent = m; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); }
    /* 主題 */
    function theme(i){
      S.th = i; const t = OQ_TH[i]; pg.dataset.th = i; pg.style.setProperty('--a', t.a); pg.style.setProperty('--c1', t.a); pg.style.setProperty('--base', t.base);
      t.b.forEach((c, k) => pg.style.setProperty('--b' + (k + 1), c));
      qa('.oqtm button').forEach((b, k) => b.classList.toggle('on', k === i)); if (S.map) S.map.draw(1);
    }
    /* 數字跑動、環圈掃開、擦出 */
    function tween(ms, fn, done){ const t0 = performance.now(); const f = () => { const u = Math.min(1, (performance.now() - t0) / ms); fn(1 - Math.pow(1 - u, 3)); if (u < 1) requestAnimationFrame(f); else if (done) done(); }; requestAnimationFrame(f); }
    function run(el, delay){
      el.style.setProperty('--dl', delay + 's'); el.classList.remove('go');
      const nums = [...el.querySelectorAll('[data-nv]')], rings = [...el.querySelectorAll('.oqrs')], wipe = [...el.querySelectorAll('.oqwipe')];
      nums.forEach(n => { n.textContent = (n.dataset.p || '') + oqFmt(0, n.dataset.f); });
      rings.forEach(r => r.setAttribute('stroke-dasharray', `0 ${r.dataset.c}`));
      wipe.forEach(w => w.setAttribute('width', 0));
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('go')));
      later(() => {
        nums.forEach(n => { const v = +n.dataset.nv, f = n.dataset.f, p = n.dataset.p || ''; tween(1150, u => { n.textContent = p + oqFmt(v * u, f); }); });
        tween(1100, u => rings.forEach(r => { const a = +r.dataset.a, l = +r.dataset.l, C = +r.dataset.c, len = Math.max(0, Math.min(l, C * u - a)); r.setAttribute('stroke-dasharray', `${len.toFixed(2)} ${C}`); }));
        wipe.forEach(w => { const W = +w.closest('svg').getAttribute('width') + 12; tween(1300, u => w.setAttribute('width', (W * u).toFixed(1))); });
        const mc = el.querySelector('.oqmap canvas'); if (mc) mapStart(mc);
      }, delay * 1000 + 120);
    }
    const later = (f, ms) => { const id = setTimeout(f, ms); S.timers.push(id); return id; };
    /* 點陣地圖 */
    function mapStart(cv){
      const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, C = 100, R = 42, px = W / C, py = H / R;
      const dots = []; OQ_MAP.forEach((row, r) => { const bits = BigInt('0x' + row).toString(2).padStart(C, '0'); for (let c = 0; c < C; c++) if (bits[c] === '1') dots.push({c, r, d: Math.random() * .7 + (c / C) * .35}); });
      const cc = OQ_CITY.map(([lo, la, w]) => { let L = lo + 168; if (L < 0) L += 360; return {x: L / 360 * C, y: (76 - la) / 132 * R, w}; });
      dots.forEach(d => { let h = 0; cc.forEach(k => { const dx = d.c + .5 - k.x, dy = (d.r + .5 - k.y) * 1.1; h += k.w * Math.exp(-(dx * dx + dy * dy) / 9); }); d.h = Math.min(1, h); });
      const t0 = now(); const M = S.map = {cv, draw(force){
        if (!cv.isConnected) { if (S.map === M) S.map = null; return; }
        const t = now() - t0, ac = getComputedStyle(pg).getPropertyValue('--c1').trim() || '#8b7bff';
        ctx.clearRect(0, 0, W, H);
        dots.forEach(d => { const a = Math.max(0, Math.min(1, (t - d.d) / .35)); if (!a) return; const hh = d.h * Math.max(0, Math.min(1, (t - 1) / .8));
          ctx.globalAlpha = a * (.42 + hh * .58); ctx.fillStyle = hh > .55 ? '#ffb15a' : hh > .25 ? '#f0609c' : ac; ctx.beginPath(); ctx.arc((d.c + .5) * px, (d.r + .5) * py, 2.9 + hh * 1.2, 0, 6.283); ctx.fill(); });
        ctx.globalAlpha = 1; const ra = Math.max(0, Math.min(1, (t - 1.4) / .6));
        if (ra) OQ_RING.forEach((k, i) => { const p = cc[k], X = p.x * px, Y = p.y * py, pu = .5 + .5 * Math.sin(t * 2.2 + i * 1.3);
          const g = ctx.createRadialGradient(X, Y, 0, X, Y, 34 + pu * 10); g.addColorStop(0, `rgba(255,150,60,${.55 * ra})`); g.addColorStop(1, 'rgba(255,120,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, 44, 0, 6.283); ctx.fill();
          ctx.strokeStyle = `rgba(255,190,90,${ra})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, 7, 0, 6.283); ctx.stroke(); });
      }};
      M.draw();
    }
    /* 版位 */
    function place(p, instant){
      const L = oqLayout(p); S.L = L;
      panes.forEach((el, i) => { let r = L[i], hid = false; if (r.hide != null) { hid = true; r = L[r.hide]; }
        if (instant) el.style.transition = 'none';
        el.style.left = r[0] + 'px'; el.style.top = r[1] + 'px'; el.style.width = r[2] + 'px'; el.style.height = r[3] + 'px'; el.classList.toggle('hid', hid);
        if (instant) { void el.offsetWidth; el.style.transition = ''; } });
    }
    function fill(p, stagger){
      const H = OQ_CT[p](S.L.map(r => r.hide != null ? S.L[r.hide] : r));
      panes.forEach((el, i) => { const c = el.querySelector('.oqc'); c.innerHTML = H[i] || ''; c.classList.remove('out'); c.style.setProperty('--pd', (i * .045).toFixed(3) + 's'); if (H[i]) run(c, stagger ? i * .045 : 0); });
      bindHover();
    }
    function header(p){
      const P = OQ_PG[p], hd = q('.oqhd'); hd.classList.add('sw');
      later(() => { q('.oqtt h1 span').textContent = P.t; q('.oqtt p').textContent = P.sub; hd.classList.toggle('sun', !!P.sun); hd.classList.toggle('noexp', !P.exp); q('.oqurl b').textContent = P.url; hd.classList.remove('sw'); }, 160);
      const B = OQ_BLOB[p]; qa('.oqb').forEach((b, k) => { b.style.transform = `translate(${B[k][0]}px,${B[k][1]}px)`; });
    }
    function go(p, instant){
      if (!OQ_CT[p] || (p === S.page && !instant)) return; S.timers.forEach(clearTimeout); S.timers = []; S.page = p; S.map = null;
      qa('.oqni').forEach(b => b.classList.toggle('on', b.dataset.p === p)); closeMenus();
      if (instant) { header(p); place(p, true); fill(p, true); return; }
      header(p); panes.forEach(el => el.querySelector('.oqc').classList.add('out'));
      later(() => { panes.forEach(el => { el.querySelector('.oqc').innerHTML = ''; }); place(p); }, 170);
      later(() => fill(p, true), 170 + 640);
    }
    /* 圖表滑過讀數 */
    function bindHover(){
      qa('.oqplot').forEach(pl => { if (pl._h) return; pl._h = 1; const hv = pl.querySelector('.oqhov'), lc = pl.closest('.oqlc');
        const show = e => { const r = pl.getBoundingClientRect(); if (!r.width) return; const W = r.width / S.scale, xx = (e.clientX - r.left) / S.scale; const ch = lc.dataset.ch;
          let vals, lab, txt, yv; if (ch === 'rev') { const D = OQ_REV[lc.dataset.mode]; vals = D.v; const i = Math.round(Math.max(0, Math.min(1, xx / W)) * (vals.length - 1)); const d = new Date(2026, 10, 20 + i);
            lab = d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}); txt = D.f(vals[i]); yv = [vals[i] / D.mx]; hv.style.setProperty('--x', (i / (vals.length - 1) * W) + 'px'); }
          else { const n = {m6: 6, y1: 12, all: 18}[lc.dataset.r], rv = OQ_FIN.rev.slice(-n), ex = OQ_FIN.exp.slice(-n), lb = OQ_FIN.lab.slice(-n); const i = Math.round(Math.max(0, Math.min(1, xx / W)) * (n - 1));
            lab = lb[i].replace(/^(\w{3})$/, '$1 \u2019' + (i + 18 - n < 7 ? '25' : '26')); const pr = rv[i] - ex[i]; txt = `Rev $${rv[i].toFixed(2)}M · Exp $${ex[i].toFixed(2)}M · <em class="${pr < 0 ? 'bad' : ''}">${pr < 0 ? '−' : '+'}$${Math.round(Math.abs(pr) * 1000)}K</em>`; hv.style.setProperty('--x', (i / (n - 1) * W) + 'px'); }
          hv.querySelector('b').textContent = lab; hv.querySelector('span').innerHTML = txt; hv.classList.add('on'); };
        pl.addEventListener('pointermove', e => { if (e.isTrusted) manual(); show(e); }); pl.addEventListener('pointerdown', show); pl.addEventListener('pointerleave', () => hv.classList.remove('on')); pl._show = show; });
    }
    function rerender(sel, html){ const old = q(sel); if (!old) return; const t = document.createElement('div'); t.innerHTML = html; const nw = t.firstElementChild; old.replaceWith(nw); run(nw, 0); bindHover(); }
    function closeMenus(){ qa('.oqmenu').forEach(m => m.classList.remove('on')); }
    function act(a, b){
      if (a === 'go') return go(b.dataset.p);
      if (a === 'nx') return toast(b.dataset.m);
      if (a === 'seg') { if (b.classList.contains('on')) return; b.parentNode.querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); const W = +q('.oqlc[data-ch="rev"] svg').getAttribute('width'); return rerender('.oqlc[data-ch="rev"]', oqLine(b.dataset.v, W, 190)); }
      if (a === 'rng') { if (b.classList.contains('on')) return; b.parentNode.querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); const W = +q('.oqpnl svg').getAttribute('width'); return rerender('.oqpnl', oqPnl(b.dataset.v, W, 300)); }
      if (a === 'thm') { const m = q('.oqtm'), o = !m.classList.contains('on'); closeMenus(); m.classList.toggle('on', o); return; }
      if (a === 'th') { theme(+b.dataset.i); later(closeMenus, 380); return; }
      if (a === 'date') { const m = q('.oqdm'), o = !m.classList.contains('on'); closeMenus(); m.classList.toggle('on', o); return; }
      if (a === 'dpick') { q('.oqpill span').textContent = b.dataset.v; qa('.oqdm button').forEach(z => z.classList.toggle('on', z === b)); closeMenus(); panes.forEach((el, i) => { const c = el.querySelector('.oqc'); if (c.innerHTML) run(c, i * .03); }); return; }
      if (a === 'exp') { b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1400); return toast(`Exported ${S.page}.csv`); }
    }
    x.addEventListener('click', e => {
      if (e.target.closest('input')) return;
      const zb = e.target.closest('[data-oq]');
      if (zb) { if (zb.dataset.oq === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const b = e.target.closest('[data-a]'); if (!b || !pg.contains(b)) { if (!e.target.closest('.oqmenu')) closeMenus(); return; }
      if (e.isTrusted) manual(); act(b.dataset.a, b);
    });
    const sri = q('.oqsr input');
    sri.addEventListener('input', manual);
    sri.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const s = sri.value.trim().toLowerCase(); const p = OQ_ORDER.find(k => k.startsWith(s) || OQ_PG[k].t.toLowerCase().includes(s)); if (s && p) { go(p); sri.value = ''; sri.blur(); } else if (s) toast('No page named “' + sri.value + '”'); });
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on'); S.autoWas = 1; } }
    pg.addEventListener('touchstart', () => manual(), {passive: true});
    /* ---- 自動示範（假游標點側欄） ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok && x.isConnected), ms)); /* 離開頁面後示範就停，不在已移除的節點上空跑 */
    function curXY(px, py, tk){ cur.classList.add('on'); cur.style.transform = `translate(${px}px,${py}px)`; return sleep(720, tk); }
    function curTo(el, tk){ const r = el.getBoundingClientRect(), p = pg.getBoundingClientRect(); return curXY((r.left + r.width * .45 - p.left) / S.scale, (r.top + r.height * .6 - p.top) / S.scale, tk); }
    async function tap(sel, tk){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false; if (!(await curTo(el, tk))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); act(el.dataset.a, el); return sleep(240, tk); }
    async function sweep(pl, us, tk){ if (!pl) return true; const r = pl.getBoundingClientRect(); for (const u of us) { const cx = r.left + r.width * u, cy = r.top + r.height * .45; const p = pg.getBoundingClientRect(); if (!(await curXY((cx - p.left) / S.scale, (cy - p.top) / S.scale, tk))) return false; pl._show && pl._show({clientX: cx}); if (!(await sleep(380, tk))) return false; } pl.querySelector('.oqhov').classList.remove('on'); return true; }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return; const W = ms => sleep(ms, tk), nav = p => `.oqni[data-p="${p}"]`;
      while (tk === S.tok) {
        if (S.page !== 'home') { if (!(await tap(nav('home'), tk)) || !(await W(2200))) return; }
        if (!(await W(1600))) return;
        if (!(await sweep(q('.oqlc[data-ch="rev"] .oqplot'), [.22, .29, .4, .7], tk))) return;
        if (!(await tap('[data-a="seg"][data-v="usr"]', tk)) || !(await W(1500))) return;
        if (!(await tap('[data-a="seg"][data-v="rev"]', tk)) || !(await W(900))) return;
        if (!(await tap(nav('users'), tk)) || !(await W(3600))) return;
        if (!(await tap(nav('finance'), tk)) || !(await W(2600))) return;
        if (!(await sweep(q('.oqpnl .oqplot'), [.25, .45, .62, .95], tk))) return;
        if (!(await tap('[data-a="rng"][data-v="m6"]', tk)) || !(await W(1700))) return;
        if (!(await tap('[data-a="rng"][data-v="all"]', tk)) || !(await W(1200))) return;
        if (!(await tap(nav('products'), tk)) || !(await W(3400))) return;
        if (!(await tap('[data-a="thm"]', tk)) || !(await W(500))) return;
        const nt = (S.th + 1) % OQ_TH.length; if (!(await tap(`[data-a="th"][data-i="${nt}"]`, tk)) || !(await W(1500))) return;
        if (!(await tap(nav('home'), tk)) || !(await W(2400))) return;
        if (!(await tap('[data-a="thm"]', tk)) || !(await W(400))) return;
        if (!(await tap('[data-a="th"][data-i="0"]', tk)) || !(await W(1200))) return;
      }
    }
    function frame(){ requestAnimationFrame(frame); if (!x.isConnected || x._vis === false || document.hidden) return; if (S.map) S.map.draw(); if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }
    theme(0); go('home', true);
    requestAnimationFrame(frame);
    if (thumb) { let k = 0; setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % 4; go(OQ_ORDER[k]); }, 3600); }
    else setTimeout(() => demo(), 1200);
  });
}
