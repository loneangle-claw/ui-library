/* DB-12 Kanbo 專案管理儀表板（AI Copilot 排衝刺＋看板跳卡＋3D 時程＋團隊軌道）
   粉紫漸層底、左側專案欄、右側白色主面板；四個分頁：
   Board：Copilot 橫幅（點陣光球、指令列、四顆依序打勾的步驟標籤、逐字出現的摘要、紫色容量儀表 0→85%），
          按 Enter／Run again 後 AI 依序把三張卡「跳」到別欄（HOP：y [0,6,-78,-10,0,0]、擠壓伸展、落地噴點），
          Done 欄可在「疊成一疊（pileStyle：y 13·i、z −42·i、rotateX 7°、透明度 1−0.08·i）」與「攤開清單」間切換；卡片也能自己拖到別欄。
   Timeline：甘特圖從 3D 傾斜姿勢落下攤平（POSE_INTRO），可切 3D roadmap、Dependencies 連線、2／4 週。
   Team：本週／下週切換，四張 KPI、每人堆疊工時條逐日長出、軌道圖（環＝負載、泡泡＝工時）、燃盡圖。
   下方程式碼視窗跟著操作切換對應片段。設計尺寸 1280×820，以 --s 等比縮放；手機可按「放大」左右拖曳。
   對外：knHTML(name)、initKns()。外觀在 style.css 的 .knx。 */
const KN = {W: 1280, H: 820, HOP: .95};
const knCl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const knE = {o3: u => 1 - Math.pow(1 - u, 3), io: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, o5: u => 1 - Math.pow(1 - u, 5)};
const knS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const KN_I = {
  board: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9.5h16M9.5 9.5V20"/>', time: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4M8 14h3M8 17h6"/>',
  team: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.5 14.3c1.7.6 2.8 2.2 3 4.7"/>',
  inbox: '<path d="M4 13.5 6.5 6h11l2.5 7.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><path d="M4 13.5h4.5l1 2h5l1-2H20"/>', search: '<circle cx="11" cy="11" r="6.3"/><path d="m16 16 4 4"/>',
  tasks: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.6 2.6L16 9.2"/>', act: '<path d="M3.5 12h4l2.5-6 4 12 2.5-6h4"/>', star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', more: '<circle cx="6" cy="12" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="18" cy="12" r=".8"/>', chevD: '<path d="m7 10 5 5 5-5"/>', chevU: '<path d="m7 14 5-5 5 5"/>', ud: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>', inv: '<circle cx="10" cy="8.5" r="3.3"/><path d="M4 19c.6-3.3 3-5 6-5s5.4 1.7 6 5M18 8v6M15 11h6"/>',
  spark: '<path d="M12 3.5l1.7 5.3 5.3 1.7-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7zM18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>', enter: '<path d="M19 6v5a3 3 0 0 1-3 3H6M10 10l-4 4 4 4"/>', check: '<path d="m5.5 12.5 4.2 4.2L18.5 8"/>',
  redo: '<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 4.5v4h-4"/>', cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', msg: '<path d="M5 18.5V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v6a2.5 2.5 0 0 1-2.5 2.5H9z"/>',
  clip: '<path d="m15.5 8.5-6.4 6.4a1.8 1.8 0 0 0 2.5 2.5l6.6-6.6a3.5 3.5 0 0 0-5-5L6.6 12.4a5.2 5.2 0 0 0 7.4 7.4l5-5"/>', sub: '<path d="M9 7h11M9 12h11M9 17h11M4.5 7h.5M4.5 12h.5M4.5 17h.5"/>', up: '<path d="M12 18V6M7 11l5-5 5 5"/>',
  flame: '<path d="M12 20c-3.6 0-6-2.4-6-5.6 0-3.3 3-5.2 3.4-8.9 2.4 1.5 3.5 3.6 3.3 5.6 1-.6 1.6-1.7 1.8-2.9 2 1.6 3.5 3.8 3.5 6.2C18 17.6 15.6 20 12 20z"/>', eye: '<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
  dash: '<circle cx="12" cy="12" r="7.5" stroke-dasharray="2.2 2.6"/>', prog: '<circle cx="12" cy="12" r="7.5" opacity=".35"/><path d="M12 4.5a7.5 7.5 0 0 1 7.5 7.5"/><circle cx="12" cy="12" r="2"/>', done: '<path d="m6.5 12.5 3.6 3.6L17.5 8.7"/>',
  bolt: '<path d="M13 3.5 6 13.5h5l-1 7 7-10h-5z"/>', alarm: '<circle cx="12" cy="13" r="6.5"/><path d="M12 10v3.5l2 1.5M4.5 6.5 7 4.3M19.5 6.5 17 4.3"/>', sun: '<circle cx="12" cy="12" r="3.3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4.5"/>', trend: '<path d="M4 7l6 6 3-3 7 7M20 12v5h-5"/>', phone: '<rect x="7.5" y="3.5" width="9" height="17" rx="2"/><path d="M11 17.5h2"/>', mail: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m4.5 7 7.5 6 7.5-6"/>',
  logo: '<path d="M7 17V9M12 17V6M17 17v-5"/>'
};
const knI = (k, w) => knS(KN_I[k], w);
/* 頭像：粉彩底＋黑線條人物，8 款髮型 */
const KN_P = [
  {n: 'Priya Nair', bg: '#fde2d4', h: 0}, {n: 'Mia Okafor', bg: '#dff3e6', h: 1}, {n: 'Jonas Weber', bg: '#e4e3fb', h: 2}, {n: 'Sam Rivera', bg: '#fde8d8', h: 3},
  {n: 'Leo Martins', bg: '#e3edfb', h: 4}, {n: 'Hana Sato', bg: '#fdf3c9', h: 5}, {n: 'Elif Demir', bg: '#e9f6ef', h: 6}, {n: 'Ava Chen', bg: '#f6e3f3', h: 7}
];
function knAv(i){
  const p = KN_P[i % 8], H = [
    '<path d="M7.6 10.4c.2-3.4 2.1-5.3 4.4-5.3s4.4 1.8 4.4 5.3c-.9-1.5-2.2-2.4-4.4-2.6-1.6.6-3 1.4-4.4 2.6z" fill="#1b1b1f"/><path d="M7.4 10.6c-.6 3.2.2 6.6 1.2 8.6M16.6 10.6c.6 3.2-.2 6.6-1.2 8.6" stroke="#1b1b1f" stroke-width="1.3"/>',
    '<path d="M7.8 10c.1-3 1.9-4.9 4.2-4.9 2.6 0 4.3 2 4.2 5l-1.4-1.6-1.5 1-1.6-1.2-1.6 1.1-1.4-1z" fill="#1b1b1f"/>',
    '<path d="M7.6 9.4c.6-2.8 2.3-4.2 4.4-4.2 2.4 0 4 1.5 4.4 4.2-1.6-.5-2.9-1.4-3.6-2.6-1.1 1.4-2.8 2.3-5.2 2.6z" fill="#1b1b1f"/><circle cx="12" cy="3.8" r="1.6" fill="#1b1b1f"/>',
    '<path d="M7.5 10.2 7 7.4l1.9.8.6-2.4 1.6 1.6 1.3-2.2 1.2 2.2 1.7-1.5.4 2.4 1.9-.7-.6 2.8" stroke="#1b1b1f" stroke-width="1.2" fill="none"/>',
    '<path d="M7.4 11.6c-.5-4.2 1.4-6.6 4.6-6.6s5.1 2.4 4.6 6.6c-.7-1.7-1.2-3-1.6-3.8-1.8.3-3.4.3-6 0-.4.8-.9 2.1-1.6 3.8z" fill="#1b1b1f"/><path d="M7.4 11.6v6.8M16.6 11.6v6.8" stroke="#1b1b1f" stroke-width="1.6"/>',
    '<path d="M7.6 10c0-3.1 1.9-5 4.4-5s4.4 1.9 4.4 5c-1.3-.9-2.2-2.2-2.6-3.1-1.2 1.3-3.4 2.3-6.2 3.1z" fill="#1b1b1f"/>',
    '<path d="M7.4 12.4C6.6 7.6 8.8 5 12 5s5.4 2.6 4.6 7.4c-1-2.2-1.8-3.4-2.4-4.1-1.3.6-2.7.9-4.4.9-.6.8-1.4 1.8-2.4 3.2z" fill="#1b1b1f"/><path d="M7.2 12.6c-.4 2.6.4 4.6 1.6 5.8M16.8 12.6c.4 2.6-.4 4.6-1.6 5.8" stroke="#1b1b1f" stroke-width="1.4"/>',
    '<path d="M7.9 9.6c.2-2.7 1.9-4.4 4.1-4.4 2.3 0 4 1.7 4.1 4.4-1.7.2-3.2-.6-4.1-1.8-.9 1.2-2.4 2-4.1 1.8z" fill="#1b1b1f"/><path d="M15.6 7.2c1.4-1.2 2.6-1 3 .2-.8.1-1.6.6-2.2 1.4" fill="#1b1b1f"/>'
  ][p.h];
  return `<i class="knav" style="background:${p.bg}"><svg viewBox="0 0 24 24"><path d="M5.2 23.5c.8-3.6 3.5-5.6 6.8-5.6s6 2 6.8 5.6" fill="#fff" stroke="#1b1b1f" stroke-width="1.2"/><ellipse cx="12" cy="11.4" rx="4.3" ry="4.9" fill="#fff" stroke="#1b1b1f" stroke-width="1.2"/>${H}<path d="M10.3 12.1h.01M13.7 12.1h.01" stroke="#1b1b1f" stroke-width="1.5" stroke-linecap="round"/><path d="M11 14.3q1 .7 2 0" stroke="#1b1b1f" stroke-width=".9" fill="none" stroke-linecap="round"/></svg></i>`;
}
const knAvs = a => `<span class="knavs">${a.map(knAv).join('')}</span>`;

