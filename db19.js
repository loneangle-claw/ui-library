/* DB-19 Tessera AI 考試系統（原作 Quizvio）：老師用的三個畫面。
   1. Overview：12 欄格線的小工具牆。抓住任何小工具拖曳，其他小工具先往同一列的空位讓開，沒位子才往下推，放開後吸附回格線並往上補滿；
      右下角可拖曳改大小；左側 Widgets 的三個小工具可以點或拖進來，再點一次收回；Save layout 記住、Reset 還原。
   2. Create exam：AI 出題、老師逐題核可。可改正解、重出一題、刪題、放大逐題檢查（右側是每題狀態的直排）。
   3. Live exams：線上監考。點學生看 AI 注意到的事（逐條出現），由老師決定「送出提醒」或「沒問題」。
   設計尺寸 1240×900，以 --s 等比縮放；觸控長按 0.2 秒開始拖曳。對外：ezHTML(name)、initEzs()。外觀在 style.css 的 .ezx。 */
const EZ = {W: 1240, H: 900, CW: (980 - 11 * 12) / 12, RH: 92, G: 12};
const ezS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const EZ_I = {
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  spark: '<path d="M10 4l1.5 4.5L16 10l-4.5 1.5L10 16l-1.5-4.5L4 10l4.5-1.5zM17.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  bank: '<path d="M5 5v14M9 5v14M13 5v14M16.5 6l3.5 13"/>', live: '<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  chart: '<path d="M5 4.5V19.5H19.5M9 16v-5M12.5 16V8M16 16v-3.5"/>', users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.5 14.3c1.7.6 2.8 2.2 3 4.7"/>',
  cam: '<path d="M4 8.5a2 2 0 0 1 2-2h2l1.2-2h5.6L16 6.5h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.2"/>',
  cup: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0zM8 6H5.5c0 2.5 1 4 2.8 4.3M16 6h2.5c0 2.5-1 4-2.8 4.3M12 13.5V17M8.5 19.5h7M10 17h4"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v4h4"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>', bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  arr: '<path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', ok: '<path d="M5.5 12.5l4.2 4.2L18.5 8"/>',
  more: '<circle cx="6" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18" cy="12" r="1.2" fill="currentColor"/>', chev: '<path d="M9.5 6l6 6-6 6"/>',
  doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20zM14 3.5v4h4M9.5 12h5M9.5 15.5h5"/>', redo: '<path d="M19.5 9A7.5 7.5 0 0 0 6 7.5L4.5 9.5M4.5 5v4.5H9M4.5 15A7.5 7.5 0 0 0 18 16.5l1.5-2M19.5 19v-4.5H15"/>',
  pen: '<path d="M4.5 19.5l1-4L16.5 4.5l3 3L8.5 18.5zM14.5 6.5l3 3"/>', bin: '<path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v6M13.5 10.5v6"/>', bulb: '<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9V15h7v-.6A6 6 0 0 0 12 3.5z"/>',
  send: '<path d="M20.5 3.5L3.5 10.5l6.5 2.5 2.5 6.5zM10 13l4.5-4.5"/>', chat: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 19.5l1.2-3.8A8 8 0 1 1 20 11.5z"/>', x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  warn: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10v4M12 17v.2"/>', logo: '<path d="M6 8l5 9 7-11" stroke-width="3"/>'
};
const ezI = (k, w) => ezS(EZ_I[k], w);
/* 學生畫像：照片不能直接用，改畫成插畫（背景場景＋人物），結構與比例照原片 */
const EZ_P = {
  omar: {n: 'Omar Ali', bg: 'brick', c: '#b8674c', sk: '#e8b48c', hr: '#33251e', hs: 'curly', sh: '#f3f1ec', jk: '#1f5a45'},
  emma: {n: 'Emma Cole', bg: 'shelf', c: '#cfc6b8', sk: '#f3c9a8', hr: '#a4542c', hs: 'long', sh: '#c9cfe0', gl: 1},
  mia: {n: 'Mia Rossi', bg: 'wall', c: '#e4dccf', sk: '#efc4a0', hr: '#6b4630', hs: 'long', sh: '#7a7f4a'},
  leo: {n: 'Leo Park', bg: 'brick', c: '#c9704e', sk: '#e9b68e', hr: '#4a3324', hs: 'short', sh: '#f4f0ea', st: '#e2674c'},
  sara: {n: 'Sara Khan', bg: 'park', c: '#9db48a', sk: '#c98f66', hr: '#1d1714', hs: 'bun', sh: '#b9aef0'},
  noah: {n: 'Noah Lind', bg: 'wall', c: '#c5ccd6', sk: '#f0cdb0', hr: '#c9a25a', hs: 'short', sh: '#8d939c'},
  ivy: {n: 'Ivy Chen', bg: 'shelf', c: '#d9cdb9', sk: '#f1d2b4', hr: '#191514', hs: 'bob', sh: '#2f8f86'},
  ben: {n: 'Ben Ortiz', bg: 'park', c: '#a9bf97', sk: '#a8714a', hr: '#17120f', hs: 'short', sh: '#e8c44a'}
};
function ezPt(k, vb){
  return `<img src="db19/${k}${vb ? '_s' : ''}.jpg" alt="" draggable="false" loading="lazy" style="background:${EZ_P[k].c}">`;
}
function ezPtSvg(k, vb){
  const p = EZ_P[k]; let bg = `<rect width="200" height="200" fill="${p.c}"/>`;
  if (p.bg === 'brick') bg += `<g stroke="rgba(0,0,0,.13)" stroke-width="1.5">${[20, 40, 60, 80, 100, 120, 140, 160, 180].map(y => `<path d="M0 ${y}H200"/>`).join('')}</g><rect x="128" width="72" height="200" fill="#d9d3c7"/><g fill="rgba(40,50,60,.55)"><rect x="140" y="20" width="24" height="34"/><rect x="170" y="20" width="24" height="34"/><rect x="140" y="64" width="24" height="34"/><rect x="170" y="64" width="24" height="34"/></g><path d="M0 200V150l62-44v94z" fill="rgba(0,0,0,.28)"/><circle cx="150" cy="6" r="34" fill="#55784a" opacity=".85"/>`;
  if (p.bg === 'shelf') bg += `<g>${['#3a5a4c', '#c9a23a', '#7c3b3b', '#2d4a6b', '#d7d0c2', '#8a4f7a', '#3f6f5f', '#b8553a', '#324a63', '#c8b06a'].map((c, i) => `<rect x="${i * 20 + 1}" y="${6 + (i % 3) * 4}" width="17" height="${70 - (i % 3) * 4}" fill="${c}"/><rect x="${i * 20 + 1}" y="92" width="17" height="66" fill="${c}" opacity=".8"/>`).join('')}</g><rect y="78" width="200" height="8" fill="#8c7a63"/><rect y="160" width="200" height="8" fill="#8c7a63"/>`;
  if (p.bg === 'park') bg += `<circle cx="30" cy="40" r="56" fill="rgba(60,100,60,.55)"/><circle cx="170" cy="30" r="50" fill="rgba(70,110,70,.5)"/><rect y="150" width="200" height="50" fill="rgba(0,0,0,.12)"/>`;
  if (p.bg === 'wall') bg += `<rect x="130" width="70" height="200" fill="rgba(255,255,255,.35)"/><rect y="0" width="200" height="30" fill="rgba(0,0,0,.06)"/>`;
  const hair = {curly: `<path d="M66 90c-8-36 12-56 35-56s40 18 33 56c-5-16-12-24-33-26-20 2-29 10-35 26z"/><circle cx="74" cy="56" r="11"/><circle cx="90" cy="44" r="12"/><circle cx="110" cy="44" r="12"/><circle cx="126" cy="56" r="11"/><circle cx="100" cy="40" r="11"/>`,
    long: `<path d="M62 160c-10-54-6-124 38-124s48 70 38 124c-12-10-14-44-14-70-13 0-30-8-36-22-6 14-17 20-17 36 0 22-2 44-9 56z"/>`,
    short: `<path d="M67 90c-7-38 12-56 34-56s39 18 32 56c-4-17-11-28-32-30-19 2-29 13-34 30z"/>`,
    bun: `<path d="M67 90c-7-38 12-56 34-56s39 18 32 56c-4-17-11-28-32-30-19 2-29 13-34 30z"/><circle cx="100" cy="30" r="15"/>`,
    bob: `<path d="M60 126c-7-54 4-90 40-90s47 36 40 90c-9-5-11-28-11-44-15 0-34-6-40-19-4 13-15 19-17 32 0 13-2 26-12 31z"/>`}[p.hs];
  const stripes = p.st ? `<g stroke="${p.st}" stroke-width="5">${[[160, 52], [172, 42], [184, 36], [196, 32]].map(a => `<path d="M${a[1]} ${a[0]}H${200 - a[1]}"/>`).join('')}</g>` : '';
  return `<svg viewBox="${vb || '0 0 200 200'}" preserveAspectRatio="xMidYMid slice">${bg}<path d="M28 200c4-44 30-60 72-60s68 16 72 60z" fill="${p.sh}"/>${stripes}${p.jk ? `<path d="M28 200c4-44 30-60 54-60l-8 60zM172 200c-4-44-30-60-54-60l8 60z" fill="${p.jk}"/>` : ''}
<rect x="88" y="118" width="24" height="32" rx="10" fill="${p.sk}"/><rect x="88" y="124" width="24" height="12" fill="rgba(0,0,0,.12)"/>${p.hs === 'long' || p.hs === 'bob' ? `<g fill="${p.hr}">${hair}</g>` : ''}<ellipse cx="100" cy="92" rx="29" ry="35" fill="${p.sk}"/>${p.hs === 'long' || p.hs === 'bob' ? `<path d="M70 84c2-26 14-38 30-38s28 12 30 38c-8-12-18-20-30-22-12 2-22 10-30 22z" fill="${p.hr}"/>` : `<g fill="${p.hr}">${hair}</g>`}
<circle cx="89" cy="93" r="2.6" fill="#2a1f1a"/><circle cx="111" cy="93" r="2.6" fill="#2a1f1a"/><path d="M90 108q10 8 20 0" fill="none" stroke="#7a3f33" stroke-width="2.4" stroke-linecap="round"/>${p.gl ? '<g fill="none" stroke="#1b1b1b" stroke-width="2.6"><rect x="77" y="84" width="20" height="16" rx="6"/><rect x="103" y="84" width="20" height="16" rx="6"/><path d="M97 91h6"/></g>' : ''}</svg>`;
}
const ezAv = k => `<i class="ezav">${ezPt(k, '62 50 76 76')}</i>`;
const EZ_NAV = [['overview', 'Overview', 'grid'], ['create', 'Create exam', 'spark'], ['bank', 'Question bank', 'bank'], ['live', 'Live exams', 'live'], ['results', 'Results', 'chart'], ['students', 'Students', 'users']];
const EZ_CLS = [['Class 10', 140, '#b9aef0'], ['Class 9', 96, '#d4ee5e'], ['Class 8', 88, '#f08a7d'], ['Class 7', 62, '#141414'], ['Class 6', 34, '#d8d8d4']];
/* 小工具：w×h 是佔幾格（12 欄），pal＝放在左側清單、預設不在牆上 */
const EZ_WD = {hero: {w: 6, h: 2, mw: 5, mh: 2}, s1: {w: 3, h: 1, mw: 2}, s2: {w: 3, h: 1, mw: 2}, s3: {w: 3, h: 1, mw: 2}, s4: {w: 3, h: 1, mw: 2}, rec: {w: 9, h: 3, mw: 6, mh: 2}, ai: {w: 3, h: 3, mw: 3, mh: 2},
  cam: {w: 3, h: 2, mw: 2, mh: 2, pal: ['Live camera', 'cam']}, sco: {w: 5, h: 2, mw: 3, mh: 2, pal: ['Class scores', 'chart']}, top: {w: 4, h: 2, mw: 3, mh: 2, pal: ['Top students', 'cup']}};
