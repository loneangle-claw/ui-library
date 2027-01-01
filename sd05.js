/* SD-05 側邊欄拖曳縮放的三種轉場（Ease out／Cascade／Scrub）
   原片：uiamir36〈Sidebar transition experiments〉。品牌名換成 Workspace。 */
const YQ_IC = {
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  horn: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  sliders: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
};
const yqIc = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${YQ_IC[k]}</svg>`;
const YQ_NAV = [['inbox', 'Inbox'], ['bag', 'Orders'], ['box', 'Products'], ['users', 'Customers'], ['horn', 'Campaigns'], ['card', 'Payments'], ['zap', 'Automations'], ['chart', 'Reports'], ['sliders', 'Settings']];
const YQ_MODES = [
  ['ease', 'Ease out', 'Snaps to icons once you drag under 160px. Labels fade in 0.16s while the width glides over 0.4s.', '拖到 160px 以下就直接吸成圖示列：文字 0.16 秒淡掉，寬度用 0.4 秒滑過去，所以邊緣到位前字已經不見。160px 以上寬度 1:1 跟著手指。'],
  ['cascade', 'Cascade', 'Follows your drag in one motion. Past 160px the labels drift left and fade from the top down, and it settles to icons when you let go. The collapse button plays it over 0.4s.', '寬度全程跟著手指。過了 160px，文字往左飄並由上往下一列一列淡掉；放手才收成圖示列。按收合鈕就是把同一段用 0.4 秒播一次。'],
  ['scrub', 'Scrub', 'Follows your drag. Labels fade as you narrow the sidebar, and it settles to icons when you let go.', '寬度跟著手指，文字透明度直接對應寬度，越窄越淡，可以來回搓；放手後才收成圖示列。']
];
const YQ_W = 216, YQ_MIN = 60, YQ_MAX = 300, YQ_SNAP = 160;
function yqHTML(name){
  const sk = `<div class="yqcard"><div class="yqrow"><i class="yqsq"></i><div><i class="yqln" style="width:100%"></i><i class="yqln" style="width:62%"></i></div></div><div class="yqfoot"><i class="yqln" style="width:44%"></i></div></div>`;
  return `<div class="yqx" aria-label="${name}"><div class="yqst"><div class="yqpg">