/* ---------- 資料 ---------- */
const KN_TAG = {Design: 'pu', Copy: 'ye', iOS: 'bl', Android: 'gr', Data: 'or', Backend: 'bl', Bug: 'rd', Research: 'ye'};
const KN_CARDS = {
  b1: {t: 'Empty states for saved lists', tg: ['Design', 'Copy'], k: 'KAN-151', p: 3, s: [1, 4], d: ['Nov 4'], c: 2, av: [1, 2]},
  b2: {t: 'Offline mode for task drafts', tg: ['iOS', 'Android'], k: '', pr: 'up', p: 8, s: [0, 6], d: ['Nov 6'], c: 7, av: [3, 0]},
  b3: {t: 'Analytics events for onboarding funnel', tg: ['Data'], k: 'KAN-149', p: 5, s: [2, 5], d: ['Nov 3'], c: 3, a: 1, av: [4, 0]},
  b4: {t: 'Haptics on swipe actions', tg: ['iOS'], k: 'KAN-155', p: 2, s: [0, 3], d: ['Nov 7'], c: 0, av: [3]},
  b5: {t: 'Today widget for the home screen', tg: ['iOS', 'Design'], k: 'KAN-157', p: 3, s: [0, 5], d: ['Nov 9'], c: 1, av: [6]},
  p1: {t: 'Notification settings screen', tg: ['iOS', 'Design'], k: 'KAN-142', p: 5, s: [4, 6], d: ['Tomorrow', 'rd'], c: 5, a: 2, av: [0, 1], ed: 'Mia'},
  p2: {t: 'Sign in with passkeys', tg: ['Backend', 'iOS'], k: '', pr: 'up', p: 8, s: [5, 5], d: ['Oct 27'], c: 9, av: [2, 3]},
  p3: {t: 'Android parity for settings', tg: ['Android'], k: 'KAN-144', p: 3, s: [2, 7], d: ['Nov 5'], c: 4, av: [4]},
  p4: {t: 'Push retries with backoff', tg: ['Backend'], k: 'KAN-147', p: 3, s: [1, 4], d: ['Nov 8'], c: 2, av: [4, 2]},
  r1: {t: 'Onboarding carousel v2', tg: ['Design', 'iOS'], k: 'KAN-136', p: 5, s: [6, 6], d: ['Today', 'ye'], c: 12, a: 4, av: [1, 6, 0], img: 1},
  r2: {t: 'Rate limiting on auth API', tg: ['Backend', 'Bug'], k: '', pr: 'fl', p: 3, s: [4, 4], d: ['Overdue · Oct 25', 'rd'], c: 6, av: [2, 3]},
  d1: {t: 'Dark launch flag for new nav', tg: ['Android'], d: ['Oct 23'], av: [4], done: 1},
  d2: {t: 'Fix crash on avatar upload', tg: ['Bug'], d: ['Oct 22'], av: [3, 0], done: 1},
  d3: {t: 'User interview synthesis', tg: ['Research'], d: ['Oct 21'], av: [1, 5], done: 1},
  d4: {t: 'App icon refresh', tg: ['Design'], d: ['Oct 20'], av: [6], done: 1},
  d5: {t: 'Migrate push tokens to v2 table', tg: ['Backend'], d: ['Oct 19'], av: [2], done: 1}
};
const KN_COL0 = {back: ['b1', 'b2', 'b3', 'b4', 'b5'], prog: ['p1', 'p2', 'p3', 'p4'], rev: ['r1', 'r2'], done: ['d1', 'd2', 'd3', 'd4', 'd5']};
const KN_MOVES = [['b3', 'prog', 0], ['b2', 'prog', 1], ['p2', 'rev', 0]];
const KN_COLS = [['back', 'Backlog', 'dash'], ['prog', 'In progress', 'prog'], ['rev', 'Review', 'eye'], ['done', 'Done', 'done']];
const KN_CHIPS = ['Read 14 backlog items', 'Estimated 47 pts', 'Moved 3 tasks', 'Balanced 6 people'];
const KN_SUM = 'Pulled offline drafts and onboarding analytics into progress and sent passkeys to review. Jonas is at capacity, so Leo picks up push retries next week.';
const KN_SHIP = [3, 5, 2, 6, 4, 8, 3, 7];
/* 時程：日期以 Oct 12 為第 0 天 */
const KN_TL = [
  {g: 'DISCOVERY', c: 'ye', n: 2, rows: [{id: 'ui', t: 'User interviews', s: 0, e: 4, p: 100, av: 0}, {id: 'ca', t: 'Competitive audit', s: 2, e: 7, p: 100, av: 3}]},
  {g: 'DESIGN', c: 'pu', n: 2, rows: [{id: 'of', t: 'Onboarding flows', s: 5, e: 11, p: 100, av: 1}, {id: 'nu', t: 'Notification UI', s: 12, e: 17, p: 60, av: 6}]},
  {g: 'BUILD', c: 'bl', n: 4, rows: [{id: 'pk', t: 'Passkeys API', s: 7, e: 15, p: 85, av: 2}, {id: 'ps', t: 'Push service', s: 10, e: 20, p: 45, av: 4, c: 'lb'}, {id: 'io', t: 'iOS settings screen', s: 13, e: 19, p: 40, av: 3, c: 'or'}, {id: 'ap', t: 'Android parity', s: 14, e: 21, p: 10, av: 4, c: 'gr'}]},
  {g: 'QA & LAUNCH', c: 'gr', n: 2, rows: [{id: 'rp', t: 'Regression pass', s: 22, e: 24, p: 0, av: 5, c: 'gr'}, {id: 'br', t: 'Beta rollout · 10%', s: 25, e: 27, p: 0, av: 0, c: 'or'}]}
];
const KN_DEPS = [['ui', 'of'], ['ca', 'of'], ['of', 'nu'], ['pk', 'ps'], ['io', 'rp'], ['ap', 'rp'], ['rp', 'br']];
const KN_MS = [['Design freeze', 11, 'l'], ['Sprint review', 17, 'r'], ['Beta launch', 24, 'l']];
const KN_MON = d => { const D = 12 + d; return D <= 31 ? `Oct ${D}` : `Nov ${D - 31}`; };
/* 團隊 */
const KN_WK = {
  this: {lab: 'this week', book: 218, pct: 84, cap: 257, capSub: '7 people · 35 days', over: [1, 'person', 'Jonas +4h · rebalance?'], out: [2, 'people', 'Elif Wed–Thu · Hana Fri', 'Out this week'],
    rows: [[0, 'Available', [20, 10, 2, 4, 0], 40, 'gggg y'], [1, 'Focus mode', [30, 0, 4, 6, 0], 40, 'ggggg'], [2, 'Available', [16, 26, 2, 0, 0], 40, 'ggggg'], [3, 'Available', [24, 0, 7, 2, 0], 40, 'ggyg'], [4, 'Available', [12, 18, 3, 0, 0], 40, 'gggg'], [5, 'Off Friday', [8, 9, 3, 2, 0], 32, 'ggg'], [6, 'Out Wed–Thu', [2, 0, 0, 8, 0], 40, 'gg']]},
  next: {lab: 'next week', book: 242, pct: 89, cap: 272, capSub: '7 people · 35 days', over: [0, 'people', 'Everyone fits'], out: [1, 'person', 'Leo Mon (half)', 'Out next week'],
    rows: [[0, 'Available', [16, 6, 10, 0, 0], 40, 'ggggg'], [1, 'Focus mode', [18, 0, 6, 14, 0], 40, 'ggggg'], [2, 'Available', [12, 20, 5, 0, 0], 40, 'ggggg'], [3, 'Available', [28, 0, 5, 3, 0], 40, 'ggggg'], [4, 'Available', [24, 7, 6, 0, 0], 40, 'ygggg'], [5, 'Off Friday', [20, 5, 5, 0, 0], 32, 'ggggg'], [6, 'Out Wed–Thu', [10, 4, 7, 11, 0], 40, 'ggggg']]}
};
const KN_SEG = ['#e9805e', '#4c86e3', '#d7a93b', '#8f6be3'];
const KN_BURN = [62, 58, 54, 48, 40, 32, 26, 20];

