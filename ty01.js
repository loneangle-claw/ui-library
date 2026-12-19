/* TY-01 六套免費繁中點陣字型（字型檔在 fonts/pixel/，各附授權檔與原出處）
   場景照原文的七張圖：封面跑馬燈、提款機、公車跑馬燈、老電腦當機、掌上遊戲機、求籤機、圓角小幫手，再加「怎麼用才不會糊」。
   畫法：每個場景先畫在「原生像素」大小的緩衝區（一格＝字型的一個點），文字用字型的原生字級畫、再以透明度門檻二值化，
   最後用整數倍、最近鄰放大到畫面上——就是原文說的「字級用倍數、關掉消除鋸齒、放大選最近鄰」，所以邊永遠是齊的。
   示範只載入用到的字（fonts/pixel/sub/*.woff2，幾 KB）；在「自己打字試試」才載入完整字型。 */
const PX_BASE = 'fonts/pixel/';
const PX_FONTS = [
  {k:'cubic', fam:'PxCubic', name:'俐方體11號', en:'Cubic 11', by:'ACh-K', px:12, use:'整段說明',
   tag:'提款機、收據機那種細細的', note:'筆畫清楚，拿來寫整段說明也讀得下去', tip:'字型檔在 fonts 資料夾',
   dir:'cubic-11', file:'Cubic_11', ext:'ttf', ver:'v1.500（檔內版本字串 1.451）', src:'https://github.com/ACh-K/Cubic-11', lic:'SIL OFL 1.1', licf:'OFL.txt'},
  {k:'changban', fam:'PxChangBan', name:'長坂點宋 16', en:'ChangBanDianSong 16 TC', by:'yzdnn', px:16, use:'跑馬燈、大標',
   tag:'公車、捷運跑馬燈的粗宋體', note:'橫細直粗，做成一顆一顆的燈也看得清', tip:'繁體抓檔名有 TC 的',
   dir:'changban-16', file:'ChangBanDianSong-16-TC', ext:'ttf', ver:'1.3.1', src:'https://github.com/yzdnn/ChangBanDianSong-16', lic:'SIL OFL 1.1', licf:'OFL.txt'},
  {k:'unifont', fam:'PxUnifont', name:'GNU Unifont', en:'Unifont T 18.0.02', by:'GNU 專案（Roman Czyborra、Paul Hardy 等）', px:16, use:'冷僻字、名單',
   tag:'老電腦當機，跳出來的那種字', note:'罕見字最多，名字裡有冷僻字也不怕', tip:'繁體抓檔名有 _t 的',
   dir:'unifont-t', file:'unifont_t-18.0.02', ext:'otf', ver:'18.0.02', src:'https://unifoundry.com/unifont/', lic:'GPLv2+ 加字型嵌入例外／SIL OFL 1.1 雙授權', licf:'OFL-1.1.txt'},
  {k:'boutique', fam:'PxBoutique', name:'精品點陣體 7×7', en:'BoutiqueBitmap7x7', by:'Luke Liu（scott0107000）', px:8, use:'遊戲畫面',
   tag:'掌上遊戲機，一格一格的對話', note:'一個字只有 7×7 點，筆畫多的字會簡化', tip:'到 Releases 下載最新版',
   dir:'boutique-7x7', file:'BoutiqueBitmap7x7_1.71', ext:'ttf', ver:'1.71', src:'https://github.com/scott0107000/BoutiqueBitmap7x7', lic:'SIL OFL 1.1', licf:'OFL.txt'},
  {k:'renou', fam:'PxRenOu', name:'人偶仿宋 16', en:'RenOuFangSong 16', by:'yzdnn', px:16, use:'小紙條、票券',
   tag:'求籤機、發票印出來的味道', note:'有一點手寫的斜度，適合印成一張一張紙條', tip:'在 yzdnn 的頁面搜尋 RenOu',
   dir:'renou-16', file:'RenOuFangSong-16', ext:'ttf', ver:'1.1.2', src:'https://github.com/yzdnn/RenOuFangSong-16', lic:'SIL OFL 1.1', licf:'OFL.txt'},
  {k:'qiuye', fam:'PxQiuYe', name:'秋葉圓體 16', en:'QiuYeYuanTi 16', by:'yzdnn', px:16, use:'視窗、按鈕',
   tag:'視窗、按鈕，轉角是圓的', note:'像素字少見的圓體，邊角倒圓，看起來比較不兇', tip:'在 yzdnn 的頁面搜尋 QiuYe',
   dir:'qiuye-16', file:'QiuYeYuanTi-16', ext:'ttf', ver:'1.0.1', src:'https://github.com/yzdnn/QiuYeYuanTi-16', lic:'SIL OFL 1.1', licf:'OFL.txt'}
];
const PX_TABS = [
  {k:'cover', label:'封面'}, {k:'cubic', label:'俐方體'}, {k:'changban', label:'長坂點宋'}, {k:'unifont', label:'Unifont'},
  {k:'boutique', label:'精品 7×7'}, {k:'renou', label:'人偶仿宋'}, {k:'qiuye', label:'秋葉圓體'}, {k:'guide', label:'不會糊'}
];
const pxFont = k => PX_FONTS.find(f => f.k === k);

