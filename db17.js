/* DB-17 Fernhill People overview（HR 人員總覽＋人員星座圖）
   淺薰衣草底的 HR 後台：左側藍色圖示軌＋白色區域面板（工作區切換、AREA People、導覽、Saved views、Online now、黃色 Q4 reviews 提醒卡）；
   頂部麵包屑＋大標、搜尋、日期週次、通知、藍色 Add person；四張 KPI（黃色 Headcount 主卡＋三張白卡，數字跑動、走勢線畫出）；
   中間深藍「People constellation」：CEO 在中心，四個部門星團在傾斜的橢圓軌道上 3D 公轉（前大後小），每團有主管、成員頭像與一群發光小點；
   滑過節點出現人物卡、拖曳可轉動軌道、部門晶片篩選（其他團變暗並把該團轉到前面）、Constellation／Org chart 切換成樹狀組織圖；
   底部 LIVE 動態輪播與 AVG SPAN／LAYERS／OUT TODAY；右欄 Engagement pulse 熱度格與 This week 名單。進場時整頁從 3D 傾斜飛平。
   設計尺寸 1440×900，以 --s 等比縮放。對外：pqHTML(name)、initPqs()。外觀在 style.css 的 .pqx。 */
const PQ = {W: 1440, H: 900};
const pqS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PQ_I = {
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.2 13.8a5.4 5.4 0 0 1 3.3 5.2"/>',
  tree: '<circle cx="12" cy="5.5" r="2.2"/><circle cx="6" cy="17.5" r="2.2"/><circle cx="18" cy="17.5" r="2.2"/><path d="M12 7.7v4.3M6 15.3V12h12v3.3"/>',
  bag: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.2"/><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3.5 12.5h17"/>',
  db: '<ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  help: '<circle cx="12" cy="12" r="8.2"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.8c0 1.6-2.2 2-2.2 3.4M12 16.8h.01"/>',
  grid: '<rect x="4.5" y="4.5" width="6" height="6" rx="1.4"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.4"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.4"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.4"/>',
  badge: '<rect x="5.5" y="3.5" width="13" height="17" rx="2.5"/><circle cx="12" cy="11" r="2.3"/><path d="M8.5 17a3.6 3.6 0 0 1 7 0M10 6.5h4"/>',
  rocket: '<path d="M13.5 15.5 8.5 10.5C10 6.5 13.5 4 19.5 4.5 20 10.5 17.5 14 13.5 15.5z"/><path d="M8.5 10.5 5 11l-1.5 3 4 .5M13.5 15.5 13 19l-3 1.5-.5-4"/><circle cx="15" cy="9" r="1.3"/>',
  search: '<circle cx="11" cy="11" r="6.3"/><path d="m16 16 4 4"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  add: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 8v6M15 11h6"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  exit: '<path d="M10 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h4"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  up: '<path d="M7 17 17 7M9 7h8v8"/>', down: '<path d="M7 7l10 10M17 9v8H9"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-25 12 12)"/>',
  spark: '<path d="M12 3.5l1.7 5.3 5.3 1.7-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7z"/><path d="M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  plane: '<path d="M21 4 3 11l7 2.5L12.5 21z"/><path d="M10 13.5 21 4"/>',
  cake: '<path d="M4.5 20h15v-7a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 13z"/><path d="M4.5 15.5c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 1.5-.8 1.5-.8M9 11.5V9M15 11.5V9M9 6.5v.01M15 6.5v.01"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  updown: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>'
};
const pqI = (k, w) => pqS(PQ_I[k], w);
/* 線條插畫風頭像（黑色線稿＋粉彩底），i 決定髮型與配件 */
const PQ_BG = ['#fde7c8', '#dfe6ff', '#ffe0e6', '#d9f3ea', '#fff1b8', '#e9e0ff', '#dff1ff', '#f3f3f3'];
function pqFaceSVG(i, bg){
  const h = i % 6, gl = i % 5 === 1, bd = i % 7 === 3, c = bg || PQ_BG[i % PQ_BG.length];
  const hair = [
    '<path d="M12.6 16.2c-.4-5.3 3-8.4 7.4-8.4 4.6 0 7.8 3 7.4 8.2-1.3-2.4-3.3-3.6-5.6-3.8-1.4 1.4-4.6 2.1-7.2 1.6z" fill="#111"/>',
    '<circle cx="20" cy="6.6" r="2.9" fill="#111"/><path d="M12.6 16.5c-.2-5.2 3.1-8 7.4-8s7.6 2.8 7.4 8c-2.2-2.8-5-3.9-7.4-3.9s-5.2 1.1-7.4 3.9z" fill="#111"/>',
    '<path d="M12.4 22.5c-1.4-8.3.8-14.6 7.6-14.6s9 6.3 7.6 14.6l-1.6.4c.3-3.3.1-6.7-1.6-8.3-1.4 1.2-5 2.2-8.6 1.6-.6 2-.3 4.6.1 6.6z" fill="#111"/>',
    '<g fill="#111"><circle cx="14" cy="12" r="2.4"/><circle cx="17" cy="9.6" r="2.5"/><circle cx="20.5" cy="8.8" r="2.6"/><circle cx="24" cy="9.8" r="2.5"/><circle cx="26.3" cy="12.4" r="2.3"/><circle cx="13.2" cy="15" r="1.8"/><circle cx="27" cy="15.2" r="1.8"/></g>',
    '<path d="M13 14.6c.6-4 3.3-6.4 7-6.4s6.5 2.4 7 6.4" fill="none" stroke="#111" stroke-width="1.4"/><path d="M13 14.4c2-1 3.6-2.6 4.4-4.4 1.6 2 5.4 3.6 9.6 4.2" fill="none" stroke="#111" stroke-width="1.4"/>',
    '<path d="M12.6 16.6c-.6-5.4 2.8-8.8 7.6-8.8 4 0 7.6 2.4 7.4 7.4-3.2-.4-6.8-1.9-8.6-4.2-.9 2.6-3.6 4.6-6.4 5.6z" fill="#111"/>'
  ][h];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="${c}"/>
<path d="M8 40c.8-7 5.6-10.8 12-10.8S31.2 33 32 40" fill="#fff" stroke="#111" stroke-width="1.4"/><path d="M17.4 26.4v3.4c1.6 1.2 3.6 1.2 5.2 0v-3.4" fill="#fff" stroke="#111" stroke-width="1.3"/>
<path d="M13.2 16.8c0-4.6 3-7.6 6.8-7.6s6.8 3 6.8 7.6c0 5.2-3 9-6.8 9s-6.8-3.8-6.8-9z" fill="#fff" stroke="#111" stroke-width="1.4"/>${hair}
<circle cx="17.4" cy="18.4" r=".95" fill="#111"/><circle cx="22.6" cy="18.4" r=".95" fill="#111"/><path d="M18.4 22.4q1.6 1.2 3.2 0" fill="none" stroke="#111" stroke-width="1.1" stroke-linecap="round"/>
${gl ? '<g fill="none" stroke="#111" stroke-width="1.1"><circle cx="17.3" cy="18.4" r="2.3"/><circle cx="22.7" cy="18.4" r="2.3"/><path d="M19.6 18.4h.8"/></g>' : ''}${bd ? '<path d="M14.6 21.2c.6 3.6 2.8 5.2 5.4 5.2s4.8-1.6 5.4-5.2c-1.6 1.4-3.4 1.2-5.4 1.2s-3.8.2-5.4-1.2z" fill="#111"/>' : ''}</svg>`;
}
const pqFace = (i, cls, bg) => `<i class="pqfc${cls ? ' ' + cls : ''}">${pqFaceSVG(i, bg)}</i>`;
/* 部門與人員 */
const PQ_T = [
  {k: 'eng', n: 'Engineering', lab: 'Engineering', c: '#5b7cff', cnt: 46, lead: ['Sofia Marin', 'VP Engineering', 2], ppl: [['Ada Mensah', 'Product Engineer', 8], ['Jonas Weber', 'Staff Engineer', 13], ['Mei Chen', 'Platform Lead', 4]]},
  {k: 'prd', n: 'Product', lab: 'Product & Design', c: '#a78bfa', cnt: 18, lead: ['Kenji Watanabe', 'Head of Product & Design', 9], ppl: [['Aiko Tanaka', 'Principal Designer', 14], ['Lucas Moreau', 'Product Manager', 5], ['Nia Brooks', 'UX Researcher', 20]]},
  {k: 'gtm', n: 'Go-to-market', lab: 'Go-to-market', c: '#ff8a3d', cnt: 34, lead: ['Marcus Bell', 'VP Sales', 3], ppl: [['Pablo Ruiz', 'Sales EM', 11], ['Hana Kim', 'Marketing Lead', 16], ['Omar Haddad', 'Account Exec', 7]]},
  {k: 'ops', n: 'Operations', lab: 'Operations', c: '#2dd4bf', cnt: 21, lead: ['Priya Raman', 'Head of People Ops', 1], ppl: [['Leila Haddad', 'IT & Workplace', 12], ['Daniel Okoro', 'People Partner', 6], ['Freya Holm', 'Finance Ops', 19]]}
];
const PQ_CEO = ['Maya Lindqvist', 'Chief Executive', 10];
const PQ_FN = ['Alex', 'Sam', 'Noor', 'Iris', 'Theo', 'Zara', 'Eli', 'Rosa', 'Kai', 'Lena', 'Ravi', 'Ines', 'Tomás', 'Yuki', 'Ola', 'Ben', 'Amara', 'Felix', 'Lior', 'Mina'];
const PQ_LN = ['Novak', 'Silva', 'Ahmed', 'Larsen', 'Park', 'Dubois', 'Costa', 'Ito', 'Okafor', 'Varga', 'Reyes', 'Fischer', 'Sato', 'Nair', 'Berg'];
const PQ_ROLE = {eng: ['Engineer', 'Backend Engineer', 'Frontend Engineer', 'SRE', 'QA Engineer', 'Data Engineer'], prd: ['Product Designer', 'PM', 'Design Ops'], gtm: ['AE', 'SDR', 'CSM', 'Marketer', 'Partnerships'], ops: ['Recruiter', 'Finance', 'Legal', 'IT Support']};
const PQ_LIVE = [[1, 'Priya Raman', 'closed all Q4 reviews'], [8, 'Ada Mensah', 'accepted her offer · Product Eng'], [11, 'Pablo Ruiz', 'added 3 people to Go-to-market'], [12, 'Leila Haddad', 'finished laptop setup for Ada'], [9, 'Kenji Watanabe', 'opened a Design role']];
const pqF = n => Math.round(n).toLocaleString('en-US');
function pqSpark(vals, w, h, col, ring){
  const mn = Math.min(...vals), mx = Math.max(...vals), X = i => 3 + i / (vals.length - 1) * (w - 9), Y = v => h - 4 - (v - mn) / (mx - mn || 1) * (h - 10);
  const d = vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''), e = [X(vals.length - 1), Y(vals[vals.length - 1])];
  return `<svg class="pqsp" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path class="pqdl" pathLength="1" d="${d}" stroke="${col}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${ring ? `<circle class="pqed" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="3.6" fill="${ring}" stroke="${col}" stroke-width="1.8"/>` : ''}</svg>`;
}
const pqN = (v, f) => `<b class="pqn" data-nv="${v}" data-f="${f}">${f === 'd1' ? v.toFixed(1) : pqF(v)}</b>`;