/* ---------- 程式碼視窗 ---------- */
const KN_CODE = {
  hop: {f: 'Board.tsx', n0: 31, hl: [0, 4], L: ['const HOP_DURATION = 0.95;', 'const HOP: TargetAndTransition = {', '  y: [0, 6, -78, -10, 0, 0],', '  scaleX: [1, 1.1, 0.92, 0.98, 1.12, 1],', '  scaleY: [1, 0.86, 1.1, 1.02, 0.86, 1],', '  rotate: [0, -2, 5, 2, -1, 0],']},
  pile: {f: 'Board.tsx', n0: 222, hl: [0, 3], L: ['const inPile = stack >= 0;', 'const behind = stack > 0;', 'const pileStyle = inPile', '  ? { y: stack * 13, z: -stack * 42, rotateX: stack ? 7 : 0, opacity: stack > 3 ? 0 : 1 - stack * 0.08 }', '  : { y: 0, z: 0, rotateX: 0, opacity: 1 };']},
  pose: {f: 'Timeline.tsx', n0: 16, hl: [1, 5], L: ['const POSE_INTRO = {', '  opacity: [0, 1, 1, 1],', '  y: [120, -46, -46, 0],', '  rotateX: [50, 40, 40, 0],', '  rotateZ: [-14, -8, -8, 0],', '  scale: [0.76, 0.87, 0.87, 1],', '};']},
  team: {f: 'Team.tsx', n0: 17, hl: [0, 3], L: ['const totals = WORKLOAD.map((w) => Object.values(w.hours[week]).reduce((a, b) => a + b, 0));', 'const capacity = WORKLOAD.reduce((n, w) => n + w.capacity, 0);', 'const booked = totals.reduce((a, b) => a + b, 0);', 'const bookedPct = Math.round((booked / capacity) * 100);']},
  move: {f: 'App.tsx', n0: 91, hl: [5, 6], L: ['(id: string, to: ColumnId) => {', '  setTasks((prev) => {', '    const t = prev.find((x) => x.id === id);', '    if (!t || t.column === to) return prev;', '    const rest = prev.filter((x) => x.id !== id);', '    const moved = { ...t, column: to };', '    const idx = rest.findIndex((x) => x.column === to);']}
};
function knHi(s){
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return s.replace(/(\b(?:const|return|if)\b)|(\b[A-Z][A-Z_]+\b|\b(?:TargetAndTransition|ColumnId|Object|Math|WORKLOAD)\b)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*(?=\())|([a-zA-Z_]\w*(?=:))|([^\w\s]+)|(\w+|\s+)/g, (m, k, c, n, f, p, o, w) => {
    if (k) return `<b class="k">${k}</b>`; if (c) return `<b class="c">${esc(c)}</b>`; if (n) return `<b class="n">${n}</b>`; if (f) return `<b class="f">${f}</b>`; if (p) return `<b class="p">${p}</b>`; if (o) return `<b class="o">${esc(o)}</b>`; return esc(w);
  });
}

