/* CD-04 圖片轉 3D 前後對照輪播卡：一張彩色卡片，左邊白底圓角方塊放原始圖片（下面是檔名），中間一個 →，
   右邊是轉出來的 3D 成品在原地慢慢旋轉（底下有柔和的橢圓地面陰影與「N splats」數量），
   上方左側是模型標誌＋「owner/Model」、右側「Image to 3D」，底部置中 8 顆分頁點（目前那顆變成黑色膠囊），右下角半透明黑圓的靜音鈕。
   照原片的節奏：每張 0.83 秒硬切換內容；卡片底色在 0.2 秒內補間到下一張的顏色；原圖方塊從 0.92 倍彈回 1 倍（0.17 秒）；
   3D 成品每張從 −40° 開始繞垂直軸轉（約 110°/秒），視角俯 18°。
   3D 成品用程式產生的高斯點雲（splats）即時算圖：每顆點有位置、法線、顏色，經旋轉、打光後以小圓點寫進
   ImageData（含深度緩衝），所以在 iPhone 上也是真的 3D 旋轉，不是播放影片。原圖方塊是同一個模型的靜態「棚拍」渲染。
   原作的品牌（Hugging Face 標誌與 apple/FLiTo）換成一般笑臉標誌與 studio/Prism3D；前三張（影片沒拍到）補機器人、茶壺、仙人掌。
   可以操作：左右滑卡片換張、點分頁點跳張、拖 3D 成品自己轉、點靜音鈕切換圖示、上方切換自動播放與慢速。
   對外：ivHTML(name)、initIvs()。外觀在 style.css 的 .ivx。 */
const IV = {W: 390, H: 262, DUR: .833, TW: .2, POP: .17, DENS: 2.2};
const IV_SL = [
  {k: 'robot', f: 'robot.png', n: '512,960', bg: [249, 195, 211]},
  {k: 'teapot', f: 'teapot.png', n: '336,544', bg: [213, 201, 255]},
  {k: 'cactus', f: 'cactus.png', n: '541,216', bg: [255, 183, 154]},
  {k: 'mush', f: 'mushroom.png', n: '872,832', bg: [254, 212, 104]},
  {k: 'leo', f: 'leopard.png', n: '457,280', bg: [204, 231, 145]},
  {k: 'ship', f: 'starship.png', n: '400,832', bg: [158, 196, 255]},
  {k: 'bonsai', f: 'bonsai.png', n: '628,608', bg: [248, 217, 184]},
  {k: 'village', f: 'village.webp', n: '823,424', bg: [169, 223, 195]}
];
const ivCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ivIO = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const ivOut = u => 1 - Math.pow(1 - u, 3);
let ivObs = null;