const EZ_DEF = [['hero', 0, 0], ['s1', 6, 0], ['s2', 9, 0], ['s3', 6, 1], ['s4', 9, 1], ['rec', 0, 2], ['ai', 9, 2]];
const EZ_EX = [['Physics mid-term', 'Today, 10:00', 'Class 10', 140, 'In progress', 'Live', 'live', 'lv'], ['Chemistry quiz 4', 'Today, 1:00 pm', 'Class 9', 96, 'Not started', 'Scheduled', 'clock', 'zs'], ['Algebra unit test', '10 Jan', 'Class 10', 132, '78%', 'Graded', 'ok', 'gr'],
  ['English essay', '9 Jan', 'Class 8', 88, '12 to review', 'AI graded', 'spark', 'ag'], ['Biology quiz 7', '7 Jan', 'Class 9', 94, '81%', 'Graded', 'ok', 'gr'], ['History quiz 2', 'Not scheduled', 'Class 7', 62, '—', 'Draft', 'pen', 'zd'], ['Geometry test', '4 Jan', 'Class 8', 86, '69%', 'Graded', 'ok', 'gr']];
const EZ_SUG = [['12 essays are graded', 'Check the marks before students see them', 'results'], ['Question 14 is confusing', '71% of students picked the wrong option', 'create'], ['Make a revision quiz', 'Built from the 5 weakest topics in Class 10', 'create'], ['3 students may need help', 'Their scores fell in the last 3 exams', 'students']];
const EZ_Q = [
  {n: 7, d: 'Easy', pg: 6, ok: 1, v: [{q: 'A car speeds up from 0 to 20 m/s in 5 seconds. What is its acceleration?', o: ['2 m/s²', '4 m/s²', '5 m/s²', '100 m/s²'], a: 1, t: ['Acceleration', 2, '1 min', '82% right'], x: 'change in speed ÷ time. 20 ÷ 5 = 4 m/s²'}, {q: 'A train slows from 30 m/s to 10 m/s in 4 seconds. What is its acceleration?', o: ['−5 m/s²', '−20 m/s²', '5 m/s²', '−2.5 m/s²'], a: 0, t: ['Acceleration', 2, '1 min', '74% right'], x: 'change in speed ÷ time. (10 − 30) ÷ 4 = −5 m/s²'}]},
  {n: 8, d: 'Medium', pg: 12, ok: 0, v: [{q: 'A 10 kg box is pushed with a force of 50 N. How fast does it accelerate?', o: ['0.2 m/s²', '5 m/s²', '40 m/s²', '500 m/s²'], a: 1, t: ['Force and mass', 2, '2 min', '64% right'], x: 'use force ÷ mass. 50 ÷ 10 = 5 m/s²'}, {q: 'A 4 kg trolley accelerates at 3 m/s². What force is pushing it?', o: ['0.75 N', '7 N', '12 N', '1.3 N'], a: 2, t: ['Force and mass', 2, '2 min', '68% right'], x: 'force = mass × acceleration. 4 × 3 = 12 N'}]},
  {n: 9, d: 'Hard', pg: 18, ok: 0, v: [{q: 'A 2 kg ball falls from rest for 3 seconds. How fast is it moving? (g = 10 m/s²)', o: ['6 m/s', '15 m/s', '30 m/s', '60 m/s'], a: 2, t: ['Free fall', 3, '3 min', '41% right'], x: 'speed = g × time. 10 × 3 = 30 m/s'}, {q: 'A stone is dropped from rest and lands after 2 seconds. How far did it fall? (g = 10 m/s²)', o: ['10 m', '20 m', '40 m', '5 m'], a: 1, t: ['Free fall', 3, '3 min', '37% right'], x: 'distance = ½ × g × t². 0.5 × 10 × 4 = 20 m'}]},
  {n: 10, d: 'Easy', pg: 9, ok: 0, v: [{q: 'Which of these is a unit of force?', o: ['Joule', 'Newton', 'Watt', 'Pascal'], a: 1, t: ['Units', 1, '1 min', '91% right'], x: 'force is measured in newtons (N)'}, {q: 'Which of these is a unit of acceleration?', o: ['m/s', 'N', 'm/s²', 'kg'], a: 2, t: ['Units', 1, '1 min', '88% right'], x: 'acceleration is speed change per second: m/s²'}]},
  {n: 11, d: 'Medium', pg: 14, ok: 0, v: [{q: 'A cyclist travels 120 m in 15 seconds at a steady speed. What is the speed?', o: ['6 m/s', '8 m/s', '12 m/s', '1,800 m/s'], a: 1, t: ['Speed', 2, '2 min', '70% right'], x: 'distance ÷ time. 120 ÷ 15 = 8 m/s'}, {q: 'A runner keeps 6 m/s for 25 seconds. How far does the runner go?', o: ['4 m', '31 m', '150 m', '19 m'], a: 2, t: ['Speed', 2, '2 min', '77% right'], x: 'distance = speed × time. 6 × 25 = 150 m'}]},
  {n: 12, d: 'Hard', pg: 21, ok: 0, w: 'Looks close to question 4', v: [{q: 'A 1,200 kg car brakes from 30 m/s to rest in 6 seconds. What braking force acts on it?', o: ['200 N', '3,600 N', '6,000 N', '216,000 N'], a: 2, t: ['Braking force', 3, '3 min', '38% right'], x: 'a = 30 ÷ 6 = 5 m/s², then F = 1,200 × 5 = 6,000 N'}, {q: 'An 800 kg car speeds up from rest to 20 m/s in 8 seconds. What force drives it?', o: ['100 N', '2,000 N', '6,400 N', '16,000 N'], a: 1, t: ['Driving force', 3, '3 min', '44% right'], x: 'a = 20 ÷ 8 = 2.5 m/s², then F = 800 × 2.5 = 2,000 N'}]}
];
const EZ_ST = [['omar', 'look', 14, [['Looked away 3 times', 'For about 4 seconds each', '10:12', 'l'], ['Second voice heard', 'Clip saved, 6 seconds', '10:19', 'c'], ['Second face in view', 'Photo saved', '10:24', 'c'], ['Left the page once', 'Came back after 8 seconds', '10:25', 'c'], ['Answered 3 in 20 seconds', 'Much faster than before', '10:26', 'c']]],
  ['emma', 'done', 20, [['Finished at 10:21', 'All 20 questions answered', '10:21', 'zg']]], ['mia', 'slow', 9, [['Slower than the class', '2 min 40 s per question', '10:20', 'l'], ['Stuck on question 9', 'On it for 4 minutes', '10:25', 'l']]],
  ['leo', 'track', 16, [['Nothing unusual', 'Steady pace, camera clear', '10:26', 'zg']]], ['sara', 'track', 15, [['Nothing unusual', 'Steady pace, camera clear', '10:26', 'zg']]],
  ['noah', 'look', 11, [['Camera covered', 'Dark for 12 seconds', '10:17', 'c'], ['Switched windows twice', 'Away 5 and 9 seconds', '10:22', 'c']]], ['ivy', 'track', 17, [['Nothing unusual', 'Steady pace, camera clear', '10:26', 'zg']]],
  ['ben', 'look', 8, [['Phone seen in frame', 'Photo saved', '10:14', 'c'], ['Looked down 6 times', 'About 5 seconds each', '10:23', 'l']]]];