function pxHTML(name){
  return `<div class="pxx" data-tab="0" aria-label="${name}">
    <div class="pxtabs" role="tablist">${PX_TABS.map((t, i) => `<button type="button" role="tab" data-i="${i}" aria-selected="${!i}">${t.label}</button>`).join('')}</div>
    <div class="pxstage"><canvas class="pxcv" aria-hidden="true"></canvas><div class="pxguide" hidden></div><span class="pxpg">01 / 08</span></div>
    <div class="pxinfo"></div>
    <div class="pxtry">
      <p class="pxh">自己打字試試<span>（會載入完整字型）</span></p>
      <div class="pxrow"><select class="pxsel" aria-label="字型">${PX_FONTS.map(f => `<option value="${f.k}">${f.name}</option>`).join('')}</select>
        <span class="pxmul" role="group" aria-label="倍數">${[1, 2, 3, 4].map(m => `<button type="button" data-m="${m}" aria-pressed="${m === 2}">×${m}</button>`).join('')}</span>
        <button type="button" class="pxled" aria-pressed="false">LED</button></div>
      <div class="pxinw"><input class="pxin" value="餘額不足 請加值" maxlength="40" autocomplete="off" aria-label="試打文字"></div>
      <div class="pxout"><canvas class="pxcv2" aria-hidden="true"></canvas><span class="pxst"></span></div>
    </div>
    <div class="pxbar"><button type="button" class="pxauto" aria-pressed="true">自動播放</button><span class="pxhint">點上方分頁切換字型</span></div>
  </div>`;
}

/* ── 字型載入 ── */
const pxLoaded = {};
function pxLoad(f, full){
  const key = f.k + (full ? ':full' : '');
  if (pxLoaded[key]) return pxLoaded[key];
  const url = full ? PX_BASE + f.dir + '/' + f.file + '.woff2' : PX_BASE + 'sub/' + f.k + '.woff2';
  const ff = new FontFace(full ? f.fam + 'Full' : f.fam, `url(${url}) format("woff2")`);
  return pxLoaded[key] = ff.load().then(x => { document.fonts.add(x); return true; }).catch(() => false);
}

/* ── 文字遮罩：原生字級畫一次、透明度門檻二值化，結果快取 ── */
const pxMaskCache = new Map();
let pxTmp = null;
function pxMask(f, str, full){
  const id = f.k + (full ? '!' : '|') + str;
  if (pxMaskCache.has(id)) return pxMaskCache.get(id);
  if (!pxTmp) pxTmp = document.createElement('canvas');
  const c = pxTmp.getContext('2d', {willReadFrequently: true});
  const fam = full ? f.fam + 'Full' : f.fam, px = f.px;
  c.font = `${px}px "${fam}"`;
  const w = Math.max(1, Math.ceil(c.measureText(str).width)), h = px + 4, base = Math.round(px * .8125);
  pxTmp.width = w + 2; pxTmp.height = h;
  c.font = `${px}px "${fam}"`; c.textBaseline = 'alphabetic'; c.fillStyle = '#000';
  c.clearRect(0, 0, w + 2, h); c.fillText(str, 0, base);
  const d = c.getImageData(0, 0, w + 2, h).data, m = new Uint8Array((w + 2) * h);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] >= 110 ? 1 : 0;
  const r = {w: w + 2, h, base, adv: w, m};
  pxMaskCache.set(id, r);
  if (pxMaskCache.size > 600) pxMaskCache.delete(pxMaskCache.keys().next().value);
  return r;
}
/* 抗鋸齒版本（「糊掉」示範用）：不二值化，保留灰階 */
function pxSoft(f, str, size){
  const c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = `${size}px "${f.fam}"`;
  const w = Math.ceil(x.measureText(str).width) + 2, h = Math.ceil(size * 1.3);
  c.width = w; c.height = h; x.font = `${size}px "${f.fam}"`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  x.fillText(str, 0, Math.round(size * .9));
  return c;
}

