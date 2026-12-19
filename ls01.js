/* LS-01 同一個拖曳，六種排序手感（Instant swap／Slide swap／Lift／Make room／Tilt & lift／Jiggle & snap）
   淺灰底上 2×3 張白卡，每張是一種拖曳排序：清單三款拉右側把手、格狀兩款直接拖方塊、看板一款拖整張卡。
   每格都能真的拖（Pointer Events），沒人操作時灰色指印自動示範：把第 2 項拖到第 3 項再拖回來。
   設計尺寸 393×592（iPhone 寬），以 --s 等比縮放。對外：rzHTML(name)、initRzs()。外觀在 style.css 的 .rzx。 */
const RZ = {W: 393, H: 592};
const RZ_HAND = '<i class="rzhd"><b></b><b></b><b></b></i>';
const RZ_SKY = [['#ffc768', '#f08a3c', '#8a3412', '#fff3d6'], ['#ffa77a', '#f06a5a', '#6d2a55', '#ffe3cf'], ['#7cc2ff', '#3c84e0', '#163f86', '#e9f5ff'],
  ['#c4ec9f', '#78c56b', '#245e2c', '#f4ffd9'], ['#d2b8ff', '#8f6af0', '#40288c', '#f3ebff'], ['#3a4176', '#161a3a', '#090b19', '#ece7cf']];
function rzPic(i){
  const c = RZ_SKY[i];
  return `<svg viewBox="0 0 46 46" preserveAspectRatio="none"><defs><linearGradient id="rzk${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="46" height="46" fill="url(#rzk${i})"/><circle cx="${i % 2 ? 15 : 13}" cy="${i === 5 ? 15 : 14}" r="${i === 5 ? 4.3 : 4.6}" fill="${c[3]}" opacity=".95"/><path d="M0 31C8 26 14 25 21 29S35 35 46 28V46H0Z" fill="${c[2]}" opacity=".55"/><path d="M0 35C9 31 15 31 23 35S37 40 46 34V46H0Z" fill="${c[2]}"/></svg>`;
}
const RZ_APP = [['#ff5a83', '#ec3a62', '<path d="M12 19.2s-6.8-4.3-6.8-9.1A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 6.8 2.1c0 4.8-6.8 9.1-6.8 9.1z" fill="#fff"/>'],
  ['#2b95ff', '#1670ea', '<circle cx="12" cy="12" r="6.6" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="12" cy="12" r="2.6" fill="#fff"/>'],
  ['#43d064', '#22a845', '<path d="M8.6 6.2v11.6L18.2 12z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>'],
  ['#ffae2b', '#f98a0c', '<path d="m12 5.4 2 4.3 4.6.5-3.4 3.1 1 4.6L12 15.6l-4.2 2.3 1-4.6-3.4-3.1 4.6-.5z" fill="#fff" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/>'],
  ['#7a68f0', '#5847d8', '<rect x="6.8" y="6.8" width="10.4" height="10.4" rx="1.6" fill="none" stroke="#fff" stroke-width="2.4"/>'],
  ['#32c3e0', '#1aa0c4', '<path d="M12 6.5v11M6.5 12h11" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>']];
