/* UI-16 點陣三態元件組（Dot Matrix UI Kit V1）
   六個硬體感元件，每個動作都走「三段式」：Obsidian 黑曜石（深色＋鈷藍光）→ Dusk Violet 暮紫（紫粉光、橘色 LED）→ Ceramic 陶瓷（白瓷＋琥珀光、黑色點陣）。
   圖示與數字全部是畫布上的點陣 LED：圖示之間用粒子 morph（from → 中繼圖形 → to，帶爆開 burst 與旋轉 spin），外框、玻璃光標、文字是 DOM。
   版面同 UI-14／15：手機直式 390×736，頂部進度短線＋大標題，中段舞台 390×344，下段 12 行程式碼視窗，最後一頁 2×3 總覽（每格即時播放）。
   對外：mxHTML(name)、initMxs()。外觀在 style.css 的 .mxx。 */

const MX = {W: 390, H: 736, SW: 390, SH: 344, CX: 195};
const MXT = Math.PI * 2;
function mxCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
const mxL = (a, b, t) => a + (b - a) * t;
const mxSeg = (p, a, b) => mxCl((p - a) / (b - a));
const mxSm = t => { t = mxCl(t); return t * t * (3 - 2 * t); };
const mxIOC = t => { t = mxCl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const mxOC = t => { t = mxCl(t); return 1 - Math.pow(1 - t, 3); };
function mxPos3(p, p1, p2){ if (p1 === undefined){ p1 = .22; p2 = .72; } p = mxCl(p); if (p < p1) return .47 * mxIOC(p / p1); if (p < p2) return .47 + .06 * ((p - p1) / (p2 - p1)); return .53 + .47 * mxIOC((p - p2) / (1 - p2)); }
function mxBell(p, a, b, e){ if (a === undefined){ a = 0; b = 1; e = 1.25; } const s = mxSeg(p, a, b); return s <= 0 || s >= 1 ? 0 : Math.pow(Math.sin(Math.PI * s), e); }
const mxDayC = p => mxSm(mxSeg(p, .28, .68));
const mxSpr = (x, k, c) => ({x, v: 0, t: x, k: k || 200, c: c || 22});
function mxSS(s, dt){ const a = -s.k * (s.x - s.t) - s.c * s.v; s.v += a * dt; s.x += s.v * dt; if (Math.abs(s.v) < .002 && Math.abs(s.x - s.t) < .002){ s.x = s.t; s.v = 0; } }
function mxTw(){
  const T = {};
  return {
    set(k, to, ms, from){ T[k] = {a: from === undefined ? this.get(k) : from, b: to, t: 0, d: Math.max(1, ms)}; },
    now(k, v){ T[k] = {a: v, b: v, t: 1, d: 1}; },
    get(k){ const o = T[k]; return o ? o.a + (o.b - o.a) * Math.min(1, o.t / o.d) : 0; },
    tgt(k){ const o = T[k]; return o ? o.b : 0; },
    run(k){ const o = T[k]; return !!o && o.t < o.d; },
    step(dt){ for (const k in T) T[k].t += dt * 1000; }
  };
}

/* ---------- 三態配色（每個值是 r,g,b） ---------- */
const MX_KEYS = ['bgA', 'bgB', 'rimA', 'rimB', 'cav', 'cavB', 'ink', 'sub', 'mut', 'accA', 'accB', 'glow', 'led', 'chip', 'chipI', 'hot', 'hotI', 'ttl'];
const MX_PAL = {
  N: [[30, 31, 38], [12, 13, 16], [66, 68, 78], [22, 23, 28], [9, 10, 13], [19, 20, 25], [242, 243, 247], [128, 131, 142], [66, 69, 80], [98, 126, 255], [150, 172, 255], [92, 120, 255], [168, 190, 255], [40, 42, 50], [176, 180, 192], [112, 140, 255], [255, 255, 255], [250, 250, 252]],
  D: [[132, 108, 166], [52, 40, 76], [150, 132, 182], [50, 40, 72], [24, 19, 36], [42, 33, 60], [255, 255, 255], [200, 188, 218], [112, 98, 140], [255, 138, 178], [176, 134, 255], [214, 118, 255], [255, 168, 96], [66, 54, 88], [226, 216, 238], [255, 166, 92], [42, 22, 12], [255, 255, 255]],
  C: [[247, 247, 250], [222, 224, 232], [255, 255, 255], [210, 212, 220], [238, 239, 243], [250, 250, 252], [28, 29, 34], [148, 150, 160], [196, 198, 206], [255, 204, 112], [255, 176, 66], [255, 178, 72], [42, 43, 48], [234, 235, 240], [128, 130, 140], [255, 214, 150], [204, 112, 22], [24, 25, 30]],
  R: [[84, 22, 28], [22, 9, 11], [100, 50, 54], [30, 13, 15], [14, 7, 8], [30, 13, 15], [255, 240, 240], [204, 152, 152], [110, 68, 70], [255, 92, 92], [255, 140, 140], [255, 64, 64], [255, 108, 108], [70, 32, 34], [230, 190, 190], [255, 110, 110], [255, 255, 255], [255, 246, 246]]
};
function mxMix(day, dusk, danger){
  const wd = mxCl(dusk), wc = mxCl(day) * (1 - wd), wn = (1 - mxCl(day)) * (1 - wd), k = 1 - mxCl(danger || 0), o = {};
  MX_KEYS.forEach((key, i) => { o[key] = [0, 1, 2].map(j => (MX_PAL.N[i][j] * wn + MX_PAL.D[i][j] * wd + MX_PAL.C[i][j] * wc) * k + MX_PAL.R[i][j] * (1 - k)); });
  const Lm = c => .3 * c[0] + .59 * c[1] + .11 * c[2], tc = mxSm(mxSeg(Lm(o.cav), 105, 150)), tb = mxSm(mxSeg(Lm(o.bgA), 120, 175));
  if (!danger){ o.ink = mxMixC([246, 246, 250], [28, 29, 34], tc); o.sub = mxMixC(mxMixC([150, 146, 166], [200, 188, 218], wd), [140, 142, 152], tc); o.ttl = mxMixC([252, 252, 254], [24, 25, 30], tb); }
  const lum = .3 * o.hot[0] + .59 * o.hot[1] + .11 * o.hot[2]; o.hotI = lum > 165 ? mxMixC([70, 36, 10], MX_PAL.C[16], mxCl(day) * (1 - wd)) : [255, 255, 255];
  return o;
}
const mxC = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`;
const mxMixC = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * mxCl(t));
function mxApply(el, pal, day){
  const c = el._mx || (el._mx = {}), set = (k, v) => { if (c[k] !== v){ c[k] = v; el.style.setProperty(k, v); } };
  MX_KEYS.forEach(k => set('--' + k, `${pal[k][0] | 0},${pal[k][1] | 0},${pal[k][2] | 0}`));
  set('--sk', (1 - .66 * day).toFixed(3)); set('--lf', (.32 - .2 * day).toFixed(3)); set('--lg', (.85 * (1 - day)).toFixed(3));
}

/* ---------- 點陣圖形 ---------- */
const MX_P = {
  doc: 'M7 3.5h7l4 4V20.5H7z M14 3.5V7.5h4 M9.5 12h5.5 M9.5 15.5h5.5',
  check: 'M5 12.5l4.5 4.5L19 7',
  sun: 'M12 8.2a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6z M12 2.5v2.5 M12 19v2.5 M2.5 12H5 M19 12h2.5 M5.3 5.3l1.8 1.8 M16.9 16.9l1.8 1.8 M18.7 5.3l-1.8 1.8 M7.1 16.9l-1.8 1.8',
  spark: 'M12 3v18 M3 12h18 M6 6l12 12 M18 6L6 18',
  moon: 'M15.5 4a8 8 0 1 0 4.5 13.5A7 7 0 0 1 15.5 4z',
  horizon: 'M3 17h18 M6.5 20.5h11 M7 17a5 5 0 0 1 10 0 M12 5.5v3 M5.5 9.5l2 2 M18.5 9.5l-2 2',
  home: 'M4 11.5L12 4.5l8 7V20h-5.5v-5.5h-5V20H4z',
  search: 'M10.5 4.5a6 6 0 1 1 0 12a6 6 0 1 1 0-12z M15 15l5 5',
  inbox: 'M4 7h16v12H4z M4 13h4.5l1.5 2.5h4l1.5-2.5H20 M18.5 3.5h.5',
  ai: 'M12 3l2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z',
  profile: 'M12 4.5a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6z M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6',
  upload: 'M12 15.5V4 M7.5 8.5L12 4l4.5 4.5 M5 13.5v6h14v-6',
  link: 'M10 14a4 4 0 0 0 5.7 0l3.2-3.2a4 4 0 0 0-5.7-5.7l-1.2 1.2 M14 10a4 4 0 0 0-5.7 0l-3.2 3.2a4 4 0 0 0 5.7 5.7l1.2-1.2',
  air: 'M12 12.5a1 1 0 1 1 0 2a1 1 0 1 1 0-2z M8.5 16.5a5 5 0 1 1 7 0 M5.5 19.5a9 9 0 1 1 13 0',
  send: 'M3.5 11.5L20.5 4l-7 16.5-2.5-6.5z M11 14l9.5-10',
  x: 'M6.5 6.5l11 11 M17.5 6.5l-11 11',
  pin: 'M9 3.5h6 M10 3.5v5.5l-3.5 4h11L14 9V3.5 M12 13v8',
  edit: 'M4.5 19.5l4-1L19 8l-3-3L5.5 15.5z M14 7l3 3',
  trash: 'M4.5 7h15 M9.5 7V4.5h5V7 M6.5 7l1 13h9l1-13 M10.3 10.5v6 M13.7 10.5v6',
  card: 'M3.5 6.5h17v11h-17z M3.5 10.5h17 M6.5 14.5h4',
  warn: 'M12 3.5l9 16.5H3z M12 10v4.5 M12 17.2v.3',
  nodes: 'M5 4.5h14v6H5z M5 13.5h14v6H5z M8 7.5h.5 M8 16.5h.5'
};
const MX_GEN = {
  burst: () => { const o = [[0, 0]]; for (let i = 0; i < 10; i++){ const a = i / 10 * MXT; o.push([Math.cos(a) * 5.5, Math.sin(a) * 5.5], [Math.cos(a + .31) * 3, Math.sin(a + .31) * 3]); } return o; },
  orbit: () => { const o = []; for (let i = 0; i < 16; i++){ const a = i / 16 * MXT; o.push([Math.cos(a) * 5, Math.sin(a) * 5]); } for (let i = 0; i < 5; i++){ const a = i / 5 * MXT; o.push([Math.cos(a) * 2, Math.sin(a) * 2]); } return o; },
  warp: () => { const o = []; for (let i = 0; i < 24; i++){ const x = -6.5 + i * .56; o.push([x, Math.sin(i * 1.7) * .9 * (i / 24)]); } for (let i = 0; i < 6; i++) o.push([4 + (i % 3) * .7, (i < 3 ? -1 : 1) * .8]); return o; },
  vortex: () => { const o = []; for (let i = 0; i < 28; i++){ const a = i * .62, r = .5 + i * .2; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; }
};
const mxGC = {};
function mxGlyph(k){
  if (mxGC[k]) return mxGC[k];
  let d;
  if (MX_GEN[k]) d = MX_GEN[k]().map(q => [q[0] * 1.33, q[1] * 1.33]);
  else {
    const fill = k.endsWith('+'), key = fill ? k.slice(0, -1) : k, n = 17, c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'); g.scale(n / 24, n / 24); g.lineWidth = 1.75; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fff';
    const P = new Path2D(MX_P[key]); if (fill) g.fill(P); g.stroke(P);
    const im = g.getImageData(0, 0, n, n).data; d = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (im[(y * n + x) * 4 + 3] > 105) d.push([x - (n - 1) / 2, y - (n - 1) / 2]);
  }
  d.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]) || (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]));
  return (mxGC[k] = d);
}
/* draw3：A → M → B 粒子 morph（p 0..1），burst 往外推、spin 旋轉；M 省略時只畫 A */
function mxDots(g, A, M, B, p, o){
  A = typeof A === 'string' ? mxGlyph(A) : A; if (M) M = typeof M === 'string' ? mxGlyph(M) : M; if (B) B = typeof B === 'string' ? mxGlyph(B) : B;
  const n = Math.max(A.length, M ? M.length : 0, B ? B.length : 0); if (!n || o.alpha === 0) return;
  p = mxCl(p || 0); const bb = M ? Math.sin(Math.PI * p) : 0, t1 = mxIOC(p * 2), t2 = mxIOC(p * 2 - 1), rot = (o.spin || 0) * bb * (o.dir || 1), cs = Math.cos(rot), sn = Math.sin(rot);
  const pit = o.pitch * (o.raw ? 1 : .78), sz = o.size * (1 - .18 * bb), sy = o.sy || 1;
  g.fillStyle = typeof o.col === 'string' ? o.col : mxC(o.col); g.globalAlpha = o.alpha === undefined ? 1 : o.alpha; g.beginPath();
  for (let i = 0; i < n; i++){
    const a = A[Math.floor(i * A.length / n)]; let x, y;
    if (!M){ x = a[0]; y = a[1]; }
    else { const m = M[Math.floor(i * M.length / n)], c = B[Math.floor(i * B.length / n)]; if (p < .5){ x = mxL(a[0], m[0], t1); y = mxL(a[1], m[1], t1); } else { x = mxL(m[0], c[0], t2); y = mxL(m[1], c[1], t2); } }
    if (o.burst && bb){ const r = Math.hypot(x, y) || 1, push = o.burst * bb * .32; x += x / r * push; y += y / r * push; }
    const X = x * cs - y * sn, Y = x * sn + y * cs, px = o.cx + X * pit, py = o.cy + Y * pit * sy;
    g.moveTo(px + sz, py); g.arc(px, py, sz, 0, MXT);
  }
  g.fill(); g.globalAlpha = 1;
}
/* 5×7 點陣字 */
const MX_F = {
  '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110', '2': '01110100010000100010001000100011111', '3': '11111000100010000010000011000101110',
  '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110', '6': '00110010001000011110100011000101110', '7': '11111000010001000100010000100001000',
  '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010001001100', 'A': '01110100011000111111100011000110001', 'M': '10001110111010110101100011000110001',
  'P': '11110100011000111110100001000010000'
};
function mxText(g, str, cx, cy, o){
  const ch = [...str], wd = ch.map(c => c === ':' ? 1 : c === ' ' ? 3 : 5), gap = o.gap || 1, tot = wd.reduce((a, b) => a + b, 0) + gap * (ch.length - 1);
  let x0 = cx - (tot - 1) * o.pitch / 2; const sy = o.sy || 1, sz = o.size;
  g.fillStyle = typeof o.col === 'string' ? o.col : mxC(o.col); g.globalAlpha = o.alpha === undefined ? 1 : o.alpha; g.beginPath();
  ch.forEach((c, k) => {
    if (c === ':'){ [-1.2, 1.2].forEach(r => { const py = cy + r * o.pitch * sy; g.moveTo(x0 + sz, py); g.arc(x0, py, sz, 0, MXT); }); }
    else if (MX_F[c]){ const b = MX_F[c]; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (b[r * 5 + q] === '1'){ const px = x0 + q * o.pitch, py = cy + (r - 3) * o.pitch * sy; g.moveTo(px + sz, py); g.arc(px, py, sz, 0, MXT); } }
    x0 += (wd[k] + gap) * o.pitch;
  });
  g.fill(); g.globalAlpha = 1;
}

/* ---------- 程式碼視窗 ---------- */
const MX_CD = [
  {k: 'intro', title: 'Dot Matrix UI Kit V1', file: 'dotui.js', col: '#8b9cff', hl: [4, 7], code: [
    '// 3-phase Obsidian -> Dusk Violet -> Ceramic hardware',
    'export function pos3(p, p1 = 0.22, p2 = 0.72) {',
    '  if (p < p1) return 0.47 * ease.inOutCubic(p / p1);',
    '  if (p < p2) return 0.47 + 0.06 * ((p - p1)/(p2 - p1));',
    '  return 0.53 + 0.47 * ease.inOutCubic((p - p2)/(1-p2));',
    '}',
    'export const duskBell = (p) => Math.sin(Math.PI * p)**1.25;',
    'export const dayCurve = (p) => smooth(seg(p, 0.28, 0.68));',
    '',
    'applyMood(this, this.root, dayCurve(p), duskBell(p));',
    'morph.draw3(ctx, MOON, HORIZON, SUN, p, ledOpts);',
    '// True 60 fps canvas LEDs + GPU bezel crossfade']},
  {k: 'tab', title: 'Floating Tab Bar', file: 'floating-dock.js', col: '#7f9cff', hl: [6, 10], code: [
    '// Magnetic cobalt lens + Dusk warp comet transit',
    'const frac = pos3(this.p, 0.23, 0.70);',
    'this.pos = lerp(this.fromTab, this.toTab, frac);',
    'const dusk = duskBell(this.p, 0.05, 0.95, 1.25);',
    '',
    'const stretch = 1 + spd * 0.14;',
    'lens.style.transform = `translate3d(${tx}px,0,0) scale(${stretch})`;',
    'this.transitMorph.draw3(c, fromTab, WARP, toTab, p, {',
    '  cx: lensCx, cy: 22, burst: 6.8, spin: 1.55 * dir',
    '});',
    'const shock = Math.exp(-((dist - ripple * 4.5) ** 2));',
    'applyMood(this, this.root, 0, dusk);']},
  {k: 'pill', title: 'Morphing Split Pill', file: 'split-action.js', col: '#b48cff', hl: [5, 8], code: [
    '// Unfold dusk constellation bridge -> Ceramic payoff',
    'const w = lerp(168, 430, pos3(this.p, 0.24, 0.68));',
    'const dusk = duskBell(this.p, 0.05, 0.95, 1.25);',
    'const day = dayCurve(this.p);',
    '',
    'for (const tx of [w * 0.19, w * 0.5, w * 0.81]) {',
    '  const cx = lerp(w / 2, tx, prog);',
    '  drawDot(fc, cx, 28, 3.0, INK.warm, fan, glowWarm);',
    '}',
    'this.morph.draw3(tc, action, ORBIT, CHECK, p, {',
    '  burst: 4.8, spin: 1.5, ceramic: day * (1 - dusk)',
    '});']},
  {k: 'cmd', title: 'Command Palette', file: 'command-palette.js', col: '#7f9cff', hl: [6, 9], code: [
    '// Unified obsidian cavity + 3-act Ceramic world shift',
    'const day = dayCurve(this.dayP);',
    'const dusk = Math.max(duskBell(dayP), duskBell(execP));',
    '[this.hiY, this.hiVel] = spring(hiY, hiVel, targetY);',
    '',
    'const headX = lerp(8, 394, ease.inOutCubic(scanPos));',
    'this.morph.draw3(ac, MOON, HORIZON, SUN, this.dayP, {',
    '  cx: 17, cy: 17, pitch: 2.55, size: 1.95, burst: 5.0',
    '});',
    'applyMood(this, this.root, day, dusk);',
    'this.hi.style.transform = `translate3d(0,${hiY}px,0)`;',
    'this.shellEl.style.transform = `scale(${1 + dusk*0.012})`;']},
  {k: 'dial', title: 'Radial Context Dial', file: 'radial-menu.js', col: '#f5a35c', hl: [6, 9], code: [
    '// Precision 24-tick dial + inward icon spiral collapse',
    'const f = pos3(this.p, 0.24, 0.70);',
    'const ringScale = lerp(1.0, 0.56, f);',
    'const day = dayCurve(this.p);',
    '',
    'const pull = ease.inOutCubic(seg(this.p, 0, 0.34));',
    'const swirl = pull * 0.72;',
    'pos = rotateAround(rcx, rcy, itemPos, swirl, 1 - pull);',
    'this.orbMorph.draw3(oc, CLOSE, ORBIT, CHECK, p, opts);',
    'applyMood(this, this.root, day, dusk, danger);',
    'this.ringBezel.style.transform = `scale(${ringScale})`;',
    'this.centerBezel.style.transform = `scale(${1+dusk*0.035})`;']},
  {k: 'drum', title: 'Mechanical Drum Picker', file: 'drum-picker.js', col: '#7f9cff', hl: [6, 10], code: [
    '// Cylindrical 3D dot drums + PM Obsidian <-> AM Ceramic',
    '[d.pos, d.vel] = spring(d.pos, d.vel, d.target, dt);',
    'const day = dayCurve(this.dayP);',
    'const dusk = Math.max(duskBell(dayP), this.spinDusk);',
    '',
    'const angle = rel * 0.52;',
    'const y = CY + Math.sin(angle) * 90;',
    'const scaleY = Math.max(0.35, Math.cos(angle));',
    'const focus = Math.exp(-absRel * absRel * 4.5);',
    'drawDotText(c, label, 0, 0, 3.65, 2.7, col, alpha, gl);',
    'applyMood(this, this.root, day, dusk);',
    'this.flutes.style.opacity = lerp(1, 0.22, day);']},
  {k: 'toast', title: 'Live Toast Island', file: 'toast-island.js', col: '#f472b6', hl: [6, 9], code: [
    '// Dynamic toast island + recessed hardware mode rail',
    'const w = lerp(this.fromW, cfg.midW, wExpand);',
    'const dusk = duskBell(p, 0.05, 0.95, 1.25);',
    'const day = lerp(this.prevDay, cfg.endDay, dayCurve(p));',
    '',
    'this.morph.draw3(mc, icon, VORTEX, endIcon, p, {',
    '  burst: 5.0, spin: 1.5, ceramic: day * (1 - dusk)',
    '});',
    'for (let i = 0; i < 38; i++) drawDot(bc, x, 4, sz, col);',
    '[pillX, pillVel] = spring(pillX, pillVel, idx * 71);',
    'applyMood(this, this.root, day, dusk, danger);',
    'this.well.style.width = `${w.toFixed(1)}px`;']}
];
function mxEsc(s){ return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function mxHi(line){
  const re = /(\/\/.*$)|(`[^`]*`|'[^']*')|\b(const|let|this|if|return|export|function|for|of)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\()/g;
  let out = '', i = 0, m;
  while ((m = re.exec(line))){ out += mxEsc(line.slice(i, m.index)); out += `<span class="${m[1] ? 'mxcm' : m[2] ? 'mxsq' : m[3] ? 'mxkey2' : m[4] ? 'mxnu' : 'mxfn'}">${mxEsc(m[0])}</span>`; i = re.lastIndex; }
  return out + mxEsc(line.slice(i));
}

