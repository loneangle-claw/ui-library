/* LP-03 可以玩的首頁主視覺、BG-08 互動點陣場、SW-08 單色控制元件六件、BT-02 著火按鈕、BT-03 長按確認按鈕：同一套元件，五種擺法。
   畫面是固定尺寸的設計稿（整頁 1120×640、元件組 640×380、單顆按鈕 420×250），整層用 --s 縮放。
   背景是一張 canvas 的點陣場（fkField）：點／線／網三種畫法，跟著游標或被抓住的小卡鼓起來，長按確認會送出一圈脈衝。
   六張小卡是可以拖、可以甩的剛體（fkPhys）：重力關＝停在放手的地方輕輕浮動；重力開＝掉到底部互相堆疊。
   開關、滑桿、步進、分段、長按、著火按鈕都真的會動，而且控制整個畫面（主題、扭曲強度、密度、畫法、重力、脈衝）。
   卡片牆上只自動播放、點了進示範頁；示範頁太小時點一下先放大（fkFull）。對外：fkHTML(mode, name)、initFks()。外觀在 style.css 的 .fkx。 */
const FK_SIZE = {page: [1120, 640], field: [1120, 640], kit: [640, 380], fire: [420, 250], hold: [420, 250]};
const FK_PAT = [['dots', '點'], ['lines', '線'], ['mesh', '網']];
const fkWait = ms => new Promise(r => setTimeout(r, ms));
const fkGrip = '<i class="fkgrip" aria-hidden="true"></i>';
function fkCard(k, S){
  const hd = (t, extra) => `<header><span>${t}</span>${extra || ''}${fkGrip}</header>`;
  if (k === 'light' || k === 'grav') { const on = k === 'light' ? !S.dark : S.gravity; return `<div class="fkw" data-w="${k}">${hd('開關')}<div class="fkrow"><b>${k === 'light' ? '淺色' : '重力'}</b><button type="button" class="fksw${on ? ' on' : ''}" data-a="${k}" role="switch" aria-checked="${on}" aria-label="${k === 'light' ? '淺色主題' : '重力'}"><i></i></button></div></div>`; }
  if (k === 'range') return `<div class="fkw" data-w="range">${hd('範圍', `<em class="fkval">${S.range}</em>`)}<div class="fkrg" data-a="range" role="slider" aria-label="扭曲強度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${S.range}" tabindex="0"><i class="tr"></i><i class="fl" style="width:${S.range}%"></i><i class="kb" style="left:${S.range}%"></i></div></div>`;
  if (k === 'step') return `<div class="fkw" data-w="step">${hd('步進')}<div class="fkst"><button type="button" data-a="dec" aria-label="減一">−</button><span class="fknum"><b>${S.step}</b></span><button type="button" data-a="inc" aria-label="加一">+</button></div></div>`;
  if (k === 'seg') return `<div class="fkw" data-w="seg">${hd('分段')}<div class="fksg" style="--i:${FK_PAT.findIndex(p => p[0] === S.pat)}"><i></i>${FK_PAT.map(p => `<button type="button" data-a="pat" data-v="${p[0]}" class="${p[0] === S.pat ? 'on' : ''}">${p[1]}</button>`).join('')}</div></div>`;
  return `<div class="fkw" data-w="hold">${hd('長按確認')}<button type="button" class="fkhold" data-a="hold"><i></i><span>按住發出脈衝</span></button></div>`;
}
const fkSnd = m => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/>${m ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4.300 4.300 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'}</svg>`;
const fkCta = S => `<div class="fkcta"><span class="fkfirew"><canvas class="fkfire" width="150" height="74"></canvas><button type="button" class="fkgo" data-a="go">搶先體驗</button></span><button type="button" class="fklib" data-a="lib">看元件庫</button><button type="button" class="fksnd" data-a="snd" aria-label="音效開關">${fkSnd(S.muted)}</button></div>`;
function fkBody(mode, S){
  const cards = ks => ks.map(k => fkCard(k, S)).join('');
  if (mode === 'page') return `<nav class="fknav"><span>元件</span><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v9a4 4 0 0 0 8 0V5M17 5v14"/></svg>手感元件</b><button type="button" data-a="go">搶先體驗</button></nav>
    <div class="fkhero"><h3><span>介面</span><span>可以<b>摸得到<u>。</u></b></span></h3><p>用著色器、彈簧和物理做出來的元件。<br>複製程式碼，把手感一起帶走。</p>${fkCta(S)}
      <div class="fkwl"><span>${[0, 1, 2, 3, 4].map(i => `<i style="--g:${30 + i * 12}%"></i>`).join('')}</span><b class="fkcnt">41</b> 人在候補名單</div><code class="fktype"></code></div>${cards(['light', 'range', 'step', 'seg', 'hold', 'grav'])}`;
  if (mode === 'field') return `<span class="fkcap">互動點陣場 · 移動游標，或抓住小卡拖動</span>${cards(['seg', 'range', 'step', 'hold'])}`;
  if (mode === 'kit') return `<span class="fkcap">單色控制元件 · 六件，都可以拖</span>${cards(['light', 'range', 'seg', 'grav', 'step', 'hold'])}`;
  if (mode === 'fire') return `<span class="fkcap">滑過或按住左邊那顆</span><div class="fkhero solo">${fkCta(S)}</div>`;
  return `<span class="fkcap">按住不放，放滿才送出</span>${cards(['hold'])}`;
}
const FK_HOME = {
  page: {light: [150, 86], range: [28, 318], step: [216, 520], seg: [836, 70], hold: [906, 292], grav: [790, 508]},
  field: {seg: [70, 60], range: [880, 80], step: [110, 500], hold: [850, 470]},
  kit: {light: [34, 76], range: [236, 78], seg: [432, 72], grav: [34, 226], step: [236, 220], hold: [432, 220]},
  hold: {hold: [112, 78]}
};
function fkHTML(mode, name){
  return `<div class="fkx" data-mode="${mode}" role="group" aria-label="${name}示範">
    <div class="fkbar"><b>${name}</b><span class="fkmode"></span><button type="button" data-bar="demo">▶ 播放示範</button><button type="button" data-bar="reset">↺ 重設</button><button type="button" data-bar="full" class="pri">⤢ 放大操作</button></div>
    <div class="fkv"><div class="fks"><div class="fka"><canvas class="fkbg"></canvas><div class="fkin"></div><span class="fkcur"></span></div></div></div>
  </div>`;
}

/* ───────── 背景點陣場 ───────── */
function fkField(x, t){
  const S = x._S, cv = x._bg, c = cv.getContext('2d'), W = x._W, H = x._H, F = x._F;
  c.clearRect(0, 0, W, H); const col = S.dark ? '255,255,255' : '18,18,24', gap = 27 - S.step * 2.4, A = 30 * S.range / 60, R = x._W > 700 ? 150 : 96, amb = x._still ? 0 : 1;
  x._pulse = x._pulse.filter(p => t - p.t < 1.7);
  let dx = 0, dy = 0, g = 0;
  const at = (px, py) => {
    dx = Math.sin(px * .011 + t * .6) * Math.cos(py * .013 - t * .4) * 1.8 * amb; dy = Math.cos(px * .009 - t * .5) * Math.sin(py * .012 + t * .45) * 1.8 * amb; g = 0;
    if (F.s > .01) { const rx = px - F.x, ry = py - F.y, r = Math.hypot(rx, ry) + .001, k = r / R, m = F.s * A * (k * Math.exp(-k * k) * 2.33 + .2 * Math.sin(r * .085 - t * 3.2) * Math.exp(-r / (R * 1.5))); dx += rx / r * m; dy += ry / r * m; g += F.s * Math.exp(-k * k * .45); }
    for (const p of x._pulse) { const rx = px - p.x, ry = py - p.y, r = Math.hypot(rx, ry) + .001, age = t - p.t, e = Math.exp(-Math.pow((r - age * 430) / 44, 2)) * (1 - age / 1.7); dx += rx / r * e * 18; dy += ry / r * e * 18; g += e; }
  };
  if (S.pat === 'dots') {
    for (let py = gap / 2; py < H; py += gap) for (let px = gap / 2; px < W; px += gap) { at(px, py); const m = Math.hypot(dx, dy), a = Math.min(.95, .2 + g * .62), s = 1.3 + Math.min(1.6, m * .06);
      c.fillStyle = `rgba(${col},${a.toFixed(3)})`; if (m > 5) { c.beginPath(); c.ellipse(px + dx, py + dy, s * .5 + m * .05, s * .5, Math.atan2(dy, dx) + Math.PI / 2, 0, 6.3); c.fill(); } else c.fillRect(px + dx - s / 2, py + dy - s / 2, s, s); }
    return;
  }
  const row = S.pat === 'lines' ? gap * .62 : gap, seg = 14; c.lineWidth = 1;
  for (let py = row / 2; py < H; py += row) { c.beginPath(); let gs = 0, n = 0; for (let px = -seg; px <= W + seg; px += seg) { at(px, py); gs += g; n++; if (px === -seg) c.moveTo(px + dx, py + dy); else c.lineTo(px + dx, py + dy); } c.strokeStyle = `rgba(${col},${(.17 + Math.min(.4, gs / n * .9)).toFixed(3)})`; c.stroke(); }
  if (S.pat === 'mesh') for (let px = gap / 2; px < W; px += gap) { c.beginPath(); let gs = 0, n = 0; for (let py = -seg; py <= H + seg; py += seg) { at(px, py); gs += g; n++; if (py === -seg) c.moveTo(px + dx, py + dy); else c.lineTo(px + dx, py + dy); } c.strokeStyle = `rgba(${col},${(.17 + Math.min(.4, gs / n * .9)).toFixed(3)})`; c.stroke(); }
}

/* ───────── 小卡的物理 ───────── */
function fkPhys(x, dt, t){
  const S = x._S, W = x._W, H = x._H, B = x._bodies;
  for (const b of B) {
    if (b.drag) { b.vx += ((b.tx - b.x) * 460 - b.vx * 36) * dt; b.vy += ((b.ty - b.y) * 460 - b.vy * 36) * dt; b.rt = Math.max(-.32, Math.min(.32, b.vx * .0011)); }
    else if (S.gravity) { b.vy += 2300 * dt; b.vx *= 1 - Math.min(1, 1.4 * dt); b.rt = Math.max(-.2, Math.min(.2, b.vx * .0006)); }
    else { const bob = x._still ? 0 : Math.sin(t * 1.1 + b.ph) * 2.2; b.vx += ((b.hx - b.x) * 75 - b.vx * 12) * dt; b.vy += ((b.hy + bob - b.y) * 75 - b.vy * 12) * dt; b.rt = Math.max(-.2, Math.min(.2, b.vx * .0009)); }
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
  if (S.gravity || B.some(b => b.drag)) for (let it = 0; it < 4; it++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 4, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 4;
    if (ox <= 0 || oy <= 0 || (!S.gravity && !a.drag && !b.drag)) continue;
    const fa = a.drag ? 0 : b.drag ? 1 : .5, fb = 1 - fa;
    if (ox < oy) { const s = a.x + a.w / 2 < b.x + b.w / 2 ? -1 : 1; a.x += s * ox * fa; b.x -= s * ox * fb; const v = (a.vx + b.vx) / 2; if (!a.drag) a.vx = v; if (!b.drag) b.vx = v; }
    else { const s = a.y + a.h / 2 < b.y + b.h / 2 ? -1 : 1; a.y += s * oy * fa; b.y -= s * oy * fb; const v = (a.vy + b.vy) / 2; if (!a.drag) a.vy = v; if (!b.drag) b.vy = v; }
  }
  for (const b of B) {
    if (b.x < 6) { b.x = 6; b.vx = Math.abs(b.vx) * .3; } if (b.x > W - b.w - 6) { b.x = W - b.w - 6; b.vx = -Math.abs(b.vx) * .3; }
    if (b.y < 6) { b.y = 6; b.vy = Math.abs(b.vy) * .3; } if (b.y > H - b.h - 8) { b.y = H - b.h - 8; b.vy = -Math.abs(b.vy) * .22; if (Math.abs(b.vy) < 26) b.vy = 0; b.vx *= .86; }
    b.rot += (b.rt - b.rot) * Math.min(1, 12 * dt);
    b.el.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${b.rot.toFixed(4)}rad)`;
  }
}

/* ───────── 著火按鈕 ───────── */
function fkFire(x, dt){
  const cv = x._fire; if (!cv) return; const c = cv.getContext('2d'), W = cv.width, H = cv.height, P = x._fp;
  x._fl += ((x._fon ? 1 : 0) - x._fl) * Math.min(1, dt * (x._fon ? 7 : 4));
  if (x._fl < .02 && !P.length) { if (x._fdirty) { c.clearRect(0, 0, W, H); x._fdirty = false; } return; }
  const n = Math.round(x._fl * 5 + Math.random());
  for (let i = 0; i < n; i++) { const u = Math.random(), side = u < .1 ? -1 : u > .9 ? 1 : 0; P.push({x: side ? (side < 0 ? 24 : W - 24) + (Math.random() - .5) * 8 : 26 + Math.random() * (W - 52), y: side ? 40 + Math.random() * 14 : 36 + Math.random() * 5, vx: (Math.random() - .5) * 14 + side * 6, vy: -(34 + Math.random() * 62), r: 5 + Math.random() * 6, a: 1}); }
  c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.7; p.r *= 1 - dt * 1.1; p.vx += (Math.random() - .5) * 90 * dt; if (p.a <= 0) { P.splice(i, 1); continue; }
    const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, `rgba(255,255,255,${(p.a * .6).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  c.globalCompositeOperation = 'source-over';
  const im = c.getImageData(0, 0, W, H), d = im.data;   /* 把累積的亮度切成三階：紅、橘、黃，邊緣是硬的 */
  for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a < 50) { d[i + 3] = 0; continue; } if (a > 232) { d[i] = 255; d[i + 1] = 226; d[i + 2] = 92; } else if (a > 150) { d[i] = 255; d[i + 1] = 140; d[i + 2] = 26; } else { d[i] = 232; d[i + 1] = 44; d[i + 2] = 24; } d[i + 3] = 255; }
  c.putImageData(im, 0, 0); x._fdirty = true;
}

/* ───────── 狀態與動作 ───────── */
function fkBeep(x, f, len){
  if (x._S.muted) return; try { const A = x._ac || (x._ac = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.07, A.currentTime); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + (len || .06)); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + (len || .06) + .02); } catch (_) {}
}
function fkSync(x){
  const S = x._S, q = s => x.querySelector(s), app = q('.fka'); app.classList.toggle('dark', S.dark); app.classList.toggle('grav', S.gravity);
  const sw = (k, on) => { const b = q(`.fksw[data-a="${k}"]`); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-checked', on); } }; sw('light', !S.dark); sw('grav', S.gravity);
  const rg = q('.fkrg'); if (rg) { rg.querySelector('.fl').style.width = S.range + '%'; rg.querySelector('.kb').style.left = S.range + '%'; rg.setAttribute('aria-valuenow', S.range); q('.fkval').textContent = S.range; }
  const sg = q('.fksg'); if (sg) { sg.style.setProperty('--i', FK_PAT.findIndex(p => p[0] === S.pat)); sg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === S.pat)); }
  const sd = q('.fksnd'); if (sd) sd.innerHTML = fkSnd(S.muted);
}
function fkStep(x, d){ const S = x._S, v = Math.max(1, Math.min(9, S.step + d)); if (v === S.step) return fkBeep(x, 160, .05); S.step = v; const n = x.querySelector('.fknum'); n.innerHTML = `<b class="${d > 0 ? 'up' : 'dn'}">${v}</b>`; fkBeep(x, 420 + v * 40); }
function fkPulse(x, el){ const r = el.getBoundingClientRect(), a = x.querySelector('.fka').getBoundingClientRect(), s = a.width / x._W; x._pulse.push({x: (r.left + r.width / 2 - a.left) / s, y: (r.top + r.height / 2 - a.top) / s, t: x._t}); el.classList.add('done'); setTimeout(() => el.classList.remove('done'), 700); fkBeep(x, 220, .25); }
function fkAct(x, a, v){
  const S = x._S;
  if (a === 'light') { S.dark = !S.dark; fkBeep(x, S.dark ? 300 : 620); }
  else if (a === 'grav') { S.gravity = !S.gravity; fkBeep(x, S.gravity ? 200 : 520); if (!S.gravity) x._bodies.forEach(b => { b.hx = b.ox; b.hy = b.oy; }); }
  else if (a === 'pat') { S.pat = v; fkBeep(x, 500); }
  else if (a === 'dec') return fkStep(x, -1); else if (a === 'inc') return fkStep(x, 1);
  else if (a === 'snd') { S.muted = !S.muted; fkBeep(x, 700); }
  else if (a === 'go' || a === 'lib') { x._fon = true; clearTimeout(x._ft); x._ft = setTimeout(() => { if (!x._fhover) x._fon = false; }, 2200); fkBeep(x, 360); }
  fkSync(x);
}
function fkSetup(x){
  const mode = x.dataset.mode, S = x._S = {dark: mode === 'page' || mode === 'hold', gravity: false, pat: 'dots', range: 60, step: 5, muted: true}, inn = x.querySelector('.fkin');
  inn.innerHTML = fkBody(mode, S); x._pulse = []; x._fp = []; x._fl = 0; x._fon = false; x._fire = x.querySelector('.fkfire'); x._hold = 0; x._holding = null;
  const home = FK_HOME[mode] || {};
  x._bodies = [...x.querySelectorAll('.fkw')].map((el, i) => { const h = home[el.dataset.w] || [20, 20]; return {el, k: el.dataset.w, w: el.offsetWidth, h: el.offsetHeight, x: h[0], y: h[1], hx: h[0], hy: h[1], ox: h[0], oy: h[1], vx: 0, vy: 0, rot: 0, rt: 0, ph: i * 1.7, drag: false}; });
  x._F = {x: x._W / 2, y: x._H / 2, s: 0}; x._hot = null; fkSync(x);
  const ty = x.querySelector('.fktype'); if (ty) { ty.dataset.t = '這裡每樣東西都是活的，動手試試。'; ty.textContent = x._still ? ty.dataset.t : ''; x._ty0 = null; }
}
function fkPt(x, ev){ const a = x.querySelector('.fka').getBoundingClientRect(), s = a.width / x._W; return {x: (ev.clientX - a.left) / s, y: (ev.clientY - a.top) / s}; }
function fkDown(x, ev){
  const app = x.querySelector('.fka'), ctl = ev.target.closest('[data-a]'), card = ev.target.closest('.fkw'), p0 = fkPt(x, ev);
  if (ctl && ctl.dataset.a === 'range') { ev.preventDefault(); try { app.setPointerCapture(ev.pointerId); } catch (_) {}
    const set = e => { const r = ctl.getBoundingClientRect(); x._S.range = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100); fkSync(x); };
    const up = () => { app.removeEventListener('pointermove', set); app.removeEventListener('pointerup', up); app.removeEventListener('pointercancel', up); fkBeep(x, 300 + x._S.range * 4); };
    set(ev); app.addEventListener('pointermove', set); app.addEventListener('pointerup', up); app.addEventListener('pointercancel', up); return; }
  if (ctl && ctl.dataset.a === 'hold') { x._holding = ctl; const up = () => { x._holding = null; window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); return; }
  if (ctl || !card) return;
  const b = x._bodies.find(q => q.el === card); if (!b) return; ev.preventDefault(); try { app.setPointerCapture(ev.pointerId); } catch (_) {}
  const gx = p0.x - b.x, gy = p0.y - b.y; b.drag = true; b.tx = b.x; b.ty = b.y; card.classList.add('drag');
  const move = e => { const p = fkPt(x, e); b.tx = p.x - gx; b.ty = p.y - gy; };
  const up = () => { app.removeEventListener('pointermove', move); app.removeEventListener('pointerup', up); app.removeEventListener('pointercancel', up); b.drag = false; card.classList.remove('drag');
    b.hx = Math.max(6, Math.min(x._W - b.w - 6, b.x + b.vx * .14)); b.hy = Math.max(6, Math.min(x._H - b.h - 8, b.y + b.vy * .14)); fkBeep(x, 240, .04); };
  app.addEventListener('pointermove', move); app.addEventListener('pointerup', up); app.addEventListener('pointercancel', up);
}
function fkFrame(x, now){
  const t = now / 1000, dt = Math.min(.033, t - (x._t || t)) || .016; x._t = t;
  const hb = x._bodies.find(b => b.drag) || x._hov, F = x._F; let tx = F.x, ty = F.y, ts = 0;
  if (hb) { tx = hb.x + hb.w / 2; ty = hb.y + hb.h / 2; ts = 1; } else if (x._hot) { tx = x._hot.x; ty = x._hot.y; ts = x._hot.s; }
  F.x += (tx - F.x) * Math.min(1, dt * 9); F.y += (ty - F.y) * Math.min(1, dt * 9); F.s += (ts - F.s) * Math.min(1, dt * 5);
  if (x._holding) { x._hold = Math.min(1, x._hold + dt / .9); if (x._hold >= 1) { fkPulse(x, x._holding); x._hold = 0; x._holding = null; } } else x._hold = Math.max(0, x._hold - dt * 3.2);
  const hb2 = x.querySelector('.fkhold'); if (hb2) hb2.style.setProperty('--p', x._hold.toFixed(3));
  const ty2 = x.querySelector('.fktype'); if (ty2 && !x._still) { if (x._ty0 == null) x._ty0 = t + .6; const full = ty2.dataset.t, n = Math.max(0, Math.min(full.length, Math.floor((t - x._ty0) * 14))); if (ty2._n !== n) { ty2._n = n; ty2.textContent = full.slice(0, n); } }
  fkPhys(x, dt, t); fkField(x, t); fkFire(x, dt);
}

