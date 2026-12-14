/* SD-03 側邊欄開關不跳位：筆記 App 的標題列，左上角的側邊欄開關永遠固定在最左邊（0 px），
   打開側邊欄時是「分頁群」往右讓位，作用中分頁和內容面板之間的 14px 反向圓角跟著收合成一條直線；
   對照的壞版把開關放在側邊欄標題右邊，一開一關就跳 192px，游標底下的東西整排換掉。
   畫面照原片分上下兩塊：上面是實際大小的 App 視窗，白框是放大鏡範圍，往下打一道光錐；
   下面是放大鏡視圖（2×–6× 鏡頭會自己推近拉遠），0.1× 慢動作時標出三個圓角（黃：分頁左上 14、
   粉：分頁左下反向圓角、藍：面板左上）的圓心、半徑和數字，底部有毫秒進度條和「0.1× speed」膠囊。
   分頁可以真的操作：+ 新增 Note、超出寬度出現 < > 捲動鈕、× 關閉、點分頁切換；側邊欄項目也能點。
   畫法：整個場景是一支 drawScene()（世界座標＝視窗座標，視窗寬 514），用 canvas 2D 畫兩次：
   主視圖 1:1、放大鏡視圖套鏡頭變換，所以放大後文字與線條仍然清晰。動畫用「模擬時間」，0.1× 時整個 App 一起變慢，游標與鏡頭仍是真實時間。
   對外：sjHTML(name)、initSjs()。外觀在 style.css 的 .sjx。 */
const SJ = {W: 554, H: 672, WX: 20, WY: 13, WW: 514, ZX: 20, ZY: 292, ZW: 514, ZH: 365};
const SJ_TW = 114, SJ_TOP = 7, SJ_T = 51, SJ_R = 508, SJ_SEP = 434, SJ_PLUS = 457, SJ_RAD = 14;
const SJ_FONT = 'system-ui,-apple-system,"SF Pro Text","Inter","Segoe UI",sans-serif';
const sjCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sjL = (a, b, u) => a + (b - a) * u;
const sjIO2 = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const sjOc = u => 1 - Math.pow(1 - u, 3);
/* cubic-bezier(x1,y1,x2,y2)，和 CSS 一樣的解法 */
function sjBez(x1, y1, x2, y2){
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x; for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; t -= e / d; }
    t = sjCl(t); return sy(t);
  };
}
const SJ_EASE = sjBez(.32, .72, 0, 1);   /* 側邊欄 300ms */
const SJ_EASE2 = sjBez(.2, 0, 0, 1);     /* 分頁寬度與捲動 */
const SJ_SVG = {
  tog: 'M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5zM9.5 3.5v17',
  all: 'M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 7h4M3 11h4M3 15h4M10 8h6M10 12h6M10 16h4',
  trv: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
  home: 'M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6h-5.6v6H5A1.5 1.5 0 0 1 3.5 19z',
  arc: 'M3.5 4h17v4.5h-17zM5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4',
  hand: 'M6.5 2.2C6.5 1.4 7.1.8 7.9.8s1.4.6 1.4 1.4v6.4c0-.7.6-1.2 1.3-1.2s1.3.5 1.3 1.2v.8c0-.7.6-1.2 1.3-1.2s1.3.5 1.3 1.2v.8c0-.7.6-1.2 1.3-1.2s1.3.5 1.3 1.2v5c0 3.4-2.1 6-5.5 6h-1.2c-1.8 0-3-.8-4.1-2.2L2.6 14c-.5-.7-.3-1.6.4-2s1.5-.2 2 .4l1.5 2z',
  handL: 'M9.3 12.6V9M11.9 12.6V9.8M14.5 12.6v-2.2',
  arrow: 'M1 1v15.6l4.1-3.8 2.6 5.9 2.7-1.1-2.5-5.7h5.6z'
};
let SJ_P = null;
const sjPaths = () => SJ_P || (SJ_P = Object.fromEntries(Object.entries(SJ_SVG).map(([k, v]) => [k, new Path2D(v)])));
const SJ_ROWS = [['all', 'All notes'], ['trv', 'Travel'], ['home', 'Home'], ['arc', 'Archive']];
let sjIO = null;

function sjHTML(name){
  return `<div class="sjx" role="img" aria-label="${name}">
<div class="sjbar"><b>側邊欄開關</b><span class="sjseg"><button type="button" data-sj="good" class="on">好版・固定</button><button type="button" data-sj="bad">壞版・跳位</button></span><span class="sjseg"><button type="button" data-sj="s1" class="on">1×</button><button type="button" data-sj="s01">0.1×</button></span><button type="button" data-sj="auto" class="on">自動示範</button></div>
<div class="sjst"><canvas class="sjcv"></canvas></div>
<p class="sjhint">點左上開關收合側邊欄・＋ 新增分頁・‹ › 捲動・× 關閉｜上下兩個畫面都能點，下方放大鏡跟著游標</p></div>`;
}

/* ---------- 狀態 ---------- */
function sjNew(){
  return {mode: 'good', sim: 0, speed: 1, sb: {from: 0, to: 0, t0: -9, d: .3}, tabs: [], active: 1, nextId: 3, nNote: 0,
    scr: {from: 0, to: 0, t0: -9, d: .3}, sel: {from: 0, to: 0, t0: -9, d: .2}, aL: 0, aR: 0, sepA: 1, ann: null, rings: [], fade: null,
    cur: {x: 70, y: 150, vis: 0, kind: 'hand', press: -9, mv: null}, cam: {cx: 128, cy: 83, w: 257}, camT: {cx: 128, cy: 83, w: 257},
    vizA: 0, mA: 0, follow: 0, contT: -9};
}
const sjTv = (o, sim, e) => sjL(o.from, o.to, e(sjCl((sim - o.t0) / o.d)));
function sjReset(S, mode){
  S.mode = mode; S.sb = {from: 0, to: 0, t0: -9, d: .3};
  S.tabs = [{id: 1, title: 'Trip', kind: 'trip', w: {from: SJ_TW, to: SJ_TW, t0: -9, d: .25}}, {id: 2, title: 'Ideas', kind: 'ideas', w: {from: SJ_TW, to: SJ_TW, t0: -9, d: .25}}];
  S.active = 1; S.nextId = 3; S.nNote = 0; S.scr = {from: 0, to: 0, t0: -9, d: .3}; S.sel = {from: 0, to: 0, t0: -9, d: .2};
  S.ann = null; S.rings = []; S.aL = 0; S.aR = 0; S.sepA = 1; S.contT = -9; S.prevKind = null;
}

