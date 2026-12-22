/* DB-18 Tidemark 2 專案規劃後台（拖一個、連動三個；每一頁都跟著變）
   深色玻璃專案後台，頂部導覽 Timeline／Projects／Tasks／Team／Settings。
   Timeline 的「Launch email」甘特圖：三個相連的工作（Copy → Layout → Review）用折線連在一起，拖其中一個，另外兩個帶著彈性延遲跟上，拖曳時顯示落點虛框與「Release for Jan 12 · 3 tasks」，
   標籤即時從「2 days past target」變「On time」；放開後全站主色從萊姆綠換成青藍，Forecast 卡數字 15 → 13、星期跟著換，通知 +1；
   Up next 依到期日重新排序（FLIP 動畫），Tasks 清單的到期與計畫條、Team 的 10 個工作日負載格（含超量警示）與個人卡、Projects 的進度／預測／計畫圖全部由同一份資料算出。
   另有亮色主題（太陽鈕）、週切換、任務勾選、Start／Done、List／Board 切換、Late only 篩選、負載格點選看當天工作。
   設計尺寸 1200×1640，以 --s 等比縮放，主內容區可捲動。對外：wqHTML(name)、initWqs()。外觀在 style.css 的 .wqx。 */
const WQ = {W: 1200, H: 1640, COL: 138, ROW: 69, LX: 115};
const WQ_D = [11, 12, 13, 14, 15, 18, 19, 20, 21, 22];
const WQ_WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const WQ_WDL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const wqS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const WQ_I = {
  logo: '<path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M5.3 5.3l3.5 3.5M15.2 15.2l3.5 3.5M5.3 18.7l3.5-3.5M15.2 8.8l3.5-3.5" stroke-width="2.4"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',
  search: '<circle cx="11" cy="11" r="6.3"/><path d="m16 16 4 4"/>', bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', down: '<path d="m7 10 5 5 5-5"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', arr: '<path d="M7 17 17 7M9 7h8v8"/>',
  flag: '<path d="M5.5 21V4.5M5.5 4.5h11l-2 4 2 4h-11"/>', chev: '<path d="m9.5 6 6 6-6 6"/>', chevl: '<path d="m14.5 6-6 6 6 6"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', ccheck: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.7-4.9"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', list: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2"/>',
  board: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.2 4.5v15M14.8 4.5v15"/>', warn: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.2M12 17h.01"/>',
  bulk: '<path d="M4 6.5h3M4 12h3M4 17.5h3M10 6.5h10M10 12h10M10 17.5h6"/>', dl: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  go: '<path d="M5 12h13M13 7l5 5-5 5"/>', x: '<path d="M7 7l10 10M17 7 7 17"/>', usr: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 8v6M15 11h6"/>',
  edit: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="m13 7 4 4"/>', back: '<path d="M19 12H6M11 7l-5 5 5 5"/>', chat: '<path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z"/>',
  box: '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/>'
};
const wqI = (k, w) => wqS(WQ_I[k], w);
const WQ_P = {
  maya: {n: 'Maya Okafor', s: 'Maya', i: 'MO', bg: '#f7c7a2', role: 'Studio lead', cap: 8},
  jonas: {n: 'Jonas Berg', s: 'Jonas', i: 'JB', bg: '#c6d9ff', role: 'Designer', cap: 8},
  priya: {n: 'Priya Raman', s: 'Priya', i: 'PR', bg: '#c4ecd2', role: 'Engineer', cap: 8},
  tomas: {n: 'Tomás Ruiz', s: 'Tomás', i: 'TR', bg: '#ffe2a0', role: 'Engineer', cap: 6.4},
  aiko: {n: 'Aiko Sato', s: 'Aiko', i: 'AS', bg: '#ffd1da', role: 'Content', cap: 6.4},
  dev: {n: 'Dev Malhotra', s: 'Dev', i: 'DM', bg: '#e6ded2', role: 'Producer', cap: 8}
};
const WQ_PO = ['maya', 'jonas', 'priya', 'tomas', 'aiko', 'dev'];
const WQ_PJ = {
  le: {n: 'Launch email', c: 'var(--ac)', lead: 'maya'}, wr: {n: 'Website relaunch', c: '#9d8cff', lead: 'maya'},
  ba: {n: 'Booking app', c: '#48a8ff', lead: 'priya'}, br: {n: 'Brand refresh', c: '#2fe0a2', lead: 'jonas'}, sc: {n: 'Spring campaign', c: '#ff6f91', lead: 'aiko'}
};
/* 負載基準（不含 Launch email 三個工作，每個 1 h） */
const WQ_BASE = {maya: [4, 4, 5.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6], jonas: [1.2, 4.8, 4.8, 4.8, 3.6, 3.6, 9.2, 9.2, 5.6, 5.6], priya: [4.8, 4.8, 4.8, 0, 0, 0, 0, 0, 0, 0],
  tomas: [6, 6, 6, 6, 6, 6, 0, 0, 0, 0], aiko: [2, 2, 2, 2, 3.2, 3.2, 3.2, 3.2, 3.2, 3.2], dev: [0, 2.4, 2.4, 0, 0, 3.2, 3.2, 3.2, 3.2, 0]};
const wqFd = d => d <= 31 ? 'Jan ' + d : 'Feb ' + (d - 31);
const wqAv = (k, cls) => `<i class="wqav${cls ? ' ' + cls : ''}" style="background:${WQ_P[k].bg}">${WQ_P[k].i}</i>`;
const wqH = v => (Math.round(v * 10) / 10).toString();