/* ── 緩衝區：一格＝一個原生像素 ── */
const pxHex = s => { const n = parseInt(s.slice(1), 16); return s.length === 4 ? [((n >> 8) & 15) * 17, ((n >> 4) & 15) * 17, (n & 15) * 17] : [n >> 16, (n >> 8) & 255, n & 255]; };
function pxBuf(w, h){
  const d = new Uint8ClampedArray(w * h * 4), on = new Uint8Array(w * h);
  const set = (x, y, c, lit) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; on[y * w + x] = lit ? 1 : 0; };
  const B = {w, h, d, on,
    rect(x, y, rw, rh, col, lit){ const c = pxHex(col); for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) set(i, j, c, lit); },
    frame(x, y, rw, rh, col){ B.rect(x, y, rw, 1, col); B.rect(x, y + rh - 1, rw, 1, col); B.rect(x, y, 1, rh, col); B.rect(x + rw - 1, y, 1, rh, col); },
    /* 圓角方框（秋葉、遊戲機對話框）：角落挖掉 r 格 */
    round(x, y, rw, rh, col, r = 2){ B.rect(x + r, y, rw - 2 * r, rh, col); B.rect(x, y + r, rw, rh - 2 * r, col); if (r > 1) { B.rect(x + 1, y + 1, rw - 2, rh - 2, col); } },
    /* 文字：top＝字框上緣、mul＝整數倍、clip＝[x0,x1] 只畫在範圍內（跑馬燈） */
    text(f, str, x, top, col, mul = 1, clip, full){
      const mk = pxMask(f, str, full), c = pxHex(col);
      for (let j = 0; j < mk.h; j++) for (let i = 0; i < mk.w; i++) if (mk.m[j * mk.w + i])
        for (let b = 0; b < mul; b++) for (let a = 0; a < mul; a++) { const X = x + i * mul + a; if (clip && (X < clip[0] || X >= clip[1])) continue; set(X, top + j * mul + b, c, 1); }
      return mk.adv * mul;
    },
    width(f, str, mul = 1, full){ return pxMask(f, str, full).adv * mul; },
    sprite(rows, pal, x, y){ rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') set(x + i, y + j, pxHex(pal[ch]), 1); })); }
  };
  return B;
}
/* 放大到畫面：整數倍（裝置像素）最近鄰；led＝每格畫成圓點，亮的加光暈 */
function pxPaint(cv, B, maxW, opt = {}){
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const k = Math.max(1, Math.floor(maxW * dpr / B.w));
  const W = B.w * k, H = B.h * k;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  cv.style.width = (W / dpr) + 'px'; cv.style.height = (H / dpr) + 'px';
  const c = cv.getContext('2d');
  if (!opt.led) {
    const nat = cv._nat || (cv._nat = document.createElement('canvas'));
    if (nat.width !== B.w || nat.height !== B.h) { nat.width = B.w; nat.height = B.h; }
    nat.getContext('2d').putImageData(new ImageData(B.d, B.w, B.h), 0, 0);
    c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H); c.drawImage(nat, 0, 0, W, H);
    return k;
  }
  c.fillStyle = opt.bg || '#060607'; c.fillRect(0, 0, W, H);
  const r = k * .4, d = B.d;
  if (k >= 3) {                                   /* 熄滅的燈：很淡的圓點，看得出是一格一格的燈板 */
    c.fillStyle = 'rgba(255,255,255,.045)'; c.beginPath();
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (!B.on[y * B.w + x]) { c.moveTo(x * k + k / 2 + r, y * k + k / 2); c.arc(x * k + k / 2, y * k + k / 2, r, 0, 6.283); }
    c.fill();
  }
  const groups = new Map();                       /* 亮燈依顏色分組，一次 path 畫完 */
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) { const n = y * B.w + x; if (!B.on[n]) continue; const i = n * 4, key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; (groups.get(key) || groups.set(key, []).get(key)).push(x, y); }
  groups.forEach((pts, key) => {
    const col = `rgb(${key >> 16},${(key >> 8) & 255},${key & 255})`;
    c.fillStyle = col; c.globalAlpha = .22; c.beginPath();
    for (let i = 0; i < pts.length; i += 2) { const X = pts[i] * k + k / 2, Y = pts[i + 1] * k + k / 2; c.moveTo(X + r * 1.9, Y); c.arc(X, Y, r * 1.9, 0, 6.283); }
    c.fill(); c.globalAlpha = 1; c.beginPath();
    for (let i = 0; i < pts.length; i += 2) { const X = pts[i] * k + k / 2, Y = pts[i + 1] * k + k / 2; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 6.283); }
    c.fill();
    if (k >= 4) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); for (let i = 0; i < pts.length; i += 2) { const X = pts[i] * k + k / 2 - r * .3, Y = pts[i + 1] * k + k / 2 - r * .3; c.moveTo(X + r * .32, Y); c.arc(X, Y, r * .32, 0, 6.283); } c.fill(); }
  });
  return k;
}