/* ---------- 元件 ---------- */
const MX_HTML = {}, MX_COMP = {};
const MX_GREEN = [92, 232, 148];

/* 1. Command Palette（intro 也用它） */
const MX_ROWS = [['New Document', 'Design Systems', '⌘N'], ['Deploy Production', 'main → edge', '⌘D'], ['Toggle Ceramic Mode', 'Night ↔ Ceramic', '⌘T'], ['Invite Collaborators', 'Copy team link', '⌘I']];
const MX_RY = [72, 101, 130, 159];
MX_HTML.cmd = () => `<div class="mxc mxcmd"><div class="mxbz mxshell" style="left:20px;top:72px;width:350px;height:196px;border-radius:21px"><div class="mxcv" style="left:7px;top:7px;right:7px;bottom:7px;border-radius:15px">
<i class="mxtile"></i><span class="mxq">Search commands...</span><b class="mxstat"></b><i class="mxkey mxk0">⌘K</i><i class="mxdiv"></i><i class="mxlens mxhi"></i>
${MX_ROWS.map((r, i) => `<div class="mxrow" data-a="row" data-i="${i}" style="top:${MX_RY[i] - 13}px"><i class="mxbul"></i><b>${r[0]}</b><em>${r[1]}</em><span class="mxkey">${r[2]}</span></div>`).join('')}
</div></div><canvas class="mxled"></canvas></div>`;
MX_HTML.intro = MX_HTML.cmd;
function mxCmdCtl(el, api, intro){
  const q = s => el.querySelector(s), tw = mxTw(), hi = mxSpr(0, 260, 25), stat = q('.mxstat'), hiEl = q('.mxhi'), rows = [...el.querySelectorAll('.mxrow')], shell = q('.mxshell');
  const S = {ico: 'doc', m: null, mode: '', ok: 0, okT: 0, day: 0, dusk: 0, t: 0, st: ''};
  const ctl = {
    mood: {day: 0, dusk: 0, danger: 0},
    reset(){ tw.now('ex', 0); tw.now('day', 0); tw.now('ok', 0); hi.x = hi.t = intro ? 2 : 0; hi.v = 0; S.ico = 'doc'; S.m = null; S.mode = ''; ctl.step(0); },
    act(a, b){
      if (a !== 'row') return; const i = +b.dataset.i; hi.t = i; const p0 = S.ico;
      if (i === 2){
        const fwd = tw.tgt('day') < .5; tw.set('day', fwd ? 1 : 0, 2600); S.mode = fwd ? 'shift' : 'unshift'; tw.set('ok', 0, 300);
        S.m = fwd ? {A: p0, M: 'sun', B: 'spark', src: 'day', inv: false} : {A: p0, M: 'moon', B: 'doc', src: 'day', inv: true}; S.ico = fwd ? 'spark' : 'doc';
      } else {
        S.mode = ['create', 'deploy', '', 'invite'][i]; tw.set('ex', 1, i === 1 ? 2100 : 1500, 0); tw.set('ok', 0, 250);
        S.m = {A: p0, M: i === 1 ? 'burst' : 'orbit', B: ['doc', 'check', '', 'link'][i], src: 'ex', inv: false}; S.ico = S.m.B;
      }
    },
    step(dt){
      tw.step(dt); mxSS(hi, dt); S.t += dt;
      const ex = tw.get('ex'), dp = tw.get('day'), exB = S.mode === 'deploy' ? mxBell(ex) : S.mode === 'create' || S.mode === 'invite' ? mxBell(ex) * .5 : 0;
      if (S.mode === 'deploy' && ex >= 1 && tw.tgt('ok') === 0) tw.set('ok', 1, 1);
      S.day = mxDayC(dp); S.dusk = Math.max(mxBell(dp), exB); ctl.mood = {day: S.day, dusk: S.dusk, danger: 0};
      let st = '';
      if (S.mode === 'deploy') st = ex < .74 ? 'Deploying...' : 'Deployed';
      else if (S.mode === 'create') st = ex < .7 ? 'Creating...' : 'Created';
      else if (S.mode === 'invite') st = ex < .7 ? 'Copying...' : 'Link copied';
      else if (S.mode === 'shift') st = dp < .62 ? 'Shifting...' : 'Ceramic Light';
      else if (S.mode === 'unshift') st = dp > .45 ? 'Shifting...' : 'Night Mode';
      if (st !== S.st){ S.st = st; stat.textContent = st; stat.classList.toggle('hotc', st === 'Ceramic Light'); stat.classList.remove('nw'); void stat.offsetWidth; stat.classList.add('nw'); }
      hiEl.style.transform = `translateY(${(mxL(MX_RY[0], MX_RY[3], (hi.x) / 3) - 13).toFixed(2)}px)`;
      const on = Math.round(hi.t); rows.forEach((r, i) => r.classList.toggle('on', i === on));
      shell.style.transform = `scale(${(1 + S.dusk * .012).toFixed(4)})`;
      S.scan = S.mode && (tw.run('ex') || tw.run('day')) ? 1 : 0; S.sa = mxL(S.sa || 0, S.scan, Math.min(1, dt * 6));
      return true;
    },
    draw(g, pal){
      const ok = tw.get('ok'); let p = 0, m = S.m;
      if (m){ p = tw.get(m.src); if (m.inv) p = 1 - p; if (m.src === 'ex' && !tw.run('ex') && p >= 1) m = null; if (m && m.src === 'day' && !tw.run('day')) m = null; }
      let col = pal.led; if (S.ico === 'check') col = mxMixC(pal.led, MX_GREEN, m ? mxSeg(p, .55, .85) : 1);
      const sc = (S.ico === 'check' ? 1 : 1) * (1 + S.dusk * .012);
      if (m) mxDots(g, m.A, m.M, m.B, p, {cx: 52, cy: 104, pitch: 1.72 * sc, size: .66, burst: 5, spin: 1.4, col});
      else mxDots(g, S.ico, null, null, 0, {cx: 52, cy: 104, pitch: 1.72 * sc, size: .66, col});
      if (S.sa > .01){ const head = (S.t * .9) % 1, hx = mxIOC(head) * 40; for (let i = 0; i < 36; i++){ const d = i - hx, a = (.18 + .82 * Math.exp(-d * d / 14)) * S.sa; mxDots(g, [[0, 0]], null, null, 0, {cx: 78 + i * 3.3, cy: 125, pitch: 1, size: .75, col: pal.led, alpha: a}); } }
      void ok;
    },
    async auto(A){
      if (intro){ await A.w(900); await A.tap(rows[2], 'row'); await A.w(3400); return; }
      await A.w(700); await A.tap(rows[1], 'row'); await A.w(2700); await A.tap(rows[2], 'row'); await A.w(3300);
    }
  };
  return ctl;
}
MX_COMP.cmd = (el, api) => mxCmdCtl(el, api, false);
MX_COMP.intro = (el, api) => mxCmdCtl(el, api, true);