const EZ_SL = {look: 'Look needed', done: 'Finished', slow: 'Slow', track: 'On track', good: 'All good', warned: 'Warned'};

function ezHTML(name){
  return `<div class="ezx" role="img" aria-label="${name}">
<div class="ezst0"><div class="ezpg"><div class="ezapp">
<aside class="ezsd"><div class="ezbr"><i>${ezI('logo')}</i><b>Tessera</b></div>
<nav class="eznav">${EZ_NAV.map(n => `<button data-a="go" data-p="${n[0]}">${ezI(n[2])}<span>${n[1]}</span></button>`).join('')}</nav>
<div class="ezsx"></div>
<div class="ezask">${ezI('spark')}<b>Ask Tess AI</b><p>Turn any chapter into an exam in a minute.</p><button data-a="go" data-p="create">Try it</button></div></aside>
<div class="ezmn"><div class="ezpgs"></div></div>
</div><div class="eztoast"></div>
<div class="ezcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="eztabs"><button type="button" data-ezp="overview" class="on">① 總覽排版</button><button type="button" data-ezp="create">② AI 出題核可</button><button type="button" data-ezp="live">③ 線上監考</button></div><div class="ezbar2"><b>Tessera · AI 考試系統</b><button type="button" data-ez="zoom">放大</button><button type="button" data-ez="auto" class="on">自動示範</button></div>
<p class="ezhint">Overview：按住任何小工具拖曳（手機長按 0.2 秒），其他會讓位並吸附；右下角小弧線可拉大小；左側 Widgets 點一下或拖進來，再點一次收回；Save layout／Reset｜Create exam：點選項改正解、Approve 核可、↻ 重出、✎ 放大逐題檢查｜Live exams：點學生看 AI 注意到的事，再決定提醒或放行</p></div>`;
}