/* ── 七個場景（t＝場景開始後的秒數）── */
const PX_MOM = [                                   /* 掌上遊戲機裡的「媽媽」16×16，四色 */
  '.....3333.......', '....333333......', '...33333333.....', '...3311113......', '..331111113.....', '..31311311 3....'.replace(' ', '1'),
  '..311111113.....', '...3112113......', '....31111.......', '...2222222......', '..222122222.....', '.22211122222....',
  '.2.2211122.2....', '...2222222......', '...22...22......', '..333...333.....'
];
const PX_SCENES = {
  cover(B, t){
    const cb = pxFont('changban');
    B.rect(0, 0, B.w, B.h, '#050506');
    const blink = (t * 1.6 | 0) % 2;
    const w = B.width(cb, '餘額不足', 2); B.text(cb, '餘額不足', (B.w - w) >> 1, 6, blink ? '#ff2a1f' : '#ff4a2a', 2);
    B.rect(8, 44, B.w - 16, 1, '#2a1208');
    const s2 = '請加值　或等發薪日', w2 = B.width(cb, s2); B.text(cb, s2, (B.w - w2) >> 1, 50, '#ffb020');
  },
  cubic(B, t){
    const f = pxFont('cubic');
    B.rect(0, 0, B.w, B.h, '#0b1a3a'); B.rect(0, 0, B.w, 15, '#1c3f8a'); B.rect(0, 15, B.w, 1, '#7fb0ff');
    const hello = '親愛的客戶您好'; B.text(f, hello, B.w - B.width(f, hello) - 6, 1, '#ffffff');
    B.text(f, '可用餘額', 8, 22, '#cfe0ff'); B.text(f, '$ 37', B.w - B.width(f, '$ 37') - 8, 22, '#ffffff');
    B.text(f, '最低提領', 8, 37, '#cfe0ff'); B.text(f, '$ 100', B.w - B.width(f, '$ 100') - 8, 37, '#ffffff');
    B.rect(8, 53, B.w - 16, 1, '#2a4a8a');
    const msg = '您離領錢只差63元'; if ((t * 2 | 0) % 2 || t < 1) B.text(f, msg, (B.w - B.width(f, msg)) >> 1, 59, '#ffe14a');
    const hl = (t * .7 | 0) % 2;
    [['繼續努力', 6, hl], ['假裝沒看到', B.w - 82, !hl]].forEach(([s, bx, on]) => { B.rect(bx, 80, 76, 16, on ? '#ffb020' : '#c47a10'); B.text(f, s, bx + ((76 - B.width(f, s)) >> 1), 81, '#1a0f00'); });
  },
  changban(B, t){
    const f = pxFont('changban');
    B.rect(0, 0, B.w, B.h, '#050506');
    const a = '下一站　公司', on = (t * 1.25 | 0) % 2 || t < 1.5;
    if (on) B.text(f, a, (B.w - B.width(f, a)) >> 1, 2, '#ffae1a');
    B.text(f, '下車請刷卡　上班請微笑', 4, 22, '#31e05a');
    const m = '本班車不停靠夢想　　', mw = B.width(f, m), off = Math.floor(t * 28) % mw;
    B.text(f, m, 4 - off, 42, '#ff3326', 1, [4, B.w - 4]); B.text(f, m, 4 - off + mw, 42, '#ff3326', 1, [4, B.w - 4]);
  },
  unifont(B, t){
    const f = pxFont('unifont');
    B.rect(0, 0, B.w, B.h, '#008080');
    const x = 6, y = 6, w = B.w - 12, h = B.h - 12;
    B.rect(x + 3, y + 3, w, h, '#003f3f'); B.rect(x, y, w, h, '#c0c0c0'); B.frame(x, y, w, h, '#000000');
    B.rect(x + 1, y + 1, w - 2, 18, '#000080'); B.text(f, '檔案 編輯 後悔', x + 5, y + 2, '#ffffff');
    B.rect(x + w - 17, y + 3, 14, 14, '#c0c0c0'); B.text(f, '×', x + w - 14, y + 2, '#000000');
    B.round(x + 8, y + 26, 18, 18, '#ffffff', 2); B.frame(x + 8, y + 26, 18, 18, '#000000'); B.rect(x + 13, y + 32, 2, 2, '#000000'); B.rect(x + 19, y + 32, 2, 2, '#000000'); B.rect(x + 12, y + 39, 10, 1, '#000000');
    const lines = ['很抱歉，當機了。', '你打的三千字', '我也覺得很可惜'], typed = Math.floor(Math.max(0, t - .3) * 9);
    let n = typed; lines.forEach((s, i) => { const part = s.slice(0, Math.max(0, Math.min(s.length, n))); n -= s.length; if (part) B.text(f, part, x + 32, y + 24 + i * 17, '#000000'); });
    const by = y + h - 44, foc = (t * .8 | 0) % 2;
    [['重新開機', x + 10], ['哭一下', x + w - 70]].forEach(([s, bx], i) => {
      const bw = i ? 60 : 76; B.rect(bx, by, bw, 20, '#c0c0c0'); B.frame(bx, by, bw, 20, '#000000'); B.rect(bx + 1, by + 1, bw - 2, 1, '#ffffff'); B.rect(bx + 1, by + 1, 1, 18, '#ffffff');
      B.rect(bx + 1, by + 18, bw - 2, 1, '#808080'); if (foc === i) B.frame(bx + 3, by + 3, bw - 6, 14, '#000000');
      B.text(f, s, bx + ((bw - B.width(f, s)) >> 1), by + 2, '#000000');
    });
    B.text(f, '存檔？什麼存檔？', x + 10, y + h - 20, '#404040');
  },
  boutique(B, t){
    const f = pxFont('boutique'), P = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'];
    B.rect(0, 0, B.w, B.h, P[3]);
    B.text(f, '媽媽', 6, 4, P[0]); B.text(f, '等級99', 6, 13, P[0]); B.rect(6, 23, 40, 3, P[1]); B.rect(6, 23, 30 + ((t * 3 | 0) % 4) * 2, 3, P[0]);
    const bob = (t * 2 | 0) % 2;
    B.sprite(PX_MOM, {'1': P[3], '2': P[1], '3': P[0]}, B.w - 30, 8 + bob);
    const dx = 3, dy = 34, dw = B.w - 6, dh = B.h - 37;
    B.round(dx, dy, dw, dh, P[0], 2); B.round(dx + 1, dy + 1, dw - 2, dh - 2, P[3], 2);
    const say = '媽媽出現了！', n = Math.floor(Math.max(0, t - .2) * 10);
    B.text(f, say.slice(0, n), dx + 6, dy + 4, P[0]);
    if (n >= say.length) {
      const opts = ['吃飯', '裝睡', '再五分鐘', '逃跑'], sel = Math.floor(Math.max(0, t - 1.2) * 1.1) % 4;
      opts.forEach((o, i) => { const ox = dx + 12 + (i % 2) * 40, oy = dy + 15 + (i >> 1) * 10; B.text(f, o, ox, oy, P[0]); if (i === sel && (t * 3 | 0) % 2 === 0 || i === sel && t % 1 < .7) B.text(f, '▶', ox - 8, oy, P[0]); });
    }
  },
  renou(B, t){
    const f = pxFont('renou');
    B.rect(0, 0, B.w, B.h, '#2a0d0d');
    B.rect(0, 0, B.w, 20, '#b8121a'); B.text(f, '請取籤', 6, 2, '#ffe6a8'); if ((t * 2 | 0) % 2) B.rect(B.w - 12, 6, 6, 6, '#ffd23a');
    const rows = [['第三十七籤', 0], ['上上籤', 1], ['財運　發票中二百元', 2], ['感情　已讀只是手滑', 2], ['事業　老闆今天請假', 2], ['健康　現在就去睡', 2], ['本機不找零', 3]];
    const heights = [18, 36, 17, 17, 17, 17, 20], total = heights.reduce((a, b) => a + b, 0) + 8;
    const shown = Math.min(total, Math.floor(Math.max(0, t - .2) * 70));   /* 紙條一行一行印出來 */
    const px = 14, pw = B.w - 28, py = 24;
    B.rect(px, py, pw, shown, '#fbf6ea'); B.rect(px, py + shown, pw, 1, '#d8cfb8');
    let y = py + 4;
    rows.forEach(([s, kind], i) => {
      const hh = heights[i]; if (y + hh - 4 > py + shown) { y += hh; return; }
      if (kind === 0) B.text(f, s, px + ((pw - B.width(f, s)) >> 1), y, '#3b2a1a');
      if (kind === 1) B.text(f, s, px + ((pw - B.width(f, s, 2)) >> 1), y, '#c8141c', 2);
      if (kind === 2) { const [a, b] = s.split('　'); B.text(f, a, px + 6, y, '#c8141c'); B.text(f, b, px + 6 + B.width(f, a + '　'), y, '#3b2a1a'); }
      if (kind === 3) { B.rect(px + 6, y - 2, pw - 12, 1, '#3b2a1a'); B.text(f, s, px + ((pw - B.width(f, s)) >> 1), y + 2, '#3b2a1a'); }
      y += hh;
    });
  },
  qiuye(B, t){
    const f = pxFont('qiuye');
    B.rect(0, 0, B.w, B.h, '#5a6ea8');
    for (let y = 0; y < B.h; y += 4) for (let x = (y / 4 % 2) * 2; x < B.w; x += 4) B.rect(x, y, 1, 1, '#6a7eb8');
    const x = 10, y = 8, w = B.w - 20, h = B.h - 16;
    B.round(x + 2, y + 2, w, h, '#2b3560', 4); B.round(x, y, w, h, '#3b4a8a', 4); B.round(x + 1, y + 1, w - 2, h - 2, '#f5f7ff', 4);
    B.round(x + 1, y + 1, w - 2, 19, '#cfd8ff', 4); B.rect(x + 1, y + 14, w - 2, 6, '#cfd8ff'); B.rect(x + 1, y + 20, w - 2, 1, '#3b4a8a');
    B.text(f, '小幫手', x + 8, y + 2, '#1e2a5a'); B.round(x + w - 19, y + 3, 14, 14, '#ff8a8a', 3); B.text(f, '×', x + w - 16, y + 2, '#5a0000');
    const left = Math.max(0, 180 - Math.floor(t * 6));
    B.text(f, '剩餘時間 ' + Math.ceil(left / 60) + '分鐘', x + 8, y + 26, '#1e2a5a');
    if ((t * 1.6 | 0) % 2 || t < .8) B.round(x + 6, y + 44, w - 12, 18, '#ffe24a', 3);
    B.text(f, '母親已抵達門口', x + 10, y + 45, '#5a2a00');
    B.text(f, '該怎麼辦？', x + 8, y + 66, '#1e2a5a');
    const sel = (t * .6 | 0) % 2;
    [['再一小時', x + 6, 68], ['從後門離開', x + w - 92, 86]].forEach(([s, bx, bw], i) => {
      B.round(bx, y + 86, bw, 20, '#3b4a8a', 4); B.round(bx + 1, y + 87, bw - 2, 18, i === sel ? '#9fb4ff' : '#e6ebff', 4);
      B.text(f, s, bx + ((bw - B.width(f, s)) >> 1), y + 88, '#1e2a5a');
    });
    const clock = '23:57'; B.text(f, clock, x + w - B.width(f, clock) - 8, y + h - 19, '#7a86b8');
  }
};
const PX_SIZE = {cover:[160, 72], cubic:[176, 100], changban:[192, 62], unifont:[200, 148], boutique:[96, 80], renou:[176, 184], qiuye:[200, 148]};
const PX_LED = {cover: 1, changban: 1};