/* ---------- 畫面片段 ---------- */
function knCard(id, col){
  const c = KN_CARDS[id], tags = c.tg.map(t => `<em class="kntg ${KN_TAG[t]}">${t}</em>`).join('');
  if (c.done) return `<div class="kncd dn" data-id="${id}"><div class="kndt">${knI('check', 2.6)}</div><b class="knct">${c.t}</b><div class="knmeta">${tags}<span class="knday">${c.d[0]}</span>${knAvs(c.av)}</div></div>`;
  const [a, b] = c.s, full = a === b;
  const segs = Array.from({length: b}, (_, i) => `<i class="${i < a ? (full ? 'g' : 'k') : ''}"></i>`).join('');
  const pr = c.pr === 'up' ? `<span class="knpr up">${knI('up', 2.4)}</span>` : c.pr === 'fl' ? `<span class="knpr fl">${knI('flame', 2)}</span>` : '';
  return `<div class="kncd${c.ed ? ' ed' : ''}" data-id="${id}">${c.p ? `<i class="knpt">${c.p}</i>` : ''}${c.ed ? `<span class="kned">${knAv(1)}${c.ed} is editing <i>•••</i></span>` : ''}
<div class="knch">${tags}<span class="knk">${c.k}</span>${pr}</div><b class="knct">${c.t}</b>
${c.img ? '<div class="knimg"><i style="--c:#ef8a74"></i><i style="--c:#8d77e8"></i><i style="--c:#4ec27f"></i></div>' : ''}
<div class="knsb">${knI('sub')}<span class="knseg">${segs}</span><span>${a}/${b}</span></div>
<div class="knft"><span class="kndc ${c.d[1] || ''}">${knI('cal')}${c.d[0]}</span><span class="knic">${knI('msg')}${c.c}</span>${c.a ? `<span class="knic">${knI('clip')}${c.a}</span>` : ''}${knAvs(c.av)}</div></div>`;
}
function knBoard(){
  const cols = KN_COLS.map(([k, n, ic]) => `<section class="kncol k-${k}" data-col="${k}"><header>${knI(ic, 2)}<b>${n}</b><em class="kncnt">0</em>${k === 'done' ? `<button class="knfan" data-a="fan"><span>Fan out</span>${knI('chevD', 2)}</button>` : `<span class="knhb">${knI('plus', 2)}</span><span class="knhb">${knI('more', 2.6)}</span>`}</header><div class="knlist"></div>${k === 'done' ? `<div class="knship"><div class="knshh"><i>${knI('bolt', 2)}</i><div><small>Shipped in sprint 14</small><b><span class="knshn">24</span> <em>+6 vs S13</em></b></div></div><div class="knbars">${KN_SHIP.map((v, i) => `<i style="--h:${v}"${i === 7 ? ' class="on"' : ''}></i>`).join('')}</div><div class="knshx"><span>Oct 19</span><span>See all</span><span>Today</span></div></div>` : ''}</section>`).join('');
  return `<div class="knv knboard">
<div class="kncop"><canvas class="knorb"></canvas><span class="knorbl">KANBO AI</span>
<div class="kncpm"><div class="kncph"><b>Copilot</b><em class="knst2"><i></i><span>Planning sprint 15…</span></em><button class="knrun" data-a="run">${knI('redo', 2)}Run again</button></div>
<div class="knin">${knI('spark', 1.8)}<span>Plan sprint 15 from the backlog</span><button class="knent" data-a="run">${knI('enter', 2.2)}</button></div>
<div class="knchips"></div><p class="knsum"></p></div>
<div class="kncap"><div class="kncpt"><span>Sprint 15 capacity</span>${knAvs([0, 2, 4, 5])}<em>2</em></div><svg class="kngau" viewBox="0 0 200 120"><defs><linearGradient id="kngg" x1="0" x2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M22 106a78 78 0 0 1 156 0" class="tr"/><path d="M22 106a78 78 0 0 1 156 0" class="va"/></svg><b class="knpct"><span>0</span><small>%</small></b><span class="knpts">0 / 62 pts</span><button class="knapp" data-a="apply">Apply plan</button></div></div>
<div class="kncols">${cols}</div></div>`;
}
function knTimeline(S){
  const D = S.w2 ? 14 : 28, d0 = S.w2 ? 7 : 0, X0 = 222, GW = 784, dw = GW / D;
  const xd = d => X0 + (d - d0) * dw;
  let head = '', grid = '';
  for (let i = 0; i < D; i++) {
    const d = d0 + i, dow = (d + 0) % 7, we = dow === 6 || dow === 0 ? 0 : 0, num = 12 + d <= 31 ? 12 + d : 12 + d - 31, L = 'SMTWTFS'[(d + 1) % 7];
    const wk = (d + 1) % 7 === 0 || (d + 1) % 7 === 6;
    head += `<span class="kntd${wk ? ' we' : ''}${d === 14 ? ' td' : ''}" style="left:${xd(d)}px;width:${dw}px"><small>${L}</small><b>${num}</b></span>`;
    if (wk) grid += `<i class="knwe" style="left:${xd(d)}px;width:${dw}px"></i>`;
  }
  const weeks = [[0, 'Oct 12 – 18'], [7, 'Oct 19 – 25'], [14, 'Oct 26 – 1'], [21, 'Nov 2 – 8']].filter(w => w[0] >= d0 && w[0] < d0 + D).map(w => `<span class="knwk" style="left:${xd(w[0])}px">${w[1]}</span>`).join('');
  let y = 64, rows = '', bars = '', pos = {};
  rows += `<div class="knrw ms" style="top:${y}px"><span class="knst3">${knI('dash', 2)}</span>Milestones</div>`;
  const ms = KN_MS.filter(m => m[1] >= d0 && m[1] < d0 + D).map(m => `<span class="knms ${m[2]}" style="left:${xd(m[1]) + dw / 2}px;top:${y + 4}px"><em>${m[0]}</em><i></i></span><i class="knmsl" style="left:${xd(m[1]) + dw / 2}px;top:${y + 26}px"></i>`).join('');
  y += 34;
  KN_TL.forEach(g => {
    rows += `<div class="knrw gh" style="top:${y}px"><i class="${g.c}"></i>${g.g}<em>${g.n}</em></div>`; y += 30;
    g.rows.forEach(r => {
      const st = r.p === 100 ? `<span class="knst3 dn ${g.c}">${knI('check', 3)}</span>` : r.p > 0 ? `<span class="knst3 pg" style="--p:${r.p}"></span>` : `<span class="knst3">${knI('dash', 2)}</span>`;
      rows += `<div class="knrw" style="top:${y}px">${st}<span>${r.t}</span>${knAv(r.av)}</div>`;
      const s = Math.max(r.s, d0), e = Math.min(r.e, d0 + D - 1);
      if (e >= s) {
        const L = xd(s) + 2, W = (e - s + 1) * dw - 4, c = r.c || g.c; pos[r.id] = {x0: L, x1: L + W, y: y + 21};
        const lab = r.p > 0 ? `${KN_MON(r.s)} — ${KN_MON(r.e)}` : '';
        bars += `<div class="knbar ${c}${r.p === 100 ? ' full' : ''}" style="left:${L}px;top:${y + 8}px;width:${W}px;--p:${r.p}%;--d:${bars.length % 9}">${knAv(r.av)}<span>${lab}</span>${r.p === 100 ? `<em class="ok">${knI('check', 3)}</em>` : `<em>${r.p}%</em>`}</div>`;
      }
      y += 41;
    });
  });
  const deps = KN_DEPS.filter(([a, b]) => pos[a] && pos[b]).map(([a, b]) => { const A = pos[a], B = pos[b], mx = Math.max(A.x1 - 10, B.x0 - 14); return `<path d="M${A.x1 - 8} ${A.y}H${mx}V${B.y}H${B.x0}"/>`; }).join('');
  const tx = xd(14) + dw / 2;
  return `<div class="knv kntl"><div class="kntls"><div class="kntlc${S.r3 ? ' r3' : ''}">
<div class="kntlh"><b>Roadmap</b><small>10 tasks</small>${weeks}${head}</div>${grid}
<div class="knrows">${rows}</div>${ms}<svg class="kndeps${S.dep ? '' : ' off'}" viewBox="0 0 1004 600" width="1004" height="600">${deps}</svg>${bars}
<i class="kntoday" style="left:${tx}px"></i><span class="kntdp" style="left:${tx}px">Today</span></div></div></div>`;
}
function knTeam(S){
  const W = KN_WK[S.wk];
  const kpi = `<div class="knkpi"><div class="knk1"><small>Booked ${W.lab}</small><b class="knbk"><span>${W.book}</span><em>h</em></b><div><em class="knpc">${W.pct}% of capacity</em><span>+6% vs last sprint</span></div><span class="knk1b">${[5, 7, 9, 11, 13, 15, 22].map(h => `<i style="--h:${h}"></i>`).join('')}</span></div>
<div class="knk2"><i class="kni or">${knI('team')}</i><span class="knspk">${[9, 13, 11, 15, 12, 14, 10, 13].map(h => `<i style="--h:${h}"></i>`).join('')}</span><small>Team capacity</small><b><span>${W.cap}</span><em>h</em></b><p>${W.capSub}</p></div>
<div class="knk2"><i class="kni pk">${knI('alarm')}</i>${W.over[0] ? `<span class="knkav">${knAv(2)}</span>` : `<span class="knkok">${knI('check', 2.4)}</span>`}<small>Over capacity</small><b><span>${W.over[0]}</span><em>${W.over[1]}</em></b><p>${W.over[2]}</p></div>
<div class="knk2"><i class="kni ye">${knI('sun')}</i><span class="knkav">${W.out[0] > 1 ? knAv(6) + knAv(5) : knAv(4)}</span><small>${W.out[3]}</small><b><span>${W.out[0]}</span><em>${W.out[1]}</em></b><p>${W.out[2]}</p></div></div>`;
  const rows = W.rows.map(([p, st, seg, cap, days], ri) => {
    const tot = seg.reduce((a, b) => a + b, 0), over = tot - cap; let x = 0;
    const sg = seg.map((v, i) => { const s = `<i style="left:${x * 5}px;width:${v * 5}px;background:${KN_SEG[i]};--d:${ri * 60 + i * 140}ms"></i>`; x += v; return v ? s : ''; }).join('');
    const dc = Array.from({length: 5}, (_, i) => `<i class="${days[i] === 'g' ? 'g' : days[i] === 'y' ? 'y' : ''}" style="--d:${ri * 50 + i * 90}ms"></i>`).join('');
    return `<div class="knwr">${knAv(p)}<i class="knsd ${st === 'Available' ? 'g' : st === 'Focus mode' ? 'p' : 'o'}"></i><div class="knwn"><b>${KN_P[p].n}</b><small>${st}</small></div><span class="kndays">${dc}</span><span class="knwb"><span class="kntrk"></span>${sg}${over > 0 ? `<i class="knov" style="left:${cap * 5}px;width:${over * 5}px"></i>` : ''}<i class="kncapm" style="left:${cap * 5}px"></i></span><span class="knwv"><b><span data-v="${tot}">${tot}</span><small>/${cap}h</small></b><small class="${over > 0 ? 'ov' : ''}">${over > 0 ? `+${over}h over` : `${cap - tot}h free`}</small></span></div>`;
  }).join('');
  const ax = ['0h', '8h', '16h', '24h', '32h', '40h', '48h'].map((t, i) => `<span style="left:${i * 40}px">${t}</span>`).join('');
  const work = `<div class="knwk2"><div class="knwh"><b>Workload</b><small>Booked hours by project · ${W.lab}</small><span class="knlg"><i style="--c:${KN_SEG[0]}"></i>Mobile app 2.0<i style="--c:${KN_SEG[1]}"></i>Billing v3<i style="--c:${KN_SEG[2]}"></i>Meetings<i style="--c:${KN_SEG[3]}"></i>Design system<i class="ovl"></i>Over</span></div><div class="knax"><span class="kndl"><b>M</b><i>T</i><i>W</i><i>T</i><i>F</i></span><span class="knaxs">${ax}</span></div>${rows}</div>`;
  const orb = `<div class="knob"><div class="knwh"><b>${knI('orbit', 2)}Team orbit</b><small>Ring = load · bubble = booked hours</small><em class="knhov">Hover to pause</em></div><div class="knorbit"><i class="knr r1"></i><i class="knr r2"></i><i class="knr r3"></i><span class="kncore"><b><span>${W.pct}</span>%</b><small>BOOKED</small></span><div class="knsat"></div></div><div class="knolg"><i style="--c:#c2354d"></i>At capacity<i style="--c:#4c86e3"></i>Busy<i style="--c:#2f9e63"></i>Has room</div></div>`;
  const bx = i => 30 + i * 28, by = v => 160 - v * 2;
  const act = KN_BURN.map((v, i) => `${i ? 'L' : 'M'}${bx(i)} ${by(v)}`).join(''), area = act + `L${bx(7)} 160L${bx(0)} 160Z`;
  const burn = `<div class="knbu"><div class="knwh"><b>Burndown</b><small>Sprint 14 · story points left</small><em class="knahd">${knI('trend', 2)}11 pts ahead</em></div><svg viewBox="0 0 360 190" class="knbsv"><defs><linearGradient id="knbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f6be3" stop-opacity=".28"/><stop offset="1" stop-color="#8f6be3" stop-opacity="0"/></linearGradient></defs>
${[0, 20, 40, 60].map(v => `<text x="12" y="${by(v) + 3}">${v}</text>`).join('')}${Array.from({length: 12}, (_, i) => `<text x="${bx(i)}" y="178" text-anchor="middle"${i === 7 ? ' class="tdy"' : ''}>${19 + i}</text>`).join('')}
<line x1="${bx(7)}" y1="30" x2="${bx(7)}" y2="160" class="tl"/><path d="M${bx(0)} ${by(62)}L${bx(11)} 160" class="id"/><path d="M${bx(7)} ${by(20)}L${bx(10.2)} 160" class="pj"/><path d="${area}" class="ar"/><path d="${act}" class="ac" pathLength="1"/>${KN_BURN.map((v, i) => `<circle cx="${bx(i)}" cy="${by(v)}" r="${i === 7 ? 3.6 : 2.6}" class="${i === 7 ? 'now' : ''}" style="--d:${i * 90}ms"/>`).join('')}
<g class="knbtt" transform="translate(${bx(7) + 8} ${by(20) - 22})"><rect width="82" height="20" rx="10"/><text x="41" y="13.5" text-anchor="middle">20 pts left today</text></g></svg><div class="knblg"><i class="a"></i>Actual<i class="i"></i>Ideal<i class="p"></i>Projected</div></div>`;
  return `<div class="knv kntm">${kpi}${work}${orb}${burn}</div>`;
}
function knInbox(){
  const it = [[1, 'Mia Okafor', 'mentioned you on', 'Notification settings screen', '“Can you check the empty state copy before review?”', '4m'], [2, 'Jonas Weber', 'moved', 'Sign in with passkeys', 'In progress → Review', '22m'], [4, 'Leo Martins', 'picked up', 'Push retries with backoff', 'Assigned by Copilot plan', '1h'], [3, 'Sam Rivera', 'commented on', 'Rate limiting on auth API', '“Overdue — I can pair on this tomorrow.”', '3h']];
  return `<div class="knv knib">${it.map(([p, n, v, t, s, tm], i) => `<div class="knit${i < 4 ? ' new' : ''}">${knAv(p)}<div><p><b>${n}</b> ${v} <b>${t}</b></p><small>${s}</small></div><time>${tm}</time></div>`).join('')}</div>`;
}
function knHTML(name){
  const proj = [['Mobile app 2.0', 68, '12 open', '#e9805e', 1], ['Onboarding flow', 82, '5 open', '#2f9e63'], ['Billing v3', 41, '21 open', '#4c86e3'], ['Design system', 57, '14 open', '#8f6be3'], ['Help center', 23, '9 open', '#e4b42c']];
  return `<div class="knx" role="img" aria-label="${name}">
<div class="knst"><div class="knpg">
<aside class="knside"><div class="knbr"><i class="knlogo">${knI('logo', 2.6)}</i><div><b>Kanbo</b><small>Pebble Labs · Team</small></div>${knI('ud', 1.8)}</div>
<div class="knsr">${knI('search')}<span>Search tasks…</span><kbd>⌘K</kbd></div>
<nav><span>${knI('tasks')}My tasks<em>7</em></span><span>${knI('act')}Activity<i class="rd"></i></span><span>${knI('star')}Starred<em>3</em></span></nav>
<div class="knpj"><small>PROJECTS</small><i>${knI('plus', 2)}</i></div>
${proj.map(([n, p, o, c, on]) => `<div class="knpr2${on ? ' on' : ''}"><i style="background:${c}"></i><b>${n}</b><em>${p}%</em><span class="knpb"><i style="width:${p}%;background:${c}"></i></span><small>${o}</small></div>`).join('')}
<div class="knspr"><div class="knmas"><svg viewBox="0 0 40 40"><rect x="5" y="7" width="30" height="27" rx="7" fill="#ffe27a" stroke="#1b1b1f" stroke-width="1.6"/><path d="M12 7V4M28 7V4" stroke="#1b1b1f" stroke-width="1.6" stroke-linecap="round"/><circle cx="15" cy="19" r="1.6" fill="#1b1b1f"/><circle cx="25" cy="19" r="1.6" fill="#1b1b1f"/><path d="M16 24q4 3 8 0" fill="none" stroke="#1b1b1f" stroke-width="1.5" stroke-linecap="round"/><circle cx="11.5" cy="23" r="2" fill="#ff9d7a" opacity=".6"/><circle cx="28.5" cy="23" r="2" fill="#ff9d7a" opacity=".6"/></svg></div><b>Sprint 14 wraps Friday</b><p>12 tasks to go. You're 11 pts ahead of plan.</p><span class="knsg">${Array.from({length: 10}, (_, i) => `<i class="${i < 6 ? 'on' : ''}"></i>`).join('')}</span><small><span>Day 6 of 10</span><span>68%</span></small></div>
<div class="knme">${knAv(0)}<i class="knon"></i><div><b>Priya Nair</b><small>Product lead</small></div>${knI('ud', 1.8)}</div></aside>
<section class="knmain">
<header class="knhd"><i class="knpic">${knI('phone', 2)}</i><div class="kncrm"><small>Projects <span>›</span> <b>Sprint 14</b> · Oct 19 – Oct 30 <em class="knok"><i></i>On track</em></small><h3>Mobile app 2.0</h3></div>
<div class="knspc"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" class="t"/><circle cx="18" cy="18" r="14" class="v" pathLength="100" stroke-dasharray="68 100"/></svg><b>68</b><div><small>Sprint progress</small><span><b>42</b>/62 pts</span></div></div>
<div class="knspc dl"><div><small>Days left</small><span><b>5</b> of 10</span></div><span class="kndm">${Array.from({length: 10}, (_, i) => `<i class="${i < 5 ? 'on' : i === 5 ? 'td' : ''}"></i>`).join('')}</span></div>
<span class="knbell">${knI('bell')}<i></i></span>${knAvs([0, 1, 2, 3, 5, 6])}<em class="knmore">+3</em><button class="kninv" data-a="noop">${knI('inv', 2)}Invite</button></header>
<nav class="kntabs"><button data-a="tab" data-t="board" class="on">${knI('board')}Board</button><button data-a="tab" data-t="timeline">${knI('time')}Timeline</button><button data-a="tab" data-t="team">${knI('team')}Team</button><button data-a="tab" data-t="inbox">${knI('inbox')}Inbox<em>4</em></button><i class="knul"></i>
<div class="kntool board"><span class="knseg2"><button data-a="flt" data-f="all" class="on">All</button><button data-a="flt" data-f="mine">Mine</button><button data-a="flt" data-f="bugs">Bugs</button></span><button class="knnew" data-a="noop">${knI('plus', 2.4)}New task</button></div>
<div class="kntool timeline"><button class="kntg2" data-a="r3"><i></i>3D roadmap</button><button class="kntg2 on" data-a="dep"><i></i>Dependencies</button><span class="knseg2"><button data-a="wks" data-w="2">2 weeks</button><button data-a="wks" data-w="4" class="on">4 weeks</button></span></div>
<div class="kntool team"><span class="knseg2"><button data-a="wk" data-w="this" class="on">This week</button><button data-a="wk" data-w="next">Next week</button></span></div></nav>
<div class="knview"></div></section>
<div class="kncur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#ff6a3d" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="kncode"><div class="kncdh"><i></i><i></i><i></i><b></b><small>TSX</small><span class="kncdp"></span></div><pre></pre></div>
<div class="knbar2"><b>Kanbo 儀表板</b><button type="button" data-kn="zoom">放大</button><button type="button" data-kn="auto" class="on">自動示範</button></div>
<p class="knhint">Board：按指令列右邊的 Enter 或 Run again 看 AI 排衝刺、卡片跳欄；卡片可拖到別欄；Done 的 Fan out／Stack 切換疊放；All／Mine／Bugs 篩選｜Timeline：3D roadmap、Dependencies、2／4 weeks｜Team：This week／Next week，軌道圖滑過暫停</p></div>`;
}