/* 2. Floating Tab Bar */
const MX_TABS = [['Home', 'home'], ['Search', 'search'], ['Inbox', 'inbox'], ['AI', 'ai'], ['Profile', 'profile']];
const MX_TREST = [0, 1, 0, 1, 0];
const mxTX = i => 54.2 + i * 70.4;
MX_HTML.tab = () => `<div class="mxc mxtab"><div class="mxbz" style="left:13px;top:139px;width:364px;height:64px;border-radius:32px"><div class="mxcv" style="left:6px;top:6px;right:6px;bottom:6px;border-radius:26px"></div></div>
<i class="mxlens mxtl"></i>${MX_TABS.map((t, i) => `<button class="mxtb" data-a="tab" data-i="${i}" style="left:${(mxTX(i) - 35).toFixed(1)}px"><span>${t[0]}</span></button>`).join('')}<canvas class="mxled"></canvas></div>`;
MX_COMP.tab = (el, api) => {
  const tw = mxTw(), lens = el.querySelector('.mxtl'), labs = [...el.querySelectorAll('.mxtb')];
  const S = {from: 0, to: 0, lx: mxTX(0), v: 0};
  const ctl = {
    mood: {day: 0, dusk: 0, danger: 0},
    reset(){ S.from = S.to = 0; tw.now('tr', 1); S.lx = mxTX(0); ctl.step(0); },
    act(a, b){ if (a !== 'tab') return; const i = +b.dataset.i; if (i === S.to) return; S.from = S.to; S.to = i; tw.set('tr', 1, 1150, 0); },
    step(dt){
      tw.step(dt); const p = tw.get('tr'), frac = mxPos3(p, .23, .7), x = mxL(mxTX(S.from), mxTX(S.to), frac);
      S.v = dt > 0 ? (x - S.lx) / dt : 0; S.lx = x; S.p = p; S.frac = frac;
      const st = 1 + .14 * Math.min(1.8, Math.abs(S.v) / 420);
      const dusk = Math.max(mxL(MX_TREST[S.from], MX_TREST[S.to], frac), mxBell(p, .05, .95, 1.25) * .9);
      ctl.mood = {day: 0, dusk, danger: 0};
      lens.style.transform = `translate3d(${(x - 31).toFixed(2)}px,0,0) scaleX(${st.toFixed(3)})`;
      const act = frac < .5 ? S.from : S.to; labs.forEach((l, i) => l.classList.toggle('on', i === act));
      return true;
    },
    draw(g, pal){
      const p = S.p, dir = S.to >= S.from ? 1 : -1, bb = mxBell(p, .05, .95, 1.25), act = p < .5 ? S.from : S.to;
      MX_TABS.forEach((t, i) => {
        if (i === act) return;
        const d = Math.abs(mxTX(i) - S.lx) / 70.4, lift = 2.2 * Math.exp(-((d - .9) * (d - .9)) * 3) * bb;
        mxDots(g, t[1], null, null, 0, {cx: mxTX(i), cy: 165 - lift, pitch: 1.42, size: .5, col: mxMixC(pal.mut, pal.sub, .55), alpha: 1});
      });
      if (bb > .02) for (let k = 0; k < 8; k++) mxDots(g, [[0, 0]], null, null, 0, {cx: S.lx - dir * (30 + k * 5.5), cy: 165 + Math.sin(k * 1.3) * 2.2, pitch: 1, size: .9 - k * .07, col: pal.led, alpha: bb * (1 - k / 8)});
      mxDots(g, MX_TABS[S.from][1] + '+', 'warp', MX_TABS[S.to][1] + '+', S.from === S.to ? 0 : p, {cx: S.lx, cy: 165, pitch: 1.45, size: .62, burst: 6.8, spin: 1.55, dir, col: pal.led});
    },
    async auto(A){ for (const i of [1, 2, 3, 4, 0]){ await A.w(500); await A.tap(labs[i], 'tab'); await A.w(900); } }
  };
  return ctl;
};

