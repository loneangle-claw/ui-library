/* DB-04～07 招募管理系統：四個頁面共用同一份資料的小型應用（流程看板、面談評議、面談排程、錄取通知）。
   版面固定 1120×700，整層依容器寬度縮放（--s）；卡片牆上只自動播放、點了進示範頁；示範頁與「放大操作」可以實際操作。
   資料都在 x._S.d（可序列化），每個動作先存快照再改，所以提示列的「復原」一律是還原快照（hkDo）。
   跨頁連動都走 hkMove()：進到「錄取」會佔一個職缺並開一份錄取草稿，進到「複試」會開一輪待排的面談。
   排程引擎：hkBad 判斷單場衝突、hkFix 找改動最小的解（換人算 2、每移 15 分鐘算 1）、hkPlan 幫還沒排的場次找位置。
   對外：hkHTML(page, name)、initHks()。外觀在 style.css 的 .hkx。 */
const HK_W = 1120, HK_T0 = 540, HK_T1 = 1050, HK_LEN = 45, HK_X0 = 214, HK_Y0 = 30, HK_RH = 50, HK_TODAY = '12/3';
const HK_ST = ['投遞', '初篩', '面試', '複試', '錄取', '到職'];
const HK_LIMIT = [10, 7, 7, 7, 10, 999];
const HK_FLOW = [[55, 3], [67, 4], [77, 4], [79, 6], [86, 5]];
const HK_SRC = ['主動開發', '官網投遞', '內部推薦', '人力仲介'];
const HK_PG = {pipe: ['招募流程', '流程', '找人、職缺或城市'], deb: ['面談評議', '評議', '找應徵者'], int: ['面談排程', '排程', '找應徵者或面試官'], off: ['錄取通知', '錄取', '找錄取通知或職缺']};
const HK_ROLES = [
  {n: '資深後端工程師', tm: '平台', s: ['後端工程師', '金流系統', '平台工程'], t: ['系統設計', '程式品質'], band: [110, 140]},
  {n: '產品設計師', tm: '設計', s: ['資深產品設計師', '介面設計師'], t: ['設計功力', '產品感'], band: [85, 110]},
  {n: '業務專員', tm: '業務', s: ['業務開發主管', '企業客戶業務'], t: ['需求探詢', '談判'], band: [75, 95]},
  {n: '資料分析師', tm: '資料', s: ['資料科學家', '商業分析師'], t: ['分析', '資料敘事'], band: [70, 90]},
  {n: '行動端工程師', tm: '產品', s: ['前端轉行動端', 'iOS 工程師'], t: ['行動端功力', '架構'], band: [80, 100]},
  {n: '客戶成功主管', tm: '客戶', s: ['客戶成功經理', '客服主管'], t: ['客戶經營', '帶人'], band: [90, 115]},
  {n: '資安工程師', tm: '平台', s: ['應用程式安全', '資安分析師'], t: ['程式品質', '威脅分析'], band: [100, 130]},
  {n: '人資夥伴', tm: '人資', s: ['招募夥伴', '人資專員'], t: ['判斷力', '教練'], band: [65, 85]}
];
/* 0–7 是排程頁的八位面試官；8、9 只出現在評分表與核准；10 是登入的使用者 */
const HK_STAFF = [
  {n: '簡郁庭', t: '客戶成功總監'}, {n: '羅以柔', t: '人資主管'}, {n: '戴仲凱', t: '業務主管'}, {n: '紀沛珊', t: '產品經理'},
  {n: '白念慈', t: '招募主管'}, {n: '賴彥廷', t: '資深業務'}, {n: '莊明哲', t: '財務長'}, {n: '鄧如芸', t: '設計總監'},
  {n: '童柏宇', t: '後端主管'}, {n: '尤思妤', t: '工程經理'}, {n: '紹恩', t: '你'}
];
const HK_APPR = [[9, '用人主管'], [6, '財務'], [1, '人資']];
const HK_OST = {draft: '草稿', approved: '已核准', sent: '已寄出', accepted: '已接受', declined: '已婉拒'};
const HK_LV = ['', '強烈不推薦', '不推薦', '推薦', '強烈推薦'];
const HK_CITY = ['台北', '新北', '桃園', '新竹', '台中', '台南', '高雄'];
const HK_SUR = '陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴周徐蘇葉莊呂江何蕭羅高潘簡朱鍾彭游詹胡施沈余盧梁趙顏柯翁魏孫戴范方宋鄧杜';
const HK_GIV = ['宥廷', '品叡', '柏翰', '承恩', '宇翔', '冠宇', '彥廷', '子軒', '睿恩', '亮均', '昱辰', '家豪', '詠晴', '芷晴', '品妤', '思妤', '語彤', '羽彤', '宜蓁', '欣妤', '郁婷', '佩珊', '雅筑', '怡君', '筱涵', '孟潔', '可馨', '心瑜', '以柔', '沛恩', '禹安', '晨曦', '奕辰', '柏諺', '允辰', '峻豪', '書瑋', '靖雯', '念慈', '若彤'];
const hkEsc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const hkTm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const hkWait = ms => new Promise(r => setTimeout(r, ms));
const hkOv = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;
const hkC = (d, id) => d.C.find(c => c.id === +id);
const hkShort = n => n.length > 2 ? n.slice(-2) : n;