/* ---------- 點雲建模 ---------- */
function ivRng(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ivHash(x, y, z){ let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function ivNoise(x, y, z){
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const s = t => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const L = (a, b, t) => a + (b - a) * t;
  const h = (i, j, k) => ivHash(xi + i, yi + j, zi + k);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const ivRx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ivRy = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const ivRz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const ivMul = (A, B) => { const R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return R; };

function ivBuilder(seed){
  const rnd = ivRng(seed), P = [];
  let T = {m: [1, 0, 0, 0, 1, 0, 0, 0, 1], o: [0, 0, 0]};
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function push(x, y, z, nx, ny, nz, col){
    const m = T.m, o = T.o;
    const X = m[0] * x + m[1] * y + m[2] * z + o[0], Y = m[3] * x + m[4] * y + m[5] * z + o[1], Z = m[6] * x + m[7] * y + m[8] * z + o[2];
    let NX = m[0] * nx + m[1] * ny + m[2] * nz, NY = m[3] * nx + m[4] * ny + m[5] * nz, NZ = m[6] * nx + m[7] * ny + m[8] * nz;
    const l = Math.hypot(NX, NY, NZ) || 1; NX /= l; NY /= l; NZ /= l;
    const c = typeof col === 'function' ? col(X, Y, Z, NX, NY, NZ, x, y, z) : col;
    if (!c) return;
    P.push(X, Y, Z, NX, NY, NZ, c[0], c[1], c[2]);
  }
  const B = {
    rnd, gauss,
    at(m, o, fn){ const prev = T; T = {m: ivMul(prev.m, m), o: [prev.o[0] + prev.m[0] * o[0] + prev.m[1] * o[1] + prev.m[2] * o[2], prev.o[1] + prev.m[3] * o[0] + prev.m[4] * o[1] + prev.m[5] * o[2], prev.o[2] + prev.m[6] * o[0] + prev.m[7] * o[1] + prev.m[8] * o[2]]}; fn(); T = prev; },
    ell(cx, cy, cz, rx, ry, rz, n, col, ymin = -2){
      n = Math.round(n * IV.DENS);
      for (let i = 0; i < n; i++) {
        let ux = gauss(), uy = gauss(), uz = gauss(); const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
        if (uy < ymin) { i--; continue; }
        push(cx + rx * ux, cy + ry * uy, cz + rz * uz, ux / rx, uy / ry, uz / rz, col);
      }
    },
    cyl(cx, cy, cz, r0, r1, h, n, col, cap = 0){
      n = Math.round(n * IV.DENS);
      const sl = (r0 - r1) / h, nc = cap ? Math.round(n * .22) : 0;
      for (let i = 0; i < n - nc; i++) { const t = rnd(), a = rnd() * 6.2832, r = r0 + (r1 - r0) * t, c = Math.cos(a), s = Math.sin(a); push(cx + r * c, cy + h * t, cz + r * s, c, sl, s, col); }
      for (let i = 0; i < nc; i++) { const a = rnd() * 6.2832, r = r1 * Math.sqrt(rnd()); push(cx + r * Math.cos(a), cy + h, cz + r * Math.sin(a), 0, 1, 0, col); }
    },
    box(cx, cy, cz, sx, sy, sz, n, col){
      n = Math.round(n * IV.DENS);
      const A = [sy * sz, sy * sz, sx * sz, sx * sz, sx * sy, sx * sy], tot = A.reduce((a, b) => a + b, 0);
      for (let i = 0; i < n; i++) {
        let r = rnd() * tot, f = 0; while (r > A[f]) { r -= A[f]; f++; } if (f > 5) f = 5;
        const u = rnd() - .5, v = rnd() - .5;
        if (f < 2) { const s = f ? 1 : -1; push(cx + s * sx / 2, cy + u * sy, cz + v * sz, s, 0, 0, col); }
        else if (f < 4) { const s = f === 3 ? 1 : -1; push(cx + u * sx, cy + s * sy / 2, cz + v * sz, 0, s, 0, col); }
        else { const s = f === 5 ? 1 : -1; push(cx + u * sx, cy + v * sy, cz + s * sz / 2, 0, 0, s, col); }
      }
    },
    disk(cx, cy, cz, r, n, col, ny = 1){ n = Math.round(n * IV.DENS); for (let i = 0; i < n; i++) { const a = rnd() * 6.2832, rr = r * Math.sqrt(rnd()); push(cx + rr * Math.cos(a), cy, cz + rr * Math.sin(a), 0, ny, 0, col); } },
    tube(pts, rad, n, col){
      n = Math.round(n * IV.DENS);
      const segs = []; let L = 0;
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); segs.push([a, b, l, L]); L += l; }
      for (let i = 0; i < n; i++) {
        const d = rnd() * L; let s = segs[0]; for (const g of segs) if (d >= g[3]) s = g;
        const tt = ivCl((d - s[3]) / s[2]), [a, b, l] = s, t = d / L;
        const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, tz = (b[2] - a[2]) / l;
        let ux = Math.abs(ty) < .9 ? 0 : 1, uy = Math.abs(ty) < .9 ? 1 : 0, uz = 0;
        let px = ty * uz - tz * uy, py = tz * ux - tx * uz, pz = tx * uy - ty * ux; const pl = Math.hypot(px, py, pz); px /= pl; py /= pl; pz /= pl;
        const qx = ty * pz - tz * py, qy = tz * px - tx * pz, qz = tx * py - ty * px;
        const an = rnd() * 6.2832, c = Math.cos(an), sn = Math.sin(an), r = typeof rad === 'function' ? rad(t) : rad;
        const nx = px * c + qx * sn, ny = py * c + qy * sn, nz = pz * c + qz * sn;
        push(a[0] + (b[0] - a[0]) * tt + nx * r, a[1] + (b[1] - a[1]) * tt + ny * r, a[2] + (b[2] - a[2]) * tt + nz * r, nx, ny, nz, col);
      }
    },
    done(){
      const n = P.length / 9; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = 0; i < n; i++) { const x = P[i * 9], y = P[i * 9 + 1], z = P[i * 9 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; let R = 0;
      for (let i = 0; i < n; i++) { const d = Math.hypot(P[i * 9] - cx, (P[i * 9 + 1] - cy) * 1.08, P[i * 9 + 2] - cz); if (d > R) R = d; }
      const F = new Float32Array(P.length);
      for (let i = 0; i < n; i++) { F[i * 9] = (P[i * 9] - cx) / R; F[i * 9 + 1] = (P[i * 9 + 1] - cy) / R; F[i * 9 + 2] = (P[i * 9 + 2] - cz) / R; for (let k = 3; k < 9; k++) F[i * 9 + k] = P[i * 9 + k]; }
      return {F, n, foot: (y0 - cy) / R};
    }
  };
  return B;
}
const ivJit = (c, b, k = 14) => { const j = (ivHash(b * 9.1 | 0, c[0], c[2]) - .5) * k; return [c[0] + j, c[1] + j, c[2] + j]; };
const ivVar = (c, x, y, z, f = 6, k = .18) => { const v = 1 + (ivNoise(x * f + 11, y * f + 3, z * f + 7) - .5) * 2 * k; return [c[0] * v, c[1] * v, c[2] * v]; };

const IV_MODELS = {
  robot(B){
    const W = [236, 239, 244], O = [255, 138, 61], D = [34, 40, 56];
    B.box(0, .15, 0, .9, .78, .62, 2600, (x, y, z) => ivVar(Math.abs(y - .15) < .05 ? O : W, x, y, z, 5, .06));
    B.box(0, 1.0, 0, .78, .6, .6, 2200, (x, y, z, nx, ny, nz) => nz > .9 && Math.abs(x) < .3 && y > .86 && y < 1.16 ? ((Math.hypot(Math.abs(x) - .15, y - 1.01) < .07) ? [92, 236, 255] : D) : ivVar(W, x, y, z, 5, .05));
    B.cyl(0, 1.3, 0, .03, .03, .2, 140, [180, 186, 196]); B.ell(0, 1.55, 0, .07, .07, .07, 160, [255, 74, 74]);
    B.ell(-.44, 1.0, 0, .06, .12, .12, 160, O); B.ell(.44, 1.0, 0, .06, .12, .12, 160, O);
    for (const s of [-1, 1]) { B.tube([[s * .5, .45, 0], [s * .68, .1, .08], [s * .7, -.2, .12]], .08, 700, W); B.ell(s * .7, -.28, .12, .11, .1, .11, 260, O); }
    for (const s of [-1, 1]) { B.cyl(s * .22, -.75, 0, .11, .11, .5, 700, W); B.box(s * .22, -.8, .05, .26, .12, .36, 520, O); }
  },
  teapot(B){
    const C = [244, 246, 252], Bl = [62, 98, 196];
    const pat = (x, y, z) => { const band = Math.abs(y + .05) < .06 || Math.abs(y - .3) < .025; const a = Math.atan2(z, x), flow = Math.abs(Math.sin(a * 6 + y * 4)) > .93 && y > -.4 && y < .25; return band || flow ? ivVar(Bl, x, y, z, 7, .1) : ivVar(C, x, y, z, 4, .04); };
    B.ell(0, 0, 0, .78, .56, .78, 6200, pat);
    B.ell(0, .48, 0, .44, .16, .44, 1100, pat, .05); B.ell(0, .66, 0, .08, .07, .08, 160, Bl);
    B.cyl(0, -.62, 0, .42, .48, .1, 600, C);
    B.tube([[.62, -.12, 0], [.92, .05, 0], [1.08, .3, 0], [1.2, .42, 0]], t => .13 - t * .07, 1300, C);
    B.tube([[-.66, .3, 0], [-.98, .32, 0], [-1.08, .05, 0], [-.98, -.22, 0], [-.7, -.26, 0]], .06, 1200, Bl);
  },
  cactus(B){
    const Pot = [200, 104, 66], G = [70, 152, 82];
    B.cyl(0, -1.0, 0, .38, .5, .55, 2200, (x, y, z) => ivVar(y > -.53 ? [214, 118, 78] : Pot, x, y, z, 5, .07), 0);
    B.disk(0, -.47, 0, .46, 500, [92, 64, 44]);
    const rib = (x, y, z) => { const a = Math.atan2(z - (z > 0 ? 0 : 0), x); const r = Math.abs(Math.cos(a * 5)); const sp = ivHash(Math.round(a * 8), Math.round(y * 14), 3) > .8 && r > .9; return sp ? [250, 246, 214] : ivVar([G[0] * (.75 + .3 * r), G[1] * (.75 + .3 * r), G[2] * (.75 + .3 * r)], x, y, z, 6, .06); };
    B.cyl(0, -.47, 0, .27, .27, 1.05, 3200, rib); B.ell(0, .58, 0, .27, .2, .27, 700, rib, 0);
    B.tube([[.25, .0, 0], [.5, .0, 0], [.55, .1, 0], [.55, .42, 0]], .14, 1300, rib); B.ell(.55, .44, 0, .14, .12, .14, 300, rib, 0);
    B.tube([[-.25, -.15, 0], [-.46, -.15, 0], [-.5, -.05, 0], [-.5, .18, 0]], .12, 1000, rib); B.ell(-.5, .2, 0, .12, .1, .12, 220, rib, 0);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; B.ell(Math.cos(a) * .09, .8, Math.sin(a) * .09, .08, .05, .08, 90, [255, 92, 150]); }
    B.ell(0, .82, 0, .05, .05, .05, 60, [255, 214, 92]);
  },
  mush(B){
    const R = [214, 58, 36], Y = [255, 214, 120], Wd = [196, 136, 84], Gr = [104, 176, 64], Dt = [120, 80, 52];
    B.box(0, -.92, 0, 1.7, .22, 1.5, 3800, (x, y, z, nx, ny) => ny > .9 ? ivVar(Gr, x, y, z, 8, .14) : ivVar(Dt, x, y, z, 6, .12));
    const capC = (x, y, z, nx, ny, nz) => { const sp = ivNoise(nx * 3.2 + 5, ny * 3.2, nz * 3.2 + 2); if (ny < .05) return ivVar([236, 206, 168], x, y, z, 8, .06); return sp > .72 ? ivVar(Y, x, y, z, 9, .06) : ivVar([R[0] * (1.12 - ny * .25), R[1], R[2]], x, y, z, 7, .1); };
    B.ell(0, .2, 0, 1.0, .72, 1.0, 7200, capC, -.08);
    B.disk(0, .14, 0, .98, 900, [236, 210, 172], -1);
    B.cyl(0, -.82, 0, .5, .44, .98, 3400, (x, y, z, nx, ny, nz) => {
      const door = nz > .55 && Math.abs(x) < .18 && y < -.25 && (y < -.42 || Math.hypot(x, y + .42) < .18);
      const win = (Math.hypot(x - .3, y + .1) < .09 || Math.hypot(x + .32, y + .05) < .08) && nz > .3;
      if (door) return Math.abs(x) < .02 ? [92, 54, 30] : ivVar([146, 88, 46], x, y, z, 10, .08);
      if (win) return [60, 46, 40];
      return ivVar([Wd[0], Wd[1], Wd[2]], x * 2, y * 9, z * 2, 3, .15);
    });
    for (let i = 0; i < 4; i++) B.box(0, -.88 + i * .02, .56 + i * .12, .34, .05, .12, 260, [150, 104, 70]);
    B.box(-.22, -.78, .78, .06, .3, .4, 240, [140, 140, 150]); B.box(.22, -.78, .78, .06, .3, .4, 240, [140, 140, 150]);
    const mini = (x, z, s, c) => { B.cyl(x, -.81, z, .07 * s, .06 * s, .22 * s, 260, [238, 226, 200]); B.ell(x, -.81 + .24 * s, z, .2 * s, .13 * s, .2 * s, 520, (X, Y, Z, nx, ny, nz) => ivNoise(nx * 4, ny * 4 + 3, nz * 4) > .7 ? [255, 240, 214] : c, -.05); };
    mini(-.6, .45, 1.1, R); mini(.66, .25, .95, R); mini(.42, .6, .8, [242, 170, 52]);
    for (let i = 0; i < 30; i++) { const a = B.rnd() * 6.28, r = .5 + B.rnd() * .3; B.ell(Math.cos(a) * r, -.76, Math.sin(a) * r * .9, .02, .08, .02, 20, [80, 168, 60]); }
    for (let i = 0; i < 6; i++) { const a = B.rnd() * 6.28; B.ell(Math.cos(a) * .7, -.8, Math.sin(a) * .62, .07, .04, .06, 60, [160, 160, 168]); }
  },
  leo(B){
    const fur = (x, y, z, nx, ny, nz) => {
      if (ny < -.6 && y > -.4) return ivVar([246, 230, 200], x, y, z, 6, .06);
      const n1 = ivNoise(x * 8 + 3, y * 8, z * 8 + 9), n2 = ivNoise(x * 8 + 3.35, y * 8 + .3, z * 8 + 9.2);
      if (n1 > .7 && n2 < .74) return [30, 22, 16];
      if (n1 > .66) return [150, 82, 28];
      return ivVar([228, 160, 72], x, y, z, 4, .08);
    };
    B.ell(0, .05, 0, .36, .34, .8, 5600, fur);
    B.ell(0, .18, .5, .32, .33, .34, 1600, fur);
    B.tube([[0, .2, .6], [0, .36, .82]], .22, 1000, fur);
    B.ell(0, .48, .95, .25, .23, .26, 1800, fur);
    B.ell(0, .38, 1.15, .13, .1, .11, 420, (x, y, z, nx, ny, nz) => nz > .7 && ny > .1 ? [70, 44, 40] : ivVar([240, 220, 186], x, y, z, 8, .05));
    for (const s of [-1, 1]) { B.ell(s * .15, .7, .9, .07, .08, .04, 160, [210, 140, 64]); B.ell(s * .1, .54, 1.17, .035, .025, .02, 40, [70, 110, 40]); }
    for (const [x, z, k] of [[-.2, .48, 0], [.2, .52, 1], [-.21, -.52, 2], [.21, -.48, 3]]) {
      const dz = k === 0 ? .1 : k === 3 ? -.08 : 0;
      B.tube([[x, -.05, z], [x * 1.04, -.4, z + dz * .5], [x * 1.04, -.74, z + dz]], t => .12 - t * .04, 1100, fur);
      B.ell(x * 1.04, -.77, z + dz + .04, .09, .05, .11, 160, [236, 214, 180]);
    }
    B.tube([[0, .2, -.75], [0, .1, -1.0], [.08, -.15, -1.18], [.22, -.42, -1.18], [.32, -.55, -1.0]], t => .08 - t * .025, 1400, fur);
  },
  ship(B){
    const Gy = [158, 162, 170], Rd = [204, 92, 88];
    const hull = (x, y, z, nx, ny, nz) => { const p = ivNoise(x * 6 + 2, y * 6, z * 4); if (p > .69 && ny > -.4) return ivVar(Rd, x, y, z, 8, .08); const pan = (Math.abs(((z * 6) % 1 + 1) % 1 - .5) < .035 || Math.abs(((x * 6) % 1 + 1) % 1 - .5) < .035); const k = .82 + ny * .14; return pan ? [92, 96, 106] : ivVar([Gy[0] * k, Gy[1] * k, Gy[2] * k], x, y, z, 5, .06); };
    B.ell(0, 0, .05, .34, .22, 1.0, 5600, hull);
    B.box(0, -.1, -.2, .5, .16, .9, 1600, hull);
    B.ell(0, .15, .38, .15, .11, .32, 900, (x, y, z, nx, ny, nz) => ny > .15 ? (nx < -.1 && nz > .1 ? [120, 150, 184] : [44, 56, 74]) : [70, 74, 84]);
    for (const s of [-1, 1]) {
      B.at(ivRz(s * .1), [0, 0, 0], () => B.box(s * .42, -.06, -.25, .5, .06, .6, 1500, hull));
      B.at(ivMul(ivRz(s * -.38), ivRx(.25)), [s * .2, .1, -.62], () => B.box(0, .22, 0, .05, .46, .3, 800, hull));
      B.at(ivRx(Math.PI / 2), [s * .7, -.12, -.72], () => { B.cyl(0, 0, 0, .12, .115, .8, 2000, hull, 1); B.cyl(0, .8, 0, .09, .015, .22, 360, [198, 152, 104]); });
      B.ell(s * .7, -.12, -.74, .085, .085, .03, 140, [255, 150, 70]);
      B.box(s * .55, -.1, -.3, .3, .1, .2, 400, hull);
    }
    B.at(ivRx(Math.PI / 2), [0, -.04, -.95], () => B.cyl(0, 0, 0, .18, .14, .2, 400, [80, 84, 94], 1));
  },
  bonsai(B){
    const Bk = [74, 46, 40], Rd = [222, 34, 28];
    const bark = (x, y, z) => ivVar(Bk, x * 3, y * 12, z * 3, 2, .25);
    B.ell(0, -1.02, 0, .62, .1, .45, 1400, (x, y, z) => ivVar([60, 40, 36], x, y, z, 6, .2));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3; B.tube([[0, -.85, 0], [Math.cos(a) * .3, -.98, Math.sin(a) * .22], [Math.cos(a) * .55, -1.04, Math.sin(a) * .4]], .05, 260, bark); }
    B.tube([[0, -1.0, 0], [.1, -.6, .02], [-.12, -.2, -.04], [-.02, .15, .02], [.18, .45, 0]], t => .16 - t * .09, 3000, bark);
    const br = [[[-.1, -.25, 0], [-.5, -.05, .05], [-.78, .05, .1]], [[-.02, .12, 0], [.4, .25, -.05], [.7, .32, -.1]], [[.15, .42, 0], [-.2, .62, .05], [-.42, .7, .1]], [[-.08, .0, 0], [-.25, .2, -.3], [-.3, .3, -.5]], [[.05, .2, 0], [.25, .35, .35], [.3, .45, .5]]];
    for (const b of br) B.tube(b, .05, 700, bark);
    const cl = [[-.82, .14, .1, .34], [.72, .42, -.1, .38], [-.44, .8, .1, .34], [.18, .62, 0, .4], [-.3, .4, -.5, .3], [.32, .55, .52, .3], [.0, .95, 0, .28], [-.05, .35, .2, .3]];
    for (const [x, y, z, r] of cl) for (let k = 0; k < 18; k++) {
      const ox = (B.rnd() - .5) * r * 1.5, oy = (B.rnd() - .3) * r * .6, oz = (B.rnd() - .5) * r * 1.5;
      B.ell(x + ox, y + oy, z + oz, r * .32, r * .22, r * .32, 120, (X, Y, Z, nx, ny) => { const v = ivNoise(X * 14, Y * 14, Z * 14); const k2 = .7 + v * .5 + ny * .15; return [Math.min(255, Rd[0] * k2), Rd[1] * k2, Rd[2] * k2]; });
    }
  },
  village(B){
    const Gr = [118, 186, 84], Dt = [138, 96, 62], Wt = [86, 170, 222];
    const top = (x, y, z) => { const pond = Math.hypot(x - .28, z + .18) < .34 + ivNoise(x * 5, 0, z * 5) * .1; return pond ? ivVar(Wt, x, y, z, 8, .08) : ivVar(Gr, x, y, z, 7, .12); };
    B.disk(0, -.35, 0, 1.0, 5200, top);
    B.cyl(0, -.62, 0, .8, 1.0, .27, 4600, (x, y, z) => ivVar(y > -.42 ? [102, 160, 70] : Dt, x, y * 3, z, 5, .14));
    B.ell(0, -.62, 0, .8, .26, .8, 3400, (x, y, z) => ivVar([110, 78, 52], x, y, z, 6, .15), -2);
    const house = (x, z, s, wall, roof, cone) => {
      B.box(x, -.35 + .16 * s, z, .32 * s, .32 * s, .3 * s, 700, (X, Y, Z, nx, ny, nz) => nz > .9 && Math.abs(X - x) < .05 * s && Y < -.35 + .14 * s ? [86, 54, 34] : ivVar(wall, X, Y, Z, 8, .07));
      if (cone) B.cyl(x, -.35 + .32 * s, z, .26 * s, .01, .34 * s, 700, roof);
      else B.at(ivRy(.0), [x, -.35 + .32 * s, z], () => { for (let i = 0; i < 6; i++) B.box(0, i * .035 * s, 0, (.4 - i * .06) * s, .04 * s, .36 * s, 110, roof); });
    };
    house(-.45, .2, 1.1, [236, 222, 196], [128, 86, 190], 1); house(-.1, -.5, .9, [222, 196, 160], [168, 82, 58], 0);
    house(.55, .42, .85, [240, 230, 214], [96, 80, 170], 1); house(-.55, -.3, .75, [214, 186, 150], [150, 96, 70], 0);
    B.cyl(.1, -.35, .5, .1, .08, .55, 700, [190, 182, 170]); B.cyl(.1, .2, .5, .14, .01, .22, 300, [120, 80, 180]);
    for (const [x, z] of [[.75, -.05], [-.2, .62], [.62, -.55], [-.8, -.05]]) { B.cyl(x, -.35, z, .025, .025, .12, 60, [110, 74, 48]); B.ell(x, -.12, z, .11, .14, .11, 260, [70, 150, 70]); }
    for (let i = 0; i < 12; i++) { const a = B.rnd() * 6.28; B.box(Math.cos(a) * .3 - .1, -.34, Math.sin(a) * .2 + .2, .06, .02, .06, 20, [200, 190, 170]); }
  }
};
const IV_CACHE = {};
function ivModel(k){
  if (IV_CACHE[k]) return IV_CACHE[k];
  const B = ivBuilder(k.length * 977 + k.charCodeAt(0) * 31); IV_MODELS[k](B);
  return IV_CACHE[k] = B.done();
}