/* 3. Morphing Split Pill */
const MX_PACT = {copy: ['link', 'Copying...', 'Link copied'], air: ['air', 'Sending...', 'AirDrop sent'], send: ['send', 'Sending...', 'Message sent']};
MX_HTML.pill = () => `<div class="mxc mxpill"><div class="mxbz mxpb" style="top:143px;height:54px;border-radius:27px"><div class="mxcv" style="left:6px;top:6px;right:6px;bottom:6px;border-radius:21px">
<i class="mxlens mxpl"></i><button class="mxshare" data-a="share"><i class="mxicn"></i>Share</button>
<div class="mxits"><button class="mxit" data-a="copy" style="left:4px;width:88px"><i class="mxicn"></i>Copy Link</button><button class="mxit" data-a="air" style="left:106px"><i class="mxicn"></i>AirDrop</button><button class="mxit" data-a="send" style="left:196px"><i class="mxicn"></i>Send</button><button class="mxx2" data-a="close"></button></div>
<button class="mxres" data-a="done"><i class="mxicn"></i><span></span></button></div></div><canvas class="mxled"></canvas></div>`;
MX_COMP.pill = (el, api) => {
  const tw = mxTw(), q = s => el.querySelector(s), bz = q('.mxpb'), lens = q('.mxpl'), share = q('.mxshare'), its = q('.mxits'), res = q('.mxres'), rtx = res.querySelector('span');
  const S = {mode: 'closed', w: 136, act: 'copy', txt: '', bk: null, day: 0, dusk: 0};
  const ctl = {
    mood: {day: 0, dusk: 0, danger: 0},
    reset(){ S.mode = 'closed'; tw.now('op', 0); tw.now('ac', 0); tw.now('bk', 1); S.bk = null; ctl.step(0); },
    act(a){
      if (a === 'share' && S.mode === 'closed'){ S.mode = 'open'; tw.set('op', 1, 1250, 0); }
      else if (a === 'close' && S.mode === 'open'){ S.mode = 'closed'; tw.set('op', 0, 700); }
      else if (MX_PACT[a] && S.mode === 'open' && tw.get('op') > .8){ S.mode = 'act'; S.act = a; tw.set('ac', 1, 2300, 0); }
      else if (a === 'done' && S.mode === 'act' && tw.get('ac') >= 1){ S.bk = {day: S.day, w: S.w}; S.mode = 'closed'; tw.now('op', 0); tw.set('bk', 1, 750, 0); }
    },
    step(dt){
      tw.step(dt); const op = tw.get('op'), ac = tw.get('ac'), bk = tw.get('bk');
      let w, day = 0, dusk = 0;
      if (S.mode === 'act'){ w = ac < .5 ? mxL(344, 224, mxIOC(mxSeg(ac, 0, .3))) : mxL(224, 160, mxIOC(mxSeg(ac, .55, .78))); dusk = mxBell(ac, .05, .95, 1.25); day = mxDayC(ac); }
      else { w = mxL(136, 344, mxPos3(op, .24, .68)); dusk = mxBell(op, .05, .95, 1.25); if (S.bk && bk < 1){ const e = mxIOC(bk); day = S.bk.day * (1 - e); w = mxL(S.bk.w, 136, e); } }
      S.w = w; S.day = day; S.dusk = dusk; S.op = op; S.ac = ac; ctl.mood = {day, dusk, danger: 0};
      bz.style.left = (195 - w / 2).toFixed(2) + 'px'; bz.style.width = w.toFixed(2) + 'px';
      const cw = w - 12, k = cw / 332, inAct = S.mode === 'act';
      const fullA = inAct ? mxSeg(ac, 0, .15) : 1 - mxSeg(op, .12, .42);
      const lg = inAct ? 0 : mxIOC(mxSeg(op, .62, .88)); lens.style.cssText = `left:${(lg * 4 * k).toFixed(2)}px;width:${mxL(cw, 88 * k, lg).toFixed(2)}px;opacity:${inAct ? fullA : 1}`;
      share.style.opacity = inAct ? 0 : 1 - mxSeg(op, .08, .26); share.style.pointerEvents = S.mode === 'closed' ? 'auto' : 'none';
      its.style.opacity = inAct ? 1 - mxSeg(ac, 0, .14) : mxSeg(op, .7, .95); its.style.transform = `scaleX(${k.toFixed(4)})`; its.style.pointerEvents = S.mode === 'open' && op > .8 ? 'auto' : 'none';
      [...its.children].forEach(c => { c.style.transform = `scaleX(${(1 / k).toFixed(4)})`; });
      const P = MX_PACT[S.act], txt = inAct ? (ac < .62 ? P[1] : P[2]) : '';
      if (txt !== S.txt){ S.txt = txt; rtx.textContent = txt; res.classList.remove('nw'); void res.offsetWidth; res.classList.add('nw'); S.rw = res.offsetWidth; }
      res.style.opacity = inAct ? mxSeg(ac, .1, .25) : 0; res.style.pointerEvents = inAct && ac >= 1 ? 'auto' : 'none';
      res.classList.toggle('done', inAct && ac >= .62);
      return true;
    },
    draw(g, pal){
      const cw = S.w - 12, L0 = 195 - S.w / 2 + 6, cy = 170, k = cw / 332, inAct = S.mode === 'act', op = S.op;
      if (!inAct){
        const a = 1 - mxSeg(op, .08, .26);
        if (a > .01) mxDots(g, 'upload', null, null, 0, {cx: 195 - 18, cy, pitch: 1.12, size: .5, col: pal.led, alpha: a});
        const bb = mxBell(op, .05, .95, 1.25);
        if (bb > .02 && S.mode !== 'closed' || (bb > .02 && op > 0 && op < 1)){
          const prog = mxPos3(op, .24, .68);
          [.19, .5, .81].forEach((f, i) => { const cx = L0 + mxL(cw / 2, cw * f, prog); mxDots(g, 'burst', null, null, 0, {cx, cy, pitch: .95, size: .7, col: pal.led, alpha: bb, spin: 0}); });
          for (let i = 0; i < 26; i++){ const x = L0 + cw * (.12 + .76 * i / 25); mxDots(g, [[0, 0]], null, null, 0, {cx: x, cy: cy + Math.sin(i * .9 + op * 9) * 1.5, pitch: 1, size: .5, col: pal.led, alpha: bb * .55}); }
        }
        const ia = mxSeg(op, .7, .95);
        if (ia > .01){
          mxDots(g, 'link', null, null, 0, {cx: L0 + 21 * k, cy, pitch: 1.05, size: .5, col: pal.led, alpha: ia});
          mxDots(g, 'air', null, null, 0, {cx: L0 + 121 * k, cy, pitch: 1.05, size: .5, col: pal.sub, alpha: ia});
          mxDots(g, 'send', null, null, 0, {cx: L0 + 211 * k, cy, pitch: 1.05, size: .5, col: pal.sub, alpha: ia});
          mxDots(g, 'x', null, null, 0, {cx: L0 + cw - 21, cy, pitch: .95, size: .45, col: pal.sub, alpha: ia});
        }
      } else {
        const P = MX_PACT[S.act], ac = S.ac, rw = S.rw || 90, ix = 195 - rw / 2 + 8;
        mxDots(g, P[0], 'orbit', 'check', ac, {cx: ix, cy, pitch: 1.1, size: .52, burst: 4.8, spin: 1.5, col: pal.led, alpha: mxSeg(ac, .08, .22)});
      }
    },
    async auto(A){ await A.w(700); await A.tap(share, 'share'); await A.w(1500); await A.tap(its.children[0], 'copy'); await A.w(3200); ctl.act('done'); await A.w(900); }
  };
  return ctl;
};

