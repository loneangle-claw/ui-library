/* UI-14 機械硬體元件組（Machined Hardware UI）
   米白車銑金屬面板 + 橘色／炭黑鍵帽的九個實體感元件，每個元件配一段「驅動它的程式碼」面板。
   畫布 390×760（手機直式）：頂部 9 段進度短線 + 大標題，中段是元件舞台，下段是深色程式碼視窗
   （紅黃綠三點、檔名前小圓點、右上「60 fps · svg」，12 行，作用中的行段亮橘色底帶，完成時轉綠）。
   最後一頁是 3×3 總覽格。所有動作都由彈簧（spring step(dt)）驅動，自動示範用觸控指示圈點擊／拖曳。 */

const HW = {W: 390, H: 760};
const HW_ORANGE = '#e8501a', HW_GREEN = '#20c967', HW_AMBER = '#e9b23c';
function hwCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
function hwLerp(a, b, t){ return a + (b - a) * t; }
function hwSeg(t, a, b){ return hwCl((t - a) / (b - a)); }
function hwSp(x, k, c){ return {x, v: 0, t: x, k: k || 260, c: c || 20}; }
function hwStep(s, dt){
  const a = s.k * (s.t - s.x) - s.c * s.v; s.v += a * dt; s.x += s.v * dt;
  if (Math.abs(s.v) < .003 && Math.abs(s.t - s.x) < .002){ s.x = s.t; s.v = 0; return false; }
  return true;
}
function hwMix(c1, c2, t){
  const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), a = p(c1), b = p(c2);
  return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * hwCl(t))).join(',') + ')';
}

/* ---------- 程式碼面板內容（照原作，去掉品牌字） ---------- */
const HW_C = [
  {k: 'rail', title: 'Rail-Slide Search', file: 'search.js', hl: [6, 9], code: [
    '// ⌘K pod telescoping on twin stainless steel rods',
    'const e = clamp(this.expSpr.step(dt), 0, 1.08);',
    'const wing = lerp(0, 136, e);',
    'const cradleW = lerp(0, 174, seg(e, 0.14, 1.0));',
    '',
    "cmdMod.setAttribute('transform', `translate(${-wing} 0)`);",
    "retMod.setAttribute('transform', `translate(${wing} 0)`);",
    "railTop.setAttribute('width', lerp(52, 240, e));",
    "oledBg.setAttribute('width', Math.max(0, cradleW - 10));",
    'txtEl.textContent = QUERY.slice(0, chars);',
    "metaEl.textContent = '3 results · 12ms';",
    "this.emit('search', { query: QUERY, results: 3 });"]},
  {k: 'flip', title: 'Flip-Guard Deploy', file: 'deploy.js', hl: [6, 9], code: [
    '// Clear polycarbonate safety guard + orange key',
    'const g = clamp(this.guardSpr.step(dt), 0, 1.12);',
    'const p = clamp(this.pressSpr.step(dt), 0, 1.12);',
    'const rad = g * (114 * Math.PI / 180);',
    '',
    'const sy = Math.cos(rad);',
    "guardLeaf.setAttribute('transform',",
    '  `translate(138 95.5) scale(1 ${sy.toFixed(3)})`);',
    "depCap.setAttribute('transform',",
    '  `translate(0 ${(p * 3.0).toFixed(2)})`);',
    "oledMain.textContent = 'Deployed';",
    "ledEl.setAttribute('fill', '#20C967');"]},
  {k: 'detent', title: 'Detent Value Control', file: 'stepper.js', hl: [7, 10], code: [
    '// 48-tooth knurled encoder + light-locked crown',
    'const v = this.valSpr.step(dt);',
    'const frac = clamp((v - MIN) / (MAX - MIN));',
    'const deg = -135 + frac * 270;',
    'const rad = (deg - 90) * (Math.PI / 180);',
    '',
    "knurlRotor.setAttribute('transform',",
    '  `translate(130 132) rotate(${deg.toFixed(2)})`);',
    "dimplePos.setAttribute('transform',",
    '  `translate(${cos(rad) * 20.5} ${sin(rad) * 20.5})`);',
    'oledVal.textContent = `${Math.round(v)}%`;',
    'foley.detentTick(Math.round(v / 5));']},
  {k: 'tabs', title: 'Interlocking Tab Bar', file: 'tabs.js', hl: [5, 8], code: [
    '// Interlocking radio keys: latch + recoil',
    'this.keySprs.forEach((spr, i) => {',
    '  spr.target = i === idx ? 1 : 0;',
    '  if (i === prev) spr.impulse(-6.2); // pop up',
    '  if (i === idx)  spr.impulse(3.8);  // latch',
    '});',
    '',
    'const dy = clamp(spr.step(dt)) * 3.0;',
    "caps[i].setAttribute('transform', `translate(0 ${dy})`);",
    "recessSh[i].setAttribute('opacity', p.toFixed(3));",
    "pips[i].setAttribute('opacity', p.toFixed(3));",
    "this.emit('select', { index: idx, value: id });"]},
  {k: 'slot', title: 'Slot-Load Upload', file: 'upload.js', hl: [5, 8], code: [
    '// Matte-ceramic file tile feeding top intake slit',
    'const p = clamp(this.pressSpr.step(dt), 0, 1.12);',
    'const c = clamp(this.cardSpr.step(dt), 0, 1.06);',
    'this.prog = clamp(this.prog + dt / 1.0, 0, 1);',
    '',
    "fileCard.setAttribute('transform',",
    '  `translate(0 ${(c * 66).toFixed(2)})`);',
    "slotGlow.setAttribute('opacity', loading ? 0.72 : 0);",
    'const lit = Math.round(this.prog * 10);',
    "leds[i].setAttribute('fill', done ? GREEN : ORANGE);",
    "this.emit('upload', { file: 'report.pdf' });",
    'foley.piezoConfirm();']},
  {k: 'rocker', title: 'Rocker Toggle', file: 'toggle.js', hl: [6, 8], code: [
    '// Over-center faceted aluminum rocker lighting',
    'const t = clamp(this.rockSpr.step(dt), -0.1, 1.1);',
    'const shiftX = lerp(-2.8, 2.8, t);',
    "rockBody.setAttribute('transform', `translate(${shiftX} 0)`);",
    '',
    "rp0.setAttribute('stop-color', lerpColor(DARK, LIT, t));",
    "rp3.setAttribute('stop-color', lerpColor(LIT, DARK, t));",
    "enamelSlit.setAttribute('opacity', seg(t, 0.25, 1));",
    "veilL.setAttribute('opacity', (1 - t).toFixed(3));",
    "veilR.setAttribute('opacity', t.toFixed(3));",
    'foley.toggleThrow(this.checked);',
    "this.emit('change', { checked: this.checked });"]},
  {k: 'hold', title: 'Hold-to-Delete', file: 'hold.js', hl: [6, 10], code: [
    '// Deep-travel hold key + studio analog torque needle',
    'this.prog = clamp(this.prog + dt / 1.0, 0, 1);',
    'this.needleSpr.target = this.prog;',
    'const n = clamp(this.needleSpr.step(dt), -0.05, 1.07);',
    '',
    'const deg = lerp(-50, 50, n);',
    "needle.setAttribute('transform',",
    '  `translate(278 160) rotate(${deg.toFixed(2)})`);',
    "needleShadow.setAttribute('transform',",
    '  `translate(280 162) rotate(${deg.toFixed(2)})`);',
    'if (this.prog >= 1) this.needleSpr.impulse(1.65);',
    "this.emit('delete', { confirmed: true });"]},
  {k: 'slider', title: 'Precision Range Slider', file: 'slider.js', hl: [6, 9], code: [
    '// Concave machined fader + 14 pinpoint micro-LEDs',
    'const v = clamp(this.valSpr.step(dt), 0, 100);',
    'const x = lerp(TRACK_X0, TRACK_X1, v / 100);',
    'const det = Math.round(v / 5) * 5;',
    '',
    "thumb.setAttribute('transform', `translate(${x} 148)`);",
    "trackFill.setAttribute('x2', x.toFixed(2));",
    'const lit = Math.round((v / 100) * 14);',
    "leds[i].setAttribute('fill', i >= 11 ? ORANGE : GREEN);",
    'valEl.textContent = `${Math.round(v)}%`;',
    'if (det !== last) foley.detentTick(det / 5);',
    "this.emit('change', { value: Math.round(v) });"]},
  {k: 'copy', title: 'Copy Key', file: 'copy.js', hl: [6, 9], code: [
    '// ET66 charcoal keycap plunge + rolling status drum',
    'const p = clamp(this.pressSpr.step(dt), 0, 1.12);',
    'const d = this.drumSpr.step(dt);',
    'const sc = lerp(1, 0.985, clamp(p));',
    '',
    "keyTop.setAttribute('transform',",
    '  `translate(0 ${(p * 3.0).toFixed(2)}) scale(${sc})`);',
    "drumStrip.setAttribute('transform',",
    '  `translate(0 ${(-d * 52).toFixed(2)})`);',
    "keyInShadow.setAttribute('opacity', (p * 0.36));",
    "ledEl.setAttribute('fill', '#20C967');",
    'navigator.clipboard.writeText(val);']}
];