/* ---------- 控制 ---------- */
let knIO = null;
function initKns(){
  if (!knIO && 'IntersectionObserver' in window) knIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.knx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.knst'), pg = q('.knpg'), view = q('.knview'), cur = q('.kncur');
    const S = {tab: 'board', cols: null, run: null, fan: 0, flt: 'all', r3: 0, dep: 1, w2: 0, wk: 'this', auto: !thumb || true, zoom: 0, scale: 1, tok: 0, idle: 0, code: '', hover: 0, applied: 0};
    const now = () => performance.now() / 1000;
    function fit(){ const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / KN.W) : w / KN.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (KN.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / KN.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (knIO) knIO.observe(x);
    /* 程式碼視窗 */
    const pre = q('.kncode pre');
    function code(k, hl){
      const C = KN_CODE[k]; if (!C) return; const key = k + (hl || C.hl).join(); if (S.code === key) return; S.code = key; const H = hl || C.hl;
      q('.kncdh b').textContent = C.f; const pb = q('.kncdp'); pb.style.animation = 'none'; void pb.offsetWidth; pb.style.animation = '';
      pre.innerHTML = C.L.map((l, i) => `<span class="${i >= H[0] && i < H[1] ? 'on' : ''}"><em>${C.n0 + i}</em>${knHi(l)}</span>`).join('');
    }
    /* ---- 光球 ---- */
    const orbN = 360, OP = []; for (let i = 0; i < orbN; i++) { const y = 1 - (i + .5) / orbN * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; OP.push([Math.cos(a) * r, y, Math.sin(a) * r, Math.random()]); }
    let orbC = null, orbX = null, orbW = 0;
    function drawOrb(t){
      if (!orbC || !orbC.isConnected) return; const W = orbW, c = orbX, R = W * .34, cx = W / 2, cy = W / 2;
      c.clearRect(0, 0, W, W);
      const g = c.createRadialGradient(cx - R * .25, cy - R * .3, R * .05, cx, cy, R * 1.05); g.addColorStop(0, 'rgba(255,226,240,1)'); g.addColorStop(.35, 'rgba(236,170,226,.95)'); g.addColorStop(.75, 'rgba(160,140,250,.75)'); g.addColorStop(1, 'rgba(150,140,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 1.05, 0, 6.283); c.fill();
      const run = S.run, rt = run ? t - run.t0 : 99, burst = run ? Math.max(0, Math.sin(Math.min(1, rt / 1.2) * Math.PI)) * (run.reset ? 1.2 : .55) : 0;
      const yaw = t * .45, cs = Math.cos(yaw), sn = Math.sin(yaw), tl = .35, ct = Math.cos(tl), stl = Math.sin(tl);
      for (const p of OP) {
        let px = p[0] * cs + p[2] * sn, pz = -p[0] * sn + p[2] * cs, py = p[1] * ct - pz * stl; pz = p[1] * stl + pz * ct;
        const k = 1.12 + burst * (.4 + p[3] * 1.6) + Math.sin(t * 2 + p[3] * 9) * .02;
        const sx = cx + px * R * k, sy = cy + py * R * k, dep = (pz + 1) / 2;
        c.fillStyle = `rgba(${40 + dep * 30 | 0},${30 + dep * 20 | 0},${80 + dep * 50 | 0},${(.35 + dep * .6) * (1 - burst * .3)})`;
        const s = (1 + dep * 1.5) * W / 150; c.fillRect(sx - s / 2, sy - s / 2, s, s);
      }
    }
    /* ---- Board ---- */
    const freshCols = () => JSON.parse(JSON.stringify(KN_COL0));
    function cardEl(id){ return view.querySelector(`.kncd[data-id="${id}"]`); }
    function renderBoard(){
      S.cols = S.cols || freshCols();
      for (const k in S.cols) { const L = view.querySelector(`.kncol.k-${k} .knlist`); L.innerHTML = S.cols[k].map(id => knCard(id, k)).join(''); }
      counts(); applyFilter(); layDone(false); setCopilot(S.run && S.run.done ? 1 : 0);
      orbC = q('.knorb'); orbW = Math.round(150 * Math.min(2, (window.devicePixelRatio || 1)) * Math.max(.5, S.scale)); orbC.width = orbC.height = orbW; orbX = orbC.getContext('2d');
      shipAnim();
    }
    function counts(){ for (const k in S.cols) { const e = view.querySelector(`.kncol.k-${k} .kncnt`); if (e) e.textContent = S.cols[k].length; } }
    function applyFilter(){
      view.querySelectorAll('.kncd').forEach(el => { const c = KN_CARDS[el.dataset.id]; const ok = S.flt === 'all' || (S.flt === 'mine' ? c.av.includes(0) : c.tg.includes('Bug')); el.classList.toggle('dim', !ok); });
    }
    function layDone(anim){
      const col = view.querySelector('.kncol.k-done'); if (!col) return; col.classList.toggle('fan', !!S.fan); col.classList.toggle('na', !anim);
      const cs = [...col.querySelectorAll('.knlist .kncd')]; let y = 0;
      cs.forEach((el, i) => {
        if (S.fan) { el.style.transform = `translate3d(0,${y}px,0)`; el.style.opacity = 1; y += el.offsetHeight + 10; el.style.zIndex = 10 - i; }
        else { const s = i; el.style.transform = `translate3d(0,${s * 13}px,${-s * 42}px) rotateX(${s ? 7 : 0}deg)`; el.style.opacity = s > 3 ? 0 : 1 - s * .08; el.style.zIndex = 10 - i; }
      });
      const fb = col.querySelector('.knfan span'); if (fb) fb.textContent = S.fan ? 'Stack' : 'Fan out';
      const ic = col.querySelector('.knfan svg'); if (ic) ic.innerHTML = S.fan ? KN_I.chevU : KN_I.chevD;
      if (!anim) requestAnimationFrame(() => col.classList.remove('na'));
    }
    function shipAnim(){
      const n = view.querySelector('.knshn'); if (!n) return; const t0 = now(); view.querySelectorAll('.knbars i').forEach((b, i) => { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; b.style.animationDelay = (i * 60) + 'ms'; });
      const tick = () => { const u = knCl((now() - t0) / 1.1); n.textContent = Math.round(11 + 13 * knE.o3(u)); if (u < 1 && n.isConnected) requestAnimationFrame(tick); }; tick();
    }
    function setCopilot(done){
      const b = view.querySelector('.knboard'); if (!b) return;
      b.classList.toggle('ready', !!done);
      view.querySelector('.knst2 span').textContent = done ? 'Plan ready' : 'Planning sprint 15…';
      view.querySelector('.knent').innerHTML = done ? knI('check', 2.6) : knI('enter', 2.2);
      const ch = view.querySelector('.knchips'); ch.innerHTML = KN_CHIPS.map(t => `<span class="knchip${done ? ' on' : ''}">${knI('check', 3)}${t}</span>`).join('') + '<i class="knpend">•••</i>';
      view.querySelector('.knsum').innerHTML = done ? `<i>${knI('spark', 1.8)}</i>${KN_SUM}` : '';
      gauge(done ? 85 : 0);
    }
    function gauge(p){
      const v = view.querySelector('.kngau .va'); if (!v) return; const L = 245;
      v.style.strokeDasharray = `${L * p / 100} ${L}`; view.querySelector('.knpct span').textContent = Math.round(p);
      view.querySelector('.knpts').textContent = `${Math.round(53 * p / 85)} / 62 pts`;
    }
    /* FLIP 移動卡片（含 HOP 跳躍） */
    function moveCard(id, to, idx, opts = {}){
      const from = Object.keys(S.cols).find(k => S.cols[k].includes(id)); if (!from) return;
      const el = cardEl(id); if (!el) return;
      const tracked = [...view.querySelectorAll('.kncol:not(.k-done) .kncd, .kncol.k-done.fan .kncd')];
      const R0 = new Map(tracked.map(e => [e, e.getBoundingClientRect()]));
      if (opts.r0) R0.set(el, opts.r0);
      S.cols[from] = S.cols[from].filter(i => i !== id); idx = Math.max(0, Math.min(idx, S.cols[to].length)); S.cols[to].splice(idx, 0, id);
      const L = view.querySelector(`.kncol.k-${to} .knlist`), ref = L.children[idx]; L.insertBefore(el, ref || null);
      el.style.transform = ''; el.style.opacity = ''; counts(); if (to === 'done' || from === 'done') layDone(true);
      const sc = S.scale;
      R0.forEach((r, e) => {
        if (!e.isConnected) return; const r1 = e.getBoundingClientRect(), dx = (r.left - r1.left) / sc, dy = (r.top - r1.top) / sc;
        if (e === el) {
          const K = [0, .16, .45, .7, .86, 1], Y = [0, 6, -78, -10, 0, 0], SX = [1, 1.1, .92, .98, 1.12, 1], SY = [1, .86, 1.1, 1.02, .86, 1], RT = [0, -2, 5, 2, -1, 0];
          const fr = K.map((o, i) => { const m = knE.io(knCl((o - .1) / .62)); return {offset: o, transform: `translate(${dx * (1 - m)}px,${dy * (1 - m) + Y[i]}px) scale(${SX[i]},${SY[i]}) rotate(${RT[i]}deg)`}; });
          el.classList.add('hop'); const an = el.animate(fr, {duration: KN.HOP * 1000, easing: 'linear'});
          an.onfinish = () => { el.classList.remove('hop'); dust(el); };
        } else if (Math.abs(dx) + Math.abs(dy) > .5 && !e.closest('.kncol.k-done:not(.fan)')) {
          e.animate([{transform: `translate(${dx}px,${dy}px)`}, {transform: 'none'}], {duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)'});
        }
      });
      code('move'); applyFilter();
    }
    function dust(el){
      if (!el.isConnected) return; const L = el.parentNode, r = el.getBoundingClientRect(), pr = L.getBoundingClientRect(), sc = S.scale;
      const bx = (r.left - pr.left) / sc, by = (r.top - pr.top) / sc + el.offsetHeight;
      for (let i = 0; i < 12; i++) {
        const d = document.createElement('i'); d.className = 'kndust'; const side = i % 2 ? 1 : -1, x = bx + (side > 0 ? el.offsetWidth - 10 : 10) + (Math.random() - .5) * 30;
        d.style.left = x + 'px'; d.style.top = (by - 6 - Math.random() * 30) + 'px'; L.appendChild(d);
        d.animate([{transform: 'translate(0,0) scale(1)', opacity: .9}, {transform: `translate(${side * (12 + Math.random() * 26)}px,${-10 - Math.random() * 26}px) scale(.3)`, opacity: 0}], {duration: 560 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.3,1)'}).onfinish = () => d.remove();
      }
    }
    /* Copilot 執行 */
    function runCopilot(){
      if (S.tab !== 'board') return; const T = now(), b = view.querySelector('.knboard');
      const back = KN_MOVES.filter(([id, to]) => S.cols[to].includes(id));
      S.run = {t0: T, reset: back.length > 0, done: 0, step: -1};
      setCopilot(0); b.classList.add('running'); view.querySelector('.knst2 span').textContent = 'Planning sprint 15…';
      back.slice().reverse().forEach(([id], i) => { const home = Object.keys(KN_COL0).find(k => KN_COL0[k].includes(id)); setTimeout(() => moveCard(id, home, KN_COL0[home].indexOf(id)), i * 120); });
      const off = back.length ? .9 : 0; S.run.off = off;
      if (back.length) shipAnim();
    }
    function tickRun(t){
      const R = S.run; if (!R || R.done || S.tab !== 'board') return; const u = t - R.t0 - R.off; if (u < 0) return;
      const chips = view.querySelectorAll('.knchip'), pend = view.querySelector('.knpend');
      const CT = [.2, .55, .9, 1.55];
      CT.forEach((c, i) => { if (u >= c && !chips[i].classList.contains('on')) chips[i].classList.add('on'); });
      const nOn = CT.filter(c => u >= c).length; if (pend) { pend.classList.toggle('on', nOn < 4 && u > .05); if (nOn < 4 && nOn > 0) chips[nOn - 1].after(pend); }
      KN_MOVES.forEach(([id, to, ix], i) => { const at = .95 + i * .22; if (u >= at && R.step < i) { R.step = i; code('hop', [0, 6]); moveCard(id, to, ix); } });
      gauge(85 * knE.o3(knCl((u - .85) / 1.7)));
      const ts = knCl((u - 1.75) / 1.25), n = Math.round(KN_SUM.length * ts), sm = view.querySelector('.knsum');
      if (ts > 0) sm.innerHTML = `<i>${knI('spark', 1.8)}</i>${KN_SUM.slice(0, n)}${ts < 1 ? '<b class="kncar"></b>' : ''}`;
      if (u >= 3.1) { R.done = 1; view.querySelector('.knboard').classList.remove('running'); setCopilot(1); }
    }
    /* 拖曳卡片 */
    let drag = null;
    view.addEventListener('pointerdown', e => {
      if (thumb || S.tab !== 'board') return; const el = e.target.closest('.kncol:not(.k-done) .kncd, .kncol.k-done.fan .kncd'); if (!el || (S.run && !S.run.done)) return;
      drag = {el, id: el.dataset.id, x: e.clientX, y: e.clientY, on: 0, pid: e.pointerId};
    });
    window.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pid) return; const dx = (e.clientX - drag.x) / S.scale, dy = (e.clientY - drag.y) / S.scale;
      if (!drag.on && Math.hypot(dx, dy) > 6) { drag.on = 1; drag.el.classList.add('drag'); manual(); code('move'); }
      if (drag.on) { drag.el.style.transform = `translate(${dx}px,${dy}px) rotate(${knCl(dx / 40, -4, 4)}deg)`; e.preventDefault();
        const c = colAt(e.clientX); view.querySelectorAll('.kncol').forEach(k => k.classList.toggle('over', k === c)); }
    }, {passive: false});
    function colAt(cx){ return [...view.querySelectorAll('.kncol')].find(k => { const r = k.getBoundingClientRect(); return cx >= r.left && cx <= r.right; }); }
    window.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null; view.querySelectorAll('.kncol').forEach(k => k.classList.remove('over'));
      if (!d.on) return; d.el.classList.remove('drag'); const r0 = d.el.getBoundingClientRect(); d.el.style.transform = '';
      const c = colAt(e.clientX); if (!c) { moveCard(d.id, Object.keys(S.cols).find(k => S.cols[k].includes(d.id)), 0, {r0}); return; }
      const to = c.dataset.col, list = [...c.querySelectorAll('.knlist .kncd')].filter(k => k !== d.el);
      let idx = list.findIndex(k => { const r = k.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }); if (idx < 0) idx = list.length;
      if (to === 'done' && !S.fan) idx = 0;
      const from = Object.keys(S.cols).find(k => S.cols[k].includes(d.id));
      if (from === to) { const cur2 = S.cols[to].indexOf(d.id); if (idx > cur2) idx = idx; }
      moveCard(d.id, to, idx, {r0});
    });
    /* ---- 分頁 ---- */
    function renderTab(enter){
      x.dataset.tab = S.tab; qa('.kntabs > button').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab));
      const on = q(`.kntabs > button[data-t="${S.tab}"]`), ul = q('.knul'); ul.style.transform = `translateX(${on.offsetLeft}px)`; ul.style.width = on.offsetWidth + 'px';
      const html = S.tab === 'board' ? knBoard() : S.tab === 'timeline' ? knTimeline(S) : S.tab === 'team' ? knTeam(S) : knInbox();
      view.innerHTML = html; const v = view.firstElementChild;
      if (S.tab === 'board') { renderBoard(); code(S.fan ? 'pile' : 'hop'); }
      if (S.tab === 'timeline') { code('pose'); if (enter) intro(); }
      if (S.tab === 'team') { code('team'); teamAnim(); }
      if (enter) { v.classList.add('pre'); void v.offsetWidth; v.classList.remove('pre'); }
    }
    function tab(t){ if (S.tab === t) return; S.tab = t; renderTab(true); }
    function intro(){
      const c = view.querySelector('.kntlc'); if (!c) return;
      const P = (o, y, rx, rz, s) => ({opacity: o, transform: `translateY(${y}px) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`});
      const end = S.r3 ? P(1, -46, 40, -8, .87) : P(1, 0, 0, 0, 1);
      c.animate([{...P(0, 120, 50, -14, .76), offset: 0}, {...P(1, -46, 40, -8, .87), offset: .42}, {...P(1, -46, 40, -8, .87), offset: .62}, {...end, offset: 1}], {duration: 1500, easing: 'cubic-bezier(.3,.7,.2,1)'});
      view.querySelectorAll('.knbar').forEach((b, i) => b.animate([{transform: 'scaleX(0)', opacity: 0}, {transform: 'scaleX(1)', opacity: 1}], {duration: 520, delay: 260 + i * 55, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'}));
    }
    function teamAnim(){
      const t0 = now(), v = view.querySelector('.kntm'); if (!v) return;
      const nums = [...v.querySelectorAll('.knwv b > span, .knbk span, .knk2 b span, .kncore b span')].map(e => [e, +e.textContent]);
      const tick = () => { const u = knE.o3(knCl((now() - t0) / 1.4)); nums.forEach(([e, n]) => e.textContent = Math.round(n * u)); if (u < 1 && e0()) requestAnimationFrame(tick); };
      const e0 = () => v.isConnected; tick();
      buildOrbit(t0);
    }
    function buildOrbit(t0){
      const W = KN_WK[S.wk], sat = view.querySelector('.knsat'); if (!sat) return;
      sat.innerHTML = W.rows.map(([p, , seg, cap]) => { const tot = seg.reduce((a, b) => a + b, 0), ld = tot / cap, c = ld >= 1 ? 'r' : ld > .85 ? 'b' : 'g'; return `<span class="knsat1 ${c}" style="--z:${(.8 + tot / 60).toFixed(2)}">${knAv(p)}<small>${tot}h</small></span>`; }).join('');
      S.orb = {t0, items: [...sat.children].map((el, i) => { const r = W.rows[i], tot = r[2].reduce((a, b) => a + b, 0), ld = tot / r[3]; return {el, ring: ld >= 1 ? .55 : ld > .85 ? .8 : 1, a: i / W.rows.length * 6.283 + .4}; }), ang: 0, last: now()};
    }
    function tickOrbit(t){
      const O = S.orb; if (!O || S.tab !== 'team' || !O.items[0] || !O.items[0].el.isConnected) return;
      const dt = t - O.last; O.last = t; if (!S.hover) O.ang += dt * .22;
      const u = knE.o5(knCl((t - O.t0) / 1.3));
      O.items.forEach(it => { const a = it.a + O.ang, rx = 132 * it.ring * u, ry = 46 * it.ring * u, X = Math.cos(a) * rx, Y = Math.sin(a) * ry, z = Math.sin(a);
        it.el.style.transform = `translate(${X.toFixed(1)}px,${(Y - 8).toFixed(1)}px) scale(${(.86 + z * .1) * (.4 + .6 * u)})`; it.el.style.zIndex = z > 0 ? 3 : 1; it.el.style.opacity = u; });
    }
    /* ---- 點擊 ---- */
    x.addEventListener('click', e => {
      const b = e.target.closest('[data-a],[data-kn]'); if (!b || thumb) return;
      if (b.dataset.kn === 'zoom') { S.zoom = !S.zoom; b.classList.toggle('on', S.zoom); b.textContent = S.zoom ? '縮回' : '放大'; fit(); return; }
      if (b.dataset.kn === 'auto') { S.auto = !S.auto; b.classList.toggle('on', S.auto); if (S.auto) { S.tok++; demo(); } else { S.tok++; cur.classList.remove('on'); } return; }
      if (!e.isTrusted && !b.dataset.auto) {} if (e.isTrusted) manual();
      act(b.dataset.a, b);
    });
    function act(a, b){
      if (a === 'tab') tab(b.dataset.t);
      else if (a === 'run') runCopilot();
      else if (a === 'fan') { S.fan = S.fan ? 0 : 1; layDone(true); code('pile'); }
      else if (a === 'flt') { S.flt = b.dataset.f; qa('[data-a="flt"]').forEach(k => k.classList.toggle('on', k === b)); applyFilter(); }
      else if (a === 'apply') { b.textContent = 'Plan applied ✓'; b.classList.add('ok'); setTimeout(() => { if (b.isConnected) { b.textContent = 'Apply plan'; b.classList.remove('ok'); } }, 1800); }
      else if (a === 'r3') { S.r3 = !S.r3; b.classList.toggle('on', S.r3); const c = view.querySelector('.kntlc'); if (c) c.classList.toggle('r3', S.r3); code('pose'); }
      else if (a === 'dep') { S.dep = !S.dep; b.classList.toggle('on', S.dep); const d = view.querySelector('.kndeps'); if (d) d.classList.toggle('off', !S.dep); }
      else if (a === 'wks') { S.w2 = b.dataset.w === '2'; qa('[data-a="wks"]').forEach(k => k.classList.toggle('on', k === b)); renderTab(false); view.querySelectorAll('.knbar').forEach((bb, i) => bb.animate([{transform: 'scaleX(.4)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 420, delay: i * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'})); }
      else if (a === 'wk') { S.wk = b.dataset.w; qa('[data-a="wk"]').forEach(k => k.classList.toggle('on', k === b)); renderTab(false); }
    }
    view.addEventListener('pointerover', e => { if (e.target.closest('.knob')) S.hover = 1; });
    view.addEventListener('pointerout', e => { if (e.target.closest('.knob') && !e.relatedTarget?.closest?.('.knob')) S.hover = 0; });
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on'); S.autoWas = 1; } }
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    async function tapAt(sel, tk){
      const el = q(sel); if (!el || tk !== S.tok) return false; const r = el.getBoundingClientRect(), p = pg.getBoundingClientRect();
      const tx = (r.left + r.width / 2 - p.left) / S.scale, ty = (r.top + r.height / 2 - p.top) / S.scale;
      cur.classList.add('on'); cur.style.transform = `translate(${tx}px,${ty}px)`; if (!(await sleep(720, tk))) return false;
      cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap');
      const a = el.dataset.a; if (a) act(a, el); return sleep(260, tk);
    }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return;
      const step = async (sel, wait) => (await tapAt(sel, tk)) && sleep(wait, tk);
      while (tk === S.tok) {
        if (S.tab !== 'board') { if (!(await step('.kntabs [data-t="board"]', 900))) return; }
        if (!(await step('.knent', 4200))) return;
        if (!(await step('.knfan', 1700))) return;
        if (!(await step('.knfan', 1300))) return;
        if (!(await step('.kntabs [data-t="timeline"]', 2400))) return;
        if (!(await step('[data-a="r3"]', 1500))) return;
        if (!(await step('[data-a="r3"]', 1200))) return;
        if (!(await step('.kntabs [data-t="team"]', 2600))) return;
        if (!(await step('[data-a="wk"][data-w="next"]', 2600))) return;
        if (!(await step('[data-a="wk"][data-w="this"]', 1800))) return;
        if (!(await step('.kntabs [data-t="board"]', 1000))) return;
        if (!(await step('.knrun', 4200))) return;
      }
    }
    /* ---- 主迴圈 ---- */
    function frame(){
      requestAnimationFrame(frame); if (!x.isConnected || x._vis === false || document.hidden) return;
      const t = now(); tickRun(t); tickOrbit(t); drawOrb(t);
      if (!thumb && S.autoWas && !S.auto === false && t - S.idle > 16 && S.tok && S.autoWas) { S.autoWas = 0; demo(); }
    }
    renderTab(false); code('hop');
    requestAnimationFrame(frame);
    if (thumb) { setTimeout(() => runCopilot(), 600); setInterval(() => { if (x._vis !== false && S.tab === 'board') runCopilot(); }, 7000); }
    else setTimeout(() => demo(), 700);
  });
}