/* ───────── 自動示範（假游標） ───────── */
async function fkDemo(x, ok){
  const go = ms => fkWait(ms).then(() => { if (!ok()) throw 0; }), q = s => x.querySelector(s), mode = x.dataset.mode;
  const spot = el => { const a = q('.fka').getBoundingClientRect(), r = el.getBoundingClientRect(), s = a.width / x._W; return {x: (r.left + r.width / 2 - a.left) / s, y: (r.top + r.height / 2 - a.top) / s}; };
  const cur = (p, dn) => { const c = q('.fkcur'); c.style.transform = `translate(${p.x}px,${p.y}px)`; c.classList.toggle('dn', !!dn); x._hot = {x: p.x, y: p.y, s: .9}; };
  const to = async (sel, ms) => { const el = q(sel); if (!el) return null; const p = spot(el); cur(p); await go(ms || 750); return {el, p}; };
  const click = async (sel, fn) => { const h = await to(sel); if (!h) return; cur(h.p, 1); await go(160); fn(h.el); cur(h.p); await go(1050); };
  try {
    x.classList.add('auto'); fkSetup(x); cur({x: x._W * .55, y: x._H * .6}); await go(900);
    if (mode === 'page' || mode === 'fire') { const h = await to('.fkgo'); if (h) { x._fon = true; await go(2100); x._fon = false; } }
    if (mode === 'page' || mode === 'kit') await click('.fksw[data-a="light"]', () => fkAct(x, 'light'));
    if (mode !== 'fire' && mode !== 'hold') { await click('.fksg button:nth-of-type(2)', () => fkAct(x, 'pat', 'lines')); await click('.fksg button:nth-of-type(3)', () => fkAct(x, 'pat', 'mesh')); await click('.fksg button:nth-of-type(1)', () => fkAct(x, 'pat', 'dots'));
      await click('.fkst [data-a="inc"]', () => fkStep(x, 1)); await click('.fkst [data-a="inc"]', () => fkStep(x, 1));
      const h = await to('.fkrg .kb'); if (h) { cur(h.p, 1); for (const v of [70, 82, 95, 100]) { x._S.range = v; fkSync(x); cur(spot(q('.fkrg .kb')), 1); await go(160); } cur(spot(q('.fkrg .kb'))); await go(700); } }
    if (mode !== 'fire') { const h = await to('.fkhold'); if (h) { cur(h.p, 1); x._holding = h.el; await go(1150); x._holding = null; cur(h.p); await go(1500); } }
    if (mode === 'page' || mode === 'kit') { await click('.fksw[data-a="grav"]', () => fkAct(x, 'grav')); await go(1500); await click('.fksw[data-a="grav"]', () => fkAct(x, 'grav')); await go(900); }
    if (mode === 'fire') await click('.fksnd', () => fkAct(x, 'snd'));
    await go(900);
  } catch (_) {} finally { x.classList.remove('auto'); x._hot = null; x._holding = null; x._fon = !!x._fhover; }
}