const rzApp = i => { const a = RZ_APP[i]; return `<i class="rzapp" style="--a:${a[0]};--b:${a[1]}"><svg viewBox="0 0 24 24">${a[2]}</svg></i>`; };
const RZ_ICO = [['#ff7a6b', '#ef4d4d'], ['#6f98ff', '#3f6ff0'], ['#ffc44d', '#f6a51f']];
/* 六格：模式、標籤、項目 */
const RZ_CELL = [
  {m: 'instant', t: 'Instant swap', it: ['Call Alex', 'Book flights', 'Pay rent']},
  {m: 'slide', t: 'Slide swap', it: ['Night Drive', 'Blue Hour', 'Golden']},
  {m: 'lift', t: 'Lift', it: ['Apples', 'Milk', 'Bread']},
  {m: 'room', t: 'Make room', it: [0, 1, 2, 3, 4, 5]},
  {m: 'tilt', t: 'Tilt &amp; lift', it: [['Fix login', '#f2585b'], ['Ship v2', '#2ebd5f'], ['Design review', '#6a5ae0']]},
  {m: 'jiggle', t: 'Jiggle &amp; snap', it: [0, 1, 2, 3, 4, 5]}
];
function rzItem(c, v, k){
  if (c.m === 'instant') return `<div class="rzit rzrow" data-k="${k}"><i class="rzck"></i><span>${v}</span>${RZ_HAND}</div>`;
  if (c.m === 'slide') return `<div class="rzit rzrow" data-k="${k}"><i class="rzic" style="--a:${RZ_ICO[k][0]};--b:${RZ_ICO[k][1]}"><b></b></i><span>${v}</span>${RZ_HAND}</div>`;
  if (c.m === 'lift') return `<div class="rzit rzrow" data-k="${k}"><span>${v}</span><em>${3 - k}</em>${RZ_HAND}</div>`;
  if (c.m === 'room') return `<div class="rzit rzpic" data-k="${k}">${rzPic(v)}</div>`;
  if (c.m === 'tilt') return `<div class="rzit rzcard" data-k="${k}"><u style="background:${v[1]}"></u><span>${v[0]}</span></div>`;
  return `<div class="rzit rzico" data-k="${k}">${rzApp(v)}</div>`;
}
function rzHTML(name){
  return `<div class="rzx" role="img" aria-label="${name}"><div class="rzst"><div class="rzpg">
<h3 class="rzh">Same drag. 6 ways to reorder.</h3>
${RZ_CELL.map((c, i) => `<section class="rzc rz-${c.m}" data-i="${i}" style="left:${i % 2 ? 209 : 10}px;top:${60 + Math.floor(i / 2) * 174}px"><div class="rzbox">${c.m === 'tilt' ? '<div class="rztray"></div>' : ''}${c.m === 'instant' || c.m === 'slide' || c.m === 'lift' ? '<i class="rzdv" style="top:48px"></i><i class="rzdv" style="top:88px"></i>' : ''}${c.it.map((v, k) => rzItem(c, v, k)).join('')}<i class="rzfg"></i></div><p class="rzl">${i + 1}&nbsp;&nbsp;${c.t}</p></section>`).join('')}
</div></div>
<div class="rzbar"><b>拖曳排序六種手感</b><button type="button" data-rz="slow">慢動作</button><button type="button" data-rz="auto" class="on">自動示範</button></div>
<p class="rzhint">每格都能直接拖：清單拉右側三條線把手、照片與 App 圖示直接拖方塊、看板卡片拖整張｜比較放開前後的差別：瞬間交換、滑開讓位、浮起放大、格狀重排、傾斜浮起、抖動吸附</p></div>`;
}
let rzIO = null;
function initRzs(){
  if (!rzIO && 'IntersectionObserver' in window) rzIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.rzx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const st = x.querySelector('.rzst'), pg = x.querySelector('.rzpg');
    const G = {s: 1, auto: true, slow: false, tok: 0};
    function fit(){ const w = st.clientWidth || RZ.W; G.s = w / RZ.W; pg.style.setProperty('--s', G.s.toFixed(5)); st.style.height = (RZ.H * G.s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (rzIO) rzIO.observe(x);
    const cells = [...x.querySelectorAll('.rzc')].map(sec => mkCell(sec));
    function mkCell(sec){
      const i = +sec.dataset.i, c = RZ_CELL[i], m = c.m, box = sec.querySelector('.rzbox'), fg = sec.querySelector('.rzfg');
      const els = [...box.querySelectorAll('.rzit')], grid = m === 'room' || m === 'jiggle';
      /* 槽位（設計 px，相對白卡） */
      const slot = k => {
        if (m === 'room') return [14 + (k % 3) * 50.7, 21 + Math.floor(k / 3) * 51];
        if (m === 'jiggle') return [11 + (k % 3) * 55, 20 + Math.floor(k / 3) * 56];
        if (m === 'tilt') return [13, 13 + k * 39];
        return [4, 8 + k * 40];
      };
      const S = {ord: els.map((_, k) => k), drag: null, idle: 0, tok: 0, user: 0};
      const place = (instant) => S.ord.forEach((k, n) => { const e = els[k]; if (S.drag && S.drag.k === k) return; const [px, py] = slot(n); if (instant) e.style.transition = 'none'; e.style.setProperty('left', px + 'px'); e.style.setProperty('top', py + 'px'); if (instant) { void e.offsetWidth; e.style.transition = ''; } });
      place(true);
      function hitIndex(px, py){
        if (grid) { const w = m === 'room' ? 50.7 : 55, h = m === 'room' ? 51 : 56, o = slot(0), sz = m === 'room' ? 46 : 42;
          const col = Math.max(0, Math.min(2, Math.floor((px - o[0] + (w - sz) / 2) / w))), row = Math.max(0, Math.min(1, Math.floor((py - o[1] + (h - sz) / 2) / h))); return row * 3 + col; }
        const o = slot(0)[1], step = m === 'tilt' ? 39 : 40, hh = m === 'tilt' ? 33 : 40; return Math.max(0, Math.min(2, Math.floor((py - o + (step - hh) / 2) / step)));
      }
      function down(px, py, k){
        const e = els[k], n = S.ord.indexOf(k), [sx, sy] = slot(n);
        S.drag = {k, e, ox: px - sx, oy: py - sy, n, ly: py, vy: 0, rot: 0};
        e.classList.add('rzon'); box.classList.add('dragging');
        if (m !== 'instant') e.style.transition = 'box-shadow .25s, background-color .25s, scale .25s cubic-bezier(.3,1.4,.5,1), rotate .25s';
        move(px, py);
      }
      function move(px, py){
        const d = S.drag; if (!d) return; let tx = px - d.ox, ty = py - d.oy;
        if (!grid) { tx = slot(0)[0]; ty = Math.max(slot(0)[1] - 10, Math.min(slot(2)[1] + 10, ty)); }
        const cx = tx + (grid ? (m === 'room' ? 23 : 21) : 0), cy = ty + (grid ? (m === 'room' ? 23 : 21) : (m === 'tilt' ? 16 : 20));
        const n = hitIndex(grid ? cx : 0, cy);
        if (n !== d.n) { S.ord.splice(S.ord.indexOf(d.k), 1); S.ord.splice(n, 0, d.k); d.n = n; place(m === 'instant');
          if (m === 'jiggle') els.forEach(e => { if (e !== d.e) e.classList.add('jg'); }); }
        if (m === 'instant') { const [sx, sy] = slot(d.n); d.e.style.setProperty('left', sx + 'px'); d.e.style.setProperty('top', sy + 'px'); }
        else { d.vy = d.vy * .7 + (py - d.ly) * .3; d.ly = py; if (m === 'tilt') { d.rot = 2.6 + Math.max(-1.6, Math.min(1.6, d.vy * .5)); d.e.style.rotate = d.rot.toFixed(2) + 'deg'; } d.e.style.setProperty('left', tx.toFixed(2) + 'px'); d.e.style.setProperty('top', ty.toFixed(2) + 'px'); }
      }
      function up(){
        const d = S.drag; if (!d) return; S.drag = null; const e = d.e, [sx, sy] = slot(d.n);
        e.style.transition = m === 'instant' ? 'background-color .3s' : m === 'jiggle' ? 'left .42s cubic-bezier(.34,1.7,.5,1), top .42s cubic-bezier(.34,1.7,.5,1), scale .42s cubic-bezier(.34,1.7,.5,1), box-shadow .3s' : 'left .3s cubic-bezier(.2,.9,.3,1.1), top .3s cubic-bezier(.2,.9,.3,1.1), scale .3s cubic-bezier(.2,.9,.3,1), rotate .3s, box-shadow .3s, background-color .3s';
        e.style.setProperty('left', sx + 'px'); e.style.setProperty('top', sy + 'px'); e.style.rotate = ''; e.classList.remove('rzon'); box.classList.remove('dragging');
        if (m === 'jiggle') { setTimeout(() => els.forEach(el => el.classList.remove('jg')), 260); e.classList.add('snap'); setTimeout(() => e.classList.remove('snap'), 450); }
        setTimeout(() => { if (!S.drag) e.style.transition = ''; }, 460);
      }
      /* 真實拖曳 */
      const toLocal = ev => { const r = box.getBoundingClientRect(); return [(ev.clientX - r.left) / G.s, (ev.clientY - r.top) / G.s]; };
      box.addEventListener('pointerdown', ev => {
        const grab = grid || m === 'tilt' ? ev.target.closest('.rzit') : ev.target.closest('.rzhd'); if (!grab) return;
        const it = grab.closest('.rzit'); ev.preventDefault(); S.idle = performance.now(); S.user = 1; S.tok++; fg.classList.remove('on', 'dn');
        if (S.drag) up(); box.setPointerCapture(ev.pointerId); const [px, py] = toLocal(ev); down(px, py, +it.dataset.k);
      });
      box.addEventListener('pointermove', ev => { if (S.drag && S.user) { const [px, py] = toLocal(ev); move(px, py); } });
      const end = () => { if (S.drag && S.user) { up(); S.idle = performance.now(); } };
      box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
      /* 自動示範：灰色指印 */
      const sleep = ms => new Promise(r => setTimeout(r, ms * (G.slow ? 2.6 : 1)));
      const grabPt = k => { const n = S.ord.indexOf(k), [sx, sy] = slot(n); return grid ? [sx + (m === 'room' ? 21 : 20), sy + (m === 'room' ? 22 : 21)] : m === 'tilt' ? [sx + 74, sy + 15] : [150.5, sy + 20]; };
      const fAt = (px, py) => { fg.style.left = px.toFixed(1) + 'px'; fg.style.top = py.toFixed(1) + 'px'; };
      const tween = (a, b, ms, tk) => new Promise(res => { const t0 = performance.now(), D = ms * (G.slow ? 2.6 : 1); const f = () => { if (tk !== S.tok) return res(false); const u = Math.min(1, (performance.now() - t0) / D), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, px = a[0] + (b[0] - a[0]) * e, py = a[1] + (b[1] - a[1]) * e; fAt(px, py); move(px, py); if (u < 1) requestAnimationFrame(f); else res(true); }; requestAnimationFrame(f); });
      async function drag(k, toN, tk){
        const a = grabPt(k), [tx, ty] = slot(toN), b = grid ? [tx + (m === 'room' ? 21 : 20), ty + (m === 'room' ? 22 : 21)] : m === 'tilt' ? [a[0], ty + 15] : [a[0], ty + 20];
        fAt(a[0], a[1]); fg.classList.add('on'); await sleep(160); if (tk !== S.tok) return false;
        fg.classList.add('dn'); await sleep(m === 'instant' ? 120 : 220); if (tk !== S.tok) return false;
        down(a[0], a[1], k); await sleep(140); if (tk !== S.tok) return false;
        const mid = [a[0] + (b[0] - a[0]) * 1.08, a[1] + (b[1] - a[1]) * 1.08];
        if (!(await tween(a, grid ? b : mid, grid ? 620 : 520, tk))) return false;
        if (!grid && !(await tween(mid, b, 160, tk))) return false;
        await sleep(160); if (tk !== S.tok) return false; up(); fg.classList.remove('dn'); await sleep(260); fg.classList.remove('on'); return tk === S.tok;
      }
      async function loop(){
        const tk = ++S.tok; S.user = 0; await sleep(300 + i % 2 * 40);
        while (tk === S.tok) {
          const k = S.ord[grid ? 0 : 1]; if (!(await drag(k, grid ? 3 : 2, tk))) return; if (!(await sleep(620)) && tk !== S.tok) return;
          if (!(await drag(k, grid ? 0 : 1, tk))) return; await sleep(760);
        }
      }
      return {loop, S, stop(){ S.tok++; if (S.drag) up(); fg.classList.remove('on', 'dn'); }};
    }
    const startAll = () => cells.forEach(c => c.loop());
    x.addEventListener('click', e => { const b = e.target.closest('[data-rz]'); if (!b) return;
      if (b.dataset.rz === 'auto') { G.auto = !G.auto; b.classList.toggle('on', G.auto); if (G.auto) startAll(); else cells.forEach(c => c.stop()); }
      else { G.slow = !G.slow; b.classList.toggle('on', G.slow); } });
    /* 使用者動過的格子，閒置 6 秒後恢復示範 */
    setInterval(() => { if (!G.auto || x._vis === false) return; const t = performance.now(); cells.forEach(c => { if (c.S.user && !c.S.drag && t - c.S.idle > 6000) c.loop(); }); }, 1000);
    if (G.auto) setTimeout(startAll, 400);
  });
}