<div class="yqapp"><aside class="yqside"><div class="yqbrand"><i></i><b class="yqlb">Workspace</b></div>
${YQ_NAV.map(([k, t]) => `<button type="button" class="yqit">${yqIc(k)}<span class="yqlb">${t}</span></button>`).join('')}</aside>
<div class="yqhandle"><i></i><em>Drag to resize sidebar</em></div>
<main class="yqmain"><button type="button" class="yqtog" aria-label="Toggle sidebar">${yqIc('panel')}</button><div class="yqbody"><i class="yqln yqh1"></i><i class="yqln yqh2"></i><hr>${sk}${sk}</div></main></div>
<div class="yqctl"><p class="yqcap"></p><div class="yqbtns">${YQ_MODES.map((m, i) => `<button type="button" data-m="${i}">${m[1]}</button>`).join('')}<button type="button" data-m="reset">${yqIc('reset')}Reset</button></div></div>
<i class="yqcur"></i></div></div>
<p class="yqzh"></p>
<div class="yqbar"><b>側邊欄縮放轉場</b><button type="button" data-yq="auto" class="yqon">自動示範</button></div>
<p class="yqhint">用手指左右拖側邊欄右緣那條線，拖到很窄再放開；也可以按右上的收合鈕。下方三顆按鈕切換三種轉場，Reset 回到原始寬度。</p></div>`;
}
function initYqs(){
  document.querySelectorAll('.yqx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], stg = q('.yqst'), pg = q('.yqpg'), side = q('.yqside'), handle = q('.yqhandle'), cur = q('.yqcur');
    const labels = qa('.yqlb'), now = () => Date.now() / 1000, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const S = {mode: 0, w: YQ_W, lab: 1, last: YQ_W, icons: false, drag: false, anim: 0, auto: true, autoWas: 0, idle: 0, tok: 0, k: 1};
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; })).observe(x);
    new ResizeObserver(() => { S.k = Math.min(1.5, stg.clientWidth / 520); pg.style.setProperty('--s', S.k); stg.style.height = S.k * 470 + 'px'; }).observe(stg);
    const ease = t => 1 - Math.pow(1 - t, 3);
    function draw(){
      side.style.width = S.w + 'px'; handle.style.left = S.w + 'px';
      const m = YQ_MODES[S.mode][0], p = clamp((YQ_SNAP - S.w) / (YQ_SNAP - YQ_MIN), 0, 1), n = labels.length;
      labels.forEach((el, i) => { let o = 1, tx = 0;
        if (m === 'ease') o = S.lab;
        else if (m === 'cascade') { const t = clamp(p * (1 + n * .16) - i * .16, 0, 1); o = 1 - t; tx = -10 * t; }
        else o = clamp((S.w - YQ_MIN - 18) / (YQ_W - YQ_MIN - 18), 0, 1);
        el.style.opacity = o; el.style.transform = tx ? `translateX(${tx}px)` : ''; });
      side.classList.toggle('yqicons', S.w <= YQ_MIN + 1);
    }
    function glide(to, dur = .4, lab){ const id = ++S.anim, w0 = S.w, l0 = S.lab, t0 = performance.now();
      return new Promise(r => { (function f(t){ if (id !== S.anim) return r(); const e = (t - t0) / 1000;
        S.w = w0 + (to - w0) * ease(clamp(e / dur, 0, 1)); if (lab != null) S.lab = l0 + (lab - l0) * clamp(e / .16, 0, 1);
        draw(); if (e < dur) requestAnimationFrame(f); else r(); })(t0); }); }
    const collapse = () => { S.icons = true; return glide(YQ_MIN, .4, 0); };
    const expand = to => { S.icons = false; return glide(to || S.last, .4, 1); };
    function setMode(i){ S.mode = i; qa('.yqbtns [data-m]').forEach(b => b.classList.toggle('yqact', +b.dataset.m === i)); q('.yqcap').textContent = YQ_MODES[i][2]; q('.yqzh').textContent = YQ_MODES[i][3]; S.lab = S.icons ? 0 : 1; draw(); }
    function dragTo(w){ // w：設計座標下手指的位置
      const m = YQ_MODES[S.mode][0]; w = clamp(w, YQ_MIN, YQ_MAX);
      if (m === 'ease') { if (w < YQ_SNAP) { if (!S.icons) collapse(); } else { if (S.icons) { S.icons = false; S.last = w; glide(w, .4, 1); S.gl = now(); } else if (now() - (S.gl || 0) > .4) { S.anim++; S.w = w; S.lab = 1; S.last = w; draw(); } else { S.last = w; glide(w, .15, 1); } } }
      else { S.anim++; S.w = w; S.icons = false; if (w >= YQ_SNAP) S.last = w; draw(); }
    }
    function release(){ const m = YQ_MODES[S.mode][0]; if (m !== 'ease' && S.w < YQ_SNAP) collapse(); }
    const toggle = () => S.icons ? expand(Math.max(S.last, YQ_SNAP + 20)) : (S.last = Math.max(S.w, YQ_SNAP + 20), collapse());
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; cur.classList.remove('yqshow'); handle.classList.remove('yqhot'); } }
    const px = e => (e.clientX - pg.getBoundingClientRect().left) / S.k;
    handle.addEventListener('pointerdown', e => { manual(); S.drag = true; handle.setPointerCapture(e.pointerId); handle.classList.add('yqhot'); e.preventDefault(); });
    handle.addEventListener('pointermove', e => { if (S.drag) dragTo(px(e)); });
    const up = () => { if (!S.drag) return; S.drag = false; handle.classList.remove('yqhot'); release(); };
    handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
    x.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.yq === 'auto') { S.auto = !S.auto; b.classList.toggle('yqon', S.auto); S.tok++; S.autoWas = 0; cur.classList.remove('yqshow'); if (S.auto) demo(); return; }
      manual();
      if (b.classList.contains('yqtog')) toggle();
      else if (b.dataset.m === 'reset') { S.last = YQ_W; expand(YQ_W); }
      else if (b.dataset.m != null) setMode(+b.dataset.m);
      else if (b.classList.contains('yqit')) { qa('.yqit').forEach(i => i.classList.remove('yqsel')); b.classList.add('yqsel'); } });
    const sleep = (ms, tk) => new Promise(r => { const t0 = Date.now(); (function f(){ if (tk !== S.tok) return r(false); if (!x._vis && !thumb ? false : Date.now() - t0 >= ms) return r(true); if (!x._vis) return setTimeout(f, 300); setTimeout(f, 30); })(); });
    const curTo = (cx, cy) => { cur.style.transform = `translate(${cx}px,${cy}px)`; };
    async function sweep(from, to, ms, tk, y){ const t0 = performance.now(); while (tk === S.tok) { const t = clamp((performance.now() - t0) / ms, 0, 1), v = from + (to - from) * (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); dragTo(v); curTo(v, y); if (t >= 1) return true; await new Promise(r => requestAnimationFrame(r)); } return false; }
    async function demo(){ const tk = ++S.tok; cur.classList.add('yqshow');
      while (tk === S.tok) { for (let i = 0; i < 3; i++) {
        setMode(i); S.last = YQ_W; await expand(YQ_W); if (tk !== S.tok) return;
        curTo(YQ_W, 170); handle.classList.add('yqhot'); if (!await sleep(900, tk)) return;
        if (!await sweep(YQ_W, 268, 700, tk, 170)) return; if (!await sweep(268, 176, 800, tk, 170)) return; if (!await sleep(250, tk)) return;
        if (!await sweep(176, i === 0 ? 150 : 84, i === 0 ? 450 : 1500, tk, 170)) return; if (!await sleep(i === 0 ? 700 : 350, tk)) return;
        if (i === 2) { if (!await sweep(84, 150, 800, tk, 170)) return; if (!await sweep(150, 90, 800, tk, 170)) return; }
        release(); handle.classList.remove('yqhot'); if (!await sleep(1200, tk)) return;
        curTo(S.w + 26, 22); if (!await sleep(700, tk)) return; toggle(); if (!await sleep(1300, tk)) return;
        if (i === 1) { toggle(); if (!await sleep(1300, tk)) return; toggle(); if (!await sleep(1100, tk)) return; }
      } } }
    setMode(0); draw(); demo();
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
  });
}
