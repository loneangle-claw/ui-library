/* DB-11 可自訂版面的醫院儀表板（拖曳小工具）
   每位醫生排自己的首頁：小工具（三張數字卡、AI 臨床引擎、人力覆蓋率、危急警示）都能抓起來拖曳，
   其他小工具即時讓位、放開後吸附回格線；同一列只剩一個半寬小工具時自動撐滿；Reset layout 還原。
   另有三個可操作頁面：Patient Flow（把病人卡拖到下一階段）、Bed Management（點空床指派下一位病人）、
   Staff（套用 AI 建議，護理師頭像從內科飛到急診）。
   設計尺寸 1240×760，以 --s 等比縮放；手機可按「放大」左右拖曳看細節，觸控長按 0.2 秒開始拖曳。對外：hqHTML(name)、initHqs()。外觀在 style.css 的 .hqx。 */

const HQ = {W: 1240, H: 760, GX: 220, GW: 1000, GAP: 12, COLS: 4};
function hqCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
const hqSvg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const HQ_I = {
  home: '<path d="M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  flow: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M7 13l2.5-3 3 4 2-2.5L17 14"/>',
  bed: '<path d="M3.5 18.5v-11M3.5 15h17v3.5M20.5 15v-3a2.5 2.5 0 0 0-2.5-2.5h-7.5V15"/><circle cx="7" cy="11.5" r="1.8"/>',
  staff: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.5 14.3c1.7.6 2.8 2.2 3 4.7"/>',
  ai: '<path d="M10 3.5l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6zM17.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  shield: '<path d="M12 3.5l7 2.8v5.4c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V6.3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8l1.6 2.3 2.7-.7.7 2.7 2.3 1.6-1 2.6 1 2.6-2.3 1.6-.7 2.7-2.7-.7L12 21.2l-1.6-2.3-2.7.7-.7-2.7-2.3-1.6 1-2.6-1-2.6 2.3-1.6.7-2.7 2.7.7z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>', back: '<path d="M19 12H6M11 6.5L5.5 12l5.5 5.5"/>', chevR: '<path d="M9.5 6l6 6-6 6"/>', chevD: '<path d="M7 10l5 5 5-5"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v4h4"/>', plus: '<path d="M12 5v14M5 12h14"/>', bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', up: '<path d="M12 6l6 9H6z" fill="currentColor" stroke="none"/>', warn: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10v4M12 17v.2"/>',
  ok: '<path d="M5.5 12.5l4.2 4.2L18.5 8"/>', grip: '<circle cx="9" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="17" r="1.2" fill="currentColor"/><circle cx="15" cy="17" r="1.2" fill="currentColor"/>',
  user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>', sh: '<path d="M12 3.5l7 2.8v5.4c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V6.3z" fill="currentColor" stroke="none"/><path d="M12 8.5v4M12 15.2v.2" stroke="#fff" stroke-width="2"/>'
};
const hqI = (k, w) => hqSvg(HQ_I[k], w);
const HQ_NAV = [['home', 'Home', 'home'], ['flow', 'Patient Flow', 'flow'], ['beds', 'Bed Management', 'bed'], ['staff', 'Staff', 'staff'], ['ai', 'AI Assistant', 'ai'], ['comp', 'Compliance', 'shield'], ['set', 'Settings', 'gear']];
const HQ_TITLE = {home: '', flow: 'Patient Flow', beds: 'Bed Management', staff: 'Staff', ai: 'AI Assistant', comp: 'Compliance', set: 'Settings'};
/* 小工具：span＝佔幾欄（共 4 欄），h＝高度 */
const HQ_WD = {wel: {s: 1, h: 116, fixed: 1}, tp: {s: 1, h: 116}, bo: {s: 1, h: 116}, aw: {s: 1, h: 116}, eng: {s: 4, h: 176}, cov: {s: 2, h: 210}, alr: {s: 2, h: 210}};
const HQ_ORDER = ['wel', 'tp', 'bo', 'aw', 'eng', 'cov', 'alr'];
const HQ_AVC = ['#e8f1ff/#2f62d6', '#fde8ef/#c2356b', '#e6f7ee/#1b8a54', '#fff2dc/#b7700b', '#efe8ff/#6a44d4', '#e3f6f8/#11808d', '#fde9e4/#c2452a'];
const hqAv = (t, i, sz) => { const c = HQ_AVC[(i === undefined ? t.charCodeAt(0) + t.charCodeAt(1) : i) % HQ_AVC.length].split('/'); return `<i class="hqav" style="background:${c[0]};color:${c[1]}${sz ? `;width:${sz}px;height:${sz}px;font-size:${sz * .36}px` : ''}">${t}</i>`; };
const hqIn = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