/* 4. Radial Context Dial */
const MX_DI = [['PIN', 'pin', -Math.PI / 2], ['EDIT', 'edit', 0], ['DELETE', 'trash', Math.PI / 2], ['SHARE', 'upload', Math.PI]];
const MX_DCX = 195, MX_DCY = 176;
MX_HTML.dial = () => `<div class="mxc mxdial"><b class="mxchip"></b><div class="mxring" style="left:${MX_DCX - 100}px;top:${MX_DCY - 100}px"><i class="mxface"></i></div>
${MX_DI.map((d, i) => `<button class="mxdl" data-a="item" data-i="${i}"><span>${d[0]}</span></button>`).join('')}
<div class="mxhub" style="left:${MX_DCX - 34}px;top:${MX_DCY - 34}px"><button class="mxbtn" data-a="center"></button></div><canvas class="mxled"></canvas></div>`;
MX_COMP.dial = (el, api) => {
  const tw = mxTw(), q = s => el.querySelector(s), ring = q('.mxring'), hub = q('.mxhub'), chip = q('.mxchip'), labs = [...el.querySelectorAll('.mxdl')], arc = mxSpr(-Math.PI / 2, 120, 18);
  const S = {sel: 0, flow: '', chipT: '', st: {}};
  const FL = {pin: ['Pinning...', 'Pinned'], edit: ['Editing...', 'Edit mode'], del: ['Deleting...', 'Deleted'], share: ['Sharing...', 'Link shared']};
  const ctl = {
    mood: {day: 0, dusk: 0, danger: 0},
    reset(){ S.sel = 0; arc.x = arc.t = -Math.PI / 2; arc.v = 0; tw.now('pp', 0); tw.now('fx', 0); S.flow = ''; ctl.step(0); },
    act(a, b){
      if (a === 'center'){ if (tw.tgt('pp') > .5){ tw.set('pp', 0, 1300); S.flow = 'unpin'; } else if (S.flow){ S.flow = ''; tw.set('fx', 0, 500); } return; }
      if (a !== 'item' || tw.get('pp') > .02) return;
      const i = +b.dataset.i; S.sel = i; let t = MX_DI[i][2]; while (t - arc.x > Math.PI) t -= MXT; while (arc.x - t > Math.PI) t += MXT; arc.t = t;
      if (i === 0){ S.flow = 'pin'; tw.set('pp', 1, 2700, 0); }
      else { S.flow = ['', 'edit', 'del', 'share'][i]; tw.set('fx', 1, 1700, 0); }
    },
    step(dt){
      tw.step(dt); mxSS(arc, dt); const pp = tw.get('pp'), fx = tw.get('fx');
      const f = mxPos3(pp, .24, .7), rs = mxL(1, .56, f), pull = mxIOC(mxSeg(pp, 0, .34)), swirl = pull * .72;
      let day = mxDayC(pp), dusk = mxBell(pp, .05, .95, 1.25), danger = 0;
      if (S.flow === 'edit' || S.flow === 'share') dusk = Math.max(dusk, mxBell(fx, 0, 1, 1.25) * .7);
      if (S.flow === 'del'){ danger = mxSeg(fx, .25, .6); dusk = Math.max(dusk, mxBell(fx, 0, .5, 1.25) * .6); }
      S.rs = rs; S.pull = pull; S.swirl = swirl; S.pp = pp; S.fx = fx; S.dusk = dusk; S.day = day; ctl.mood = {day, dusk, danger};
      ring.style.transform = `scale(${rs.toFixed(4)})`; hub.style.transform = `scale(${(1 + dusk * .035).toFixed(4)})`;
      MX_DI.forEach((d, i) => { const p = ctl.ipos(i), l = labs[i]; l.style.transform = `translate(${(p[0] - 30).toFixed(2)}px,${(p[1] + 8).toFixed(2)}px)`; l.style.opacity = (1 - pull).toFixed(3); l.classList.toggle('on', i === S.sel); });
      let ct = '';
      if (S.flow === 'pin' || (S.flow === 'unpin' && pp > .05)) ct = pp < .66 ? FL.pin[0] : FL.pin[1];
      else if (FL[S.flow] && fx > .02) ct = fx < .6 ? FL[S.flow][0] : FL[S.flow][1];
      if (ct !== S.chipT){ S.chipT = ct; if (ct){ chip.textContent = ct; chip.classList.remove('nw'); void chip.offsetWidth; chip.classList.add('nw'); } }
      chip.style.opacity = ct ? (S.flow === 'pin' || S.flow === 'unpin' ? mxSeg(pp, .04, .14) : mxSeg(fx, .02, .1)) : 0;
      return true;
    },
    ipos(i){ const a = MX_DI[i][2] + S.swirl, r = 60 * (1 - S.pull) * S.rs; return [MX_DCX + Math.cos(a) * r, MX_DCY + Math.sin(a) * r - 6 * (1 - S.pull)]; },
    draw(g, pal){
      const rs = S.rs, pull = S.pull, cx = MX_DCX, cy = MX_DCY;
      g.lineCap = 'round';
      for (let i = 0; i < 24; i++){ const a = i / 24 * MXT, big = i % 6 === 0, r1 = 88 * rs, r0 = r1 - (big ? 5 : 3) * rs; g.strokeStyle = mxC(pal.mut, (big ? .9 : .55) * (1 - .85 * S.day)); g.lineWidth = big ? 1.1 : .8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
      const aa = (1 - .45 * pull) * (1 - S.day);
      if (aa > .02){ const r = 84 * rs, a0 = arc.x - .72, a1 = arc.x + .72, ac = mxMixC(pal.ink, pal.accB, .35); g.strokeStyle = mxC(pal.glow, .22 * aa); g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); g.strokeStyle = mxC(ac, .95 * aa); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); }
      MX_DI.forEach((d, i) => { const p = ctl.ipos(i), on = i === S.sel; mxDots(g, d[1] + (on ? '+' : ''), null, null, 0, {cx: p[0], cy: p[1], pitch: 1.25 * (1 - .4 * pull), size: .5, col: on ? pal.led : pal.mut, alpha: 1 - pull}); });
      const ka = mxSeg(S.pp, .08, .3) * (1 - S.day) + mxSeg(S.pp, .08, .3) * .0;
      if (ka > .02){ const kr = 37 * mxL(1, .78, mxPos3(S.pp, .24, .7)); for (let i = 0; i < 26; i++){ const a = i / 26 * MXT + S.pp * 1.4; mxDots(g, [[0, 0]], null, null, 0, {cx: cx + Math.cos(a) * kr, cy: cy + Math.sin(a) * kr, pitch: 1, size: .75, col: pal.sub, alpha: ka}); } }
      const os = 1 + S.dusk * .035;
      mxDots(g, 'x', 'orbit', 'check', S.pp, {cx, cy, pitch: 1.55 * os, size: .62, burst: 5, spin: 1.5, col: pal.led});
    },
    async auto(A){ await A.w(800); await A.tap(labs[0], 'item', {y: -1.4}); await A.w(3900); await A.tap(q('.mxbtn'), 'center'); await A.w(1700); await A.tap(labs[1], 'item', {y: -1.4}); await A.w(2300); ctl.act('center'); S.sel = 0; arc.t = -Math.PI / 2; await A.w(800); }
  };
  return ctl;
};