function pqHTML(name){
  const kpi = (cls, ic, lab, v, f, unit, chip, down, sub, sp, col) => `<div class="pqk ${cls}"><div class="pqkh"><i class="pqki">${pqI(ic)}</i><span>${lab}</span><em class="${down ? 'dn' : ''}">${pqI(down ? 'down' : 'up', 2.2)}${chip}</em></div>
<div class="pqkv">${pqN(v, f)}${unit ? `<small>${unit}</small>` : ''}</div><p>${sub}</p><div class="pqks">${pqSpark(sp, 92, 40, col, cls === 'hd' ? '#ffd65a' : '#fff')}</div></div>`;
  const ENG = [[6, 6, 7, 6, 7, 8, 7, 8, 8, 9], [7, 8, 8, 7, 8, 8, 9, 8, 9, 9], [5, 6, 5, 6, 6, 7, 6, 7, 7, 8], [6, 5, 6, 6, 7, 6, 7, 7, 8, 8]];
  const week = [[8, 'Ada Mensah', 'Joins Product Eng', 'plane', 'Starts Mon', 'bl'], [11, 'Pablo Ruiz', 'Joins Sales · EM', 'plane', 'Starts Mon', 'bl'], [14, 'Aiko Tanaka', '5 years at Fernhill', 'cake', 'Wed', 'yl'], [17, 'Oliver Grant', '3 years at Fernhill', 'cake', 'Thu', 'yl'], [15, 'Clara Jensen', 'Probation review due', 'cal', 'Fri', 'gy'], [19, 'Freya Holm', '1 year at Fernhill', 'cake', 'Sat', 'yl']];
  return `<div class="pqx" role="img" aria-label="${name}">
<div class="pqst0"><div class="pqpg"><div class="pqcam">
<nav class="pqrail"><i class="pqlogo"><svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6" fill="#ffd23f"/><circle cx="9" cy="10.5" r="1.4" fill="#111"/><circle cx="15" cy="10.5" r="1.4" fill="#111"/><path d="M8 14.2q4 3.6 8 0" stroke="#111" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg></i>
<button class="on" data-a="toast" data-m="People">${pqI('users')}</button><button data-a="toast" data-m="Growth">${pqI('tree')}</button><button data-a="toast" data-m="Hiring">${pqI('bag')}</button><button data-a="toast" data-m="Records">${pqI('db')}</button>
<span class="pqfl"></span><button data-a="toast" data-m="Preferences">${pqI('sliders')}</button><button data-a="toast" data-m="Help center">${pqI('help')}</button>${pqFace(10, 'me', '#ffffff')}</nav>
<aside class="pqside"><div class="pqws"><i>FL</i><div><b>Fernhill Labs</b><small>Roster · Business plan</small></div>${pqI('updown')}</div>
<p class="pqarea">Area</p><h2>People</h2><p class="pqsub">120 teammates · 4 departments</p>
<button class="pqni on" data-a="toast" data-m="Overview">${pqI('grid')}<span>Overview</span></button><button class="pqni" data-a="toast" data-m="Directory · 120 people">${pqI('badge')}<span>Directory</span><em>120</em></button><button class="pqni" data-a="view" data-v="org">${pqI('tree')}<span>Org chart</span></button><button class="pqni" data-a="toast" data-m="12 teams">${pqI('users')}<span>Teams</span><em>12</em></button><button class="pqni" data-a="toast" data-m="7 people onboarding">${pqI('rocket')}<span>Onboarding</span><em>7</em></button>
<p class="pqsec">Saved views</p>${[['Managers', 16, '#2f45ff'], ['Remote crew', 41, '#13a36e'], ['On probation', 5, '#ff7a2f']].map(([n, c, k]) => `<button class="pqsv" data-a="toast" data-m="${n} · ${c}"><i style="background:${k}"></i><span>${n}</span><em>${c}</em></button>`).join('')}
<p class="pqsec">Online now · 84</p>${[[6, 'Daniel Okoro', 'Reviewing headcount plan', 'g'], [1, 'Priya Raman', 'In a meeting · until 11:30', 'o'], [12, 'Leila Haddad', 'Setting up Ada’s laptop', 'g']].map(([f, n, s, d]) => `<div class="pqon">${pqFace(f)}<i class="${d}"></i><div><b>${n}</b><small>${s}</small></div></div>`).join('')}
<div class="pqq4"><div class="pqq4h"><b>Q4 reviews</b><em>Due Nov 20</em></div><small>77 of 120 submitted</small><div class="pqbar"><i></i></div><div class="pqq4f"><span class="pqst">${[3, 5, 13].map(f => pqFace(f)).join('')}<i>13</i></span><button data-a="nudge">Nudge</button></div></div></aside>
<main class="pqmain">
<header class="pqhd"><div><p class="pqcr">Fernhill Labs <span>›</span> People <span>›</span> <b>Overview</b></p><h1>People overview</h1></div>
<label class="pqsr">${pqI('search')}<span class="pqin"><input type="text" placeholder="Search people, roles…" aria-label="Search people"></span><kbd>⌘K</kbd></label>
<span class="pqdate"><i></i>Mon, Oct 26 <small>· Week 44</small></span><button class="pqbell" data-a="toast" data-m="2 offers signed · 1 probation review">${pqI('bell')}<i></i></button><button class="pqadd" data-a="add">${pqI('add', 2)}Add person</button></header>
<div class="pqkr">${kpi('hd', 'users', 'Headcount', 120, 'i', '', '5.3%', 0, '+6 this quarter', [96, 99, 103, 104, 108, 111, 114, 120], '#151515')}
${kpi('', 'add', 'New hires · 30 days', 7, 'i', '', '2×', 0, '3 starting Monday', [3, 5, 4, 6, 4, 7, 5, 8, 6, 9], '#2f45ff')}
${kpi('', 'clock', 'Average tenure', 2.8, 'd1', 'yrs', '12%', 0, '+0.3 yrs YoY', [2.2, 2.3, 2.35, 2.45, 2.5, 2.6, 2.65, 2.8], '#2f45ff')}
${kpi('', 'exit', 'Attrition · 12 months', 6.8, 'd1', '%', '1.2 pts', 1, '−1.2 pts vs last year', [8.6, 8.4, 8.1, 7.9, 7.6, 7.3, 7.1, 6.8], '#13a36e')}</div>
<section class="pqcon"><canvas width="1616" height="1300"></canvas>
<div class="pqch"><div><p class="pqlv"><i></i>Live org graph</p><h3>People constellation</h3><small>120 teammates · hover a node, drag to orbit</small></div>
<div class="pqtg"><button class="on" data-a="view" data-v="con">${pqI('orbit')}Constellation</button><button data-a="view" data-v="org">${pqI('tree')}Org chart</button></div></div>
<div class="pqchips"><button class="on" data-a="flt" data-i="-1"><i class="all"></i>All<em>120</em></button>${PQ_T.map((t, i) => `<button data-a="flt" data-i="${i}"><i style="background:${t.c}"></i>${t.n}<em>${t.cnt}</em></button>`).join('')}</div>
<div class="pqtip"></div>
<div class="pqlive"><em>LIVE</em><span class="pqlt">${pqFace(1)}<b>Priya Raman</b> closed all Q4 reviews</span></div>
<div class="pqstat"><div><small>Avg span</small><b>5.6</b></div><div><small>Layers</small><b>4</b></div><div><small>Out today</small><b>6</b></div></div></section>
<section class="pqcard pqeng"><div class="pqcrh"><div><h3>Engagement pulse</h3><small>Weekly survey · last 10 weeks</small></div><div class="pqnps"><b>+42</b><small>eNPS ▲ 6</small></div></div>
<div class="pqhm">${['Engineering', 'Product', 'GTM', 'Operations'].map((r, i) => `<span>${r}</span>${ENG[i].map((v, j) => `<i data-r="${r}" data-w="${35 + j}" data-v="${v}" style="--l:${((v - 4) / 5).toFixed(2)};--d:${((i * 10 + j) * .012).toFixed(3)}s"></i>`).join('')}`).join('')}</div>
<div class="pqhl"><span>W35</span><span class="lg">Low${[.1, .35, .6, .85, 1].map(l => `<i style="--l:${l}"></i>`).join('')}High</span><span>W44</span></div><div class="pqhtip"></div></section>
<section class="pqcard pqwk"><div class="pqcrh"><div><h3>This week</h3><small>Joiners, milestones &amp; reviews</small></div><i class="pqspk">${pqI('spark')}</i></div>
<div class="pqwl">${week.map(([f, n, s, ic, c, k], i) => `<button class="pqwr" data-a="who" data-n="${n}" style="--d:${(i * .06).toFixed(2)}s">${pqFace(f)}<div><b>${n}</b><small>${s}</small></div><em class="${k}">${pqI(ic)}${c}</em></button>`).join('')}</div></section>
</main>
<div class="pqtoast"></div>
<div class="pqcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#ff7a2f" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div></div>
<div class="pqbar2"><b>Fernhill People overview</b><button type="button" data-pq="intro">重播進場</button><button type="button" data-pq="zoom">放大</button><button type="button" data-pq="auto" class="on">自動示範</button></div>
<p class="pqhint">星座圖：滑過節點看人物卡、按住左右拖曳轉動軌道、部門晶片篩選、右上切 Org chart｜搜尋輸入名字（例如 Ada）會在圖上點亮｜Engagement 格子滑過看分數｜Q4 reviews 按 Nudge｜Add person</p></div>`;
}

