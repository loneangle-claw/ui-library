/* DB-10 梅紫經紀公司後台（白色黏合頁籤側邊欄）
   深梅紫星點背景＋玻璃卡片的後台：左側深色面板＋右側白色工具軌，選中項是一塊白色頁籤，用內凹圓角和工具軌黏成一體，
   換頁時頁籤以前後兩個彈簧滑動（會被拉長再收回）。載入動畫：面板從下往上升起、一道粉色光帶跟著上來並落在選中項變成白頁籤、
   選單項目由下往上去模糊淡入。四個完整頁面：Overview（問候、佣金面積圖、月目標儀表）、Finance（四張數字卡、月度長條、甜甜圈）、
   Inbox（對話清單＋聊天）、Calendar（月曆＋今日行程＋本週統計）；其餘頁面為骨架頁。工具軌圖示依頁面替換。
   設計尺寸 1180×640，以 --s 等比縮放；手機可按「放大」左右拖曳看細節。對外：ksHTML(name)、initKss()。外觀在 style.css 的 .ksx。 */

const KS = {W: 1180, H: 640};
function ksCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
const ksSvg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const KS_I = {
  home: '<path d="M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.5 14.3c1.7.6 2.8 2.2 3 4.7"/>',
  bank: '<path d="M4 9.5L12 5l8 4.5M5.5 10v7.5M9.5 10v7.5M14.5 10v7.5M18.5 10v7.5M4 19.5h16"/>',
  dollar: '<path d="M12 3.5v17M16.5 7.5c-.6-1.6-2.3-2.5-4.5-2.5-2.6 0-4.3 1.3-4.3 3.2 0 4.6 9 2.4 9 7 0 2-1.9 3.3-4.6 3.3-2.4 0-4.2-1-4.8-2.8"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 12.2l2.4 2.4 4.8-5"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  chev: '<path d="M7 10l5 5 5-5"/>', chevL: '<path d="M14.5 6l-6 6 6 6"/>', chevR: '<path d="M9.5 6l6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M10 13.5h5M12.5 11v5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  spark: '<path d="M12 3.5l1.9 6.6 6.6 1.9-6.6 1.9L12 20.5l-1.9-6.6L3.5 12l6.6-1.9z"/>',
  down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>',
  send: '<path d="M20.5 3.5L10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4z"/>',
  pin: '<path d="M14.5 3.5l6 6-3 1.5-3.5 3.5.5 4-2 1-4-4-4.5 4.5M8 11l-2-2 1-2 4 .5 3.5-3.5 1.5-3"/>',
  archive: '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5"/><path d="M5 9v9.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  filter: '<path d="M4 5.5h16l-6.2 7.3v5.7l-3.6 1.8v-7.5z"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.8 1.9-1.7 0-1.4-1.3-1.7-1.3-2.8 0-.9.7-1.5 1.7-1.5h2.2a3.9 3.9 0 0 0 3.9-3.9C20.4 6.7 16.6 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1" fill="currentColor"/><circle cx="15" cy="7.8" r="1" fill="currentColor"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  arrUp: '<path d="M7 17L17 7M9 7h8v8"/>', arrDn: '<path d="M7 7l10 10M17 9v8H9"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', phone: '<path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20 14.5 14.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4z"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-3.8 3.7-6 7.5-6s6.7 2.2 7.5 6"/>',
  card: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.5"/><path d="M3.5 10.5h17M7 15h3"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  trend: '<path d="M4 16.5l5-5 3.5 3.5L20 7.5M15 7.5h5v5"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  pen: '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/>', cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2v-4.5"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>', funnel: '<path d="M3.5 5h17l-6.5 8v6l-4 1.5V13z"/>',
  arch: '<path d="M5 20V11a7 7 0 0 1 14 0v9M9 20v-8a3 3 0 0 1 6 0v8"/>'
};
const ksI = (k, w) => ksSvg(KS_I[k], w);
const KS_NAV = [
  {k: 'overview', t: 'Overview', i: 'home'},
  {k: 'calendar', t: 'Calendar', i: 'cal', b: 5},
  {k: 'inbox', t: 'Inbox', i: 'mail', b: 3},
  {k: 'people', t: 'People', i: 'users', b: 1, sub: [['agents', 'Agents'], ['clients', 'Clients']]},
  {k: 'moderation', t: 'Moderation', i: 'bank', b: 6},
  {k: 'money', t: 'Money', i: 'dollar', b: 2, sub: [['finance', 'Finance'], ['billing', 'Billing'], ['reports', 'Reports']]},
  {k: 'workspace', t: 'Workspace', i: 'check', b: 4, sub: [['listings', 'Listings'], ['documents', 'Documents']]},
  {k: 'system', t: 'System', i: 'sliders', sub: [['settings', 'Settings'], ['integrations', 'Integrations']]}
];
const KS_PARENT = {}; KS_NAV.forEach(n => { KS_PARENT[n.k] = n.k; (n.sub || []).forEach(s => { KS_PARENT[s[0]] = n.k; }); });
const KS_RAIL = {overview: ['plus', 'spark', 'down'], money: ['dollar', 'plus', 'down'], inbox: ['send', 'pin', 'archive'], calendar: ['plus', 'target', 'grid'], other: ['plus', 'filter', 'down']};
const KS_NY0 = 133, KS_NST = 41.4, KS_SUBH = 27;

