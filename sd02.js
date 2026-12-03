/* SD-02：毛玻璃膠囊側邊欄。收起時是一條直向圖示膠囊，展開後左邊是毛玻璃選單、右邊是白色工具條；
   選中項是白色膠囊，往右和工具條連成一片（上下各一個內凹圓角）。
   可操作：點選單項切換、點箭頭收起、收起後點最上面那顆展開；收起時游標沿著膠囊移動，圖示會像 Dock 一樣放大。
   沒人操作時自動示範（看得到時才跑）；碰過之後停 9 秒再接手。外觀在 style.css 的 .sgx。 */
const SG_I = {
  logo: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
  open: '<rect x="3.5" y="5" width="17" height="14" rx="3.2"/><path d="M9.5 5v14M13.5 9.5l2.5 2.5-2.5 2.5"/>',
  back: '<path d="M14 7l-5 5 5 5"/>',
  home: '<path d="M4.5 11.5L12 5l7.5 6.5V19a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1zM10 20v-5h4v5"/>',
  doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20zM14 3.5v4h4M9.5 12h5M9.5 15.5h5"/>',
  chart: '<path d="M4 4v16h16M8 15l3.5-4 3 2.5L19 8"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  list: '<rect x="4.5" y="4" width="15" height="16" rx="3"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  turn: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 5v4h-4"/>',
  share: '<path d="M12 15V5M8 8.5L12 5l4 3.5M6 14v4a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4"/>',
  filter: '<path d="M5 7h14M8 12h8M10.5 17h3"/>',
  pen: '<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',
  bell: '<path d="M7 16V11a5 5 0 0 1 10 0v5l1.5 2h-13zM10.5 20.5h3"/>',
  folder: '<path d="M4 8a2 2 0 0 1 2-2h3.5l2 2H18a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM12 11.5v4M10 13.5h4"/>'
};
const sgIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${SG_I[k]}</svg>`;
const SG_NAV = [
  {k: 'home', t: '首頁', tools: ['plus', 'turn', 'share']},
  {k: 'doc', t: '文件', tools: ['plus', 'pen', 'filter']},
  {k: 'chart', t: '分析', tools: ['filter', 'turn', 'share']},
  {k: 'cal', t: '排程', tools: ['plus', 'bell', 'filter']},
  {k: 'list', t: '報告', n: 3, tools: ['share', 'pen', 'turn']}
];
const SG_PRJ = [['#f5b83d', '春季改版', 12], ['#3ddc84', '教育訓練', 8], ['#ff5fa2', '供應商稽核', 5]];
const sgWait = ms => new Promise(r => setTimeout(r, ms));
function sgHTML(name){
  const nav = SG_NAV.map((n, i) => `<button type="button" class="sgi${i === 1 ? ' on' : ''}" data-i="${i}" aria-label="${n.t}"><span class="ic">${sgIcon(n.k)}</span><span class="lb">${n.t}</span>${n.n ? `<em>${n.n}</em>` : ''}</button>`).join('');
  const prj = SG_PRJ.map((p, i) => `<span class="sgq${i ? '' : ' on'}"><span class="ic"><i style="background:${p[0]}"></i></span><span class="lb">${p[1]}</span><small>${p[2]}</small></span>`).join('');
  return `<div class="sgx user" role="group" aria-label="${name}示範" style="--i:1">
    <div class="sgw">
      <div class="sgp">
        <div class="sgm">
          <div class="sghd"><button type="button" class="sgl" aria-label="展開側邊欄"><span class="a">${sgIcon('logo')}</span><span class="b">${sgIcon('open')}</span></button><span class="lb"><b>工作區</b><small>示範團隊</small></span><button type="button" class="sgc" aria-label="收起側邊欄">${sgIcon('back')}</button></div>
          <div class="sgn"><span class="sgsel"><i></i><i></i><b></b></span>${nav}</div>
          <div class="sgh"><span class="lb">專案</span></div>
          <div class="sgqs">${prj}</div>
          <div class="sgu"><span class="ic"><i>訪</i></span><span class="lb"><b>示範帳號</b><small>demo@example.com</small></span></div>
        </div>
        <div class="sgs"><button type="button" class="sga" aria-label="新增資料夾">${sgIcon('folder')}</button><span class="sgts"></span><span class="sgv"></span></div>
      </div>
      <span class="sgtip">展開<kbd>⌘B</kbd></span>
    </div>
  </div>`;
}
/* 選中第 i 項：白色膠囊滑過去，工具條的三顆按鈕換成這一項的工具，直排標籤換字 */
function sgPick(x, i){
  x.style.setProperty('--i', i);
  x.querySelectorAll('.sgi').forEach((b, n) => b.classList.toggle('on', n === i));
  const ts = x.querySelector('.sgts'), v = x.querySelector('.sgv');
  ts.innerHTML = SG_NAV[i].tools.map((k, n) => `<button type="button" class="sgt" style="--n:${n}" aria-label="工具">${sgIcon(k)}</button>`).join('');
  v.textContent = SG_NAV[i].t; v.classList.remove('in'); void v.offsetWidth; v.classList.add('in');
}
function sgSet(x, col){
  x.classList.toggle('col', col); x.classList.remove('tip'); sgZoom(x, null);
}
/* Dock 式放大：只在收起時作用。y 是視窗座標，null 表示還原 */
function sgZoom(x, y){
  const sel = x.querySelector('.sgsel'); let zs = 1;
  x.querySelectorAll('.sgi').forEach(b => {
    let z = 1;
    if (y != null && x.classList.contains('col')) {
      const r = b.getBoundingClientRect(), h = r.height / (parseFloat(b.dataset.z) || 1);
      z = 1 + .34 * Math.max(0, 1 - Math.abs(y - (r.top + r.height / 2)) / (h * 2.1));
    }
    b.dataset.z = z; b.style.setProperty('--z', z.toFixed(3));
    if (b.classList.contains('on')) zs = z;
  });
  sel.style.setProperty('--z', zs.toFixed(3));
}
/* 回傳 true 表示點到的是示範裡的控制項（不要進示範頁） */
function sgTap(ev){
  const x = ev.target.closest('.sgx'), b = ev.target.closest('.sgi,.sgc,.sgl,.sga,.sgt');
  if (!x || !b) return false;
  x._user = performance.now(); x.classList.add('user');
  if (b.classList.contains('sgi')) sgPick(x, +b.dataset.i);
  else if (b.classList.contains('sgc')) sgSet(x, true);
  else if (b.classList.contains('sgl')) { if (x.classList.contains('col')) sgSet(x, false); }
  else { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); }
  return true;
}
/* 自動示範一輪：展開時換兩項 → 收起 → 沿著膠囊掃過一次放大 → 換一項 → 冒出提示 → 展開 */
async function sgDemo(x, ok){
  const go = ms => sgWait(ms).then(() => { if (!ok() || !x.isConnected) throw 0; });
  const cur = () => +getComputedStyle(x).getPropertyValue('--i') || 0;
  try {
    x.classList.remove('user');
    if (x.classList.contains('col')) { sgSet(x, false); await go(900); }
    sgPick(x, (cur() + 2) % 5); await go(1250);
    sgPick(x, (cur() + 4) % 5); await go(1250);
    sgSet(x, true); await go(950);
    const items = [...x.querySelectorAll('.sgi')], a = items[0].getBoundingClientRect(), z = items[4].getBoundingClientRect();
    const y0 = a.top, y1 = z.bottom, t0 = performance.now(), dur = 1300;
    await new Promise((res, rej) => {
      const step = t => {
        if (!ok() || !x.isConnected) { sgZoom(x, null); return rej(0); }
        const p = Math.min(1, (t - t0) / dur); sgZoom(x, y0 + (y1 - y0) * p);
        p < 1 ? requestAnimationFrame(step) : (sgZoom(x, null), res());
      };
      requestAnimationFrame(step);
    });
    await go(250);
    sgPick(x, (cur() + 3) % 5); await go(1100);
    x.classList.add('tip'); await go(900);
    sgSet(x, false); await go(1300);
  } catch (_) { if (x.isConnected) { x.classList.add('user'); x.classList.remove('tip'); } }
}
let sgIO = null;
function initSgs(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!sgIO && 'IntersectionObserver' in window) sgIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .4});
  document.querySelectorAll('.sgx:not([data-on])').forEach((x, i) => {
    x.dataset.on = '1'; sgPick(x, 1); if (sgIO) sgIO.observe(x);
    const touch = () => { x._user = performance.now(); x.classList.add('user'); };
    x.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && !ev.target.closest('.sgp')) return; touch(); sgZoom(x, ev.target.closest('.sgn') ? ev.clientY : null); });
    x.addEventListener('pointerleave', () => sgZoom(x, null));
    x.addEventListener('pointerup', ev => { if (ev.pointerType !== 'mouse') sgZoom(x, null); });
    if (still) return;
    const idle = () => performance.now() - (x._user || -1e9) > 9000;
    const tick = async () => {
      if (!x.isConnected) { if (sgIO) sgIO.unobserve(x); return; }
      if (x._vis && !document.hidden && idle()) await sgDemo(x, idle);
      setTimeout(tick, 700);
    };
    setTimeout(tick, 1000 + i * 300);
  });
}