/* ---------- 版面：由狀態算出每個元件的位置 ---------- */
function sjLayout(S, pOver){
  const p = pOver != null ? pOver : sjTv(S.sb, S.sim, SJ_EASE), good = S.mode === 'good';
  const sbW = good ? 205 : 250;
  const togX = good ? 30 : sjL(30, 222, p);
  const ss = good ? sjL(152, 205, p) : sjL(58, 250, p);
  const L = sjL(7.5, sbW, p);
  const ws = S.tabs.map(t => Math.max(0, sjTv(t.w, S.sim, SJ_EASE2)));
  const tabsW = ws.reduce((a, b) => a + b, 0);
  const avail = SJ_SEP - ss, over = tabsW > avail + .5, maxS = Math.max(0, tabsW - avail);
  const scroll = sjCl(sjTv(S.scr, S.sim, SJ_EASE2), 0, maxS);
  const clipL = ss + 28 * S.aL, clipR = SJ_SEP - 28 * S.aR;
  let x = ss - scroll; const tabs = S.tabs.map((t, i) => { const o = {t, x, w: ws[i]}; x += ws[i]; return o; });
  return {p, good, sbW, togX, ss, L, tabs, tabsW, over, maxS, scroll, clipL, clipR, plusX: Math.min(SJ_PLUS, ss + tabsW + 24), sepX: Math.min(SJ_SEP, ss + tabsW + 1)};
}

/* ---------- 畫圖小工具 ---------- */
function sjRR(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function sjIcon(c, k, cx, cy, size, col, lw){
  c.save(); c.translate(cx - size / 2, cy - size / 2); c.scale(size / 24, size / 24);
  c.strokeStyle = col; c.lineWidth = lw * 24 / size; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(sjPaths()[k]); c.restore();
}
function sjText(c, s, x, y, size, wt, col, align){ c.font = `${wt} ${size}px ${SJ_FONT}`; c.fillStyle = col; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function sjFit(c, s, max){ if (c.measureText(s).width <= max) return s; if (max < 12) return ''; let n = s.length; while (n > 1 && c.measureText(s.slice(0, n) + '…').width > max) n--; return s.slice(0, n).trimEnd() + '…'; }
/* 面板＋作用中分頁的外形：分頁左右各一個 14px 反向圓角接到面板頂邊；分頁貼齊面板左緣時，兩個圓角一起縮成 0 變成直線 */
function sjPanelGeom(Lo){
  const a = Lo.tabs.find(o => o.t.id === Lo.act);
  let tl = 0, tr = 0, has = false;
  if (a) { tl = Math.max(a.x, Lo.clipL, Lo.L); tr = Math.min(a.x + a.w, Lo.clipR, SJ_R); has = tr - tl > 1; }
  const L = Lo.L, gl = has ? tl - L : 99, gr = has ? SJ_R - tr : 99;
  const rb = Math.min(SJ_RAD, gl / 2), rf = Math.min(SJ_RAD, gl / 2), rbr = Math.min(SJ_RAD, gr / 2), rfr = rbr, rt = has ? Math.min(SJ_RAD, (tr - tl) / 2) : 0;
  return {has, tl, tr, L, rb, rf, rbr, rfr, rt};
}
function sjPanelPath(c, g, bottom){
  const L = g.L, R = SJ_R;
  c.beginPath(); c.moveTo(L, bottom); c.lineTo(L, SJ_T + g.rb);
  if (g.rb > .01) c.arc(L + g.rb, SJ_T + g.rb, g.rb, Math.PI, Math.PI * 1.5); else c.lineTo(L, SJ_T);
  if (g.has) {
    c.lineTo(g.tl - g.rf, SJ_T);
    if (g.rf > .01) c.arc(g.tl - g.rf, SJ_T - g.rf, g.rf, Math.PI / 2, 0, true);
    c.lineTo(g.tl, SJ_TOP + g.rt); c.arc(g.tl + g.rt, SJ_TOP + g.rt, g.rt, Math.PI, Math.PI * 1.5);
    c.lineTo(g.tr - g.rt, SJ_TOP); c.arc(g.tr - g.rt, SJ_TOP + g.rt, g.rt, Math.PI * 1.5, 0);
    c.lineTo(g.tr, SJ_T - g.rfr); if (g.rfr > .01) c.arc(g.tr + g.rfr, SJ_T - g.rfr, g.rfr, Math.PI, Math.PI / 2, true);
  }
  c.lineTo(R - g.rbr, SJ_T); if (g.rbr > .01) c.arc(R - g.rbr, SJ_T + g.rbr, g.rbr, Math.PI * 1.5, 0); else c.lineTo(R, SJ_T);
  c.lineTo(R, bottom); c.closePath();
}
function sjLogo(c, x, y, a){
  if (a <= .01) return;
  c.save(); c.globalAlpha *= a;
  const g = c.createLinearGradient(x - 7.5, y - 7.5, x + 7.5, y + 7.5); g.addColorStop(0, '#ffb63a'); g.addColorStop(1, '#ec7d10');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 7.5 + 4, y - 7.5); c.lineTo(x + 3.5, y - 7.5); c.arcTo(x + 7.5, y - 7.5, x + 7.5, y - 3.5, 4); c.lineTo(x + 7.5, y + 2.6); c.lineTo(x + 2.6, y + 7.5); c.lineTo(x - 3.5, y + 7.5); c.arcTo(x - 7.5, y + 7.5, x - 7.5, y + 3.5, 4); c.lineTo(x - 7.5, y - 3.5); c.arcTo(x - 7.5, y - 7.5, x - 3.5, y - 7.5, 4); c.closePath(); c.fill();
  c.fillStyle = '#ffe6a6'; c.beginPath(); c.moveTo(x + 7.5, y + 2.6); c.lineTo(x + 3.6, y + 2.6); c.quadraticCurveTo(x + 2.6, y + 2.6, x + 2.6, y + 3.6); c.lineTo(x + 2.6, y + 7.5); c.closePath(); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 1.45; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 4, y - 2.6); c.lineTo(x + 3.6, y - 2.6); c.moveTo(x - 4, y + .6); c.lineTo(x + .8, y + .6); c.stroke();
  c.restore();
}
function sjSkel(c, kind, L, a){
  if (a <= .01) return;
  c.save(); c.globalAlpha *= a; const x = L + 12, w = SJ_R - 12 - x;
  c.fillStyle = '#2f3236'; sjRR(c, x, 75, 112, 19, 6); c.fill();
  const line = (yy, f, col) => { c.fillStyle = col || '#25282b'; sjRR(c, x, yy, w * f, 6.5, 3.2); c.fill(); };
  if (kind === 'trip') { const g = c.createLinearGradient(x, 113, x + w * .6, 222); g.addColorStop(0, '#303337'); g.addColorStop(1, '#282a2e'); c.fillStyle = g; sjRR(c, x, 113, w, 109, 9); c.fill(); c.fillStyle = '#25282b'; sjRR(c, x, 236, w, 30, 8); c.fill(); }
  else if (kind === 'ideas') { line(114, .82); line(126, .62); const g = c.createLinearGradient(x, 145, x, 225); g.addColorStop(0, '#2d3034'); g.addColorStop(1, '#27292d'); c.fillStyle = g; sjRR(c, x, 145, w, 78, 9); c.fill(); line(236, .9); line(248, .5); }
  else { line(114, 1); line(126, 1); line(138, .4); line(158, 1); line(170, .93); line(182, .48); line(204, 1); line(216, .7); line(238, .88); }
  c.restore();
}
function sjHandDraw(c, x, y, kind, sc){
  const P = sjPaths();
  c.save(); c.translate(x, y); c.scale(sc, sc);
  if (kind === 'arrow') { c.translate(-1, -1); c.fillStyle = '#fff'; c.strokeStyle = '#0b0b0c'; c.lineWidth = 1.1; c.lineJoin = 'round'; c.fill(P.arrow); c.stroke(P.arrow); }
  else { c.translate(-7.9, -.9); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 2.5; c.shadowOffsetY = .8; c.fillStyle = '#fff'; c.fill(P.hand); c.shadowColor = 'transparent'; c.strokeStyle = '#0b0b0c'; c.lineWidth = 1.05; c.lineJoin = 'round'; c.stroke(P.hand); c.lineWidth = .8; c.lineCap = 'round'; c.strokeStyle = '#5a5a5e'; c.stroke(P.handL); }
  c.restore();
}
function sjBadge(c, txt, x, y, bg, fg, h){
  c.font = `650 ${h * .64}px ${SJ_FONT}`; const w = c.measureText(txt).width + h * 1.05;
  c.fillStyle = bg; sjRR(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + .3);
}

