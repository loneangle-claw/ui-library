/* FM-02 雲朵液體上傳：拖檔案進上傳區，玻璃雲朵裡的藍色液體隨上傳進度上升，
   檔案卡一張張被雲吸進去；失敗的檔案被吐出來掛紅色驚嘆號，按 Retry 再吸回去；
   全部完成時雲裝滿、彈大、由藍轉青轉綠打勾，檔案從雲頂飛進下方「Recent」列。
   畫法：整個網頁（瀏覽器框、頁首、上傳區、右側面板、最近檔案）是固定設計尺寸的 HTML，
   用 --s 等比縮放；兩種版面：桌面 1220×820（照原片左右排）、手機 620×1365（上下排）。
   雲用 canvas 2D 畫：玻璃本體、內陰影、高光先預先算好存成點陣圖，每幀只畫液體（波浪液面＋上升水痕）、箭頭、打勾、外框擴散與粒子。
   檔案卡是 DOM，在雲的下層，被吸進去時用 clip-path 從上面裁掉；飛出去的時候換到雲的上層。
   時間軸以「放開檔案」那一刻為 0，所有畫面都由時間算出來（沒有累積狀態），所以重播、使用者自己的檔案、等使用者按 Retry 都能用同一套。
   可以真的操作：把電腦上的檔案拖進上傳區，或按 Browse files 選檔案，會用你的檔名、大小、圖片縮圖跑完整流程。
   對外：fuHTML(name)、initFus()。外觀在 style.css 的 .fux。 */