/* ---------- 算圖：旋轉＋打光＋深度緩衝的圓點 ---------- */
function ivRender(R, M, yaw, pitch, o){
  const {W, H, data, zb} = R; data.fill(0); zb.fill(-1e9);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const S = o.scale, ox = o.cx, oy = o.cy, rad = o.rad, F = M.F, n = M.n;
  const off = R.off && R.offR === rad ? R.off : (R.off = ivDisc(rad, W), R.offR = rad, R.off);
  const offX = R.offX, offY = R.offY;
  const Lx = -.46, Ly = .72, Lz = .52, Hx = Lx, Hy = Ly, Hz = Lz + 1, hl = Math.hypot(Hx, Hy, Hz);
  for (let i = 0; i < n; i++) {
    const j = i * 9, x = F[j], y = F[j + 1], z = F[j + 2];
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const nx0 = F[j + 3], ny0 = F[j + 4], nz0 = F[j + 5];
    const nx1 = nx0 * cy + nz0 * sy, nz1 = -nx0 * sy + nz0 * cy;
    const ny2 = ny0 * cp - nz1 * sp, nz2 = ny0 * sp + nz1 * cp;
    if (nz2 < -.25) continue;
    const pr = 1 / (1 - z2 * .09), px = ox + x1 * S * pr, py = oy - y2 * S * pr;
    const dif = Math.max(0, nx1 * Lx + ny2 * Ly + nz2 * Lz), spc = Math.pow(Math.max(0, (nx1 * Hx + ny2 * Hy + nz2 * Hz) / hl), 22);
    const ao = .86 + .14 * ivCl((y - M.foot) * 1.6);
    const sh = (.5 + .62 * dif) * ao, sp2 = spc * 48;
    const r = Math.min(255, F[j + 6] * sh + sp2) | 0, g = Math.min(255, F[j + 7] * sh + sp2) | 0, b = Math.min(255, F[j + 8] * sh + sp2) | 0;
    const ix = px | 0, iy = py | 0; if (ix < 2 || iy < 2 || ix >= W - 2 || iy >= H - 2) continue;
    const base = iy * W + ix;
    for (let k = 0; k < off.length; k++) {
      const q = base + off[k]; if (q < 0 || q >= zb.length) continue;
      if (zb[q] < z2) { zb[q] = z2; const d = q << 2; data[d] = r; data[d + 1] = g; data[d + 2] = b; data[d + 3] = 255; }
    }
  }
  R.ctx.putImageData(R.img, 0, 0);
}
function ivDisc(rad, W){ const a = [], r = Math.ceil(rad); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= rad * rad + .3) a.push(dy * W + dx); return a; }
function ivSurf(cv){
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, img = ctx.createImageData(W, H);
  return {cv, ctx, W, H, img, data: img.data, zb: new Float32Array(W * H)};
}