/* ───────── 掛載 ───────── */
let fkIO = null;
function fkFit(x){
  const v = x.querySelector('.fkv'), full = x.classList.contains('full'); let s = v.clientWidth / x._W;
  if (full) { const fit = Math.min(v.clientWidth / x._W, v.clientHeight / x._H); s = fit < .6 ? Math.min(v.clientHeight / x._H, 1) : fit; }
  x._s = s; x.style.setProperty('--s', s.toFixed(4));
}
function fkFull(x, on){
  if (on) { x._home = document.createComment('fk'); x.parentNode.insertBefore(x._home, x); document.body.appendChild(x); x.classList.add('full'); document.documentElement.classList.add('hk-lock'); }
  else if (x._home) { x._home.parentNode.insertBefore(x, x._home); x._home.remove(); x._home = null; x.classList.remove('full'); document.documentElement.classList.remove('hk-lock'); }
  x.querySelector('[data-bar="full"]').textContent = on ? '✕ 關閉' : '⤢ 放大操作'; fkFit(x);
  if (on) { const v = x.querySelector('.fkv'); v.scrollLeft = Math.max(0, (v.scrollWidth - v.clientWidth) / 2); }   /* 手機直向放不下整張時，先停在中間的標題 */
}
function initFks(){
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!fkIO && 'IntersectionObserver' in window) fkIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .15});
  document.querySelectorAll('.fkx:not([data-on])').forEach((x, i) => {
    x.dataset.on = '1'; const mode = x.dataset.mode, sz = FK_SIZE[mode], thumb = !!x.closest('.card'); x._W = sz[0]; x._H = sz[1]; x._still = still; x._run = 0;
    x.style.setProperty('--w', sz[0] + 'px'); x.style.setProperty('--h', sz[1] + 'px'); x.classList.toggle('thumb', thumb);
    x._bg = x.querySelector('.fkbg'); x._bg.width = sz[0]; x._bg.height = sz[1]; fkSetup(x);
    if (fkIO) fkIO.observe(x); if ('ResizeObserver' in window) new ResizeObserver(() => fkFit(x)).observe(x.querySelector('.fkv')); fkFit(x);
    const small = () => !x.classList.contains('full') && x._s < .5, app = x.querySelector('.fka');
    const mtxt = () => { x.querySelector('.fkmode').textContent = x._user ? '你操作中' : '自動示範中'; };
    const touch = () => { if (!x._user) { x._user = true; x._run++; mtxt(); } };
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      const bar = ev.target.closest('[data-bar]');
      if (bar) { const k = bar.dataset.bar; if (k === 'full') { touch(); return fkFull(x, !x.classList.contains('full')); } if (k === 'reset') { touch(); return fkSetup(x); } x._user = false; x._run++; mtxt(); return; }
      if (small() && ev.target.closest('.fka')) { touch(); return fkFull(x, true); }
      const b = ev.target.closest('[data-a]'); if (!b || b.dataset.a === 'range' || b.dataset.a === 'hold') return; touch(); fkAct(x, b.dataset.a, b.dataset.v);
    });
    app.addEventListener('pointerdown', ev => { if (thumb || small()) return; touch(); fkDown(x, ev); });
    app.addEventListener('pointermove', ev => { if (thumb || small() || x.classList.contains('auto')) return; const p = fkPt(x, ev), c = ev.target.closest('.fkw'); x._hot = {x: p.x, y: p.y, s: .5}; x._hov = c ? x._bodies.find(b => b.el === c) : null; });
    app.addEventListener('pointerleave', () => { if (!x.classList.contains('auto')) { x._hot = null; x._hov = null; } });
    app.addEventListener('pointerover', ev => { if (ev.target.closest('.fkgo') && !thumb && !small()) { x._fhover = true; x._fon = true; } });
    app.addEventListener('pointerout', ev => { if (ev.target.closest('.fkgo')) { x._fhover = false; if (ev.pointerType === 'mouse') x._fon = false; } });
    x.addEventListener('keydown', ev => { const r = ev.target.closest && ev.target.closest('.fkrg'); if (r && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); touch(); x._S.range = Math.max(0, Math.min(100, x._S.range + (ev.key === 'ArrowRight' ? 5 : -5))); fkSync(x); } else if (ev.key === 'Escape' && x.classList.contains('full')) fkFull(x, false); });
    mtxt();
    const loop = now => { if (!x.isConnected && !x._home) { if (fkIO) fkIO.unobserve(x); return; } if (x._vis !== false && !document.hidden) fkFrame(x, now); else x._t = 0; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    if (still) { x._user = true; mtxt(); return; }
    const tick = async () => {
      if (!x.isConnected && !x._home) return;
      if (x._vis && !document.hidden && !x._user && !x.classList.contains('full')) { const run = ++x._run; await fkDemo(x, () => run === x._run && !x._user && x.isConnected); }
      setTimeout(tick, 700);
    };
    setTimeout(tick, 800 + i * 250);
  });
}