const FUL = {
  d: {W: 1220, H: 820, dz: [20, 245, 750, 340], pn: [797, 245, 403, 550], rc: [20, 602, 750]},
  m: {W: 620, H: 1365, dz: [20, 228, 580, 340], pn: [20, 588, 580, 550], rc: [20, 1150, 580]}
};
const FU_PITCH = 153, FU_CW = 137;
const fuCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fuSeg = (t, a, b) => a === Infinity ? 0 : fuCl((t - a) / (b - a));
const fuIoc = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const fuOc = u => 1 - Math.pow(1 - u, 3);
const fuSs = u => u * u * (3 - 2 * u);
const fuL = (a, b, u) => a + (b - a) * u;
const fuBack = (u, s = 1.7) => { if (u <= 0) return 0; if (u >= 1) return 1; const v = u - 1; return 1 + v * v * ((s + 1) * v + s); };
const fuEsc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const fuSvg = s => `url('data:image/svg+xml,${encodeURIComponent(s).replace(/'/g, '%27')}')`;
const FU_SUN = fuSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 78' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6f6b8e'/><stop offset='.42' stop-color='#d98d6b'/><stop offset='1' stop-color='#f8c690'/></linearGradient><linearGradient id='w' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f3b98c'/><stop offset='1' stop-color='#4c4a62'/></linearGradient></defs><rect width='64' height='44' fill='url(#s)'/><path d='M0 38 L14 30 L24 35 L36 27 L50 34 L64 29 V44 H0Z' fill='#6b5f73' opacity='.75'/><rect y='44' width='64' height='34' fill='url(#w)'/><path d='M0 44.3h64' stroke='#fde6c7' stroke-width='.9'/><circle cx='44' cy='37' r='5' fill='#fde3b8' opacity='.85'/><g fill='#24232c'><path d='M6 44 L9.5 18 L13 44Z'/><path d='M1 44 L4.5 28 L8 44Z'/><path d='M12 44 L15 25 L18 44Z'/><path d='M17 44 L19.5 33 L22 44Z'/></g><g fill='#24232c' opacity='.32'><path d='M6 44 L9.5 64 L13 44Z'/><path d='M12 44 L15 60 L18 44Z'/></g><path d='M30 52h22M35 57h12M28 63h20' stroke='#f9d3a6' stroke-width='.8' opacity='.6'/></svg>`);
const FU_MTN = fuSvg(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 78' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#6f7f95'/><stop offset='1' stop-color='#b8c3d0'/></linearGradient><linearGradient id='w' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#55657a'/><stop offset='1' stop-color='#1f2833'/></linearGradient></defs><rect width='64' height='46' fill='url(#s)'/><path d='M0 40 L12 24 L20 31 L32 14 L44 29 L52 21 L64 33 V46 H0Z' fill='#46546a'/><path d='M28.5 19 L32 14 L35.8 19.5 L33 18.5 L31 20Z M9.5 27.5 L12 24 L14.2 26.6Z M50 23.6 L52 21 L54.4 23.8Z' fill='#eef2f6'/><path d='M0 46 L10 42 L22 45 L40 41 L64 45 V46Z' fill='#2c3542'/><rect y='46' width='64' height='32' fill='url(#w)'/><path d='M0 46 L12 58 L20 52 L32 66 L44 54 L52 60 L64 50 V46Z' fill='#3b4859' opacity='.55'/><rect width='64' height='78' fill='#0d1219' opacity='.28'/></svg>`);
const FU_I = {
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  rel: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>',
  srch: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c.6-3.8 3.2-5.8 6.5-5.8 1.4 0 2.6.3 3.6 1M18 13v6M15 16h6"/></svg>',
  fold: '<svg viewBox="0 0 24 24"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4.6l2 2h8.4A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4.6l2 2h8.4A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/><path d="M12 16.5v-6M9.4 13l2.6-2.6 2.6 2.6"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  ck: '<svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.6 7.4-7.6"/></svg>',
  retry: '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5M19 4.5v4.6h-4.6"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9.5 6l6 6-6 6"/></svg>',
  cloud: '<svg viewBox="0 0 24 24"><path d="M7.5 18.5h9.3a4.2 4.2 0 0 0 .6-8.4 5.6 5.6 0 0 0-10.8 1.4A3.5 3.5 0 0 0 7.5 18.5z" class="f"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M9.5 7.5v9l7-4.5z" class="f"/></svg>'
};
/* 檔案圖示：基準 64×78，用 --k 縮放 */
function fuIcon(f, k){
  let in_ = '';
  if (f.kind === 'photo') in_ = `<span class="fuii ph"><i class="im" style="background-image:${f.img ? `url('${f.img}')` : FU_SUN}"></i><b class="lb">${fuEsc(f.label)}</b></span>`;
  else if (f.kind === 'video') in_ = `<span class="fuii ph vd"><i class="im" style="background-image:${f.img ? `url('${f.img}')` : FU_MTN}"></i><i class="pl">${FU_I.play}</i><b class="lb">${fuEsc(f.label)}${f.dur ? ` <em>${f.dur}</em>` : ''}</b></span>`;
  else if (f.kind === 'jpg') in_ = `<span class="fuii jg"><i></i><i></i><i></i><i></i><b class="lb">JPG</b></span>`;
  else if (f.kind === 'ase') in_ = `<span class="fuii dc"><i class="fo"></i><span class="cb"><i></i><i></i><i></i><i></i><i></i></span><i class="ln l3"></i><b class="lb">ASE</b></span>`;
  else in_ = `<span class="fuii dc ${f.tone || ''}"><i class="fo"></i><i class="ln l1"></i><i class="ln l2"></i><i class="ln l3"></i><span class="br"><i></i><i></i><i></i><i></i><i></i></span><b class="lb">${fuEsc(f.label)}</b></span>`;
  return `<span class="fuic" style="--k:${k}">${in_}</span>`;
}
const FU_DEMO = [
  {name: 'hero-shot.png', size: 4.2e6, kind: 'photo', label: 'PNG'},
  {name: 'campaign-brief.pdf', size: 1.1e6, kind: 'doc', label: 'PDF', tone: 'red'},
  {name: 'teaser-cut.mp4', size: 13.1e6, kind: 'video', label: 'MP4', dur: '0:24'}
];
const FU_RECENT = [
  {name: 'moodboard-v3.jpg', meta: '6.8 MB · Tue', kind: 'jpg'},
  {name: 'logo-pack.zip', meta: '12.4 MB · Mon', kind: 'doc', label: 'ZIP', tone: 'grey'},
  {name: 'script-v2.pdf', meta: '819 KB · Mon', kind: 'doc', label: 'PDF', tone: 'red'},
  {name: 'brand-colours.ase', meta: '92 KB · Fri', kind: 'ase'},
  {name: 'location-notes.pdf', meta: '2.3 MB · Thu', kind: 'doc', label: 'PDF', tone: 'red'}
];
const fuSize = b => b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const fuPart = (b, p) => b >= 1e6 ? (b * p / 1e6).toFixed(1) : Math.round(b * p / 1e3);
const fuOf = (b, p) => `${fuPart(b, p)} of ${fuSize(b)}`;

/* ───────── 頁面 HTML ───────── */
function fuHTML(name){
  const av = ['M', 'A', 'L', 'S'].map(c => `<i class="fuav fuav-${c}">${c}</i>`).join('');
  return `<div class="fux" data-lay="d" role="group" aria-label="${name}示範">
  <div class="fubar"><b>${name}</b><button type="button" data-fu="replay">重播示範</button><button type="button" data-fu="lay">手機版</button></div>
  <div class="fust"><div class="fupg">
    <div class="fuch"><span class="dots"><i></i><i></i><i></i></span><span class="url">${FU_I.lock}<span>nimbo.app/aurora-campaign/deliverables</span>${FU_I.rel}</span></div>
    <div class="fuhd"><span class="logo"><i>${FU_I.cloud}</i>Nimbo</span><nav><span>Home</span><span class="on">Projects</span><span>Shared</span><span>Activity</span></nav>
      <span class="srch">${FU_I.srch}<span>Search files</span><kbd>⌘K</kbd></span><span class="srchb">${FU_I.srch}</span><span class="bell">${FU_I.bell}</span><span class="me">Y</span></div>
    <div class="fucr">Projects <i>›</i> Aurora campaign <i>›</i> <b>Deliverables</b></div>
    <h3 class="futi">Deliverables</h3><p class="fusu">Final assets for the Aurora launch · due Fri, 18 Dec</p>
    <div class="fush"><span class="avs">${av}</span><span class="swt">Shared with 4 people</span><span class="sbtn">${FU_I.share}Share</span></div>
    <div class="fudz"><span class="chip">${FU_I.fold}Uploading to Deliverables</span>
      <span class="t1">Drag &amp; drop files here</span><span class="t1b">Release to upload</span><span class="t2">or <b data-fu="browse">browse</b> from your device</span>
      <span class="ft l">PNG · JPG · PDF · MP4</span><span class="ft r">Up to 50 MB each</span><i class="furip"></i></div>
    <canvas class="fucv"></canvas>
    <div class="fupn">
      <div class="hd"><b class="ti">Upload files</b><span class="su">PNG, JPG, PDF or MP4 · up to 50 MB</span><span class="enc">${FU_I.shield}Encrypted</span></div>
      <div class="emp"><span class="ill">${fuIcon({kind: 'doc', label: 'PDF', tone: 'red'}, .36)}<span class="vt">${FU_I.play}</span></span><b>Photos, documents and videos</b><span>Up to 50 MB each · <em>10 files</em> at a time</span></div>
      <div class="lst"></div>
      <i class="dv"></i>
      <div class="nt"><span class="avs">${av}</span><span class="tx"><b>Notify 4 teammates</b><small>Maya, Arjun, Leo and Sana</small></span><button type="button" class="tg on" data-fu="tg" aria-label="通知隊友"><i></i></button><i class="nck">${FU_I.ck}</i></div>
      <span class="ml">MESSAGE</span><div class="msg">Final hero, brief and teaser for review 🙌</div>
      <div class="btn"><button type="button" class="b-br" data-fu="browse">${FU_I.up}Browse files</button>
        <span class="b-pr"><i class="fl"></i><span class="lb dk"><span class="a">Uploading 1 of 3</span><span class="p">0%</span></span><span class="lb wt"><span class="a">Uploading 1 of 3</span><span class="p">0%</span></span></span>
        <span class="b-fn">Finishing up...</span><button type="button" class="b-dn" data-fu="done">${FU_I.ck}Done</button></div>
    </div>
    <div class="furc"><div class="rh"><b>Recent in Deliverables</b><span class="cnt">5 files</span><span class="va">View all ${FU_I.chev}</span></div><div class="row"></div></div>
    <div class="fucards"></div>
    <i class="fucur"><svg viewBox="0 0 24 34"><path d="M2 2v26l6.6-6.2 4.3 9.8 4.2-1.9-4.2-9.6h9.1z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg></i>
  </div></div>
  <input type="file" class="fuin" multiple hidden>
  <p class="fuhint">可以把電腦裡的檔案拖進上傳區，或按 Browse files 選自己的檔案</p>
</div>`;
}

/* ───────── 雲（canvas 2D） ───────── */
function fuCloudPath(){
  const p = new Path2D(), c = (x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); };
  c(-57, 24, 38); c(-12, -10, 53); c(45, 8, 42);
  const x = -80, y = 4, w = 170, h = 58, r = 29;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.arc(x + w - r, y + r, r, -Math.PI / 2, 0); p.lineTo(x + w, y + h - r); p.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  p.lineTo(x + r, y + h); p.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI); p.lineTo(x, y + r); p.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); p.closePath();
  return p;
}
const FU_PAL = {
  glass: {g: [[0, '#ffffff'], [.42, '#eef2fb'], [1, '#bccae8']], a: .95, sh: 'rgba(96,118,182,.62)', shb: 26, sho: -12, tl: 'rgba(255,255,255,.95)', tla: 9},
  blue: {g: [[0, '#79a8ff'], [.45, '#3471f2'], [1, '#1a44c6']], a: 1, sh: 'rgba(8,26,110,.6)', shb: 20, sho: -9, tl: 'rgba(200,222,255,.85)', tla: 7},
  cyan: {g: [[0, '#8adcff'], [.45, '#2eaaf0'], [1, '#1277c6']], a: 1, sh: 'rgba(4,60,120,.55)', shb: 20, sho: -9, tl: 'rgba(215,245,255,.85)', tla: 7},
  green: {g: [[0, '#86eba6'], [.45, '#2fc765'], [1, '#13903e']], a: 1, sh: 'rgba(6,80,30,.55)', shb: 20, sho: -9, tl: 'rgba(220,255,230,.85)', tla: 7}
};
const FU_CX = 130, FU_CY = 95; /* 快取畫布裡雲中心的位置（雲座標 -130..130、-95..95） */
function fuMk(w, h){ const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function fuBuildCache(cs){
  const P = fuCloudPath(), W = 260 * cs, H = 190 * cs, out = {cs};
  const outside = fuMk(W, H), o = outside.getContext('2d');
  o.fillStyle = '#000'; o.fillRect(0, 0, W, H); o.setTransform(cs, 0, 0, cs, FU_CX * cs, FU_CY * cs); o.globalCompositeOperation = 'destination-out'; o.fill(P);
  const inner = (ctx, color, blur, oy) => {
    const s = fuMk(W, H), x = s.getContext('2d');
    x.shadowColor = color; x.shadowBlur = blur * cs; x.shadowOffsetX = 4000; x.shadowOffsetY = oy * cs; x.drawImage(outside, -4000, 0);
    x.globalCompositeOperation = 'destination-in'; x.setTransform(cs, 0, 0, cs, FU_CX * cs, FU_CY * cs); x.fill(P);
    ctx.drawImage(s, 0, 0);
  };
  for (const k in FU_PAL) {
    const pal = FU_PAL[k], c = fuMk(W, H), x = c.getContext('2d');
    x.setTransform(cs, 0, 0, cs, FU_CX * cs, FU_CY * cs);
    const g = x.createLinearGradient(0, -63, 0, 62); pal.g.forEach(s => g.addColorStop(s[0], s[1]));
    x.globalAlpha = pal.a; x.fillStyle = g; x.fill(P); x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0);
    inner(x, pal.sh, pal.shb, pal.sho); inner(x, pal.tl, 12, pal.tla); inner(x, k === 'glass' ? 'rgba(80,100,160,.5)' : 'rgba(0,0,0,.28)', 2.5, 0);
    out[k] = c;
  }
  /* 高光：左上柔光、主峰的白色彎月、右峰的小橢圓、底部一條淡淡的反光 */
  const h = fuMk(W, H), x = h.getContext('2d'); x.setTransform(cs, 0, 0, cs, FU_CX * cs, FU_CY * cs); x.save(); x.clip(P);
  x.save(); x.translate(-38, -36); x.scale(1.7, .85); let g = x.createRadialGradient(0, 0, 0, 0, 0, 26); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fill(); x.restore();
  x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(-37, -43, 11.5, 4.4, -.62, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.88)'; x.beginPath(); x.ellipse(59, -6, 8.5, 4.6, .62, 0, 7); x.fill();
  x.save(); x.translate(0, 53); x.scale(1, .1); g = x.createRadialGradient(0, 0, 0, 0, 0, 70); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 70, 0, 7); x.fill(); x.restore();
  x.restore(); out.hi = h;
  /* 外框（成功時往外擴散的雲形線） */
  const r = fuMk(W, H), y = r.getContext('2d'); y.setTransform(cs, 0, 0, cs, FU_CX * cs, FU_CY * cs);
  y.strokeStyle = '#4ade80'; y.lineWidth = 2.6; y.stroke(P); y.globalCompositeOperation = 'destination-out'; y.fill(P); out.ring = r;
  out.P = P; return out;
}
/* 畫一幀雲。st：{x,y,k, lvl(0..1+), bub(上傳中), full, cyan, green, arrow, check, ring, t} */
function fuDrawCloud(R, ctx, st){
  const C = R.cache, {x, y, k} = st, cs = C.cs, img = (c, a, kk = k) => { if (a <= .003) return; ctx.globalAlpha = a; ctx.drawImage(c, x - FU_CX * kk, y - FU_CY * kk, 260 * kk, 190 * kk); };
  /* 地面影子 */
  ctx.save(); ctx.translate(x, y + 84 * k); ctx.scale(1, .13); let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 78 * k); g.addColorStop(0, 'rgba(58,78,150,.3)'); g.addColorStop(1, 'rgba(58,78,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 78 * k, 0, 7); ctx.fill(); ctx.restore();
  const solid = Math.max(st.full, st.cyan, st.green);
  img(C.glass, 1 - solid * .999);
  /* 液體 */
  const lv = st.lvl;
  if (lv > .002 && st.full < .999) {
    ctx.save(); ctx.globalAlpha = 1; ctx.translate(x, y); ctx.scale(k, k); ctx.clip(C.P);
    const base = 62 - lv * 128, t = st.t, amp = 2.6 + st.slosh * 5;
    const wy = xx => base + Math.sin(xx * .055 + t * 3.1) * amp + Math.sin(xx * .021 - t * 1.7) * amp * .8 + Math.sin(xx * .11 + t * 5.3) * .7;
    ctx.beginPath(); ctx.moveTo(-100, 70); for (let xx = -100; xx <= 100; xx += 5) ctx.lineTo(xx, wy(xx)); ctx.lineTo(100, 70); ctx.closePath();
    g = ctx.createLinearGradient(0, base - 6, 0, 64); g.addColorStop(0, '#5f97fb'); g.addColorStop(.3, '#3570ef'); g.addColorStop(1, '#1b45c7'); ctx.fillStyle = g; ctx.fill();
    /* 液面亮帶 */
    ctx.beginPath(); for (let xx = -100; xx <= 100; xx += 5) xx === -100 ? ctx.moveTo(xx, wy(xx)) : ctx.lineTo(xx, wy(xx));
    ctx.strokeStyle = 'rgba(150,190,255,.95)'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.translate(0, 1.6); ctx.strokeStyle = 'rgba(225,236,255,.55)'; ctx.lineWidth = 1; ctx.stroke(); ctx.translate(0, -1.6);
    g = ctx.createLinearGradient(0, base, 0, base + 14); g.addColorStop(0, 'rgba(160,200,255,.35)'); g.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(-100, base, 200, 14);
    /* 往上冒的水痕 */
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 2.2;
    for (const b of R.bub) { const yy = b.y; if (yy > wy(b.x) + 4 && yy < 60) { ctx.globalAlpha = b.a; ctx.beginPath(); ctx.moveTo(b.x, yy); ctx.lineTo(b.x + b.dx, yy + b.l); ctx.stroke(); } }
    ctx.restore();
    R.wy = wy;
  } else R.wy = null;
  img(C.blue, st.full * (1 - Math.max(st.cyan, st.green) * .999)); img(C.cyan, st.cyan * (1 - st.green)); img(C.green, st.green);
  /* 箭頭：在液體上面時是藍色，泡在液體裡的部分是白色 */
  const arrow = col => { ctx.beginPath(); ctx.moveTo(0, 33); ctx.lineTo(0, -16); ctx.moveTo(-19, 1); ctx.lineTo(0, -19); ctx.lineTo(19, 1); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
  if (st.arrow > .01) {
    ctx.save(); ctx.globalAlpha = st.arrow; ctx.translate(x, y); ctx.scale(k, k);
    if (st.full < .99) { ctx.shadowColor = 'rgba(37,99,235,.25)'; ctx.shadowBlur = 6 * cs; arrow('#2563eb'); ctx.shadowColor = 'transparent'; }
    if (st.full > .01 || R.wy) {
      ctx.save();
      if (st.full < .99 && R.wy) { ctx.beginPath(); ctx.moveTo(-30, 70); for (let xx = -30; xx <= 30; xx += 3) ctx.lineTo(xx, R.wy(xx)); ctx.lineTo(30, 70); ctx.closePath(); ctx.clip(); }
      ctx.shadowColor = 'rgba(10,30,120,.35)'; ctx.shadowBlur = 5 * cs; ctx.shadowOffsetY = 1.5 * cs; arrow('#fff'); ctx.restore();
    }
    ctx.restore();
  }
  if (st.check > .01) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(-22, 3); ctx.lineTo(-5, 19); ctx.lineTo(25, -13); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([80, 80]); ctx.lineDashOffset = 80 * (1 - st.check); ctx.shadowColor = 'rgba(6,80,30,.35)'; ctx.shadowBlur = 6 * cs; ctx.shadowOffsetY = 2 * cs; ctx.stroke(); ctx.restore();
  }
  img(C.hi, solid > .5 ? 1 : .92);
  if (st.ring > 0 && st.ring < 1) img(C.ring, (1 - Math.pow(st.ring, 1.6)) * .95, k * (1.04 + .36 * fuIoc(st.ring)));
  ctx.globalAlpha = 1;
  for (const p of R.parts) { if (p.a <= 0) continue; ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/* ───────── 時間軸 ───────── */
function fuSched(run){
  const n = run.files.length, D = [.62, .6, .42], F = [];
  let t = .45;
  for (let i = 0; i < n; i++) {
    const w = {};
    if (i === run.fail) { w.s = t; w.failAt = t + .42; t = w.failAt + .3; }
    else { w.s = t; w.e = t + D[i % 3]; t = w.e + .12; }
    F.push(w);
  }
  const S = {F, n};
  if (run.fail >= 0) {
    const w = F[run.fail]; S.retryReady = t - .05;
    let rt = run.retryT != null ? run.retryT : (run.auto ? t + .05 : Infinity);
    rt = Math.max(rt, S.retryReady);
    w.rs = rt + .05; w.re = w.rs + .2 + .42; t = w.re + .05;
  }
  S.almost = t; S.S = t + .4;
  S.fly = run.files.map((f, i) => ({s: S.S + .42 + i * .2, e: S.S + .42 + i * .2 + .5}));
  S.notify = S.S + 1.2; S.end = S.S + (run.auto ? 3.6 : Infinity);
  return S;
}
/* 第 i 個檔案在 tau 時的狀態：st next/conn/up/done/fail，p 進度 */
function fuFile(S, i, tau){
  const w = S.F[i], prevEnd = i === 0 ? .1 : (S.F[i - 1].e != null ? S.F[i - 1].e : S.F[i - 1].failAt + .02);
  if (w.failAt != null) {
    if (tau < w.s) return {st: tau >= prevEnd ? 'conn' : 'next', p: 0};
    if (tau < w.failAt) return {st: 'up', p: .62 * fuSeg(tau, w.s, w.failAt)};
    if (!(tau >= w.rs)) return {st: 'fail', p: 0};
    if (tau < w.rs + .2) return {st: 'up', p: 0, retry: 1};
    if (tau < w.re) return {st: 'up', p: fuSeg(tau, w.rs + .2, w.re), retry: 1};
    return {st: 'done', p: 1};
  }
  if (tau < w.s) return {st: tau >= prevEnd ? 'conn' : 'next', p: 0};
  if (tau < w.e) return {st: 'up', p: fuSeg(tau, w.s, w.e)};
  return {st: 'done', p: 1};
}

/* ───────── 初始化與每幀 ───────── */
let fuIO = null;
function initFus(){
  if (!fuIO && 'IntersectionObserver' in window) fuIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.fux:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const coarse = matchMedia('(pointer: coarse)').matches, lite = coarse || thumb;
    const pg = x.querySelector('.fupg'), st = x.querySelector('.fust'), cv = x.querySelector('.fucv'), ctx = cv.getContext('2d');
    const q = s => pg.querySelector(s), dz = q('.fudz'), pn = q('.fupn'), lst = q('.lst'), cards = q('.fucards'), cur = q('.fucur'), row = q('.furc .row'), cnt = q('.furc .cnt');
    const R = {bub: [], parts: [], cache: null};
    let lay = 'd', L = FUL.d, s = 1, dpr = 1, run = null, idleUntil = 0, userHold = 0, ftick = 0;
    const narrow = () => x.clientWidth < 560;
    const setLay = l => { lay = l; L = FUL[l]; x.dataset.lay = l; x.querySelector('[data-fu="lay"]').textContent = l === 'd' ? '手機版' : '桌面版'; fit(); };
    function fit(){
      s = st.clientWidth / L.W; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (L.H * s).toFixed(1) + 'px';
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
      const [, , w, h] = L.dz; cv.width = Math.round(w * s * dpr); cv.height = Math.round(h * s * dpr);
      const cs = Math.max(.6, s * dpr * 1.45); if (!R.cache || Math.abs(R.cache.cs - cs) / cs > .2) R.cache = fuBuildCache(cs);
    }
    /* 最近檔案列 */
    const rcItem = (f, isNew) => { const e = document.createElement('div'); e.className = 'rcd' + (isNew ? ' nw' : ''); e.innerHTML = `<span class="th">${fuIcon(f, isNew ? .66 : .7)}${isNew ? '<b class="new">New</b>' : ''}</span><b class="nm">${fuEsc(f.name)}</b><small>${fuEsc(f.meta)}</small>`; row.appendChild(e); return e; };
    const base = FU_RECENT.map(f => rcItem(f));
    let newEls = [];
    /* 檔案卡 */
    let cardEls = [];
    function buildRun(files, auto, fail){
      cards.innerHTML = ''; lst.innerHTML = ''; newEls.forEach(e => e.remove());
      run = {files, auto, fail: fail != null ? fail : (files.length >= 2 ? 1 : -1), retryT: null, t0: performance.now() / 1000 + (auto ? .85 : 0)};
      cardEls = files.map((f, i) => { const e = document.createElement('div'); e.className = 'fucard'; e.innerHTML = fuIcon(f, 1.18) + (i === 0 ? '<b class="cnt3">' + files.length + '</b>' : '') + (i === run.fail ? '<b class="err">!</b>' : ''); cards.appendChild(e); return e; });
      files.forEach((f, i) => { const r = document.createElement('div'); r.className = 'rw'; r.innerHTML = `<i class="fill"></i>${fuIcon(f, .47)}<span class="tx"><b>${fuEsc(f.name)}</b><small></small></span><span class="rt"><i class="x">${FU_I.x}</i><em class="pc"></em><i class="ok">${FU_I.ck}</i><button type="button" class="rb" data-fu="retry">${FU_I.retry}Retry</button></span>`; r.style.top = (87 + i * 67) + 'px'; lst.appendChild(r); });
      newEls = files.map(f => rcItem({...f, meta: fuSize(f.size) + ' · Just now'}, true));
      newEls.forEach(e => { e.style.opacity = 0; });
      run.S = fuSched(run);
    }
    const startAuto = () => buildRun(FU_DEMO.map(f => ({...f})), true);
    /* 使用者自己的檔案 */
    function userFiles(list){
      const fs = [...list].slice(0, 3).map(f => {
        const ext = (f.name.split('.').pop() || 'file').slice(0, 4).toUpperCase(), img = /^image\//.test(f.type) ? URL.createObjectURL(f) : null;
        const kind = img ? 'photo' : /^video\//.test(f.type) ? 'video' : 'doc';
        return {name: f.name, size: f.size || 1, kind, img, label: ext, tone: ext === 'PDF' ? 'red' : 'grey'};
      });
      if (!fs.length) return;
      buildRun(fs, false); userHold = 1; dz.classList.remove('over');
    }
    const inp = x.querySelector('.fuin'); inp.addEventListener('change', () => { userFiles(inp.files); inp.value = ''; });
    if (!thumb) {
      x.addEventListener('click', e => {
        const b = e.target.closest('[data-fu]'); if (!b) { if (e.target.closest('.fudz') && (!run || run.idle)) inp.click(); return; }
        const k = b.dataset.fu;
        if (k === 'browse') inp.click();
        else if (k === 'replay') { userHold = 0; startAuto(); }
        else if (k === 'lay') setLay(lay === 'd' ? 'm' : 'd');
        else if (k === 'tg') b.classList.toggle('on');
        else if (k === 'retry' && run && run.retryT == null) { run.retryT = performance.now() / 1000 - run.t0; run.S = fuSched(run); }
        else if (k === 'done' && run && run.S && performance.now() / 1000 - run.t0 > run.S.S) { run.resetAt = performance.now() / 1000 - run.t0; }
      });
      dz.addEventListener('dragenter', e => { e.preventDefault(); dz.classList.add('over'); });
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
      dz.addEventListener('dragleave', e => { if (!dz.contains(e.relatedTarget)) dz.classList.remove('over'); });
      dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); if (e.dataTransfer && e.dataTransfer.files.length) userFiles(e.dataTransfer.files); });
    }
    setLay(!thumb && narrow() ? 'm' : 'd');
    if ('ResizeObserver' in window) new ResizeObserver(() => fit()).observe(st);
    if (fuIO) fuIO.observe(x);
    startAuto();
    /* 文字切換時淡入 */
    const setT = (el, v) => { if (el._t !== v) { el._t = v; el.innerHTML = v; el.classList.remove('fuf'); void el.offsetWidth; el.classList.add('fuf'); } };
    const setC = (el, c, on) => { if (!!el._c?.[c] !== on) { (el._c ||= {})[c] = on; el.classList.toggle(c, on); } };
    const ti = q('.fupn .ti'), su = q('.fupn .su'), ntb = q('.fupn .nt b'), nts = q('.fupn .nt small'), btn = q('.fupn .btn');
    const bfl = q('.b-pr .fl'), bwt = q('.b-pr .wt'), bA = pg.querySelectorAll('.b-pr .a'), bP = pg.querySelectorAll('.b-pr .p');
    let last = performance.now();
    const pose = (e, px, py, rot, sc, op, clip, z) => {
      e.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      e.style.opacity = op.toFixed(3); e.style.clipPath = clip > 0 ? `inset(${clip.toFixed(1)}px -20px -20px -20px)` : ''; e.style.zIndex = z;
    };
    function frame(now){
      if (!x.isConnected) { if (fuIO) fuIO.unobserve(x); return; }
      requestAnimationFrame(frame);
      if (!x._vis || document.hidden) { last = now; return; }
      if (lite && now - last < 32) return;
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; ftick += dt;
      const T = now / 1000;
      if (!run) { if (T > idleUntil) startAuto(); }
      if (x._seek != null) { if (!run) startAuto(); run.t0 = T - x._seek; run.burst = x._seek > run.S.S + .3 ? 1 : 0; x._seek = null; R.snap = 1; }  /* 測試用：跳到指定時間 */
      const [dzx, dzy, dzw, dzh] = L.dz, cx = dzw / 2, [pnx, pny, pnw] = L.pn, [rcx, rcy] = L.rc;
      let tau = run ? T - run.t0 : -9, S = run ? run.S : null;
      /* 重設（自動播放結束或按 Done） */
      const resetAt = run ? (run.resetAt != null ? run.resetAt : S.end) : Infinity, rp = run ? fuSeg(tau, resetAt, resetAt + .6) : 0;
      if (run && tau > resetAt + .6) { run = null; idleUntil = T + (userHold ? 1e9 : .7); if (userHold) userHold = 0, idleUntil = T + 6; tau = -9; S = null; }
      if (run) run.idle = tau < 0;
      const n = run ? run.files.length : 0;
      /* 拖曳游標點 G（自動播放才有） */
      const drop = {x: dzx + cx + 30, y: dzy + 222};
      const start = lay === 'd' ? {x: pnx + pnw * .62, y: pny + 330} : {x: dzx + dzw - 40, y: dzy + dzh + 170};
      const auto = run && run.auto;
      const g = fuSeg(tau, -.8, -.22), G = {x: fuL(start.x, drop.x, fuIoc(g)) + Math.sin(tau * 9) * (tau > -.22 && tau < 0 ? 1.5 : 0), y: fuL(start.y, drop.y, fuIoc(g)) - Math.sin(Math.PI * g) * 26};
      const over = auto ? (tau > -.42 && tau < 0) : dz.classList.contains('over');
      setC(dz, 'drag', over); setC(dz, 'busy', !!run && tau >= 0 && rp < .5);
      /* 檔案狀態 */
      const fst = run ? run.files.map((f, i) => fuFile(S, i, tau)) : [];
      let sum = 0, done = 0, uploading = false;
      fst.forEach(f => { sum += f.st === 'done' ? 1 : f.st === 'up' ? f.p : 0; if (f.st === 'done') done++; if (f.st === 'up') uploading = true; });
      const succ = run ? fuSeg(tau, S.S, S.S + .5) : 0, succA = run && tau >= S.S;
      /* 雲的狀態 */
      let lvT = run && tau >= 0 ? sum / n : 0; if (run && tau >= S.almost) lvT = 1.08;
      lvT *= 1 - rp;
      if (R.lv == null) R.lv = 0;
      if (R.snap) { R.lv = lvT; R.snap = 0; }
      const dl = lvT - R.lv; R.lv += dl * Math.min(1, dt * 6); R.slosh = Math.min(1, (R.slosh || 0) * Math.pow(.25, dt) + Math.abs(dl) * dt * 22);
      const full = fuSs(fuSeg(R.lv, .98, 1.05)) * (1 - rp);
      const cyan = run ? fuSs(fuSeg(tau, S.S, S.S + .14)) * (1 - rp) : 0, green = run ? fuSs(fuSeg(tau, S.S + .2, S.S + .42)) * (1 - rp) : 0;
      const kz = 1 + .32 * fuBack(succ, 2.6) * (1 - rp), dyc = (187 - 117) * fuIoc(succ) * (1 - rp);
      const cst = {x: cx, y: 117 + dyc, k: kz, lvl: R.lv, slosh: R.slosh, full: Math.max(full, cyan), cyan, green, t: ftick,
        arrow: run ? 1 - fuSeg(tau, S.S, S.S + .1) * (1 - rp) : 1, check: run ? fuSs(fuSeg(tau, S.S + .26, S.S + .52)) * (1 - rp) : 0, ring: run ? fuSeg(tau, S.S + .04, S.S + .7) : 0};
      if (succA && !run.burst) { run.burst = 1; for (let i = 0; i < 22; i++) { const a = Math.random() * 6.283, r0 = 1; R.parts.push({x: cx + Math.cos(a) * 95 * r0 * 1.2, y: cst.y + Math.sin(a) * 62 * 1.2, vx: Math.cos(a) * (28 + Math.random() * 34), vy: Math.sin(a) * (20 + Math.random() * 26) - 6, r: 1.8 + Math.random() * 2, a: 1, c: ['#34d399', '#4ade80', '#22c55e', '#60a5fa', '#93c5fd'][i % 5]}); } }
      R.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(.2, dt); p.vy *= Math.pow(.2, dt); p.a -= dt * 1.3; });
      R.parts = R.parts.filter(p => p.a > 0);
      if (uploading && Math.random() < dt * 22) R.bub.push({x: -70 + Math.random() * 150, y: 60, l: 6 + Math.random() * 8, dx: (Math.random() - .5) * 2, v: 40 + Math.random() * 40, a: .4 + Math.random() * .5});
      R.bub.forEach(b => { b.y -= b.v * dt; }); R.bub = R.bub.filter(b => b.y > -70);
      ctx.setTransform(s * dpr, 0, 0, s * dpr, 0, 0); ctx.clearRect(0, 0, dzw, dzh);
      fuDrawCloud(R, ctx, cst);
      /* 檔案卡位置（頁面座標） */
      const ox = dzx, oy = dzy, cloudBot = oy + 117 + 62, U = {x: ox + cx, y: oy + 213};
      const REST = [[-10, 262, -4], [28, 258, 8], [-40, 266, -9]], DRAG = [[18, 32, 6], [38, 24, 15], [2, 40, -5]], EJ = {x: ox + cx - 138, y: oy + 272};
      if (run) cardEls.forEach((e, i) => {
        const f = run.files[i], fs = fst[i], w = S.F[i], rest = REST[i % 3], R0 = {x: ox + cx + rest[0], y: oy + rest[1], r: rest[2]};
        let px = R0.x, py = R0.y, rot = R0.r, sc = 1, op = 1, clip = 0, z = 3 - i * 0 + (2 - i);
        const badge = e.querySelector('.cnt3'), err = e.querySelector('.err');
        if (badge) badge.style.opacity = tau < -.05 ? 1 : 0;
        if (tau < 0) {
          const d = DRAG[i % 3]; px = G.x + d[0]; py = G.y + d[1]; rot = d[2]; sc = 1.04; op = auto ? fuSeg(tau, -.8, -.65) : 0; z = 6 + (2 - i);
        } else {
          const ds = fuBack(fuSeg(tau, 0, .38), 1.4);
          if (auto && tau < .38) { const d = DRAG[i % 3]; px = fuL(drop.x + d[0] - 30, R0.x, ds); py = fuL(drop.y + d[1], R0.y, ds); rot = fuL(d[2], R0.r, ds); sc = fuL(1.04, 1, ds); }
          else if (!auto && tau < .38) { op = fuSeg(tau, 0, .15); sc = fuL(.85, 1, ds); }
          const apS = (w.failAt != null && fs.retry) ? w.rs : w.s - .18;
          const under = p => { px = U.x; py = U.y - p * 116; rot = 0; sc = 1; clip = Math.max(0, cloudBot - 6 - (py - 46)); };
          if (w.failAt != null && tau >= w.failAt && !(tau >= w.rs)) {
            const u = fuSeg(tau, w.failAt, w.failAt + .5), a = fuOc(u), P0 = {x: U.x, y: U.y - .62 * 116}, P1 = {x: U.x - 30, y: U.y + 70};
            px = (1 - a) * (1 - a) * P0.x + 2 * (1 - a) * a * P1.x + a * a * EJ.x; py = (1 - a) * (1 - a) * P0.y + 2 * (1 - a) * a * P1.y + a * a * EJ.y;
            rot = fuL(0, -14, fuBack(u, 2)); clip = Math.max(0, cloudBot - 6 - (py - 46));
          } else if (w.failAt != null && fs.retry) {
            const u = fuSeg(tau, w.rs, w.rs + .2), a = fuIoc(u);
            if (u < 1) { px = fuL(EJ.x, U.x, a); py = fuL(EJ.y, U.y, a) - Math.sin(Math.PI * a) * 30; rot = fuL(-14, 0, a); clip = Math.max(0, cloudBot - 6 - (py - 46)); }
            else under(fs.p);
          } else if (fs.st === 'up') under(fs.p);
          else if (tau >= apS && fs.st !== 'done') { const a = fuIoc(fuSeg(tau, apS, apS + .18)); px = fuL(R0.x, U.x, a); py = fuL(R0.y, U.y, a); rot = fuL(R0.r, 0, a); }
          if (fs.st === 'done') {
            const fl = S.fly[i];
            if (tau < fl.s) op = 0;
            else {
              /* 從雲頂飛進最近檔案列第一格 */
              const u = fuSeg(tau, fl.s, fl.e), a = fuIoc(u), P0 = {x: ox + cx, y: oy + cst.y - 40 * kz}, T0 = {x: rcx + 6 + 62, y: rcy + 41 + 6 + 44};
              const P1 = {x: P0.x - (lay === 'd' ? 120 : 60), y: P0.y - 70};
              px = (1 - a) * (1 - a) * P0.x + 2 * (1 - a) * a * P1.x + a * a * T0.x; py = (1 - a) * (1 - a) * P0.y + 2 * (1 - a) * a * P1.y + a * a * T0.y;
              sc = fuL(.55, 1, fuBack(fuSeg(u, 0, .35), 2)) * fuL(1, .56, fuSs(fuSeg(u, .35, 1))); rot = Math.sin(Math.PI * u) * -10; z = 8; op = u >= 1 ? 0 : 1;
            }
          }
          if (fs.st === 'fail' || (w.failAt != null && tau >= w.failAt && !(tau >= w.rs))) z = 4;
        }
        if (err) { const u = w.failAt != null && tau >= w.failAt + .38 && !(tau >= w.rs) ? fuBack(fuSeg(tau, w.failAt + .38, w.failAt + .62), 2.4) : 0; err.style.transform = `scale(${u.toFixed(3)})`; }
        pose(e, px, py, rot, sc, op * (1 - rp), clip, z);
      });
      /* 落地漣漪 */
      const rip = q('.furip'), ru = run ? fuSeg(tau, .2, .85) : 0; rip.style.opacity = (ru > 0 && ru < 1 ? (1 - ru) * .7 : 0).toFixed(3); rip.style.transform = `translate(-50%,-50%) scale(${(.5 + ru * .9).toFixed(3)},${(.5 + ru * .9).toFixed(3)})`;
      /* 游標 */
      let cu = null;
      if (auto && tau > -.8 && tau < .55) { cu = {x: G.x - 12, y: G.y - 14, o: fuSeg(tau, -.8, -.7) * (1 - fuSeg(tau, .35, .55)), p: 0}; if (tau > 0) { cu.x += tau * 140; cu.y += tau * 80; } }
      if (auto && run.fail >= 0 && isFinite(S.F[run.fail].rs)) {
        const rs = S.F[run.fail].rs, bx = pnx + pnw - 24 - 42, by = pny + 87 + run.fail * 67 + 29;
        if (tau > rs - .6 && tau < rs + .55) { const a = fuIoc(fuSeg(tau, rs - .6, rs - .12)); cu = {x: fuL(bx + 70, bx, a), y: fuL(by + 90, by + 6, a) + Math.max(0, tau - rs) * 40, o: fuSeg(tau, rs - .6, rs - .45) * (1 - fuSeg(tau, rs + .3, rs + .55)), p: tau > rs - .12 && tau < rs + .02 ? 1 : 0}; }
      }
      if (cu && cu.o > 0) { cur.style.opacity = cu.o.toFixed(3); cur.style.transform = `translate(${cu.x.toFixed(1)}px,${cu.y.toFixed(1)}px) scale(${cu.p ? .86 : 1})`; } else cur.style.opacity = 0;
      /* 面板 */
      const ph = !run || tau < 0 || rp > .5 ? 'emp' : tau < S.almost ? 'lst' : tau < S.S ? 'alm' : 'dn';
      setC(pn, 'list', ph !== 'emp');
      if (ph === 'emp') { setT(ti, 'Upload files'); setT(su, over ? `Release to add ${run && auto ? n : 'your'} files` : 'PNG, JPG, PDF or MP4 · up to 50 MB'); }
      else {
        const tot = fuSize(run.files.reduce((a, f) => a + f.size, 0)), nf = `${n} file${n > 1 ? 's' : ''} · ${tot}`;
        if (ph === 'lst') { setT(ti, 'Uploading files'); setT(su, nf); }
        else if (ph === 'alm') { setT(ti, 'Almost there'); setT(su, 'Checking your files...'); }
        else { setT(ti, 'All files uploaded'); setT(su, nf + ' · just now'); }
      }
      if (run) [...lst.children].forEach((r, i) => {
        const f = run.files[i], fs = fst[i], sm = r.querySelector('small'), w = S.F[i];
        const enter = fuOc(fuSeg(tau, .02 + i * .06, .32 + i * .06)); r.style.opacity = (enter * (1 - fuSeg(rp, 0, .5))).toFixed(3); r.style.transform = `translateY(${((1 - enter) * 10).toFixed(1)}px)`;
        let meta;
        if (fs.st === 'next') meta = `${fuSize(f.size)} · Up next`; else if (fs.st === 'conn') meta = `${fuSize(f.size)} · Connecting...`;
        else if (fs.st === 'up') meta = fuOf(f.size, fs.p); else if (fs.st === 'done') meta = `${fuSize(f.size)} · Uploaded`; else meta = 'Connection lost · tap Retry';
        if (sm._t !== meta) { sm._t = meta; sm.textContent = meta; }
        r.dataset.st = fs.st; r.querySelector('.fill').style.width = (fs.st === 'up' ? fs.p * 100 : 0).toFixed(1) + '%';
        const pc = r.querySelector('.pc'), pt = Math.round(fs.p * 100) + '%'; if (pc._t !== pt) { pc._t = pt; pc.textContent = pt; }
        setC(r, 'flash', run && tau > S.S + .1 && tau < S.S + .75);
      });
      /* 底部按鈕 */
      btn.dataset.st = ph === 'emp' ? 'br' : ph === 'lst' ? 'pr' : ph === 'alm' ? 'fn' : 'dn';
      if (ph === 'lst') {
        const pct = sum / n, k = Math.min(n, done + 1), a = `Uploading ${k} of ${n}`, p = Math.round(pct * 100) + '%';
        bfl.style.width = (pct * 100).toFixed(2) + '%'; bwt.style.clipPath = `inset(0 ${(100 - pct * 100).toFixed(2)}% 0 0)`;
        bA.forEach(e => { if (e._t !== a) { e._t = a; e.textContent = a; } }); bP.forEach(e => { if (e._t !== p) { e._t = p; e.textContent = p; } });
      }
      /* 通知 */
      const tg = q('.tg'), notified = run && tau >= S.notify && rp < .5 && tg.classList.contains('on');
      setC(q('.fupn .nt'), 'done', !!notified);
      setT(ntb, notified ? '4 teammates notified' : 'Notify 4 teammates'); setT(nts, notified ? 'Sent with your message · just now' : 'Maya, Arjun, Leo and Sana');
      /* 最近檔案列：每飛進一張，舊的往右推一格 */
      let arrived = 0;
      const shiftAt = j => run ? fuIoc(fuSeg(tau, S.fly[j].s, S.fly[j].s + .32)) : 0, back = 1 - fuIoc(fuSeg(rp, 0, .8));
      let sh = 0; if (run) for (let j = 0; j < n; j++) sh += shiftAt(j);
      base.forEach((e, k) => { e.style.transform = `translateX(${((k + sh * back) * FU_PITCH).toFixed(1)}px)`; });
      newEls.forEach((e, j) => {
        if (!run) return; const ar = S.fly[j].e; if (tau < ar - .02) { e.style.opacity = 0; return; }
        arrived++;
        let sl = 0; for (let jj = j + 1; jj < n; jj++) sl += shiftAt(jj);
        const u = fuBack(fuSeg(tau, ar - .02, ar + .3), 2);
        e.style.opacity = (fuSeg(tau, ar - .02, ar + .08) * back).toFixed(3); e.style.transform = `translateX(${(sl * FU_PITCH).toFixed(1)}px) scale(${fuL(.9, 1, u).toFixed(3)})`;
        setC(e, 'hl', tau < ar + .8); const nb = e.querySelector('.new'); nb.style.transform = `scale(${fuBack(fuSeg(tau, ar + .2, ar + .45), 2.4).toFixed(3)})`;
      });
      const c = 5 + (rp > .3 ? 0 : arrived), ct = c + ' files'; if (cnt._t !== ct) { cnt._t = ct; cnt.textContent = ct; }
      /* 使用者模式：遲遲不按 Retry 就自己重試 */
      if (run && !auto && run.fail >= 0 && run.retryT == null && tau > S.retryReady + 6) { run.retryT = tau; run.S = fuSched(run); }
    }
    requestAnimationFrame(frame);
  });
}