/* ---------- 畫面 ---------- */
const IV_MUTE = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path class="spk" d="M5 9.5h3l4-3.5v12l-4-3.5H5z"/><path class="off" d="M3.5 3.5 20.5 20.5"/><path class="on" d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>';
const IV_LOGO = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#FFD21E"/><circle cx="7" cy="8.3" r="1.25" fill="#3a2a12"/><circle cx="13" cy="8.3" r="1.25" fill="#3a2a12"/><path d="M6.2 11.6q3.8 3.6 7.6 0" fill="none" stroke="#3a2a12" stroke-width="1.4" stroke-linecap="round"/><circle cx="5" cy="11" r="1.3" fill="#FF9D4D" opacity=".7"/><circle cx="15" cy="11" r="1.3" fill="#FF9D4D" opacity=".7"/></svg>';
function ivHTML(name){
  const dots = IV_SL.map((s, i) => `<button type="button" class="ivdot" data-iv="dot" data-i="${i}" aria-label="第 ${i + 1} 張"></button>`).join('');
  return `<div class="ivx" role="img" aria-label="${name}">
<div class="ivbar"><b>對照輪播</b><button type="button" data-iv="prev" aria-label="上一張">‹</button><button type="button" data-iv="next" aria-label="下一張">›</button><button type="button" data-iv="slow">慢速</button><button type="button" data-iv="auto" class="on">自動播放</button></div>
<div class="ivst"><div class="ivpg">
<div class="ivcard">
<div class="ivhd"><i class="ivlogo">${IV_LOGO}</i><span>studio/<b>Prism3D</b></span><em>Image to 3D</em></div>
<div class="ivin"><canvas class="ivth"></canvas></div><div class="ivfn"></div>
<svg class="ivarr" viewBox="0 0 24 14"><path d="M1 7h21M16 1.2 22 7l-6 5.8" fill="none" stroke="#2b2b2b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
<i class="ivsh"></i><canvas class="iv3d"></canvas><div class="ivsp"></div>
<div class="ivdots">${dots}</div>
<button type="button" class="ivmute" data-iv="mute" aria-label="靜音">${IV_MUTE}</button>
</div>
<p class="ivhint">左右滑卡片換張・點分頁點跳張・拖 3D 成品自己轉</p>
</div></div></div>`;
}