/* ---------- 版面計算 ---------- */
function hqPack(order, sp){
  const cw = (HQ.GW - HQ.GAP * (HQ.COLS - 1)) / HQ.COLS, R = {}; let y = 0, row = [], used = 0;
  const close = () => { if (!row.length) return; if (used < HQ.COLS) row[row.length - 1].s += HQ.COLS - used;
    let x = 0; const h = Math.max(...row.map(r => r.h)); row.forEach(r => { R[r.id] = {x, y, w: r.s * cw + (r.s - 1) * HQ.GAP, h, s: r.s}; x += r.s * (cw + HQ.GAP); }); y += h + HQ.GAP; row = []; used = 0; };
  order.forEach(id => { const d = sp && sp[id] || HQ_WD[id]; const s = Math.min(d.s, HQ.COLS); if (used + s > HQ.COLS) close(); row.push({id, s, h: d.h}); used += s; });
  close(); R._h = y; return R;
}
/* ---------- 小工具內容 ---------- */
function hqDots(seed, color, n){
  let h = ''; const C = 120, Rw = 6;
  for (let c = 0; c < C; c++){ const v = Math.round(1.5 + 4.5 * Math.abs(Math.sin(c * .55 + seed) * Math.cos(c * .17 + seed * 2)));
    for (let r = 0; r < Rw; r++){ const on = Rw - r <= v; h += `<circle cx="${4 + c * 8.2}" cy="${4 + r * 8}" r="${on ? 1.9 : 1.6}" fill="${on ? color : '#e9ebef'}"/>`; } }
  return `<svg class="hqdm" viewBox="0 0 984 48" width="984" height="48">${h}</svg>`;
}
function hqWidget(id, S){
  const grip = `<i class="hqgrip">${hqI('grip')}</i>`;
  if (id === 'wel') return `<div class="hqw hqwel"><b>Welcome, Dr. Morgan</b><small>Thursday, August 13, 2026</small></div>`;
  if (id === 'tp' || id === 'bo' || id === 'aw'){
    const d = {tp: ['user', 'Total Patients', '<em class="up">' + hqI('up') + '8.4% vs yesterday</em>', '1,284', 1.2, '#14a07a', 'tl'], bo: ['bed', 'Bed Occupancy', '<em>' + (42 - S.assigned) + ' available</em>', (87 + S.assigned * .2).toFixed(0) + '%', 3.1, '#255c63', 'bl'], aw: ['clock', 'Avg. Wait', '<em class="yl">' + hqI('up') + '12% vs yesterday</em>', '24 hr', 5.3, '#d8c21a', 'yl']}[id];
    return `<div class="hqw hqstat">${grip}<i class="hqsi ${d[6]}">${hqI(d[0])}</i><span class="hqsn">${d[1]}</span>${d[2]}<b class="hqsv">${d[3]}</b><div class="hqdw">${hqDots(d[4], d[5])}</div></div>`;
  }
  if (id === 'eng') return `<div class="hqw hqeng">${grip}<canvas class="hqsph" width="360" height="300"></canvas><b class="hqet">Lumen AI Clinical Engine</b>
<div class="hqem" style="left:240px"><i class="hqstr"></i><b>${(87 + S.assigned * .2).toFixed(0)}%</b><small>Bed Occupancy <u>|</u> ${42 - S.assigned} Free</small></div><div class="hqem" style="left:440px"><i class="hqstr"></i><b>24m</b><small>Avg. Wait Time</small></div>
<div class="hqrec${S.applied ? ' done' : ''}"><i class="hqorb"></i><b>AI Recommendation</b><small>Reallocate 2 nurses to Emergency Dept.</small><button data-a="apply">${S.applied ? hqI('ok', 2.4) + 'Applied' : 'Apply'}</button></div>
<div class="hqlive"><span class="hqwave">${Array.from({length: 34}, (_, i) => `<i style="--h:${(.2 + .8 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6))).toFixed(2)};--d:${(i * 67) % 900}ms"></i>`).join('')}</span><span class="hqlsq">[<i></i><i></i><i></i>]</span>LIVE</div></div>`;
  if (id === 'cov'){ const v = [['Emergency', S.applied ? 100 : 88], ['ICU', 98], ['Surgery', 87], ['Medicine', S.applied ? 92 : 98]];
    return `<div class="hqw hqcov">${grip}<i class="hqhi">${hqI('staff')}</i><b class="hqwt">Staff Coverage</b><b class="hqcp">94 %</b><em class="hqcd">${hqI('up')}8.4% vs yesterday</em>
${v.map((r, i) => `<div class="hqcb" style="top:${84 + i * 29}px"><span>${r[0]}</span><i><b style="width:${r[1] * .86}%"><em>${r[1]}%</em></b><u style="left:${r[1] * .86}%"></u></i></div>`).join('')}</div>`; }
  if (id === 'alr'){ const A = [['cr', 'Critical', 'ICU Staffing', '2 nurses below', '32 min ago'], ['wn', 'Warning', 'Surgery Beds', '2 beds left tonight', '1 h ago'], ['in', 'Notice', 'Lab results delayed', 'Courier ETA 20 min', '2 h ago']].filter((a, i) => !S.resolved[i]);
    return `<div class="hqw hqalr">${grip}<i class="hqhi">${hqI('warn')}</i><b class="hqwt">Critical Alerts</b><button class="hqva" data-a="noop">View All${hqI('chevR', 2)}</button>
<div class="hqal">${A.map(a => `<div class="hqac ${a[0]}" data-al="${a[0]}"><i>${hqI('sh')}</i><b>${a[1]}</b><span>${a[2]}</span><small>${a[3]}</small><button data-a="resolve" data-k="${a[0]}">Resolve</button><time>${a[4]}</time></div>`).join('') || `<p class="hqnoal">${hqI('ok', 2.2)}No open alerts</p>`}</div></div>`; }
  return '';
}
/* ---------- 其他頁 ---------- */
const HQ_FLOW = {
  wait: [['Omar Haddad', 52, 'Fever', '8 min', 'ur'], ['Lena Fischer', 29, 'Sprained ankle', '21 min', 'no'], ['Jon Park', 41, 'Headache', '34 min', 'lo'], ['Ana Silva', 67, 'Dizziness', '40 min', 'no'], ['Tom Becker', 19, 'Wrist pain', '46 min', 'lo']],
  tri: [['Ravi Nair', 45, 'Back pain', '15 min', 'no'], ['Sofia Rossi', 23, 'Allergic reaction', '3 min', 'ur'], ['Ben Carter', 58, 'High blood pressure', '19 min', 'no']],
  doc: [['Maya Lopez', 34, 'Chest pain', '6 min', 'ur'], ['Noah Kim', 8, 'Ear infection', '18 min', 'no'], ['Emma Brown', 71, 'Shortness of breath', '25 min', 'ur'], ['Liam Chen', 36, 'Cut on hand', '12 min', 'no'], ['Zara Ali', 27, 'Migraine', '30 min', 'lo']],
  dis: [['Ella Novak', 30, 'Migraine', '9:40 AM', 'dn'], ['Ali Khan', 55, 'Follow-up', '9:12 AM', 'dn'], ['Mia Weber', 12, 'Fever', '8:55 AM', 'dn'], ['Lucas Moreau', 44, 'Stitches', '8:31 AM', 'dn']]
};
const HQ_COLS = [['wait', 'Waiting', 18, '#8a8f98'], ['tri', 'Triage', 8, '#e5603a'], ['doc', 'With Doctor', 15, '#2f62d6'], ['dis', 'Discharged', 271, '#1b8a54']];
const HQ_TAG = {ur: 'Urgent', no: 'Normal', lo: 'Low', dn: 'Done'};
function hqFlow(S){
  return `<div class="hqpage"><h1 class="hqh1 hqin">Patient Flow</h1><p class="hqsub hqin">312 patients today · average wait 24 min</p>
${HQ_COLS.map((c, ci) => `<div class="hqcol hqin" data-col="${c[0]}" style="left:${220 + ci * 252}px"><div class="hqch"><i style="background:${c[3]}"></i>${c[1]}<em>${c[2] + S.flow[c[0]].length - HQ_FLOW[c[0]].length}</em></div>
<div class="hqcl">${S.flow[c[0]].map(p => hqCard(p)).join('')}</div></div>`).join('')}</div>`;
}
const hqCard = p => `<div class="hqpc" data-p="${p[0]}">${hqAv(hqIn(p[0]))}<b>${p[0]}</b><small>${p[1]} · ${p[2]}</small><span class="hqtm">${hqI('clock')}${p[3]}</span><em class="hqtg ${p[4]}">${HQ_TAG[p[4]]}</em></div>`;
const HQ_WARD = {
  ICU: [['o', 'Ivan Petrov', 1], ['o', 'Grace Lee', 2], ['a'], ['o', 'Sam Okafor', 3], ['o', 'Nina Holm', 4], ['c'], ['o', 'Paul Dubois', 5], ['o', 'Aisha Rahman', 6], ['o', 'Leo Marino', 1], ['a'], ['r'], ['o', 'Kira Tan', 2], ['o', 'Owen Hughes', 3], ['c'], ['o', 'Rosa Diaz', 4], ['o', 'Felix Wolf', 5], ['o', 'Julia Costa', 6], ['o', 'Arjun Mehta', 1]]
};
const HQ_WN = ['Hana Sato', 'Diego Ruiz', 'Clara Berg', 'Yusuf Kaya', 'Iris Lund', 'Marco Bell', 'Sara Nowak', 'Tomas Vik', 'Elif Demir', 'Owen Park', 'Lea Roth', 'Nils Ek'];
function hqWard(w){
  if (HQ_WARD[w]) return HQ_WARD[w];
  const seed = w.length * 7; return Array.from({length: 18}, (_, i) => { const k = (i * 5 + seed) % 11; return k === 3 ? ['a'] : k === 7 ? ['c'] : k === 9 ? ['r'] : ['o', HQ_WN[(i + seed) % HQ_WN.length], 1 + (i + seed) % 6]; });
}
const HQ_BS = {o: 'Occupied', a: 'Available', c: 'Cleaning', r: 'Reserved'};
function hqBeds(S){
  const beds = S.beds[S.ward] || hqWard(S.ward), pre = {ICU: 'ICU', Emergency: 'ER', Surgery: 'SUR', Pediatrics: 'PED', Medicine: 'MED'}[S.ward];
  return `<div class="hqpage"><h1 class="hqh1 hqin">Bed Management</h1><p class="hqsub hqin">520 beds · ${453 + S.assigned} occupied · ${41 - S.assigned} available</p>
<div class="hqwt2 hqin">${['ICU', 'Emergency', 'Surgery', 'Pediatrics', 'Medicine'].map(w => `<button data-a="ward" data-w="${w}" class="${S.ward === w ? 'on' : ''}">${w}</button>`).join('')}</div>
<div class="hqleg hqin"><span><i class="o"></i>Occupied</span><span><i class="a"></i>Available</span><span><i class="c"></i>Cleaning</span><span><i class="r"></i>Reserved</span></div>
<div class="hqbeds hqin">${beds.map((b, i) => { const id = `${pre}-${String(i + 1).padStart(2, '0')}`; return `<button class="hqbd ${b[0]}${b[3] ? ' nw' : ''}" data-a="bed" data-i="${i}"><span class="hqbid">${id}</span><em>${HQ_BS[b[0]]}</em>${b[0] === 'o' ? `${hqAv(hqIn(b[1]), undefined, 28)}<b>${b[1]}</b><small>${b[3] ? b[3] : 'Day ' + b[2]}</small>` : b[0] === 'a' ? `<i class="hqplus">${hqI('plus', 1.6)}</i>` : ''}</button>`; }).join('')}</div></div>`;
}
const HQ_ST = [
  ['Emergency', 12, 88, 'Needs 2', ['KM', 'IS', 'MW', 'DO', 'EL', 'RP', 'LE', 'MB', 'NQ', 'AF', 'SA', 'TB']],
  ['ICU', 14, 98, '', ['RP', 'LE', 'MB', 'NQ', 'AF', 'SA', 'TB', 'ID', 'HL', 'PS', 'JR', 'KM', 'IS', 'MW']],
  ['Surgery', 12, 87, 'Needs 1', ['SA', 'TB', 'ID', 'HL', 'PS', 'JR', 'KM', 'IS', 'MW', 'DO', 'EL', 'RP']],
  ['Medicine', 14, 98, '', ['HL', 'JR', 'PS', 'KM', 'DO', 'EL', 'SA', 'AF', 'RP', 'MB', 'NQ', 'LE', 'TB', 'ID']],
  ['Pediatrics', 11, 88, '', ['MW', 'IS', 'AF', 'SA', 'DO', 'HL', 'PS', 'JR', 'KM', 'EL', 'RP']],
  ['On call', 6, 0, '', ['AF', 'SA', 'TB', 'ID', 'HL', 'PS']]
];
function hqStaff(S){
  return `<div class="hqpage"><h1 class="hqh1 hqin">Staff</h1><p class="hqsub hqin">128 on shift now · day shift ends 7:00 PM</p>
<div class="hqban hqin${S.applied ? ' done' : ''}"><i>${hqI('ai')}</i><b>AI Recommendation</b><small>Reallocate 2 nurses from Medicine to Emergency Dept.</small><button data-a="apply">${S.applied ? hqI('ok', 2.4) + 'Applied' : 'Apply'}</button></div>
${HQ_ST.map((d, i) => { let n = d[1], p = d[2], tag = d[3], av = d[4].slice(); if (S.applied && i === 0){ n = 14; p = 100; tag = 'Covered'; av = av.concat(['TB', 'ID']); } if (S.applied && i === 3){ n = 12; p = 92; av = av.slice(0, 12); }
  const slots = i === 0 && !S.applied ? 2 : 0; const big = i < 3;
  return `<section class="hqsc hqin" data-dep="${d[0]}" style="left:${220 + (i % 3) * 337}px;top:${i < 3 ? 210 : 470}px;height:${big ? 248 : 220}px"><b class="hqdn">${d[0]}</b><small class="hqds">${i === 5 ? d[1] + ' available' : n + ' on shift'}</small>${i < 5 ? `<b class="hqdp">${p}%</b>` : ''}${tag ? `<em class="hqdt ${tag === 'Covered' ? 'ok' : ''}">${tag}</em>` : ''}
${i < 5 ? `<i class="hqdb"><b style="width:${p}%"></b></i>` : ''}<div class="hqavs" style="top:${i < 5 ? 100 : 62}px">${av.map((a, k) => `<span data-av="${a}${k}">${hqAv(a, k, 30)}</span>`).join('')}${Array.from({length: slots}, () => '<span class="hqslot"></span>').join('')}</div></section>`; }).join('')}</div>`;
}
function hqGen(S){
  const t = {ai: ['AI Assistant', 'Ask about patients, beds and staffing'], comp: ['Compliance', 'Audits, consent forms and incident reports'], set: ['Settings', 'Departments, roles and notifications']}[S.page];
  return `<div class="hqpage"><h1 class="hqh1 hqin">${t[0]}</h1><p class="hqsub hqin">${t[1]}</p>${[0, 1, 2].map(i => `<section class="hqsk hqin" style="left:${220 + i * 337}px"><i></i><i></i><i></i></section>`).join('')}<section class="hqsk wide hqin"><i></i><i></i><i></i><i></i></section></div>`;
}
function hqHTML(name){
  return `<div class="hqx" role="img" aria-label="${name}">
<div class="hqst"><div class="hqpg">
  <aside class="hqside"><b class="hqbrand">Medical Center</b><div class="hqsr">${hqI('search')}<span>Search...</span><kbd>F⌘</kbd></div>
    <nav>${HQ_NAV.map(n => `<button class="hqnv" data-a="nav" data-p="${n[0]}">${hqI(n[2])}<span>${n[1]}</span></button>`).join('')}</nav></aside>
  <header class="hqtop"><button class="hqbk" data-a="nav" data-p="home">${hqI('back', 2)}</button><i class="hqsep"></i><span class="hqcr"></span>
    <button class="hqrs" data-a="reset">${hqI('reset', 2)}Reset layout</button><button class="hqnp" data-a="noop">${hqI('plus', 2.2)}New Project</button><button class="hqbl" data-a="noop">${hqI('bell')}</button>
    <span class="hqme"><i>AL</i>Alexander${hqI('chevD', 2)}</span></header>
  <main class="hqmain"></main>
  <div class="hqcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
</div></div>
<div class="hqbar"><b>醫院儀表板</b><button type="button" data-hq="zoom">放大</button><button type="button" data-hq="auto" class="on">自動示範</button></div>
<p class="hqhint">首頁每個小工具都能抓住拖曳換位置（手機長按一下再拖），其他會讓位、放開吸附；Reset layout 還原｜Patient Flow 拖病人卡到下一欄｜Bed Management 點空床指派｜Staff／首頁 Apply 套用 AI 建議｜Resolve 解除警示</p></div>`;
}

