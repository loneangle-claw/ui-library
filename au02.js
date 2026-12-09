/* AU-02 極光登入頁：可以真的輸入的登入卡片，天空跟著狀態回應。
   畫面是 400×620 的直式設計稿，整層用 --s 縮放。背景一張 canvas（2D）：夜空、星點、直立極光光幕（低解析度畫再放大＝自然模糊）、
   低多邊形山脈、湖面倒影（逐列水波位移）、飄雪、流星、光粒子。表單是一般 HTML，疊在上面。
   狀態：進場（光粒子聚成卡片）→ 輸入中（極光偏紫、打字冒光點）→ 錯誤（天空轉紅、卡片抖、欄位紅框＋訊息）
        → 成功（卡片散成光點、彩色極光湧滿天空、歡迎詞）→ 重新登入。示範帳密：aria@example.com / northern-lights。
   卡片牆上自動播放整段流程；示範頁可以自己輸入，或按「播放示範」。對外：a2HTML(name)、initA2s()。外觀在 style.css 的 .a2x。 */
const A2_W = 400, A2_H = 620, A2_HZ = 336, A2_EM = 'aria@example.com', A2_PW = 'northern-lights';
const A2_MT = [[0, 292], [26, 280], [52, 248], [74, 268], [98, 236], [126, 272], [150, 226], [178, 258], [204, 206], [228, 250], [256, 230], [282, 262], [306, 222], [334, 260], [360, 240], [384, 276], [400, 266]];
const A2_RB = [[90, 255, 200], [200, 120, 255], [255, 230, 120], [255, 120, 200], [120, 200, 255], [140, 255, 140]];
const a2Mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const a2C = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const a2Wait = ms => new Promise(r => setTimeout(r, ms));
function a2HTML(name){
  return `<div class="a2x" role="group" aria-label="${name}示範">
    <div class="a2bar"><b>${name}</b><button type="button" data-a2="demo">▶ 播放示範</button><button type="button" data-a2="reset">↺ 重來</button></div>
    <div class="a2v"><div class="a2s"><div class="a2a">
      <canvas class="a2c"></canvas>
      <form class="a2card" novalidate autocomplete="off">
        <span class="a2logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 15c2-5 4-7 5.5-3.5S14 15 19 8"/></svg></span>
        <h4>歡迎回來</h4><p class="a2sub">登入北境，看天空怎麼回應你。</p>
        <label class="a2f"><span>Email</span><input type="email" name="em" value="${A2_EM}" spellcheck="false" autocapitalize="off"></label>
        <label class="a2f"><span>密碼</span><span class="a2pw"><input type="password" name="pw" placeholder="輸入密碼" spellcheck="false" autocapitalize="off"><button type="button" class="a2eye" aria-label="顯示密碼" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></span></label>
        <p class="a2err" role="alert"></p>
        <div class="a2opt"><label class="a2ck"><input type="checkbox" checked><i aria-hidden="true"></i>保持登入</label><button type="button" class="a2lk" data-a2="forgot">忘記密碼？</button></div>
        <button type="submit" class="a2go">登入</button>
        <button type="button" class="a2demo" data-a2="fill">示範：<code>${A2_EM}</code> / <code>${A2_PW}</code></button>
      </form>
      <div class="a2w" aria-live="polite"><h4>歡迎來到這片天空，Aria</h4><p>已經登入。今晚的極光屬於你。</p><button type="button" class="a2go sm" data-a2="again">重新登入</button></div>
      <p class="a2hint">移動游標推彎極光・點天空放流星</p>
    </div></div></div>
  </div>`;
}
/* ───────── 畫面 ───────── */
function a2Draw(x, t, dt){
  const c = x._ctx, A = x._ac, ac = x._actx, M = x._M, P = x._ptr, still = x._still;
  const k = Math.min(1, dt * 3.2); for (const key in M.to) M[key] += (M.to[key] - M[key]) * (key === 'flash' ? Math.min(1, dt * 1.6) : k);
  const red = M.red, pur = M.pur + x._type * .35, fl = M.flood;
  /* 夜空 */
  const top = a2Mix(a2Mix([3, 6, 20], [28, 6, 8], red), [14, 10, 40], fl), hz = a2Mix(a2Mix(a2Mix([10, 30, 62], [40, 22, 80], pur * .5), [120, 40, 22], red), [70, 60, 120], fl);
  const g = c.createLinearGradient(0, 0, 0, A2_HZ); g.addColorStop(0, a2C(top, 1)); g.addColorStop(1, a2C(hz, 1)); c.fillStyle = g; c.fillRect(0, 0, A2_W, A2_HZ);
  for (const s of x._stars) { c.fillStyle = `rgba(255,255,255,${(s.a * (.6 + .4 * Math.sin(t * s.f + s.p))).toFixed(3)})`; c.fillRect(s.x, s.y, s.r, s.r); }
  /* 極光：畫在 1/4 解析度的 canvas 上再放大 */
  const aw = A.width, ah = A.height, sx = aw / A2_W; ac.clearRect(0, 0, aw, ah); ac.globalCompositeOperation = 'lighter';
  const N = 34, inten = (1.1 + M.flash * 1.4 + fl * .7) * (1 - red * .1);
  for (let i = 0; i < N; i++) {
    let bx = (i + .5) / N * A2_W + (still ? 0 : Math.sin(t * .35 + i * 1.7) * 6);
    let push = 0; if (P.on) { const d = bx - P.x; push = Math.exp(-((d / 70) ** 2)) * 34 * Math.sign(d || 1) * Math.min(1, (A2_HZ - P.y + 60) / 200); }
    const n = .5 + .5 * Math.sin(i * 2.31 + t * .3) * Math.cos(i * .77 - t * .22);
    const h = (110 + n * 150) * (1 + fl * .9 + M.flash * .4), b = .5 + .5 * Math.sin(t * .8 + i * 2.3) ** 2, w = A2_W / N * 1.9;
    const rb = A2_RB[(i + Math.floor(t * .6)) % A2_RB.length];
    const cb = a2Mix(a2Mix(a2Mix([60, 240, 190], [170, 110, 255], pur * .65), [255, 80, 50], red), rb, fl);
    const ct = a2Mix(a2Mix([150, 90, 255], [255, 150, 210], pur * .5), [255, 160, 60], red);
    const y0 = A2_HZ - 8, y1 = Math.max(-20, y0 - h), gg = ac.createLinearGradient(0, y0 * sx, 0, y1 * sx);
    const a = Math.min(1, b * .8 * inten);
    gg.addColorStop(0, a2C(cb, a)); gg.addColorStop(.35, a2C(a2Mix(cb, ct, .4), a * .55)); gg.addColorStop(1, a2C(ct, 0));
    ac.fillStyle = gg; ac.beginPath();
    ac.moveTo((bx - w / 2) * sx, y0 * sx); ac.lineTo((bx + w / 2) * sx, y0 * sx); ac.lineTo((bx + w / 2 + push) * sx, y1 * sx); ac.lineTo((bx - w / 2 + push) * sx, y1 * sx); ac.fill();
  }
  if (M.flash > .02) { ac.fillStyle = `rgba(255,255,255,${(M.flash * .55).toFixed(3)})`; ac.fillRect(0, 0, aw, ah); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.drawImage(A, 0, 0, A2_W, A2_HZ); c.restore();
  /* 流星 */
  x._shoot = x._shoot.filter(m => t - m.t < .9);
  for (const m of x._shoot) { const u = (t - m.t) / .9, px = m.x + m.dx * u, py = m.y + m.dy * u, lg = c.createLinearGradient(px, py, px - m.dx * .25, py - m.dy * .25);
    lg.addColorStop(0, `rgba(255,255,255,${(1 - u).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = lg; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px - m.dx * .25, py - m.dy * .25); c.stroke(); }
  /* 山 */
  const mg = c.createLinearGradient(0, 200, 0, A2_HZ); mg.addColorStop(0, a2C(a2Mix([150, 158, 172], [190, 130, 120], red), 1)); mg.addColorStop(1, '#262b36'); c.fillStyle = mg;
  c.beginPath(); c.moveTo(0, A2_HZ); A2_MT.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(A2_W, A2_HZ); c.closePath(); c.fill();
  for (let i = 1; i < A2_MT.length - 1; i++) { const p = A2_MT[i]; if (p[1] < A2_MT[i - 1][1] && p[1] < A2_MT[i + 1][1]) { c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(A2_MT[i - 1][0], A2_MT[i - 1][1]); c.lineTo(p[0] - 6, A2_HZ); c.fill(); c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(A2_MT[i + 1][0], A2_MT[i + 1][1]); c.lineTo(p[0] + 10, A2_HZ); c.fill(); } }
  /* 湖面倒影：逐列從上半部複製、加水波位移 */
  const cv = x._cv, px2 = cv.width / A2_W;
  for (let y = A2_HZ; y < A2_H; y += 2) { const sy = 2 * A2_HZ - y; if (sy < 0) break; const d = (y - A2_HZ) / (A2_H - A2_HZ), dx = (still ? 0 : Math.sin(y * .17 + t * 2.2)) * (.6 + d * 3);
    c.drawImage(cv, 0, sy * px2, cv.width, 2 * px2, dx, y, A2_W, 2); }
  const lg2 = c.createLinearGradient(0, A2_HZ, 0, A2_H); lg2.addColorStop(0, 'rgba(6,10,24,.35)'); lg2.addColorStop(1, 'rgba(4,6,14,.82)'); c.fillStyle = lg2; c.fillRect(0, A2_HZ, A2_W, A2_H - A2_HZ);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, A2_HZ, A2_W, 1);
  /* 雪與光粒子 */
  if (!still) for (const f of x._snow) { f.y += f.v * dt; f.x += Math.sin(t + f.p) * 6 * dt; if (f.y > A2_H) { f.y = -4; f.x = Math.random() * A2_W; } c.fillStyle = `rgba(255,255,255,${f.a})`; c.fillRect(f.x, f.y, f.r, f.r); }
  c.save(); c.globalCompositeOperation = 'lighter';
  x._parts = x._parts.filter(p => p.life > 0);
  for (const p of x._parts) {
    if (p.mode === 'gather') { const u = Math.min(1, Math.max(0, (t - p.t0) / p.dur)), e = 1 - (1 - u) ** 3; p.x = p.sx + (p.tx - p.sx) * e + Math.sin(u * 6 + p.ph) * 8 * (1 - u); p.y = p.sy + (p.ty - p.sy) * e; if (u >= 1) p.life -= dt * 1.6; }
    else { p.vy -= 40 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * .6; p.life -= dt * p.fade; }
    const a = Math.max(0, Math.min(1, p.life)); c.fillStyle = a2C(p.col, a * .9); c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); c.fillStyle = a2C(p.col, a * .18); c.fillRect(p.x - p.r * 1.5, p.y - p.r * 1.5, p.r * 3, p.r * 3);
  }
  c.restore();
  x._type = Math.max(0, x._type - dt * 1.2);
}
/* ───────── 狀態 ───────── */
function a2Rect(x, el){ const a = x.querySelector('.a2a'); let l = 0, tp = 0, n = el; while (n && n !== a) { l += n.offsetLeft; tp += n.offsetTop; n = n.offsetParent; } return {x: l, y: tp, w: el.offsetWidth, h: el.offsetHeight}; }
const a2Col = x => { const M = x._M; return M.red > .5 ? [255, 140, 90] : A2_RB[Math.random() * A2_RB.length | 0]; };
function a2Intro(x){
  const f = x.querySelector('.a2card'), r = a2Rect(x, f), t = x._t;
  x._card(false, true); x.querySelector('.a2w').classList.remove('on'); x._M.to.flood = 0; x._M.to.red = 0; x._M.flash = 1;
  if (x._still) { x._card(true); return; }
  for (let i = 0; i < 240; i++) { const edge = Math.random() < .55, side = Math.random() * 4 | 0;
    const tx = edge ? (side < 2 ? r.x + Math.random() * r.w : r.x + (side === 2 ? 0 : r.w)) : r.x + Math.random() * r.w, ty = edge ? (side < 2 ? r.y + (side ? r.h : 0) : r.y + Math.random() * r.h) : r.y + Math.random() * r.h;
    x._parts.push({mode: 'gather', sx: Math.random() * A2_W, sy: -20 + Math.random() * 140, tx, ty, t0: t + Math.random() * .5, dur: 1 + Math.random() * .5, ph: Math.random() * 6, life: 1, r: 1.4 + Math.random() * 1.4, col: A2_RB[i % A2_RB.length]}); }
  clearTimeout(x._ti); x._ti = setTimeout(() => x._card(true), 1250);
}
function a2Burst(x, el, n, up){
  if (x._still) return; const r = a2Rect(x, el);
  for (let i = 0; i < n; i++) x._parts.push({mode: 'free', x: r.x + Math.random() * r.w, y: r.y + Math.random() * r.h, vx: (Math.random() - .5) * (up ? 120 : 50), vy: up ? -60 - Math.random() * 220 : -20 - Math.random() * 40, life: 1, fade: up ? .55 + Math.random() * .4 : 1.6, r: 1.3 + Math.random() * 1.5, col: a2Col(x)});
}
function a2Submit(x){
  const f = x.querySelector('.a2card'), em = f.em.value.trim().toLowerCase(), pw = f.pw.value, err = f.querySelector('.a2err');
  if (x._busy) return; x._busy = true;
  const go = f.querySelector('.a2go'); go.classList.add('wait'); go.textContent = '驗證中…';
  setTimeout(() => {
    go.classList.remove('wait'); go.textContent = '登入'; x._busy = false;
    if (em === A2_EM && pw === A2_PW) {
      err.textContent = ''; f.classList.remove('bad'); a2Burst(x, f, 260, true); x._card(false); x._M.to.flood = 1; x._M.flash = .8;
      clearTimeout(x._ti); x._ti = setTimeout(() => x.querySelector('.a2w').classList.add('on'), 900);
    } else {
      err.textContent = !em || !pw ? '請輸入 Email 和密碼。' : '帳號或密碼錯誤，請用下方的示範帳密。';
      f.classList.remove('bad', 'shake'); void f.offsetWidth; f.classList.add('bad', 'shake');
      x._M.to.red = 1; clearTimeout(x._tr); x._tr = setTimeout(() => { x._M.to.red = 0; }, 1700);
      if (!x._auto) (pw ? f.pw : f.em).focus({preventScroll: true});
    }
  }, 420);
}
/* ───────── 自動播放 ───────── */
async function a2Play(x){
  const run = ++x._run, ok = () => run === x._run && x.isConnected, f = x.querySelector('.a2card');
  const type = async (inp, s) => { inp.value = ''; for (const ch of s) { if (!ok()) return; inp.value += ch; inp.dispatchEvent(new Event('input', {bubbles: true})); await a2Wait(70 + Math.random() * 50); } };
  x._auto = true;
  do {
    f.pw.value = ''; f.em.value = A2_EM; f.classList.remove('bad'); f.querySelector('.a2err').textContent = ''; a2Intro(x); await a2Wait(2000); if (!ok()) break;
    x._M.to.pur = .8; await type(f.pw, 'aurora'); await a2Wait(400); if (!ok()) break;
    a2Submit(x); await a2Wait(2300); if (!ok()) break;
    await type(f.pw, A2_PW); await a2Wait(400); if (!ok()) break;
    x._M.to.pur = 0; a2Submit(x); await a2Wait(4200); if (!ok()) break;
  } while (x._loop && ok());
  if (run === x._run) x._auto = false;
}
let a2IO = null;
function a2Fit(x){
  const v = x.querySelector('.a2v'), thumb = x.classList.contains('thumb');
  const s = thumb ? v.clientWidth / A2_W : Math.min(v.clientWidth / A2_W, 1.2); x.style.setProperty('--s', s.toFixed(4));
  const dpr = Math.min(window.devicePixelRatio || 1, thumb ? 1.5 : 2), px = s * dpr, cv = x._cv;
  cv.width = Math.round(A2_W * px); cv.height = Math.round(A2_H * px); x._ctx.setTransform(cv.width / A2_W, 0, 0, cv.height / A2_H, 0, 0);
  x._ac.width = Math.max(60, Math.round(A2_W * px / 4)); x._ac.height = Math.max(40, Math.round(A2_HZ * px / 4));
}
function initA2s(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!a2IO && 'IntersectionObserver' in window) a2IO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .1});
  document.querySelectorAll('.a2x:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb);
    x._still = still; x._run = 0; x._vis = true; x._t = 0; x._type = 0; x._loop = thumb;
    x._cv = x.querySelector('.a2c'); x._ctx = x._cv.getContext('2d'); x._ac = document.createElement('canvas'); x._actx = x._ac.getContext('2d');
    x._M = {red: 0, pur: 0, flood: 0, flash: 0, to: {red: 0, pur: 0, flood: 0, flash: 0}};
    x._ptr = {on: false, x: 0, y: 0}; x._parts = []; x._shoot = [];
    x._stars = Array.from({length: 90}, () => ({x: Math.random() * A2_W, y: Math.random() * (A2_HZ - 60), r: Math.random() < .2 ? 1.6 : 1, a: .3 + Math.random() * .6, f: 1 + Math.random() * 3, p: Math.random() * 6}));
    x._snow = Array.from({length: 50}, () => ({x: Math.random() * A2_W, y: Math.random() * A2_H, v: 8 + Math.random() * 16, r: Math.random() < .3 ? 2 : 1.2, a: (.25 + Math.random() * .45).toFixed(2), p: Math.random() * 6}));
    const f = x.querySelector('.a2card'), w = x.querySelector('.a2w');
    x._card = (on, instant) => { f.classList.toggle('in', on); f.classList.toggle('gone', !on && !instant); f.inert = !on; };
    if (thumb) { f.inert = true; w.inert = true; f.querySelectorAll('input,button').forEach(el => { el.tabIndex = -1; }); }
    a2Fit(x); if (a2IO) a2IO.observe(x);
    if ('ResizeObserver' in window) new ResizeObserver(() => a2Fit(x)).observe(x.querySelector('.a2v'));
    const stopAuto = () => { if (x._auto) { x._run++; x._auto = false; } };
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      const b = ev.target.closest('[data-a2]'), a = b && b.dataset.a2;
      if (a === 'demo') { x._loop = false; return a2Play(x); }
      if (a === 'reset' || a === 'again') { stopAuto(); f.pw.value = ''; f.em.value = A2_EM; f.classList.remove('bad'); f.querySelector('.a2err').textContent = ''; a2Intro(x); return; }
      if (a === 'fill') { stopAuto(); f.em.value = A2_EM; f.pw.value = A2_PW; f.classList.remove('bad'); f.querySelector('.a2err').textContent = ''; x._type = 1; a2Burst(x, f.pw, 18); return; }
      if (a === 'forgot') { const e = f.querySelector('.a2err'); e.textContent = '示範用：密碼是 northern-lights。'; f.classList.remove('bad'); return; }
      if (ev.target.closest('.a2eye')) { const btn = ev.target.closest('.a2eye'), on = f.pw.type === 'password'; f.pw.type = on ? 'text' : 'password'; btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? '隱藏密碼' : '顯示密碼'); return; }
      if (ev.target === x._cv || ev.target.classList.contains('a2a')) { const r = x._cv.getBoundingClientRect(), s = r.width / A2_W, py = (ev.clientY - r.top) / s; if (py < A2_HZ) { const px = (ev.clientX - r.left) / s; x._shoot.push({x: px, y: py, dx: -160 + Math.random() * 60, dy: 90 + Math.random() * 40, t: x._t}); } }
    });
    f.addEventListener('submit', ev => { ev.preventDefault(); if (thumb) return; if (ev.isTrusted) stopAuto(); a2Submit(x); });
    f.addEventListener('input', ev => {
      if (ev.isTrusted) stopAuto(); x._type = 1; if (f.classList.contains('bad') && ev.target.name === 'pw') { f.classList.remove('bad'); f.querySelector('.a2err').textContent = ''; }
      if (!x._still) { const r = a2Rect(x, ev.target), cx = r.x + 14 + Math.min(r.w - 50, ev.target.value.length * 8.4);
        for (let i = 0; i < 6; i++) x._parts.push({mode: 'free', x: cx, y: r.y + r.h / 2, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 70, life: 1, fade: 1.8, r: 1.2 + Math.random(), col: A2_RB[Math.random() * A2_RB.length | 0]}); }
    });
    f.addEventListener('focusin', () => { if (!x._auto) x._M.to.pur = .8; });
    f.addEventListener('focusout', () => { if (!x._auto) setTimeout(() => { if (!f.contains(document.activeElement)) x._M.to.pur = 0; }, 0); });
    const a = x.querySelector('.a2a');
    a.addEventListener('pointermove', ev => { const r = x._cv.getBoundingClientRect(), s = r.width / A2_W; x._ptr = {on: true, x: (ev.clientX - r.left) / s, y: (ev.clientY - r.top) / s}; });
    a.addEventListener('pointerleave', () => { x._ptr.on = false; });
    let last = performance.now(), nextStar = 4;
    const frame = now => {
      if (!x.isConnected) { if (a2IO) a2IO.unobserve(x); x._run++; return; }
      requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); if (!x._vis || document.hidden) { last = now; return; }
      if (thumb && now - last < 33) return; last = now; x._t += dt;
      if (!still && x._t > nextStar) { nextStar = x._t + 5 + Math.random() * 6; x._shoot.push({x: 120 + Math.random() * 260, y: 20 + Math.random() * 90, dx: -170, dy: 100, t: x._t}); }
      a2Draw(x, x._t, dt);
    };
    requestAnimationFrame(frame);
    if (thumb && !still) a2Play(x); else a2Intro(x);
  });
}