/* ---------- 場景（世界座標＝視窗座標） ---------- */
function sjScene(c, S, Lo, real){
  const P = sjPaths(), good = Lo.good, p = Lo.p;
  /* 視窗 */
  c.save(); sjRR(c, 0, 0, SJ.WW, 330, 14); c.fillStyle = '#111214'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.075)'; c.lineWidth = .7; c.stroke(); c.clip();
  const tg = c.createLinearGradient(0, 0, 0, 60); tg.addColorStop(0, 'rgba(255,255,255,.018)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = tg; c.fillRect(0, 0, SJ.WW, 60);
  /* 側邊欄 */
  const sa = sjCl((p - .18) / .82);
  if (sa > .01 && Lo.L > 14) {
    c.save(); c.beginPath(); c.rect(0, SJ_T - 2, Math.max(0, Lo.L - 3), 300); c.clip(); c.globalAlpha = sa;
    const off = -10 * (1 - sjOc(sa)), selY = 86 + 38.7 * sjTv(S.sel, S.sim, SJ_EASE2);
    c.fillStyle = '#17181a'; sjRR(c, 12 + off, selY - 17, Lo.sbW - 24, 34, 9); c.fill();
    SJ_ROWS.forEach(([ic, lb], i) => {
      const y = 86 + 38.7 * i, on = Math.round(sjTv(S.sel, S.sim, SJ_EASE2)) === i, col = on ? '#ededef' : i === 3 ? '#a3a4a8' : '#d2d3d6';
      sjIcon(c, ic, 29 + off, y, 13.5, col, 1.25); sjText(c, lb, 51 + off, y + .5, 14.5, 500, col);
    });
    c.restore();
  }
  /* 面板＋作用中分頁 */
  const g = sjPanelGeom({...Lo, act: S.active}); Lo.g = g;
  sjPanelPath(c, g, 340); c.fillStyle = '#17181a'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .65; c.stroke();
  c.save(); sjPanelPath(c, g, 340); c.clip();
  const act = S.tabs.find(t => t.id === S.active), cu = sjCl((S.sim - S.contT) / .16);
  if (S.prevKind && cu < 1) sjSkel(c, S.prevKind, Lo.L, 1 - cu);
  sjSkel(c, act ? act.kind : 'note', Lo.L, S.prevKind ? cu : 1);
  c.restore();
  /* 開關按鈕 */
  c.fillStyle = '#17181a'; sjRR(c, Lo.togX - 18, 11, 36, 36, 10); c.fill();
  sjIcon(c, 'tog', Lo.togX, 29, 17, '#e9e9eb', 1.5);
  /* 標題 */
  if (good) { sjLogo(c, 75, 29, 1); sjText(c, 'Notes', 94, 29.5, 15.5, 620, '#f3f3f4'); }
  else { const a = sjCl((p - .3) / .7); c.save(); c.globalAlpha = a; sjLogo(c, 30, 29, 1); sjText(c, 'Notes', 49, 29.5, 15.5, 620, '#f3f3f4'); c.restore(); }
  /* 分頁群 */
  c.save(); c.beginPath(); c.rect(Lo.clipL, 0, Math.max(0, Lo.clipR - Lo.clipL), SJ_T); c.clip();
  Lo.tabs.forEach(o => {
    if (o.w < 1) return;
    const on = o.t.id === S.active, hov = S.hov && S.hov.id === o.t.id && !on;
    if (hov && S.cur.vis) { c.fillStyle = 'rgba(255,255,255,.035)'; sjRR(c, o.x + 3, SJ_TOP + 3, o.w - 6, 38, 11); c.fill(); }
    const xa = sjCl((o.w - 58) / 30), maxT = o.w - 17 - (xa > .1 ? 34 : 10);
    c.font = `500 15px ${SJ_FONT}`; const s = sjFit(c, o.t.title, maxT);
    const fadeL = sjCl((o.x + 17 + 20 - Lo.clipL) / 22), fadeR = sjCl((Lo.clipR - (o.x + 17)) / 26), fa = Math.min(1, Lo.over ? Math.min(fadeL, fadeR) + .0 : 1);
    c.globalAlpha = .25 + .75 * fa;
    sjText(c, s, o.x + 17, 29.5, 15, 500, on ? '#f4f4f5' : '#b4b5b8');
    if (xa > .01) { const xx = o.x + 92, col = on ? '#e4e4e6' : '#8f9094'; c.globalAlpha = xa * (.25 + .75 * Math.min(1, Lo.over ? sjCl((Lo.clipR - xx) / 16) : 1)); c.strokeStyle = col; c.lineWidth = 1.35; c.lineCap = 'round'; c.beginPath(); c.moveTo(xx - 4.3, 24.7); c.lineTo(xx + 4.3, 33.3); c.moveTo(xx + 4.3, 24.7); c.lineTo(xx - 4.3, 33.3); c.stroke(); }
    c.globalAlpha = 1;
  });
  c.restore();
  /* 捲動鈕、分隔線、＋ */
  const btn = (x, a, dir) => { if (a < .02) return; c.save(); c.globalAlpha = a; c.fillStyle = '#111214'; c.fillRect(x - 14, 12, 28, 34); c.fillStyle = '#1d1e21'; sjRR(c, x - 11, 18, 22, 22, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = .6; c.stroke(); c.strokeStyle = '#cfd0d3'; c.lineWidth = 1.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 1.6 * dir, 25); c.lineTo(x - 2.4 * dir, 29); c.lineTo(x + 1.6 * dir, 33); c.stroke(); c.restore(); };
  btn(Lo.ss + 14, S.aL, 1); btn(SJ_SEP - 12, S.aR, -1);
  if (S.sepA > .02) { c.strokeStyle = `rgba(255,255,255,${.14 * S.sepA})`; c.lineWidth = .9; c.beginPath(); c.moveTo(Lo.sepX, 21); c.lineTo(Lo.sepX, 37); c.stroke(); }
  c.strokeStyle = '#cfd0d3'; c.lineWidth = 1.45; c.lineCap = 'round'; c.beginPath(); c.moveTo(Lo.plusX - 5.5, 29); c.lineTo(Lo.plusX + 5.5, 29); c.moveTo(Lo.plusX, 23.5); c.lineTo(Lo.plusX, 34.5); c.stroke();
  c.restore();
  /* 標註（世界座標，會跟著放大） */
  sjAnn(c, S, Lo, real);
  /* 游標 */
  if (S.cur.vis > .01) { const pr = sjCl((real - S.cur.press) / .22), sc = .95 * (1 - .12 * Math.sin(Math.PI * pr)); c.save(); c.globalAlpha = S.cur.vis; sjHandDraw(c, S.cur.x, S.cur.y, S.cur.kind, sc); c.restore(); }
}
function sjDots(c, pts, r, col){ c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fill(); }
function sjQuadDots(x0, y0, cx, cy, x1, y1, gap){
  const pts = [], N = 160; let acc = 0, px = x0, py = y0; pts.push([x0, y0]);
  for (let i = 1; i <= N; i++) { const t = i / N, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1; acc += Math.hypot(x - px, y - py); px = x; py = y; if (acc >= gap) { pts.push([x, y]); acc = 0; } }
  return pts;
}
function sjAnn(c, S, Lo, real){
  const A = S.ann; if (!A) return;
  const ain = A.good ? sjCl((real - A.r0) / .18) : sjCl((S.sim - A.s0) / .14), aout = A.out != null ? 1 - sjCl((real - A.out) / .2) : 1, a = ain * aout;
  /* 綠色擴散圈 */
  if (A.good) {
    S.rings.forEach(rg => { for (let k = 0; k < 3; k++) { const u = (real - rg - k * .2) / 1.05; if (u <= 0 || u >= 1) continue; c.strokeStyle = `rgba(80,214,102,${(.85 * (1 - u)).toFixed(3)})`; c.lineWidth = .8; c.beginPath(); c.arc(Lo.togX, 29, 8 + 13 * sjOc(u), 0, 7); c.stroke(); } });
    if (a < .01) return;
    c.save(); c.globalAlpha = a;
    c.strokeStyle = '#3fd05a'; c.lineWidth = 1; sjRR(c, Lo.togX - 21, 8, 42, 42, 12); c.stroke();
    c.strokeStyle = 'rgba(63,208,90,.55)'; c.lineWidth = .7; c.beginPath(); c.arc(Lo.togX, 29, 14.5, 0, 7); c.stroke();
    sjBadge(c, '0 px', Lo.togX, 57, '#3dbd55', '#06200c', 10.5);
    c.restore(); return;
  }
  if (a < .01) return;
  c.save(); c.globalAlpha = a;
  const red = '#ef5d63', [fx, fy] = A.from, [tx, ty] = A.to, sg = Math.sign(tx - fx) || 1;
  /* 原位置：虛線框（打開）或虛線圈（關上，游標停在原處） */
  c.setLineDash([2.6, 2.3]); c.strokeStyle = 'rgba(255,255,255,.82)'; c.lineWidth = .75;
  if (A.dir === 'open') { sjRR(c, fx - 21, fy - 21, 42, 42, 12); c.stroke(); } else { c.beginPath(); c.arc(A.cur[0], A.cur[1] + 2, 15, 0, 7); c.stroke(); }
  c.setLineDash([]);
  /* 新位置：紅框 */
  c.strokeStyle = red; c.lineWidth = 1.05; sjRR(c, tx - 21, ty - 21, 42, 42, 12); c.stroke();
  /* 點點弧線＋箭頭 */
  const ax0 = fx + sg * 21, ax1 = tx - sg * 21, mx = (ax0 + ax1) / 2, apex = fy - 40;
  sjDots(c, sjQuadDots(ax0, fy - 8, mx, apex, ax1, ty - 8, 3.3), .62, red);
  c.strokeStyle = red; c.lineWidth = .7; c.beginPath(); c.moveTo(fx + sg * 13, fy); c.lineTo(tx - sg * 24, ty); c.stroke();
  c.beginPath(); c.moveTo(tx - sg * 24 - sg * 5, ty - 4); c.lineTo(tx - sg * 24, ty); c.lineTo(tx - sg * 24 - sg * 5, ty + 4); c.stroke();
  if (A.dir === 'close') {
    /* 分頁也一起往左跳：每個分頁文字前一支小紅箭頭 */
    Lo.tabs.forEach(o => { if (o.w < 30 || o.x + 17 < Lo.clipL || o.x > Lo.clipR) return; const x1 = o.x + 13, x0 = x1 + 0; c.beginPath(); c.moveTo(x0 + 2, 29.5); c.lineTo(x0 - 15, 29.5); c.moveTo(x0 - 11, 26); c.lineTo(x0 - 15, 29.5); c.lineTo(x0 - 11, 33); c.stroke(); });
  }
  const my = .25 * (fy - 8) + .5 * apex + .25 * (ty - 8);
  sjBadge(c, `${Math.round(Math.abs(tx - fx))} px`, mx, my, red, '#fff', 11);
  c.restore();
}
/* 放大鏡裡的圓角標註：螢幕座標，線寬與字級固定 */
function sjViz(c, S, Lo, tf, a){
  const g = Lo.g; if (!g || !g.has || a < .01) return;
  const items = [
    {cx: g.tl + g.rt, cy: SJ_TOP + g.rt, r: g.rt, a0: Math.PI, a1: Math.PI * 1.5, col: '255,206,58'},
    {cx: g.tl - g.rf, cy: SJ_T - g.rf, r: g.rf, a0: 0, a1: Math.PI / 2, col: '236,98,140'},
    {cx: g.L + g.rb, cy: SJ_T + g.rb, r: g.rb, a0: Math.PI, a1: Math.PI * 1.5, col: '74,144,240'}
  ];
  items.forEach(it => {
    if (it.r < .4) return;
    const k = tf.k, X = tf.x(it.cx), Y = tf.y(it.cy), R = it.r * k, ia = a * sjCl((it.r - .4) / 3), mid = (it.a0 + it.a1) / 2;
    if (R < 3) return;
    c.save(); c.globalAlpha = ia;
    c.setLineDash([2, 3]); c.strokeStyle = `rgba(${it.col},.5)`; c.lineWidth = .9; c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = `rgb(${it.col})`; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(X, Y, R, it.a0, it.a1); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(mid) * R, Y + Math.sin(mid) * R); c.stroke();
    c.fillStyle = `rgb(${it.col})`; c.beginPath(); c.arc(X, Y, 2.1, 0, 7); c.fill();
    const lx = X + Math.cos(mid) * R * .52 + Math.cos(mid + Math.PI / 2) * 9, ly = Y + Math.sin(mid) * R * .52 + Math.sin(mid + Math.PI / 2) * 9;
    c.font = `600 9px ${SJ_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.round(it.r)), lx, ly);
    c.restore();
  });
}

/* ---------- 動作 ---------- */
function sjToggle(S, real){
  const cur = sjTv(S.sb, S.sim, SJ_EASE), to = S.sb.to > .5 ? 0 : 1;
  const before = sjLayout(S, to ? 0 : 1), after = sjLayout(S, to);
  S.sb = {from: cur, to, t0: S.sim, d: Math.max(.12, .3 * Math.abs(to - cur))};
  S.sbRaw = {t0: S.sim, d: S.sb.d};
  if (S.ann && S.ann.out == null) S.ann.out = real;
  if (S.mode === 'good') { S.ann = {good: 1, r0: real}; S.rings.push(real); if (S.rings.length > 4) S.rings.shift(); }
  else S.ann = {good: 0, dir: to ? 'open' : 'close', from: [before.togX, 29], to: [after.togX, 29], cur: [S.cur.x, S.cur.y], s0: S.sim + S.sb.d * .9};
  S.clampScroll = 1;
}
function sjScrollTo(S, v){ const cur = sjTv(S.scr, S.sim, SJ_EASE2); S.scr = {from: cur, to: v, t0: S.sim, d: .32}; }
function sjEnsure(S, id){
  const Lo = sjLayout(S), o = Lo.tabs.find(q => q.t.id === id); if (!o) return;
  const fin = S.tabs.reduce((a, t) => a + (t.dying ? 0 : t.w.to), 0), vw = SJ_SEP - Lo.ss, maxS = Math.max(0, fin - vw);
  let ox = 0; for (const t of S.tabs) { if (t.id === id) break; ox += t.dying ? 0 : t.w.to; }
  const t = Math.min(S.scr.to, maxS);
  if (ox < t + (t > 0 ? 28 : 0)) sjScrollTo(S, ox - 28 <= 0 ? 0 : ox - 28);
  else if (ox + SJ_TW > t + vw - (t < maxS ? 28 : 0)) sjScrollTo(S, Math.min(maxS, ox + SJ_TW - vw + 28));
}
function sjActivate(S, id){ if (S.active === id) return; const a = S.tabs.find(t => t.id === S.active); S.prevKind = a ? a.kind : null; S.contT = S.sim; S.active = id; sjEnsure(S, id); }
function sjAdd(S){
  S.nNote++; const id = S.nextId++, t = {id, title: 'Note ' + S.nNote, kind: 'note', w: {from: 0, to: SJ_TW, t0: S.sim, d: .26}};
  S.tabs.push(t); const a = S.tabs.find(q => q.id === S.active); S.prevKind = a ? a.kind : null; S.contT = S.sim; S.active = id;
  const Lo = sjLayout(S), fin = S.tabs.reduce((a, q) => a + (q.dying ? 0 : q.w.to), 0);
  sjScrollTo(S, Math.max(0, fin - (SJ_SEP - Lo.ss)));
}
function sjClose(S, id){
  const live = S.tabs.filter(t => !t.dying); if (live.length <= 1) return;
  const t = S.tabs.find(q => q.id === id); if (!t || t.dying) return;
  const cur = sjTv(t.w, S.sim, SJ_EASE2); t.w = {from: cur, to: 0, t0: S.sim, d: .22}; t.dying = 1;
  if (S.active === id) { const i = live.indexOf(t), nb = live[i + 1] || live[i - 1]; S.prevKind = t.kind; S.contT = S.sim; S.active = nb.id; }
}
function sjHit(S, Lo, x, y){
  if (y < -4 || x < -4 || x > SJ.WW + 4) return null;
  if (Math.abs(x - Lo.togX) <= 19 && y >= 9 && y <= 49) return {k: 'tog'};
  if (y >= 8 && y <= SJ_T) {
    if (S.aL > .5 && Math.abs(x - (Lo.ss + 14)) <= 13) return {k: 'l'};
    if (S.aR > .5 && Math.abs(x - (SJ_SEP - 12)) <= 13) return {k: 'r'};
    if (Math.abs(x - Lo.plusX) <= 13) return {k: 'plus'};
    if (x >= Lo.clipL && x <= Lo.clipR) for (const o of Lo.tabs) { if (o.t.dying || o.w < 20) continue; if (x >= o.x && x <= o.x + o.w) return Math.abs(x - (o.x + 92)) <= 10 && o.w > 80 ? {k: 'x', id: o.t.id} : {k: 'tab', id: o.t.id}; }
  }
  if (Lo.p > .6 && x < Lo.L - 6 && x > 8) for (let i = 0; i < 4; i++) if (Math.abs(y - (86 + 38.7 * i)) <= 17) return {k: 'row', i};
  return null;
}
function sjDo(S, h, real){
  if (!h) return;
  if (h.k === 'tog') sjToggle(S, real);
  else if (h.k === 'plus') sjAdd(S);
  else if (h.k === 'l') sjScrollTo(S, Math.max(0, S.scr.to - SJ_TW));
  else if (h.k === 'r') { const Lo = sjLayout(S); sjScrollTo(S, Math.min(Lo.maxS, S.scr.to + SJ_TW)); }
  else if (h.k === 'tab') sjActivate(S, h.id);
  else if (h.k === 'x') sjClose(S, h.id);
  else if (h.k === 'row') { const cur = sjTv(S.sel, S.sim, SJ_EASE2); S.sel = {from: cur, to: h.i, t0: S.sim, d: .22}; }
}

/* ---------- 自動示範腳本（照原片順序） ---------- */
function sjScript(S, api){
  const WIDE = {cx: 103, cy: 73, w: 206}, MID = {cx: 128, cy: 83, w: 257};
  const tab = id => () => { const Lo = sjLayout(S), o = Lo.tabs.find(q => q.t.id === id); return o ? [sjCl(o.x + Math.min(42, o.w / 2), Lo.clipL + 14, Math.min(o.x + o.w - 26, Lo.clipR - 14)), 31] : [S.cur.x, S.cur.y]; };
  const xb = id => () => { const o = sjLayout(S).tabs.find(q => q.t.id === id); return o ? [o.x + 92, 30] : [S.cur.x, S.cur.y]; };
  const tog = () => [sjLayout(S).togX, 31], plus = () => [sjLayout(S).plusX, 31], lb = () => [sjLayout(S).ss + 14, 31], rb = () => [SJ_SEP - 12, 31];
  const corner = () => { const Lo = sjLayout(S, 1), o = Lo.tabs.find(q => q.t.id === S.active); return {cx: (o ? o.x : 205) + 22, cy: 33, w: 92}; };
  const M = (f, d) => () => api.move(f, d), C = f => () => api.click(f), cam = v => () => api.cam(typeof v === 'function' ? v() : v);
  return [
    [0, () => api.fade(() => { sjReset(S, 'good'); api.speed(.1); api.cam(WIDE, 1); S.follow = 0; })],
    [.35, () => { S.cur.x = 70; S.cur.y = 150; api.show(1); }], [.4, M(tog, .8)],
    [1.4, C(tog)], [2.0, cam(corner)], [4.7, cam(WIDE)], [5.5, C(tog)], [9.0, () => api.fade(() => { sjReset(S, 'bad'); api.speed(1); api.cam(MID, 1); })],
    [9.7, M(tog, .55)], [10.5, C(tog)], [11.9, M(tog, .65)], [12.9, C(tog)],
    [14.6, () => api.fade(() => { sjReset(S, 'good'); api.speed(1); api.cam(MID, 1); })],
    [15.2, M(tog, .5)], [15.9, C(tog)], [17.1, C(tog)],
    [18.2, () => { S.follow = 1; api.move(plus, .6); }], [19.0, C(plus)], [19.6, M(plus, .3)], [20.0, C(plus)], [20.6, M(plus, .3)], [21.0, C(plus)],
    [21.7, M(lb, .6)], [22.5, C(lb)], [23.1, C(lb)],
    [23.7, M(tab(1), .5)], [24.3, C(tab(1))], [24.9, M(tab(2), .45)], [25.5, C(tab(2))],
    [26.1, M(rb, .55)], [26.8, C(rb)], [27.4, C(rb)],
    [28.0, M(xb(5), .5)], [28.7, C(xb(5))], [29.3, M(xb(4), .45)], [29.9, C(xb(4))], [30.5, M(xb(3), .45)], [31.1, C(xb(3))],
    [31.7, M(tab(1), .5)], [32.3, C(tab(1))],
    [33.0, () => { S.follow = 0; api.speed(.1); api.cam(WIDE); api.move(tog, .8); }], [34.2, C(tog)], [34.8, cam(corner)], [37.6, cam(WIDE)], [38.4, C(tog)],
    [42.2, () => {}]
  ];
}

function initSjs(){
  if (!sjIO && 'IntersectionObserver' in window) sjIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.sjx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const coarse = matchMedia('(pointer: coarse)').matches, lite = coarse || thumb;
    const st = x.querySelector('.sjst'), cv = x.querySelector('.sjcv'), ctx = cv.getContext('2d');
    const S = sjNew(); sjReset(S, 'good');
    let s = 1, dpr = 1, last = performance.now(), auto = null, idle = 0, touchHide = 0;
    function fit(){ s = st.clientWidth / SJ.W; dpr = Math.min(window.devicePixelRatio || 1, thumb ? 1.5 : 2); cv.width = Math.round(SJ.W * s * dpr); cv.height = Math.round(SJ.H * s * dpr); st.style.height = (SJ.H * s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (sjIO) sjIO.observe(x);
    const bar = k => x.querySelector(`[data-sj="${k}"]`);
    const syncBar = () => { if (thumb) return; bar('good').classList.toggle('on', S.mode === 'good'); bar('bad').classList.toggle('on', S.mode === 'bad'); bar('s1').classList.toggle('on', S.speed === 1); bar('s01').classList.toggle('on', S.speed !== 1); bar('auto').classList.toggle('on', !!auto); };
    const api = {
      move: (f, d) => { const [tx, ty] = f(); S.cur.mv = {fx: S.cur.x, fy: S.cur.y, f, d, t0: performance.now() / 1000}; },
      click: f => { const real = performance.now() / 1000; const [tx, ty] = f(); S.cur.x = tx; S.cur.y = ty; S.cur.mv = null; S.cur.press = real; sjDo(S, sjHit(S, sjLayout(S), tx, ty), real); },
      cam: (v, snap) => { S.camT = {...v}; if (snap) S.cam = {...v}; },
      speed: v => { S.speed = v; syncBar(); },
      fade: fn => { S.fade = {t0: performance.now() / 1000, fn, done: 0}; },
      show: v => { S.cur.vis = v; }
    };
    const startAuto = () => { auto = {t0: performance.now() / 1000, i: 0, steps: sjScript(S, api)}; syncBar(); };
    const stopAuto = () => { if (auto) { auto = null; S.follow = 0; S.cur.mv = null; syncBar(); } };
    startAuto();
    /* 指標：主視圖或放大鏡視圖都能操作 */
    const toWorld = e => {
      const r = cv.getBoundingClientRect(), dx = (e.clientX - r.left) / s, dy = (e.clientY - r.top) / s;
      if (dy >= SJ.ZY && dy <= SJ.ZY + SJ.ZH && dx >= SJ.ZX && dx <= SJ.ZX + SJ.ZW) { const k = SJ.ZW / S.cam.w, x0 = S.cam.cx - S.cam.w / 2, y0 = S.cam.cy - S.cam.w * SJ.ZH / SJ.ZW / 2; return {x: x0 + (dx - SJ.ZX) / k, y: y0 + (dy - SJ.ZY) / k, zoom: 1, ex: (dx - SJ.ZX) / SJ.ZW, ey: (dy - SJ.ZY) / SJ.ZH}; }
      if (dy < SJ.ZY - 2) return {x: dx - SJ.WX, y: dy - SJ.WY, zoom: 0};
      return null;
    };
    if (!thumb) {
      cv.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || auto) return; const w = toWorld(e); if (!w) { S.cur.vis = 0; return; }
        S.cur.x = w.x; S.cur.y = w.y; S.cur.vis = 1; idle = performance.now() / 1000;
        if (!w.zoom) S.camT = {...S.camT, cx: w.x, cy: Math.max(w.y, 40)};
      });
      cv.addEventListener('pointerleave', () => { if (!auto) S.cur.vis = 0; });
      cv.addEventListener('pointerdown', e => {
        const w = toWorld(e); if (!w) return; e.preventDefault(); stopAuto();
        const real = performance.now() / 1000; idle = real;
        S.cur.x = w.x; S.cur.y = w.y; S.cur.vis = 1; S.cur.press = real; if (e.pointerType === 'touch') touchHide = real + 1.6;
        const h = sjHit(S, sjLayout(S), w.x, w.y); sjDo(S, h, real);
        if (!w.zoom || w.ex < .18 || w.ex > .82 || w.ey < .15 || w.ey > .85 || S.camT.w < 150) S.camT = {cx: w.x, cy: Math.max(w.y, 40), w: Math.max(S.camT.w, 206)};
        if (h && h.k === 'tog' && S.speed < 1) { const Lo = sjLayout(S, S.sb.to), o = Lo.tabs.find(q => q.t.id === S.active); if (o && o.x >= Lo.clipL - 4 && o.x < Lo.clipR - 40) S.camT = {cx: o.x + 22, cy: 33, w: 96}; S.camBack = real + S.sb.d / S.speed + .8; }
        else S.camBack = 0;
      });
      x.addEventListener('click', e => {
        const b = e.target.closest('[data-sj]'); if (!b) return; const k = b.dataset.sj, real = performance.now() / 1000;
        if (k === 'auto') { if (auto) stopAuto(); else startAuto(); return; }
        stopAuto(); idle = real;
        if (k === 'good' || k === 'bad') { if (S.mode !== k) api.fade(() => { const keep = {tabs: S.tabs, active: S.active, nextId: S.nextId, nNote: S.nNote, scr: S.scr}; sjReset(S, k); Object.assign(S, keep); syncBar(); }); }
        else if (k === 's1') api.speed(1); else if (k === 's01') api.speed(.1);
        S.camT = {cx: 103, cy: 73, w: 206}; S.camBack = 0;
      });
    }
    function frame(now){
      if (!x.isConnected) { if (sjIO) sjIO.unobserve(x); return; }
      requestAnimationFrame(frame);
      if (!x._vis || document.hidden) { last = now; return; }
      if (lite && now - last < 32) return;
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; const real = now / 1000;
      S.sim += dt * S.speed;
      /* 自動示範 */
      if (auto) { const t = real - auto.t0; while (auto.i < auto.steps.length && t >= auto.steps[auto.i][0]) auto.steps[auto.i++][1](); if (auto.i >= auto.steps.length) startAuto(); }
      else if (!thumb && real - idle > 16) startAuto();
      if (S.fade) { const u = (real - S.fade.t0) / .55; if (u >= .5 && !S.fade.done) { S.fade.done = 1; S.fade.fn(); syncBar(); } if (u >= 1) S.fade = null; }
      if (touchHide && real > touchHide && !auto) { S.cur.vis = 0; touchHide = 0; }
      if (S.camBack && real > S.camBack) { S.camBack = 0; S.camT = {cx: 103, cy: 73, w: 206}; }
      /* 游標移動 */
      const mv = S.cur.mv; if (mv) { const u = sjCl((real - mv.t0) / mv.d), [tx, ty] = mv.f(); S.cur.x = sjL(mv.fx, tx, sjIO2(u)); S.cur.y = sjL(mv.fy, ty, sjIO2(u)); if (u >= 1) S.cur.mv = null; }
      /* 清掉關完的分頁、捲動夾限、捲動鈕透明度 */
      S.tabs = S.tabs.filter(t => !(t.dying && S.sim - t.w.t0 > t.w.d));
      let Lo = sjLayout(S);
      if (S.scr.to > Lo.maxS + .5 && (S.sim - S.scr.t0 > S.scr.d || S.clampScroll)) { S.scr = {from: Lo.scroll, to: Lo.maxS, t0: S.sim, d: .001}; S.clampScroll = 0; }
      const k1 = 1 - Math.exp(-dt * 16);
      S.aL += ((Lo.over && Lo.scroll > 2 ? 1 : 0) - S.aL) * k1; S.aR += ((Lo.over && Lo.scroll < Lo.maxS - 2 ? 1 : 0) - S.aR) * k1; S.sepA += ((Lo.over ? 0 : 1) - S.sepA) * k1;
      Lo = sjLayout(S);
      const hh = sjHit(S, Lo, S.cur.x, S.cur.y); S.hov = hh && hh.k === 'tab' ? hh : null;
      S.cur.kind = hh || (auto && S.cur.mv) ? 'hand' : 'arrow';
      if (S.ann && S.ann.good && S.ann.out == null && real - S.ann.r0 > 2.6) S.ann.out = real;
      if (S.ann && S.ann.out != null && real - S.ann.out > .3) S.ann = null;
      /* 鏡頭 */
      if (S.follow) S.camT = {cx: S.cur.x, cy: 83, w: 257};
      const kc = 1 - Math.exp(-dt * 4.2), cam = S.cam, ct = S.camT;
      const lw = Math.log(cam.w) + (Math.log(ct.w) - Math.log(cam.w)) * kc; cam.w = Math.exp(lw); cam.cx += (ct.cx - cam.cx) * kc; cam.cy += (ct.cy - cam.cy) * kc;
      const ch = cam.w * SJ.ZH / SJ.ZW; cam.cx = sjCl(cam.cx, cam.w / 2 - 14, SJ.WW + 14 - cam.w / 2); cam.cy = sjCl(cam.cy, ch / 2 - 12, 300 - ch / 2);
      S.vizA += ((S.speed < 1 ? 1 : 0) - S.vizA) * (1 - Math.exp(-dt * 6));
      const run = S.sbRaw && (S.sim - S.sbRaw.t0) < S.sbRaw.d + .12; S.mA += ((S.speed < 1 && run ? 1 : 0) - S.mA) * (1 - Math.exp(-dt * (run ? 10 : 2.2)));
      draw(Lo, real);
    }
    function draw(Lo, real){
      const c = ctx, k0 = s * dpr; c.setTransform(k0, 0, 0, k0, 0, 0); c.clearRect(0, 0, SJ.W, SJ.H);
      c.fillStyle = '#0f1014'; c.fillRect(0, 0, SJ.W, SJ.H);
      c.fillStyle = 'rgba(255,255,255,.055)'; c.beginPath(); for (let yy = 7; yy < SJ.H; yy += 14) for (let xx = 4; xx < SJ.W; xx += 14) { if (xx > SJ.WX - 6 && xx < SJ.WX + SJ.WW + 6) continue; c.moveTo(xx + .7, yy); c.arc(xx, yy, .7, 0, 7); } c.fill();
      const fa = S.fade ? Math.sin(Math.PI * sjCl((real - S.fade.t0) / .55)) : 0;
      /* 主視圖 */
      c.save(); c.beginPath(); c.rect(0, 0, SJ.W, SJ.ZY - 4); c.clip(); c.translate(SJ.WX, SJ.WY); sjScene(c, S, Lo, real);
      if (fa > 0) { c.fillStyle = `rgba(17,18,20,${(fa * .92).toFixed(3)})`; sjRR(c, 0, 0, SJ.WW, 330, 14); c.fill(); }
      c.restore();
      const fg = c.createLinearGradient(0, SJ.WY + 196, 0, SJ.ZY - 4); fg.addColorStop(0, 'rgba(15,16,20,0)'); fg.addColorStop(1, 'rgba(15,16,20,1)'); c.fillStyle = fg; c.fillRect(0, SJ.WY + 196, SJ.W, SJ.ZY - 4 - SJ.WY - 196);
      /* 放大鏡框與光錐 */
      const cam = S.cam, ch = cam.w * SJ.ZH / SJ.ZW, rx = SJ.WX + cam.cx - cam.w / 2, ry = SJ.WY + cam.cy - ch / 2;
      const cg = c.createLinearGradient(0, ry + ch, 0, SJ.ZY); cg.addColorStop(0, 'rgba(255,255,255,.075)'); cg.addColorStop(1, 'rgba(255,255,255,.012)');
      c.fillStyle = cg; c.beginPath(); c.moveTo(rx, ry + ch); c.lineTo(rx + cam.w, ry + ch); c.lineTo(SJ.ZX + SJ.ZW, SJ.ZY); c.lineTo(SJ.ZX, SJ.ZY); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.025)'; c.fillRect(rx, ry, cam.w, ch);
      c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineWidth = 1; c.strokeRect(rx, ry, cam.w, ch);
      /* 放大鏡視圖 */
      const k = SJ.ZW / cam.w, x0 = cam.cx - cam.w / 2, y0 = cam.cy - ch / 2;
      c.save(); sjRR(c, SJ.ZX, SJ.ZY, SJ.ZW, SJ.ZH, 14); c.fillStyle = '#0e0f11'; c.fill(); c.clip();
      c.save(); c.translate(SJ.ZX, SJ.ZY); c.scale(k, k); c.translate(-x0, -y0); sjScene(c, S, Lo, real); c.restore();
      if (fa > 0) { c.fillStyle = `rgba(17,18,20,${(fa * .92).toFixed(3)})`; c.fillRect(SJ.ZX, SJ.ZY, SJ.ZW, SJ.ZH); }
      sjViz(c, S, Lo, {k, x: v => SJ.ZX + (v - x0) * k, y: v => SJ.ZY + (v - y0) * k}, S.vizA * (1 - fa));
      /* 慢動作計時條 */
      if (S.mA > .01 && S.sbRaw) {
        const ms = Math.round(300 * sjCl((S.sim - S.sbRaw.t0) / S.sbRaw.d)), by = SJ.ZY + SJ.ZH - 19, pr = SJ.ZX + SJ.ZW - 14;
        c.save(); c.globalAlpha = S.mA; c.font = `650 9.4px ${SJ_FONT}`; const pw = c.measureText('0.1× speed').width + 15;
        c.fillStyle = '#f6c21c'; sjRR(c, pr - pw, by - 8.5, pw, 17, 8.5); c.fill(); c.fillStyle = '#1b1400'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0.1× speed', pr - pw / 2, by + .3);
        c.font = `500 10.4px ${SJ_FONT}`; c.fillStyle = '#e9e9ea'; c.textAlign = 'right'; c.fillText(ms + ' ms', pr - pw - 7, by + .3);
        const tr = pr - pw - 54, tw = 92; c.fillStyle = 'rgba(255,255,255,.17)'; sjRR(c, tr - tw, by - 1, tw, 2, 1); c.fill(); c.fillStyle = '#f6c21c'; sjRR(c, tr - tw, by - 1, tw * ms / 300, 2, 1); c.fill();
        c.restore();
      }
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .8; sjRR(c, SJ.ZX, SJ.ZY, SJ.ZW, SJ.ZH, 14); c.stroke();
    }
    requestAnimationFrame(frame);
  });
}