/* 單色線條頭像：由編號決定髮型、眼鏡、鬍子 */
function hkFace(seed, cls){
  const k = Math.abs(seed * 7 + 3), h = k % 6, gl = (k >> 1) % 4 === 0, bd = (k >> 2) % 5 === 0 && h !== 2 && h !== 3;
  const B = ['', '', '<path d="M8.6 33c-2.600-13 2.400-26 11.400-26s14 13 11.400 26z"/>', '<circle cx="20" cy="6.200" r="4.200"/>', '<circle cx="12" cy="13" r="4.200"/><circle cx="17" cy="9.500" r="4.200"/><circle cx="23" cy="9.500" r="4.200"/><circle cx="28" cy="13" r="4.200"/><circle cx="10.600" cy="18" r="3.400"/><circle cx="29.400" cy="18" r="3.400"/>', ''][h];
  const F = ['<path d="M11.400 18.500c0-7 4-10.500 8.600-10.500s8.600 3.500 8.600 10.500c-2.600-3.600-5.200-5-8.600-5s-6 1.400-8.600 5z"/>', '<path d="M11.200 20c-1-8 3.600-12.500 8.800-12.500 5.600 0 10 4.300 8.800 11.500-1.800-3.600-4.200-5.200-7.200-5.600-3 2.600-6.800 3.400-10.400 6.600z"/>', '<path d="M11.400 18c1-6 4.400-9 8.600-9s7.600 3 8.600 9c-3-2-5.600-3-8.600-3s-5.600 1-8.600 3z"/>', '<path d="M11.400 18.500c0-7 4-10.500 8.600-10.500s8.600 3.500 8.600 10.500c-2.600-3.600-5.200-5-8.600-5s-6 1.400-8.600 5z"/>', '', '<path class="ln" d="M12.400 15.500c2-4.500 5-6 7.600-6s5.600 1.500 7.600 6"/>'][h];
  return `<svg class="hkf${cls ? ' ' + cls : ''}" viewBox="0 0 40 40" aria-hidden="true"><circle class="bg" cx="20" cy="20" r="20"/><g class="ink">${B}</g><ellipse class="sk" cx="20" cy="21.500" rx="8.600" ry="10"/><g class="ink">${F}${bd ? '<path d="M11.600 24c1 7 4.400 9.600 8.400 9.600s7.400-2.600 8.400-9.600c-2.400 2.400-5 3.200-8.400 3.200s-6-.8-8.400-3.200z"/>' : ''}<circle cx="16.600" cy="21.400" r="1.150"/><circle cx="23.400" cy="21.400" r="1.150"/></g>${gl ? '<g class="ln"><circle cx="16.600" cy="21.400" r="3"/><circle cx="23.400" cy="21.400" r="3"/><path d="M19.600 21.400h.8"/></g>' : ''}<path class="${bd ? 'lw' : 'ln'}" d="M17.400 27q2.600 1.800 5.200 0"/></svg>`;
}
const hkIco = {
  pipe: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 4v4h6V4M9 12h6M9 16h4"/>',
  deb: '<rect x="5" y="5" width="14" height="15" rx="2"/><path d="M9 5V3.500h6V5M8.500 12l2.500 2.500 4.500-5"/>',
  int: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3.500v3M15.500 3.500v3"/><circle cx="15" cy="15" r="2.300"/>',
  off: '<path d="M7 3.500h7l4 4V20a.500.500 0 0 1-.500.500h-10.500a.500.500 0 0 1-.500-.500V4a.500.500 0 0 1 .500-.500zM14 3.500v4h4M9.500 15.500l1.800 1.800 3.400-4"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  box: '<path d="M4 7h16v3H4zM5.500 10v9h13v-9M10 14h4"/>',
  undo: '<path d="M9 14 4.500 9.500 9 5M5 9.500h9a5.500 5.500 0 0 1 0 11h-3"/>',
  wand: '<path d="M5 19 15 9M14 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM18.500 13l.6 1.300 1.400.7-1.400.6-.6 1.400-.7-1.400-1.300-.6 1.300-.7z"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3.500v3M15.500 3.500v3M9 15l2 2 4-4"/>',
  send: '<path d="M20 4 3.500 10.500l6.500 3 3 6.500zM10 13.500 20 4"/>',
  up: '<path d="M7 11v9H4v-9zM7 11l4-7c1.800 0 2.600 1.200 2.300 2.800L12.700 10H18a2 2 0 0 1 2 2.400l-1.200 6A2 2 0 0 1 16.800 20H7"/>',
  down: '<path d="M7 13V4H4v9zM7 13l4 7c1.800 0 2.600-1.200 2.300-2.800L12.700 14H18a2 2 0 0 0 2-2.400l-1.200-6A2 2 0 0 0 16.800 4H7"/>',
  pen: '<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',
  clip: '<path d="M9 3v13a3 3 0 0 0 6 0V5a2 2 0 0 0-4 0v10"/>'
};
const hkI = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${hkIco[k]}</svg>`;

/* ───────── 資料 ───────── */
function hkBusy(date){
  if (date === '12/4（五）') return [[[720, 780, '團隊午餐']], [[570, 630, '新人報到']], [[600, 660, '另一場面試'], [750, 930, '季度業績檢討'], [930, 1020, '拜訪客戶']], [[660, 720, '產品藍圖檢討']], [[540, 570, '忙碌'], [900, 930, '']], [[540, 630, '客戶開發電話']], [[780, 900, '董事會準備']], [[780, 840, '另一場面試']]];
  let s = 0; for (const ch of date) s = (s * 31 + ch.charCodeAt(0)) % 9973;
  const r = () => (s = (s * 137 + 187) % 9973) / 9973, L = ['週會', '另一場面試', '客戶會議', '忙碌', '專案檢討', '一對一'];
  return HK_STAFF.slice(0, 8).map(() => { const a = 540 + Math.floor(r() * 12) * 30, n = [[a, a + 60 + Math.floor(r() * 2) * 30, L[Math.floor(r() * 6)]]]; if (r() > .5) { const b = Math.min(960, a + 150 + Math.floor(r() * 4) * 30); n.push([b, b + 60, L[Math.floor(r() * 6)]]); } return n; });
}
function hkMkLoop(c, o){
  const sales = [2, 5, 7].includes(c.r);
  const ses = (sales ? [['客戶經營', [0, 5]], ['價值觀', [1, 4]], ['業務協作', [2, 5]], ['產品協作', [3, 7]]] : [['專業深談', [3, 7]], ['價值觀', [1, 4]], ['跨部門協作', [0, 2, 5]], ['實作討論', [7, 3, 6]]]).map(([tp, pool]) => ({tp, pool, w: pool[0], t: null}));
  return Object.assign({date: '12/8（二）', free: [540, 1050], ses, booked: false, done: false}, o);
}
function hkBad(L, i, later){
  const s = L.ses[i]; if (s.t == null) return null;
  const e = s.t + HK_LEN, b = (hkBusy(L.date)[s.w] || []).find(k => hkOv(s.t, e, k[0], k[1]));
  if (b) return `${HK_STAFF[s.w].n}那時在「${b[2] || '忙碌'}」`;
  const j = L.ses.findIndex((o, n) => n !== i && o.t != null && hkOv(s.t, e, o.t, o.t + HK_LEN) && (!later || n < i));
  if (j >= 0) return `和 ${hkTm(L.ses[j].t)} 那場撞時間`;
  if (s.t < L.free[0] || e > L.free[1]) return '超出應徵者有空的時段';
  return null;
}
function hkConf(L){ const o = {}; L.ses.forEach((_, i) => { const m = hkBad(L, i, true); if (m) o[i] = m; }); return o; }
function hkSlot(L, i, base){
  const iv = L.ses[i], keep = {w: iv.w, t: iv.t}, inLoop = new Set(L.ses.filter((o, n) => n !== i && o.t != null).map(o => o.w)); let best = null;
  for (const who of iv.pool) for (let st = Math.max(HK_T0, L.free[0]); st + HK_LEN <= Math.min(HK_T1, L.free[1]); st += 15) {
    iv.w = who; iv.t = st; const ok = !hkBad(L, i, false); iv.w = keep.w; iv.t = keep.t;
    if (!ok) continue;
    const cost = (who !== keep.w ? 2 : 0) + (inLoop.has(who) ? 6 : 0) + Math.abs(st - (keep.t == null ? base : keep.t)) / 15;
    if (!best || cost < best.cost) best = {who, st, cost};
  }
  if (best) { iv.w = best.who; iv.t = best.st; }
  return !!best;
}
function hkFix(L){
  for (let g = 0; g < 8; g++) { const bad = Object.keys(hkConf(L))[0]; if (bad == null) return true; if (!hkSlot(L, +bad, 0)) return false; }
  return !Object.keys(hkConf(L)).length;
}
function hkPlan(L){ let at = 600; L.ses.forEach((s, i) => { if (s.t == null) { s.w = s.pool[0]; hkSlot(L, i, at); } at = (s.t == null ? at : s.t) + 60; }); return hkFix(L); }
function hkLoopSt(L){ return L.done ? 'done' : L.ses.some(s => s.t == null) ? 'plan' : Object.keys(hkConf(L)).length ? 'conf' : L.booked ? 'booked' : 'ready'; }
function hkMkOffer(d, c){
  const b = HK_ROLES[c.r].band;
  d.offers[c.id] = {st: 'draft', sal: Math.round((b[0] + b[1]) / 2), ask: b[1] - 2 + (c.id % 5), start: '1/11（一）', last: HK_TODAY, ap: [null, null, null], when: ''};
  if (!d.seats.some(s => s.c === c.id)) { const s = d.seats.find(s => !s.c && !s.h && s.r === c.r); if (s) s.c = c.id; }
}
/* 換關卡：所有跨頁連動都在這裡 */
function hkMove(d, c, to){
  const from = c.st; if (from === to) return;
  d.C.splice(d.C.indexOf(c), 1); d.C.unshift(c); c.st = to; c.d = 0;
  if (to >= 4 && !d.offers[c.id]) hkMkOffer(d, c);
  if (to === 5) { const o = d.offers[c.id]; o.st = 'accepted'; o.last = HK_TODAY; o.when = o.when || HK_TODAY + '（四）'; o.ap = o.ap.map(a => a || HK_TODAY); }
  if (to === 4 && from === 5) { d.offers[c.id].st = 'sent'; }
  if (to < 4) { delete d.offers[c.id]; d.seats.forEach(s => { if (s.c === c.id) delete s.c; }); }
  if (to === 3 && !d.loops[c.id]) d.loops[c.id] = hkMkLoop(c);
  if (to >= 2 && !d.cards[c.id]) { d.cards[c.id] = []; d.notes[c.id] = d.notes[c.id] || []; }
}
function hkGone(d, c){ d.C.splice(d.C.indexOf(c), 1); d.arch++; delete d.offers[c.id]; d.seats.forEach(s => { if (s.c === c.id) delete s.c; }); }
function hkData(){
  let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const C = [], used = new Set(); let id = 1;
  const add = (n, r, st, dd, o) => { const R = HK_ROLES[r], c = Object.assign({id: id++, n, r, st, d: dd, city: pick(HK_CITY), src: Math.floor(rnd() * 3), sum: pick(R.s), tg: R.t.slice(), ap: '11/' + (3 + Math.floor(rnd() * 24))}, o || {}); used.add(n); C.push(c); return c; };
  add('夏語彤', 6, 0, 0, {src: 0, sum: '應用程式安全', city: '台南'}); add('潘柏諺', 4, 0, 15, {sum: 'iOS 工程師'}); add('涂孟澤', 0, 0, 12, {sum: '後端工程師'});
  add('鍾昱廷', 7, 1, 0, {src: 1, sum: '招募夥伴', city: '高雄'}); add('范姿妤', 4, 1, 11, {sum: '前端轉行動端'});
  add('鍾昀蓁', 6, 2, 0, {src: 1, sum: '應用程式安全', city: '新竹'});
  const ilsa = add('宋以安', 1, 3, 1, {src: 2, sum: '資深產品設計師', city: '台中'}), maren = add('藍可馨', 4, 3, 2, {src: 0, sum: '前端轉行動端', city: '新竹'});
  const mateo = add('魏承翰', 0, 3, 3, {src: 0, sum: '後端工程師，9 年，金流，台北', city: '台北', ap: '11/7'}), amara = add('柯苡晴', 5, 3, 2, {sum: '客戶成功經理'});
  const lenaM = add('邵子晴', 0, 3, 4), kai = add('康凱崴', 1, 3, 1), orenK = add('祁彥碩', 2, 3, 1), lenaL = add('游芷涵', 3, 3, 14, {sum: '資料科學家'}), greta = add('巫佩珊', 5, 3, 5);
  const odette = add('溫品妍', 0, 4, 0, {src: 1, sum: '後端工程師', city: '台北'}), jun = add('程子揚', 4, 4, 2, {src: 3, sum: 'iOS 工程師'}), talia = add('方婉瑜', 2, 4, 3), nils = add('石宇辰', 3, 4, 1);
  const quinn = add('駱冠廷', 2, 5, 31, {src: 0, sum: '業務開發主管', city: '台北'});
  const quota = [21, 18, 16, 13, 10, 12, 8, 7], roles = [], stages = [];
  quota.forEach((n, r) => { for (let i = 0; i < n; i++) roles.push(r); });
  [63, 24, 18].forEach((n, s) => { for (let i = 0; i < n; i++) stages.push(s); });
  for (let i = roles.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [roles[i], roles[j]] = [roles[j], roles[i]]; }
  const late = [5, 2, 0];
  stages.forEach((st, i) => { let n; do { n = pick([...HK_SUR]) + pick(HK_GIV); } while (used.has(n)); add(n, roles[i], st, late[st]-- > 0 ? HK_LIMIT[st] + 1 + Math.floor(rnd() * 5) : Math.floor(rnd() * HK_LIMIT[st] * .8)); });
  const seats = [{tm: '平台', r: 0, lb: '後端', c: odette.id}, {tm: '平台', r: 0, lb: '後端'}, {tm: '平台', r: 6, lb: '資安'}, {tm: '平台', h: '沛恩', f: 91},
    {tm: '產品', r: 4, lb: '行動端', c: jun.id}, {tm: '業務', r: 2, lb: '業務', c: quinn.id}, {tm: '業務', r: 2, lb: '業務', c: talia.id}, {tm: '業務', r: 2, lb: '業務'}, {tm: '人資', r: 7, lb: '人資夥伴'},
    {tm: '設計', r: 1, lb: '設計'}, {tm: '設計', h: '德芙', f: 92}, {tm: '資料', r: 3, lb: '分析', c: nils.id}, {tm: '客戶', r: 5, lb: '客成主管'}, {tm: '客戶', h: '立爾', f: 93}, {tm: '客戶', h: '涵娜', f: 94}, {tm: '財務', h: '克蕾', f: 95}];
  const offers = {};
  offers[jun.id] = {st: 'sent', sal: 96, ask: 98, start: '1/4（一）', last: '12/3', ap: ['11/29', '11/30', '11/30'], when: ''};
  offers[talia.id] = {st: 'sent', sal: 88, ask: 90, start: '1/4（一）', last: '12/1', ap: ['11/27', '11/28', '11/30'], when: ''};
  offers[odette.id] = {st: 'approved', sal: 132, ask: 135, start: '1/18（一）', last: '12/2', ap: ['11/30', '12/1', '12/2'], when: ''};
  offers[nils.id] = {st: 'draft', sal: 84, ask: 92, start: '1/11（一）', last: '12/2', ap: ['12/2', null, null], when: ''};
  offers[quinn.id] = {st: 'accepted', sal: 90, ask: 90, start: '11/2（一）', last: '11/2', ap: ['10/20', '10/21', '10/21'], when: '10/26（一）'};
  const cards = {}, notes = {}, full = new Set([ilsa.id, lenaM.id, lenaL.id, greta.id, odette.id, jun.id, talia.id, nils.id]);
  C.filter(c => c.st >= 2 && c.st <= 4).forEach(c => {
    const panel = [2, 5].includes(c.r) ? [0, 2, 5, 1] : [8, 9, 3, 1], tp = [HK_ROLES[c.r].t[0], HK_ROLES[c.r].t[1], '跨部門協作', '價值觀'];
    const mk = (by, k) => { const r = [0, 0, 0, 0, 0]; r[k] = 3 + (rnd() > .55 ? 1 : 0); r[(k + 2) % 5] = rnd() > .3 ? 3 : 2; const o = rnd() > (c.id === lenaM.id || c.id === nils.id ? .45 : .12) ? (rnd() > .6 ? 4 : 3) : 2; return {by, tp: tp[k], dt: '12/' + (1 + (c.id % 2)), s: true, r, o}; };
    cards[c.id] = full.has(c.id) ? panel.map(mk) : [mk(c.r % 2 ? 4 : 9, 0)];
    notes[c.id] = [[4, c.ap, `${HK_SRC[c.src]}進來的，${c.sum}。${c.city}，可配合到辦公室。`]];
  });
  cards[mateo.id] = [{by: 8, tp: '系統設計', dt: '12/2', s: true, r: [4, 3, 0, 0, 0], o: 4}, {by: 9, tp: '程式審查實作', dt: '12/2', s: true, r: [0, 3, 0, 3, 0], o: 3}, {by: 3, tp: '產品協作', dt: '12/2', s: true, r: [0, 0, 0, 4, 3], o: 3}, {by: 1, tp: '價值觀', dt: '12/2', s: true, r: [0, 0, 0, 2, 2], o: 2}, {by: 10, tp: '收尾面談', dt: '12/2', s: false, r: [4, 0, 4, 0, 3], o: 4}];
  notes[mateo.id] = [[4, '11/11', '在一場談帳務系統的研討會上認識的。可以到台北上班，離職預告期六週。'], [8, '12/2', '不用提示就在白板上把帳務服務設計出來，失效情境講得很清楚。'], [1, '12/2', '回答偏長，有時間壓力時不太容易跟上。'], [8, '12/2', '對值班負擔問得很仔細，想帶新人。']];
  const loops = {};
  loops[amara.id] = {date: '12/4（五）', free: [540, 1050], booked: false, done: false, ses: [{tp: '客戶經營', pool: [0], w: 0, t: 600}, {tp: '價值觀', pool: [1, 4], w: 1, t: 660}, {tp: '業務協作', pool: [2, 5], w: 2, t: 810}, {tp: '產品協作', pool: [3, 7], w: 3, t: 870}]};
  loops[maren.id] = hkMkLoop(maren, {date: '12/7（一）', booked: true}); hkPlan(loops[maren.id]);
  [[ilsa, '12/1（二）'], [mateo, '12/2（三）'], [lenaM, '12/1（二）'], [lenaL, '11/19（四）'], [greta, '12/2（三）']].forEach(([c, dt]) => { loops[c.id] = hkMkLoop(c, {date: dt, done: true}); hkPlan(loops[c.id]); });
  loops[kai.id] = hkMkLoop(kai); loops[orenK.id] = hkMkLoop(orenK, {date: '12/9（三）'});
  return {C, arch: 116, seats, offers, cards, notes, loops, nid: id, key: {mateo: mateo.id, amara: amara.id, jun: jun.id}};
}

/* ───────── 畫面 ───────── */
function hkHTML(page, name){
  return `<div class="hkx" data-page="${page}" role="group" aria-label="${name}示範">
    <div class="hkbar"><b>招募管理系統</b><span class="hkmode"></span><button type="button" data-bar="demo">▶ 播放示範</button><button type="button" data-bar="reset">↺ 重設資料</button><button type="button" data-bar="full" class="pri">⤢ 放大操作</button></div>
    <div class="hkv"><div class="hks"><div class="hka"></div></div></div>
  </div>`;
}
function hkCard(c, cls){
  return `<article class="hkcd${cls || ''}" data-drag="${c.id}"><span class="clip">${hkI('clip')}</span>${hkFace(c.id)}<em class="src s${c.src}">${HK_SRC[c.src]}</em>
    <b>${hkEsc(c.n)}</b><strong>${HK_ROLES[c.r].n}</strong><small>${hkEsc(c.sum.split('，')[0])}</small>
    <span class="exp"><i>經歷</i><u></u><u></u></span><span class="tg">${c.tg.map(t => `<i>${t}</i>`).join('')}</span>
    <span class="ft"><i>${c.st === 5 ? `${c.d} 天前到職` : `在${HK_ST[c.st]} ${c.d} 天`}</i><i>${c.city}</i></span></article>`;
}
function hkPipe(S){
  const d = S.d, q = S.q.trim(), hit = c => (S.tab < 0 || c.r === S.tab) && (!q || (c.n + HK_ROLES[c.r].n + c.city + c.sum).includes(q));
  const inproc = d.C.filter(c => c.st < 5), out = Object.values(d.offers).filter(o => ['draft', 'approved', 'sent'].includes(o.st)).length;
  const tabs = [[-1, '所有職缺', d.C.length]].concat(HK_ROLES.map((r, i) => [i, r.n, d.C.filter(c => c.r === i).length])).map(([i, n, k]) => `<button type="button" class="${S.tab === i ? 'on' : ''}" data-act="tab" data-v="${i}">${n}<i>${k}</i></button>`).join('');
  const filled = d.seats.filter(s => s.h || (s.c && (hkC(d, s.c) || {}).st === 5)).length;
  const cols = HK_ST.map((nm, st) => {
    const L = d.C.filter(c => c.st === st && hit(c)), w = L.filter(c => c.d > HK_LIMIT[st]).length, top = L[0], sh = Math.min(7, Math.ceil(L.length / 9));
    return `<section class="hkcol" data-drop="${st}"><small>${nm}</small><div class="hkct"><b>${L.length}</b>${st === 5 ? `<span>共 ${d.seats.length} 個職缺</span>` : w ? `<em>${w} 人久候</em>` : ''}</div>
      <div class="hkstk" style="--n:${sh}">${Array.from({length: sh}, (_, i) => `<i class="sh" style="--i:${sh - i}"></i>`).join('')}${Array.from({length: Math.min(7, w)}, (_, i) => `<i class="rt" style="--i:${i}"></i>`).join('')}${top ? hkCard(top) : '<p class="none">這一關沒有人</p>'}</div>
      <p class="hkfl">${st === 5 ? `還有 ${d.seats.length - filled} 個空缺` : `<b>${HK_FLOW[st][0]}%</b> 進到下一關，中位數 ${HK_FLOW[st][1]} 天`}</p></section>`;
  }).join('');
  const late = inproc.filter(c => c.d > HK_LIMIT[c.st] && hit(c)).sort((a, b) => (b.d - HK_LIMIT[b.st]) - (a.d - HK_LIMIT[a.st]));
  return `<div class="hktabs">${tabs}</div><div class="hkcols">${cols}</div>
    <div class="hkbot"><div class="hkwt"><h4>等太久了<small>超過各關的期限</small></h4><div class="hkwl">${late.slice(0, 4).map(c => `<article class="hkwc" data-drag="${c.id}">${hkFace(c.id)}<b>${hkEsc(c.n)}</b><strong>${HK_ROLES[c.r].n}</strong><small>${hkEsc(c.sum.split('，')[0])}</small><em>在${HK_ST[c.st]} ${c.d} 天</em></article>`).join('') || '<p class="none">沒有人超過期限</p>'}${late.length > 4 ? `<span class="more">還有 ${late.length - 4} 人</span>` : ''}</div></div>
      <div class="hkmd"><small>從投遞到錄取（中位數）</small><div><b>20</b><span>天</span></div><p><b>${inproc.length}</b> 人在流程中</p><p><b>${out}</b> 份錄取通知進行中</p></div>
      <div class="hkar" data-drop="arch"><i></i><i></i><div><b>${hkI('box')}封存</b><p><b>${d.arch}</b> 人，近 30 天</p><p>把紙卡拖到這裡封存</p></div></div></div>`;
}
const hkMk = v => v ? `<i class="mk ${v >= 3 ? 'gn' : 'r'}${v === 4 || v === 1 ? ' f' : ''}"></i>` : '<i class="mk0">·</i>';
function hkVerdict(cards){
  const sent = cards.filter(k => k.s), yes = sent.filter(k => k.o >= 3).length, strong = sent.filter(k => k.o === 4).length, left = cards.length - sent.length, p = sent.length ? yes / sent.length : 0;
  const t = !sent.length ? '還沒有評分' : p === 1 ? (strong * 2 > sent.length ? '強力建議錄取' : '建議錄取') : p >= .6 ? '傾向錄取' : p >= .4 ? '意見分歧' : '傾向不錄取';
  return {yes, n: cards.length, good: p >= .6, t: t + (left ? `，還差 ${left} 份` : '')};
}
function hkDebList(d, q){ return d.C.filter(c => c.st >= 2 && c.st <= 4 && (!q || (c.n + HK_ROLES[c.r].n).includes(q))).sort((a, b) => b.st - a.st); }
function hkDeb(S){
  const d = S.d, list = hkDebList(d, S.q.trim()), all = hkDebList(d, '');
  let c = hkC(d, S.sel.deb); if (!c || c.st < 2 || c.st > 4) { c = all[0]; S.sel.deb = c ? c.id : 0; }
  const rows = list.map(k => { const cs = d.cards[k.id] || [], due = cs.some(x => x.by === 10 && !x.s);
    return `<button type="button" class="hkdr${k === c ? ' on' : ''}" data-act="selc" data-v="${k.id}">${hkFace(k.id)}<span><b>${hkEsc(k.n)}</b><small>${HK_ROLES[k.r].n}，${HK_ST[k.st]}</small></span><em>${cs.filter(x => x.s).map(x => `<i class="${x.o >= 3 ? 'gn' : 'r'}"></i>`).join('')}</em>${due ? '<u>1</u>' : ''}</button>`; }).join('');
  if (!c) return `<div class="hkdb"><aside class="hkpl hkdl"><h4>等待決定<i>0</i></h4></aside><section class="hkpl hkdc"><p class="none">目前沒有人在面試之後的關卡</p></section></div>`;
  const cs = d.cards[c.id] || [], R = HK_ROLES[c.r], comps = [R.t[0], R.t[1], '當責', '協作', '溝通'], v = hkVerdict(cs), mine = cs.find(x => x.by === 10);
  const head = cs.map(k => `<div class="h${k.s ? '' : ' dft'}">${hkFace(-k.by - 1)}<b>${hkShort(HK_STAFF[k.by].n)}${k.by === 10 ? '（你）' : ''}</b><small>${k.s ? k.dt + ' 送出' : '草稿'}</small></div>`).join('');
  const grid = comps.map((nm, i) => `<div class="l">${nm}</div>` + cs.map(k => k.s ? `<div class="c">${hkMk(k.r[i])}</div>` : `<button type="button" class="c dft" data-act="rate" data-v="${i}" aria-label="${nm}評分">${hkMk(k.r[i])}</button>`).join('')).join('');
  const over = cs.map(k => k.s ? `<div class="c o">${hkMk(k.o)}<small>${HK_LV[k.o]}</small></div>` : `<div class="c o dft"><span class="pk">${[1, 2, 3, 4].map(n => `<button type="button" class="${k.o === n ? 'on' : ''}" data-act="ov" data-v="${n}" aria-label="${HK_LV[n]}">${hkMk(n)}</button>`).join('')}</span><button type="button" class="sub" data-act="submit">${hkI('send')}送出</button></div>`).join('');
  const sent = cs.filter(k => k.s), avg = comps.map((nm, i) => { const xs = sent.map(k => k.r[i]).filter(Boolean), a = xs.length ? xs.reduce((p, n) => p + n, 0) / xs.length : 0; return `<div><span>${nm}</span><i><u style="width:${a / 4 * 100}%" class="${a && a < 2.8 ? 'lo' : ''}"></u></i><b>${a ? a.toFixed(1) : '—'}</b></div>`; }).join('');
  const act = c.st === 4 ? `<button type="button" class="pri" data-act="openoffer">${hkI('off')}打開錄取通知</button>` : c.st === 3 ? `<button type="button" class="pri" data-act="tooffer">移到錄取 →</button><button type="button" data-act="toloop">${hkI('int')}複試排程</button>` : `<button type="button" class="pri" data-act="toonsite">移到複試 →</button>`;
  return `<div class="hkdb"><aside class="hkpl hkdl"><h4>等待決定<i>${all.length}</i></h4><div class="hscr">${rows || '<p class="none">找不到符合的人</p>'}</div></aside>
    <section class="hkpl hkdc"><div class="hkch">${hkFace(c.id, 'lg')}<div><h3>${hkEsc(c.n)}</h3><p>${hkEsc(c.sum)}</p></div></div>
      <div class="hkcm"><span class="chip dk">${R.n}</span><span class="chip"><i class="s${c.src}"></i>${HK_SRC[c.src]}</span><span class="chip">${c.ap} 投遞</span>
        <div class="hktrk">${HK_ST.map((s, i) => `<span class="${i < c.st ? 'p' : i === c.st ? 'on' : ''}"><i></i>${s}</span>`).join('')}</div></div>
      <div class="hksh"><h4>評分表</h4>${mine ? (mine.s ? '<span class="dim">你的評分已送出</span>' : '<span class="dim">你的評分還是草稿，點格子評分後送出</span>') : `<button type="button" data-act="mycard">＋ 新增你的評分表</button>`}</div>
      <div class="hksc" style="--c:${cs.length || 1}">${cs.length ? `<div></div>${head}${grid}<div class="l ov">整體</div>${over}` : '<p class="none">還沒有人送出評分表</p>'}</div>
      <div class="hknt"><h4>筆記</h4><div class="np">${(d.notes[c.id] || []).map(n => `<p><b>${HK_STAFF[n[0]].n}</b><i>${n[1]}</i>${hkEsc(n[2])}</p>`).join('')}<label>${hkI('pen')}<input type="text" data-in="note" placeholder="給面談小組留一則筆記，按 Enter 加入" aria-label="新增筆記"></label></div></div></section>
    <aside class="hkpl hkdv"><small>建議錄取</small><div class="hkrec"><b>${v.yes}</b><span>／${v.n} 人</span></div><span class="chip ${v.good ? 'gr' : 'rd'}">${v.t}</span>
      <div class="hkvd">${sent.slice().sort((a, b) => b.o - a.o).map(k => hkMk(k.o)).join('')}${cs.filter(k => !k.s).map(() => '<i class="mk e"></i>').join('')}</div>
      <div class="hkavg">${avg}</div><h5>面談小組</h5><div class="hkpn">${cs.map(k => `<p>${hkFace(-k.by - 1)}<b>${hkShort(HK_STAFF[k.by].n)}</b><span>${k.tp}</span><i>${k.dt}</i></p>`).join('')}</div>
      <div class="hkacts">${act}<button type="button" class="txt" data-act="arch">${hkI('box')}封存</button></div></aside></div>`;
}
function hkLoopList(d){ return d.C.filter(c => c.st === 3 && d.loops[c.id]); }
const HK_LS = {conf: n => `${n} 個衝突`, ready: () => '可以排定', booked: () => '已排定', done: () => '已面談完', plan: () => '待安排'};
function hkInt(S){
  const d = S.d, q = S.q.trim(), all = hkLoopList(d);
  let c = hkC(d, S.sel.int); if (!c || c.st !== 3 || !d.loops[c.id]) { c = all[0]; S.sel.int = c ? c.id : 0; }
  const list = all.filter(k => !q || (k.n + HK_ROLES[k.r].n).includes(q) || d.loops[k.id].ses.some(s => HK_STAFF[s.w].n.includes(q)));
  const side = list.map(k => { const L = d.loops[k.id], st = hkLoopSt(L); return `<button type="button" class="hklr${k === c ? ' on' : ''}" data-act="sell" data-v="${k.id}">${hkFace(k.id)}<span><b>${hkEsc(k.n)}</b><small>${HK_ROLES[k.r].n}${st === 'plan' ? '' : '，' + L.date}</small></span><em class="pill ${st}">${HK_LS[st](Object.keys(hkConf(L)).length)}</em></button>`; }).join('');
  const week = [['一', 13, 1], ['二', 9, 1], ['三', 11, 1], ['今天', 8, 0], ['五', 9, 0]];
  const right = `<div class="hkir"><aside class="hkpl hkil"><h4>複試<small>${all.length} 人在複試階段</small></h4><div class="hscr">${side || '<p class="none">找不到符合的人</p>'}</div></aside>
    <aside class="hkpl hkwk"><h4>本週<small>${week.reduce((p, w) => p + w[1], 0)} 場面談</small></h4><div class="hkbars">${week.map(w => `<span class="${w[2] ? 'dn' : ''}"><b>${w[1]}</b><i style="height:${w[1] * 3.6}px"></i><em>${w[0]}</em></span>`).join('')}</div><p>深色：已完成。淺色：還沒到。</p></aside></div>`;
  if (!c) return `<div class="hkiv"><section class="hkpl hkim"><p class="none">目前沒有人在複試階段。把人從流程頁拖到「複試」就會出現在這裡。</p></section>${right}</div>`;
  const L = d.loops[c.id], st = hkLoopSt(L), cf = hkConf(L), nc = Object.keys(cf).length, B = hkBusy(L.date), lock = st === 'booked' || st === 'done';
  const x = t => HK_X0 + (t - HK_T0), placed = L.ses.map((s, i) => [s, i]).filter(p => p[0].t != null).sort((a, b) => a[0].t - b[0].t);
  const rowsH = HK_STAFF.slice(0, 8).map((p, i) => `<div class="row${i % 2 ? ' alt' : ''}" style="top:${HK_Y0 + i * HK_RH}px">${hkFace(-i - 1)}<b>${p.n}</b><small>${p.t}</small></div>`).join('');
  const busy = B.map((bs, i) => bs.map(b => `<i class="busy" style="left:${x(b[0])}px;top:${HK_Y0 + i * HK_RH + 6}px;width:${b[1] - b[0]}px">${b[2]}</i>`).join('')).join('');
  const line = placed.length > 1 ? `<svg class="ln" width="740" height="460"><polyline points="${placed.map(([s]) => `${x(s.t) + 22},${HK_Y0 + s.w * HK_RH + 25}`).join(' ')}"/></svg>` : '';
  const ses = placed.map(([s, i]) => `<button type="button" class="ses${cf[i] ? ' bad' : ''}${L.booked ? ' ok' : ''}${L.done ? ' dn' : ''}" ${lock ? '' : `data-ses="${i}"`} style="left:${x(s.t)}px;top:${HK_Y0 + s.w * HK_RH + 12}px" title="${s.tp}">${hkTm(s.t)}</button>${cf[i] ? `<em class="why" style="left:${x(s.t)}px;top:${HK_Y0 + s.w * HK_RH + 39}px">${cf[i]}</em>` : ''}`).join('');
  const axis = Array.from({length: 9}, (_, h) => `<i class="ax" style="left:${x(540 + h * 60)}px">${hkTm(540 + h * 60)}</i>`).join('');
  return `<div class="hkiv"><section class="hkpl hkim"><div class="hkih">${hkFace(c.id, 'lg')}<div><h3>${hkEsc(c.n)}</h3><p>${HK_ROLES[c.r].n}，複試 ${L.date}，${L.ses.length} 場，共 ${L.ses.length * HK_LEN} 分鐘</p></div>
      <span class="pill ${st}">${HK_LS[st](nc)}</span>${st === 'plan' ? `<button type="button" class="pri" data-act="plan">${hkI('wand')}自動安排</button>` : `<button type="button" data-act="fix" ${nc ? '' : 'disabled'}>${hkI('wand')}排除衝突</button><button type="button" class="pri" data-act="book" ${st === 'ready' ? '' : 'disabled'}>${hkI('cal')}${L.booked ? '已排定' : '排定面談'}</button>`}</div>
    <div class="hktl" data-tl><span class="free" style="left:${x(L.free[0])}px;width:${L.free[1] - L.free[0]}px">${hkEsc(c.n)} ${L.date.split('（')[0]} ${hkTm(L.free[0])}–${hkTm(L.free[1])} 有空</span>${rowsH}${busy}${line}${ses}${axis}${st === 'plan' ? '<p class="tip">這一輪還沒排。按「自動安排」，系統會避開每位面試官的行程找出四個時段。</p>' : ''}</div>
    <p class="hkfn">${lock ? (L.done ? '這一輪已經面談完，場次只供查看。' : '已排定的場次不能再拖。要改請先按提示列的「復原」。') : '把場次拖到別的時間或別的面試官。時間以 15 分鐘為單位對齊。'}排定只是在這裡做記號，不會寄到任何人的行事曆。</p></section>${right}</div>`;
}
function hkOff(S){
  const d = S.d, q = S.q.trim(), ids = Object.keys(d.offers).map(Number).filter(id => hkC(d, id));
  const live = ids.filter(id => d.offers[id].st !== 'declined'), shown = ids.filter(id => { const c = hkC(d, id); return !q || (c.n + HK_ROLES[c.r].n + HK_ROLES[c.r].tm).includes(q); });
  let c = hkC(d, S.sel.off); if (!c || !d.offers[c.id]) { c = hkC(d, live.find(id => d.offers[id].st === 'sent') || live[0]); S.sel.off = c ? c.id : 0; }
  const stOf = s => s.h ? 'hired' : s.c && hkC(d, s.c) ? (hkC(d, s.c).st === 5 ? 'hired' : 'offer') : 'open';
  const filled = d.seats.filter(s => stOf(s) === 'hired').length;
  const teams = ['平台', '設計', '產品', '資料', '業務', '客戶', '人資', '財務'].map(tm => { const ss = d.seats.filter(s => s.tm === tm);
    return `<div class="tm"><h5>${tm}<i>${ss.filter(s => stOf(s) === 'hired').length}／${ss.length}</i></h5><div>${ss.map(s => { const st = stOf(s), k = s.c && hkC(d, s.c); return `<button type="button" class="seat ${st}${k && c && k.id === c.id ? ' on' : ''}" ${k ? `data-act="selo" data-v="${k.id}"` : 'disabled'}><span>${st === 'open' ? '' : hkFace(k ? k.id : s.f)}</span><small>${k ? hkShort(k.n) : s.h || s.lb}</small></button>`; }).join('')}</div></div>`; }).join('');
  const chips = shown.map(id => { const k = hkC(d, id), o = d.offers[id]; return `<button type="button" class="oc${c && id === c.id ? ' on' : ''}" data-act="selo" data-v="${id}">${hkFace(id)}<b>${hkShort(k.n)}</b><i class="${o.st}">${HK_OST[o.st]}</i></button>`; }).join('');
  let det = '<p class="none">目前沒有錄取通知。把人移到「錄取」就會開一份草稿。</p>';
  if (c) { const o = d.offers[c.id], b = HK_ROLES[c.r].band, lo = b[0] - (b[1] - b[0]) * .25, hi = b[1] + (b[1] - b[0]) * .25, px = v => (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * 100;
    const pos = Math.round((o.sal - b[0]) / (b[1] - b[0]) * 100), band = o.sal > b[1] ? ['rd', `高於級距上限 ${o.sal - b[1]} 萬`] : o.sal < b[0] ? ['rd', `低於級距下限 ${b[0] - o.sal} 萬`] : ['gr', `在級距內，位置 ${pos}%`];
    const step = ['draft', 'approved', 'sent', 'accepted'], at = o.st === 'declined' ? 2 : step.indexOf(o.st), okAll = o.ap.every(Boolean);
    const acts = o.st === 'draft' ? `<p class="say">${okAll ? '' : `還差 ${o.ap.filter(a => !a).length} 位核准。三位都核准後才能寄出；草稿階段可以拖動薪資。`}</p>` : o.st === 'approved' ? `<button type="button" class="pri" data-act="osent">${hkI('send')}記錄已寄出</button>` : o.st === 'sent' ? `<button type="button" class="go" data-act="oyes">${hkI('up')}記錄接受</button><button type="button" data-act="ono">${hkI('down')}婉拒</button>` : `<p class="say b">${o.st === 'accepted' ? `${o.when}接受。${hkShort(c.n)} ${o.start}到職。` : `${o.when}婉拒，這個職缺重新開放。`}</p>`;
    det = `<div class="hkch">${hkFace(c.id, 'lg')}<div><h3>${hkEsc(c.n)}</h3><p><i class="s${c.src}"></i>${HK_ROLES[c.r].n}，${HK_SRC[c.src]}</p></div></div>
      <div class="hkstp">${step.map((s, i) => `<span class="${i < at ? 'p' : i === at ? (o.st === 'declined' ? 'x' : 'on') : ''}"><i></i>${i === 3 && o.st === 'declined' ? '已婉拒' : HK_OST[s]}</span>`).join('')}</div>
      <div class="hkbs"><small>底薪（年薪）</small><em class="${band[0]}">${band[1]}</em></div><div class="hksal"><b>${o.sal}</b><span>萬</span></div>
      <div class="hksl${o.st === 'draft' ? ' ed' : ''}" ${o.st === 'draft' ? 'data-sl' : ''} data-lo="${lo}" data-hi="${hi}"><i class="tr"></i><i class="bd" style="left:${px(b[0])}%;width:${px(b[1]) - px(b[0])}%"></i><i class="fl" style="left:${px(b[0])}%;width:${Math.max(0, px(Math.min(o.sal, b[1])) - px(b[0]))}%"></i><i class="ask" style="left:${px(o.ask)}%">期望 ${o.ask} 萬</i><i class="hd" style="left:${px(o.sal)}%"></i><em style="left:${px(b[0])}%">${b[0]} 萬</em><em style="left:${px(b[1])}%">${b[1]} 萬</em></div>
      <dl><dt>到職日</dt><dd>${o.start}</dd><dt>最後異動</dt><dd>${o.last}</dd></dl>
      <h5>核准</h5><div class="hkap">${HK_APPR.map((a, i) => `<p class="${o.ap[i] ? 'ok' : ''}">${hkFace(-a[0] - 1)}<b>${HK_STAFF[a[0]].n}</b><span>${a[1]}</span>${o.ap[i] ? `<i>✓ ${o.ap[i]}</i>` : o.st === 'draft' ? `<button type="button" data-act="appr" data-v="${i}">記錄核准</button>` : '<i>—</i>'}</p>`).join('')}</div>
      <div class="hkoa">${acts}</div><p class="fn">這裡只記錄發生了什麼，不會寄任何東西給應徵者。</p>`; }
  return `<div class="hkof"><section class="hkpl hkop"><div class="hkoh"><div><small>本季招募計畫</small><p><b>${filled}</b><span>／${d.seats.length} 個職缺已補上</span></p></div><span class="lg"><i class="hired"></i>已到職<i class="offer"></i>已發錄取<i class="open"></i>空缺</span></div>
    <div class="hktm">${teams}</div><div class="hkos"><h5>錄取通知<small>${live.filter(id => d.offers[id].st === 'sent').length} 份等回覆</small></h5><div class="hscr">${chips || '<p class="none">找不到符合的錄取通知</p>'}</div></div></section>
    <aside class="hkpl hkod">${det}</aside></div>`;
}
function hkSub(S){
  const d = S.d;
  if (S.page === 'pipe') return `${d.C.filter(c => c.st < 5).length} 人在流程中，${HK_ROLES.length} 個職缺開放中。示範資料。`;
  if (S.page === 'deb') return `${Object.values(d.cards).filter(cs => cs.some(k => k.by === 10 && !k.s)).length} 份評分表等你填，${d.C.filter(c => c.st === 3 && (d.cards[c.id] || []).length >= 4 && d.cards[c.id].every(k => k.s)).length} 人可以做決定。`;
  if (S.page === 'int') { const n = hkLoopList(d).filter(c => hkLoopSt(d.loops[c.id]) === 'conf').length; return `11/30 這一週。${n ? n + ' 個衝突要處理' : '沒有衝突'}。不會寄到任何人的行事曆。`; }
  const f = d.seats.filter(s => s.h || (s.c && (hkC(d, s.c) || {}).st === 5)).length;
  return `本季 ${d.seats.length} 個職缺已補上 ${f} 個，${Object.keys(d.offers).filter(id => hkC(d, id) && ['draft', 'approved', 'sent'].includes(d.offers[id].st)).length} 份錄取通知進行中。核准只記錄在這裡，不會寄出。`;
}
function hkBadges(d){
  return {pipe: [d.C.filter(c => c.st < 5 && c.d > HK_LIMIT[c.st]).length, 'r'], deb: [Object.values(d.cards).filter(cs => cs.some(k => k.by === 10 && !k.s)).length, ''],
    int: [hkLoopList(d).filter(c => hkLoopSt(d.loops[c.id]) === 'conf').length, 'r'], off: [Object.keys(d.offers).filter(id => hkC(d, id) && ['draft', 'approved', 'sent'].includes(d.offers[id].st)).length, '']};
}
function hkBody(x){ const S = x._S; x.querySelector('.hkbd').innerHTML = ({pipe: hkPipe, deb: hkDeb, int: hkInt, off: hkOff})[S.page](S); x.querySelector('.hksub').textContent = hkSub(S); hkNav(x); }
function hkNav(x){ const bd = hkBadges(x._S.d); x.querySelectorAll('.hknv').forEach(b => { const k = b.dataset.v, e = b.querySelector('em'); b.classList.toggle('on', k === x._S.page); e.textContent = bd[k][0] || ''; e.className = bd[k][1]; }); }
function hkToast(x){ const t = x._S.toast, el = x.querySelector('.hktoast'); el.classList.toggle('on', !!t); if (t) el.innerHTML = `<i></i><span>${t.msg}</span>${t.snap ? `<button type="button" data-act="undo">${hkI('undo')}復原</button>` : ''}<button type="button" class="x" data-act="xtoast" aria-label="關閉">×</button>`; }
function hkDraw(x){
  const S = x._S, P = HK_PG[S.page];
  x.querySelector('.hka').innerHTML = `<nav class="hksb"><span class="lg"><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8.500 8.500h3M8.500 12h7M8.500 15.500h5"/></svg></span>
      ${Object.keys(HK_PG).map(k => `<button type="button" class="hknv" data-act="page" data-v="${k}">${hkI(k)}<b>${HK_PG[k][1]}</b><em></em></button>`).join('')}<span class="sp"></span><span class="me">${hkFace(-11)}</span></nav>
    <div class="hkmn"><header class="hkhd"><div><h2>${P[0]}<small>示範公司</small></h2><p class="hksub"></p></div>
      <label class="hksr">${hkI('search')}<input type="search" data-in="q" value="${hkEsc(S.q)}" placeholder="${P[2]}" aria-label="搜尋" autocomplete="off"><kbd>/</kbd></label>
      <button type="button" class="hkadd" data-act="add">＋ 新增應徵者</button></header><div class="hkbd"></div>
      <form class="hkpop${S.add ? ' on' : ''}"><h4>新增應徵者</h4><label>姓名<input type="text" name="n" placeholder="例如 王小明" required></label><label>職缺<select name="r">${HK_ROLES.map((r, i) => `<option value="${i}">${r.n}</option>`).join('')}</select></label><label>來源<select name="s">${HK_SRC.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select></label><div><button type="button" data-act="add">取消</button><button type="submit" class="pri">加入投遞</button></div></form>
      <div class="hktoast"></div></div><span class="hkcur"></span>`;
  hkBody(x); hkToast(x);
}
/* 每個會改資料的動作都走這裡：先存快照，提示列的「復原」就是還原快照 */
function hkDo(x, msg, fn){
  const S = x._S, snap = JSON.stringify(S.d); fn(S.d);
  S.toast = {msg, snap, t: Date.now()}; hkDraw(x);
  clearTimeout(x._tt); x._tt = setTimeout(() => { if (S.toast && Date.now() - S.toast.t >= 5900) { S.toast = null; if (x.isConnected) hkToast(x); } }, 6000);
}
function hkSay(x, msg){ const S = x._S; S.toast = {msg, t: Date.now()}; hkToast(x); clearTimeout(x._tt); x._tt = setTimeout(() => { S.toast = null; if (x.isConnected) hkToast(x); }, 3200); }
function hkReset(x){ const d = hkData(); x._S = {page: x.dataset.page, tab: -1, q: '', add: false, toast: null, d, sel: {deb: d.key.mateo, int: d.key.amara, off: d.key.jun}}; hkDraw(x); }
function hkAct(x, act, v, el){
  const S = x._S, d = S.d, deb = () => hkC(d, S.sel.deb), mine = () => (d.cards[S.sel.deb] || []).find(k => k.by === 10 && !k.s);
  if (act === 'page') { S.page = v; S.q = ''; S.add = false; return hkDraw(x); }
  if (act === 'tab') { S.tab = +v; return hkBody(x); }
  if (act === 'add') { S.add = !S.add; x.querySelector('.hkpop').classList.toggle('on', S.add); if (S.add) x.querySelector('.hkpop input').focus(); return; }
  if (act === 'undo') { if (S.toast && S.toast.snap) S.d = JSON.parse(S.toast.snap); S.toast = null; return hkDraw(x); }
  if (act === 'xtoast') { S.toast = null; return hkToast(x); }
  if (act === 'selc') { S.sel.deb = +v; return hkBody(x); }
  if (act === 'sell') { S.sel.int = +v; return hkBody(x); }
  if (act === 'selo') { S.sel.off = +v; return hkBody(x); }
  if (act === 'card') { const c = hkC(d, v); if (!c) return; if (c.st >= 2 && c.st <= 4) { S.page = 'deb'; S.q = ''; S.sel.deb = c.id; return hkDraw(x); } return hkSay(x, c.st === 5 ? `${c.n}已經到職` : `${c.n}還在${HK_ST[c.st]}，還沒有評分表`); }
  if (act === 'rate') { const k = mine(); if (k) { k.r[v] = k.r[v] ? k.r[v] - 1 : 4; hkBody(x); } return; }
  if (act === 'ov') { const k = mine(); if (k) { k.o = +v; hkBody(x); } return; }
  if (act === 'mycard') return hkDo(x, '已開一份你的評分表草稿', dd => dd.cards[S.sel.deb].push({by: 10, tp: '補充面談', dt: HK_TODAY, s: false, r: [0, 0, 0, 0, 0], o: 3}));
  if (act === 'submit') { const c = deb(); return hkDo(x, `你對${c.n}的評分表已送出`, dd => { const k = dd.cards[c.id].find(k => k.by === 10 && !k.s); k.s = true; k.dt = HK_TODAY; if (c.id === dd.key.mateo && !dd.notes[c.id].some(n => n[0] === 10)) dd.notes[c.id].push([10, HK_TODAY, '帳務搬遷從頭到尾都是他負責，還說得出重來一次會怎麼取捨。']); }); }
  if (act === 'note') { const t = v.trim(); if (!t) return; return hkDo(x, '已加上筆記', dd => dd.notes[S.sel.deb].push([10, HK_TODAY, t])); }
  if (act === 'tooffer' || act === 'toonsite') { const c = deb(), to = act === 'tooffer' ? 4 : 3; return hkDo(x, `${c.n}已移到${HK_ST[to]}`, dd => hkMove(dd, hkC(dd, c.id), to)); }
  if (act === 'openoffer') { S.page = 'off'; S.q = ''; S.sel.off = S.sel.deb; return hkDraw(x); }
  if (act === 'toloop') { S.page = 'int'; S.q = ''; S.sel.int = S.sel.deb; return hkDraw(x); }
  if (act === 'arch') { const c = deb(); return hkDo(x, `${c.n}已封存：不適合`, dd => hkGone(dd, hkC(dd, c.id))); }
  if (act === 'fix' || act === 'plan') { const c = hkC(d, S.sel.int), t = JSON.parse(JSON.stringify(d.loops[c.id])), ok = act === 'fix' ? hkFix(t) : hkPlan(t); if (!ok) return hkSay(x, '找不到不衝突的排法，請手動拖動場次'); return hkDo(x, act === 'fix' ? '衝突已排除' : `已幫${c.n}排好四場`, dd => { dd.loops[c.id] = t; }); }
  if (act === 'book') { const c = hkC(d, S.sel.int); return hkDo(x, `已為${c.n}排定面談。沒有寄出任何通知。`, dd => { dd.loops[c.id].booked = true; }); }
  const oc = hkC(d, S.sel.off);
  if (act === 'appr') return hkDo(x, `已記錄${HK_STAFF[HK_APPR[v][0]].n}核准`, dd => { const o = dd.offers[oc.id]; o.ap[v] = HK_TODAY; o.last = HK_TODAY; if (o.ap.every(Boolean)) o.st = 'approved'; });
  if (act === 'osent') return hkDo(x, `已記錄寄出給${oc.n}的錄取通知`, dd => { dd.offers[oc.id].st = 'sent'; dd.offers[oc.id].last = HK_TODAY; });
  if (act === 'oyes') return hkDo(x, `${hkShort(oc.n)}接受了：職缺補上`, dd => { dd.offers[oc.id].when = HK_TODAY + '（四）'; hkMove(dd, hkC(dd, oc.id), 5); });
  if (act === 'ono') return hkDo(x, `${hkShort(oc.n)}婉拒了：職缺重新開放，人已封存`, dd => hkGone(dd, hkC(dd, oc.id)));
}

/* ───────── 指標操作 ───────── */
function hkPt(x, ev){ const a = x.querySelector('.hka'), r = a.getBoundingClientRect(), s = r.width / HK_W; return {x: (ev.clientX - r.left) / s, y: (ev.clientY - r.top) / s, s}; }
function hkDown(x, ev){
  const S = x._S, d = S.d, app = x.querySelector('.hka'), p0 = hkPt(x, ev), cd = ev.target.closest('[data-drag]'), se = ev.target.closest('[data-ses]'), sl = ev.target.closest('[data-sl]');
  if (!cd && !se && !sl) return;
  ev.preventDefault(); try { app.setPointerCapture(ev.pointerId); } catch (_) {}
  let ghost = null, over = null, moved = false; const snap = JSON.stringify(d);
  const c = cd && hkC(d, cd.dataset.drag), L = se && d.loops[S.sel.int], s0 = se && Object.assign({}, L.ses[+se.dataset.ses]), o = sl && d.offers[S.sel.off];
  const slr = sl && sl.getBoundingClientRect(), lo = sl && +sl.dataset.lo, hi = sl && +sl.dataset.hi;
  const setSal = ev2 => { const r = slr; o.sal = Math.round(lo + Math.max(0, Math.min(1, (ev2.clientX - r.left) / r.width)) * (hi - lo)); };
  const move = ev2 => {
    const p = hkPt(x, ev2), dx = p.x - p0.x, dy = p.y - p0.y; if (!moved && Math.hypot(dx, dy) < 5 && !sl) return; moved = true;
    if (cd) {
      if (!ghost) { const r = cd.getBoundingClientRect(), a = app.getBoundingClientRect(); ghost = cd.cloneNode(true); ghost.classList.add('hkgh'); ghost._x = (r.left - a.left) / p.s; ghost._y = (r.top - a.top) / p.s; ghost.style.width = r.width / p.s + 'px'; app.appendChild(ghost); cd.classList.add('lift'); app.classList.add('drag'); }
      ghost.style.transform = `translate(${ghost._x + dx}px,${ghost._y + dy}px) rotate(${Math.max(-6, Math.min(6, dx / 30))}deg)`;
      const t = document.elementFromPoint(ev2.clientX, ev2.clientY), z = t && t.closest('[data-drop]');
      if (z !== over) { if (over) over.classList.remove('over'); over = z; if (over) over.classList.add('over'); }
    } else if (se) {
      const s = L.ses[+se.dataset.ses]; s.w = Math.max(0, Math.min(7, Math.round(s0.w + dy / HK_RH))); s.t = Math.max(HK_T0, Math.min(HK_T1 - HK_LEN, Math.round((s0.t + dx) / 15) * 15)); hkBody(x);
    } else { setSal(ev2); hkBody(x); }
  };
  const up = ev2 => {
    app.removeEventListener('pointermove', move); app.removeEventListener('pointerup', up); app.removeEventListener('pointercancel', up);
    if (ghost) ghost.remove(); app.classList.remove('drag'); if (cd) cd.classList.remove('lift');
    if (ev2.type === 'pointercancel') { S.d = JSON.parse(snap); return hkBody(x); }
    if (cd) {
      if (!moved) return hkAct(x, 'card', c.id);
      const z = over && over.dataset.drop; if (over) over.classList.remove('over');
      if (z === 'arch') return hkDo(x, `${c.n}已封存：不適合`, dd => hkGone(dd, hkC(dd, c.id)));
      if (z != null && +z !== c.st) return hkDo(x, `${c.n}已移到${HK_ST[+z]}`, dd => hkMove(dd, hkC(dd, c.id), +z));
      return;
    }
    const now = JSON.stringify(S.d); if (now === snap) return;
    S.d = JSON.parse(snap);
    if (se) { const i = +se.dataset.ses, n = JSON.parse(now).loops[S.sel.int].ses[i]; return hkDo(x, `${hkTm(s0.t)} 那場改到${HK_STAFF[n.w].n} ${hkTm(n.t)}`, dd => { Object.assign(dd.loops[S.sel.int].ses[i], {w: n.w, t: n.t}); }); }
    const sal = JSON.parse(now).offers[S.sel.off].sal; return hkDo(x, `底薪改為 ${sal} 萬`, dd => { dd.offers[S.sel.off].sal = sal; dd.offers[S.sel.off].last = HK_TODAY; });
  };
  app.addEventListener('pointermove', move); app.addEventListener('pointerup', up); app.addEventListener('pointercancel', up);
  if (sl) { moved = true; setSal(ev); hkBody(x); }
}

/* ───────── 自動示範（假游標） ───────── */
function hkSpot(x, el){ const a = x.querySelector('.hka').getBoundingClientRect(), r = el.getBoundingClientRect(), s = a.width / HK_W; return [(r.left + r.width / 2 - a.left) / s, (r.top + r.height / 2 - a.top) / s]; }
function hkCur(x, pt, press){ const c = x.querySelector('.hkcur'); if (!c) return; c.style.transform = `translate(${pt[0]}px,${pt[1]}px)`; c.classList.toggle('dn', !!press); }
async function hkDemo(x, ok){
  const go = ms => hkWait(ms).then(() => { if (!ok()) throw 0; }), q = s => x.querySelector(s);
  const click = async (sel, fn) => { const el = typeof sel === 'string' ? q(sel) : sel(); if (!el) return; const pt = hkSpot(x, el); hkCur(x, pt); await go(800); hkCur(x, pt, 1); await go(180); fn(el); hkCur(x, pt); await go(1500); };
  const drag = async (from, to, fn) => { const a = q(from), b = q(to); if (!a || !b) return; const A = hkSpot(x, a), B = hkSpot(x, b);
    hkCur(x, A); await go(800); const g = a.cloneNode(true), r = a.getBoundingClientRect(), s = x.querySelector('.hka').getBoundingClientRect().width / HK_W; g.classList.add('hkgh', 'auto'); g.style.width = r.width / s + 'px';
    const gx = A[0] - r.width / s / 2, gy = A[1] - r.height / s / 2; g.style.transform = `translate(${gx}px,${gy}px)`; x.querySelector('.hka').appendChild(g); a.classList.add('lift'); b.classList.add('over'); hkCur(x, A, 1); await go(120);
    g.style.transform = `translate(${gx + B[0] - A[0]}px,${gy + B[1] - A[1]}px) rotate(5deg)`; hkCur(x, B, 1); await go(820); g.remove(); fn(); hkCur(x, B); await go(1500); };
  try {
    x.classList.add('auto'); hkReset(x); hkCur(x, [560, 420]); await go(900);
    const S = () => x._S, d = () => x._S.d, P = x.dataset.page;
    if (P === 'pipe') {
      await drag('.hkcol[data-drop="3"] .hkcd', '.hkcol[data-drop="4"] .hkstk', () => { const c = d().C.find(c => c.st === 3); hkDo(x, `${c.n}已移到錄取`, dd => hkMove(dd, hkC(dd, c.id), 4)); });
      await drag('.hkwc', '.hkar', () => { const c = hkC(d(), q('.hkwc').dataset.drag); hkDo(x, `${c.n}已封存：不適合`, dd => hkGone(dd, hkC(dd, c.id))); });
      await click('.hktabs button:nth-child(2)', () => hkAct(x, 'tab', 0)); await click('.hktabs button:first-child', () => hkAct(x, 'tab', -1));
    } else if (P === 'deb') {
      await click('.hksc button.c.dft:nth-of-type(2)', () => hkAct(x, 'rate', 1)); await click('.hksc .sub', () => hkAct(x, 'submit')); await click('[data-act="tooffer"]', () => hkAct(x, 'tooffer')); await click('.hkdr:nth-child(8)', el => hkAct(x, 'selc', el.dataset.v));
    } else if (P === 'int') {
      await click('[data-act="fix"]', () => hkAct(x, 'fix')); await click('[data-act="book"]', () => hkAct(x, 'book')); await click(() => { const p = q('.hklr .pill.plan'); return p && p.closest('.hklr'); }, el => hkAct(x, 'sell', el.dataset.v)); await click('[data-act="plan"]', () => hkAct(x, 'plan'));
    } else {
      await click('[data-act="oyes"]', () => hkAct(x, 'oyes')); await click(() => { const p = q('.oc i.draft'); return p && p.closest('.oc'); }, el => hkAct(x, 'selo', el.dataset.v)); await click('[data-act="appr"]', () => hkAct(x, 'appr', 1)); await click('[data-act="appr"]', () => hkAct(x, 'appr', 2)); await click('[data-act="osent"]', () => hkAct(x, 'osent'));
    }
    await go(1400);
  } catch (_) {} finally { x.classList.remove('auto'); x.querySelectorAll('.hkgh.auto').forEach(g => g.remove()); }
}

/* ───────── 掛載 ───────── */
let hkIO = null;
function hkFit(x){
  const v = x.querySelector('.hkv'), full = x.classList.contains('full'); let s = v.clientWidth / HK_W;
  if (full) { const fit = Math.min(v.clientWidth / HK_W, v.clientHeight / 700); s = fit < .6 ? Math.min(v.clientHeight / 700, 1) : fit; }
  x._s = s;
  x.style.setProperty('--s', s.toFixed(4));
}
function hkFull(x, on){
  if (on) { x._home = document.createComment('hk'); x.parentNode.insertBefore(x._home, x); document.body.appendChild(x); x.classList.add('full'); document.documentElement.classList.add('hk-lock'); }
  else if (x._home) { x._home.parentNode.insertBefore(x, x._home); x._home.remove(); x._home = null; x.classList.remove('full'); document.documentElement.classList.remove('hk-lock'); }
  x.querySelector('[data-bar="full"]').textContent = on ? '✕ 關閉' : '⤢ 放大操作'; hkFit(x);
}
function initHks(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!hkIO && 'IntersectionObserver' in window) hkIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .25});
  document.querySelectorAll('.hkx:not([data-on])').forEach((x, i) => {
    x.dataset.on = '1'; x._run = 0; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); hkReset(x);
    if (hkIO) hkIO.observe(x); if ('ResizeObserver' in window) new ResizeObserver(() => hkFit(x)).observe(x.querySelector('.hkv')); hkFit(x);
    const small = () => !x.classList.contains('full') && x._s < .55;   /* 內嵌時太小就不直接操作，點了先放大 */
    const mode = () => { x.querySelector('.hkmode').textContent = x._user ? '你操作中' : '自動示範中'; };
    const touch = () => { if (!x._user) { x._user = true; x._run++; mode(); } };
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      const bar = ev.target.closest('[data-bar]');
      if (bar) { const k = bar.dataset.bar; if (k === 'full') { touch(); return hkFull(x, !x.classList.contains('full')); } if (k === 'reset') { touch(); return hkReset(x); } x._user = false; x._run++; mode(); return; }
      if (small() && ev.target.closest('.hka')) { touch(); return hkFull(x, true); }
      const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return; touch(); hkAct(x, b.dataset.act, b.dataset.v, b);
    });
    x.addEventListener('pointerdown', ev => { if (thumb || small() || !ev.target.closest('.hka')) return; touch(); hkDown(x, ev); });
    x.addEventListener('input', ev => { if (ev.target.dataset.in === 'q') { x._S.q = ev.target.value; hkBody(x); } });
    x.addEventListener('keydown', ev => {
      if (ev.target.dataset && ev.target.dataset.in === 'note' && ev.key === 'Enter') { ev.preventDefault(); hkAct(x, 'note', ev.target.value); }
      else if (ev.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) { ev.preventDefault(); x.querySelector('.hksr input').focus(); }
      else if (ev.key === 'Escape' && x.classList.contains('full')) hkFull(x, false);
    });
    x.addEventListener('submit', ev => { ev.preventDefault(); const f = new FormData(ev.target), n = String(f.get('n') || '').replace(/[<>&"]/g, '').trim(); if (!n) return; x._S.add = false;
      hkDo(x, `${n}已加入投遞`, dd => { const r = +f.get('r'); dd.C.unshift({id: dd.nid++, n, r, st: 0, d: 0, city: '台北', src: +f.get('s'), sum: HK_ROLES[r].s[0], tg: HK_ROLES[r].t.slice(), ap: HK_TODAY}); }); });
    mode(); if (still) { x._user = true; mode(); return; }
    const tick = async () => {
      if (!x.isConnected && !x._home) { if (hkIO) hkIO.unobserve(x); return; }
      if (x._vis && !document.hidden && !x._user && !x.classList.contains('full')) { const run = ++x._run; await hkDemo(x, () => run === x._run && !x._user && x.isConnected); }
      setTimeout(tick, 600);
    };
    setTimeout(tick, 700 + i * 250);
  });
}