function wqHTML(name){
  return `<div class="wqx" role="img" aria-label="${name}">
<div class="wqst0"><div class="wqpg"><div class="wqbg"><i></i><i></i><i></i><i></i></div>
<div class="wqapp">
<header class="wqhd"><div class="wqbr"><i class="wqlg">${wqI('logo')}</i><div><b>Tidemark 2</b><small>Harbor Studio</small></div></div>
<nav class="wqnav"><i class="wqind"></i>${['Timeline', 'Projects', 'Tasks', 'Team', 'Settings'].map(n => `<button data-a="go" data-p="${n.toLowerCase()}">${n}</button>`).join('')}</nav>
<label class="wqsr">${wqI('search')}<span class="wqin"><input type="text" placeholder="Search" aria-label="Search tasks"></span></label>
<button class="wqib wqbell" data-a="bell">${wqI('bell')}<em>2</em></button><button class="wqib" data-a="theme">${wqI('sun')}</button>
<button class="wqplus" data-a="toast" data-m="New task · Launch email">${wqI('plus', 2.2)}</button><i class="wqav wqme" style="background:#f7c7a2">MO</i>
<div class="wqdrop"></div></header>
<div class="wqmain"><div class="wqpages"></div></div>
</div>
<div class="wqtoast"></div>
<div class="wqcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#fff" stroke="#0b1a22" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="wqbar2"><b>Tidemark 2 · Timeline</b><button type="button" data-wq="zoom">放大</button><button type="button" data-wq="auto" class="on">自動示範</button></div>
<p class="wqhint">按住 Launch email 任何一條拖左右：另外兩條會跟著走，放開後全站顏色、Forecast、Up next、Tasks、Team、Projects 都一起更新｜上方切頁、太陽鈕換亮色、‹ › 換週｜Tasks 可勾選、Start／Done、Board、Late only｜Team 點格子看當天工作</p></div>`;
}