/* 5. Mechanical Drum Picker */
const MX_DX = [106, 205, 290], MX_DY = 170;
MX_HTML.drum = () => `<div class="mxc mxdrum"><div class="mxbz mxdev" style="left:40px;top:73px;width:310px;height:194px;border-radius:31px"><div class="mxcv" style="left:9px;top:9px;right:9px;bottom:9px;border-radius:23px"><i class="mxflute"></i></div></div>
<i class="mxlens mxband"></i><i class="mxbdiv"></i><canvas class="mxled"></canvas></div>`;
MX_COMP.drum = (el, api) => {
  const tw = mxTw(), q = s => el.querySelector(s), fl = q('.mxflute');
  const D = [mxSpr(8, 120, 17), mxSpr(8, 120, 17), mxSpr(0, 120, 17)], N = [12, 12, 2];
  const lab = (c, i) => c === 0 ? String(((i % 12) + 12) % 12 + 1).padStart(2, '0') : c === 1 ? String(((((i % 12) + 12) % 12) * 5)).padStart(2, '0') : ['PM', 'AM'][i];
  const S = {spin: 0, drag: null, day: 0, dusk: 0};
  function setAM(t){ if (Math.round(D[2].t) !== t || true){ D[2].t = t; tw.set('dp', t, 1800); } }
  const ctl = {
    mood: {day: 0, dusk: 0, danger: 0},
    reset(){ D[0].x = D[0].t = 8; D[1].x = D[1].t = 8; D[2].x = D[2].t = 0; D.forEach(d => { d.v = 0; }); tw.now('dp', 0); ctl.step(0); },
    act(a){
      if (a === 'spin'){ D[0].t = Math.round(D[0].t) + 3; setTimeout(() => { D[1].t = Math.round(D[1].t) + 5; }, 140); setTimeout(() => setAM(1), 280); }
      if (a === 'back'){ D[0].t = Math.round(D[0].t) - 3; setTimeout(() => { D[1].t = Math.round(D[1].t) - 5; }, 140); setTimeout(() => setAM(0), 280); }
    },
    nudge(c, d){ if (c === 2){ const t = mxCl(Math.round(D[2].t) + d, 0, 1); setAM(t); } else D[c].t = Math.round(D[c].t) + d; },
    step(dt){
      tw.step(dt); let v = 0; D.forEach((d, c) => { if (!(S.drag && S.drag.c === c)) mxSS(d, dt); v += Math.abs(d.v); });
      S.spin = mxL(S.spin, mxCl(v * .32), Math.min(1, dt * 8));
      const dp = tw.get('dp'); S.day = mxDayC(dp); S.dusk = Math.max(mxBell(dp), S.spin * .95); ctl.mood = {day: S.day, dusk: S.dusk, danger: 0};
      fl.style.opacity = mxL(1, .22, S.day).toFixed(3);
      return true;
    },
    draw(g, pal){
      D.forEach((d, c) => {
        const base = Math.round(d.x);
        for (let k = base - 3; k <= base + 3; k++){
          if (c === 2 && (k < 0 || k > 1)) continue;
          const rel = k - d.x, ang = rel * .52; if (Math.abs(ang) > 1.42) continue;
          const y = MX_DY + Math.sin(ang) * 90, sy = Math.max(.35, Math.cos(ang)), focus = Math.exp(-rel * rel * 4.5);
          mxText(g, lab(c, k), MX_DX[c], y, {pitch: 3.65, size: 1.3, sy, col: mxMixC(pal.mut, pal.led, focus), alpha: .2 + .8 * focus});
        }
      });
      mxText(g, ':', 152, MX_DY, {pitch: 3.65, size: 1.3, col: pal.led, alpha: .85});
    },
    async auto(A){ await A.w(900); await A.drag([MX_DX[1], MX_DY + 24], [MX_DX[1], MX_DY - 30], 700, () => {}); ctl.act('spin'); await A.w(3600); await A.drag([MX_DX[2], MX_DY - 24], [MX_DX[2], MX_DY + 26], 650, () => {}); ctl.act('back'); await A.w(2600); },
    bind(){
      el.addEventListener('pointerdown', e => {
        const u = api.unit(), r = el.getBoundingClientRect(), x = (e.clientX - r.left) / u, y = (e.clientY - r.top) / u;
        if (x < 40 || x > 350 || y < 73 || y > 267) return;
        const c = x < 128 ? 0 : x < 250 ? 1 : 2; S.drag = {c, y0: e.clientY, p0: D[c].x, moved: false, ly: e.clientY, lt: performance.now(), vel: 0, yy: y};
        try { el.setPointerCapture(e.pointerId); } catch (er){}
      });
      el.addEventListener('pointermove', e => {
        const s = S.drag; if (!s) return; const u = api.unit(), dy = (e.clientY - s.y0) / u; if (Math.abs(dy) > 3) s.moved = true;
        if (!s.moved) return; const now = performance.now(); s.vel = ((e.clientY - s.ly) / u) / Math.max(1, now - s.lt) * 1000; s.ly = e.clientY; s.lt = now;
        const d = D[s.c]; let p = s.p0 - dy / 44; if (s.c === 2) p = mxCl(p, -.3, 1.3); d.x = p; d.v = 0;
      });
      const up = () => {
        const s = S.drag; if (!s) return; S.drag = null; const d = D[s.c];
        if (!s.moved){ if (s.yy < MX_DY - 24) ctl.nudge(s.c, -1); else if (s.yy > MX_DY + 24) ctl.nudge(s.c, 1); return; }
        let t = Math.round(d.x - s.vel / 44 * .12); if (s.c === 2){ t = mxCl(t, 0, 1); setAM(t); } else d.t = t;
      };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('wheel', e => { const u = api.unit(), r = el.getBoundingClientRect(), x = (e.clientX - r.left) / u; const c = x < 128 ? 0 : x < 250 ? 1 : 2; e.preventDefault(); ctl.nudge(c, e.deltaY > 0 ? 1 : -1); }, {passive: false});
    }
  };
  return ctl;
};