function pxGuideHTML(){
  return `<div class="pxg">
    <p class="pxgt">點陣字怎麼用才不會糊</p>
    <div class="pxcmp"><figure><canvas data-cmp="ok"></canvas><figcaption><b>清楚</b>字級 24：12 的 2 倍，邊是齊的</figcaption></figure>
      <figure><canvas data-cmp="bad"></canvas><figcaption><b class="bad">糊掉</b>字級 20：除不盡，邊就糊了</figcaption></figure></div>
    <table class="pxtb"><thead><tr><th>字型</th><th>字級用</th><th>放哪裡</th></tr></thead><tbody>
      ${PX_FONTS.map(f => `<tr><td><canvas data-row="${f.k}"></canvas><span class="pxsr">${f.name}</span></td><td>${f.px} 的倍數</td><td>${f.use}</td></tr>`).join('')}
    </tbody></table>
    <ol class="pxtips"><li>字級用設計格數的倍數：俐方體 12，精品點陣體 8，其他 4 套 16。</li><li>軟體裡的「消除鋸齒」關掉。</li><li>放大圖片時，縮放方式選「最近鄰」；存成 PNG，不要存 JPG，邊緣才不會長雜點。</li></ol>
  </div>`;
}
function pxInfoHTML(f){
  if (!f) return `<p class="pxname">6 套免費的繁中點陣字型</p><p class="pxtag">提款機、跑馬燈、電腦當機那種字。5,401 個常用字逐套測過，一個都不缺；字級對倍數才不會糊，全部可以商用（OFL；Unifont 另可選 GPL 加字型嵌入例外）。</p>
    <ul class="pxlist">${PX_FONTS.map(x => `<li><b>${x.name}</b><span>${x.px} 的倍數・${x.use}</span></li>`).join('')}</ul>`;
  const dl = PX_BASE + f.dir + '/';
  return `<p class="pxname">${f.name}<span>${f.en}｜${f.by}</span></p>
    <p class="pxtag"><b>${f.tag}</b>　${f.note}</p>
    <p class="pxmeta"><span>字級用 <b>${f.px}</b> 的倍數：${[1, 2, 3, 4].map(m => f.px * m).join('、')}</span><span>適合：${f.use}</span><span>版本 ${f.ver}</span><span>授權：${f.lic}</span><span>${f.tip}</span></p>
    <p class="pxdl"><a href="${dl}${f.file}.${f.ext}" download>下載字型檔 .${f.ext}</a><a href="${dl}${f.file}.woff2" download>網頁用 .woff2</a><a href="${dl}${f.licf}" target="_blank" rel="noopener">授權檔</a><a href="${f.src}" target="_blank" rel="noopener">原始出處 ↗</a></p>`;
}