/* ---------- 控制 ---------- */
let pqIO = null;
function initPqs(){
  if (!pqIO && 'IntersectionObserver' in window) pqIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.pqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.pqst0'), pg = q('.pqpg'), cam = q('.pqcam'), cv = q('.pqcon canvas'), ctx = cv.getContext('2d'), tip = q('.pqtip'), cur = q('.pqcur'), toastEl = q('.pqtoast');
    const S = {zoom: 0, scale: 1, auto: true, tok: 0, idle: 0, autoWas: 0, ang: -.35, vel: 0, tgt: null, focus: -1, mode: 0, modeT: 0, hov: null, drag: null, find: null, live: 0};
    const now = () => performance.now() / 1000;
    function fit(){ const w = st.clientWidth || 360, s = S.zoom ? Math.max(.62, w / PQ.W) : w / PQ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (PQ.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / PQ.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (pqIO) pqIO.observe(x);
    let tt = 0; function toast(m){ toastEl.textContent = m; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); }
    /* ---- 星座資料 ---- */
    const imgs = {}; const img = (f, bg) => { const k = f + (bg || ''); if (!imgs[k]) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pqFaceSVG(f, bg)); imgs[k] = im; } return imgs[k]; };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
    const N = []; const ceo = {t: -1, kind: 'ceo', name: PQ_CEO[0], role: PQ_CEO[1], f: PQ_CEO[2], ox: 0, oy: 0, oz: 0};
    N.push(ceo);
    PQ_T.forEach((t, ti) => {
      const R = ti === 0 ? 78 : ti === 2 ? 70 : 54;
      N.push({t: ti, kind: 'lead', name: t.lead[0], role: t.lead[1], f: t.lead[2], ox: 0, oy: 0, oz: 0, oi: 0});
      t.ppl.forEach((p, k) => { const a = k / 3 * 6.283 + ti; N.push({t: ti, kind: 'av', name: p[0], role: p[1], f: p[2], ox: Math.cos(a) * R * .55, oy: Math.sin(a) * R * .42, oz: Math.sin(a * 1.7) * .4, oi: k + 1}); });
      for (let k = 0; k < t.cnt - 4; k++) N.push({t: ti, kind: 'dot', name: PQ_FN[Math.floor(rnd() * PQ_FN.length)] + ' ' + PQ_LN[Math.floor(rnd() * PQ_LN.length)], role: PQ_ROLE[t.k][Math.floor(rnd() * PQ_ROLE[t.k].length)], f: Math.floor(rnd() * 21),
        ox: gauss() * R * 1.55, oy: gauss() * R * 1.05, oz: gauss() * .7, ph: rnd() * 6.28, oi: k + 4, tw: rnd()});
    });
    /* 組織圖位置 */
    const W = 808, H = 650, CX = 404, CY = 372;
    function orgPos(n){
      if (n.kind === 'ceo') return [CX, 168];
      const lx = 112 + n.t * 195;
      if (n.kind === 'lead') return [lx, 270];
      if (n.kind === 'av') return [lx - 52 + (n.oi - 1) * 52, 342];
      const k = n.oi - 4, col = k % 9, row = Math.floor(k / 9); return [lx - 72 + col * 18, 392 + row * 18];
    }
    N.forEach(n => { n.org = orgPos(n); });
    const sprites = {}; function glow(col){ if (sprites[col]) return sprites[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col); gr.addColorStop(.25, col + 'aa'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sprites[col] = c); }
    function clusterPos(ti, t){ const th = S.ang + ti * Math.PI / 2, z = Math.sin(th); return {x: CX + Math.cos(th) * 262, y: CY + 8 + z * 118, z, s: 1 + z * .2}; }
    /* ---- 繪製 ---- */
    function draw(t){
      ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, W, H);
      const m = S.mode, ease = m * m * (3 - 2 * m);
      const C = PQ_T.map((_, i) => clusterPos(i, t));
      /* 軌道虛線 */
      ctx.globalAlpha = .16 * (1 - ease); ctx.strokeStyle = '#9fb0ff'; ctx.setLineDash([2, 6]); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(CX, CY + 8, 262, 118, 0, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = .1 * (1 - ease); ctx.beginPath(); ctx.ellipse(CX, CY + 8, 150, 62, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      /* 節點位置 */
      N.forEach(n => {
        let x, y, s, z;
        if (n.kind === 'ceo') { x = CX; y = CY - 6; s = 1; z = 0; }
        else { const c = C[n.t], wob = n.ph != null ? Math.sin(t * .8 + n.ph) * 3 : 0; x = c.x + (n.ox + wob) * c.s; y = c.y + (n.oy + (n.ph != null ? Math.cos(t * .7 + n.ph) * 2 : 0)) * c.s * .9; s = c.s * (1 + n.oz * .12); z = c.z + n.oz * .3; }
        n.x = x + (n.org[0] - x) * ease; n.y = y + (n.org[1] - y) * ease; n.s = s + (1 - s) * ease; n.z = z * (1 - ease);
      });
      const al = n => S.focus < 0 || n.t === S.focus || n.kind === 'ceo' ? 1 : .14;
      /* 連線 */
      const leads = N.filter(n => n.kind === 'lead');
      leads.forEach(l => { ctx.globalAlpha = .4 * al(l); ctx.strokeStyle = '#b9c4ff'; ctx.lineWidth = 1; ctx.beginPath();
        if (ease > .5) { const my = (ceo.y + l.y) / 2; ctx.moveTo(ceo.x, ceo.y); ctx.lineTo(ceo.x, my); ctx.lineTo(l.x, my); ctx.lineTo(l.x, l.y); } else { ctx.moveTo(ceo.x, ceo.y); ctx.lineTo(l.x, l.y); } ctx.stroke(); });
      N.forEach(n => { if (n.kind !== 'av') return; const l = leads[n.t]; ctx.globalAlpha = .28 * al(n); ctx.strokeStyle = PQ_T[n.t].c; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(n.x, n.y); ctx.stroke(); });
      /* 依深度排序畫點 */
      const ord = N.slice().sort((a, b) => a.z - b.z);
      ord.forEach(n => {
        const a = al(n) * (n.intro == null ? 1 : n.intro), col = n.kind === 'ceo' ? '#ffd23f' : PQ_T[n.t].c, hv = S.hov === n || S.find === n;
        if (a <= 0) return;
        if (n.kind === 'dot') { const tw = .78 + .22 * Math.sin(t * 2 + n.tw * 9), r = (2.3 + n.tw * 1.5) * n.s * (hv ? 1.8 : 1);
          ctx.globalAlpha = a * .8 * tw * (.6 + .4 * (n.z + 1) / 2); ctx.drawImage(glow(col), n.x - r * 5, n.y - r * 5, r * 10, r * 10);
          ctx.globalAlpha = a * (.75 + .25 * (n.z + 1) / 2); ctx.fillStyle = "#f4f6ff"; ctx.beginPath(); ctx.arc(n.x, n.y, r * .72, 0, 6.283); ctx.fill(); return; }
        const R = (n.kind === 'ceo' ? 20 : n.kind === 'lead' ? 17 : 12.5) * n.s * (hv ? 1.15 : 1);
        ctx.globalAlpha = a * (n.kind === 'ceo' ? .95 : .75); ctx.drawImage(glow(col), n.x - R * 2.6, n.y - R * 2.6, R * 5.2, R * 5.2);
        ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(n.x, n.y, R + 2, 0, 6.283); ctx.fill();
        ctx.strokeStyle = n.kind === 'ceo' ? '#ffd23f' : col; ctx.lineWidth = n.kind === 'av' ? 1.4 : 2.2; ctx.stroke();
        const im = img(n.f, '#ffffff'); if (im.complete && im.naturalWidth) { ctx.save(); ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, 6.283); ctx.clip(); ctx.drawImage(im, n.x - R, n.y - R, R * 2, R * 2); ctx.restore(); }
        if (hv) { ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(n.x, n.y, R + 6 + Math.sin(t * 6) * 1.2, 0, 6.283); ctx.stroke(); }
      });
      /* 部門標籤 */
      ctx.font = '600 11.5px Inter, -apple-system, sans-serif'; ctx.textBaseline = 'middle';
      leads.forEach(l => { const tm = PQ_T[l.t], a = al(l) * (l.intro == null ? 1 : l.intro); if (a <= 0) return; const lab = tm.lab, cnt = String(tm.cnt), w1 = ctx.measureText(lab).width, w = w1 + 46;
        const lx = l.x - w / 2 + (ease ? 0 : -14 * l.s), ly = ease ? l.y - 40 : l.y - (tm.k === 'eng' ? 74 : 62) * l.s;
        ctx.globalAlpha = a * .92; ctx.fillStyle = 'rgba(10,16,58,.82)'; ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx, ly - 11, w, 22, 11) : ctx.rect(lx, ly - 11, w, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = tm.c; ctx.beginPath(); ctx.arc(lx + 11, ly, 3, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(lab, lx + 20, ly + .5); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillText(cnt, lx + 26 + w1, ly + .5); });
      ctx.globalAlpha = 1;
    }
    /* ---- 互動：滑過、拖曳 ---- */
    const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    function pick(px, py){ let best = null, bd = 1e9; N.forEach(n => { if (S.focus >= 0 && n.t !== S.focus && n.kind !== 'ceo') return; const R = n.kind === 'dot' ? 9 : n.kind === 'ceo' ? 24 : n.kind === 'lead' ? 21 : 16; const d = Math.hypot(n.x - px, n.y - py); if (d < R * n.s && d < bd + (n.kind === 'dot' ? 0 : 8)) { best = n; bd = d; } }); return best; }
    function showTip(n){
      S.hov = n; if (!n) { tip.classList.remove('on'); return; }
      const tm = n.t >= 0 ? PQ_T[n.t] : null, col = tm ? tm.c : '#ffd23f';
      tip.innerHTML = `${pqFace(n.f, '', '#fff')}<div><b>${n.name}</b><small>${n.role}</small><span style="--c:${col}"><i></i>${tm ? tm.lab : 'Leadership'}${n.kind === 'lead' ? ` · ${tm.cnt} people` : n.kind === 'ceo' ? ' · 4 reports' : ''}</span></div>`;
      tip.style.left = (n.x / W * 100) + '%'; tip.style.top = (n.y / H * 100) + '%'; tip.classList.add('on');
    }
    cv.addEventListener('pointermove', e => { const [px, py] = local(e); if (S.drag) { const dx = px - S.drag.x; S.drag.x = px; S.ang += dx * .006; S.vel = dx * .006 * 60; S.tgt = null; showTip(null); return; } if (e.isTrusted && e.pointerType !== 'touch') manual(); const n = pick(px, py); if (n !== S.hov) showTip(n); cv.style.cursor = n ? 'pointer' : S.mode > .5 ? 'default' : 'grab'; });
    cv.addEventListener('pointerdown', e => { manual(); const [px, py] = local(e); const n = pick(px, py); if (n) { showTip(n); return; } if (S.mode > .5) return; S.drag = {x: px}; S.vel = 0; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    const up = () => { S.drag = null; cv.style.cursor = 'grab'; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!S.drag) showTip(null); });
    /* ---- 篩選、切換、其他 ---- */
    function setFocus(i){ S.focus = i; qa('.pqchips button').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); if (i >= 0 && S.mode < .5) { let tg = Math.PI / 2 - i * Math.PI / 2; while (tg - S.ang > Math.PI) tg -= 6.283; while (S.ang - tg > Math.PI) tg += 6.283; S.tgt = tg; } showTip(null); }
    function setMode(v){ S.modeT = v === 'org' ? 1 : 0; qa('.pqtg button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); qa('.pqni').forEach(b => b.classList.toggle('on', v === 'org' ? b.dataset.v === 'org' : b.dataset.m === 'Overview')); showTip(null); }
    function nudge(){ const av = qa('.pqq4 .pqst .pqfc'); av.forEach((a, k) => a.animate([{transform: 'translateY(0)'}, {transform: 'translateY(-5px)'}, {transform: 'translateY(0)'}], {duration: 420, delay: k * 70})); const b = q('.pqq4 button'); b.textContent = 'Sent ✓'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'Nudge'; b.classList.remove('ok'); }, 2200); toast('Reminder sent to 43 people with pending reviews'); }
    function act(a, b){
      if (a === 'flt') return setFocus(+b.dataset.i);
      if (a === 'view') return setMode(b.dataset.v);
      if (a === 'nudge') return nudge();
      if (a === 'add') { b.animate([{transform: 'scale(1)'}, {transform: 'scale(.95)'}, {transform: 'scale(1)'}], {duration: 260}); return toast('New person draft · Engineering'); }
      if (a === 'who') { const n = N.find(z => z.name === b.dataset.n); if (n) { if (S.focus >= 0 && n.t !== S.focus) setFocus(-1); S.find = n; showTip(n); setTimeout(() => { if (S.find === n) S.find = null; }, 2400); } else toast(b.dataset.n); return; }
      if (a === 'toast') return toast(b.dataset.m);
    }
    x.addEventListener('click', e => {
      if (e.target.closest('input')) return;
      const zb = e.target.closest('[data-pq]');
      if (zb) { const k = zb.dataset.pq; if (k === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else if (k === 'intro') intro(); else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const b = e.target.closest('[data-a]'); if (!b || !pg.contains(b)) return; if (e.isTrusted) manual(); act(b.dataset.a, b);
    });
    /* 熱度格滑過 */
    const htip = q('.pqhtip');
    q('.pqhm').addEventListener('pointerover', e => { const c = e.target.closest('i[data-v]'); if (!c) return; if (e.isTrusted) manual(); hmShow(c); });
    q('.pqhm').addEventListener('pointerleave', () => htip.classList.remove('on'));
    function hmShow(c){ const r = c.getBoundingClientRect(), p = q('.pqeng').getBoundingClientRect(); htip.innerHTML = `<b>${c.dataset.r} · W${c.dataset.w}</b>${(+c.dataset.v * .9 + .6).toFixed(1)} / 10 · ${Math.round(c.dataset.v * 9 + 12)} replies`; htip.style.left = ((r.left + r.width / 2 - p.left) / S.scale) + 'px'; htip.style.top = ((r.top - p.top) / S.scale - 8) + 'px'; htip.classList.add('on'); qa('.pqhm i').forEach(z => z.classList.toggle('hl', z === c)); }
    /* 搜尋：點亮圖上的人 */
    const sri = q('.pqsr input');
    sri.addEventListener('input', () => { manual(); const s = sri.value.trim().toLowerCase(); const n = s.length > 1 ? N.find(z => z.kind !== 'dot' && z.name.toLowerCase().includes(s)) || N.find(z => z.name.toLowerCase().includes(s)) : null; S.find = n; if (n) { if (S.focus >= 0 && n.t !== S.focus) setFocus(-1); showTip(n); } else showTip(null); });
    /* LIVE 輪播 */
    const lt = q('.pqlt'); setInterval(() => { if (x._vis === false || document.hidden) return; S.live = (S.live + 1) % PQ_LIVE.length; const [f, n, m] = PQ_LIVE[S.live]; lt.classList.add('out'); setTimeout(() => { lt.innerHTML = `${pqFace(f)}<b>${n}</b> ${m}`; lt.classList.remove('out'); }, 320); }, 3600);
    /* ---- 進場（3D 傾斜飛平＋數字跑動＋星團淡入） ---- */
    function tween(ms, fn){ const t0 = performance.now(); const f = () => { const u = Math.min(1, (performance.now() - t0) / ms); fn(1 - Math.pow(1 - u, 3)); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    function intro(){
      x.classList.remove('go'); x.classList.add('pre'); void cam.offsetWidth;
      qa('.pqn').forEach(n => { const v = +n.dataset.nv, f = n.dataset.f; n.textContent = f === 'd1' ? (v * .8).toFixed(1) : pqF(v * .8); });
      N.forEach(n => { n.intro = 0; });
      requestAnimationFrame(() => requestAnimationFrame(() => { x.classList.remove('pre'); x.classList.add('go'); }));
      setTimeout(() => qa('.pqn').forEach(n => { const v = +n.dataset.nv, f = n.dataset.f; tween(1300, u => { const w = v * (.8 + .2 * u); n.textContent = f === 'd1' ? w.toFixed(1) : pqF(w); }); }), 500);
      const t0 = performance.now(); const f = () => { const u = (performance.now() - t0) / 1000; N.forEach((n, i) => { const d = n.kind === 'ceo' ? .3 : n.kind === 'lead' ? .5 + n.t * .08 : .7 + n.t * .12 + (n.oi || 0) * .012; n.intro = Math.max(0, Math.min(1, (u - d) / .45)); }); if (u < 2.6) requestAnimationFrame(f); else N.forEach(n => { n.intro = null; }); }; requestAnimationFrame(f);
    }
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on'); S.autoWas = 1; } }
    pg.addEventListener('touchstart', () => manual(), {passive: true});
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    function curXY(px, py, tk, ms){ cur.classList.add('on'); cur.style.transitionDuration = (ms || 700) + 'ms'; cur.style.transform = `translate(${px}px,${py}px)`; return sleep(ms || 700, tk); }
    const pgXY = (cx, cy) => { const p = pg.getBoundingClientRect(); return [(cx - p.left) / S.scale, (cy - p.top) / S.scale]; };
    function curTo(el, tk){ const r = el.getBoundingClientRect(); const [a, b] = pgXY(r.left + r.width * .5, r.top + r.height * .55); return curXY(a, b, tk); }
    async function tap(sel, tk){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false; if (!(await curTo(el, tk))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); act(el.dataset.a, el); return sleep(260, tk); }
    const nodeXY = n => { const r = cv.getBoundingClientRect(); return pgXY(r.left + n.x / W * r.width, r.top + n.y / H * r.height); };
    async function hoverNode(n, tk){ const [a, b] = nodeXY(n); if (!(await curXY(a, b, tk))) return false; showTip(n); return sleep(1500, tk); }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return; const Wt = ms => sleep(ms, tk);
      while (tk === S.tok) {
        if (!(await Wt(1400))) return;
        if (!(await hoverNode(ceo, tk))) return;
        if (!(await hoverNode(N.find(n => n.kind === 'lead' && n.t === 2), tk))) return; showTip(null);
        { const r = cv.getBoundingClientRect(); let [a, b] = pgXY(r.left + r.width * .35, r.top + r.height * .8); if (!(await curXY(a, b, tk))) return; cur.classList.add('down');
          const a0 = S.ang; await new Promise(res => tween(1400, u => { S.ang = a0 + u * 1.3; S.vel = 0; const [c, d] = pgXY(r.left + r.width * (.35 + u * .3), r.top + r.height * .8); cur.style.transitionDuration = '0ms'; cur.style.transform = `translate(${c}px,${d}px)`; if (u >= 1) res(); })); cur.classList.remove('down'); S.vel = .25; if (!(await Wt(900))) return; }
        if (!(await tap('.pqchips [data-i="0"]', tk)) || !(await Wt(1800))) return;
        if (!(await hoverNode(N.find(n => n.name === 'Ada Mensah'), tk))) return; showTip(null);
        if (!(await tap('.pqchips [data-i="-1"]', tk)) || !(await Wt(900))) return;
        if (!(await tap('.pqtg [data-v="org"]', tk)) || !(await Wt(2200))) return;
        if (!(await hoverNode(N.find(n => n.kind === 'lead' && n.t === 1), tk))) return; showTip(null);
        if (!(await tap('.pqtg [data-v="con"]', tk)) || !(await Wt(1600))) return;
        for (const s of ['.pqhm i[data-r="Engineering"][data-w="44"]', '.pqhm i[data-r="GTM"][data-w="37"]']) { const c = q(s); if (!(await curTo(c, tk))) return; hmShow(c); if (!(await Wt(1000))) return; }
        htip.classList.remove('on'); qa('.pqhm i').forEach(z => z.classList.remove('hl'));
        if (!(await tap('.pqwr[data-n="Ada Mensah"]', tk)) || !(await Wt(1800))) return;
        if (!(await tap('.pqq4 button', tk)) || !(await Wt(1600))) return;
      }
    }
    /* ---- 主迴圈 ---- */
    let last = now();
    function frame(){ requestAnimationFrame(frame); const t = now(), dt = Math.min(.05, t - last); last = t; if (!x.isConnected || x._vis === false || document.hidden) return;
      S.mode += (S.modeT - S.mode) * Math.min(1, dt * 4.2); if (Math.abs(S.modeT - S.mode) < .002) S.mode = S.modeT;
      if (!S.drag) { if (S.tgt != null) { S.ang += (S.tgt - S.ang) * Math.min(1, dt * 3.5); if (Math.abs(S.tgt - S.ang) < .002) S.tgt = null; } else { S.vel *= Math.pow(.25, dt); S.ang += (.075 + S.vel) * dt * (1 - S.mode); } }
      draw(t); if (S.hov) { tip.style.left = (S.hov.x / W * 100) + '%'; tip.style.top = (S.hov.y / H * 100) + '%'; }
      if (!thumb && S.autoWas && S.auto && t - S.idle > 14) { S.autoWas = 0; demo(); } }
    requestAnimationFrame(frame);
    intro();
    if (thumb) { let k = 0; setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % 4; if (k === 2) setMode('org'); else if (k === 3) setMode('con'); else setFocus(k === 1 ? 2 : -1); }, 3200); }
    else setTimeout(() => demo(), 2600);
  });
}