/* 6. Live Toast Island */
const MX_TM = [
  {k: 'Upload', t1: 'Uploading assets', s1: '4 files · 38 MB', t2: 'Upload complete', s2: '4 files · 38 MB', ico: 'upload', end: 'check', day: 0, danger: 0, ok: null},
  {k: 'Deploy', t1: 'Deploying to edge', s1: 'Building · 3 regions', t2: 'Live on yoursite.app', s2: 'Built in 1.4s', ico: 'upload', end: 'check', day: 0, danger: 0, ok: MX_GREEN},
  {k: 'Payment', t1: 'Authorizing card', s1: 'Verifying · $49.00', t2: 'Payment verified', s2: 'Pro license · $49.00', ico: 'card', end: 'check', day: 1, danger: 0, ok: null},
  {k: 'Alert', t1: 'Checking edge nodes', s1: 'us-east-1 latency spike', t2: 'API rate limit 92%', s2: 'us-east-1 · 18s reset', ico: 'nodes', end: 'warn', day: 0, danger: 1, ok: null}
];
MX_HTML.toast = () => `<div class="mxc mxtoast"><div class="mxbz mxisl" style="top:116px;height:64px;border-radius:32px"><div class="mxcv" style="left:6px;top:6px;right:6px;bottom:6px;border-radius:26px">
<i class="mxdisc"></i><b class="mxtt"></b><small class="mxts"></small><em class="mxtp"></em></div></div>
<div class="mxrail"><i class="mxlens mxrp"></i>${MX_TM.map((m, i) => `<button data-a="mode" data-i="${i}">${m.k}</button>`).join('')}</div><canvas class="mxled"></canvas></div>`;
MX_COMP.toast = (el, api) => {
  const tw = mxTw(), q = s => el.querySelector(s), isl = q('.mxisl'), tt = q('.mxtt'), ts = q('.mxts'), tp = q('.mxtp'), disc = q('.mxdisc'), rp = q('.mxrp'), btns = [...el.querySelectorAll('.mxrail button')], px = mxSpr(1, 170, 20);
  const S = {m: 1, prevDay: 0, prevDanger: 0, fromW: 290, txt: '', w: 290};
  const ctl = {
    mood: {day: 0, dusk: 0, danger: 0},
    reset(){ S.m = 1; S.prevDay = 0; S.prevDanger = 0; S.fromW = 290; tw.now('fp', 1); px.x = px.t = 1; px.v = 0; ctl.step(0); },
    act(a, b){ if (a !== 'mode') return; const i = +b.dataset.i; S.prevDay = ctl.mood.day; S.prevDanger = ctl.mood.danger; S.fromW = S.w; S.m = i; px.t = i; tw.set('fp', 1, 2700, 0); },
    step(dt){
      tw.step(dt); mxSS(px, dt); const p = tw.get('fp'), M = MX_TM[S.m];
      const day = mxL(S.prevDay, M.day, mxDayC(p)), dusk = mxBell(p, .05, .95, 1.25) * (M.ok ? .55 : 1), danger = M.danger ? mxSeg(p, .76, .9) : S.prevDanger * (1 - mxSeg(p, 0, .25));
      const w = p < .5 ? mxL(S.fromW, 318, mxIOC(p * 2)) : mxL(318, 292, mxIOC(p * 2 - 1));
      S.w = w; S.p = p; ctl.mood = {day, dusk, danger};
      isl.style.left = (195 - w / 2).toFixed(2) + 'px'; isl.style.width = w.toFixed(2) + 'px';
      const end = p >= .8, txt = end ? M.t2 + '|' + M.s2 : M.t1 + '|' + M.s1;
      if (txt !== S.txt){ S.txt = txt; const [a, b] = txt.split('|'); tt.textContent = a; ts.textContent = b; tt.classList.remove('nw'); ts.classList.remove('nw'); void tt.offsetWidth; tt.classList.add('nw'); ts.classList.add('nw'); }
      tp.textContent = end ? '' : Math.round(mxL(12, 99, mxSeg(p, 0, .78))) + '%';
      const okk = M.ok && end ? 1 : 0; disc.style.setProperty('--dr', okk ? '92,232,148' : 'var(--accB)'); disc.classList.toggle('ok', !!okk);
      rp.style.transform = `translateX(${(px.x * 52).toFixed(2)}px)`; btns.forEach((b, i) => b.classList.toggle('on', i === S.m));
      return true;
    },
    draw(g, pal){
      const p = S.p, M = MX_TM[S.m], L0 = 195 - S.w / 2 + 6, cy = 148, ic = L0 + 25;
      let col = pal.led; if (M.ok) col = mxMixC(pal.led, M.ok, mxSeg(p, .7, .86));
      mxDots(g, M.ico, 'vortex', M.end, p >= 1 ? 1 : p, {cx: ic, cy, pitch: 1.28, size: .55, burst: 5, spin: 1.5, col});
      const lit = 38 * mxSeg(p, 0, .8), x0 = L0 + 52, x1 = L0 + S.w - 12 - 30;
      for (let i = 0; i < 38; i++){ const on = i < lit, x = mxL(x0, x1, i / 37); mxDots(g, [[0, 0]], null, null, 0, {cx: x, cy: cy + 13, pitch: 1, size: .72, col: on ? col : pal.mut, alpha: on ? (M.day && p >= .8 ? .35 : 1) : .55}); }
    },
    async auto(A){ for (const i of [2, 3, 0, 1]){ await A.w(600); await A.tap(btns[i], 'mode'); await A.w(3100); } }
  };
  return ctl;
};

/* ---------- 外殼 ---------- */
const MX_ORDER = ['tab', 'pill', 'cmd', 'dial', 'drum', 'toast'];
function mxHTML(name){
  return `<div class="mxx" role="img" aria-label="${name}"><div class="mxst"><div class="mxpg">
<div class="mxtop"><button class="mxback" data-mx="prev" aria-label="上一個"><svg viewBox="0 0 12 20"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<div class="mxdash">${MX_CD.map((c, i) => `<i data-go="${i}"></i>`).join('')}<i data-go="7"></i></div><h3 class="mxttl">${MX_CD[0].title}</h3></div>
<div class="mxstage"></div>
<div class="mxcode"><div class="mxchd"><span class="mxtl3"><i></i><i></i><i></i></span><i class="mxfd"></i><b class="mxfname"></b><em>60 fps · dot-matrix</em></div><div class="mxlines"></div></div>
<div class="mxall"><div class="mxgrid">${MX_ORDER.map((k, i) => `<div class="mxcell" role="button" tabindex="0" data-go="${i + 1}"><div class="mxmini"></div></div>`).join('')}</div><p class="mxfoot">Tap any <b>MODULE</b> to open it</p></div>
<div class="mxtap"><i></i></div>
</div></div><div class="mxbarx"><button data-mx="prev">‹ 上一個</button><button data-mx="next">下一個 ›</button><button data-mx="all">總覽</button><button data-mx="auto" class="on">自動示範</button></div></div>`;
}