function initPxs(){
  document.querySelectorAll('.pxx').forEach(root => {
    if (root._px) return;
    const S = root._px = {tab: 0, t0: performance.now(), auto: true, idle: 0, vis: false, raf: 0, last: -1, ready: false, mul: 2, led: false, tryFont: 'cubic'};
    const cv = root.querySelector('.pxcv'), stage = root.querySelector('.pxstage'), guide = root.querySelector('.pxguide');
    const thumb = !!root.closest('.card');
    Promise.all(PX_FONTS.map(f => pxLoad(f))).then(() => { S.ready = true; S.last = -1; setTab(S.tab, true); });
    function stageW(){ return Math.max(120, stage.clientWidth - (thumb ? 0 : 24)); }
    function setTab(i, keepTime){
      S.tab = i; root.dataset.tab = i; if (!keepTime) S.t0 = performance.now();
      root.querySelectorAll('.pxtabs button').forEach((b, j) => b.setAttribute('aria-selected', j === i));
      const k = PX_TABS[i].k, isG = k === 'guide';
      root.querySelector('.pxpg').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(PX_TABS.length).padStart(2, '0');
      cv.hidden = isG; guide.hidden = !isG;
      if (isG) { guide.innerHTML = pxGuideHTML(); if (S.ready) paintGuide(); }
      root.querySelector('.pxinfo').innerHTML = pxInfoHTML(isG ? null : pxFont(k));
      if (pxFont(k) && !thumb) { S.tryFont = k; root.querySelector('.pxsel').value = k; }
      const tb = root.querySelector(`.pxtabs button[data-i="${i}"]`); if (tb && !thumb) { const p = tb.parentElement; p.scrollTo({left: tb.offsetLeft - p.clientWidth / 2 + tb.offsetWidth / 2, behavior: 'smooth'}); }
      S.last = -1;
    }
    function paintGuide(){
      const cb = pxFont('cubic'), w = Math.min(150, (guide.clientWidth - 30) / 2);
      const ok = guide.querySelector('[data-cmp="ok"]'), bad = guide.querySelector('[data-cmp="bad"]');
      /* 清楚：原生 12 畫好再 2 倍最近鄰；糊掉：直接用 20px 抗鋸齒畫在 1 倍畫布再放大，看得到灰邊 */
      const B = pxBuf(52, 30); B.rect(0, 0, 52, 30, '#101114'); B.text(cb, '清楚', 2, 2, '#ffffff', 2); pxPaint(ok, B, w);
      const soft = pxSoft(cb, '糊掉', 20), sc = Math.max(1, Math.floor(w * (devicePixelRatio || 1) / 52)), dpr = devicePixelRatio || 1;
      bad.width = 52 * sc; bad.height = 30 * sc; bad.style.width = bad.width / dpr + 'px'; bad.style.height = bad.height / dpr + 'px';
      const c = bad.getContext('2d'); c.fillStyle = '#101114'; c.fillRect(0, 0, bad.width, bad.height); c.imageSmoothingEnabled = false; c.drawImage(soft, 2 * sc, 3 * sc, soft.width * sc, soft.height * sc);
      guide.querySelectorAll('[data-row]').forEach(r => { const f = pxFont(r.dataset.row), wd = B.width(f, f.name) + 2, b2 = pxBuf(wd, f.px + 2); b2.rect(0, 0, wd, f.px + 2, '#141416'); b2.text(f, f.name, 1, 0, '#f2f2ee'); pxPaint(r, b2, wd * (f.px < 12 ? 2 : 1) / (devicePixelRatio || 1) * (devicePixelRatio || 1)); });
    }
    function frame(now){
      S.raf = 0; if (!S.vis) return;
      const k = PX_TABS[S.tab].k, t = (now - S.t0) / 1000;
      if (S.auto && t > (k === 'guide' ? 7 : k === 'renou' ? 6.5 : 5) && now > S.idle) { setTab((S.tab + 1) % PX_TABS.length); }
      if (S.ready && k !== 'guide') {
        const step = Math.floor(t * 30);                 /* 像素畫面 30 格就夠，不用每幀重畫 */
        if (step !== S.last) { S.last = step; const [w, h] = PX_SIZE[k], B = pxBuf(w, h); PX_SCENES[k](B, t); pxPaint(cv, B, stageW(), {led: PX_LED[k], bg: '#050506'}); }
      }
      S.raf = requestAnimationFrame(frame);
    }
    const go = () => { if (!S.raf && S.vis) S.raf = requestAnimationFrame(frame); };
    new IntersectionObserver(es => { S.vis = es[0].isIntersecting; go(); }, {rootMargin: '80px'}).observe(root);
    new ResizeObserver(() => { S.last = -1; if (PX_TABS[S.tab].k === 'guide' && S.ready) paintGuide(); if (!thumb) paintTry(); }).observe(stage);
    if (thumb) return;
    const pause = () => { S.idle = performance.now() + 12000; };
    root.querySelector('.pxtabs').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; pause(); setTab(+b.dataset.i); });
    root.querySelector('.pxauto').addEventListener('click', ev => { S.auto = !S.auto; ev.currentTarget.setAttribute('aria-pressed', S.auto); S.t0 = performance.now(); S.idle = 0; });
    stage.addEventListener('click', () => { pause(); S.t0 = performance.now(); S.last = -1; });   /* 點畫面＝重播這一張 */
    /* 自己打字：載入完整字型後畫 */
    const sel = root.querySelector('.pxsel'), inp = root.querySelector('.pxin'), out = root.querySelector('.pxcv2'), st = root.querySelector('.pxst');
    let tryTok = 0;
    function paintTry(){
      const f = pxFont(S.tryFont), tok = ++tryTok;
      st.textContent = pxLoaded[f.k + ':full'] ? '' : '載入完整字型中…';
      pxLoad(f, true).then(ok => {
        if (tok !== tryTok) return;
        if (!ok) { st.textContent = '完整字型載入失敗'; return; }
        st.textContent = '';
        const txt = inp.value || ' ', m = S.mul, pad = 2;
        const wd = Math.max(8, Math.min(2400, pxMask(f, txt, true).adv * m + pad * 2)), hd = (f.px + 4) * m + pad * 2;
        const B = pxBuf(wd, hd); B.rect(0, 0, wd, hd, S.led ? '#050506' : '#f4f1e8');
        B.text(f, txt, pad, pad, S.led ? '#ffae1a' : '#17171b', m, null, true);
        const maxW = out.parentElement.clientWidth - 16;
        pxPaint(out, B, Math.max(maxW, wd / (devicePixelRatio || 1)), {led: S.led});
        const dpr = devicePixelRatio || 1, k = Math.max(1, Math.floor(maxW * dpr / wd));
        out.style.width = (wd * k / dpr) + 'px'; out.style.height = (hd * k / dpr) + 'px';
      });
    }
    sel.addEventListener('change', () => { S.tryFont = sel.value; paintTry(); });
    inp.addEventListener('input', () => { clearTimeout(S.it); S.it = setTimeout(paintTry, 120); });
    inp.addEventListener('focus', pause);
    root.querySelector('.pxmul').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; S.mul = +b.dataset.m; root.querySelectorAll('.pxmul button').forEach(x => x.setAttribute('aria-pressed', x === b)); paintTry(); });
    root.querySelector('.pxled').addEventListener('click', ev => { S.led = !S.led; ev.currentTarget.setAttribute('aria-pressed', S.led); paintTry(); });
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); paintTry(); } }).observe(root.querySelector('.pxtry'));
  });
}
