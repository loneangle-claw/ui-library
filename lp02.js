/* LP-02 復古桌面入口頁：整個首頁做成 90 年代的電腦桌面，資料夾圖示點開是視窗，
   下面一條工作列（開始、視窗鈕、時鐘）。可操作：點資料夾開視窗（外框先縮放過去）、
   拖標題列移動、按 × 關閉、開始選單、關機再開機。
   沒人操作時由假游標自動示範（看得到時才跑）；碰過之後停 9 秒再接手。
   對外只有 lqHTML() 與 initLqs()，自己處理點擊與拖曳；外觀在 style.css 的 .lqx。
   字型 Cubic 11（SIL OFL 1.1，授權檔 Cubic_11-OFL.txt）。 */
const LQ_PAL = { k:'#17160f', w:'#ffffff', g:'#c9c5bb', d:'#86827a', y:'#f4cf4a', o:'#e58a2a', r:'#d5423c', b:'#3460cf', c:'#2bb0a6', n:'#43a552', l:'#a9d7f2' };
const lqRects = list => {
  const m = Array.from({ length: 16 }, () => Array(16).fill('.'));
  list.forEach(([c, x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && i >= 0 && i < 16) m[j][i] = c; });
  return m.map(r => r.join(''));
};
const LQ_SPR = {
  folder: ['................','................','..kkkkk.........','.kyyyyyk........','.kyyyyyykkkkkk..','.kwwwwwwwwwwwwk.','.kwyyyyyyyyyyok.','.kwyyyyyyyyyyok.','.kwyyyyyyyyyyok.','.kwyyyyyyyyyyok.','.kwyyyyyyyyyyok.','.kwyyyyyyyyyyok.','.kyoooooooooook.','..kkkkkkkkkkkk..','................','................'],
  pc: ['................','..kkkkkkkkkkkk..','..kggggggggggk..','..kgkkkkkkkkgk..','..kgkcccccckgk..','..kgkcwcccckgk..','..kgkcccccckgk..','..kgkcccccckgk..','..kgkkkkkkkkgk..','..kggggggggggk..','..kkkkkkkkkkkk..','.....kddddk.....','...kkkkkkkkkk...','...kggggggggk...','...kkkkkkkkkk...','................'],
  wave: lqRects([['k',1,7,4,8],['c',2,8,2,6],['k',4,2,4,13],['l',5,3,2,11],['k',7,5,4,10],['c',8,6,2,8],['k',10,0,4,15],['b',11,1,2,13],['k',13,9,3,6],['c',14,10,1,4]]),
  cal: lqRects([['k',1,2,14,13],['w',2,6,12,8],['r',2,3,12,3],['k',4,1,2,3],['k',10,1,2,3],['d',3,7,2,2],['d',6,7,2,2],['d',9,7,2,2],['d',12,7,1,2],['d',3,10,2,2],['r',6,10,2,2],['d',9,10,2,2],['d',12,10,1,2]]),
  note: lqRects([['k',3,1,11,14],['w',4,2,9,12],['b',4,2,2,12],['d',7,4,5,1],['d',7,6,5,1],['d',7,8,5,1],['d',7,10,3,1],['k',2,3,2,1],['k',2,6,2,1],['k',2,9,2,1],['k',2,12,2,1]]),
  cards: lqRects([['k',5,1,10,11],['g',6,2,8,9],['k',1,4,10,11],['w',2,5,8,9],['n',3,6,3,3],['d',7,7,2,1],['d',3,10,6,1],['d',3,12,4,1]]),
  dice: lqRects([['k',2,2,12,12],['w',3,3,10,10],['r',5,5,2,2],['r',9,5,2,2],['r',7,7,2,2],['r',5,9,2,2],['r',9,9,2,2]]),
  flag: lqRects([['k',3,1,2,14],['k',5,2,9,7],['n',5,3,8,5],['y',7,4,3,3],['k',1,14,6,1]])
};
let LQ_ICO = null;
function lqIco(){
  if (LQ_ICO) return LQ_ICO; LQ_ICO = {};
  Object.keys(LQ_SPR).forEach(k => {
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
    LQ_SPR[k].forEach((row, j) => { for (let i = 0; i < 16; i++) { const ch = row[i] || '.'; if (ch !== '.') { x.fillStyle = LQ_PAL[ch]; x.fillRect(i, j, 1, 1); } } });
    LQ_ICO[k] = c.toDataURL();
  });
  return LQ_ICO;
}
const LQ_F = [
  { name: '小工具', items: [['wave', '白噪音'], ['cal', '排程'], ['note', '筆記'], ['cards', '小卡']] },
  { name: '遊戲', items: [['dice', '擲骰子'], ['flag', '闖關']] }
];
const LQ_CUR = '<svg viewBox="0 0 12 18" aria-hidden="true"><path d="M1 1v13l3-3 2 5 2-1-2-5h4z" fill="#fff" stroke="#17160f" stroke-width="1" stroke-linejoin="miter"/></svg>';
const lqWait = ms => new Promise(r => setTimeout(r, ms));
const lqIm = k => `<img src="${lqIco()[k]}" alt="">`;
function lqHTML(name){
  return `<div class="lqx user" role="group" aria-label="${name}示範">
  <div class="lqd">
    ${LQ_F.map((f, i) => `<button type="button" class="lqi" data-lq="f${i}">${lqIm('folder')}<span>${f.name}</span></button>`).join('')}
    <div class="lqw" hidden><div class="lqt">${lqIm('folder')}<b></b><button type="button" class="lqk" data-lq="x" aria-label="關閉"></button></div><div class="lqf"></div><div class="lqs"></div></div>
    <span class="lqz"></span>
    <div class="lqm" hidden><em>DESK</em><div>${LQ_F.map((f, i) => `<button type="button" data-lq="f${i}">${lqIm('folder')}${f.name}</button>`).join('')}<hr><button type="button" data-lq="off">${lqIm('pc')}關機…</button></div></div>
  </div>
  <div class="lqb"><button type="button" class="lqst" data-lq="start">${lqIm('pc')}開始</button><span class="lqtk" hidden>${lqIm('folder')}<b></b></span><span class="lqc">--:--</span></div>
  <div class="lqo" hidden><pre></pre></div>
  <span class="lqcur">${LQ_CUR}</span>
</div>`;
}
const lqQ = (x, s) => x.querySelector(s);
function lqMenu(x, on){ lqQ(x, '.lqm').hidden = !on; lqQ(x, '.lqst').classList.toggle('on', on); }
function lqClose(x){ lqQ(x, '.lqw').hidden = true; lqQ(x, '.lqtk').hidden = true; x.querySelectorAll('.lqi').forEach(b => b.classList.remove('sel')); }
/* 開資料夾：先選取圖示，虛線外框從圖示分 6 格放大到視窗位置，視窗才出現 */
function lqOpen(x, i, from){
  const f = LQ_F[i], w = lqQ(x, '.lqw'), d = lqQ(x, '.lqd'), z = lqQ(x, '.lqz'), n = x._n = (x._n || 0) + 1;
  lqMenu(x, false);
  x.querySelectorAll('.lqi').forEach((b, j) => b.classList.toggle('sel', j === i));
  lqQ(w, '.lqt b').textContent = f.name; lqQ(x, '.lqtk b').textContent = f.name;
  lqQ(w, '.lqf').innerHTML = f.items.map(it => `<span>${lqIm(it[0])}${it[1]}</span>`).join('');
  lqQ(w, '.lqs').textContent = f.items.length + ' 個項目';
  w.style.left = ''; w.style.top = ''; w.hidden = false; lqQ(x, '.lqtk').hidden = false;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !from || !z.animate) return Promise.resolve();
  const D = d.getBoundingClientRect(), a = from.getBoundingClientRect(), b = w.getBoundingClientRect();
  const k = r => ({ left: r.left - D.left + 'px', top: r.top - D.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  w.style.visibility = 'hidden'; z.style.display = 'block';
  return new Promise(res => { z.animate([k(a), k(b)], { duration: 260, easing: 'steps(6, end)' }).onfinish = () => { z.style.display = ''; if (x._n === n) w.style.visibility = ''; res(); }; });
}
/* 開機：文字一行一行出來，接著桌面圖示依序跳出（每個晚 120ms） */
function lqBoot(x){
  const o = lqQ(x, '.lqo'), pre = lqQ(o, 'pre'), n = x._b = (x._b || 0) + 1;
  const lines = ['<b>DESK 95</b> 開機自我測試', '記憶體 640K …… OK', '載入 App ×6 …… OK', '準備桌面 ▮'];
  lqClose(x); lqMenu(x, false); o.hidden = false; o.className = 'lqo'; pre.innerHTML = '';
  lines.forEach((t, i) => setTimeout(() => { if (x._b === n && x.isConnected) pre.innerHTML = lines.slice(0, i + 1).join('\n'); }, 80 + i * 300));
  return lqWait(80 + lines.length * 300 + 200).then(() => {
    if (x._b !== n || !x.isConnected) return;
    o.hidden = true; x.classList.remove('in'); void x.offsetWidth; x.classList.add('in');
  });
}
function lqOff(x){ const o = lqQ(x, '.lqo'); x._b = (x._b || 0) + 1; lqClose(x); lqMenu(x, false); o.hidden = false; o.className = 'lqo off'; lqQ(o, 'pre').innerHTML = '現在可以放心\n關掉這個分頁了。\n<i>（點一下回到桌面）</i>'; }
function lqDo(x, a, el){
  if (a === 'start') return lqMenu(x, lqQ(x, '.lqm').hidden);
  if (a === 'x') return lqClose(x);
  if (a === 'off') return lqOff(x);
  if (a[0] === 'f') return lqOpen(x, +a[1], el.classList.contains('lqi') ? el : lqQ(x, '.lqst'));
}
/* 假游標：移到目標中心，按一下（縮一下） */
function lqPut(x, el, instant){
  const c = lqQ(x, '.lqcur'), X = x.getBoundingClientRect(), r = el.getBoundingClientRect();
  if (instant) c.style.transition = 'none';
  c.style.transform = `translate(${r.left + r.width / 2 - X.left}px,${r.top + r.height * .55 - X.top}px)`;
  if (instant) { void c.offsetWidth; c.style.transition = ''; }
}
function lqHit(x){ const c = lqQ(x, '.lqcur'); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
async function lqDemo(x, ok){
  const go = ms => lqWait(ms).then(() => { if (!ok() || !x.isConnected) throw 0; });
  const ico = x.querySelectorAll('.lqi');
  try {
    x.classList.remove('user');
    if (!x._booted) { x._booted = 1; await lqBoot(x); await go(900); }
    for (let i = 0; i < LQ_F.length; i++) {
      lqPut(x, ico[i]); await go(650);
      lqHit(x); ico.forEach((b, j) => b.classList.toggle('sel', j === i)); await go(240);
      lqHit(x); await lqOpen(x, i, ico[i]); await go(1500);
      lqPut(x, lqQ(x, '.lqk')); await go(600);
      lqHit(x); lqClose(x); await go(500);
    }
    lqPut(x, lqQ(x, '.lqst')); await go(650);
    lqHit(x); lqMenu(x, true); await go(1100);
    lqPut(x, lqQ(x, '.lqm [data-lq="off"]')); await go(600);
    lqHit(x); lqOff(x); await go(1500);
    await lqBoot(x); await go(1000);
  } catch (_) { if (x.isConnected) x.classList.add('user'); }
}
let lqIO = null;
function initLqs(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!lqIO && 'IntersectionObserver' in window) lqIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), { threshold: .5 });
  document.querySelectorAll('.lqx:not([data-on])').forEach((x, i) => {
    x.dataset.on = '1'; if (lqIO) lqIO.observe(x);
    const clock = () => { if (!x.isConnected) return; const d = new Date(); lqQ(x, '.lqc').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); setTimeout(clock, 20000); };
    clock();
    const touched = () => { x._user = performance.now(); x.classList.add('user'); };
    x.addEventListener('pointerdown', touched, true);
    x.addEventListener('click', ev => {
      ev.stopPropagation();
      const o = ev.target.closest('.lqo'); if (o) { if (o.classList.contains('off')) lqBoot(x); else { x._b++; o.hidden = true; } return; }
      const b = ev.target.closest('[data-lq]');
      if (b) return lqDo(x, b.dataset.lq, b);
      if (!ev.target.closest('.lqm, .lqw')) { lqMenu(x, false); x.querySelectorAll('.lqi').forEach(k => k.classList.remove('sel')); }
    });
    /* 拖標題列移動視窗，不讓它跑出桌面 */
    const w = lqQ(x, '.lqw'), t = lqQ(x, '.lqt'), d = lqQ(x, '.lqd'); let drag = null;
    t.addEventListener('pointerdown', ev => { if (ev.target.closest('.lqk')) return; drag = { x: ev.clientX - w.offsetLeft, y: ev.clientY - w.offsetTop }; t.setPointerCapture(ev.pointerId); });
    t.addEventListener('pointermove', ev => {
      if (!drag) return;
      w.style.left = Math.max(-w.offsetWidth * .6, Math.min(d.clientWidth - w.offsetWidth * .4, ev.clientX - drag.x)) + 'px';
      w.style.top = Math.max(0, Math.min(d.clientHeight - t.offsetHeight, ev.clientY - drag.y)) + 'px';
    });
    const end = () => { drag = null; }; t.addEventListener('pointerup', end); t.addEventListener('pointercancel', end);
    if (still) return;
    const idle = () => performance.now() - (x._user || -1e9) > 9000;
    const tick = async () => {
      if (!x.isConnected) { if (lqIO) lqIO.unobserve(x); return; }
      if (x._vis && !document.hidden && idle()) await lqDemo(x, idle);
      setTimeout(tick, 700);
    };
    setTimeout(tick, 900 + i * 300);
  });
}