let mxIO_ = null;
function initMxs(){
  if (!mxIO_ && 'IntersectionObserver' in window) mxIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; if (en.isIntersecting && en.target._kick) en.target._kick(); }), {threshold: .02});
  document.querySelectorAll('.mxx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const st = x.querySelector('.mxst'), pg = x.querySelector('.mxpg'), stage = x.querySelector('.mxstage'), lines = x.querySelector('.mxlines'), ttl = x.querySelector('.mxttl'), fn = x.querySelector('.mxfname'), codeBox = x.querySelector('.mxcode'), tapEl = x.querySelector('.mxtap'), dash = [...x.querySelectorAll('.mxdash i')];
    const S = {i: -1, ctl: null, el: null, g: null, cv: null, tok: 0, mtok: 0, auto: true, raf: 0, last: 0, idle: 0, minis: []};
    const H0 = thumb ? 448 : MX.H;
    const scale = () => parseFloat(getComputedStyle(pg).getPropertyValue('--s')) || 1;
    const dpr = () => Math.min(2, window.devicePixelRatio || 1);
    function sizeCv(cv, k){ const ppu = k * scale() * dpr(); cv.width = Math.round(MX.SW * ppu); cv.height = Math.round(MX.SH * ppu); cv._ppu = ppu; }
    function fit(){ const s = Math.min(1.3, st.clientWidth / MX.W); pg.style.setProperty('--s', s.toFixed(4)); st.style.height = (H0 * s).toFixed(1) + 'px'; if (S.cv) sizeCv(S.cv, 1); S.minis.forEach(m => sizeCv(m.cv, .47)); }
        function frame(m, dt){ m.ctl.step(dt); const md = m.ctl.mood, pal = mxMix(md.day, md.dusk, md.danger); mxApply(m.el, pal, md.day); if (m.bg) mxApply(m.bg, pal, md.day); const g = m.g, ppu = m.cv._ppu; g.setTransform(ppu, 0, 0, ppu, 0, 0); g.clearRect(0, 0, MX.SW, MX.SH); m.ctl.draw(g, pal); return pal; }
    function loop(now){
      S.raf = 0; if (!x.isConnected) return;
      if (x._vis === false || document.hidden){ return; }
      const dt = Math.min(.034, (now - S.last) / 1000); S.last = now;
      if (S.i === 7) S.minis.forEach(m => frame(m, dt));
      else if (S.ctl){ const pal = frame({ctl: S.ctl, el: S.el, g: S.g, cv: S.cv}, dt); const md = S.ctl.mood; mxApply(pg, pal, md.day); }
      S.raf = requestAnimationFrame(loop);
    }
    function kick(){ if (S.raf || x._vis === false) return; S.last = performance.now(); S.raf = requestAnimationFrame(loop); }
    x._kick = kick; document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    const api = {unit: () => stage.getBoundingClientRect().width / MX.SW};
    function mount(host, k, mini){
      host.innerHTML = MX_HTML[k](); const el = host.firstElementChild, cv = el.querySelector('.mxled'); sizeCv(cv, mini ? .47 : 1);
      const ctl = MX_COMP[k](el, mini ? {unit: () => 1, mini: true} : api); ctl.reset();
      if (!mini && !thumb && ctl.bind) ctl.bind();
      if (!mini) el.addEventListener('click', e => { if (thumb) return; const b = e.target.closest('[data-a]'); if (!b) return; e.stopPropagation(); ctl.act(b.dataset.a, b); });
      return {el, cv, g: cv.getContext('2d'), ctl};
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (mxIO_) mxIO_.observe(x);

    function show(i){
      S.mtok++; x.classList.toggle('all', i === 7); dash.forEach((d, j) => d.classList.toggle('on', j === i)); S.i = i;
      if (i === 7){
        ttl.textContent = 'Dot Matrix UI Kit V1'; stage.innerHTML = ''; S.ctl = null; S.cv = null; mxApply(pg, mxMix(0, 0, 0), 0);
        S.minis = [...x.querySelectorAll('.mxmini')].map((h, j) => { const m = mount(h, MX_ORDER[j], true); m.bg = h.parentNode; return m; });
        const t = S.mtok; S.minis.forEach((m, j) => miniRun(m, t, j)); kick(); return;
      }
      S.minis.forEach(m => { m.el.remove(); }); S.minis = [];
      const c = MX_CD[i]; ttl.textContent = c.title; fn.textContent = c.file; codeBox.style.setProperty('--zc', c.col); codeBox.classList.remove('act');
      lines.innerHTML = c.code.map((l, n) => `<div class="mxln${n + 1 >= c.hl[0] && n + 1 <= c.hl[1] ? ' hb' : ''}"><em>${n + 1}</em><span>${mxHi(l) || ' '}</span></div>`).join('');
      const m = mount(stage, c.k, false); S.el = m.el; S.cv = m.cv; S.g = m.g; S.ctl = m.ctl;
      stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in'); kick();
    }
    async function miniRun(m, t, j){
      const w = ms => new Promise((res, rej) => setTimeout(() => t === S.mtok ? res() : rej(0), ms));
      const A = {w, tap: async (el, a) => { await w(250); m.ctl.act(a, el); }, move: async () => {}, drag: async (u0, u1, ms) => { await w(ms); }};
      try { await w(j * 350); for (;;){ await m.ctl.auto(A); m.ctl.reset(); } } catch (e){ if (e !== 0) throw e; }
    }
    function tapTo(cx, cy){ const Rr = pg.getBoundingClientRect(), s = scale(); tapEl.style.transform = `translate(${((cx - Rr.left) / s).toFixed(1)}px,${((cy - Rr.top) / s).toFixed(1)}px)`; }
    const uToClient = (ux, uy) => { const b = stage.getBoundingClientRect(), u = b.width / MX.SW; return [b.left + ux * u, b.top + uy * u]; };
    const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === S.tok && S.auto) ? res() : rej(0), ms));
    function mkA(t){
      return {
        w: ms => wait(ms, t),
        async tap(el, a, o){ o = o || {}; const r = el.getBoundingClientRect(); tapEl.classList.add('on'); tapTo(r.left + r.width * (o.x == null ? .5 : o.x), r.top + r.height * (o.y == null ? .5 : o.y)); await wait(560, t); tapEl.classList.add('dn'); S.ctl.act(a, el); codeBox.classList.add('act'); clearTimeout(S.ch); S.ch = setTimeout(() => codeBox.classList.remove('act'), 2400); await wait(170, t); tapEl.classList.remove('dn'); },
        async drag(u0, u1, ms){
          tapEl.classList.add('on'); const p = uToClient(u0[0], u0[1]); tapTo(p[0], p[1]); await wait(520, t); tapEl.classList.add('dn'); codeBox.classList.add('act'); clearTimeout(S.ch); S.ch = setTimeout(() => codeBox.classList.remove('act'), 2400);
          const t0 = performance.now();
          await new Promise((res, rej) => { (function f(now){ if (t !== S.tok || !S.auto) return rej(0); const k = mxCl((now - t0) / ms), e = mxIOC(k); const qq = uToClient(mxL(u0[0], u1[0], e), mxL(u0[1], u1[1], e)); tapTo(qq[0], qq[1]); if (k < 1) requestAnimationFrame(f); else res(); })(t0); });
          tapEl.classList.remove('dn');
        }
      };
    }
    async function run(){
      const t = ++S.tok;
      try {
        for (;;){
          while (x._vis === false) await wait(400, t);
          const i0 = S.i >= 7 || S.i < 0 ? 0 : S.i;
          for (let j = i0; j < 7; j++){ show(j); await wait(80, t); await S.ctl.auto(mkA(t)); tapEl.classList.remove('on'); await wait(300, t); }
          show(7); tapEl.classList.remove('on'); await wait(7000, t); S.i = 0;
        }
      } catch (e){ if (e !== 0) throw e; }
    }
    function setAuto(on){ S.auto = on; x.querySelector('[data-mx="auto"]').classList.toggle('on', on); if (!on){ S.tok++; tapEl.classList.remove('on', 'dn'); } else run(); }
    function touch(){ if (S.auto) setAuto(false); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected) setAuto(true); }, 16000); }
    pg.addEventListener('pointerdown', e => { if (e.isTrusted && !thumb) touch(); }, true);
    pg.addEventListener('click', e => { if (thumb) return; const g = e.target.closest('[data-go]'); if (g) show(+g.dataset.go); const b = e.target.closest('[data-mx="prev"]'); if (b) show(S.i <= 0 ? 7 : S.i - 1); });
    x.querySelectorAll('.mxbarx [data-mx]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.mx;
      if (k === 'auto'){ clearTimeout(S.idle); setAuto(!S.auto); return; }
      touch();
      if (k === 'prev') show(S.i <= 0 ? 7 : S.i - 1);
      if (k === 'next') show(S.i >= 7 ? 0 : S.i + 1);
      if (k === 'all') show(7);
    }));
    show(0); requestAnimationFrame(() => run());
  });
}