/* ---------- 頁面 ---------- */
const ksP = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
const ksFmt = (v, f) => f === '$' ? '$' + Math.round(v).toLocaleString('en-US') : f === '%' ? v.toFixed(1) + '%' : f === 'k' ? '$' + (v / 1000).toFixed(1) + 'K' : Math.round(v).toLocaleString('en-US');
const ksCnt = (v, f, cls) => `<span class="ksnum ${cls || ''}" data-cnt="${v}" data-fmt="${f || ''}">${ksFmt(v, f)}</span>`;
const ksAv = (s, sz, on) => `<i class="ksav" style="width:${sz}px;height:${sz}px;font-size:${(sz * .36).toFixed(1)}px">${s}${on ? '<b></b>' : ''}</i>`;
const KS_OV = {commission: [29, 28, 34, 36, 40, 42, 44], deals: [9, 8, 11, 12, 14, 13, 17]};
const KS_OFF = [['All offices', 1], ['Podil (HQ)', .42], ['Pechersk', .26], ['Obolon', .19], ['Left Bank', .13]];
function ksArea(vals, max){
  const X = i => 43 + i * 63.3, Y = v => 174 - v / max * 168;
  const pts = vals.map((v, i) => [X(i), Y(v)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++){ const p0 = pts[i - 1], p1 = pts[i], cx = (p0[0] + p1[0]) / 2; d += ` C${cx},${p0[1]} ${cx},${p1[1]} ${p1[0]},${p1[1]}`; }
  const last = pts[pts.length - 1];
  return {line: d, area: d + ` L${last[0]},174 L${pts[0][0]},174 Z`, last};
}
function ksOverview(S){
  const off = KS_OFF[S.off][1], deals = S.mode === 'deals';
  const vals = KS_OV[S.mode].map(v => deals ? Math.max(1, Math.round(v * (S.off ? off * 1.6 : 1))) : +(v * off).toFixed(1));
  const max = deals ? 20 : 60, a = ksArea(vals, max), lab = deals ? ['20', '15', '10', '5', '0'] : ['$60K', '$45K', '$30K', '$15K', '$0'];
  const head = deals ? ksCnt(Math.round(17 * (S.off ? off * 1.6 : 1)), '') + '<em class="ksunit">deals</em>' : ksCnt(Math.round(42500 * off), '$');
  return `<div class="kspage">
<p class="kscap ksin" style="${ksP(285, 74, 300, 12)}">THURSDAY, DECEMBER 17</p>
<h1 class="ksh1 ksin" style="left:283px;top:90px">Good afternoon, Andriy</h1>
<p class="kssub ksin" style="left:285px;top:146px">8 things need you. 5 events today and 3 unread messages.</p>
<button class="ksbtn ksin" data-a="go" data-p="calendar" style="${ksP(928, 128, 110, 32)}">${ksI('cal')}Calendar</button>
<button class="ksbtn pk ksin" data-a="invite" style="${ksP(1047, 128, 113, 32)}">${ksI('plus', 2.2)}Invite an agent</button>
<section class="kscard ksin" style="${ksP(285, 180, 503, 332)}">
  <p class="kscap" style="left:16px;top:22px">AGENCY COMMISSION · THIS MONTH</p>
  <div class="ksbig" style="left:15px;top:33px">${head}<em class="kspill dn">${ksI('arrDn', 2.2)}5%</em></div>
  <p class="ksmut" style="left:16px;top:78px">$296,300 over 8 months · ${KS_OFF[S.off][0]}</p>
  <div class="ksseg" style="left:268px;top:18px"><button data-a="mode" data-m="commission" class="${deals ? '' : 'on'}">Commission</button><button data-a="mode" data-m="deals" class="${deals ? 'on' : ''}">Deals</button></div>
  <button class="ksbtn pk sm" data-a="record" style="${ksP(391, 18, 96, 25)}">${ksI('plus', 2.2)}Record a deal</button>
  <div class="kschips" style="left:16px;top:98px">${KS_OFF.map((o, i) => `<button data-a="off" data-i="${i}" class="${i === S.off ? 'on' : ''}">${o[0]}</button>`).join('')}</div>
  <div class="ksarea" style="${ksP(0, 128, 503, 200)}">
    ${lab.map((l, i) => `<span class="ksyl" style="top:${3 + i * 42}px">${l}</span><i class="ksgl" style="top:${6 + i * 42}px"></i>`).join('')}
    ${['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => `<span class="ksxl" style="left:${43 + i * 63.3}px">${m}</span>`).join('')}
    <div class="ksclip"><svg viewBox="0 0 503 200" width="503" height="200"><defs><linearGradient id="ksgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e889c4" stop-opacity=".45"/><stop offset="1" stop-color="#e889c4" stop-opacity="0"/></linearGradient></defs>
    <path d="${a.area}" fill="url(#ksgA)"/><path d="${a.line}" fill="none" stroke="#efa3d2" stroke-width="2"/></svg></div>
  </div>
</section>
<section class="kscard ksin" style="${ksP(803, 180, 357, 332)}">
  <b class="ksct" style="left:15px;top:20px">Monthly target</b><p class="ksmut" style="left:15px;top:39px">Commission against the $55,000 goal</p>
  <svg class="ksgauge" viewBox="0 0 357 200" width="357" height="200" style="left:0;top:58px">
    ${Array.from({length: 11}, (_, i) => { const t = Math.PI - i * Math.PI / 10, r1 = 98, r2 = i % 5 ? 106 : 110; return `<line x1="${(177 + Math.cos(t) * r1).toFixed(1)}" y1="${(114 - Math.sin(t) * r1).toFixed(1)}" x2="${(177 + Math.cos(t) * r2).toFixed(1)}" y2="${(114 - Math.sin(t) * r2).toFixed(1)}"/>`; }).join('')}
    <defs><linearGradient id="ksgG" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="254" y2="0"><stop offset="0" stop-color="#8a3a6e"/><stop offset=".7" stop-color="#c8679f"/><stop offset="1" stop-color="#e79acb"/></linearGradient></defs><path d="M100,114 A77,77 0 0 1 254,114" class="kstrk"/>
    <path d="M100,114 A77,77 0 0 1 254,114" class="ksarc" pathLength="100" style="--p:77"/>
    <g class="ksneedle" style="--ksr:${(.77 * 180).toFixed(1)}deg"><line x1="177" y1="114" x2="122" y2="114"/><circle cx="177" cy="114" r="6"/></g>
  </svg>
  <span class="ksgv" style="left:0;width:357px;top:120px">${ksCnt(77, '')}%</span>
  <span class="ksahead" style="left:89px;top:192px">${ksI('trend', 2.2)}$12,339 ahead of pace for this date</span>
  ${[['12.5K', 'Still to go'], ['$833', 'Needed per day'], ['$77.5K', 'At this pace']].map((b, i) => `<div class="ksmini" style="${ksP(14 + i * 112, 265, 102, 52)}"><b>${b[0]}</b><small>${b[1]}</small></div>`).join('').replace('<b>12.5K', '<b>$12.5K')}
</section>
${[['trend', 'New leads', '38', '22%', 'this week · 9 from the website'], ['funnel', 'Lead conversion', '18.6%', '3.1%', 'visit to signed mandate'], ['card', 'Open deals', '17', '4', '$900k in the pipeline']].map((c, i) => `<section class="kscard ksin" style="${ksP(285 + i * 295.5, 527, 284, 100)}">
  <i class="ksico" style="left:14px;top:14px">${ksI(c[0])}</i><b class="ksct sm" style="left:44px;top:20px">${c[1]}</b><em class="kspill up" style="right:14px;top:16px">${ksI('arrUp', 2.2)}${c[3]}</em>
  <span class="ksv2" style="left:15px;top:48px">${c[2]}</span><small class="ksmut" style="left:15px;top:78px">${c[4]}</small>
  <svg class="kssp" viewBox="0 0 110 34" style="right:14px;top:50px"><path d="${['M0,28 C12,26 18,20 30,22 S48,12 60,15 S82,6 94,8 L110,3', 'M0,20 C14,22 22,16 34,18 S52,24 64,17 S86,12 110,9', 'M0,26 C10,24 20,26 32,19 S50,14 62,16 S84,8 110,6'][i]}" fill="none" stroke="#e98cc5" stroke-width="1.8"/></svg>
</section>`).join('')}
</div>`;
}
const KS_FIN = [[42500, 'Agency commission', 'this month vs last month', 'dollar', 1], [8408, 'Owed to agents', '2 overdue', 'clock'], [5436, 'Paid out', '3 payouts this month', 'ok'], [3239, 'Average commission', 'across 9 closed deals', 'trend']];
function ksFinance(S){
  const bars = [21, 16, 29, 26, 37, 33, 40, 42.5];
  return `<div class="kspage">
<h1 class="ksh2 ksin" style="left:284px;top:62px">Finance</h1><p class="kssub ksin" style="left:285px;top:107px">Agency commission and agent payouts · December 2026</p>
<button class="ksbtn ksin" data-a="csv" style="${ksP(882, 89, 135, 32)}">${ksI('down')}Export CSV</button>
<button class="ksbtn pk ksin" data-a="pay" style="${ksP(1025, 89, 135, 32)}">${ksI('dollar')}Pay all due</button>
${KS_FIN.map((f, i) => { const v = i === 1 && S.paid ? 0 : i === 2 && S.paid ? 5436 + 8408 : f[0]; return `<section class="kscard ksin" style="${ksP(285 + (i % 2) * 443, 138 + Math.floor(i / 2) * 144, 430, 130)}">
  <i class="ksico rd" style="left:15px;top:15px">${ksI(f[3])}</i>${f[4] ? `<em class="kspill dn" style="right:15px;top:18px">${ksI('arrDn', 2.2)}5%</em>` : ''}
  <span class="ksv3" style="left:15px;top:57px">${ksCnt(v, '$', i === 1 ? 'owed' : i === 2 ? 'paidv' : '')}</span><b class="ksl3" style="left:15px;top:91px">${f[1]}</b><small class="ksmut" style="left:15px;top:106px">${i === 1 && S.paid ? 'All agents paid' : i === 2 && S.paid ? '5 payouts this month' : f[2]}</small>
</section>`; }).join('')}
<section class="kscard ksin" style="${ksP(285, 425, 573, 215)}">
  <b class="ksct" style="left:15px;top:20px">Commission by month</b><p class="ksmut" style="left:15px;top:38px">Last 8 months</p>
  ${['$60K', '$40K', '$20K'].map((l, i) => `<span class="ksyl" style="left:15px;top:${70 + i * 40}px">${l}</span><i class="ksgl" style="left:54px;top:${74 + i * 40}px;right:15px"></i>`).join('')}
  ${bars.map((b, i) => `<i class="ksbr${i === 7 ? ' on' : ''}" style="left:${74 + i * 63.5}px;height:${(b / 60 * 120).toFixed(1)}px;--d:${i * 45}ms">${i === 7 ? '<em>$42,500</em>' : ''}</i>`).join('')}
</section>
<section class="kscard ksin" style="${ksP(872, 425, 288, 215)}">
  <b class="ksct" style="left:15px;top:20px">Who keeps what</b><p class="ksmut" style="left:15px;top:38px">Commission from this month's deals</p>
  <svg class="ksdon" viewBox="0 0 120 120" width="120" height="120" style="left:84px;top:62px"><circle cx="60" cy="60" r="47" class="kstrk2"/><circle cx="60" cy="60" r="47" class="ksdarc" pathLength="100" style="--p:53"/></svg>
  <span class="ksdv" style="left:84px;top:104px;width:120px">${ksCnt(53, '')}%<small>kept by agency</small></span>
</section></div>`;
}
const KS_CONV = [
  ['OK', 'Olena Koval', 'Can you join the signing at 15:30? The notary…', '38 min ago', 0, 1, 1],
  ['IS', 'Iryna Savchuk', "They've sent it. I'll swap it in after lunch", '31 min ago', 1, 0, 0],
  ['MB', 'Maksym Bondar', "Told them. They'll answer at today's call", '2 hrs ago', 1, 0, 0],
  ['AM', 'Anna Moroz', 'Hi! Could I get access to the Finance report?', '2 days ago', 1, 0, 0],
  ['TL', 'Taras Lytvyn', "You: Good luck. Don't go under $210k", '4 hrs ago', 0, 0, 1],
  ['SK', 'Serhii Kravets', "You: Fine, I'll drop by for the first tenant", '26 h ago', 0, 0, 0],
  ['DS', 'Dmytro Shevchuk', 'Will do after the showing', '2 days ago', 0, 0, 0],
  ['MT', 'Maryna Tkachenko', 'Thanks, the keys are at the front desk', '3 days ago', 0, 0, 0]
];
const KS_MSG = {0: [['me', 'Olena, how is the Faina Town deal going?', '9:40 AM'], ['in', "All good. The buyer's deposit came in this morning.", '1:38 PM'], ['in', 'Can you join the signing at 15:30? The notary wants the owner of the agency there.', '1:40 PM']]};
function ksInbox(S){
  const list = KS_CONV.map((c, i) => [c, i]).filter(([c, i]) => S.tab === 'all' || (S.tab === 'unread' ? S.unread[i] : c[5]));
  const c = KS_CONV[S.conv], msgs = S.msgs[S.conv] || KS_MSG[S.conv] || [['in', c[2].replace(/^You: /, ''), c[3]]];
  const nUn = S.unread.filter(Boolean).length;
  return `<div class="kspage">
<h1 class="ksh2 ksin" style="left:284px;top:62px">Inbox</h1><p class="kssub ksin" style="left:285px;top:107px">${nUn} unread conversation${nUn === 1 ? '' : 's'}</p>
<button class="ksbtn ksin" data-a="readall" style="${ksP(882, 89, 135, 32)}">${ksI('ok', 2.2)}Mark all read</button>
<button class="ksbtn pk ksin" data-a="newmsg" style="${ksP(1025, 89, 135, 32)}">${ksI('send')}New message</button>
<section class="kscard ksin" style="${ksP(285, 138, 875, 500)}">
  <div class="ksinsrch" style="${ksP(10, 10, 205, 30)}">${ksI('search')}<span>Search people and messages</span></div>
  <div class="ksseg wide" style="left:10px;top:50px">${[['all', 'All'], ['unread', 'Unread'], ['pinned', 'Pinned']].map(t => `<button data-a="tab" data-t="${t[0]}" class="${S.tab === t[0] ? 'on' : ''}">${t[1]}${t[0] === 'unread' && nUn ? `<i>${nUn}</i>` : ''}</button>`).join('')}</div>
  <div class="ksconvs" style="${ksP(10, 88, 205, 412)}">${list.map(([v, i]) => `<button class="ksconv${i === S.conv ? ' on' : ''}" data-a="conv" data-i="${i}">${ksAv(v[0], 30, v[6])}<b>${v[1]}${v[5] ? ksI('pin', 2) : ''}</b><small>${v[3]}</small><span>${v[2]}</span>${S.unread[i] ? '<em>1</em>' : ''}</button>`).join('')}</div>
  <i class="ksvl" style="left:225px"></i>
  <div class="kschd" style="left:240px;top:10px">${ksAv(c[0], 30, c[6])}<b>${c[1]}</b><small>${c[6] ? 'Online' : 'Away'} · Agent · Podil (HQ)</small></div>
  <div class="ksacts" style="right:12px;top:12px"><i>${ksI('phone')}</i><i class="am">${ksI('pin')}</i><i>${ksI('user')}</i></div>
  <i class="kshl" style="left:226px;right:0;top:52px"></i>
  <div class="ksmsgs" style="${ksP(240, 62, 620, 380)}"><span class="ksday">Today</span>${msgs.map(m => `<div class="ksmsg ${m[0]}"><p>${m[1]}</p><small>${m[2]}${m[0] === 'me' ? ' ✓' : ''}</small></div>`).join('')}</div>
  <form class="kscomp" data-a="noop" style="${ksP(240, 452, 620, 36)}"><input class="ksinput" placeholder="Write a message…" autocomplete="off"><button type="submit" data-a="send">${ksI('send')}</button></form>
</section></div>`;
}
const KS_EV = {8: [['4p', 'New CRM features', 't']], 11: [['11a', "Managers' sync", 'm']], 14: [['3p', 'Sale agreement', 's']], 15: [['12:30p', 'Lukianivka viewing', 'v']],
  17: [['9a', 'Morning stand-up', 'm'], ['11:30a', 'Penthouse viewing', 'v'], ['1p', 'Call Olha Vasylenko', 'c'], ['3:30p', 'Sale agreement, Faina Town', 's'], ['5p', 'Interns: writing a listing', 't']],
  18: [['10a', 'Second showing', 'v'], ['11a', "Managers' review", 'm'], ['2:30p', 'Prime Obolon call', 'c']], 19: [['12p', 'Studio in Obolon', 'v']], 20: [['12p', 'Agent payouts', 'p'], ['4p', 'Lease signing', 's']],
  21: [['10a', 'Two-factor training', 't']], 22: [['11a', 'House viewing', 'v']], 24: [['10a', 'Quarterly review', 'm']], 25: [['3p', 'Obolon embassy flat', 'v']], 27: [['2p', 'Office lease renewal', 'm']], 29: [['11a', 'Year-end payouts', 'p']], 30: [['3p', 'Penthouse signing', 's']]};
const KS_TODAY = [['m', 'users', 'Morning stand-up', '9:00 AM · 30 min · Podil HQ', ['AK', 'IS', 'MB']], ['v', 'eye', 'Penthouse viewing, Drahomyrova', '11:30 AM · 1h · 2 Drahomyrova St', ['TL']], ['c', 'phone', 'Call Olha Vasylenko, website lead', '1:00 PM · 20 min · Phone', ['OK']], ['s', 'pen', 'Sale agreement, Faina Town', '3:30 PM · 1h · Notary Kovalenko', ['OK', 'AM']], ['t', 'cap', 'Interns: writing a listing', '5:00 PM · 1h · Obolon office', ['SK', 'IS', 'BR']]];
const KS_KIND = [['v', 'Viewing', 4], ['m', 'Meeting', 2], ['s', 'Signing', 3], ['c', 'Call', 2], ['p', 'Payout', 1], ['t', 'Training', 1]];
function ksCalendar(S){
  const days = []; for (let d = 30; d <= 30; d++) days.push([d, 1]); for (let d = 1; d <= 31; d++) days.push([d, 0]); for (let d = 1; d <= 3; d++) days.push([d, 1]);
  const week = S.cview === 'week', rows = week ? [days.slice(14, 21)] : [0, 1, 2, 3, 4].map(r => days.slice(r * 7, r * 7 + 7));
  const rh = week ? 380 : 80, sel = S.day;
  const evs = (KS_EV[sel] || []).map(e => [e[2], {v: 'eye', m: 'users', s: 'pen', c: 'phone', p: 'card', t: 'cap'}[e[2]], e[1], e[0].replace(/a$/, ' AM').replace(/p$/, ' PM') + ' · 1h', ['AM']]);
  const list = sel === 17 ? KS_TODAY : evs;
  return `<div class="kspage">
<h1 class="ksh2 ksin" style="left:284px;top:62px">Calendar</h1><p class="kssub ksin" style="left:285px;top:107px">13 events this week across the agency</p>
<button class="ksbtn ksin" data-a="today" style="${ksP(882, 89, 135, 32)}">${ksI('cal')}Today</button>
<button class="ksbtn pk ksin" data-a="newev" style="${ksP(1025, 89, 135, 32)}">${ksI('plus', 2.2)}New event</button>
<section class="kscard ksin" style="${ksP(285, 138, 625, 500)};overflow:hidden">
  <button class="ksrnd" data-a="mon" style="left:14px;top:16px">${ksI('chevL', 2)}</button><b class="ksmon" style="left:58px;top:14px">December 2026</b><button class="ksrnd" data-a="mon" style="left:200px;top:16px">${ksI('chevR', 2)}</button>
  <div class="ksseg" style="right:14px;top:16px"><button data-a="cview" data-v="month" class="${week ? '' : 'on'}">Month</button><button data-a="cview" data-v="week" class="${week ? 'on' : ''}">Week</button></div>
  <div class="kslegend" style="left:14px;top:54px">${KS_KIND.map(k => `<span><i class="kk${k[0]}"></i>${k[1]}</span>`).join('')}</div>
  ${['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d, i) => `<span class="kswd" style="left:${14 + i * 86}px">${d}</span>`).join('')}
  ${rows.map((r, ri) => r.map((c, ci) => { const ev = c[1] ? [] : (KS_EV[c[0]] || []); const mx = week ? 12 : 3;
    return `<button class="ksday2${c[1] ? ' mu' : ''}${!c[1] && c[0] === 17 ? ' td' : ''}${!c[1] && c[0] === sel ? ' sel' : ''}" data-a="${c[1] ? 'noop' : 'day'}" data-d="${c[0]}" style="${ksP(12 + ci * 86, 100 + ri * (rh + 5), 81, rh)}"><b>${c[0]}</b>${ev.slice(0, mx).map(e => `<span class="ksev kk${e[2]}"><em>${e[0]}</em>${e[1]}</span>`).join('')}${ev.length > mx ? `<small>+${ev.length - mx} more</small>` : ''}</button>`; }).join('')).join('')}
</section>
<section class="kscard ksin" style="${ksP(922, 138, 238, 282)}">
  <b class="ksct" style="left:14px;top:18px">${sel === 17 ? 'Today' : 'Dec ' + sel}</b><p class="ksmut" style="left:14px;top:37px">December ${sel}, 2026</p><button class="ksrnd" data-a="newev" style="right:12px;top:14px">${ksI('plus', 2)}</button>
  <div class="kstd">${list.length ? list.map(t => `<div class="kstdi"><i class="ksico kk${t[0]}">${ksI(t[1])}</i><b>${t[2]}</b><small>${t[3]}</small><span class="ksavs">${t[4].map(a => ksAv(a, 18)).join('')}</span></div>`).join('') : '<p class="ksempty">No events. Enjoy the quiet.</p>'}</div>
</section>
<section class="kscard ksin" style="${ksP(922, 432, 238, 206)}">
  <b class="ksct" style="left:14px;top:18px">This week</b><p class="ksmut" style="left:14px;top:37px">Events by kind</p>
  ${KS_KIND.map((k, i) => `<div class="kswk" style="top:${62 + i * 22}px"><span>${k[1]}</span><i><b class="kk${k[0]}" style="width:${k[2] / 4 * 100}%;--d:${i * 60}ms"></b></i><em>${k[2]}</em></div>`).join('')}
</section></div>`;
}
const KS_GEN = {
  agents: ['Agents', '24 agents across 4 offices', [['24', 'Active agents'], ['6', 'On viewings now'], ['4.8', 'Average rating']]],
  clients: ['Clients', '312 clients · 18 new this month', [['312', 'Clients'], ['18', 'New this month'], ['41', 'Waiting for reply']]],
  moderation: ['Moderation', '6 listings waiting for review', [['6', 'In review'], ['2', 'Flagged photos'], ['14 min', 'Average review']]],
  billing: ['Billing', 'Invoices and subscriptions · December 2026', [['$4,120', 'Open invoices'], ['3', 'Due this week'], ['$0', 'Overdue']]],
  reports: ['Reports', 'Monthly performance across offices', [['8', 'Saved reports'], ['+12%', 'Revenue vs last year'], ['36', 'Deals closed']]],
  listings: ['Listings', '128 live listings · 9 drafts', [['128', 'Live'], ['9', 'Drafts'], ['2.4k', 'Views today']]],
  documents: ['Documents', 'Contracts, mandates and templates', [['412', 'Documents'], ['7', 'Awaiting signature'], ['18', 'Templates']]],
  settings: ['Settings', 'Agency profile, roles and permissions', [['4', 'Offices'], ['3', 'Roles'], ['2FA', 'Enforced']]],
  integrations: ['Integrations', 'Connected tools and portals', [['6', 'Connected'], ['2', 'Need attention'], ['99.9%', 'Sync uptime']]]
};
function ksGeneric(S){
  const g = KS_GEN[S.page];
  return `<div class="kspage">
<h1 class="ksh2 ksin" style="left:284px;top:62px">${g[0]}</h1><p class="kssub ksin" style="left:285px;top:107px">${g[1]}</p>
<button class="ksbtn pk ksin" data-a="invite" style="${ksP(1025, 89, 135, 32)}">${ksI('plus', 2.2)}New</button>
${g[2].map((s, i) => `<section class="kscard ksin" style="${ksP(285 + i * 295.5, 138, 284, 110)}"><i class="ksico rd" style="left:15px;top:15px">${ksI(['chart', 'clock', 'trend'][i])}</i><span class="ksv3" style="left:15px;top:56px">${s[0]}</span><small class="ksmut" style="left:15px;top:88px">${s[1]}</small></section>`).join('')}
<section class="kscard ksin" style="${ksP(285, 262, 875, 376)}"><b class="ksct" style="left:16px;top:20px">Recent activity</b>
${Array.from({length: 7}, (_, i) => `<div class="ksrow" style="top:${54 + i * 44}px">${ksAv(['OK', 'IS', 'MB', 'AM', 'TL', 'SK', 'DS'][i], 26)}<b>${KS_CONV[i][1]}</b><span>${['Updated the Faina Town mandate', 'Uploaded 12 photos', 'Closed a deal in Pechersk', 'Requested Finance access', 'Booked a second showing', 'Added a new tenant', 'Edited a listing price'][i]}</span><small>${['2 min', '18 min', '1 h', '2 h', '4 h', '1 d', '2 d'][i]} ago</small></div>`).join('')}</section></div>`;
}

/* ---------- 外框 ---------- */
function ksNavHTML(){
  return KS_NAV.map(n => `<button class="ksni" data-a="nav" data-p="${n.k}">${ksI(n.i)}<span>${n.t}</span>${n.b ? `<em>${n.b}</em>` : ''}${n.sub ? `<i class="kschev">${ksI('chev', 2)}</i>` : ''}</button>${n.sub ? `<div class="kssubm" data-sub="${n.k}">${n.sub.map(s => `<button data-a="nav" data-p="${s[0]}"><i></i>${s[1]}</button>`).join('')}</div>` : ''}`).join('');
}
function ksHTML(name){
  return `<div class="ksx" role="img" aria-label="${name}">
<div class="ksst"><div class="kspg">
  <i class="ksstars"></i><i class="ksglow"></i>
  <aside class="ksside"><div class="kspanel">
    <div class="ksbrand"><i class="kslogo">${ksI('arch')}</i><b>Ironwood</b><small>Agency control centre</small><button class="kscoll" data-a="noop">${ksI('chevL', 2.2)}</button></div>
    <div class="kssrch">${ksI('search')}<span>Search everything</span><kbd>⌘K</kbd></div>
    <div class="ksrail"><button class="ksr0" data-a="noop">${ksI('folder')}</button><div class="ksricons"></div></div>
    <i class="kstab"></i><i class="ksstreak"></i>
    <nav class="ksnav">${ksNavHTML()}</nav>
  </div></aside>
  <header class="kstop">
    <p class="kscrumb"></p>
    <div class="kstsrch">${ksI('search')}<span>Search people, clients, listings, requests…</span><kbd>⌘K</kbd></div>
    <div class="ksdate"><i></i>Thursday, December 17<b>02:34 PM</b></div>
    <button class="ksic" data-a="noop">${ksI('palette')}</button><button class="ksic pk" data-a="noop">${ksI('spark')}</button><button class="ksic dot" data-a="noop">${ksI('bell')}</button><i class="ksme">AM</i>
  </header>
  <main class="ksmain"></main>
  <div class="kstoast"><i>${ksI('ok', 2.6)}</i><b></b></div>
  <div class="kscur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#fff" stroke="#2a0f22" stroke-width="1.3" stroke-linejoin="round"/></svg></div>
</div></div>
<div class="ksbar"><b>經紀公司後台</b><button type="button" data-ks="intro">重播載入</button><button type="button" data-ks="zoom">放大</button><button type="button" data-ks="auto" class="on">自動示範</button></div>
<p class="kshint">左欄點選換頁（Money 等有子選單）｜Commission／Deals 與分店篩選｜Pay all due 付款｜收件匣可選對話、篩選、輸入訊息｜行事曆可點日期、切 Month／Week</p></div>`;
}

let ksIO_ = null;
function initKss(){
  if (!ksIO_ && 'IntersectionObserver' in window) ksIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.ksx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.ksst'), pg = q('.kspg'), main = q('.ksmain'), cur = q('.kscur'), tab = q('.kstab'), side = q('.ksside'), toastEl = q('.kstoast');
    const fresh = () => ({page: 'overview', open: {}, mode: 'commission', off: 0, paid: 0, tab: 'all', conv: 0, unread: KS_CONV.map(c => c[4]), msgs: {}, cview: 'month', day: 17});
    let S = Object.assign(fresh(), {auto: true, tok: 0, zoom: 0, scale: 1});
    function fit(){
      const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / KS.W) : w / KS.W; S.scale = s;
      pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (KS.H * s).toFixed(1) + 'px';
      st.classList.toggle('zoomed', !!S.zoom && s > w / KS.W + .001); st.style.setProperty('--pw', (KS.W * s).toFixed(1) + 'px');
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (ksIO_) ksIO_.observe(x);

    /* ---- 側邊欄排版與白頁籤 ---- */
    const items = qa('.ksnav > .ksni'), subs = qa('.kssubm');
    const T = {a: KS_NY0, b: KS_NY0, va: 0, vb: 0, ta: KS_NY0, raf: 0};
    function layout(){
      let y = KS_NY0; const pos = {};
      KS_NAV.forEach((n, i) => {
        items[i].style.top = y + 'px'; pos[n.k] = y; y += KS_NST;
        if (n.sub){ const sm = x.querySelector(`.kssubm[data-sub="${n.k}"]`), op = !!S.open[n.k], h = op ? n.sub.length * KS_SUBH + 6 : 0;
          sm.style.top = (y - 7) + 'px'; sm.style.height = h + 'px'; sm.classList.toggle('op', op); items[i].classList.toggle('op', op); y += h; }
      });
      const par = KS_PARENT[S.page];
      items.forEach((b, i) => { const n = KS_NAV[i]; b.classList.toggle('on', n.k === par); const em = b.querySelector('em'); if (em && n.k === 'inbox'){ const u = S.unread.filter(Boolean).length; em.textContent = u; em.style.display = u ? '' : 'none'; } });
      qa('.kssubm button').forEach(b => b.classList.toggle('on', b.dataset.p === S.page));
      T.ta = pos[par]; kickTab();
    }
    function kickTab(){ if (!T.raf){ T.last = performance.now(); T.raf = requestAnimationFrame(tabLoop); } }
    function tabLoop(now){
      const dt = Math.min(.034, (now - T.last) / 1000); T.last = now;
      const dn = T.ta > (T.a + T.b) / 2, ka = dn ? 260 : 560, kb = dn ? 560 : 260;  // 前緣快、後緣慢
      const sa = (T.ta - T.a) * ka - 2 * Math.sqrt(ka) * .85 * T.va, sb = (T.ta - T.b) * kb - 2 * Math.sqrt(kb) * .85 * T.vb;
      T.va += sa * dt; T.a += T.va * dt; T.vb += sb * dt; T.b += T.vb * dt;
      drawTab();
      if (Math.abs(T.ta - T.a) + Math.abs(T.ta - T.b) + Math.abs(T.va) + Math.abs(T.vb) > .05 && x.isConnected) T.raf = requestAnimationFrame(tabLoop);
      else { T.a = T.b = T.ta; T.va = T.vb = 0; drawTab(); T.raf = 0; }
    }
    function drawTab(){ const t = Math.min(T.a, T.b), h = Math.abs(T.a - T.b) + 34; tab.style.transform = `translateY(${t.toFixed(2)}px)`; tab.style.height = h.toFixed(2) + 'px'; }
    function setRail(){
      const k = KS_RAIL[S.page] ? S.page : KS_PARENT[S.page] === 'money' ? 'money' : KS_RAIL[KS_PARENT[S.page]] ? KS_PARENT[S.page] : 'other';
      const box = q('.ksricons'), want = KS_RAIL[k].join(',');
      if (box.dataset.k === want) return; box.dataset.k = want;
      const old = [...box.children]; old.forEach((b, i) => { b.style.transitionDelay = i * 30 + 'ms'; b.classList.add('out'); });
      setTimeout(() => { box.innerHTML = KS_RAIL[k].map((ic, i) => `<button class="pre" data-a="noop" style="top:${i * 42}px;transition-delay:${i * 55}ms">${ksI(ic)}</button>`).join(''); void box.offsetWidth; [...box.children].forEach(b => b.classList.remove('pre')); }, old.length ? 170 : 0);
    }
    function crumb(){
      const par = KS_PARENT[S.page], n = KS_NAV.find(z => z.k === par), sub = n.sub && n.sub.find(s => s[0] === S.page);
      q('.kscrumb').innerHTML = `Ironwood<i>›</i>${sub ? `${n.t}<i>›</i><b>${sub[1]}</b>` : `<b>${n.t}</b>`}`;
    }
    /* ---- 頁面渲染與進場動畫 ---- */
    function pageHTML(){ const p = S.page; return p === 'overview' ? ksOverview(S) : p === 'finance' ? ksFinance(S) : p === 'inbox' ? ksInbox(S) : p === 'calendar' ? ksCalendar(S) : ksGeneric(S); }
    function countUp(root, d0){
      root.querySelectorAll('[data-cnt]').forEach(el => {
        const v = +el.dataset.cnt, f = el.dataset.fmt, t0 = performance.now() + (d0 || 0), D = 950;
        el.textContent = ksFmt(0, f);
        (function g(now){ const u = ksCl((now - t0) / D), e = 1 - Math.pow(1 - u, 3); el.textContent = ksFmt(v * e, f); if (u < 1 && el.isConnected) requestAnimationFrame(g); })(performance.now());
      });
    }
    function render(mode){  // mode: 'enter' 換頁動畫, 'soft' 只換內容不動畫, 'chart' 內容更新並重跑數字圖表
      const html = pageHTML();
      if (mode === 'enter'){
        const old = main.firstElementChild; if (old) old.classList.add('out');
        clearTimeout(S.rT); S.rT = setTimeout(() => { main.innerHTML = html; const pgEl = main.firstElementChild; pgEl.classList.add('pre');
          pgEl.querySelectorAll('.ksin').forEach((el, i) => el.style.setProperty('--d', (i * 45) + 'ms'));
          void pgEl.offsetWidth; pgEl.classList.remove('pre'); countUp(pgEl, 120); }, old ? 170 : 0);
      } else {
        const sc = main.querySelector('.ksconvs'), top = sc ? sc.scrollTop : 0;
        main.innerHTML = html; const pgEl = main.firstElementChild;
        if (mode === 'chart'){ pgEl.classList.add('pre2'); void pgEl.offsetWidth; pgEl.classList.remove('pre2'); countUp(pgEl.querySelector('.ksbig') || pgEl, 0); }
        const sc2 = main.querySelector('.ksconvs'); if (sc2) sc2.scrollTop = top;
        const ms = main.querySelector('.ksmsgs'); if (ms) ms.scrollTop = ms.scrollHeight;
      }
      const ms = main.querySelector('.ksmsgs'); if (ms) setTimeout(() => { ms.scrollTop = ms.scrollHeight; }, 200);
      layout(); setRail(); crumb();
    }
    function go(p){
      const par = KS_PARENT[p], n = KS_NAV.find(z => z.k === par);
      if (n.sub && p === par){ // 點有子選單的父項：展開並進第一個子頁；已在其中則收合
        if (S.open[par] && KS_PARENT[S.page] === par){ S.open[par] = 0; layout(); return; }
        S.open[par] = 1; p = n.sub[0][0];
      }
      if (n.sub) S.open[par] = 1;
      if (p === S.page){ layout(); return; }
      S.page = p; render('enter');
    }
    function toast(t){ toastEl.querySelector('b').textContent = t; toastEl.classList.remove('in'); void toastEl.offsetWidth; toastEl.classList.add('in'); clearTimeout(S.tT); S.tT = setTimeout(() => toastEl.classList.remove('in'), 2400); }
    function handle(t){
      const a = t.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'nav' || k === 'go') go(a.dataset.p);
      else if (k === 'mode'){ if (S.mode !== a.dataset.m){ S.mode = a.dataset.m; render('chart'); } }
      else if (k === 'off'){ const i = +a.dataset.i; if (S.off !== i){ S.off = i; render('chart'); } }
      else if (k === 'invite') toast('Invite link copied');
      else if (k === 'record') toast('New deal draft created');
      else if (k === 'csv') toast('finance-dec-2026.csv exported');
      else if (k === 'pay'){ if (S.paid) return toast('Nothing due right now'); S.paid = 1;
        const ow = main.querySelector('.owed'), pv = main.querySelector('.paidv'), t0 = performance.now();
        (function g(now){ const u = ksCl((now - t0) / 900), e = 1 - Math.pow(1 - u, 3); if (ow) ow.textContent = ksFmt(8408 * (1 - e), '$'); if (pv) pv.textContent = ksFmt(5436 + 8408 * e, '$'); if (u < 1) requestAnimationFrame(g); else render('soft'); })(t0);
        toast('$8,408 paid to 2 agents'); }
      else if (k === 'tab'){ S.tab = a.dataset.t; render('soft'); }
      else if (k === 'conv'){ const i = +a.dataset.i; S.conv = i; S.unread[i] = 0; render('soft'); }
      else if (k === 'readall'){ S.unread = S.unread.map(() => 0); render('soft'); toast('All conversations marked as read'); }
      else if (k === 'newmsg'){ const inp = main.querySelector('.ksinput'); inp && inp.focus(); }
      else if (k === 'cview'){ S.cview = a.dataset.v; render('soft'); }
      else if (k === 'day'){ S.day = +a.dataset.d; render('soft'); }
      else if (k === 'today'){ S.day = 17; S.cview = 'month'; render('soft'); const td = main.querySelector('.ksday2.td'); td && td.classList.add('pulse'); }
      else if (k === 'newev') toast('New event on Dec ' + S.day);
      else if (k === 'mon'){ const c = main.querySelector('.ksmon'); c && (c.classList.remove('shake'), void c.offsetWidth, c.classList.add('shake')); }
      else if (k === 'send'){ /* 由 submit 處理 */ }
    }
    function sendMsg(text){
      text = (text || '').trim(); if (!text) return;
      const c = S.conv, base = S.msgs[c] || (KS_MSG[c] ? KS_MSG[c].slice() : [['in', KS_CONV[c][2].replace(/^You: /, ''), KS_CONV[c][3]]]);
      base.push(['me', text.replace(/[<>&]/g, ''), '2:35 PM']); S.msgs[c] = base; render('soft');
    }
    pg.addEventListener('click', e => { if (thumb) return; if (e.isTrusted) touch(); if (e.target.closest('input')) return; handle(e.target); });
    pg.addEventListener('submit', e => { e.preventDefault(); const inp = e.target.querySelector('input'); sendMsg(inp.value); }, true);
    pg.addEventListener('keydown', e => { if (e.isTrusted) touch(); }, true);
    st.addEventListener('pointerdown', e => { if (e.isTrusted) touch(); }, {passive: true});
    q('[data-ks="auto"]').addEventListener('click', e => { if (S.auto) stop(); else { e.currentTarget.classList.add('on'); S.auto = true; run(); } });
    q('[data-ks="zoom"]').addEventListener('click', e => { S.zoom = !S.zoom; e.currentTarget.classList.toggle('on', S.zoom); e.currentTarget.textContent = S.zoom ? '縮回' : '放大'; fit(); });
    q('[data-ks="intro"]').addEventListener('click', () => { touch(); intro(); });
    function touch(){ if (S.auto) stop(); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected){ q('[data-ks="auto"]').classList.add('on'); S.auto = true; run(); } }, 16000); }
    function stop(){ S.auto = false; S.tok++; cur.classList.remove('on'); q('[data-ks="auto"]').classList.remove('on'); }

    /* ---- 載入動畫：面板由下升起＋光帶落到選中項變成白頁籤＋項目由下往上去模糊 ---- */
    function intro(){
      clearTimeout(S.iT1); clearTimeout(S.iT2); clearTimeout(S.iT3);
      const ty = Math.min(T.a, T.b);
      side.style.setProperty('--ty', ty + 'px');
      x.classList.remove('i1', 'i2', 'i3'); x.classList.add('i0');
      qa('.ksnav > .ksni, .kssubm.op, .ksbrand, .kssrch').reverse().forEach((el, i) => el.style.setProperty('--di', (320 + i * 55) + 'ms'));
      main.innerHTML = ''; q('.ksricons').innerHTML = ''; q('.ksricons').dataset.k = '';
      void x.offsetWidth;
      x.classList.add('i1');                                   // 面板升起、光帶上行
      S.iT1 = setTimeout(() => { x.classList.add('i2'); }, 640);   // 光帶落定→白頁籤；項目依序清晰
      S.iT2 = setTimeout(() => { x.classList.add('i3'); render('enter'); }, 760);
      S.iT3 = setTimeout(() => { x.classList.remove('i0', 'i1', 'i2', 'i3'); }, 1900);
    }
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise((res, rej) => { const t0 = performance.now(); (function w(){ if (tk !== undefined && tk !== S.tok) return rej(0); if (performance.now() - t0 >= ms && x._vis !== false) return res(); setTimeout(w, x._vis === false ? 300 : Math.min(50, ms)); })(); });
    const CP = {x: 640, y: 380};
    function rel(el){ const r = el.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale || 1; return {x: (r.left + r.width * .42 - R.left) / s, y: (r.top + r.height * .55 - R.top) / s}; }
    async function moveTo(sel, tk, dur = 650){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el) return null;
      const p = rel(el), fr = {...CP}, t0 = performance.now(); cur.classList.add('on');
      await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = ksCl((now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; CP.x = fr.x + (p.x - fr.x) * e; CP.y = fr.y + (p.y - fr.y) * e - Math.sin(u * Math.PI) * 16; cur.style.transform = `translate(${CP.x.toFixed(1)}px,${CP.y.toFixed(1)}px)`; if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
      return el;
    }
    async function click(sel, tk, dur){ const el = await moveTo(sel, tk, dur); if (!el) return; await sleep(120, tk); cur.classList.add('dn'); const r = document.createElement('i'); r.className = 'ksrip'; r.style.left = CP.x + 'px'; r.style.top = CP.y + 'px'; pg.appendChild(r); setTimeout(() => r.remove(), 650); handle(el); await sleep(140, tk); cur.classList.remove('dn'); }
    async function run(){
      const tk = ++S.tok;
      try {
        const keep = {auto: S.auto, zoom: S.zoom, scale: S.scale, tok: tk}; S = Object.assign(fresh(), keep);
        layout(); T.a = T.b = T.ta; drawTab(); intro(); cur.classList.remove('on');
        await sleep(2200, tk);
        await moveTo('.ksni[data-p="money"]', tk, 800); await sleep(350, tk);
        await click('.ksni[data-p="money"]', tk, 200); await sleep(2100, tk);
        await click('.ksni[data-p="inbox"]', tk); await sleep(1900, tk);
        await click('.ksconv[data-i="1"]', tk, 600); await sleep(1300, tk);
        await click('.ksni[data-p="calendar"]', tk); await sleep(1500, tk);
        await click('.ksday2[data-d="18"]', tk, 700); await sleep(1300, tk);
        await click('.ksni[data-p="overview"]', tk); await sleep(1600, tk);
        await click('.kschips button[data-i="1"]', tk, 700); await sleep(1300, tk);
        await click('.ksseg button[data-m="deals"]', tk, 600); await sleep(1400, tk);
        await click('.ksni[data-p="money"]', tk); await sleep(1700, tk);
        await click('[data-a="pay"]', tk, 700); await sleep(2200, tk);
        cur.classList.remove('on'); await sleep(600, tk);
        if (S.auto) run();
      } catch (e){ if (e !== 0) throw e; }
    }
    layout(); T.a = T.b = T.ta; drawTab();
    run();
  });
}
