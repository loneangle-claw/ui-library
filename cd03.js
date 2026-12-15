/* CD-03 轉角打勾卡片（五個等級）：可選取的方案卡，選中時左上角放一顆打勾圓章，卡片邊框在圓章周圍挖出缺口。
   照原片一級一級往上做：1 border-radius（打勾壓在轉角上）→ 2 corner-shape: scoop（轉角往內挖成圓弧）→
   3 border-shape: shape()（缺口用直線、圓弧、曲線平順接進兩條邊）→ 4 polygon(round) 五個點圍著打勾 →
   5 把點往外推成菱形，打勾移進缺口，邊框剛好抱住打勾的一半。所有數值都從 --check 與 --gap 算出，字級變大缺口跟著變大。
   畫面照原片：上方五格等級分頁（進度條＋✓）、逐字出現的旁白字幕（關鍵字有彩色底線）、中間舞台（整張卡片／轉角特寫兩種鏡頭，
   切換時 viewBox 平滑推拉）、下方對應等級的 CSS 程式碼（目前講到的行高亮、其他變暗）、瀏覽器支援標籤。
   畫法：卡片外框用 SVG path，由 JS 依各等級的 CSS 演算法算出幾何（在所有瀏覽器都長一樣，含 iPhone Safari）；
   左上角那段取 220 個等距取樣點，等級之間逐點補間，所以缺口是連續變形的。
   可以操作：點卡片選取／取消、點等級分頁跳級、拖 --check / --gap / 字級 滑桿即時重算缺口與程式碼。
   對外：cnHTML(name)、initCns()。外觀在 style.css 的 .cnx。 */
const CN = {W: 390, H: 626};
const CN_N = 220;
const CN_VB = {full: [-56, -92, 390], close: [-52, -42, 150]};   /* x0, y0, 寬（高＝寬÷1.3） */
const CN_LV = ['Radius', 'Scoop', 'Shape', 'Round', 'Diamond'];
const CN_COL = {line: '#e46fe0', arc: '#4ade80', curve: '#ff7a59', yel: '#fbbf24', pink: '#ff6f9a', gap: '#34d3a0', blue: '#3d7bf5'};
const cnCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const cnL = (a, b, u) => a + (b - a) * u;
const cnIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
let cnIO_ = null;