let wqIO = null;
function initWqs(){
  if (!wqIO && 'IntersectionObserver' in window) wqIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.wqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.wqst0'), pg = q('.wqpg'), main = q('.wqmain'), pages = q('.wqpages'), cur = q('.wqcur'), toastEl = q('.wqtoast'), drop = q('.wqdrop');
    const S = {zoom: 0, scale: 1, auto: true, tok: 0, idle: 0, autoWas: 0, page: 'timeline', off: 2, wk: 0, view: 'list', late: 0, sel: ['aiko', 0], pv: 'detail', q: '', notes: 2, drag: null};
    const T = [
      {id: 'copy', p: 'le', n: 'Copy', o: 'aiko', st: 'todo', k: 0}, {id: 'layout', p: 'le', n: 'Layout', o: 'jonas', st: 'todo', k: 1}, {id: 'review', p: 'le', n: 'Review', o: 'dev', st: 'todo', k: 2},
      {id: 'disc', p: 'wr', n: 'Discovery', o: 'maya', st: 'prog', ck: [2, 4], cm: 2, s: 6, e: 13}, {id: 'wire', p: 'wr', n: 'Wireframes', o: 'jonas', st: 'todo', ck: [0, 4], cm: 1, s: 14, e: 20},
      {id: 'vis', p: 'wr', n: 'Visual design', o: 'jonas', st: 'todo', ck: [0, 3], s: 21, e: 27}, {id: 'build', p: 'wr', n: 'Build', o: 'priya', st: 'todo', ck: [0, 4], hi: 1, s: 25, e: 32},
      {id: 'launch', p: 'wr', n: 'Launch', o: 'dev', st: 'todo', ck: [0, 3], s: 36, e: 39},
      {id: 'pflow', p: 'ba', n: 'Patient flow', o: 'jonas', st: 'done', ck: [3, 3], cm: 1, s: 4, e: 8}, {id: 'bapi', p: 'ba', n: 'Booking API', o: 'priya', st: 'prog', ck: [2, 4], cm: 2, hi: 1, s: 8, e: 13},
      {id: 'ios', p: 'ba', n: 'iOS screens', o: 'tomas', st: 'prog', ck: [1, 4], s: 12, e: 18}, {id: 'test', p: 'ba', n: 'Testing', o: 'dev', st: 'todo', ck: [0, 3], s: 19, e: 21},
      {id: 'audit', p: 'br', n: 'Audit', o: 'maya', st: 'done', s: 4, e: 6}, {id: 'logo', p: 'br', n: 'Logo routes', o: 'jonas', st: 'prog', ck: [1, 3], s: 12, e: 15},
      {id: 'guide', p: 'br', n: 'Guidelines', o: 'tomas', st: 'todo', ck: [0, 2], s: 18, e: 25},
      {id: 'head', p: 'sc', n: 'Headlines', o: 'aiko', st: 'prog', s: 4, e: 7}, {id: 'social', p: 'sc', n: 'Social posts', o: 'maya', st: 'todo', s: 14, e: 26}, {id: 'shoot', p: 'sc', n: 'Shoot', o: 'dev', st: 'todo', s: 11, e: 13}
    ];
    const LE = () => T.slice(0, 3);
    function sync(){ LE().forEach(t => { t.s = t.e = WQ_D[S.off + t.k]; }); }
    sync();
    const lateDays = () => S.off; /* 截止 Jan 13（第 2 個工作日），Review 落在 off+2 */
    const openT = () => T.filter(t => t.st !== 'done');
    const isLate = t => t.st !== 'done' && t.e < 11;
    function load(k){ const a = WQ_BASE[k].slice(); LE().forEach(t => { if (t.o === k) a[S.off + t.k] += 1; }); return a; }
    const wk5 = k => load(k).slice(0, 5).reduce((a, b) => a + b, 0);
    const now = () => performance.now() / 1000;
    function fit(){ const w = st.clientWidth || 360, s = S.zoom ? Math.max(.62, w / WQ.W) : w / WQ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (WQ.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / WQ.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (wqIO) wqIO.observe(x);
    let tt = 0; function toast(m){ toastEl.textContent = m; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); }

    /* ---------- Timeline ---------- */
    function forecastHTML(){ const d = WQ_D[S.off + 2]; return `<div class="wqfc"><i class="wqrings"></i><div class="wqfh">${wqI('cal')}<span>Forecast</span><button data-a="go" data-p="projects">${wqI('arr', 2)}</button></div>
<b class="wqfn" data-v="${d}">${d}</b><p>January<br><span class="wqfw">${WQ_WDL[S.off + 2]}</span></p><button class="wqdue" data-a="go" data-p="projects">${wqI('flag')}<span>Due Jan 13</span>${wqI('chev')}</button></div>`; }
    const badge = () => S.off > 0 ? `<em class="wqbd late">${S.off} day${S.off > 1 ? 's' : ''} past target</em>` : `<em class="wqbd ok">On time</em>`;
    function ganttHTML(){
      const dd = WQ_D.slice(S.wk * 5, S.wk * 5 + 5);
      return `<div class="wqcard wqle"><div class="wqch"><i class="wqsq"></i><h3>Launch email</h3><span class="wqbdw">${badge()}</span>
<div class="wqrng"><button data-a="wk" data-d="-1">${wqI('chevl', 2)}</button><span>Jan ${dd[0]} – ${dd[4]}${wqI('down', 2)}</span><button data-a="wk" data-d="1">${wqI('chev', 2)}</button></div></div>
<div class="wqgh"><span>Assignee</span>${dd.map((d, i) => `<span class="${S.wk === 0 && i === 0 ? 'td' : ''}${S.wk === 0 && i === 2 ? ' du' : ''}">${WQ_WD[i]} <b>${d}</b></span>`).join('')}</div>
<div class="wqgb">${['aiko', 'jonas', 'dev'].map((k, r) => `<div class="wqga" style="top:${r * WQ.ROW}px">${wqAv(k)}<span>${WQ_P[k].s}</span></div>`).join('')}
<div class="wqlanes">${S.wk === 0 ? '<i class="wqtoday"></i><i class="wqdueln"><b></b></i>' : ''}${[1, 2].map(r => `<i class="wqhl" style="top:${r * WQ.ROW}px"></i>`).join('')}${[1, 2, 3, 4].map(c => `<i class="wqvl" style="left:${c * WQ.COL}px"></i>`).join('')}
${[0, 1, 2].map(k => `<i class="wqgo" data-k="${k}" style="top:${k * WQ.ROW + 12}px"></i>`).join('')}
<svg class="wqcn" width="690" height="207"><path/><path/></svg>
${LE().map(t => `<button class="wqbar" data-k="${t.k}" style="top:${t.k * WQ.ROW + 12}px">${t.n}</button>`).join('')}</div></div>
<div class="wqgf"><span class="wqgfl">${wqI('link')}<span>Drag to move linked tasks</span></span><button data-a="toast" data-m="New task in Launch email">${wqI('plus', 2.2)}Add task</button></div></div>`;
    }
    function opHTML(){
      const X = d => 190 + (d - 1) / 40 * 330;
      return `<div class="wqcard wqop"><div class="wqch"><h3>Other projects</h3><button class="wqva" data-a="go" data-p="projects">View all ${wqI('arr', 2)}</button></div>
<div class="wqoph"><span>Project</span><span style="left:${X(4)}px">Jan 4</span><span style="left:${X(18)}px">Jan 18</span><span style="left:${X(32)}px">Feb 1</span><span class="r">Forecast</span></div>
${['wr', 'ba', 'br', 'sc'].map(p => { const ts = T.filter(t => t.p === p), f = Math.max(...ts.map(t => t.e));
  return `<button class="wqopr" data-a="toast" data-m="${WQ_PJ[p].n} · forecast ${wqFd(f)}"><span class="wqopn"><i style="background:${WQ_PJ[p].c}"></i>${WQ_PJ[p].n}</span>
<span class="wqopt">${[4, 18, 32].map(d => `<i class="gx" style="left:${X(d) - 190}px"></i>`).join('')}<i class="now" style="left:${X(11) - 190}px"></i>${ts.map((t, i) => `<i class="b${t.st === 'done' ? ' h' : ''}" style="left:${X(t.s) - 190}px;width:${Math.max(14, X(t.e + 1) - X(t.s) - 3)}px;top:${i % 2 ? 26 : 8}px;--c:${WQ_PJ[p].c}"></i>`).join('')}</span>
<span class="wqopf">${wqFd(f)}${wqI('chev', 2)}</span></button>`; }).join('')}</div>`;
    }
    function tlHTML(){
      return `<div class="wqcard wqtl"><div class="wqch"><h3>Team load</h3><button class="wqva" data-a="go" data-p="team">View team ${wqI('arr', 2)}</button></div>
<div class="wqtlh">${wqI('clock')}<span>Workdays</span><span class="d">MoTu WeTh Fr</span><span class="r">Hours</span></div>
${WQ_PO.map(k => { const a = load(k).slice(0, 5), cap = WQ_P[k].cap; return `<button class="wqtlr" data-a="person" data-k="${k}">${wqAv(k)}<span class="n">${WQ_P[k].s}</span><span class="dots">${a.map(h => `<i><b style="width:${h ? Math.max(3, Math.min(1, h / cap) * 18) : 0}px"></b></i>`).join('')}</span><span class="h"><b>${wqH(wk5(k))}</b> / ${cap * 5}h</span></button>`; }).join('')}</div>`;
    }
    function upnext(){ return openT().slice().sort((a, b) => a.e - b.e).slice(0, 6); }
    function dueTxt(t){ if (t.st === 'done') return 'Done · ' + wqFd(t.e); if (t.e < 11) return `<span class="lt">${11 - t.e}d late</span>`; if (t.e === 11) return 'Today'; return wqFd(t.e); }
    const stPill = t => t.st === 'prog' ? '<em class="wqsp p">In progress</em>' : t.st === 'done' ? '<em class="wqsp d">Done</em>' : '<em class="wqsp t">To do</em>';
    function unHTML(){
      return `<div class="wqcard wqun"><div class="wqch"><h3>Up next</h3><button class="wqva" data-a="go" data-p="tasks">All tasks ${wqI('arr', 2)}</button></div>
<div class="wqunh"><span>Task</span><span>Project</span><span>Owner</span><span>Status</span><span class="r">Due date</span></div><div class="wqunl">${unRows()}</div></div>`;
    }
    const unRows = () => upnext().map(t => `<div class="wqunr" data-id="${t.id}"><span class="t">${wqI('ccheck')}${t.n}</span><span class="p"><i style="background:${WQ_PJ[t.p].c}"></i>${WQ_PJ[t.p].n}</span><span class="o">${wqAv(t.o)}${WQ_P[t.o].n}</span><span>${stPill(t)}</span><span class="r">${dueTxt(t)}</span></div>`).join('');
    function pTimeline(){
      return `<div class="wqttl"><div><h1>Timeline</h1><p>Monday, January 11 · 5 projects · <em>${openT().length} open tasks</em></p></div>
<div class="wqtr"><button class="wqgb2" data-a="toast" data-m="Showing all 6 members">${wqI('sliders')}All members${wqI('down', 2)}</button><button class="wqgb2" data-a="toast" data-m="New project">${wqI('plus', 2)}New project</button></div></div>
<div class="wqr1">${forecastHTML()}${ganttHTML()}</div><div class="wqr2">${opHTML()}${tlHTML()}</div>${unHTML()}<i class="wqhatch a"></i><i class="wqhatch b"></i>`;
    }
    /* ---------- Tasks ---------- */
    function pTasks(){
      const open = openT().length, lt = T.filter(isLate).length;
      return `<div class="wqttl"><div><h1>Tasks</h1><p>${open} open of ${T.length} · <span class="lt">${lt} late</span></p></div>
<div class="wqseg"><button data-a="view" data-v="list" class="${S.view === 'list' ? 'on' : ''}">${wqI('list')}List</button><button data-a="view" data-v="board" class="${S.view === 'board' ? 'on' : ''}">${wqI('board')}Board</button><button data-a="toast" data-m="Calendar · January">${wqI('cal')}Calendar</button></div></div>
<div class="wqtb"><label class="wqts">${wqI('search')}<span class="wqin"><input type="text" placeholder="Search" aria-label="Search tasks" value="${S.q}"></span></label>
<button class="wqgb2" data-a="toast" data-m="Filters">${wqI('sliders')}Filters</button><button class="wqgb2${S.late ? ' on' : ''}" data-a="late">${wqI('warn')}Late only · ${lt}</button>
<button class="wqgb2" data-a="toast" data-m="Grouped by project">Group <b>Project</b>${wqI('down', 2)}</button><button class="wqgb2" data-a="toast" data-m="Bulk edit">${wqI('bulk')}Bulk edit</button><button class="wqgb2" data-a="toast" data-m="tasks.csv exported">${wqI('dl')}CSV</button></div>
<div class="wqcard wqtk">${S.view === 'list' ? tList() : tBoard()}</div>`;
    }
    const PX = d => (d - 3) / 37 * 210;
    function tList(){
      const vis = T.filter(t => (!S.late || isLate(t)) && (!S.q || t.n.toLowerCase().includes(S.q.toLowerCase())));
      return `<div class="wqtkh"><span>Task</span><span>Owner</span><span>Plan</span><span>Due ${wqI('back', 2)}</span><span></span></div>` + ['le', 'wr', 'ba', 'br', 'sc'].map(p => { const ts = vis.filter(t => t.p === p); if (!ts.length) return '';
        return `<div class="wqtkg"><i style="background:${WQ_PJ[p].c}"></i>${WQ_PJ[p].n}<em>${ts.length}</em></div>` + ts.map(t => `<div class="wqtkr${t.st === 'done' ? ' dn' : ''}" data-id="${t.id}">
<button class="wqcb" data-a="tick" data-id="${t.id}">${wqI('check', 2.6)}</button><div class="nm"><b>${t.n}${t.hi ? '<em class="hi">HIGH</em>' : ''}</b><small><i style="background:${WQ_PJ[t.p].c}"></i>${t.st === 'prog' ? 'In progress' : t.st === 'done' ? 'Done' : 'To do'}${t.ck ? ` <span>${wqI('box')}${t.st === 'done' ? t.ck[1] : t.ck[0]}/${t.ck[1]}</span>` : ''}${t.cm ? ` <span>${wqI('chat')}${t.cm}</span>` : ''}</small></div>
<span class="ow">${wqAv(t.o)}${WQ_P[t.o].s}</span><span class="pl"><i class="now" style="left:${PX(11)}px"></i><i class="wsg${t.st === 'done' ? ' h' : ''}" style="left:${PX(t.s)}px;width:${Math.max(6, PX(t.e + 1) - PX(t.s))}px;--c:${WQ_PJ[t.p].c}"></i></span>
<span class="du">${t.st === 'done' ? 'Done · ' + wqFd(t.e) : t.e < 11 ? `<span class="lt">${11 - t.e}d late</span>` : t.e === 11 ? 'Due today' : 'Due ' + wqFd(t.e)}</span>
${t.st === 'done' ? '<span></span>' : `<button class="wqact" data-a="adv" data-id="${t.id}">${t.st === 'prog' ? wqI('check', 2.2) + 'Done' : wqI('go', 2.2) + 'Start'}</button>`}</div>`).join(''); }).join('');
    }
    function tBoard(){
      return `<div class="wqbd3">${[['todo', 'To do'], ['prog', 'In progress'], ['done', 'Done']].map(([k, n]) => { const ts = T.filter(t => t.st === k && (!S.late || isLate(t)));
        return `<div class="wqcol"><h4>${n}<em>${ts.length}</em></h4>${ts.map(t => `<button class="wqkc" data-a="adv" data-id="${t.id}"><i style="background:${WQ_PJ[t.p].c}"></i><b>${t.n}</b><small>${WQ_PJ[t.p].n}</small><span>${wqAv(t.o)}${t.st === 'done' ? 'Done' : t.e < 11 ? `<em class="lt">${11 - t.e}d late</em>` : wqFd(t.e)}</span></button>`).join('')}</div>`; }).join('')}</div>`;
    }
    /* ---------- Team ---------- */
    function cellCls(h, cap){ if (!h) return 'e'; const r = h / cap; return r > 1.001 ? 'ov' : r >= .9 ? 'f' : r >= .55 ? 'l3' : r >= .3 ? 'l2' : 'l1'; }
    function dayTasks(k, i){
      const d = WQ_D[i], h = load(k)[i], le = LE().filter(t => t.o === k && t.e === d);
      const oth = openT().filter(t => t.p !== 'le' && t.o === k && ((t.s <= d && t.e >= d) || (t.e < 11 && i === 0)));
      const rest = Math.max(0, h - le.length), per = oth.length ? rest / oth.length : 0;
      return le.map(t => ({t, h: 1})).concat(oth.map(t => ({t, h: per})));
    }
    function pTeam(){
      const tot = WQ_PO.reduce((a, k) => a + wk5(k), 0), cap = WQ_PO.reduce((a, k) => a + WQ_P[k].cap * 5, 0);
      return `<div class="wqttl"><div><h1>Team</h1><p>6 people · ${wqH(tot)} of ${cap} h booked over the next 5 workdays</p></div><div class="wqtr"><button class="wqgb2" data-a="toast" data-m="Manage members">${wqI('usr')}Manage members</button></div></div>
<div class="wqcard wqhm"><div class="wqch"><div><h3>Next 10 workdays</h3><small>Booked hours per day. The warning icon marks days over capacity.</small></div><span class="wqlgd">Free<i class="e"></i><i class="l1"></i><i class="l3"></i><i class="f"></i><i class="ov"></i>Over</span></div>
<div class="wqhmg"><span class="wph">Person</span>${WQ_D.map((d, i) => `<span class="wdc${i === 0 ? ' td' : ''}">${WQ_WD[i % 5]}<b>${d}</b></span>`).join('')}
${WQ_PO.map(k => `<span class="wqpn">${wqAv(k)}<b>${WQ_P[k].s}</b><small>${WQ_P[k].cap}h day</small></span>` + load(k).map((h, i) => `<button class="wqcell ${cellCls(h, WQ_P[k].cap)}${S.sel[0] === k && S.sel[1] === i ? ' sel' : ''}" data-a="cell" data-k="${k}" data-i="${i}">${h ? (cellCls(h, WQ_P[k].cap) === 'ov' ? wqI('warn', 2.2) : '') + wqH(h) : ''}</button>`).join('')).join('')}</div>
<div class="wqdet">${detHTML()}</div></div>
<div class="wqpc2">${WQ_PO.map(k => { const ts = openT().filter(t => t.o === k), h = wk5(k), c = WQ_P[k].cap * 5;
  return `<div class="wqcard wqpc"><div class="hd">${wqAv(k, 'lg')}<div><b>${WQ_P[k].n}</b><small>${WQ_P[k].role === 'Content' ? 'Writer' : WQ_P[k].role}</small></div><span class="hr"><b>${wqH(h)}</b>/${c} h</span></div>
<div class="bar"><i style="width:${Math.min(100, h / c * 100).toFixed(1)}%"></i></div><p>${ts.length} open tasks</p><div class="chips">${ts.map(t => `<span><i style="background:${WQ_PJ[t.p].c}"></i>${t.n}</span>`).join('')}</div>
<button class="wqsot" data-a="go" data-p="timeline">Show on timeline ${wqI('go', 2)}</button></div>`; }).join('')}</div>`;
    }
    function detHTML(){
      const [k, i] = S.sel; if (!k) return '<p class="wqdet0">Pick a day to see what is booked.</p>';
      const h = load(k)[i], cap = WQ_P[k].cap, ts = dayTasks(k, i);
      return `<div class="wdh">${wqAv(k)}<div><b>${WQ_P[k].s} · ${WQ_WD[i % 5]} Jan ${WQ_D[i]}</b><small>${wqH(h)} of ${cap} h · ${h > cap ? `<span class="lt">${wqH(h - cap)} h over</span>` : wqH(cap - h) + ' h free'}</small></div><button data-a="cell" data-k="" data-i="0">${wqI('x', 2)}</button></div>
${ts.length ? ts.map(({t, h: th}) => `<div class="wdr"><i style="background:${WQ_PJ[t.p].c}"></i><div><b>${t.n}</b><small>${WQ_PJ[t.p].n} · ${wqFd(t.s)} – ${wqFd(t.e)}${t.e < 11 ? ' · <span class="lt">Carried over</span>' : ''}</small></div><span class="h">${wqH(th)} h</span><span class="b"><i style="width:${Math.min(100, th / cap * 100)}%;background:${WQ_PJ[t.p].c}"></i></span></div>`).join('') : '<p class="wqdet0">Nothing booked.</p>'}`;
    }
    /* ---------- Projects ---------- */
    function pProjects(){
      if (S.pv === 'list') return `<div class="wqttl"><div><h1>Projects</h1><p>5 projects · ${openT().length} open tasks</p></div><div class="wqtr"><button class="wqgb2" data-a="toast" data-m="New project">${wqI('plus', 2)}New project</button></div></div>
<div class="wqpl">${Object.keys(WQ_PJ).map(p => { const ts = T.filter(t => t.p === p), dn = ts.filter(t => t.st === 'done').length, f = Math.max(...ts.map(t => t.e)), lt = p === 'le' ? S.off > 0 : ts.some(isLate);
  return `<button class="wqcard wqpli" data-a="${p === 'le' ? 'pdet' : 'toast'}" data-m="${WQ_PJ[p].n}"><i class="sq" style="background:${WQ_PJ[p].c}"></i><b>${WQ_PJ[p].n}</b><small>Lead: ${WQ_P[WQ_PJ[p].lead].n}</small>
<span class="pr"><i style="width:${(dn / ts.length * 100).toFixed(0)}%;background:${WQ_PJ[p].c}"></i></span><span class="nm">${dn}/${ts.length} done</span><span class="wfc">${wqFd(f)}</span><em class="${lt ? 'late' : 'ok'}">${lt ? 'At risk' : 'On track'}</em></button>`; }).join('')}</div>`;
      const ts = LE(), dn = ts.filter(t => t.st === 'done').length, pr = ts.filter(t => t.st === 'prog').length, f = WQ_D[S.off + 2], C = 128;
      return `<button class="wqbk" data-a="plist">${wqI('back', 2)}All projects</button><em class="wqws">Harbor Studio</em>
<div class="wqttl pj"><div><h1>Launch email</h1><p>Lead: Maya Okafor · Jan ${WQ_D[S.off]} – Jan ${f}</p></div><div class="wqtr"><span class="wqon">${['aiko', 'jonas', 'dev'].map(k => wqAv(k)).join('')}<b>3 on it</b></span><button class="wqgb2" data-a="toast" data-m="Edit project">${wqI('edit')}Edit</button><button class="wqgb2 ac" data-a="toast" data-m="New task in Launch email">${wqI('plus', 2.2)}Add task</button></div></div>
<div class="wqpk"><div class="wqprog"><div class="h"><span>Progress</span><em class="${S.off ? 'late' : ''}">${S.off ? 'At risk' : 'On track'}</em></div><b class="pvl">${Math.round(dn / 3 * 100)}<small>%</small></b><div class="pb"><i style="width:${dn / 3 * 100}%"></i></div>
<p><i class="a"></i>${dn} done <i class="b"></i>${pr} in progress <i class="c"></i>${3 - dn - pr} to do</p></div>
<div class="wqcard wqkb"><span>Booked this week</span><b>3<small> h</small></b><p>Next five working days, across<br>3 people</p></div>
<div class="wqcard wqkb"><span>Forecast</span>${wqI('flag')}<b>Jan ${f}</b><p>Due Jan 13 · ${S.off ? `<span class="lt">${S.off} day${S.off > 1 ? 's' : ''} late</span>` : 'On time'}</p></div></div>
<div class="wqcard wqplan"><h3>Plan</h3><p>${wqI('cal')}Jan ${WQ_D[S.off]} – Jan ${f} · 3 days</p><div class="pg"><span class="ax">Jan 11</span><i class="now"></i>${ts.map(t => `<span class="pill${t.st === 'done' ? ' dn' : ''}" style="left:${(S.off + t.k) * C + 230}px;top:${t.k * 47 + 34}px">${wqAv(t.o)}${t.n}</span>`).join('')}
<span class="ship" style="left:${(S.off + 2) * C + 230}px">Ships Jan ${f} <i></i></span></div></div>
<div class="wqcard wqptl"><div class="wqch"><h3>Tasks</h3><button class="wqva2" data-a="toast" data-m="New task">${wqI('plus', 2)}Add</button></div>${ts.map(t => `<div class="r${t.st === 'done' ? ' dn' : ''}"><button class="wqcb" data-a="tick" data-id="${t.id}">${wqI('check', 2.6)}</button><div><b>${t.n}</b><small>${t.st === 'done' ? 'Done' : t.st === 'prog' ? 'In progress' : 'To do'} · ${wqFd(t.s)} – ${wqFd(t.e)}</small></div>${wqAv(t.o)}</div>`).join('')}</div>
<div class="wqcard wqppl"><div class="wqch"><h3>People</h3><small>Hours this week</small></div>${ts.map(t => `<div class="r">${wqAv(t.o, 'md')}<div><b>${WQ_P[t.o].n}</b><small>1 task · ${WQ_P[t.o].role}</small></div><span>1 <small>h</small></span></div>`).join('')}</div>`;
    }
    function pSettings(){
      return `<div class="wqttl"><div><h1>Settings</h1><p>Harbor Studio · Business plan</p></div></div>
<div class="wqcard wqset">${[['Workspace name', 'Harbor Studio'], ['Week starts on', 'Monday'], ['Working hours', '8 h / day · 6.4 h part-time'], ['Linked tasks', 'Move dependents together'], ['Theme', x.classList.contains('lt') ? 'Light' : 'Dark']].map(([a, b]) => `<button class="r" data-a="${a === 'Theme' ? 'theme' : 'toast'}" data-m="${a}"><span>${a}</span><b>${b}</b>${wqI('chev', 2)}</button>`).join('')}</div>`;
    }
    const PG = {timeline: pTimeline, tasks: pTasks, team: pTeam, projects: pProjects, settings: pSettings};
    function render(p){ pages.innerHTML = `<div class="wqpgc" data-p="${p}">${PG[p]()}</div>`; if (p === 'timeline') placeBars(true); bindInputs(); }
    function bindInputs(){ const i = q('.wqts input'); if (i) i.addEventListener('input', () => { manual(); S.q = i.value; const tk = q('.wqtk'); if (tk && S.view === 'list') tk.innerHTML = tList(); }); }
    /* ---- 導覽 ---- */
    function navInd(){ const b = q(`.wqnav [data-p="${S.page}"]`), n = q('.wqnav'), ind = q('.wqind'); qa('.wqnav button').forEach(z => z.classList.toggle('on', z === b)); ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; }
    let goT = 0;
    function go(p, b){
      if (b && b.closest('.wqnav')) { const r = document.createElement('i'); r.className = 'wqrip'; b.appendChild(r); setTimeout(() => r.remove(), 700); }
      if (p === S.page) { main.scrollTo({top: 0, behavior: 'smooth'}); return; }
      S.page = p; navInd(); q('.wqbar2 b').textContent = 'Tidemark 2 · ' + p[0].toUpperCase() + p.slice(1);
      const old = q('.wqpgc'); old.classList.add('out'); clearTimeout(goT);
      goT = setTimeout(() => { main.scrollTop = 0; render(p); const n = q('.wqpgc'); n.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.remove('in'))); }, 230);
    }
    /* ---- 甘特拖曳 ---- */
    const C = WQ.COL, BW = C - 12;
    let bx = [0, 0, 0];
    const barX = k => (S.off + k - S.wk * 5) * C + 6;
    function placeBars(snap){ qa('.wqbar').forEach(b => { const k = +b.dataset.k; bx[k] = barX(k); b.style.transform = `translateX(${bx[k]}px)`; }); drawCn(); }
    function drawCn(){
      const ps = qa('.wqcn path'); if (!ps.length) return;
      for (let k = 0; k < 2; k++) {
        const x1 = bx[k] + BW, y1 = k * WQ.ROW + 12 + 22, x2 = bx[k + 1], y2 = y1 + WQ.ROW, m = x1 + (x2 - x1) / 2, r = Math.min(8, Math.abs(x2 - x1) / 2, WQ.ROW / 2), s = x2 >= x1 ? 1 : -1;
        ps[k].setAttribute('d', `M${x1} ${y1}H${m - r * s}Q${m} ${y1} ${m} ${y1 + r}V${y2 - r}Q${m} ${y2} ${m + r * s} ${y2}H${x2}`);
      }
    }
    function dragStart(k){
      if (S.wk !== 0) return false; const bars = qa('.wqbar'); if (!bars.length) return false;
      S.drag = {k, base: S.off * C, pos: S.off * C, snap: S.off};
      bars.forEach(b => { b.style.transition = 'none'; b.classList.toggle('grab', +b.dataset.k === k); });
      q('.wqle').classList.add('dragging'); qa('.wqgo').forEach(g => g.classList.add('on'));
      dragTo(S.drag.pos); loop(); return true;
    }
    function dragTo(pos){
      const D = S.drag; if (!D) return; D.pos = Math.max(-C * .4, Math.min(2 * C + C * .4, pos));
      const sn = Math.max(0, Math.min(2, Math.round(D.pos / C)));
      if (sn !== D.snap) { D.snap = sn; q('.wqbdw').innerHTML = (sn > 0 ? `<em class="wqbd late">${sn} day${sn > 1 ? 's' : ''} past target</em>` : `<em class="wqbd ok">On time</em>`); }
      q('.wqgfl span').textContent = `Release for Jan ${WQ_D[sn + 2]} · 3 tasks`;
      qa('.wqgo').forEach(g => { g.style.transform = `translateX(${(sn + +g.dataset.k) * C + 6}px)`; });
    }
    let raf = 0;
    function loop(){ cancelAnimationFrame(raf); const D = S.drag; if (!D) return;
      qa('.wqbar').forEach(b => { const k = +b.dataset.k, tg = D.pos + k * C + 6, lag = Math.abs(k - D.k); bx[k] = lag ? bx[k] + (tg - bx[k]) * (lag === 1 ? .16 : .1) : tg; b.style.transform = `translateX(${bx[k]}px)`; });
      drawCn(); raf = requestAnimationFrame(loop); }
    function dragEnd(){
      const D = S.drag; if (!D) return; S.drag = null; cancelAnimationFrame(raf);
      const changed = D.snap !== S.off; S.off = D.snap; sync();
      const bars = qa('.wqbar'); bars.forEach(b => { b.classList.remove('grab'); b.style.transition = ''; const k = +b.dataset.k; b.style.transitionDelay = (Math.abs(k - D.k) * .05) + 's'; });
      requestAnimationFrame(() => { bars.forEach(b => { const k = +b.dataset.k; b.style.transform = `translateX(${barX(k)}px)`; }); });
      const t0 = performance.now(), from = bx.slice();
      const anim = () => { const u = Math.min(1, (performance.now() - t0) / 520), e = 1 - Math.pow(1 - u, 3); for (let k = 0; k < 3; k++) bx[k] = from[k] + (barX(k) - from[k]) * e; drawCn(); if (u < 1) requestAnimationFrame(anim); };
      requestAnimationFrame(anim);
      q('.wqle').classList.remove('dragging'); qa('.wqgo').forEach(g => g.classList.remove('on')); q('.wqgfl span').textContent = 'Drag to move linked tasks';
      if (changed) apply(true);
    }
    /* 放開後：主色、Forecast、通知、Up next、Team load 全部更新 */
    function apply(note){
      x.classList.toggle('cy', S.off === 0);
      q('.wqbdw') && (q('.wqbdw').innerHTML = badge());
      const fn = q('.wqfn'); if (fn) { const a = +fn.dataset.v, b = WQ_D[S.off + 2]; fn.dataset.v = b; tween(600, u => { fn.textContent = Math.round(a + (b - a) * u); }); const fw = q('.wqfw'); fw.classList.add('sw'); setTimeout(() => { fw.textContent = WQ_WDL[S.off + 2]; fw.classList.remove('sw'); }, 200); }
      const ul = q('.wqunl'); if (ul) { const pr = {}; qa('.wqunr').forEach(r => { pr[r.dataset.id] = r.getBoundingClientRect().top; }); ul.innerHTML = unRows();
        qa('.wqunr').forEach(r => { const o = pr[r.dataset.id], n = r.getBoundingClientRect().top; if (o == null) { r.animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], {duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)'}); } else if (Math.abs(o - n) > 1) r.animate([{transform: `translateY(${(o - n) / S.scale}px)`}, {transform: 'none'}], {duration: 560, easing: 'cubic-bezier(.3,1.2,.4,1)'}); }); }
      const tl = q('.wqtl'); if (tl) { tl.outerHTML = tlHTML(); }
      const ttl = q('.wqttl em'); if (ttl && S.page === 'timeline') ttl.textContent = openT().length + ' open tasks';
      if (note) { S.notes++; const e = q('.wqbell em'); e.textContent = S.notes; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); S.log.unshift(S.off ? `Launch email slipped · ${S.off} day${S.off > 1 ? 's' : ''} past target` : 'Launch email moved to Jan 11 · back on time'); }
    }
    S.log = ['Priya commented on Booking API', 'Headlines is 4 days late'];
    function tween(ms, fn){ const t0 = performance.now(); const f = () => { const u = Math.min(1, (performance.now() - t0) / ms); fn(1 - Math.pow(1 - u, 3)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    pages.addEventListener('pointerdown', e => { const b = e.target.closest('.wqbar'); if (!b) return; manual(); if (!dragStart(+b.dataset.k)) return; e.preventDefault(); S.drag.x0 = e.clientX; b.setPointerCapture && b.setPointerCapture(e.pointerId); });
    pages.addEventListener('pointermove', e => { if (!S.drag || S.drag.x0 == null) return; dragTo(S.drag.base + (e.clientX - S.drag.x0) / S.scale); });
    const upH = () => { if (S.drag && S.drag.x0 != null) dragEnd(); };
    pages.addEventListener('pointerup', upH); pages.addEventListener('pointercancel', upH);
    /* ---- 點擊 ---- */
    function act(a, b){
      if (a === 'go') return go(b.dataset.p, b);
      if (a === 'theme') { x.classList.toggle('lt'); const lt = x.classList.contains('lt'); qa('[data-a="theme"]').forEach(z => { if (z.classList.contains('wqib')) z.innerHTML = wqI(lt ? 'moon' : 'sun'); }); if (S.page === 'settings') render('settings'); return toast(lt ? 'Light theme' : 'Dark theme'); }
      if (a === 'bell') { if (drop.classList.toggle('on')) { drop.innerHTML = `<h4>Notifications</h4>${S.log.slice(0, 4).map((m, i) => `<p><i class="${i < S.notes - 2 ? 'nw' : ''}"></i>${m}</p>`).join('')}`; } return; }
      if (a === 'wk') { S.wk = Math.max(0, Math.min(1, S.wk + +b.dataset.d)); const g = q('.wqle'); g.outerHTML = ganttHTML(); placeBars(); return; }
      if (a === 'view') { S.view = b.dataset.v; return render('tasks'); }
      if (a === 'late') { S.late = !S.late; return render('tasks'); }
      if (a === 'tick' || a === 'adv') { const t = T.find(z => z.id === b.dataset.id); if (a === 'tick') t.st = t.st === 'done' ? 'todo' : 'done'; else t.st = t.st === 'todo' ? 'prog' : 'done';
        const y = main.scrollTop; render(S.page); main.scrollTop = y; const r = q(`[data-id="${t.id}"] .wqcb`) || q(`.wqcb[data-id="${t.id}"]`); if (r) r.animate([{transform: 'scale(.7)'}, {transform: 'scale(1.12)'}, {transform: 'none'}], {duration: 380}); return toast(`${t.n} · ${t.st === 'done' ? 'Done' : t.st === 'prog' ? 'In progress' : 'To do'}`); }
      if (a === 'cell') { S.sel = [b.dataset.k, +b.dataset.i]; qa('.wqcell').forEach(c => c.classList.toggle('sel', c.dataset.k === S.sel[0] && +c.dataset.i === S.sel[1])); const d = q('.wqdet'); d.innerHTML = detHTML(); d.animate([{opacity: .3, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 300}); return; }
      if (a === 'person') { S.sel = [b.dataset.k, 0]; return go('team'); }
      if (a === 'pdet') { S.pv = 'detail'; return render('projects'); }
      if (a === 'plist') { S.pv = 'list'; return render('projects'); }
      if (a === 'toast') return toast(b.dataset.m);
    }
    x.addEventListener('click', e => {
      if (e.target.closest('input')) return;
      const zb = e.target.closest('[data-wq]');
      if (zb) { if (zb.dataset.wq === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const b = e.target.closest('[data-a]'); if (!b || !pg.contains(b)) { drop.classList.remove('on'); return; } if (e.isTrusted) manual();
      if (b.dataset.a !== 'bell') drop.classList.remove('on'); act(b.dataset.a, b);
    });
    const hsr = q('.wqsr input'); hsr.addEventListener('keydown', e => { if (e.key === 'Enter') { S.q = hsr.value; go('tasks'); setTimeout(() => { const i = q('.wqts input'); if (i) i.value = S.q; const tk = q('.wqtk'); if (tk) tk.innerHTML = tList(); }, 260); } });
    hsr.addEventListener('focus', () => manual());
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on', 'down'); S.autoWas = 1; } }
    pg.addEventListener('touchstart', () => manual(), {passive: true});
    main.addEventListener('wheel', () => manual(), {passive: true});
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    const pgXY = (cx, cy) => { const p = pg.getBoundingClientRect(); return [(cx - p.left) / S.scale, (cy - p.top) / S.scale]; };
    function curXY(px, py, tk, ms){ cur.classList.add('on'); cur.style.transitionDuration = (ms || 700) + 'ms'; cur.style.transform = `translate(${px}px,${py}px)`; return sleep(ms || 700, tk); }
    function curTo(el, tk, fx, fy){ const r = el.getBoundingClientRect(); const [a, c] = pgXY(r.left + r.width * (fx || .5), r.top + r.height * (fy || .55)); return curXY(a, c, tk); }
    async function tap(sel, tk){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false; if (!(await curTo(el, tk))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); act(el.dataset.a, el); return sleep(300, tk); }
    async function scrollTo(y, tk){ main.scrollTo({top: y, behavior: 'smooth'}); return sleep(900, tk); }
    async function demoDrag(to, tk){
      const b = q('.wqbar[data-k="0"]'); if (!b) return false; if (!(await curTo(b, tk, .45))) return false;
      cur.classList.add('down'); dragStart(0); const from = S.off * C, r0 = b.getBoundingClientRect(), [sx, sy] = pgXY(r0.left + r0.width * .45, r0.top + r0.height * .55);
      await new Promise(res => tween(1300, u => { const p = from + (to * C - from) * u; dragTo(p); cur.style.transitionDuration = '0ms'; cur.style.transform = `translate(${sx + (p - from)}px,${sy}px)`; if (u >= 1) res(); }));
      if (!(await sleep(350, tk))) { dragEnd(); return false; } dragEnd(); cur.classList.remove('down'); return sleep(400, tk);
    }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return; const W = ms => sleep(ms, tk);
      while (tk === S.tok) {
        if (S.page !== 'timeline') { if (!(await tap('.wqnav [data-p="timeline"]', tk)) || !(await W(900))) return; }
        if (!(await W(900))) return;
        if (!(await curTo(q('.wqfc .wqfh button'), tk)) || !(await W(500))) return;
        if (!(await demoDrag(S.off ? 0 : 2, tk)) || !(await W(1500))) return;
        if (!(await curTo(q('.wqun'), tk, .5, .4)) || !(await W(900))) return;
        if (!(await tap('.wqnav [data-p="tasks"]', tk)) || !(await W(1400))) return;
        if (!(await scrollTo(260, tk)) || !(await W(700)) || !(await scrollTo(0, tk))) return;
        if (!(await tap('.wqnav [data-p="team"]', tk)) || !(await W(1000))) return;
        if (!(await tap(`.wqcell[data-k="aiko"][data-i="${S.off}"]`, tk)) || !(await W(1300))) return;
        if (!(await tap('.wqcell[data-k="jonas"][data-i="6"]', tk)) || !(await W(1300))) return;
        if (!(await tap('.wqnav [data-p="projects"]', tk)) || !(await W(1200))) return;
        if (!(await tap('.wqptl .wqcb[data-id="copy"]', tk)) || !(await W(1300))) return;
        if (!(await tap('.wqptl .wqcb[data-id="copy"]', tk)) || !(await W(700))) return;
        if (!(await tap('.wqnav [data-p="timeline"]', tk)) || !(await W(1000))) return;
        if (!(await demoDrag(S.off ? 0 : 2, tk)) || !(await W(1400))) return;
        if (!(await tap('.wqib[data-a="theme"]', tk)) || !(await W(1800))) return;
        if (!(await tap('.wqib[data-a="theme"]', tk)) || !(await W(800))) return;
      }
    }
    render('timeline'); navInd(); requestAnimationFrame(navInd); setTimeout(navInd, 400);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(navInd);
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    if (thumb) { let k = 0; const PS = ['timeline', 'timeline', 'tasks', 'team', 'projects'];
      setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % PS.length;
        if (k === 1) { if (dragStart(0)) { const from = S.off * C, to = S.off ? 0 : 2; tween(1000, u => { dragTo(from + (to * C - from) * u); if (u >= 1) setTimeout(dragEnd, 150); }); } }
        else go(PS[k]); }, 3000); }
    else setTimeout(() => demo(), 1500);
  });
}