function initIvs(){
  if (!ivObs && 'IntersectionObserver' in window) ivObs = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.ivx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), st = q('.ivst'), pg = q('.ivpg'), card = q('.ivcard'), cv = q('.iv3d'), th = q('.ivth'), fn = q('.ivfn'), spn = q('.ivsp'), inn = q('.ivin');
    const dots = [...x.querySelectorAll('.ivdot')];
    const S = {i: 3, t0: 0, auto: 1, slow: 0, yaw0: -.7, drag: null, idle: 0, user: null, mute: 1, bgFrom: IV_SL[3].bg, bgT0: -9, popT0: -9};
    let R = null, RT = null, scl = 1, last = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), q3 = thumb ? .9 : 1.25;
    function fit(){
      const s = st.clientWidth / IV.W; scl = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = ((thumb ? 236 : IV.H) * s).toFixed(1) + 'px';
      const w = Math.max(64, Math.round(170 * s * dpr * q3)); if (!R || R.W !== w) { cv.width = cv.height = w; R = ivSurf(cv); }
      const tw = Math.max(48, Math.round(115 * s * dpr * 1.1)); if (!RT || RT.W !== tw) { th.width = th.height = tw; RT = ivSurf(th); S.thK = ''; }
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (ivObs) ivObs.observe(x);
    const now = () => performance.now() / 1000;
    const dur = () => S.slow ? 2.6 : IV.DUR;
    function drawThumb(){
      const sl = IV_SL[S.i]; if (S.thK === sl.k + RT.W) return; S.thK = sl.k + RT.W;
      const M = ivModel(sl.k), W = RT.W;
      const sc = W * .47; ivRender(RT, M, -.62, .36, {scale: sc, cx: W / 2, cy: Math.min(W * .5, W * .88 + M.foot * sc * .97), rad: Math.max(1.2, W / 115 * 1.2)});
      const c = RT.ctx; c.globalCompositeOperation = 'destination-over';
      const g = c.createRadialGradient(W / 2, W * .9, 0, W / 2, W * .9, W * .38); g.addColorStop(0, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.save(); c.translate(W / 2, W * .9); c.scale(1, .16); c.translate(-W / 2, -W * .9); c.fillStyle = g; c.fillRect(0, 0, W, W); c.restore();
      c.fillStyle = '#fff'; c.fillRect(0, 0, W, W); c.globalCompositeOperation = 'source-over';
    }
    function go(i, t){
      const n = IV_SL.length; i = (i + n) % n; const tt = t || now();
      S.bgFrom = curBg(tt); S.bgT0 = tt; S.i = i; S.t0 = tt; S.popT0 = tt; S.yaw0 = -.7; S.user = null;
      fn.textContent = IV_SL[i].f; spn.textContent = IV_SL[i].n + ' splats';
      dots.forEach((d, k) => d.classList.toggle('on', k === i)); drawThumb();
    }
    function curBg(t){ const u = ivIO(ivCl((t - S.bgT0) / IV.TW)), a = S.bgFrom, b = IV_SL[S.i].bg; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    function syncBar(){ if (thumb) return; q('[data-iv="auto"]').classList.toggle('on', !!S.auto); q('[data-iv="slow"]').classList.toggle('on', !!S.slow); }
    function manual(){ S.idle = now(); }
    go(3); S.bgT0 = -9;
    { let k = 0; const pre = () => { if (k >= IV_SL.length) return; ivModel(IV_SL[k++].k); setTimeout(pre, 30); }; setTimeout(pre, 200); }
    if (!thumb) {
      x.addEventListener('click', e => {
        const b = e.target.closest('[data-iv]'); if (!b) return; const k = b.dataset.iv;
        if (k === 'auto') { S.auto = S.auto ? 0 : 1; if (S.auto) S.t0 = now(); }
        else if (k === 'slow') { S.slow = S.slow ? 0 : 1; S.t0 = now(); }
        else if (k === 'prev') { manual(); go(S.i - 1); }
        else if (k === 'next') { manual(); go(S.i + 1); }
        else if (k === 'dot') { manual(); go(+b.dataset.i); }
        else if (k === 'mute') { S.mute = S.mute ? 0 : 1; b.classList.toggle('snd', !S.mute); b.setAttribute('aria-label', S.mute ? '靜音' : '有聲'); }
        syncBar();
      });
      let p0 = null;
      card.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        const r = cv.getBoundingClientRect(), on3d = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
        p0 = {x: e.clientX, y: e.clientY, on3d, yaw: curYaw(now()), pit: S.user ? S.user.p : .32, mode: null};
        try { card.setPointerCapture(e.pointerId); } catch (_) {}
      });
      card.addEventListener('pointermove', e => {
        if (!p0) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
        if (!p0.mode && Math.hypot(dx, dy) > 6) p0.mode = p0.on3d ? 'rot' : (Math.abs(dx) > Math.abs(dy) ? 'swipe' : 'none');
        if (p0.mode === 'rot') { manual(); S.user = {y: p0.yaw + dx / (90 * scl), p: ivCl(p0.pit + dy / (160 * scl), -.5, 1.1)}; e.preventDefault(); }
      });
      const up = e => {
        if (!p0) return; const dx = e.clientX - p0.x;
        if (p0.mode === 'swipe' && Math.abs(dx) > 30 * scl) { manual(); go(S.i + (dx < 0 ? 1 : -1)); }
        if (p0.mode === 'rot') { manual(); S.t0 = now(); }
        p0 = null;
      };
      card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    }
    function curYaw(t){ return S.user ? S.user.y : S.yaw0 + (t - S.t0) * (S.slow ? .75 : 1.92); }
    function frame(ts){
      requestAnimationFrame(frame);
      if (!x.isConnected || x._vis === false || document.hidden) return;
      if (thumb && ts - last < 30) return; last = ts;
      const t = ts / 1000;
      const held = S.user || (now() - S.idle < (S.user ? 5 : 2.2));
      if (S.auto && !held && t - S.t0 >= dur()) go(S.i + 1, t);
      if (S.user && now() - S.idle > 5) { S.yaw0 = S.user.y; S.user = null; S.t0 = t; }
      const bg = curBg(t); card.style.backgroundColor = `rgb(${bg[0] | 0},${bg[1] | 0},${bg[2] | 0})`;
      const pu = ivCl((t - S.popT0) / IV.POP); inn.style.transform = `scale(${(.92 + .08 * ivOut(pu)).toFixed(4)})`;
      const M = ivModel(IV_SL[S.i].k), W = R.W;
      const sc = W * .5; ivRender(R, M, curYaw(t), S.user ? S.user.p : .32, {scale: sc, cx: W / 2, cy: Math.min(W * .5, W * .925 + M.foot * sc * .97), rad: Math.max(1.2, W / 170 * 1.25)});
    }
    requestAnimationFrame(frame);
  });
}