let hqIO_ = null;
function initHqs(){
  if (!hqIO_ && 'IntersectionObserver' in window) hqIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.hqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.hqst'), pg = q('.hqpg'), main = q('.hqmain'), cur = q('.hqcur');
    const fresh = () => ({page: 'home', order: HQ_ORDER.slice(), applied: 0, resolved: {}, assigned: 0, ward: 'ICU', beds: {}, flow: JSON.parse(JSON.stringify(HQ_FLOW))});
    let S = Object.assign(fresh(), {auto: true, tok: 0, zoom: 0, scale: 1});
    function fit(){
      const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / HQ.W) : w / HQ.W; S.scale = s;
      pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (HQ.H * s).toFixed(1) + 'px';
      st.classList.toggle('zoomed', !!S.zoom && s > w / HQ.W + .001);
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (hqIO_) hqIO_.observe(x);

    /* ---- 頁面 ---- */
    function crumb(){ q('.hqcr').innerHTML = `${hqI('home')}<span>Home</span>${hqI('chevR', 2)}${HQ_TITLE[S.page] ? `<b>${HQ_TITLE[S.page]}</b>` : ''}`; x.classList.toggle('onhome', S.page === 'home'); qa('.hqnv').forEach(b => b.classList.toggle('on', b.dataset.p === S.page)); }
    function homeHTML(){ return `<div class="hqpage hqhome"><div class="hqgrid">${S.order.map(id => `<div class="hqwg${HQ_WD[id].fixed ? ' fx' : ''} hqin" data-w="${id}">${hqWidget(id, S)}</div>`).join('')}<div class="hqph"></div></div></div>`; }
    function pageHTML(){ return S.page === 'home' ? homeHTML() : S.page === 'flow' ? hqFlow(S) : S.page === 'beds' ? hqBeds(S) : S.page === 'staff' ? hqStaff(S) : hqGen(S); }
    function render(mode){
      const html = pageHTML(); cancelAnimationFrame(S.sphR);
      const fin = () => { const p = main.firstElementChild; if (S.page === 'home'){ place(false); startSphere(); } return p; };
      if (mode === 'enter'){
        const old = main.firstElementChild; if (old) old.classList.add('out');
        clearTimeout(S.rT); S.rT = setTimeout(() => { main.innerHTML = html; const p = main.firstElementChild; p.classList.add('pre'); fin();
          p.querySelectorAll('.hqin').forEach((el, i) => el.style.setProperty('--d', (i * 35) + 'ms')); void p.offsetWidth; p.classList.remove('pre'); }, old ? 150 : 0);
      } else { const sc = main.scrollTop; main.innerHTML = html; fin(); main.scrollTop = sc; }
      crumb();
    }
    function go(p){ if (S.page === p) return; S.page = p; main.scrollTop = 0; render('enter'); }
    function widget(id){ return main.querySelector(`.hqwg[data-w="${id}"]`); }
    function refreshW(id){ const el = widget(id); if (el){ el.innerHTML = hqWidget(id, S); if (id === 'eng') startSphere(); } }
    /* ---- 版面擺放（含拖曳時的佔位） ---- */
    function place(anim, dragId, phIdx){
      const grid = main.querySelector('.hqgrid'); if (!grid) return;
      let order = S.order.slice(), sp = null;
      if (dragId){ order = order.filter(i => i !== dragId); order.splice(phIdx, 0, '_ph'); sp = {_ph: HQ_WD[dragId]}; }
      const L = hqPack(order, sp);
      order.forEach(id => { if (id === '_ph') return; const el = widget(id), r = L[id]; if (!el) return; el.classList.toggle('na', !anim);
        el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; el.style.width = r.w + 'px'; el.style.height = r.h + 'px'; });
      const ph = grid.querySelector('.hqph');
      if (dragId){ const r = L._ph; ph.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; ph.classList.add('on'); } else ph.classList.remove('on');
      grid.style.height = L._h + 'px';
      if (!anim) requestAnimationFrame(() => qa('.hqwg.na').forEach(e => e.classList.remove('na')));
      return L;
    }
    /* 拖曳（使用者與自動示範共用）：座標皆為設計座標（相對 .hqgrid） */
    const D = {id: null};
    function gridPt(cx, cy){ const g = main.querySelector('.hqgrid').getBoundingClientRect(), s = S.scale; return {x: (cx - g.left) / s, y: (cy - g.top) / s}; }
    function dStart(id, p){
      const el = widget(id); if (!el || HQ_WD[id].fixed) return false;
      D.id = id; D.el = el; D.ox = p.x - parseFloat(el.style.left); D.oy = p.y - parseFloat(el.style.top); D.w = parseFloat(el.style.width); D.idx = S.order.indexOf(id);
      el.classList.add('drag'); x.classList.add('dragging'); dMove(p); return true;
    }
    function dMove(p){
      if (!D.id) return; const el = D.el, l = p.x - D.ox, t = p.y - D.oy;
      el.style.left = l + 'px'; el.style.top = t + 'px';
      const rest = S.order.filter(i => i !== D.id); let best = D.idx, bd = 1e9;
      for (let k = 1; k <= rest.length; k++){ const o = rest.slice(); o.splice(k, 0, '_ph'); const L = hqPack(o, {_ph: HQ_WD[D.id]}), r = L._ph;
        const dx = (l + D.w / 2) - (r.x + r.w / 2), dy = (t + HQ_WD[D.id].h / 2) - (r.y + r.h / 2), dd = dx * dx + dy * dy * 1.4; if (dd < bd){ bd = dd; best = k; } }
      if (best !== D.cur){ D.cur = best; place(true, D.id, best); el.style.left = l + 'px'; el.style.top = t + 'px'; }
    }
    function dEnd(){
      if (!D.id) return; const id = D.id, el = D.el; S.order = S.order.filter(i => i !== id); S.order.splice(D.cur, 0, id);
      D.id = null; D.cur = null; el.classList.remove('drag'); el.classList.add('land'); x.classList.remove('dragging'); place(true);
      x.classList.toggle('moved', S.order.join() !== HQ_ORDER.join()); setTimeout(() => el.classList.remove('land'), 500);
      if (id === 'eng') startSphere();
    }
    /* ---- 病人卡拖曳 ---- */
    const P = {el: null};
    function flip(nodes, fn){ const r0 = new Map(nodes.map(n => [n, n.getBoundingClientRect()])); fn(); nodes.forEach(n => { const a = r0.get(n), b = n.getBoundingClientRect(); if (!a || !n.isConnected) return; const dy = (a.top - b.top) / S.scale, dx = (a.left - b.left) / S.scale; if (!dx && !dy) return; n.style.transition = 'none'; n.style.transform = `translate(${dx}px,${dy}px)`; void n.offsetWidth; n.style.transition = ''; n.style.transform = ''; }); }
    function pStart(card, cx, cy){
      const r = card.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale;
      P.el = card; P.name = card.dataset.p; P.from = card.closest('.hqcol').dataset.col; P.ox = (cx - r.left) / s; P.oy = (cy - r.top) / s;
      const gh = card.cloneNode(true); gh.classList.add('hqgh'); gh.style.left = (r.left - R.left) / s + 'px'; gh.style.top = (r.top - R.top) / s + 'px'; gh.style.width = r.width / s + 'px'; pg.appendChild(gh); P.gh = gh;
      const ph = document.createElement('div'); ph.className = 'hqcph'; ph.style.height = r.height / s + 'px';
      const sib = [...card.parentNode.children]; flip(qa('.hqpc'), () => { card.replaceWith(ph); }); P.ph = ph; x.classList.add('dragging'); pMove(cx, cy);
    }
    function pMove(cx, cy){
      if (!P.el) return; const R = pg.getBoundingClientRect(), s = S.scale;
      P.gh.style.left = ((cx - R.left) / s - P.ox) + 'px'; P.gh.style.top = ((cy - R.top) / s - P.oy) + 'px';
      const col = qa('.hqcol').find(c => { const r = c.getBoundingClientRect(); return cx >= r.left - 6 && cx <= r.right + 6; }); if (!col) return;
      const list = col.querySelector('.hqcl'), cards = [...list.querySelectorAll('.hqpc')]; let before = null;
      for (const c of cards){ const r = c.getBoundingClientRect(); if (cy < r.top + r.height / 2){ before = c; break; } }
      if (P.ph.parentNode === list && P.ph.nextElementSibling === before) return;
      flip(qa('.hqpc'), () => { list.insertBefore(P.ph, before); });
      qa('.hqcol').forEach(c => c.classList.toggle('over', c === col));
    }
    function pEnd(){
      if (!P.el) return; const list = P.ph.parentNode, to = list.closest('.hqcol').dataset.col;
      const idx = [...list.children].indexOf(P.ph);
      const src = S.flow[P.from], pi = src.findIndex(p => p[0] === P.name), pat = src.splice(pi, 1)[0];
      if (to === 'dis'){ pat[3] = '10:02 AM'; pat[4] = 'dn'; } else if (P.from === 'dis'){ pat[3] = '0 min'; pat[4] = 'no'; } else if (to !== P.from) pat[3] = '0 min';
      S.flow[to].splice(Math.min(idx, S.flow[to].length), 0, pat);
      const phr = P.ph.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale, gh = P.gh;
      gh.classList.add('drop'); gh.style.left = (phr.left - R.left) / s + 'px'; gh.style.top = (phr.top - R.top) / s + 'px';
      const nm = P.name; P.el = null; x.classList.remove('dragging'); qa('.hqcol').forEach(c => c.classList.remove('over'));
      setTimeout(() => { gh.remove(); const sc = [...qa('.hqcl')].map(l => l.scrollTop); render('soft'); qa('.hqcl').forEach((l, i) => { l.scrollTop = sc[i] || 0; }); const c = main.querySelector(`.hqpc[data-p="${nm}"]`); if (c) c.classList.add('land'); }, 280);
    }
    /* ---- 指標事件 ---- */
    let PD = null;
    pg.addEventListener('pointerdown', e => {
      if (thumb || !e.isTrusted) return; touch();
      if (e.target.closest('button,input')) return;
      const w = e.target.closest('.hqwg:not(.fx)'), c = e.target.closest('.hqpc'); if (!w && !c) return;
      PD = {w, c, x: e.clientX, y: e.clientY, id: e.pointerId, t: e.pointerType, on: false, t0: performance.now()};
      if (e.pointerType === 'touch'){ PD.lp = setTimeout(() => { if (PD && !PD.on) begin(); }, 200); }
    });
    function begin(){ PD.on = true; try { pg.setPointerCapture(PD.id); } catch (er){} if (PD.w) dStart(PD.w.dataset.w, gridPt(PD.x, PD.y)); else pStart(PD.c, PD.x, PD.y); }
    pg.addEventListener('pointermove', e => {
      if (!PD || e.pointerId !== PD.id) return; const mv = Math.hypot(e.clientX - PD.x, e.clientY - PD.y);
      if (!PD.on){ if (PD.t === 'touch'){ if (mv > 8){ clearTimeout(PD.lp); PD = null; } return; } if (mv < 5) return; begin(); }
      if (PD.w) dMove(gridPt(e.clientX, e.clientY)); else pMove(e.clientX, e.clientY);
    });
    const up = e => { if (!PD || e.pointerId !== PD.id) return; clearTimeout(PD.lp); if (PD.on){ if (PD.w) dEnd(); else pEnd(); PD.drop = performance.now(); } PD = null; };
    pg.addEventListener('pointerup', up); pg.addEventListener('pointercancel', up);
    pg.addEventListener('touchmove', e => { if (PD && PD.on) e.preventDefault(); }, {passive: false});
    /* ---- 點擊 ---- */
    function apply(){
      if (S.applied) return; S.applied = 1;
      if (S.page === 'staff'){
        const from = [...qa('[data-dep="Medicine"] .hqavs span')].slice(-2), slots = qa('[data-dep="Emergency"] .hqslot'), R = pg.getBoundingClientRect(), s = S.scale;
        from.forEach((f, i) => { const a = f.getBoundingClientRect(), b = slots[i].getBoundingClientRect(), fl = f.cloneNode(true); fl.className = 'hqfly';
          fl.style.left = (a.left - R.left) / s + 'px'; fl.style.top = (a.top - R.top) / s + 'px'; pg.appendChild(fl); f.style.visibility = 'hidden';
          requestAnimationFrame(() => requestAnimationFrame(() => { fl.style.transitionDelay = i * 120 + 'ms'; fl.style.transform = `translate(${(b.left - a.left) / s}px,${(b.top - a.top) / s}px)`; }));
          setTimeout(() => fl.remove(), 1000 + i * 120); });
        const ban = q('.hqban'); if (ban){ ban.classList.add('done'); ban.querySelector('button').innerHTML = hqI('ok', 2.4) + 'Applied'; }
        setTimeout(() => { if (S.page === 'staff') render('soft'); const e = main.querySelector('[data-dep="Emergency"]'); if (e) e.classList.add('pulse'); }, 950);
      } else { refreshW('eng'); refreshW('cov'); }
    }
    function handle(el){
      const a = el.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'nav') go(a.dataset.p);
      else if (k === 'reset'){ if (S.order.join() === HQ_ORDER.join()) return; S.order = HQ_ORDER.slice(); place(true); x.classList.remove('moved'); setTimeout(startSphere, 60); }
      else if (k === 'apply') apply();
      else if (k === 'resolve'){ const i = {cr: 0, wn: 1, in: 2}[a.dataset.k]; const card = a.closest('.hqac'); card.classList.add('gone'); S.resolved[i] = 1; setTimeout(() => refreshW('alr'), 360); }
      else if (k === 'ward'){ S.ward = a.dataset.w; render('soft'); }
      else if (k === 'bed'){
        const i = +a.dataset.i, beds = S.beds[S.ward] || (S.beds[S.ward] = hqWard(S.ward).map(b => b.slice())), b = beds[i];
        if (b[0] !== 'a'){ a.classList.remove('shk'); void a.offsetWidth; a.classList.add('shk'); return; }
        const Q = [['Maya Lopez', 'Chest pain · just now'], ['Noah Kim', 'Ear infection · just now'], ['Emma Brown', 'Breathing · just now']], n = Q[S.assigned % Q.length];
        beds[i] = ['o', n[0], 1, n[1]]; S.assigned++; render('soft');
        setTimeout(() => { const bb = S.beds[S.ward] && S.beds[S.ward][i]; if (bb && bb[3]){ bb[3] = ''; const el2 = main.querySelector(`.hqbd[data-i="${i}"]`); if (el2) el2.classList.remove('nw'); const sm = el2 && el2.querySelector('small'); if (sm) sm.textContent = 'Day 1'; } }, 4200);
      }
    }
    pg.addEventListener('click', e => { if (thumb) return; if (PD && PD.on) return; handle(e.target); });
    q('[data-hq="auto"]').addEventListener('click', e => { if (S.auto) stop(); else { e.currentTarget.classList.add('on'); S.auto = true; run(); } });
    q('[data-hq="zoom"]').addEventListener('click', e => { S.zoom = !S.zoom; e.currentTarget.classList.toggle('on', S.zoom); e.currentTarget.textContent = S.zoom ? '縮回' : '放大'; fit(); });
    function touch(){ if (S.auto) stop(); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected){ q('[data-hq="auto"]').classList.add('on'); S.auto = true; run(); } }, 16000); }
    function stop(){ S.auto = false; S.tok++; cur.classList.remove('on'); q('[data-hq="auto"]').classList.remove('on'); if (D.id) dEnd(); if (P.el) pEnd(); }

    /* ---- 粒子球（點陣地球＋往一點收束的線） ---- */
    const PTS = (() => { const a = [], N = 420, g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < N; i++){ const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i; a.push([Math.cos(t) * r, y, Math.sin(t) * r]); } return a; })();
    function startSphere(){
      cancelAnimationFrame(S.sphR); const cv = main.querySelector('.hqsph'); if (!cv) return; const c = cv.getContext('2d'); let a0 = performance.now();
      (function f(now){
        if (!cv.isConnected) return; if (x._vis === false){ S.sphR = requestAnimationFrame(f); return; }
        const t = (now - a0) / 9000, W = 360, H = 300, cx = 170, cy = 150, R = 118, fx = 70, fy = 262; c.clearRect(0, 0, W, H);
        const ca = Math.cos(t * Math.PI * 2), sa = Math.sin(t * Math.PI * 2), tl = .35, ct = Math.cos(tl), stl = Math.sin(tl);
        c.lineWidth = .6;
        PTS.forEach((p, i) => { let xx = p[0] * ca + p[2] * sa, zz = -p[0] * sa + p[2] * ca, yy = p[1] * ct - zz * stl; zz = p[1] * stl + zz * ct;
          const px = cx + xx * R, py = cy + yy * R, dep = (zz + 1) / 2;
          if (i % 3 === 0){ c.strokeStyle = `rgba(30,32,38,${.05 + dep * .16})`; c.beginPath(); c.moveTo(fx, fy); c.lineTo(px, py); c.stroke(); }
          c.fillStyle = `rgba(20,22,28,${.25 + dep * .7})`; c.beginPath(); c.arc(px, py, .9 + dep * 1.3, 0, 6.283); c.fill(); });
        S.sphR = requestAnimationFrame(f);
      })(a0);
    }

    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise((res, rej) => { const t0 = performance.now(); (function w(){ if (tk !== undefined && tk !== S.tok) return rej(0); if (performance.now() - t0 >= ms && x._vis !== false) return res(); setTimeout(w, x._vis === false ? 300 : Math.min(50, ms)); })(); });
    const CP = {x: 700, y: 420};
    function pgPt(el, fx, fy){ const r = el.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale; return {x: (r.left + r.width * (fx === undefined ? .45 : fx) - R.left) / s, y: (r.top + r.height * (fy === undefined ? .55 : fy) - R.top) / s}; }
    function toClient(p){ const R = pg.getBoundingClientRect(), s = S.scale; return {x: R.left + p.x * s, y: R.top + p.y * s}; }
    async function glide(p, tk, dur, onStep){
      const fr = {...CP}, t0 = performance.now(); cur.classList.add('on');
      await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = hqCl((now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; CP.x = fr.x + (p.x - fr.x) * e; CP.y = fr.y + (p.y - fr.y) * e - (onStep ? 0 : Math.sin(u * Math.PI) * 14); cur.style.transform = `translate(${CP.x.toFixed(1)}px,${CP.y.toFixed(1)}px)`; if (onStep) onStep(toClient(CP)); if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
    }
    async function moveTo(sel, tk, dur = 650, fx, fy){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el) return null; await glide(pgPt(el, fx, fy), tk, dur); return el; }
    async function click(sel, tk, dur, fx, fy){ const el = await moveTo(sel, tk, dur, fx, fy); if (!el) return; await sleep(110, tk); cur.classList.add('dn'); rip(); handle(el); await sleep(130, tk); cur.classList.remove('dn'); }
    function rip(){ const r = document.createElement('i'); r.className = 'hqrip'; r.style.left = CP.x + 'px'; r.style.top = CP.y + 'px'; pg.appendChild(r); setTimeout(() => r.remove(), 650); }
    async function dragW(id, target, tk){  // target: 另一個小工具 id，拖到它的位置
      const el = widget(id); if (!el) return; await moveTo(el, tk, 700, .3, .3); await sleep(250, tk); cur.classList.add('dn');
      const c0 = toClient(CP); dStart(id, gridPt(c0.x, c0.y)); await sleep(200, tk);
      const t = widget(target), tp = pgPt(t, .32, .32);
      await glide(tp, tk, 1300, c => dMove(gridPt(c.x, c.y))); await sleep(500, tk); dEnd(); cur.classList.remove('dn');
    }
    async function run(){
      const tk = ++S.tok;
      try {
        const keep = {auto: S.auto, zoom: S.zoom, scale: S.scale, tok: tk}; S = Object.assign(fresh(), keep); x.classList.remove('moved');
        main.scrollTop = 0; render('enter'); cur.classList.remove('on'); await sleep(1800, tk);
        await dragW('aw', 'tp', tk); await sleep(1100, tk);
        await dragW('alr', 'cov', tk); await sleep(900, tk);
        await sleep(300, tk);
        await click('.hqnv[data-p="flow"]', tk, 800); await sleep(1300, tk);
        const card = q('.hqpc[data-p="Omar Haddad"]');
        if (card){ await moveTo(card, tk, 700, .3, .35); await sleep(250, tk); cur.classList.add('dn'); const c0 = toClient(CP); pStart(card, c0.x, c0.y); await sleep(150, tk);
          const tcol = q('.hqcol[data-col="tri"] .hqpc:nth-child(2)'); await glide(pgPt(tcol, .3, .4), tk, 1200, c => pMove(c.x, c.y)); await sleep(350, tk); pEnd(); cur.classList.remove('dn'); }
        await sleep(1400, tk);
        await click('.hqnv[data-p="beds"]', tk, 800); await sleep(1300, tk);
        await click('.hqbd[data-i="9"]', tk, 800); await sleep(1800, tk);
        await click('.hqnv[data-p="staff"]', tk, 800); await sleep(1300, tk);
        await click('.hqban button', tk, 900); await sleep(2400, tk);
        await click('.hqnv[data-p="home"]', tk, 800); await sleep(1500, tk);
        await click('.hqrs', tk, 900); await sleep(1800, tk);
        cur.classList.remove('on'); await sleep(600, tk);
        if (S.auto) run();
      } catch (e){ if (e !== 0) throw e; }
    }
    run();
  });
}