let ezIO = null;
function initEzs(){
  if (!ezIO && 'IntersectionObserver' in window) ezIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.ezx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.ezst0'), pg = q('.ezpg'), pages = q('.ezpgs'), cur = q('.ezcur'), toastEl = q('.eztoast'), sx = q('.ezsx');
    const S = {zoom: 0, scale: 1, auto: true, tok: 0, idle: 0, autoWas: 0, page: '', L: [], saved: null, drag: null, flt: 'All', left: 34, day: 0, sel: 'omar', lf: 'all', secs: 34 * 60 + 20, nq: 20, diff: 'Mixed', types: {0: 1, 1: 1, 2: 1, 3: 0}, adds: {}, file: 1, focus: -1, ended: 0};
    const Q = EZ_Q.map(o => ({...o, vi: 0, pick: null, gone: 0})), STU = EZ_ST.map(a => ({k: a[0], s: a[1], qn: a[2], ev: a[3].slice(), warned: 0}));
    const now = () => performance.now() / 1000, cl = (v, a, b) => v < a ? a : v > b ? b : v;
    function fit(){ const w = st.clientWidth || 360, s = S.zoom ? Math.max(.62, w / EZ.W) : w / EZ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (EZ.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / EZ.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st); if (ezIO) ezIO.observe(x);
    let tt = 0; function toast(m){ toastEl.textContent = m; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); }
    const top = (t, sub, right) => `<header class="eztp"><div class="eztt"><h2>${t}</h2><p>${sub}</p></div>${right}</header>`;
    const srch = `<label class="ezsr">${ezI('search')}<input type="text" placeholder="Search" aria-label="Search"></label><button class="ezib" data-a="toast" data-m="No new alerts">${ezI('bell')}</button>`;

    /* ---------- Overview：小工具牆 ---------- */
    const X = c => c * (EZ.CW + EZ.G), Y = r => r * (EZ.RH + EZ.G), WW = w => w * EZ.CW + (w - 1) * EZ.G, HH = h => h * EZ.RH + (h - 1) * EZ.G;
    const hit = (a, x, y, w, h) => x < a.x + a.w && x + w > a.x && y < a.y + a.h && y + h > a.y;
    function wBody(id, it){
      const st4 = [['Students', '420', '12 joined this month', 'users'], ['Exams this month', '26', '4 more than December', 'doc'], ['Average score', '74%', 'Up 6 points since last month', 'cup'], ['Time saved by AI', '18 h', 'On writing and grading', 'spark']];
      if (id[0] === 's' && id.length === 2) { const d = st4[+id[1] - 1]; return `<div class="ezstat"><span>${d[0]}</span><i>${ezI(d[3])}</i><b>${d[1]}</b><small>${d[2]}</small></div>`; }
      if (id === 'hero') return `<div class="ezhero"><div class="ezhr1"><em class="ezpl dk">Live now</em><em class="ezpl">Class 10, 140 students</em><span class="ezstk">${['omar', 'emma', 'leo', 'mia'].map(ezAv).join('')}</span></div>
<h3>Physics <span>mid-term</span></h3><div class="ezhr2"><span>128 of 140 students are writing</span><b class="ezleft">${S.left} min left</b></div><div class="ezprog"><i style="width:${cl(100 - S.left * 1.6, 8, 96)}%"></i></div>
<div class="ezhr3"><button class="ezbt dk" data-a="go" data-p="live">${ezI('eye')}Watch live</button><button class="ezbt" data-a="add10">${ezI('clock')}Add 10 minutes</button></div></div>`;
      if (id === 'rec') return `<div class="ezrec"><div class="ezwh"><b>Recent exams</b><div class="ezseg">${['All', 'Live', 'Done', 'Drafts'].map(f => `<button data-a="flt" data-f="${f}" class="${S.flt === f ? 'on' : ''}">${f}</button>`).join('')}</div></div>
<div class="eztb"><div class="ezth"><span>Exam</span><span>Class</span><span>Students</span><span>Average</span><span>Status</span><span></span></div><div class="eztr0">${recRows()}</div></div></div>`;
      if (id === 'ai') return `<div class="ezsug"><div class="ezwh"><i class="ezlime">${ezI('spark')}</i><b>Tess AI suggests</b></div><div class="ezsl">${EZ_SUG.map(s => `<button data-a="go" data-p="${s[2]}"><b>${s[0]}</b><span>${s[1]}</span>${ezI('chev')}</button>`).join('')}</div></div>`;
      if (id === 'cam') return `<div class="ezcamw"><div class="ezcamv">${ezPt('omar')}<em class="ezpl dk">Camera on</em></div><div class="ezcamn"><b>Omar Ali</b><span>Question 14 of 20</span></div></div>`;
      if (id === 'sco') return `<div class="ezsco"><div class="ezwh"><b>How the class scored</b><em class="ezpl lv">Average 74%</em></div><div class="ezbars">${[[18, '0–39'], [34, '40–54'], [58, '55–69'], [92, '70–84', 1], [46, '85–100']].map(b => `<span><i style="height:${b[0]}%" class="${b[2] ? 'hi' : ''}"></i><small>${b[1]}</small></span>`).join('')}</div></div>`;
      if (id === 'top') return `<div class="eztop"><div class="ezwh"><b>Top students</b><em class="ezpl">Class 10</em></div>${[['emma', 96], ['ivy', 93], ['leo', 91], ['sara', 89]].map((r, i) => `<p><em>${i + 1}</em>${ezAv(r[0])}<b>${EZ_P[r[0]].n}</b><span>${r[1]}%</span></p>`).join('')}</div>`;
      return '';
    }
    function recRows(){ const f = S.flt, ok = r => f === 'All' || (f === 'Live' && r[7] === 'lv') || (f === 'Done' && (r[7] === 'gr' || r[7] === 'ag')) || (f === 'Drafts' && r[7] === 'zd');
      return EZ_EX.filter(ok).map(r => `<div class="eztr"><span><i class="ezti ${r[7]}">${ezI(r[6])}</i><b>${r[0]}<small>${r[1]}</small></b></span><span>${r[2]}</span><span>${r[3]}</span><span>${r[4]}</span><span><em class="eztag ${r[7]}">${r[5]}</em></span><span><button class="ezmr" data-a="toast" data-m="${r[0]} · ${r[5]}">${ezI('more')}</button></span></div>`).join('') || '<p class="ezemp">Nothing here yet</p>'; }
    function pOverview(){
      const tb = S.day ? [['Biology lab report', '9:00 am'], ['Class 8 revision', '11:30 am'], ['Parents meeting', '3:00 pm']] : [['Chemistry quiz', '1:00 pm'], ['Math practice', '4:00 pm']];
      return top('Good morning, Nadia', '3 exams today, 12 written answers waiting for you', `<button class="ezbt" data-a="reset">${ezI('reset')}Reset</button><button class="ezbt dk ezsave" data-a="save">Save layout</button>${srch}<button class="ezbt dk" data-a="go" data-p="create">${ezI('plus')}Create exam</button>`) +
`<div class="eztd"><span>${S.day ? 'Tomorrow' : 'Today'}</span><em>${ezI('cal')}${S.day ? 13 : 12} Jan</em><div class="eztdl">${S.day ? '' : `<span class="now">${ezAv('emma')}Physics mid-term, 10:00<b>10:26 now</b></span>`}${tb.map(t => `<span>${ezI('clock')}${t[0]}, ${t[1]}</span>`).join('')}</div><button data-a="day">${ezI('arr')}</button></div>
<div class="ezbdw"><div class="ezbd"><div class="ezslots"></div><i class="ezgh"></i></div></div>`;
    }
    function mkW(it){ const el = document.createElement('div'); el.className = 'ezw ezw-' + it.id + (it.id === 'ai' || it.id === 's4' || it.id === 'cam' ? ' dark' : ''); el.dataset.id = it.id; el.innerHTML = wBody(it.id, it) + '<i class="ezrs"></i>'; it.el = el; return el; }
    function place(it, inst){ const el = it.el; if (!el) return; el.style.width = WW(it.w) + 'px'; el.style.height = HH(it.h) + 'px'; el.dataset.w = it.w; el.dataset.h = it.h;
      if (S.drag && S.drag.it === it && S.drag.mode === 'move') return; if (inst) { el.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; })); } el.style.transform = `translate(${X(it.x)}px,${Y(it.y)}px)`; }
    function rows(){ return Math.max(7, ...S.L.map(i => i.y + i.h)) + (S.drag ? 1 : 0); }
    function layout(inst){ const bd = q('.ezbd'); if (!bd) return; S.L.forEach(i => place(i, inst)); const r = rows(); bd.style.height = HH(r) + 'px';
      const sl = q('.ezslots'); if (sl.childElementCount !== r * 12) sl.innerHTML = '<i></i>'.repeat(r * 12); pal(); }
    function boardInit(){ const bd = q('.ezbd'); S.L.forEach(it => { it.el = null; bd.appendChild(mkW(it)); }); layout(true); }
    function compact(skip){ S.L.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(o => { if (o === skip) return; while (o.y > 0 && !S.L.some(d => d !== o && hit(d, o.x, o.y - 1, o.w, o.h))) o.y--; }); }
    /* 其他小工具照拖曳前的位置重排：撞到就先找同一列最近的空位，沒有才往下推 */
    function arrange(mv){
      const done = [mv], free = (o, x, y) => !done.some(d => hit(d, x, y, o.w, o.h));
      S.L.filter(i => i !== mv).sort((a, b) => a.oy - b.oy || a.ox - b.ox).forEach(o => { let nx = o.ox, ny = o.oy;
        if (!free(o, nx, ny)) { let best = null; for (let c = 0; c <= 12 - o.w; c++) if (free(o, c, ny) && (best === null || Math.abs(c - o.ox) < Math.abs(best - o.ox))) best = c; if (best !== null) nx = best; else while (!free(o, nx, ny)) ny++; }
        o.x = nx; o.y = ny; done.push(o); });
      compact(mv);
    }
    const snap = () => S.L.forEach(i => { i.ox = i.x; i.oy = i.y; });
    function ghost(it){ const g = q('.ezgh'); if (!g) return; g.style.width = WW(it.w) + 'px'; g.style.height = HH(it.h) + 'px'; g.style.transform = `translate(${X(it.x)}px,${Y(it.y)}px)`; }
    /* 拖曳核心：座標都是牆面（.ezbd）上的設計座標，滑鼠、觸控、自動示範共用 */
    function dragStart(id, bx, by, mode){ const it = S.L.find(i => i.id === id); if (!it || S.drag) return false; snap();
      S.drag = {it, mode: mode || 'move', dx: bx - X(it.x), dy: by - Y(it.y), w0: it.w, h0: it.h, bx, by}; it.el.classList.add(mode === 'size' ? 'sizing' : 'grab'); q('.ezbd').classList.add('dragging'); ghost(it); layout(); dragTo(bx, by); return true; }
    function dragTo(bx, by){ const d = S.drag; if (!d) return; const it = d.it;
      if (d.mode === 'move') { const fx = bx - d.dx, fy = by - d.dy; it.el.style.transform = `translate(${fx}px,${fy}px) rotate(-2.2deg) scale(1.03)`;
        const nx = cl(Math.round(fx / (EZ.CW + EZ.G)), 0, 12 - it.w), ny = Math.max(0, Math.round(fy / (EZ.RH + EZ.G))); if (nx === it.x && ny === it.y && d.did) return; d.did = 1; it.x = nx; it.y = ny; }
      else { const m = EZ_WD[it.id], nw = cl(Math.round((bx - X(it.x) + EZ.G) / (EZ.CW + EZ.G)), m.mw || 2, 12 - it.x), nh = cl(Math.round((by - Y(it.y) + EZ.G) / (EZ.RH + EZ.G)), m.mh || 1, 5); if (nw === it.w && nh === it.h) return; it.w = nw; it.h = nh; }
      arrange(it); ghost(it); layout(); }
    function dragEnd(){ const d = S.drag; if (!d) return; S.drag = null; d.it.el.classList.remove('grab', 'sizing'); d.it.el.classList.add('drop'); setTimeout(() => d.it.el && d.it.el.classList.remove('drop'), 520);
      const bd = q('.ezbd'); if (bd) bd.classList.remove('dragging'); compact(); snap(); layout(); unsaved(); }
    function unsaved(){ const b = q('.ezsave'); if (b) { b.classList.remove('ok'); b.innerHTML = 'Save layout'; } }
    function addW(id, x, y){ const m = EZ_WD[id], it = {id, w: m.w, h: m.h, x: 0, y: 0};
      if (x == null) { let fy = 0, fx = 0, found = 0; for (fy = 0; fy < 40 && !found; fy++) for (fx = 0; fx <= 12 - it.w; fx++) if (!S.L.some(d => hit(d, fx, fy, it.w, it.h))) { found = 1; break; } it.x = fx; it.y = fy - 1; } else { it.x = x; it.y = y; }
      S.L.push(it); const bd = q('.ezbd'); if (bd) { bd.appendChild(mkW(it)); it.el.classList.add('pop'); setTimeout(() => it.el && it.el.classList.remove('pop'), 500); layout(true); } return it; }
    function delW(id){ const it = S.L.find(i => i.id === id); if (!it) return; S.L = S.L.filter(i => i !== it); const el = it.el; el.classList.add('bye'); setTimeout(() => el.remove(), 300); compact(); snap(); layout(); unsaved(); }
    function setL(arr, anim){ const keep = {}; S.L.forEach(i => { keep[i.id] = i; }); const next = arr.map(a => { const o = keep[a[0]] || {id: a[0]}; o.x = a[1]; o.y = a[2]; o.w = a[3] || EZ_WD[a[0]].w; o.h = a[4] || EZ_WD[a[0]].h; delete keep[a[0]]; return o; });
      Object.values(keep).forEach(o => { if (o.el) { const el = o.el; el.classList.add('bye'); setTimeout(() => el.remove(), 300); } }); S.L = next; const bd = q('.ezbd'); if (bd) next.forEach(o => { if (!o.el || !o.el.isConnected) { bd.appendChild(mkW(o)); place(o, true); } }); snap(); layout(!anim); }
    function pal(){ if (S.page !== 'overview') return; qa('.ezpal button').forEach(b => b.classList.toggle('used', S.L.some(i => i.id === b.dataset.id))); }

    /* ---------- Create exam ---------- */
    const vq = o => o.v[o.vi], shown = () => Q.filter(o => !o.gone), checked = () => 7 + Q.filter(o => o.ok && !o.gone).length;
    function qCard(o, big){ const v = vq(o), a = o.pick == null ? v.a : o.pick;
      return `<article class="ezq${o.ok ? ' ok' : ''}${big ? ' big' : ''}" data-n="${o.n}"><div class="ezqh"><em class="ezpl dk">Question ${o.n}</em><em class="ezpl d${o.d[0]}">${o.d}</em><em class="ezpl">From page ${o.pg}</em>${o.w && !o.ok ? `<em class="ezpl wr">${ezI('warn')}${o.w}</em>` : ''}
<span class="ezqa"><button data-a="regen" title="Write another">${ezI('redo')}</button><button data-a="${big ? 'unfocus' : 'focus'}" title="Review">${ezI('pen')}</button><button data-a="qdel" title="Remove">${ezI('bin')}</button></span></div>
<h4>${v.q}</h4><div class="ezops">${v.o.map((t, i) => `<button data-a="pick" data-i="${i}" class="${i === a ? 'on' : ''}"><i>${'ABCD'[i]}</i><span>${t}</span>${ezI('ok', 2.2)}</button>`).join('')}</div>
<div class="ezqm">${['Topic', 'Marks', 'Time', 'Expected'].map((h, i) => `<span><small>${h}</small>${v.t[i]}</span>`).join('')}</div>
<div class="ezqx">${ezI('bulb')}<span>Tess AI: ${v.x}</span><button data-a="approve" class="${o.ok ? 'ok' : ''}">${o.ok ? 'Approved' : 'Approve'}</button></div></article>`; }
    function sofar(){ const L = shown(), n = S.nq - (Q.length - L.length), mk = 40 - Q.filter(o => o.gone).reduce((s, o) => s + o.v[0].t[1], 0), c = {Easy: 7, Medium: 8, Hard: 5}; Q.forEach(o => { if (o.gone) c[o.d]--; });
      return `<h4>Exam so far</h4><div class="ezsf3"><span><b>${n}</b>questions</span><span><b>${mk}</b>marks</span><span><b>45</b>minutes</span></div><div class="ezsfb"><i style="flex:${c.Easy}"></i><i style="flex:${c.Medium}"></i><i style="flex:${c.Hard}"></i></div>${['Easy', 'Medium', 'Hard'].map(k => `<p><i></i>${k}<b>${c[k]}</b></p>`).join('')}`; }
    function steps(){ const c = checked(), n = S.nq - Q.filter(o => o.gone).length, all = shown().every(o => o.ok);
      return [['Source', S.file ? 'Chapter 4 added' : 'No file yet', S.file ? 'ok' : ''], ['AI draft', n + ' questions ready', 'ok'], ['Your review', `${Math.min(c + (all ? n - c : 0), n)} of ${n} checked`, all ? 'ok' : 'eye'], ['Rules', 'Time and marks', 'clock'], ['Publish', 'Send to class', 'send']]
        .map((s, i) => `<span class="ezstp ${s[2] === 'ok' ? 'done' : i === 2 ? 'cur' : ''}"><i>${ezI(s[2] || 'doc', 2)}</i><b>${s[0]}<small>${s[1]}</small></b></span>`).join('<i class="ezln"></i>'); }
    const ADDS = ['Use daily life examples', 'Add a graph question', 'Explain every answer'], TYPES = ['Multiple choice', 'True or false', 'Short answer', 'Essay'];
    function tell(){ return `<div class="ezwh">${ezI('spark')}<b>Tell Tess AI</b></div><div class="ezpr">Make a 45-minute test on motion and force. Mix easy and hard questions, and add two real-life problems.${ADDS.filter((a, i) => S.adds[i]).map(a => ` ${a}.`).join('')}</div>
<small>Add to your request</small>${ADDS.map((a, i) => `<button class="ezadd${S.adds[i] ? ' on' : ''}" data-a="addreq" data-i="${i}">${ezI(S.adds[i] ? 'ok' : 'plus')}${a}</button>`).join('')}
${S.file ? `<div class="ezfile">${ezI('doc')}<b>Chapter 4.pdf<small>24 pages</small></b><button data-a="file">${ezI('x')}</button></div>` : `<button class="ezadd" data-a="file">${ezI('plus')}Add Chapter 4.pdf</button>`}
<small>Question types</small><div class="eztyp">${TYPES.map((t, i) => `<button data-a="type" data-i="${i}" class="${S.types[i] ? 'on' : ''}">${t}</button>`).join('')}</div>
<small>Difficulty</small><div class="ezseg wide">${['Easy', 'Mixed', 'Hard'].map(d => `<button data-a="diff" data-d="${d}" class="${S.diff === d ? 'on' : ''}">${d}</button>`).join('')}</div>
<div class="ezcnt"><small>Questions</small><button data-a="nq" data-d="-1">${ezI('minus')}</button><b>${S.nq}</b><button data-a="nq" data-d="1">${ezI('plus')}</button></div><button class="ezbt dk ezgen" data-a="gen">${ezI('spark')}Generate again</button>`; }
    function qc(){ const all = [['No repeated questions', 'Checked against your bank', Q.some(o => o.w && !o.ok && !o.gone) ? 0 : 1], ['6 of 7 topics covered', 'Friction is missing', 1], ['Reading level is right', 'Easy words for Class 10', 1], ['Every answer is checked', 'Solved twice by Tess AI', 1]];
      return `<h4>AI quality check</h4>${all.map(c => `<p class="${c[2] ? '' : 'bad'}"><i>${ezI(c[2] ? 'ok' : 'warn', 2)}</i><b>${c[0]}<small>${c[2] ? c[1] : 'Question 12 looks like question 4'}</small></b></p>`).join('')}`; }
    function rail(){ return shown().map(o => `<button data-a="rail" data-n="${o.n}" class="${o.ok ? 'ok' : ''}${S.focus === o.n ? ' cur' : ''}">${ezI(o.ok ? 'ok' : 'warn', 2)}</button>`).join(''); }
    function pCreate(){ return top('Create exam', 'Motion and force, Class 10', `${srch}<button class="ezbt dk" data-a="cont">${ezI('arr')}Continue to rules</button>`) +
`<div class="ezsteps">${steps()}</div><div class="ezcr"><div class="eztell">${tell()}</div><div class="ezqs">${shown().map(o => qCard(o)).join('')}</div><div class="ezcr3"><div class="ezsf">${sofar()}</div><div class="ezqc">${qc()}</div></div>
<div class="ezfoc"><button class="ezfx" data-a="unfocus">${ezI('x')}</button><div class="ezfq"></div><div class="ezrail"></div></div></div>`; }
    function crSync(what){ const s = q('.ezsteps'); if (!s) return; s.innerHTML = steps(); q('.ezsf').innerHTML = sofar(); q('.ezqc').innerHTML = qc(); if (what === 'tell') q('.eztell').innerHTML = tell(); if (S.focus > 0) { q('.ezrail').innerHTML = rail(); } }
    function reQ(o, swap){ const el = q(`.ezqs .ezq[data-n="${o.n}"]`), put = (e, big) => { if (!e) return; const t = document.createElement('div'); t.innerHTML = qCard(o, big); const n = t.firstElementChild; if (swap) n.classList.add('swap'); e.replaceWith(n); };
      put(el, 0); if (S.focus === o.n) put(q('.ezfq .ezq'), 1); crSync(); }
    function focusQ(n){ const o = Q.find(z => z.n === n && !z.gone); const f = q('.ezfoc'); if (!o || !f) return; S.focus = n; q('.ezfq').innerHTML = qCard(o, 1); q('.ezrail').innerHTML = rail(); f.classList.add('on'); q('.ezcr').classList.add('foc'); }
    function unfocus(){ S.focus = -1; const f = q('.ezfoc'); if (f) { f.classList.remove('on'); q('.ezcr').classList.remove('foc'); } }

    /* ---------- Live exams ---------- */
    const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, look = () => STU.filter(s => s.s === 'look').length;
    function stuCard(s){ const p = EZ_P[s.k]; return `<button class="ezsc s-${s.s}${S.sel === s.k ? ' sel' : ''}" data-a="stu" data-k="${s.k}"><span class="ezscv">${ezPt(s.k)}<em class="ezpl">${EZ_SL[s.s]}</em></span><span class="ezscn"><b>${p.n}</b><small>${s.qn} of 20</small></span></button>`; }
    function stuList(){ const f = S.lf; return STU.filter(s => f === 'all' || (f === 'look' && (s.s === 'look' || s.s === 'slow')) || (f === 'done' && s.s === 'done')).map(stuCard).join('') || '<p class="ezemp">No one here right now</p>'; }
    function side(anim){ const s = STU.find(z => z.k === S.sel), p = EZ_P[s.k];
      return `<div class="ezsdv">${ezPt(s.k)}<em class="ezpl dk">Camera on</em></div><div class="ezsdn"><div><b>${p.n}</b><small>Question ${s.qn} of 20</small></div><button data-a="toast" data-m="Message sent to ${p.n.split(' ')[0]}">${ezI('chat')}</button></div>
<div class="eznt"><h5>What Tess AI noticed</h5><div class="ezntl">${s.ev.map((e, i) => `<p class="${e[3]}${anim ? ' in' : ''}" style="animation-delay:${anim ? .25 + i * .32 : 0}s"><i></i><b>${e[0]}<small>${e[1]}</small></b><span>${e[2]}</span></p>`).join('')}</div><em>AI only points things out. You decide.</em></div>
<button class="ezbt wh" data-a="warnstu"${s.warned ? ' disabled' : ''}>${ezI('send')}${s.warned ? 'Warning sent' : 'Send a warning'}</button><button class="ezbt gh" data-a="allgood"${s.s === 'good' ? ' disabled' : ''}>${ezI('ok', 2)}${s.s === 'good' ? 'Marked all good' : 'All good, dismiss'}</button>`; }
    function counts(){ const f = STU.filter(s => s.s === 'done').length; return `<span><b>${S.ended ? 0 : 128}</b>writing</span><span><b>${S.ended ? 137 + 0 : 8 + f}</b>finished</span><span><b class="ezlk">${look()}</b>need a look</span>`; }
    function pLive(){ return top('Physics mid-term', 'Class 10, all sections. Started at 10:00', `<span class="ezbt ezclk">${ezI('clock')}<b>${mmss(S.secs)}</b>&nbsp;left</span><button class="ezbt" data-a="addtime">${ezI('plus')}Add time</button><button class="ezbt dk" data-a="end">${S.ended ? 'Exam ended' : 'End exam'}</button>`) +
`<div class="ezlv"><div class="ezlvl"><div class="ezlvh"><div class="ezcts">${counts()}</div><div class="ezseg">${[['all', 'All 140'], ['look', 'Need a look'], ['done', 'Finished']].map(f => `<button data-a="lf" data-f="${f[0]}" class="${S.lf === f[0] ? 'on' : ''}">${f[1]}</button>`).join('')}</div></div><div class="ezgrid">${stuList()}</div></div><div class="ezlvr">${side(true)}</div></div>`; }
    function lvSync(anim){ const g = q('.ezgrid'); if (!g) return; g.innerHTML = stuList(); q('.ezcts').innerHTML = counts(); q('.ezlvr').innerHTML = side(anim); }

    /* ---------- 其他三頁（原片沒帶到，做成可用的清單頁） ---------- */
    function pList(k){
      if (k === 'bank') return top('Question bank', '1,284 questions in 9 subjects', srch + `<button class="ezbt dk" data-a="go" data-p="create">${ezI('plus')}New question</button>`) + `<div class="ezlist"><div class="ezth"><span>Question</span><span>Topic</span><span>Level</span><span>Used</span></div>${EZ_Q.flatMap(o => o.v.map(v => `<div class="eztr"><span><b>${v.q}</b></span><span>${v.t[0]}</span><span><em class="ezpl d${o.d[0]}">${o.d}</em></span><span>${3 + (v.q.length % 9)} exams</span></div>`)).join('')}</div>`;
      if (k === 'results') return top('Results', '26 exams this month, average 74%', srch) + `<div class="ezlist"><div class="ezth"><span>Exam</span><span>Class</span><span>Average</span><span>Status</span></div>${EZ_EX.map((r, i) => `<div class="eztr"><span><b>${r[0]}<small>${r[1]}</small></b></span><span>${r[2]}</span><span class="ezrb"><i style="width:${/\d+%/.test(r[4]) ? r[4] : '0%'}"></i><b>${r[4]}</b></span><span><em class="eztag ${r[7]}">${r[5]}</em></span></div>`).join('')}</div>`;
      return top('Students', '420 students in 5 classes', srch) + `<div class="ezlist"><div class="ezth"><span>Student</span><span>Class</span><span>Average</span><span>Last 3 exams</span></div>${Object.keys(EZ_P).map((k2, i) => `<div class="eztr"><span>${ezAv(k2)}<b>${EZ_P[k2].n}</b></span><span>Class ${10 - (i % 3)}</span><span>${[82, 96, 61, 91, 89, 58, 93, 55][i]}%</span><span><em class="eztag ${[0, 0, 1, 0, 0, 1, 0, 1][i] ? 'ag' : 'gr'}">${[0, 0, 1, 0, 0, 1, 0, 1][i] ? 'Falling' : 'Steady'}</em></span></div>`).join('')}</div>`;
    }

    function sideX(){ sx.innerHTML = S.page === 'overview' ? `<small>Widgets</small><div class="ezpal">${Object.keys(EZ_WD).filter(k => EZ_WD[k].pal).map(k => `<button data-id="${k}">${ezI(EZ_WD[k].pal[1])}<b>${EZ_WD[k].pal[0]}<small>${EZ_WD[k].w} × ${EZ_WD[k].h} cells</small></b></button>`).join('')}</div>`
      : `<small>My classes</small><div class="ezcls">${EZ_CLS.map(c => `<p><i style="background:${c[2]}"></i>${c[0]}<b>${c[1]}</b></p>`).join('')}</div>`; }
    function go(p){ if (S.drag) dragEnd(); S.page = p; S.focus = -1; qa('.eznav button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); x.dataset.page = p; qa('.eztabs button').forEach(b => b.classList.toggle('on', b.dataset.ezp === p));
      pages.classList.remove('in'); void pages.offsetWidth; pages.innerHTML = p === 'overview' ? pOverview() : p === 'create' ? pCreate() : p === 'live' ? pLive() : pList(p); pages.classList.add('in'); sideX(); if (p === 'overview') boardInit(); }
    function act(a, b){
      if (a === 'go') return go(b.dataset.p);
      if (a === 'toast') return toast(b.dataset.m);
      if (a === 'reset') { setL(EZ_DEF, true); unsaved(); return toast('Layout reset'); }
      if (a === 'save') { S.saved = S.L.map(i => [i.id, i.x, i.y, i.w, i.h]); b.classList.add('ok'); b.innerHTML = ezI('ok', 2.2) + 'Saved'; clearTimeout(S.svT); S.svT = setTimeout(() => { if (b.isConnected) { b.classList.remove('ok'); b.innerHTML = 'Save layout'; } }, 1900); return; }
      if (a === 'flt') { S.flt = b.dataset.f; qa('.ezrec .ezseg button').forEach(z => z.classList.toggle('on', z === b)); const r = q('.eztr0'); if (r) r.innerHTML = recRows(); return; }
      if (a === 'add10') { S.left += 10; S.secs += 600; const l = q('.ezleft'); if (l) { l.textContent = S.left + ' min left'; l.classList.remove('bump'); void l.offsetWidth; l.classList.add('bump'); } const pr = q('.ezprog i'); if (pr) pr.style.width = cl(100 - S.left * 1.6, 8, 96) + '%'; return toast('10 minutes added for Class 10'); }
      if (a === 'day') { S.day = S.day ? 0 : 1; const y = q('.ezbdw').scrollTop, keep = S.L; go('overview'); return; }
      const card = b.closest('.ezq'), o = card && Q.find(z => z.n === +card.dataset.n);
      if (a === 'pick') { o.pick = +b.dataset.i; o.ok = 0; return reQ(o); }
      if (a === 'approve') { o.ok = o.ok ? 0 : 1; reQ(o); if (o.ok && shown().every(z => z.ok)) toast('All questions checked. Continue to rules'); return; }
      if (a === 'regen') { o.vi = (o.vi + 1) % o.v.length; o.pick = null; o.ok = 0; return reQ(o, 1); }
      if (a === 'qdel') { o.gone = 1; if (S.focus === o.n) unfocus(); const el = q(`.ezqs .ezq[data-n="${o.n}"]`); if (el) { el.style.height = el.offsetHeight + 'px'; void el.offsetWidth; el.classList.add('bye'); setTimeout(() => el.remove(), 380); } crSync(); return toast(`Question ${o.n} removed`); }
      if (a === 'focus') return focusQ(o.n);
      if (a === 'unfocus') return unfocus();
      if (a === 'rail') return focusQ(+b.dataset.n);
      if (a === 'addreq') { S.adds[b.dataset.i] = !S.adds[b.dataset.i]; return crSync('tell'); }
      if (a === 'file') { S.file = S.file ? 0 : 1; return crSync('tell'); }
      if (a === 'type') { S.types[b.dataset.i] = !S.types[b.dataset.i]; return crSync('tell'); }
      if (a === 'diff') { S.diff = b.dataset.d; return crSync('tell'); }
      if (a === 'nq') { S.nq = cl(S.nq + +b.dataset.d, 10, 40); return crSync('tell'); }
      if (a === 'gen') { const qs = q('.ezqs'); qs.classList.add('load'); Q.forEach(z => { z.gone = 0; z.ok = z.n === 7 ? 1 : 0; z.pick = null; z.vi = (z.vi + 1) % z.v.length; }); setTimeout(() => { if (!qs.isConnected) return; qs.innerHTML = shown().map(z => qCard(z)).join(''); qs.classList.remove('load'); crSync(); toast(`${S.nq} new questions drafted`); }, 1300); return; }
      if (a === 'cont') return toast(shown().every(z => z.ok) ? 'Next: time and marks' : `${shown().filter(z => !z.ok).length} questions still need your check`);
      if (a === 'stu') { S.sel = b.dataset.k; qa('.ezsc').forEach(z => z.classList.toggle('sel', z === b)); q('.ezlvr').innerHTML = side(true); return; }
      if (a === 'lf') { S.lf = b.dataset.f; qa('.ezlvh .ezseg button').forEach(z => z.classList.toggle('on', z === b)); q('.ezgrid').innerHTML = stuList(); return; }
      const s = STU.find(z => z.k === S.sel);
      if (a === 'allgood') { s.s = 'good'; s.ev = [['Marked all good by you', 'Earlier notes are kept in the report', '10:27', 'zg']]; lvSync(true); return toast(`${EZ_P[s.k].n.split(' ')[0]} marked all good`); }
      if (a === 'warnstu') { s.warned = 1; s.ev = s.ev.concat([['Warning sent by you', 'Shown on the student screen', '10:27', 'l']]); if (s.s === 'look') s.s = 'warned'; lvSync(false); const l = q('.ezntl p:last-child'); if (l) l.classList.add('in'); return toast(`Warning sent to ${EZ_P[s.k].n.split(' ')[0]}`); }
      if (a === 'addtime') { S.secs += 300; S.left += 5; const c = q('.ezclk'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); c.querySelector('b').textContent = mmss(S.secs); return toast('5 minutes added'); }
      if (a === 'end') { if (S.ended) return; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to end'; setTimeout(() => { if (b.isConnected && !S.ended) { delete b.dataset.sure; b.textContent = 'End exam'; } }, 2600); return; } S.ended = 1; b.textContent = 'Exam ended'; q('.ezcts').innerHTML = counts(); return toast('Exam ended. Answers are being graded'); }
    }
    /* ---- 指標：點擊與拖曳 ---- */
    let PD = null, noClick = 0;
    const bXY = e => { const r = q('.ezbd').getBoundingClientRect(); return [(e.clientX - r.left) / S.scale, (e.clientY - r.top) / S.scale]; };
    pg.addEventListener('pointerdown', e => {
      if (thumb || S.page !== 'overview' || S.drag) return; const rs = e.target.closest('.ezrs'), w = e.target.closest('.ezw'), pb = e.target.closest('.ezpal button');
      if (!w && !pb) return; if (!rs && e.target.closest('[data-a]')) return; manual();
      PD = {id: e.pointerId, w, pb, rs, x: e.clientX, y: e.clientY, on: 0, touch: e.pointerType !== 'mouse', el: w || pb};
      if (PD.touch && !rs) PD.t = setTimeout(() => { if (PD && !PD.on) begin(e); }, 200); if (rs) begin(e);
    });
    function begin(e){ if (!PD || PD.on) return; let id, mode = PD.rs ? 'size' : 'move'; const [bx, by] = bXY(e);
      if (PD.pb) { id = PD.pb.dataset.id; if (S.L.some(i => i.id === id)) { PD = null; return; } const m = EZ_WD[id]; const it = addW(id, cl(Math.round((bx - WW(m.w) / 2) / (EZ.CW + EZ.G)), 0, 12 - m.w), Math.max(0, Math.round((by - 40) / (EZ.RH + EZ.G)))); snap();
        if (!dragStart(id, X(it.x) + WW(m.w) / 2, Y(it.y) + 40)) return; }
      else { id = PD.w.dataset.id; if (!dragStart(id, bx, by, mode)) return; }
      PD.on = 1; try { PD.el.setPointerCapture(PD.id); } catch (_) {} dragTo(bx, by); }
    pg.addEventListener('pointermove', e => { if (!PD || e.pointerId !== PD.id) return; const d = Math.hypot(e.clientX - PD.x, e.clientY - PD.y);
      if (!PD.on) { if (PD.touch) { if (d > 9) { clearTimeout(PD.t); PD = null; } return; } if (d > 5) begin(e); if (!PD || !PD.on) return; }
      const [bx, by] = bXY(e); dragTo(bx, by); });
    function up(e){ if (!PD || (e && e.pointerId !== PD.id)) return; clearTimeout(PD.t); const was = PD.on; PD = null; if (was) { dragEnd(); noClick = now(); } }
    pg.addEventListener('pointerup', up); pg.addEventListener('pointercancel', up);
    pg.addEventListener('touchmove', e => { if (PD && PD.on) e.preventDefault(); }, {passive: false});
    pg.addEventListener('contextmenu', e => { if (e.target.closest('.ezw,.ezpal')) e.preventDefault(); });
    x.addEventListener('click', e => {
      if (e.target.closest('input')) return;
      const tb = e.target.closest('[data-ezp]'); if (tb) { manual(); go(tb.dataset.ezp); return; }
      const zb = e.target.closest('[data-ez]');
      if (zb) { if (zb.dataset.ez === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      if (now() - noClick < .35) return; if (e.isTrusted) manual();
      const pb = e.target.closest('.ezpal button'); if (pb) { const id = pb.dataset.id; if (S.L.some(i => i.id === id)) delW(id); else { addW(id); snap(); unsaved(); const w = q('.ezbdw'); w.scrollTo({top: w.scrollHeight, behavior: 'smooth'}); } return; }
      const b = e.target.closest('[data-a]'); if (!b || !pg.contains(b) || b.disabled) return; act(b.dataset.a, b);
    });
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on', 'down'); S.autoWas = 1; if (S.drag && !PD) dragEnd(); } }
    pg.addEventListener('touchstart', () => manual(), {passive: true}); pg.addEventListener('wheel', () => manual(), {passive: true});
    setInterval(() => { if (x._vis === false || document.hidden || S.ended) return; if (S.secs > 0) S.secs--; const c = q('.ezclk b'); if (c) c.textContent = mmss(S.secs); }, 1000);
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    const pgXY = (cx, cy) => { const p = pg.getBoundingClientRect(); return [(cx - p.left) / S.scale, (cy - p.top) / S.scale]; };
    function curXY(px, py, tk, ms){ cur.classList.add('on'); cur.style.transitionDuration = (ms || 650) + 'ms'; cur.style.transform = `translate(${px}px,${py}px)`; return sleep(ms || 650, tk); }
    function curTo(el, tk, fx, fy){ const r = el.getBoundingClientRect(); const [a, c] = pgXY(r.left + r.width * (fx || .5), r.top + r.height * (fy || .55)); return curXY(a, c, tk); }
    async function tap(sel, tk){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false; if (!(await curTo(el, tk))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap');
      if (el.matches('.ezpal button')) { const id = el.dataset.id; if (S.L.some(i => i.id === id)) delW(id); else { addW(id); snap(); } } else act(el.dataset.a, el); return sleep(320, tk); }
    function tween(ms, f){ const t0 = performance.now(); (function step(t){ const u = cl((t - t0) / ms, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; f(e, u); if (u < 1) requestAnimationFrame(step); })(t0); }
    async function demoDrag(id, tx, ty, tk){ const it = S.L.find(i => i.id === id), bd = q('.ezbd'); if (!it || !bd) return true; const gx = X(it.x) + Math.min(110, WW(it.w) / 2), gy = Y(it.y) + 30;
      const toPg = (bx, by) => { const r = bd.getBoundingClientRect(); return pgXY(r.left + bx * S.scale, r.top + by * S.scale); };
      const [sx0, sy0] = toPg(gx, gy); if (!(await curXY(sx0, sy0, tk))) return false; cur.classList.add('down'); if (!dragStart(id, gx, gy)) return false;
      const ex = X(tx) + (gx - X(it.ox)), ey = Y(ty) + 30;
      await new Promise(res => tween(1250, (e, u) => { if (!S.drag) return res(); const bx = gx + (ex - gx) * e, by = gy + (ey - gy) * e - Math.sin(u * Math.PI) * 26; dragTo(bx, by); const [a, c] = toPg(bx, by); cur.style.transitionDuration = '0ms'; cur.style.transform = `translate(${a}px,${c}px)`; if (u >= 1) res(); }));
      if (!(await sleep(380, tk))) { dragEnd(); return false; } dragEnd(); cur.classList.remove('down'); return sleep(650, tk); }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return; const W = ms => sleep(ms, tk);
      while (tk === S.tok) {
        if (S.page !== 'overview') { if (!(await tap('.eznav [data-p="overview"]', tk))) return; }
        setL(EZ_DEF, true); if (!(await W(1100))) return;
        if (!(await demoDrag('ai', 0, 2, tk))) return;
        if (!(await tap('.ezsave', tk)) || !(await W(1000))) return;
        if (!(await tap('.ezpal [data-id="cam"]', tk)) || !(await W(700))) return;
        if (!(await demoDrag('cam', 9, 2, tk))) return;
        if (!(await tap('.ezpal [data-id="sco"]', tk)) || !(await W(900))) return;
        if (!(await demoDrag('hero', 6, 0, tk)) || !(await W(500))) return;
        if (!(await tap('[data-a="reset"]', tk)) || !(await W(1300))) return;
        if (!(await tap('.eznav [data-p="create"]', tk)) || !(await W(1200))) return;
        if (!(await tap('.ezq[data-n="8"] [data-a="approve"]', tk)) || !(await W(800))) return;
        if (!(await tap('.ezq[data-n="8"] [data-a="focus"]', tk)) || !(await W(1300))) return;
        if (!(await tap('.ezrail button:nth-child(3)', tk)) || !(await W(1000))) return;
        if (!(await tap('.ezfq [data-a="approve"]', tk)) || !(await W(900))) return;
        if (!(await tap('.ezfx', tk)) || !(await W(700))) return;
        if (!(await tap('.eznav [data-p="live"]', tk)) || !(await W(2400))) return;
        if (!(await tap('.ezsc[data-k="emma"]', tk)) || !(await W(1200))) return;
        if (!(await tap('.ezsc[data-k="omar"]', tk)) || !(await W(2300))) return;
        if (!(await tap('[data-a="allgood"]', tk)) || !(await W(1800))) return;
        const o = STU[0]; o.s = 'look'; o.ev = EZ_ST[0][3].slice(); Q.forEach(z => { if (z.n !== 7) z.ok = 0; });
      }
    }
    S.L = EZ_DEF.map(a => ({id: a[0], x: a[1], y: a[2], w: EZ_WD[a[0]].w, h: EZ_WD[a[0]].h})); go('overview');
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layout(true));
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    if (thumb) { let k = 0; setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % 4;
      if (k === 0) { go('overview'); setL(EZ_DEF, false); } if (k === 1 && S.page === 'overview') setL([['hero', 0, 0], ['s1', 6, 0], ['s2', 9, 0], ['s3', 6, 1], ['s4', 9, 1], ['ai', 0, 2], ['rec', 3, 2]], true); if (k === 2) go('create'); if (k === 3) go('live'); }, 3000); }
    else setTimeout(() => demo(), 1500);
  });
}