function hwEsc(s){ return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function hwHi(line){
  const re = /(\/\/.*$)|(`[^`]*`|'[^']*')|\b(const|let|this|if|return)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\()/g;
  let out = '', i = 0, m;
  while ((m = re.exec(line))){
    out += hwEsc(line.slice(i, m.index));
    const cls = m[1] ? 'hwcm' : m[2] ? 'hwstr' : m[3] ? 'hwkey' : m[4] ? 'hwnum' : 'hwfn';
    out += `<span class="${cls}">${hwEsc(m[0])}</span>`; i = re.lastIndex;
  }
  return out + hwEsc(line.slice(i));
}

/* ---------- 元件 HTML ---------- */
const HW_SRCH = '<svg viewBox="0 0 16 16" class="hwsi"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.4 10.4l3.4 3.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const HW_RET = '<svg viewBox="0 0 24 24" class="hwri"><path d="M19 6v6.5a2 2 0 0 1-2 2H6.5M10 10.5l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HW_ARR = '<svg viewBox="0 0 12 14" class="hwar"><path d="M6 13V2M1.8 6.2L6 2l4.2 4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HW_CPY = '<svg viewBox="0 0 16 16" class="hwcpi"><rect x="5" y="5" width="8.5" height="8.5" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3.2 10.6H3A1.5 1.5 0 0 1 1.5 9.1V3A1.5 1.5 0 0 1 3 1.5h6.1A1.5 1.5 0 0 1 10.6 3v.2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const HW_CHK = '<svg viewBox="0 0 16 16" class="hwcki"><path d="M2.5 8.6l3.6 3.4 7.4-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function hwKnobSVG(){
  let ticks = '', teeth = '';
  for (let i = 0; i <= 30; i++){
    const d = -135 + i * 9, major = i === 0 || i === 15 || i === 30, r1 = major ? 55 : 58, r2 = 64;
    const a = (d - 90) * Math.PI / 180;
    ticks += `<line data-d="${d}" class="${major ? 'mj' : ''}" x1="${(70 + Math.cos(a) * r1).toFixed(2)}" y1="${(70 + Math.sin(a) * r1).toFixed(2)}" x2="${(70 + Math.cos(a) * r2).toFixed(2)}" y2="${(70 + Math.sin(a) * r2).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 48; i++){ const a = i * 7.5 * Math.PI / 180; teeth += `<line x1="${(Math.cos(a) * 44.5).toFixed(2)}" y1="${(Math.sin(a) * 44.5).toFixed(2)}" x2="${(Math.cos(a) * 49.5).toFixed(2)}" y2="${(Math.sin(a) * 49.5).toFixed(2)}"/>`; }
  return `<svg viewBox="0 0 140 140" class="hwknob"><defs>
<radialGradient id="hwkf" cx=".42" cy=".34" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1efea"/><stop offset="1" stop-color="#d4d0c8"/></radialGradient>
<linearGradient id="hwkr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f5f1"/><stop offset="1" stop-color="#9d998f"/></linearGradient>
<radialGradient id="hwdm" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ff7a45"/><stop offset="1" stop-color="#c63a0c"/></radialGradient></defs>
<g class="hwtk">${ticks}</g>
<circle cx="70" cy="72.5" r="51" fill="rgba(60,50,35,.28)" filter="blur(0)"/>
<g class="hwrot" transform="translate(70 70)"><circle r="50" fill="url(#hwkr)"/><g class="hwteeth">${teeth}</g><circle r="44" fill="url(#hwkf)" stroke="rgba(0,0,0,.18)" stroke-width=".8"/><circle r="31" fill="none" stroke="rgba(0,0,0,.06)" stroke-width="1"/></g>
<g class="hwdim"><circle r="7.4" fill="#f4f2ed" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><circle r="5.2" fill="url(#hwdm)"/></g></svg>`;
}
function hwGaugeSVG(){
  let t = '';
  for (let i = 0; i <= 20; i++){
    const d = -50 + i * 5, a = (d - 90) * Math.PI / 180, red = i >= 15, mj = i % 10 === 0, r1 = mj ? 41 : red ? 45 : 47, r2 = 53;
    t += `<line class="${red ? 'rd' : ''}${mj ? ' mj' : ''}" x1="${(79 + Math.cos(a) * r1).toFixed(2)}" y1="${(76 + Math.sin(a) * r1).toFixed(2)}" x2="${(79 + Math.cos(a) * r2).toFixed(2)}" y2="${(76 + Math.sin(a) * r2).toFixed(2)}"/>`;
  }
  const arc = (r, d0, d1) => { const p = d => [(79 + Math.cos((d - 90) * Math.PI / 180) * r).toFixed(2), (76 + Math.sin((d - 90) * Math.PI / 180) * r).toFixed(2)]; const a = p(d0), b = p(d1); return `M${a[0]} ${a[1]}A${r} ${r} 0 0 1 ${b[0]} ${b[1]}`; };
  return `<svg viewBox="0 0 158 92" class="hwgauge"><path d="${arc(53, -50, 50)}" fill="none" stroke="#3a3833" stroke-width=".8"/><path d="${arc(51, 25, 50)}" fill="none" stroke="${HW_ORANGE}" stroke-width="3.2"/>
<g class="hwgt">${t}</g><text x="38" y="66">0</text><text x="79" y="34">50</text><text x="122" y="66" class="o">100</text>
<g class="hwndl" transform="translate(79 76)"><line x1="0" y1="2" x2="0" y2="-50" stroke="rgba(0,0,0,.18)" stroke-width="2.4" transform="translate(1.5 1.5)"/><line x1="0" y1="4" x2="0" y2="-50" stroke="${HW_ORANGE}" stroke-width="2"/></g>
<circle cx="79" cy="76" r="7" fill="#1b1b1c"/><circle cx="79" cy="76" r="4.2" fill="#e9e6df"/><circle cx="79" cy="76" r="2" fill="#1b1b1c"/></svg>`;
}

const HW_HTML = {
  rail: () => `<div class="hwc hwrail"><div class="hwrods"><i></i><i></i></div><div class="hwcrad"><div class="hwoled hwso">${HW_SRCH}<span class="hwq"></span><i class="hwcaret"></i><small class="hwmeta">search components…</small></div></div>
<div class="hwpod hwret"><button class="hwk hwko" data-a="go" aria-label="Enter">${HW_RET}</button></div><div class="hwpod hwcmd"><button class="hwk hwkd" data-a="cmd">⌘K</button></div></div>`,
  flip: () => `<div class="hwc hwplate hwflip"><div class="hwdbay"><button class="hwdep" data-a="dep"><span>DEPLOY</span></button></div><div class="hwguard" data-a="guard"><i class="hwlip"></i></div><div class="hwhinge"><i></i><i></i></div>
<div class="hwfr"><div class="hwstat"><i class="hwled"></i><b>LOCKED</b></div><div class="hwoled hwdo"><b>Standby</b><i class="hwod"></i><small>v2.4 · prod</small></div><div class="hwgrill"></div></div></div>`,
  detent: () => `<div class="hwc hwplate hwdet"><div class="hwkw" data-a="knob">${hwKnobSVG()}</div><div class="hwoled hwzo"><b>100%</b><em>FIT</em><div class="hwsegs">${'<i></i>'.repeat(12)}</div></div>
<div class="hwpm"><button class="hwk hwkl" data-a="minus">−</button><button class="hwk hwkd" data-a="plus">+</button></div></div>`,
  tabs: () => `<div class="hwc hwplate hwtabs"><div class="hwbay">${['Design', 'Code', 'Ship'].map((t, i) => `<button class="hwtab" data-a="tab" data-i="${i}"><i class="hwpip"></i><span>${t}</span></button>`).join('')}</div></div>`,
  slot: () => `<div class="hwc hwslotc"><div class="hwcardw"><div class="hwfile"><b>report.pdf</b><small>2.4 MB</small></div></div><div class="hwplate hwslot"><div class="hwslit"><i class="hwglow"></i></div>
<button class="hwk hwkd hwup" data-a="up">${HW_ARR}<span>UPLOAD</span></button><div class="hwsr"><div class="hwstat"><b>READY</b><i class="hwled"></i></div><div class="hwleds">${'<i></i>'.repeat(10)}</div><div class="hwpct"><b>0%</b> · <span>idle</span></div></div></div></div>`,
  rocker: () => `<div class="hwc hwplate hwrock"><div class="hwlab"><b>OFF</b><b>ON</b><i class="hwled"></i></div><div class="hwbay hwrb" data-a="rock"><i class="hwenam"></i><div class="hwrk"><i class="hwvl"></i><i class="hwvr"></i><i class="hwo"></i><i class="hwgrip"></i><i class="hwi"></i></div></div></div>`,
  hold: () => `<div class="hwc hwplate hwhold"><button class="hwk hwkd hwhk" data-a="hold"><i class="hwpip"></i><b>HOLD</b><small>to delete</small></button><i class="hwled"></i><div class="hwgface">${hwGaugeSVG()}</div></div>`,
  slider: () => `<div class="hwc hwplate hwsl"><div class="hwmled">${'<i></i>'.repeat(14)}</div><div class="hwoled hwsv">32%</div>
<div class="hwtrk" data-a="trk"><div class="hwtks t">${'<i></i>'.repeat(21)}</div><div class="hwsrail"><i class="hwfill"></i></div><div class="hwtks b">${'<i></i>'.repeat(21)}</div><div class="hwnums"><span>0</span><span>50</span><span>100</span></div><div class="hwthumb"><i></i></div></div></div>`,
  copy: () => `<div class="hwc hwplate hwcopy"><i class="hwled"></i><div class="hwdrum"><div class="hwstrip"><div class="hwdr0">${HW_CPY}<span>Copy link</span></div><div class="hwdr1">${HW_CHK}<span>Copied</span></div></div></div>
<button class="hwk hwkd hwck" data-a="copy"><i class="hwkled"></i><span>COPY</span></button></div>`
};

/* ---------- 元件控制器 ---------- */
function hwCtl(k, el, api){
  const $ = s => el.querySelector(s), $$ = s => el.querySelectorAll(s);
  const C = {ok: () => false, reset(){}, preset(){}, step(){ return false; }, auto: async () => {}};
  if (k === 'rail'){
    const S = {e: hwSp(0, 230, 17), chars: 0, res: false}, Q = 'steel button';
    const cmd = $('.hwcmd'), ret = $('.hwret'), rods = $('.hwrods'), crad = $('.hwcrad'), q = $('.hwq'), meta = $('.hwmeta'), caret = $('.hwcaret'), so = $('.hwso');
    let tt = 0;
    C.render = () => {
      const e = hwCl(S.e.x, 0, 1.08), wing = hwLerp(0, 136, e), cw = hwLerp(0, 174, hwSeg(e, .14, 1));
      cmd.style.transform = `translateX(${(-wing).toFixed(2)}px)`; ret.style.transform = `translateX(${wing.toFixed(2)}px)`;
      rods.style.width = hwLerp(52, 240, hwCl(e)).toFixed(1) + 'px'; rods.style.opacity = hwSeg(e, .02, .12);
      crad.style.width = cw.toFixed(1) + 'px'; so.style.width = Math.max(0, cw - 10).toFixed(1) + 'px'; so.style.opacity = hwSeg(e, .45, .9);
      q.textContent = Q.slice(0, S.chars); meta.textContent = S.res ? '3 results · 12ms' : 'search components…'; meta.classList.toggle('ok', S.res); caret.style.display = S.res ? 'none' : '';
    };
    C.step = dt => { const a = hwStep(S.e, dt); C.render(); return a; };
    C.ok = () => S.res;
    C.reset = () => { clearInterval(tt); S.e = hwSp(0, 230, 17); S.chars = 0; S.res = false; C.render(); };
    C.preset = () => C.reset();
    const type = () => { clearInterval(tt); tt = setInterval(() => { if (S.chars >= Q.length){ clearInterval(tt); return; } S.chars++; C.render(); }, 95); };
    C.act = (a) => {
      if (a === 'cmd'){ if (S.e.t > .5){ S.e.t = 0; S.chars = 0; S.res = false; clearInterval(tt); api.H('idle'); } else { S.e.t = 1; S.e.v = 2.2; api.H('run'); setTimeout(type, 380); } api.kick(); }
      if (a === 'go' && S.e.t > .5){ S.chars = Q.length; S.res = true; clearInterval(tt); api.press(ret.firstChild); C.render(); api.H('ok'); }
    };
    C.auto = async (w, tap) => { await w(700); await tap($('.hwcmd .hwk'), 'cmd'); await w(380 + Q.length * 95 + 500); await tap($('.hwret .hwk'), 'go'); await w(1900); };
  }
  if (k === 'flip'){
    const S = {g: hwSp(0, 170, 15), p: hwSp(0, 900, 26), st: 0};
    const guard = $('.hwguard'), dep = $('.hwdep'), led = $('.hwled'), lab = $('.hwstat b'), ob = $('.hwdo b'), od = $('.hwod'), os = $('.hwdo small'), pl = el;
    const T = [['LOCKED', 'Standby', 'v2.4 · prod', HW_AMBER], ['ARMED', 'Ready', 'press to ship', HW_ORANGE], ['LIVE', 'Deployed', '200 ok · 42ms', HW_GREEN]];
    C.render = () => {
      const g = hwCl(S.g.x, 0, 1.12), p = hwCl(S.p.x, 0, 1.12), rad = g * 114 * Math.PI / 180, sy = Math.cos(rad);
      guard.style.transform = `scaleY(${sy.toFixed(3)})`; guard.classList.toggle('up', sy < 0);
      dep.style.transform = `translateY(${(p * 3).toFixed(2)}px)`; dep.style.setProperty('--p', p.toFixed(3));
      const t = T[S.st]; lab.textContent = t[0]; ob.textContent = t[1]; os.textContent = t[2];
      pl.style.setProperty('--sc', t[3]); pl.dataset.st = S.st;
    };
    C.step = dt => { const a = hwStep(S.g, dt), b = hwStep(S.p, dt); C.render(); return a || b; };
    C.ok = () => S.st === 2;
    C.reset = () => { S.g = hwSp(0, 170, 15); S.p = hwSp(0, 900, 26); S.st = 0; C.render(); };
    C.preset = () => { S.g = hwSp(1, 170, 15); S.st = 2; C.render(); };
    C.act = a => {
      if (a === 'guard'){ if (S.g.t < .5){ S.g.t = 1; S.st = Math.max(S.st, 1); api.H('run'); } else if (S.st < 2){ S.g.t = 0; S.st = 0; api.H('idle'); } }
      if (a === 'dep'){
        if (S.g.t < .5){ S.g.v -= 1.2; api.kick(); return; }  // 護蓋蓋著：只輕微撞一下
        if (S.st === 2){ S.st = 0; S.g.t = 0; api.H('idle'); api.kick(); return; }
        S.p.t = 1; api.H('run'); setTimeout(() => { S.p.t = 0; S.st = 2; api.H('ok'); api.kick(); }, 140);
      }
      api.kick();
    };
    C.auto = async (w, tap) => { await w(800); await tap(guard, 'guard', {y: .78}); await w(1300); await tap(dep, 'dep', {y: .62}); await w(2600); };
  }
  if (k === 'detent'){
    const MIN = 50, MAX = 200, S = {v: hwSp(100, 210, 22), tgt: 100};
    const rot = $('.hwrot'), dim = $('.hwdim'), val = $('.hwzo b'), lab = $('.hwzo em'), segs = $$('.hwsegs i'), ticks = $$('.hwtk line'), kw = $('.hwkw');
    let lastDet = 100;
    C.render = () => {
      const v = S.v.x, frac = hwCl((v - MIN) / (MAX - MIN)), deg = -135 + frac * 270, rad = (deg - 90) * Math.PI / 180;
      rot.setAttribute('transform', `translate(70 70) rotate(${deg.toFixed(2)})`);
      dim.setAttribute('transform', `translate(${(70 + Math.cos(rad) * 27).toFixed(2)} ${(70 + Math.sin(rad) * 27).toFixed(2)})`);
      const rv = Math.round(v / 5) * 5; val.textContent = rv + '%'; lab.textContent = rv === 100 ? 'FIT' : 'ZOOM';
      const lit = Math.min(12, Math.ceil(frac * 12) + 1);
      segs.forEach((s, i) => { s.className = i < lit - 1 ? 'on' : i === lit - 1 ? (rv === 100 ? 'on' : 'hot') : ''; });
      ticks.forEach(t => t.classList.toggle('on', +t.dataset.d <= deg + .5));
      if (rv !== lastDet){ lastDet = rv; kw.classList.remove('tick'); void kw.offsetWidth; kw.classList.add('tick'); }
    };
    C.step = dt => { const a = hwStep(S.v, dt); C.render(); return a; };
    C.ok = () => S.tgt !== 100;
    C.reset = () => { S.v = hwSp(100, 210, 22); S.tgt = 100; C.render(); };
    C.preset = () => { S.v = hwSp(175, 210, 22); S.tgt = 175; C.render(); };
    C.set = v => { S.tgt = Math.round(hwCl(v, MIN, MAX) / 5) * 5; S.v.t = S.tgt; api.H('run'); api.kick(); clearTimeout(C._h); C._h = setTimeout(() => api.H('ok'), 700); };
    C.act = a => { if (a === 'minus') C.set(S.tgt - 25); if (a === 'plus') C.set(S.tgt + 25); };
    C.angleTo = (cx, cy) => { const b = kw.getBoundingClientRect(), x = cx - (b.left + b.width / 2), y = cy - (b.top + b.height / 2); let d = Math.atan2(y, x) * 180 / Math.PI + 90; if (d > 180) d -= 360; d = hwCl(d, -135, 135); C.set(MIN + (d + 135) / 270 * (MAX - MIN)); };
    kw.addEventListener('pointerdown', e => { if (api.thumb) return; e.preventDefault(); kw.setPointerCapture && kw.setPointerCapture(e.pointerId); C.angleTo(e.clientX, e.clientY); const mv = ev => C.angleTo(ev.clientX, ev.clientY), up = () => { kw.removeEventListener('pointermove', mv); kw.removeEventListener('pointerup', up); kw.removeEventListener('pointercancel', up); }; kw.addEventListener('pointermove', mv); kw.addEventListener('pointerup', up); kw.addEventListener('pointercancel', up); });
    C.auto = async (w, tap, drag) => {
      await w(700);
      const b = kw.getBoundingClientRect(), pos = d => { const r = (d - 90) * Math.PI / 180; return [b.left + b.width / 2 + Math.cos(r) * b.width * .19, b.top + b.height / 2 + Math.sin(r) * b.height * .19]; };
      await drag(pos(-45), pos(90), 1500, (cx, cy) => C.angleTo(cx, cy), 24, d => pos(-45 + d * 135));
      await w(2200);
    };
  }
  if (k === 'tabs'){
    const tabs = [...$$('.hwtab')], sp = tabs.map((_, i) => hwSp(i === 0 ? 1 : 0, 520, 20)); let idx = 0;
    C.render = () => tabs.forEach((t, i) => { const p = hwCl(sp[i].x, -.4, 1.2); t.style.setProperty('--dy', (hwCl(p) * 3).toFixed(2) + 'px'); t.style.setProperty('--p', hwCl(p).toFixed(3)); t.classList.toggle('on', i === idx); });
    C.step = dt => { let a = false; sp.forEach(s => { a = hwStep(s, dt) || a; }); C.render(); return a; };
    C.ok = () => true;
    C.sel = i => { if (i === idx) return; const prev = idx; idx = i; sp.forEach((s, j) => { s.t = j === idx ? 1 : 0; if (j === prev) s.v += -6.2; if (j === idx) s.v += 3.8; }); api.H('run'); clearTimeout(C._h); C._h = setTimeout(() => api.H('ok'), 450); api.kick(); };
    C.reset = () => { idx = 0; sp.forEach((s, j) => { s.x = s.t = j === 0 ? 1 : 0; s.v = 0; }); C.render(); };
    C.preset = () => { idx = 2; sp.forEach((s, j) => { s.x = s.t = j === 2 ? 1 : 0; s.v = 0; }); C.render(); };
    C.act = (a, b) => C.sel(+b.dataset.i);
    C.auto = async (w, tap) => { await w(800); await tap(tabs[1], 'tab'); await w(1100); await tap(tabs[2], 'tab'); await w(2000); };
  }
  if (k === 'slot'){
    const S = {c: hwSp(0, 120, 15), p: hwSp(0, 900, 26), prog: 0, st: 0};
    const card = $('.hwfile'), btn = $('.hwup'), bl = $('.hwup span'), lab = $('.hwstat b'), leds = $$('.hwleds i'), pct = $('.hwpct b'), sub = $('.hwpct span'), glow = $('.hwglow');
    C.render = () => {
      const c = hwCl(S.c.x, -.06, 1.06); card.style.transform = `translateY(${(c * 66).toFixed(2)}px)`;
      btn.style.transform = `translateY(${(hwCl(S.p.x, 0, 1.12) * 3).toFixed(2)}px)`; btn.style.setProperty('--p', hwCl(S.p.x).toFixed(3));
      const lit = Math.round(S.prog * 10), done = S.st === 2;
      leds.forEach((l, i) => { l.className = S.st === 0 ? '' : i < lit ? (done ? 'g' : 'o') : ''; });
      lab.textContent = ['READY', 'SYNCING', 'STORED'][S.st]; bl.textContent = ['UPLOAD', 'SYNC', 'EJECT'][S.st];
      pct.textContent = Math.round(S.prog * 100) + '%'; sub.textContent = S.st === 0 ? 'idle' : 'report.pdf';
      el.dataset.st = S.st; glow.style.opacity = S.st === 1 ? .72 : 0;
    };
    C.step = dt => {
      const a = hwStep(S.c, dt), b = hwStep(S.p, dt); let run = false;
      if (S.st === 1){ S.prog = hwCl(S.prog + dt / 1.6); run = true; if (S.prog >= 1){ S.st = 2; api.H('ok'); } }
      C.render(); return a || b || run;
    };
    C.ok = () => S.st === 2;
    C.reset = () => { S.c = hwSp(0, 120, 15); S.p = hwSp(0, 900, 26); S.prog = 0; S.st = 0; C.render(); };
    C.preset = () => { S.c = hwSp(1, 120, 15); S.prog = .69; S.st = 1; C.render(); };
    C.act = () => {
      S.p.t = 1; setTimeout(() => { S.p.t = 0; api.kick(); }, 130);
      if (S.st === 0){ S.st = 1; S.c.t = 1; api.H('run'); }
      else if (S.st === 2){ S.st = 0; S.prog = 0; S.c.t = 0; S.c.v = -2; api.H('idle'); }
      api.kick();
    };
    C.auto = async (w, tap) => { await w(800); await tap(btn, 'up'); await w(2900); };
  }
  if (k === 'rocker'){
    const S = {t: hwSp(0, 380, 16), on: false};
    const rk = $('.hwrk'), vl = $('.hwvl'), vr = $('.hwvr'), en = $('.hwenam'), ii = $('.hwi');
    C.render = () => {
      const t = hwCl(S.t.x, -.1, 1.1), tc = hwCl(t);
      rk.style.transform = `translateX(${hwLerp(-2.8, 2.8, t).toFixed(2)}px)`;
      vl.style.opacity = (1 - tc).toFixed(3); vr.style.opacity = tc.toFixed(3); en.style.opacity = hwSeg(t, .25, 1).toFixed(3);
      ii.style.background = hwMix('#2a2a2a', HW_ORANGE, tc); el.classList.toggle('on', S.on);
    };
    C.step = dt => { const a = hwStep(S.t, dt); C.render(); return a; };
    C.ok = () => S.on;
    C.reset = () => { S.t = hwSp(0, 380, 16); S.on = false; C.render(); };
    C.preset = () => { S.t = hwSp(1, 380, 16); S.on = true; C.render(); };
    C.act = () => { S.on = !S.on; S.t.t = S.on ? 1 : 0; api.H(S.on ? 'ok' : 'idle'); api.kick(); };
    C.auto = async (w, tap) => { await w(800); await tap($('.hwrb'), 'rock', {x: .78}); await w(2400); };
  }
  if (k === 'hold'){
    const S = {n: hwSp(0, 140, 11), prog: 0, holding: false, done: false};
    const key = $('.hwhk'), ndl = $('.hwndl'), led = $('.hwled'), b = $('.hwhk b'), sm = $('.hwhk small');
    C.render = () => {
      const n = hwCl(S.n.x, -.05, 1.07); ndl.setAttribute('transform', `translate(79 76) rotate(${hwLerp(-50, 50, n).toFixed(2)})`);
      key.style.transform = `translateY(${(S.holding ? 4 : 0)}px)`; key.classList.toggle('dn', S.holding);
      b.textContent = S.done ? 'DELETED' : 'HOLD'; sm.textContent = S.done ? 'click to reset' : 'to delete';
      el.dataset.st = S.done ? 2 : S.holding ? 1 : 0;
    };
    C.step = dt => {
      let run = false;
      if (!S.done){
        if (S.holding){ S.prog = hwCl(S.prog + dt / 1.0); run = true; if (S.prog >= 1){ S.done = true; S.holding = false; S.n.v += 1.65; api.H('ok'); } }
        else if (S.prog > 0){ S.prog = Math.max(0, S.prog - dt * 2.4); run = true; }
        S.n.t = S.prog;
      }
      const a = hwStep(S.n, dt); C.render(); return a || run;
    };
    C.ok = () => S.done;
    C.reset = () => { S.n = hwSp(0, 140, 11); S.prog = 0; S.holding = false; S.done = false; C.render(); };
    C.preset = () => C.reset();
    C.down = () => { if (S.done){ C.reset(); api.H('idle'); return; } S.holding = true; api.H('run'); api.kick(); };
    C.up = () => { if (S.holding){ S.holding = false; if (!S.done) api.H('idle'); api.kick(); } };
    key.addEventListener('pointerdown', e => { if (api.thumb) return; e.preventDefault(); C.down(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => key.addEventListener(ev, C.up));
    C.auto = async (w, tap, drag, hold) => { await w(800); await hold(key, 1250, C.down, C.up); await w(2200); };
  }
  if (k === 'slider'){
    const S = {v: hwSp(32, 260, 24), tgt: 32}, X0 = 22, X1 = 314;
    const th = $('.hwthumb'), fill = $('.hwfill'), leds = $$('.hwmled i'), val = $('.hwsv'), trk = $('.hwtrk');
    let last = 30;
    C.render = () => {
      const v = hwCl(S.v.x, 0, 100), x = hwLerp(X0, X1, v / 100);
      th.style.transform = `translateX(${x.toFixed(2)}px)`; fill.style.width = (x - X0 + 2).toFixed(2) + 'px';
      const lit = Math.round(v / 100 * 14);
      leds.forEach((l, i) => { l.className = i < lit ? (i >= 11 ? 'o' : i >= 8 ? 'a' : 'g') : ''; });
      val.textContent = Math.round(v) + '%';
      const det = Math.round(v / 5) * 5; if (det !== last){ last = det; th.classList.remove('tk'); void th.offsetWidth; th.classList.add('tk'); }
    };
    C.step = dt => { const a = hwStep(S.v, dt); C.render(); return a; };
    C.ok = () => true;
    C.set = v => { S.tgt = hwCl(v, 0, 100); S.v.t = S.tgt; api.H('run'); api.kick(); clearTimeout(C._h); C._h = setTimeout(() => api.H('ok'), 600); };
    C.reset = () => { S.v = hwSp(32, 260, 24); S.tgt = 32; C.render(); };
    C.preset = () => { S.v = hwSp(86, 260, 24); S.tgt = 86; C.render(); };
    C.xTo = cx => { const b = trk.getBoundingClientRect(), s = b.width / trk.offsetWidth; C.set(((cx - b.left) / s - X0) / (X1 - X0) * 100); };
    trk.addEventListener('pointerdown', e => { if (api.thumb) return; e.preventDefault(); trk.setPointerCapture && trk.setPointerCapture(e.pointerId); C.xTo(e.clientX); const mv = ev => C.xTo(ev.clientX), up = () => { trk.removeEventListener('pointermove', mv); trk.removeEventListener('pointerup', up); trk.removeEventListener('pointercancel', up); }; trk.addEventListener('pointermove', mv); trk.addEventListener('pointerup', up); trk.addEventListener('pointercancel', up); });
    C.auto = async (w, tap, drag) => {
      await w(800);
      const pos = v => { const b = trk.getBoundingClientRect(), s = b.width / trk.offsetWidth; return [b.left + (X0 + (X1 - X0) * v / 100) * s, b.top + 33 * s]; };
      await drag(pos(32), pos(86), 1300, cx => C.xTo(cx), 0, d => pos(32 + 54 * d)); await w(2200);
    };
  }
  if (k === 'copy'){
    const S = {p: hwSp(0, 900, 26), d: hwSp(0, 240, 17), on: false};
    const key = $('.hwck'), strip = $('.hwstrip');
    C.render = () => {
      const p = hwCl(S.p.x, 0, 1.12), sc = hwLerp(1, .985, hwCl(p));
      key.style.transform = `translateY(${(p * 3).toFixed(2)}px) scale(${sc.toFixed(4)})`; key.style.setProperty('--p', (p * .36).toFixed(3));
      strip.style.transform = `translateY(${(-S.d.x * 52).toFixed(2)}px)`; el.classList.toggle('on', S.on);
    };
    C.step = dt => { const a = hwStep(S.p, dt), b = hwStep(S.d, dt); C.render(); return a || b; };
    C.ok = () => S.on;
    C.reset = () => { S.p = hwSp(0, 900, 26); S.d = hwSp(0, 240, 17); S.on = false; C.render(); };
    C.preset = () => { S.d = hwSp(1, 240, 17); S.on = true; C.render(); };
    C.act = () => {
      S.p.t = 1; setTimeout(() => { S.p.t = 0; api.kick(); }, 120);
      if (!S.on){ S.on = true; S.d.t = 1; api.H('ok'); } else { S.on = false; S.d.t = 0; api.H('idle'); }
      api.kick();
    };
    C.auto = async (w, tap) => { await w(900); await tap(key, 'copy'); await w(2500); };
  }
  return C;
}

/* ---------- 外框 ---------- */
function hwHTML(name){
  const code = HW_C[0];
  return `<div class="hwx" role="img" aria-label="${name}"><div class="hwst"><div class="hwpg">
<div class="hwtop"><button class="hwback" data-hw="prev" aria-label="上一個"><svg viewBox="0 0 12 20"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<div class="hwdash">${HW_C.map((c, i) => `<i data-go="${i}"></i>`).join('')}<i data-go="9"></i></div><h3 class="hwttl">${code.title}</h3></div>
<div class="hwstage"></div>
<div class="hwcode"><div class="hwch"><span class="hwtl"><i></i><i></i><i></i></span><i class="hwfd"></i><b class="hwfname">${code.file}</b><em>60 fps · svg</em></div><div class="hwlines"></div></div>
<div class="hwall"><div class="hwgrid">${HW_C.map((c, i) => `<div class="hwcell" role="button" tabindex="0" data-go="${i}"><div class="hwmini">${HW_HTML[c.k]()}</div></div>`).join('')}</div><p class="hwfoot">Tap any <b>MODULE</b> to open it</p></div>
<div class="hwtap"><i></i></div>
</div></div><div class="hwbar"><button data-hw="prev">‹ 上一個</button><button data-hw="next">下一個 ›</button><button data-hw="all">總覽</button><button data-hw="auto" class="on">自動示範</button></div></div>`;
}

let hwIO_ = null;
function initHws(){
  if (!hwIO_ && 'IntersectionObserver' in window) hwIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.hwx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const st = x.querySelector('.hwst'), pg = x.querySelector('.hwpg'), stage = x.querySelector('.hwstage'), lines = x.querySelector('.hwlines'), ttl = x.querySelector('.hwttl'), fn = x.querySelector('.hwfname'), fd = x.querySelector('.hwfd'), tapEl = x.querySelector('.hwtap'), dash = [...x.querySelectorAll('.hwdash i')], codeBox = x.querySelector('.hwcode');
    const S = {i: -1, ctl: null, tok: 0, auto: true, raf: 0, last: 0, hlT: 0, idle: 0};
    const H0 = thumb ? 432 : HW.H;
    function fit(){ const s = Math.min(1.3, st.clientWidth / HW.W); pg.style.setProperty('--s', s.toFixed(4)); st.style.height = (H0 * s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (hwIO_) hwIO_.observe(x);
    const scale = () => parseFloat(getComputedStyle(pg).getPropertyValue('--s')) || 1;

    function H(m){
      clearTimeout(S.hlT); codeBox.dataset.h = m === 'idle' ? '' : m;
      fd.classList.toggle('ok', !!(S.ctl && S.ctl.ok()));
      if (m === 'ok') S.hlT = setTimeout(() => { codeBox.dataset.h = ''; }, 2200);
    }
    const api = {thumb, H, kick, press(b){ b.classList.add('prs'); setTimeout(() => b.classList.remove('prs'), 150); }};
    function kick(){ if (S.raf) return; S.last = performance.now(); S.raf = requestAnimationFrame(loop); }
    function loop(now){
      const dt = Math.min(.034, (now - S.last) / 1000); S.last = now;
      const a = S.ctl && S.ctl.step ? S.ctl.step(dt) : false;
      fd.classList.toggle('ok', !!(S.ctl && S.ctl.ok()));
      S.raf = a && x.isConnected ? requestAnimationFrame(loop) : 0;
    }

    // 總覽小圖：每格一個靜態實例，帶展示狀態
    x.querySelectorAll('.hwcell').forEach((cell, i) => {
      const c = HW_C[i], mini = cell.querySelector('.hwmini'), comp = mini.firstElementChild;
      const ctl = hwCtl(c.k, comp, {thumb: true, H(){}, kick(){}, press(){}}); ctl.preset();
      const w = comp.offsetWidth || 340; mini.style.setProperty('--ms', (124 / Math.max(w, 120)).toFixed(3));
    });

    function show(i){
      clearTimeout(S.hlT); codeBox.dataset.h = '';
      x.classList.toggle('all', i === 9);
      dash.forEach((d, j) => d.classList.toggle('on', j === i));
      if (i === 9){ S.i = 9; ttl.textContent = 'Machined Hardware UI'; S.ctl = null; return; }
      const c = HW_C[i]; S.i = i; ttl.textContent = c.title; fn.textContent = c.file;
      lines.innerHTML = c.code.map((l, n) => `<div class="hwln${n + 1 >= c.hl[0] && n + 1 <= c.hl[1] ? ' hb' : ''}${n + 1 === c.hl[0] ? ' h0' : ''}"><em>${n + 1}</em><span>${hwHi(l) || ' '}</span></div>`).join('');
      stage.innerHTML = HW_HTML[c.k](); const comp = stage.firstElementChild;
      stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in');
      const ctl = hwCtl(c.k, comp, api); ctl.reset(); S.ctl = ctl; fd.classList.remove('ok');
      comp.addEventListener('click', e => {
        if (thumb) return; const b = e.target.closest('[data-a]'); if (!b || !ctl.act) return;
        const a = b.dataset.a; if (a === 'knob' || a === 'trk' || a === 'hold') return;
        ctl.act(a, b);
      });
    }

    // 觸控指示圈
    function tapTo(cx, cy){ const R = pg.getBoundingClientRect(), s = scale(); tapEl.style.transform = `translate(${((cx - R.left) / s).toFixed(1)}px,${((cy - R.top) / s).toFixed(1)}px)`; }
    const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === S.tok && S.auto) ? res() : rej(0), ms));
    async function tap(t, el, a, o){
      o = o || {}; const r = el.getBoundingClientRect(); tapEl.classList.add('on');
      tapTo(r.left + r.width * (o.x == null ? .5 : o.x), r.top + r.height * (o.y == null ? .5 : o.y)); await wait(560, t);
      tapEl.classList.add('dn'); S.ctl.act(a, el); await wait(170, t); tapEl.classList.remove('dn');
    }
    async function drag(t, p0, p1, ms, fn, _, path){
      tapEl.classList.add('on'); tapTo(p0[0], p0[1]); await wait(520, t); tapEl.classList.add('dn'); fn(p0[0], p0[1]);
      const t0 = performance.now();
      await new Promise((res, rej) => { (function f(now){ if (t !== S.tok || !S.auto) return rej(0); const u = hwCl((now - t0) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, p = path(e); tapTo(p[0], p[1]); fn(p[0], p[1]); if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
      await wait(140, t); tapEl.classList.remove('dn');
    }
    async function hold(t, el, ms, dn, up){
      const r = el.getBoundingClientRect(); tapEl.classList.add('on'); tapTo(r.left + r.width / 2, r.top + r.height * .45); await wait(560, t);
      tapEl.classList.add('dn'); dn(); try { await wait(ms, t); } finally { up(); tapEl.classList.remove('dn'); }
    }
    async function run(){
      const t = ++S.tok;
      try {
        for (;;){
          while (x._vis === false) await wait(400, t);
          const i = S.i >= 9 || S.i < 0 ? 0 : S.i;
          for (let j = i; j < 9; j++){
            show(j); await wait(60, t);
            const w = ms => wait(ms, t);
            await S.ctl.auto(w, (el, a, o) => tap(t, el, a, o), (p0, p1, ms, fn, _, path) => drag(t, p0, p1, ms, fn, _, path), (el, ms, dn, up) => hold(t, el, ms, dn, up));
            tapEl.classList.remove('on'); await w(250);
          }
          show(9); tapEl.classList.remove('on'); await wait(3600, t); S.i = 0;
        }
      } catch (e){ if (e !== 0) throw e; }
    }
    function setAuto(on){ S.auto = on; x.querySelector('[data-hw="auto"]').classList.toggle('on', on); if (!on){ S.tok++; tapEl.classList.remove('on', 'dn'); } else run(); }
    function touch(){ if (S.auto) setAuto(false); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected){ setAuto(true); } }, 16000); }
    pg.addEventListener('pointerdown', e => { if (e.isTrusted && !thumb) touch(); }, true);
    pg.addEventListener('click', e => { if (thumb) return; const g = e.target.closest('[data-go]'); if (g){ show(+g.dataset.go); } const b = e.target.closest('[data-hw="prev"]'); if (b) show(S.i <= 0 ? 9 : S.i - 1); });
    x.querySelectorAll('.hwbar [data-hw]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.hw;
      if (k === 'auto'){ clearTimeout(S.idle); setAuto(!S.auto); return; }
      touch();
      if (k === 'prev') show(S.i <= 0 ? 9 : S.i - 1);
      if (k === 'next') show(S.i >= 9 ? 0 : S.i + 1);
      if (k === 'all') show(9);
    }));
    show(0); requestAnimationFrame(() => run());
  });
}