/* ---------- 幾何：照各等級的 CSS 演算法算出左上角那段 ---------- */
function cnGeo(lvl, o){
  const u = o.fs, chk = o.check * u, gap = o.gap * u, r = chk / 2 + gap, W = 264 / 16 * u, H = 136 / 16 * u;
  const K = Math.min(Math.max(4 * u, r * 3.3), Math.min(W, H) - r - 2);
  const G = {u, chk, gap, r, W, H, K, segs: [], verts: [], rounds: [], shorts: [], ck: [0, 0]};
  const line = (a, b) => G.segs.push({k: 'line', a, b});
  const arc = (c, rr, a0, a1) => G.segs.push({k: 'arc', c, rr, a0, a1});
  const quad = (a, q, b) => G.segs.push({k: 'curve', a, q, b});
  if (lvl <= 1) { line([0, K], [0, r]); arc([r, r], r, Math.PI, Math.PI * 1.5); line([r, 0], [K, 0]); }
  else if (lvl === 2) { line([0, K], [0, r]); arc([0, 0], r, Math.PI / 2, 0); line([r, 0], [K, 0]); }
  else if (lvl === 3) {
    const s = r / 5, a = r + 2 * s, b = r + s / 2;
    /* 圓弧：(s,r)→(r,s)，半徑 b，逆時針（往打勾那側凹） */
    const m = (s + r) / 2, h = Math.hypot(r - s, s - r) / 2, d = Math.sqrt(Math.max(0, b * b - h * h)), cc = m - d / Math.SQRT2;
    line([0, K], [0, a]); quad([0, a], [0, b], [s, r]);
    arc([cc, cc], b, Math.atan2(r - cc, s - cc), Math.atan2(s - cc, r - cc));
    quad([r, s], [b, 0], [a, 0]); line([a, 0], [K, 0]);
  } else {
    let pts;
    if (lvl === 4) { const c = r * Math.tan(Math.PI / 12), e = r + c; pts = [[0, e], [2 * c, e], [r, r], [e, 2 * c], [e, 0]]; G.shorts = [[[0, e], [2 * c, e]], [[e, 2 * c], [e, 0]]]; }
    else { const c = r * Math.SQRT2; pts = [[0, c], [c, 2 * c], [2 * c, c], [c, 0]]; G.ck = [c, c]; }
    G.verts = pts;
    const all = [[0, H], ...pts, [W, 0]], cur = [[0, K]];
    for (let i = 1; i < all.length - 1; i++) {
      const P = all[i - 1], V = all[i], Nx = all[i + 1];
      const l1 = Math.hypot(P[0] - V[0], P[1] - V[1]), l2 = Math.hypot(Nx[0] - V[0], Nx[1] - V[1]);
      const u1 = [(P[0] - V[0]) / l1, (P[1] - V[1]) / l1], u2 = [(Nx[0] - V[0]) / l2, (Nx[1] - V[1]) / l2];
      const al = Math.acos(cnCl(u1[0] * u2[0] + u1[1] * u2[1], -1, 1));
      let t = r / Math.tan(al / 2); t = Math.min(t, l1 / 2, l2 / 2); const rr = t * Math.tan(al / 2);
      const T1 = [V[0] + u1[0] * t, V[1] + u1[1] * t], T2 = [V[0] + u2[0] * t, V[1] + u2[1] * t];
      const bx = u1[0] + u2[0], by = u1[1] + u2[1], bl = Math.hypot(bx, by), dd = rr / Math.sin(al / 2), C = [V[0] + bx / bl * dd, V[1] + by / bl * dd];
      line(cur[0], T1);
      let a0 = Math.atan2(T1[1] - C[1], T1[0] - C[0]), a1 = Math.atan2(T2[1] - C[1], T2[0] - C[0]);
      while (a1 - a0 > Math.PI) a1 -= Math.PI * 2; while (a0 - a1 > Math.PI) a1 += Math.PI * 2;
      arc(C, rr, a0, a1); G.rounds.push({c: C, rr, v: V, a0, a1}); cur[0] = T2;
    }
    line(cur[0], [K, 0]);
  }
  return G;
}
function cnSegPts(sg, n){
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (sg.k === 'line') out.push([cnL(sg.a[0], sg.b[0], t), cnL(sg.a[1], sg.b[1], t)]);
    else if (sg.k === 'arc') { const a = cnL(sg.a0, sg.a1, t); out.push([sg.c[0] + Math.cos(a) * sg.rr, sg.c[1] + Math.sin(a) * sg.rr]); }
    else { const v = 1 - t; out.push([v * v * sg.a[0] + 2 * v * t * sg.q[0] + t * t * sg.b[0], v * v * sg.a[1] + 2 * v * t * sg.q[1] + t * t * sg.b[1]]); }
  }
  return out;
}
function cnSample(G){
  const d = []; G.segs.forEach(sg => { const p = cnSegPts(sg, sg.k === 'line' ? 24 : 40); if (d.length) p.shift(); d.push(...p); });
  const cum = [0]; for (let i = 1; i < d.length; i++) cum.push(cum[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const L = cum[cum.length - 1], out = []; let j = 1;
  for (let i = 0; i < CN_N; i++) { const s = L * i / (CN_N - 1); while (j < cum.length - 1 && cum[j] < s) j++; const f = (s - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); out.push([cnL(d[j - 1][0], d[j][0], f), cnL(d[j - 1][1], d[j][1], f)]); }
  return out;
}
const cnF = v => (Math.round(v * 100) / 100).toString();
function cnPathD(pts, W, H, r, K){
  let s = `M${cnF(K)} 0H${cnF(W - r)}A${cnF(r)} ${cnF(r)} 0 0 1 ${cnF(W)} ${cnF(r)}V${cnF(H - r)}A${cnF(r)} ${cnF(r)} 0 0 1 ${cnF(W - r)} ${cnF(H)}H${cnF(r)}A${cnF(r)} ${cnF(r)} 0 0 1 0 ${cnF(H - r)}`;
  for (const p of pts) s += `L${cnF(p[0])} ${cnF(p[1])}`;
  return s + 'Z';
}
const cnSegD = sg => { const p = cnSegPts(sg, sg.k === 'line' ? 1 : 24); return 'M' + p.map(q => cnF(q[0]) + ' ' + cnF(q[1])).join('L'); };

/* ---------- 程式碼 ---------- */
function cnCode(lvl, o){
  const ck = `${cnF(o.check)}em`, gp = `${cnF(o.gap)}em`;
  const head = ['.card {', `  --check: ${ck};`, `  --gap: ${gp};`, '  --r: calc(var(--check) / 2 + var(--gap));'];
  if (lvl <= 1) return [...head, '  border-radius: var(--r);', '}'];
  if (lvl === 2) return [...head, '  border-radius: var(--r);', '  corner-top-left-shape: scoop;', '}'];
  if (lvl === 3) return [...head, '  --s: calc(var(--r) / 5);', '  --a: calc(var(--r) + var(--s) * 2);', '  --b: calc(var(--r) + var(--s) / 2);', '  border-shape: shape(', '    from var(--a) 0,', '    hline to calc(100% - var(--r)),', '    arc to 100% var(--r) of var(--r) cw,', '    vline to calc(100% - var(--r)),', '    arc to calc(100% - var(--r)) 100%', '      of var(--r) cw,', '    hline to var(--r),', '    arc to 0 calc(100% - var(--r)) of var(--r) cw,', '    vline to var(--a),', '    curve to var(--s) var(--r) with 0 var(--b),', '    arc to var(--r) var(--s) of var(--b),', '    curve to var(--a) 0 with var(--b) 0,', '    close', '  );', '}'];
  if (lvl === 4) return [...head, '  --c: calc(var(--r) * tan(15deg));', '  --e: calc(var(--r) + var(--c));', '  border-shape: polygon(round var(--r),', '    0 var(--e), calc(var(--c) * 2) var(--e),', '    var(--r) var(--r),', '    var(--e) calc(var(--c) * 2), var(--e) 0,', '    100% 0, 100% 100%, 0 100%);', '}'];
  return [...head, '  --c: calc(var(--r) * sqrt(2));', '  border-shape: polygon(round var(--r),', '    0 var(--c), var(--c) calc(var(--c) * 2),', '    calc(var(--c) * 2) var(--c), var(--c) 0,', '    100% 0, 100% 100%, 0 100%);', '}'];
}
const CN_VC = {'--check': '#ff7b93', '--gap': '#5ee0c0'};
function cnHi(line){
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return line.replace(/(\.card)|(--[a-z]+)|(\b(?:border-radius|border-shape|corner-top-left-shape)\b)|(\b(?:calc|var|sqrt|tan|polygon|shape)\b)|(\b(?:from|hline|vline|arc|curve|to|of|with|cw|close|round|scoop)\b)|(-?\d*\.?\d+(?:em|deg|%)?)|([^\s\w]+)|(\s+)|(\w+)/g, (m, sel, cv, prop, fn, kw, num, pun, sp, w) => {
    if (sel) return `<i style="color:#8fe3a8">${sel}</i>`;
    if (cv) return `<i style="color:${CN_VC[cv] || '#ffd166'}">${cv}</i>`;
    if (prop) return `<i style="color:#a9b4ff">${prop}</i>`;
    if (fn) return `<i style="color:#c9b8ff">${fn}</i>`;
    if (kw) return `<i style="color:#ff7a8a">${kw}</i>`;
    if (num) return `<i style="color:#7fb0ff">${num}</i>`;
    if (pun) return `<i style="color:#8b93a7">${esc(pun)}</i>`;
    return esc(m);
  });
}

/* ---------- 自動播放腳本（照原片旁白） ---------- */
const CN_STEPS = [
  {lvl: 5, view: 'full', cap: "It's amazing what modern CSS can do with [one corner]{bg}", d: 3.4},
  {lvl: 0, view: 'full', cap: "Let's build it up, [one level at a time]{w}", ann: 'frame', d: 3.2},
  {lvl: 1, view: 'full', cap: 'Level one: a [border radius]{b}', focus: ['border-radius'], d: 2.8},
  {lvl: 1, view: 'full', cap: 'and a check on the corner', d: 2.2},
  {lvl: 1, view: 'close', cap: '', ann: 'check', focus: ['--check:'], d: 1.8},
  {lvl: 1, view: 'close', cap: '', ann: 'gap', focus: ['--gap:'], d: 1.8},
  {lvl: 1, view: 'close', cap: '', ann: 'r', focus: ['--r:'], d: 2.0},
  {lvl: 2, view: 'close', cap: 'Level two: one line of [corner-shape…]{b}', focus: ['corner-top-left-shape'], d: 3.0},
  {lvl: 2, view: 'close', cap: 'and the corner scoops around the check', focus: ['corner-top-left-shape'], d: 2.6},
  {lvl: 3, view: 'close', cap: 'Level three: [border-shape]{b}', focus: ['--s:', '--a:', '--b:', 'border-shape'], d: 2.6},
  {lvl: 3, view: 'close', cap: 'It takes a path, so the cut can curve into the edges', ann: 'curves', focus: ['curve to'], d: 3.4},
  {lvl: 3, view: 'close', cap: 'You write that path with [lines,]{line} [arcs,]{arc} and [curves]{curve}', ann: 'lac', focus: ['line to', 'arc to', 'curve to', 'from '], d: 3.8},
  {lvl: 4, view: 'close', cap: 'Level four: [polygon,]{b} with round', focus: ['polygon', '--c:', '--e:'], d: 2.8},
  {lvl: 4, view: 'close', cap: 'Place five points around the check…', ann: 'pts', focus: ['0 var(--e)', 'var(--r) var(--r),', 'var(--e) 0'], d: 3.0},
  {lvl: 4, view: 'close', cap: 'and round turns every point into a curve', ann: 'pts', focus: ['round var'], d: 2.8},
  {lvl: 4, view: 'close', cap: 'Each corner can only round as far as its [sides allow]{b}', ann: 'short', focus: ['round var'], d: 3.2},
  {lvl: 4, view: 'close', cap: 'So the short sides keep these corners small', ann: 'small', focus: ['0 var(--e)', 'var(--e) 0'], d: 2.8},
  {lvl: 4, view: 'close', cap: 'and the curve hugs the check', ann: 'hug', focus: ['var(--r) var(--r),'], d: 2.6},
  {lvl: 5, view: 'close', cap: 'Level five: move the points out, into a diamond', ann: 'pts', focus: ['--c:', '0 var(--c)', 'var(--c) 0'], d: 3.4},
  {lvl: 5, view: 'close', cap: 'and the border hugs half the check', ann: 'hug', focus: ['calc(var(--c) * 2) var(--c)'], d: 2.8},
  {lvl: 5, view: 'full', cap: 'Every value comes from the check and the gap', focus: ['--check:', '--gap:'], d: 3.0},
  {lvl: 5, view: 'full', cap: 'so the cut scales with your text', fs: 19.5, d: 3.0},
  {lvl: 5, view: 'full', cap: 'Levels three to five work in Chrome and Edge for now', d: 3.4}
];
const CN_BADGE = ['', '', 'Chrome 139 ・ Safari 27.3 beta', 'Chrome / Edge 147', 'Chrome / Edge 150', 'Chrome / Edge 150'];
function cnCapHTML(cap){
  let i = 0; const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return cap.replace(/\[([^\]]+)\]\{(\w+)\}|(\S+)/g, (m, grp, sty, w) => {
    if (!grp) return `<span class="w" style="--i:${i++}">${esc(w)}</span>`;
    const ws = grp.split(' ').map(t => `<span class="w" style="--i:${i++}">${esc(t)}</span>`).join(' ');
    return `<span class="k k-${sty}" style="--i:${i - 1}">${ws}</span>`;
  });
}
function cnHTML(name){
  const tabs = CN_LV.map((t, i) => `<button type="button" class="cntab" data-cn="lv" data-l="${i + 1}"><i class="bar"><b></b></i><span>${i + 1}. ${t}</span></button>`).join('');
  return `<div class="cnx" role="img" aria-label="${name}">
<div class="cnbar"><b>轉角打勾卡片</b><button type="button" data-cn="auto" class="on">自動播放</button><button type="button" data-cn="view">轉角特寫</button><button type="button" data-cn="sel">取消選取</button></div>
<div class="cnst"><div class="cnpg">
<div class="cntabs">${tabs}</div>
<div class="cncap"><p></p></div>
<div class="cnstage"><svg class="cnsvg" viewBox="-56 -92 390 300" preserveAspectRatio="xMidYMid meet">
<g class="frm"><rect class="fr"/><rect class="h h0" width="5" height="5"/><rect class="h h1" width="5" height="5"/><rect class="h h2" width="5" height="5"/><rect class="h h3" width="5" height="5"/><text class="fl">Card</text><g class="sz"><rect x="-25" y="-6.5" width="50" height="13" rx="3"/><text y="2.6">264 × 136</text></g></g>
<path class="cbody"/>
<g class="txt"><text class="pr" x="247" y="35">$49</text><text class="t1" x="16" y="94">Extended warranty</text><text class="t2" x="16" y="115">Two more years of free repairs</text></g>
<g class="hl"></g><g class="an"></g>
<g class="cck"><circle r="12"/><path d="M-4.6 .4 -1.3 3.7 4.9-3.1"/></g>
<g class="an2"></g>
</svg><i class="fade"></i></div>
<div class="cncode"><pre></pre></div>
<div class="cnbadge"></div>
</div></div>
<div class="cnctl"><label><span>--check</span><input type="range" data-cn="check" min="1" max="2.5" step=".05" value="1.5"><em>1.5em</em></label><label><span>--gap</span><input type="range" data-cn="gap" min="0" max=".6" step=".05" value=".25"><em>.25em</em></label><label><span>字級</span><input type="range" data-cn="fs" min="13" max="22" step=".5" value="16"><em>16px</em></label></div>
<p class="cnhint">點卡片選取／取消・點上方等級跳級・拖滑桿看缺口跟著 --check、--gap、字級重算</p></div>`;
}

function initCns(){
  if (!cnIO_ && 'IntersectionObserver' in window) cnIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.cnx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const coarse = matchMedia('(pointer: coarse)').matches, lite = coarse || thumb;
    const st = x.querySelector('.cnst'), pg = x.querySelector('.cnpg'), svg = x.querySelector('.cnsvg'), q = s => x.querySelector(s);
    const card = q('.cbody'), ck = q('.cck'), hl = q('.hl'), an = q('.an'), an2 = q('.an2'), frm = q('.frm'), txt = q('.txt'), cap = q('.cncap p'), pre = q('.cncode pre'), badge = q('.cnbadge'), fade = q('.fade');
    const tabs = [...x.querySelectorAll('.cntab')];
    const NS = 'http://www.w3.org/2000/svg';
    const O = {check: 1.5, gap: .25, fs: 16};
    const S = {lvl: 5, sel: 1, view: 'full', step: -1, stepT0: 0, auto: 1, ann: null, focus: null, annT: 0, capKey: '', codeKey: ''};
    let tw = null, cur = null, vb = {x: CN_VB.full[0], y: CN_VB.full[1], w: CN_VB.full[2]}, fsCur = 16, idle = 0;
    const effLvl = () => S.sel ? S.lvl : 0;
    function geoNow(){ return cnGeo(effLvl() || 1, {...O, fs: fsCur}); }
    function retarget(d){
      const G = cnGeo(effLvl() || 1, {...O, fs: S.fsT || O.fs}), to = cnSample(G);
      const from = cur ? cur.pts : to;
      tw = {from, to, t0: performance.now() / 1000, d: d || .75, G, ckFrom: cur ? cur.ck : G.ck, sclFrom: cur ? cur.scl : (S.sel ? 1 : 0), fsFrom: fsCur, fsTo: S.fsT || O.fs};
    }
    function fit(){ const s = st.clientWidth / CN.W; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (CN.H * s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (cnIO_) cnIO_.observe(x);
    const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || an).appendChild(e); return e; };
    /* 字幕 */
    function setCap(c){ if (S.capKey === c) return; S.capKey = c; cap.innerHTML = c ? cnCapHTML(c) : ''; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); }
    /* 程式碼 */
    function setCode(force){
      const lines = cnCode(S.lvl || 1, O), key = (S.lvl || 1) + '|' + O.check + '|' + O.gap + '|' + (S.focus || []).join('~');
      if (!force && key === S.codeKey) return; S.codeKey = key;
      const f = S.focus; let first = -1;
      pre.innerHTML = lines.map((l, i) => { const on = !f || f.some(s => l.includes(s)); if (on && f && first < 0) first = i; return `<span class="ln${f ? (on ? ' on' : ' dim') : ''}">${cnHi(l) || ' '}</span>`; }).join('');
      const lh = 16.5, vis = 8.6, top = first < 0 ? 0 : Math.max(0, Math.min(first - 1.2, lines.length - vis)); pre.style.transform = `translateY(${(-top * lh).toFixed(1)}px)`;
      badge.textContent = CN_BADGE[S.lvl] || ''; badge.classList.toggle('on', !!CN_BADGE[S.lvl]);
    }
    function setTabs(prog){
      tabs.forEach((t, i) => { const l = i + 1, done = l < S.lvl, on = l === S.lvl; t.classList.toggle('on', on); t.classList.toggle('done', done); t.querySelector('span').textContent = done ? '✓ ' + CN_LV[i] : `${l}. ${CN_LV[i]}`; t.querySelector('b').style.transform = `scaleX(${done ? 1 : on ? cnCl(prog) : 0})`; });
    }
    function goStep(i){
      const st0 = CN_STEPS[i]; S.step = i; S.stepT0 = performance.now() / 1000;
      const lvChange = st0.lvl !== S.lvl || !S.sel; S.lvl = st0.lvl; S.sel = st0.lvl ? 1 : 0;
      S.view = st0.view; S.ann = st0.ann || null; S.annT = S.stepT0; S.focus = st0.focus || null;
      S.fsT = st0.fs || null;
      if (i === 0) { S.fsT = null; }
      if (lvChange || st0.fs || (i === 0 && fsCur !== O.fs)) retarget(.8);
      setCap(st0.cap); setCode(); syncBar();
    }
    function syncBar(){ if (thumb) return; q('[data-cn="auto"]').classList.toggle('on', !!S.auto); q('[data-cn="view"]').textContent = S.view === 'full' ? '轉角特寫' : '整張卡片'; q('[data-cn="sel"]').textContent = S.sel ? '取消選取' : '選取'; }
    function manual(){ S.auto = 0; idle = performance.now() / 1000; S.fsT = null; syncBar(); }
    goStep(0); { const G = cnGeo(5, O); cur = {pts: cnSample(G), ck: G.ck, scl: 1}; tw = null; }
    if (!thumb) {
      x.addEventListener('click', e => {
        const b = e.target.closest('[data-cn]'), onCard = e.target.closest('.cbody,.cck,.txt');
        if (!b && !onCard) return;
        const k = b ? b.dataset.cn : 'card';
        if (k === 'auto') { if (S.auto) manual(); else { S.auto = 1; goStep(0); } syncBar(); return; }
        if (k === 'check' || k === 'gap' || k === 'fs') return;
        manual();
        if (k === 'lv') { const l = +b.dataset.l; S.lvl = l; S.sel = 1; S.view = 'close'; S.ann = l === 1 ? 'r' : l === 3 ? 'lac' : l >= 4 ? 'hug' : null; S.annT = performance.now() / 1000; S.focus = null; setCap(''); retarget(); setCode(); setTabs(1); }
        else if (k === 'view') { S.view = S.view === 'full' ? 'close' : 'full'; }
        else if (k === 'sel' || k === 'card') { S.sel = S.sel ? 0 : 1; if (!S.lvl) S.lvl = 5; S.ann = null; setCap(''); retarget(.6); }
        syncBar();
      });
      x.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => {
        manual(); const k = inp.dataset.cn, v = +inp.value; O[k] = v; inp.nextElementSibling.textContent = k === 'fs' ? v + 'px' : cnF(v) + 'em';
        S.ann = S.lvl === 1 ? 'r' : S.lvl >= 4 ? 'hug' : null; S.annT = performance.now() / 1000 - 1; setCap(''); retarget(.18); setCode();
      }));
    }
    let last = performance.now();
    function frame(now){
      if (!x.isConnected) { if (cnIO_) cnIO_.unobserve(x); return; }
      requestAnimationFrame(frame);
      if (!x._vis || document.hidden) { last = now; return; }
      if (lite && now - last < 32) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; const T = now / 1000;
      if (S.auto) { const st0 = CN_STEPS[S.step]; if (T - S.stepT0 > st0.d) goStep((S.step + 1) % CN_STEPS.length); }
      else if (!thumb && T - idle > 18) { S.auto = 1; goStep(0); }
      /* 補間 */
      let G;
      if (tw) {
        const u = cnIO(cnCl((T - tw.t0) / tw.d));
        cur = {pts: tw.from.map((p, i) => [cnL(p[0], tw.to[i][0], u), cnL(p[1], tw.to[i][1], u)]), ck: [cnL(tw.ckFrom[0], tw.G.ck[0], u), cnL(tw.ckFrom[1], tw.G.ck[1], u)], scl: cnL(tw.sclFrom, S.sel ? 1 : 0, u)};
        fsCur = cnL(tw.fsFrom, tw.fsTo, u); G = tw.G; if (u >= 1) { tw = null; }
      }
      G = G || cnGeo(effLvl() || 1, {...O, fs: fsCur});
      const done = !tw, u = fsCur / 16, r = G.r * fsCur / G.u, W = 264 * u, H = 136 * u, K = G.K * fsCur / G.u;
      card.setAttribute('d', cnPathD(cur.pts, W, H, r, K));
      ck.setAttribute('transform', `translate(${cnF(cur.ck[0])} ${cnF(cur.ck[1])}) scale(${(cur.scl * G.chk / 24 * fsCur / G.u).toFixed(3)})`);
      ck.style.opacity = cnCl(cur.scl * 3).toFixed(3);
      txt.setAttribute('transform', `scale(${u.toFixed(4)})`);
      /* 鏡頭 */
      const zf = S.view === 'close' ? Math.max(1, r / 16 * (G.verts.length === 4 ? 1.15 : 1)) : 1, tv = CN_VB[S.view].map(v => v * zf), k = 1 - Math.exp(-dt * 4.5);
      vb.x += (tv[0] - vb.x) * k; vb.y += (tv[1] - vb.y) * k; vb.w = Math.exp(Math.log(vb.w) + (Math.log(tv[2]) - Math.log(vb.w)) * k);
      svg.setAttribute('viewBox', `${cnF(vb.x)} ${cnF(vb.y)} ${cnF(vb.w)} ${cnF(vb.w / 1.3)}`);
      const closeness = cnCl((390 - vb.w / zf) / 240); fade.style.opacity = closeness.toFixed(3);
      /* 進度 */
      if (S.auto) { let i0 = S.step, i1 = S.step; while (i0 > 0 && CN_STEPS[i0 - 1].lvl === S.lvl) i0--; while (i1 < CN_STEPS.length - 1 && CN_STEPS[i1 + 1].lvl === S.lvl) i1++; let tot = 0, el0 = 0; for (let i = i0; i <= i1; i++) { if (i < S.step) el0 += CN_STEPS[i].d; tot += CN_STEPS[i].d; } setTabs((el0 + Math.min(T - S.stepT0, CN_STEPS[S.step].d)) / tot); } else setTabs(1);
      drawAnn(G, done, T, W, H);
      if (fsCur !== O.fs || S.fsT) setCode();
    }
    /* 標註 */
    function drawAnn(G, done, T, W, H){
      an.textContent = ''; an2.textContent = ''; hl.textContent = '';
      const sc = fsCur / G.u, aT = done ? cnCl((T - Math.max(S.annT, tw ? T : 0) - .1) / .3) : 0, a = S.ann;
      frm.style.opacity = a === 'frame' ? 1 : 0;
      if (a === 'frame') { const fr = q('.fr'); fr.setAttribute('x', 0); fr.setAttribute('y', 0); fr.setAttribute('width', W); fr.setAttribute('height', H); [[0, 0], [W, 0], [0, H], [W, H]].forEach((p, i) => { const h = q('.h' + i); h.setAttribute('x', p[0] - 2.5); h.setAttribute('y', p[1] - 2.5); }); const fl = q('.fl'); fl.setAttribute('x', 12); fl.setAttribute('y', -6); const sz = q('.sz'); sz.setAttribute('transform', `translate(${W / 2} ${H + 16})`); }
      if (!a || a === 'frame' || aT <= 0) return;
      const s = v => v * sc, P = p => [s(p[0]), s(p[1])], r = s(G.r), ckc = cur.ck, chk = s(G.chk);
      an.style.opacity = aT; an2.style.opacity = aT; hl.style.opacity = aT;
      const pill = (x0, y0, t, col, par) => { const g = el('g', {transform: `translate(${cnF(x0)} ${cnF(y0)})`}, par); el('rect', {x: -t.length * 1.9 - 3, y: -4.6, width: t.length * 3.8 + 6, height: 9.2, rx: 2.4, fill: col, 'fill-opacity': .14}, g); el('text', {class: 'pl', fill: col, 'text-anchor': 'middle', y: 2.1}, g).textContent = t; };
      const L1 = {check: 1, gap: 2, r: 3}[a] || 0;
      if (L1 >= 1) { const x0 = ckc[0] - chk / 2 - 7; el('path', {d: `M${x0 - 2} ${ckc[1] - chk / 2}h4M${x0} ${ckc[1] - chk / 2}v${chk}M${x0 - 2} ${ckc[1] + chk / 2}h4`, stroke: CN_COL.pink, 'stroke-width': .9, fill: 'none'}); pill(x0 - 17, ckc[1], '--check', CN_COL.pink); }
      if (L1 >= 2) { el('circle', {cx: ckc[0], cy: ckc[1], r: (r + chk / 2) / 2, fill: 'none', stroke: CN_COL.gap, 'stroke-opacity': .35, 'stroke-width': r - chk / 2}, an); if (L1 >= 2) pill(ckc[0] - 13, ckc[1] + r + 7, '--gap', CN_COL.gap); }
      if (a === 'r') { const d = r / Math.SQRT2; el('circle', {cx: ckc[0], cy: ckc[1], r, fill: 'none', stroke: CN_COL.yel, 'stroke-width': .7, 'stroke-dasharray': '1.6 1.6'}, an2); el('path', {d: `M${ckc[0]} ${ckc[1]}L${ckc[0] + d} ${ckc[1] - d}`, stroke: CN_COL.yel, 'stroke-width': .8}, an2); el('circle', {cx: ckc[0], cy: ckc[1], r: .9, fill: CN_COL.yel}, an2); pill(ckc[0] + d + 9, ckc[1] - d - 4, '--r', CN_COL.yel, an2); }
      const segOf = k => G.segs.filter(g => g.k === k);
      const stroke = (sg, col) => el('path', {d: cnSegD({...sg, a: sg.a && P(sg.a), b: sg.b && P(sg.b), q: sg.q && P(sg.q), c: sg.c && P(sg.c), rr: sg.rr && s(sg.rr)}), stroke: col, 'stroke-width': 2.3, fill: 'none', 'stroke-linecap': 'round'}, hl);
      if (a === 'curves') segOf('curve').forEach(g => stroke(g, CN_COL.curve));
      if (a === 'lac') { const ph = Math.floor(((T - S.annT) / 1.05) % 3.6); ['line', 'arc', 'curve'].forEach((k, i) => { if (ph === i || ph >= 3) segOf(k).forEach(g => stroke(g, CN_COL[k])); }); }
      if (a === 'pts') G.verts.forEach(v => { const [x0, y0] = P(v); el('circle', {cx: x0, cy: y0, r: 1.7, fill: '#fff', stroke: '#0d1018', 'stroke-width': .6}, an2); });
      if (a === 'small') G.rounds.filter(rd => rd.rr < G.r * .7).forEach(rd => { const C = P(rd.c); el('circle', {cx: C[0], cy: C[1], r: s(rd.rr), fill: 'none', stroke: '#ff6b6b', 'stroke-width': .7, 'stroke-dasharray': '1.4 1.4'}, an2); });
      if (a === 'small' || a === 'short') G.shorts.forEach(([p0, p1]) => { const A = P(p0), B = P(p1); el('path', {d: `M${A}L${B}`, stroke: CN_COL.curve, 'stroke-width': 2.3, 'stroke-linecap': 'round'}, hl); });
      if (a === 'hug') {
        el('circle', {cx: ckc[0], cy: ckc[1], r, fill: 'none', stroke: CN_COL.yel, 'stroke-width': .7, 'stroke-dasharray': '1.6 1.6'}, an2);
        G.rounds.filter(rd => rd.rr > G.r * .9).forEach(rd => stroke({k: 'arc', c: rd.c, rr: rd.rr, a0: rd.a0, a1: rd.a1}, CN_COL.yel));
      }
    }
    requestAnimationFrame(frame);
  });
}
