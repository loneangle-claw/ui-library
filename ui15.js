/* UI-15 煙燻光學玻璃元件組（Smoked Optical Glass）
   深色背景上的九個「煙燻玻璃」元件：每個元件的外形是一個 SDF（距離場）——膠囊、圓、圓角矩形用 smin（平滑聯集）
   黏在一起，所以按鈕長出小泡、卡片從膠囊拉出彎月形的頸、步驟圓之間射出液態橋。整個舞台由一個 WebGL 片段著色器
   算距離場並上玻璃光影（半透明煙黑本體、頂部亮邊、內緣微光、下方柔影），文字和圖示是疊在上面的 DOM。
   版面和 UI-14 相同：手機直式 390×760，頂部 9＋1 段進度短線＋大標題，中段舞台，下段 12 行程式碼視窗（作用行亮起），
   最後一頁 3×3 總覽。座標用原作程式碼的單位（舞台 325×287，CX=162.5），整塊放大 1.2 倍貼滿 390 寬。
   對外：zgHTML(name)、initZgs()。外觀在 style.css 的 .zgx。 */

const ZG = {W: 390, H: 760, SW: 325, SH: 287, CX: 162.5, K: 1.2};
const ZG_SMOKE = [.13, .135, .16], ZG_CRIM = [.8, .16, .29], ZG_INDIGO = [.37, .37, .92], ZG_PURPLE = [.47, .27, .9], ZG_GREEN = [.16, .69, .49], ZG_BLUE = [.17, .37, .64], ZG_TEAL = [.2, .42, .55];
function zgCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
function zgL(a, b, t){ return a + (b - a) * t; }
function zgSeg(t, a, b){ return zgCl((t - a) / (b - a)); }
function zgSS(t){ t = zgCl(t); return t * t * (3 - 2 * t); }
function zgOC(t){ t = zgCl(t); return 1 - Math.pow(1 - t, 3); }
function zgIOC(t){ t = zgCl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function zgMixC(a, b, t){ return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * zgCl(t)); }
function zgSp(x, k, c){ return {x, v: 0, t: x, k: k || 220, c: c || 20}; }
function zgStep(s, dt){
  const a = s.k * (s.t - s.x) - s.c * s.v; s.v += a * dt; s.x += s.v * dt;
  if (Math.abs(s.v) < .003 && Math.abs(s.t - s.x) < .002){ s.x = s.t; s.v = 0; return false; }
  return true;
}
/* 形狀：圓 / 水平膠囊（全寬全高）/ 圓角矩形（半寬半高）。k = 與前面的平滑聯集半徑（0 = 硬聯集），m:2 = 只上色不改輪廓權重 */
const zgC = (x, y, r, k, c, o) => Object.assign({t: 0, x, y, a: r, b: 0, k: k || 0, c: c || ZG_SMOKE}, o);
const zgCap = (x, y, w, h, k, c, o) => Object.assign({t: 1, x, y, a: w, b: h, k: k || 0, c: c || ZG_SMOKE}, o);
const zgBox = (x, y, hw, hh, r, k, c, o) => Object.assign({t: 2, x, y, a: hw, b: hh, r, k: k || 0, c: c || ZG_SMOKE}, o);

/* ---------- WebGL 玻璃著色器 ---------- */
const ZG_N = 14;
const ZG_FS = `precision highp float;
uniform vec2 uRes;uniform float uS;uniform int uN;
uniform vec4 uP[${ZG_N}];uniform vec4 uQ[${ZG_N}];uniform vec4 uC[${ZG_N}];
float sdb(vec2 p,vec2 b,float r){r=min(r,min(b.x,b.y));vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float pr(vec4 P,vec4 Q,vec2 p){vec2 c=p-P.xy;if(Q.x<.5)return length(c)-P.z;if(Q.x<1.5)return sdb(c,vec2(P.z,P.w)*.5,P.w*.5);return sdb(c,P.zw,Q.y);}
float scene(vec2 p,out vec3 col){
  float d=1e5;vec3 c=vec3(0.);
  for(int i=0;i<${ZG_N};i++){
    if(i>=uN)break;
    vec4 P=uP[i],Q=uQ[i],C=uC[i];float e=pr(P,Q,p);float k=Q.z;
    if(Q.w>1.5){
      float h=clamp(.5+.5*(e-d)/max(k,.001),0.,1.);
      float nd=k>0.?mix(e,d,h)-k*h*(1.-h):min(d,e);
      c=mix(c,C.rgb,smoothstep(1.5,-4.,e)*C.w);d=nd;
    }else if(k<=0.){if(e<d){d=e;c=C.rgb;}}
    else{float h=clamp(.5+.5*(e-d)/k,0.,1.);d=mix(e,d,h)-k*h*(1.-h);c=mix(C.rgb,c,h);}
  }
  col=c;return d;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uS;
  vec3 c,t;float d=scene(p,c);
  if(d>30.){float ds0=scene(p-vec2(0.,7.),t);if(ds0>24.){gl_FragColor=vec4(0.);return;}}
  float e=.6;
  vec2 g=vec2(scene(p+vec2(e,0.),t)-d,scene(p+vec2(0.,e),t)-d);vec2 n=g/max(length(g),1e-4);
  float aa=1./uS;float a=smoothstep(aa,-aa,d);
  float ds=scene(p-vec2(0.,7.),t);float sh=(1.-smoothstep(-6.,20.,ds))*.6;
  float depth=clamp(-d/24.,0.,1.);
  vec3 b=c*(1.+.28*(-n.y)*(1.-depth));
  b+=vec3(.045)*exp(min(d,0.)/3.2);
  b*=1.-.14*smoothstep(.15,1.,depth);
  b+=vec3(.05)*smoothstep(-1.5,-7.,d)*(1.-smoothstep(-7.,-15.,d))*max(0.,-n.y);
  float rim=exp(-pow((d+1.)/.85,2.));
  float rl=.2+.42*max(0.,-n.y)+.18*max(0.,n.y)+.08*max(0.,-n.x);
  b+=vec3(rl)*rim;
  b-=vec3(.06)*exp(-pow((d+3.2)/1.2,2.))*max(0.,n.y);
  float al=a*.96;
  gl_FragColor=vec4(b*al,al+sh*(1.-a));
}`;
function zgGL(canvas){
  const gl = canvas.getContext('webgl', {premultipliedAlpha: true, antialias: false, alpha: true, preserveDrawingBuffer: false});
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram();
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, ZG_FS)); gl.linkProgram(pg); gl.useProgram(pg);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pg, n), uRes = U('uRes'), uS = U('uS'), uN = U('uN'), uP = U('uP'), uQ = U('uQ'), uC = U('uC');
  const P = new Float32Array(ZG_N * 4), Q = new Float32Array(ZG_N * 4), C = new Float32Array(ZG_N * 4);
  return {gl, canvas, draw(prims, ppu){
    const n = Math.min(ZG_N, prims.length);
    for (let i = 0; i < n; i++){ const p = prims[i], j = i * 4; P[j] = p.x; P[j + 1] = p.y; P[j + 2] = p.a; P[j + 3] = p.b; Q[j] = p.t; Q[j + 1] = p.r || 0; Q[j + 2] = p.k || 0; Q[j + 3] = p.m || 0; C[j] = p.c[0]; C[j + 1] = p.c[1]; C[j + 2] = p.c[2]; C[j + 3] = p.w == null ? 1 : p.w; }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform1f(uS, ppu); gl.uniform1i(uN, n);
    gl.uniform4fv(uP, P); gl.uniform4fv(uQ, Q); gl.uniform4fv(uC, C);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }};
}

/* ---------- 程式碼面板 ---------- */
const ZG_CD = [
  {k: 'swipe', title: 'Swipe Delete Row', file: 'swiperow.js', col: '#fb7185', hl: [7, 10], code: [
    '// Swipe-left inbox row tearing off crimson Delete orb',
    'const rowX = lerp(CX - drag * 54, CX, del);',
    'const orbR = lerp(8, 27, smoothstep(drag)) * (1 - del);',
    'const k = lerp(32, 12, smoothstep(seg(drag, 0.25, 0.92)));',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCapsuleH(px, py, rowX, CY, rowW, rowH);',
    '  if (orbR > 2.5)',
    '    d = smin(d, sdCircle(px, py, orbX, CY, orbR), k);',
    '  return d;',
    '};',
    'this.applyGlass(sdf, bounds);']},
  {k: 'date', title: 'Date Range Picker', file: 'daterange.js', col: '#818cf8', hl: [7, 10], code: [
    '// 2D calendar bloom + budding smin nights badge',
    'const hw = this.hwSpr.step(dt); // 92 -> 152',
    'const hh = this.hhSpr.step(dt); // 26 -> 58',
    'const badgeY = lerp(CY - hh + 12, CY - 74, badge);',
    'const k = lerp(26, 20, smoothstep(badge));',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdRoundBox(px, py, CX, CY, hw, hh, r);',
    '  if (badge > 0.02) d = smin(d, sdCapsuleH(px, py, CX, by), k);',
    '  return d;',
    '};',
    'this.applyGlass(sdf, bounds);']},
  {k: 'avatars', title: 'Avatar Stack', file: 'avatars.js', col: '#38bdf8', hl: [7, 10], code: [
    '// Stacked glass avatars fanning with live invite bud',
    'const step = lerp(33, 62, fan);',
    'const newY = CY - Math.sin(nw * Math.PI) * 18;',
    'const k = lerp(18, 22, fan) * (1 - fan * 0.45);',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCircle(px, py, xs[0], CY, 25);',
    '  d = smin(d, sdCircle(px, py, xs[1], CY, 25), k);',
    '  d = smin(d, sdCircle(px, py, xs[3], newY, newR), kNew);',
    '  return smin(d, sdCircle(px, py, plusX, CY, plusR), 14);',
    '};',
    'this.applyGlass(sdf, bounds);']},
  {k: 'format', title: 'Inline Format Bar', file: 'toolbar.js', col: '#c084fc', hl: [7, 10], code: [
    '// Rich-text bar morphing into URL input + confirm orb',
    'const barCx = CX - orb * 24;',
    'const orbX = lerp(barCx + w * 0.5 - 24, CX + 136, orb);',
    'const k = lerp(30, 14, smoothstep(seg(orb, 0.25, 0.92)));',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCapsuleH(px, py, barCx, BAR_Y, w, 52);',
    '  if (orb > 0.02)',
    '    d = smin(d, sdCircle(px, py, orbX, BAR_Y, orbR), k);',
    '  return d;',
    '};',
    'this.applyGlass(sdf, bounds);']},
  {k: 'stepper', title: 'Checkout Stepper', file: 'stepper.js', col: '#34d399', hl: [7, 10], code: [
    '// 3 checkout step orbs shooting emerald smin bridges',
    'const drop1X = lerp(NODES[0].x, NODES[1].x, b1);',
    'const bridge1W = lerp(16, 114, ease.outCubic(b1));',
    'const nodeSpan = lerp(110, 86, fuse);',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCircle(px, py, CX - nodeSpan, STEP_Y, r);',
    '  d = smin(d, sdCircle(px, py, CX, STEP_Y, r), 14);',
    '  d = smin(d, sdCapsuleH(px, py, bx, sy, bw, 14), 22);',
    '  return smin(d, sdCircle(px, py, dx, sy, dr), 22);',
    '};',
    'this.applyGlass(sdf, bounds);']},
  {k: 'password', title: 'Password Field', file: 'password.js', col: '#34d399', hl: [7, 10], code: [
    '// Fusing strength droplets + eye-reveal lens ripple',
    'const spread = lerp(56, 36, ease.inOutCubic(fuse));',
    'const kFuse = lerp(0, 26, smoothstep(seg(fuse, 0.1, 0.85)));',
    'const eyeBulge = Math.sin(eye * Math.PI) * 10;',
    '',
    'const sdf = (px, py) => {',
    '  const dF = smin(inputBar, sdCircle(px, py, ex, fy), 22);',
    '  const dBar = smin(smin(b0, b1, kFuse), b2, kFuse);',
    '  return Math.min(dF, dBar);',
    '};',
    'this.applyGlass(sdf, bounds);',
    "revealWave.setAttribute('r', (waveP * 240).toFixed(1));"]},
  {k: 'counter', title: 'Quantity Counter', file: 'counter.js', col: '#fb923c', hl: [7, 10], code: [
    '// Elastic mercury stepper + popping +1 droplet',
    'const pull = this.pullSpr.step(dt);',
    'const dropMag = Math.sin(clamp(stepT / 0.44) * Math.PI);',
    'const pillW = 192 + Math.abs(pull) * 0.85;',
    'const beadX = CX + stepDir * lerp(84, 128, dropMag);',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCapsuleH(px, py, pillCx, CY, pillW, 60);',
    '  if (dropMag > 0.03)',
    '    d = smin(d, sdCircle(px, py, beadX, CY, beadR), 22);',
    '  return d;',
    '};']},
  {k: 'pages', title: 'Pagination Pill', file: 'pagination.js', col: '#38bdf8', hl: [8, 10], code: [
    '// Dual-spring mercury lens + budding Page tooltip',
    'const xLead = this.leadSpr.step(dt);',
    'const xTrail = this.trailSpr.step(dt);',
    'const tipY = lerp(BAR_Y - 12, BAR_Y - 47, tip);',
    'const tipK = lerp(28, 22, smoothstep(tip));',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCapsuleH(px, py, CX, BAR_Y, 294, 54);',
    '  d = smin(d, sdCapsuleH(px, py, mx, BAR_Y, sw, 58), 16);',
    '  return smin(d, sdCapsuleH(px, py, xLead, tipY), tipK);',
    '};',
    'this.applyGlass(sdf, bounds);']},
  {k: 'hover', title: 'Hover Profile Card', file: 'hovercard.js', col: '#a78bfa', hl: [7, 10], code: [
    '// Mention pill stretching meniscus into Hover Card',
    'const cardY = lerp(PILL_Y - 10, CARD_Y, ease.outCubic(op));',
    'const cardHw = lerp(54, 136, ease.outCubic(op));',
    'const k = lerp(34, 24, smoothstep(seg(op, 0.25, 0.92)));',
    '',
    'const sdf = (px, py) => {',
    '  let d = sdCapsuleH(px, py, CX, PILL_Y, 134, 44);',
    '  if (op > 0.02)',
    '    d = smin(d, sdRoundBox(px, py, CX, cy, hw, hh, r), k);',
    '  return d;',
    '};',
    'this.applyGlass(sdf, bounds);']}
];
function zgEsc(s){ return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function zgHi(line){
  const re = /(\/\/.*$)|(`[^`]*`|'[^']*')|\b(const|let|this|if|return)\b|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\()/g;
  let out = '', i = 0, m;
  while ((m = re.exec(line))){
    out += zgEsc(line.slice(i, m.index));
    out += `<span class="${m[1] ? 'zgcm' : m[2] ? 'zgsq' : m[3] ? 'zgkey' : m[4] ? 'zgnu' : 'zgfn'}">${zgEsc(m[0])}</span>`; i = re.lastIndex;
  }
  return out + zgEsc(line.slice(i));
}

/* ---------- 圖示 ---------- */
const zgSvg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ZG_I = {
  trash: zgSvg('<path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 12.5h9l1-12.5M10.3 10.5v6M13.7 10.5v6"/>', 2),
  cal: zgSvg('<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5V7"/>', 1.8),
  chk: zgSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6),
  plus: zgSvg('<path d="M12 5v14M5 12h14"/>', 2.2), minus: zgSvg('<path d="M5 12h14"/>', 2.4),
  link: zgSvg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 2),
  lock: zgSvg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>', 1.8),
  eye: zgSvg('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', 1.8),
  eyeoff: zgSvg('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path d="M4 20L20 4"/>', 1.8),
  l: zgSvg('<path d="M14.5 6l-6 6 6 6"/>', 2.2), r: zgSvg('<path d="M9.5 6l6 6-6 6"/>', 2.2)
};

/* ---------- 元件 HTML（舞台座標 325×287） ---------- */
const ZG_DAYS = [11, 12, 13, 14, 15, 16, 17];
const ZG_HTML = {
  swipe: () => `<div class="zgc zgsw"><div class="zgrow zgab" data-a="row"><i class="zgdot"></i><b>Draft: Q4 Design Spec</b><small>Swipe left to remove draft</small><em>2m</em></div>
<div class="zgtrash zgab">${ZG_I.trash}</div><div class="zgdel zgab"><b>Draft deleted</b><button data-a="undo">Undo</button></div></div>`,
  date: () => `<div class="zgc zgdt"><div class="zgdpill zgab" data-a="open">${ZG_I.cal}<span>Dec 12 → 18</span></div>
<div class="zgcal zgab"><div class="zgch"><b>December 2026</b><em class="zgrng">Dec 12</em></div><div class="zgwk">${'MTWTFSS'.split('').map(c => `<i>${c}</i>`).join('')}</div>
<div class="zgdays"><i class="zgsel"></i>${ZG_DAYS.map((d, i) => `<button data-a="day" data-i="${i}" style="left:${152 + (i - 3) * 37 - 16}px">${d}</button>`).join('')}</div></div>
<div class="zgbadge zgab" data-a="confirm">3 nights</div><div class="zgok zgab" data-a="reset">${ZG_I.chk}<span>Dec 12 – 17 · 6n</span></div></div>`,
  avatars: () => `<div class="zgc zgav"><div class="zgcap zgab">3 editors · Click + to invite</div>${['A', 'M', 'K', 'Z'].map((l, i) => `<div class="zgface zgab f${i}" data-a="stack"><i>${l}</i></div>`).join('')}
<div class="zgplus zgab" data-a="plus">${ZG_I.plus}</div>${['Alex', 'Maya', 'Kai', 'Zoe'].map((n, i) => `<span class="zgnm zgab n${i}">${n}</span>`).join('')}</div>`,
  format: () => `<div class="zgc zgfm"><div class="zgtools zgab"><button data-a="bold" class="zgb">B</button><button data-a="it" class="zgi">I</button><button data-a="un" class="zgu">U</button><i class="zgsep"></i><button data-a="link" class="zglk">${ZG_I.link}</button><button data-a="ai" class="zgai">✦AI</button></div>
<div class="zgurl zgab"><span class="zgpre">https://</span><span class="zgtyp"></span><i class="zgcar"></i><i class="zgring"></i></div><div class="zgorb zgab" data-a="apply">${ZG_I.chk}</div>
<div class="zgapp zgab" data-a="reset">${ZG_I.chk}<span>Link applied</span></div><div class="zgchip zgab">Smoked Optical Glass</div></div>`,
  stepper: () => `<div class="zgc zgsp">${[0, 1, 2].map(i => `<div class="zgnode zgab s${i}" data-a="node" data-i="${i}"><b>${i + 1}</b>${ZG_I.chk}</div>`).join('')}
<i class="zgdash zgab d0"></i><i class="zgdash zgab d1"></i>${['Plan', 'Pay', 'Done'].map((n, i) => `<span class="zglab zgab l${i}">${n}</span>`).join('')}<div class="zgdone zgab" data-a="reset">${ZG_I.chk}<span>Order confirmed</span></div></div>`,
  password: () => `<div class="zgc zgpw"><div class="zgin zgab" data-a="focus"><i class="zglock">${ZG_I.lock}</i><span class="zgph">Enter password</span><span class="zgdots"></span><span class="zgclear"></span><i class="zgcar"></i><button class="zgeye" data-a="eye">${ZG_I.eyeoff}</button><i class="zgwave"></i></div>
<div class="zgstr zgab">Strong · 128-bit</div></div>`,
  counter: () => `<div class="zgc zgct"><div class="zgtl zgab">Team seats · $29/mo</div><div class="zgpill zgab"><i class="zgwarm"></i><button class="zgmn" data-a="minus">${ZG_I.minus}</button><span class="zgnum"><b>1</b></span><button class="zgpl" data-a="plus">${ZG_I.plus}</button></div>
<div class="zgbead zgab">+1</div><div class="zgsum zgab">1 seat · $29/mo</div></div>`,
  pages: () => `<div class="zgc zgpg2"><div class="zgbar zgab"><button data-a="prev" class="zgch2">${ZG_I.l}</button>${[1, 2, 3, 4, 5].map(n => `<button data-a="pg" data-n="${n}" class="zgn">${n}</button>`).join('')}<button data-a="next" class="zgch2">${ZG_I.r}</button></div>
<i class="zglens zgab"></i><div class="zgtip zgab">Page 1 / 12</div><div class="zgshow zgab">Showing 1 – 20 of 240</div></div>`,
  hover: () => `<div class="zgc zghv"><div class="zgcard zgab"><div class="zgct1"><i class="zgbig">A</i><div><b>Alex Rivera</b><small>Design Eng · Pro</small></div><button class="zgfol" data-a="follow">Follow</button></div><hr><div class="zgct2"><span><b>12.4k</b> followers</span><em>halo.studio</em></div></div>
<div class="zgmen zgab" data-a="pill"><i>A</i><span>@alex</span></div></div>`
};
const zgAt = (el, x, y, o) => { el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) translate(-50%,-50%)${o ? ' ' + o : ''}`; };

/* ---------- 控制器 ---------- */
function zgCtl(k, el, api){
  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)], CX = ZG.CX;
  const C = {prims: () => [], step: () => false, reset(){}, preset(){}, auto: async () => {}, act(){}, drawDom(){}};
  const go = () => api.kick();
  if (k === 'swipe'){
    const CY = 150, S = {drag: zgSp(0, 260, 22), del: zgSp(0, 170, 17), dragging: false};
    const row = $('.zgrow'), tr = $('.zgtrash'), dl = $('.zgdel');
    C.geo = () => {
      const dr = zgCl(S.drag.x, 0, 1.08), del = zgCl(S.del.x, 0, 1.05), ds = zgSS(dr);
      const rowX = zgL(CX - dr * 54, CX, del), rowW = zgL(250, 170, del), rowH = zgL(54, 46, del);
      const orbR = zgL(8, 27, ds) * (1 - zgCl(del)), orbX = rowX + rowW / 2 - 10 + ds * 40, kk = zgL(32, 12, zgSS(zgSeg(dr, .25, .92)));
      return {rowX, rowW, rowH, orbR, orbX, kk, del, dr};
    };
    C.prims = () => { const g = C.geo(), p = [zgCap(g.rowX, CY, g.rowW, g.rowH, 0, zgMixC(ZG_SMOKE, ZG_CRIM, g.del))]; if (g.orbR > 2.5) p.push(zgC(g.orbX, CY, g.orbR, g.kk, zgMixC(zgMixC(ZG_SMOKE, ZG_CRIM, g.del), ZG_CRIM, zgSeg(g.dr, .05, .45)))); return p; };
    C.drawDom = () => {
      const g = C.geo(); zgAt(row, g.rowX, CY); row.style.opacity = 1 - zgSeg(g.del, 0, .45);
      zgAt(tr, g.orbX, CY, `scale(${zgCl(g.orbR / 27).toFixed(3)})`); tr.style.opacity = zgSeg(g.dr, .45, .85) * (1 - zgCl(g.del * 3));
      zgAt(dl, CX, CY); dl.style.opacity = zgSeg(g.del, .55, 1); dl.style.pointerEvents = g.del > .8 ? 'auto' : 'none';
    };
    C.step = dt => { const a = S.dragging ? false : zgStep(S.drag, dt), b = zgStep(S.del, dt); return a || b; };
    C.reset = () => { S.drag = zgSp(0, 260, 22); S.del = zgSp(0, 170, 17); S.dragging = false; };
    C.preset = C.reset;
    C.setDrag = v => { S.drag.x = S.drag.t = zgCl(v, 0, 1.08); S.drag.v = 0; go(); };
    C.release = () => { S.dragging = false; if (S.drag.x > .72){ S.drag.t = 1; S.del.t = 1; S.del.v = .5; api.hl(); setTimeout(() => api.bubbles(CX + 70, CY - 30, '#fb7185'), 260); } else S.drag.t = 0; go(); };
    C.act = a => { if (a === 'undo'){ S.del.t = 0; S.drag.t = 0; go(); } };
    let x0 = 0;
    row.addEventListener('pointerdown', e => { if (api.thumb || S.del.t > .5) return; e.preventDefault(); row.setPointerCapture && row.setPointerCapture(e.pointerId); x0 = e.clientX; S.dragging = true; api.hl();
      const mv = ev => C.setDrag((x0 - ev.clientX) / api.unit() / 90), up = () => { row.removeEventListener('pointermove', mv); row.removeEventListener('pointerup', up); row.removeEventListener('pointercancel', up); C.release(); };
      row.addEventListener('pointermove', mv); row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up); });
    C.auto = async A => { await A.w(700); await A.drag([CX + 20, CY], [CX - 80, CY], 900, (x) => { S.dragging = true; C.setDrag((CX + 20 - x) / 90); }); C.release(); await A.w(2400); };
  }
  if (k === 'date'){
    const CY = 158, S = {hw: zgSp(92, 210, 19), hh: zgSp(26, 210, 19), badge: zgSp(0, 200, 16), ok: zgSp(0, 190, 18), st: 0, a: -1, b: -1};
    const pill = $('.zgdpill'), cal = $('.zgcal'), bd = $('.zgbadge'), okp = $('.zgok'), sel = $('.zgsel'), rng = $('.zgrng'), days = $$('.zgdays button');
    const colX = i => CX + (i - 3) * 37;
    const RS = {x: zgSp(colX(1), 300, 26), w: zgSp(32, 300, 26)};
    C.geo = () => { const o = zgCl(S.ok.x, 0, 1.05); return {hw: zgL(S.hw.x, 102, o), hh: zgL(S.hh.x, 24, o), o, bg: zgCl(S.badge.x, 0, 1.1) * (1 - zgCl(o * 2))}; };
    C.prims = () => {
      const g = C.geo(), open = zgSeg(S.hw.x, 92, 152), r = zgL(26, 22, open) * (1 - g.o) + 24 * g.o, p = [zgBox(CX, CY, g.hw, g.hh, r, 0, zgMixC(ZG_SMOKE, ZG_INDIGO, g.o))];
      if (g.bg > .02){ const by = zgL(CY - g.hh + 12, CY - 74, g.bg); p.push(zgCap(CX, by, 84 * zgL(.6, 1, zgCl(g.bg)), 30, zgL(26, 20, zgSS(g.bg)))); }
      return p;
    };
    C.drawDom = () => {
      const g = C.geo(), open = zgSeg(S.hw.x, 92, 152);
      zgAt(pill, CX, CY); pill.style.opacity = (1 - zgSeg(open, 0, .35)) * (1 - g.o);
      zgAt(cal, CX, CY, `scale(${zgL(.8, 1, open).toFixed(3)})`); cal.style.opacity = zgSeg(open, .45, 1) * (1 - zgCl(g.o * 2.5)); cal.style.pointerEvents = S.st === 1 ? 'auto' : 'none';
      zgAt(bd, CX, zgL(CY - g.hh + 12, CY - 74, g.bg)); bd.style.opacity = zgSeg(g.bg, .55, 1);
      zgAt(okp, CX, CY); okp.style.opacity = zgSeg(g.o, .5, 1);
      sel.style.transform = `translateX(${(RS.x.x - CX + 152 - RS.w.x / 2).toFixed(2)}px)`; sel.style.width = RS.w.x.toFixed(2) + 'px'; sel.style.opacity = S.a >= 0 ? 1 : 0;
      days.forEach((d, i) => d.classList.toggle('on', S.a >= 0 && i >= S.a && i <= (S.b >= 0 ? S.b : S.a)));
    };
    C.step = dt => { let a = false; [S.hw, S.hh, S.badge, S.ok, RS.x, RS.w].forEach(s => { a = zgStep(s, dt) || a; }); return a; };
    const txt = () => { const n = S.b >= 0 ? S.b - S.a + 1 : 0; rng.textContent = S.a < 0 ? 'Dec 12' : S.b < 0 ? `Dec ${ZG_DAYS[S.a]}` : `Dec ${ZG_DAYS[S.a]} – ${ZG_DAYS[S.b]}`; bd.textContent = `${n} nights`; okp.querySelector('span').textContent = `Dec ${ZG_DAYS[S.a]} – ${ZG_DAYS[Math.max(S.a, S.b)]} · ${n}n`; };
    const place = () => { const b = S.b >= 0 ? S.b : S.a; RS.x.t = (colX(S.a) + colX(b)) / 2; RS.w.t = colX(b) - colX(S.a) + 34; txt(); go(); };
    C.reset = () => { S.hw = zgSp(92, 210, 19); S.hh = zgSp(26, 210, 19); S.badge = zgSp(0, 200, 16); S.ok = zgSp(0, 190, 18); S.st = 0; S.a = S.b = -1; RS.x = zgSp(colX(1), 300, 26); RS.w = zgSp(34, 300, 26); txt(); };
    C.preset = () => { C.reset(); S.hw.x = S.hw.t = 152; S.hh.x = S.hh.t = 58; S.st = 1; S.a = 1; RS.x.x = RS.x.t = colX(1); txt(); };
    C.act = (a, b) => {
      if (a === 'open' && S.st === 0){ S.st = 1; S.hw.t = 152; S.hh.t = 58; S.hw.v = 60; api.hl(); go(); }
      if (a === 'day' && S.st === 1){ const i = +b.dataset.i; if (S.a < 0 || i < S.a || (S.b >= 0 && i === S.a)){ S.a = i; S.b = -1; S.badge.t = 0; } else if (i > S.a){ S.b = i; S.badge.t = 1; S.badge.v = 2; } place(); api.hl(); }
      if (a === 'confirm' && S.b >= 0){ S.st = 2; S.ok.t = 1; S.ok.v = 1.2; api.hl(); go(); setTimeout(() => api.bubbles(CX + 80, CY - 34, '#a5b4fc'), 320); }
      if (a === 'reset' && S.st === 2){ C.reset(); go(); }
    };
    C.auto = async A => {
      await A.w(700); await A.tap(pill, 'open'); await A.w(900); await A.tap(days[1], 'day'); await A.w(650); await A.tap(days[3], 'day'); await A.w(800);
      await A.tap(days[6], 'day'); await A.w(1100); await A.tap(bd, 'confirm'); await A.w(2300);
    };
  }
  if (k === 'avatars'){
    const CY = 150, S = {fan: zgSp(0, 170, 17), nw: zgSp(0, 120, 14), n: 3, msg: 0};
    const faces = $$('.zgface'), plus = $('.zgplus'), names = $$('.zgnm'), cap = $('.zgcap');
    C.geo = () => {
      const fan = zgCl(S.fan.x, 0, 1.1), step = zgL(33, 62, fan), nw = zgCl(S.nw.x), m = 3 + nw + 1, xs = [];
      for (let i = 0; i < 5; i++) xs.push(CX + (i - (m - 1) / 2) * step);
      return {fan, step, nw, xs, kk: zgL(18, 22, fan) * (1 - fan * .45)};
    };
    C.prims = () => {
      const g = C.geo(), p = [], plusX = g.xs[3 + (S.n > 3 ? 1 : 0)] + (S.n > 3 ? 0 : g.nw * g.step);
      for (let i = 0; i < 3; i++) p.push(zgC(g.xs[i], CY, 25, i ? g.kk : 0));
      if (S.n > 3 || g.nw > .01){ const tx = g.xs[3], newY = CY - Math.sin(g.nw * Math.PI) * 18, r = zgL(8, 25, g.nw), x = zgL(plusX, tx, zgOC(g.nw)); p.push(zgC(x, newY, r, 22)); }
      p.push(zgC(S.n > 3 ? g.xs[4] : plusX, CY, zgL(17, 20, g.fan), 14));
      return p;
    };
    C.drawDom = () => {
      const g = C.geo(), plusX = S.n > 3 ? g.xs[4] : g.xs[3] + g.nw * g.step;
      faces.forEach((f, i) => {
        if (i < 3){ zgAt(f, g.xs[i], CY); f.style.opacity = 1; }
        else { const vis = S.n > 3 || g.nw > .01; const newY = CY - Math.sin(g.nw * Math.PI) * 18; zgAt(f, zgL(g.xs[3] + g.step, g.xs[3], zgOC(g.nw)), newY, `scale(${zgL(.3, 1, g.nw).toFixed(3)})`); f.style.opacity = vis ? zgSeg(g.nw, .2, .7) : 0; }
      });
      zgAt(plus, plusX, CY, `scale(${zgL(.85, 1, g.fan).toFixed(3)})`);
      names.forEach((n, i) => { zgAt(n, g.xs[i], CY + 42); n.style.opacity = i < 3 + (S.n > 3 ? 1 : 0) ? zgSeg(g.fan, .5, 1) : 0; });
      zgAt(cap, CX, CY - 52);
    };
    const msg = m => { cap.textContent = ['3 editors · Click + to invite', 'Zoe joined · 4 editors', '4 editors online'][m]; cap.className = 'zgcap zgab' + (m ? ' zgg' : ''); };
    C.step = dt => { const a = zgStep(S.fan, dt), b = zgStep(S.nw, dt); return a || b; };
    C.reset = () => { S.fan = zgSp(0, 170, 17); S.nw = zgSp(0, 120, 14); S.n = 3; msg(0); };
    C.preset = () => { C.reset(); S.fan.x = S.fan.t = 1; };
    C.act = a => {
      if (a === 'stack'){ S.fan.t = S.fan.t > .5 ? 0 : 1; S.fan.v = S.fan.t ? 1.5 : -1.5; if (!S.fan.t && S.n > 3) msg(2); else if (S.fan.t && S.n > 3) msg(1); api.hl(); go(); }
      if (a === 'plus'){
        if (S.fan.t < .5){ S.fan.t = 1; go(); return; }
        if (S.n > 3) return; S.n = 4; S.nw.x = 0; S.nw.t = 1; msg(1); api.hl(); go(); setTimeout(() => { const g = C.geo(); api.bubbles(g.xs[3] + 22, CY - 30, '#6ee7b7'); }, 380);
      }
    };
    C.auto = async A => {
      await A.w(700); await A.tap(faces[1], 'stack'); await A.w(1100); await A.tap(plus, 'plus'); await A.w(1600);
      await A.tap(faces[1], 'stack'); S.n > 3 && msg(2); await A.w(1800);
    };
  }
  if (k === 'format'){
    const Y = 132, S = {orb: zgSp(0, 200, 17), ap: zgSp(0, 180, 18), mode: zgSp(0, 260, 24), m: 0, txt: '', bold: false};
    const URL = 'glasslab.dev/onyx', tools = $('.zgtools'), url = $('.zgurl'), typ = $('.zgtyp'), orb = $('.zgorb'), app = $('.zgapp'), chip = $('.zgchip'), bb = $('.zgb'), ring = $('.zgring');
    let tt = 0;
    C.geo = () => { const o = zgCl(S.orb.x, 0, 1.08), ap = zgCl(S.ap.x, 0, 1.05), w = zgL(248, 196, zgCl(ap)), barCx = zgL(CX - o * 24, CX, ap); return {o, ap, w, barCx, orbX: zgL(barCx + w * .5 - 24, CX + 136, o), kk: zgL(30, 14, zgSS(zgSeg(o, .25, .92)))}; };
    C.prims = () => { const g = C.geo(), col = zgMixC(ZG_SMOKE, ZG_PURPLE, g.ap), p = [zgCap(g.barCx, Y, g.w, 52, 0, col)]; if (g.o > .02) p.push(zgC(g.orbX, Y, 24 * zgL(.4, 1, zgCl(g.o)), g.kk, col)); return p; };
    C.drawDom = () => {
      const g = C.geo(), md = zgCl(S.mode.x);
      zgAt(tools, g.barCx, Y); tools.style.opacity = 1 - md; tools.style.pointerEvents = S.m === 0 ? 'auto' : 'none';
      zgAt(url, g.barCx, Y); url.style.opacity = md * (1 - zgCl(g.ap * 3)); ring.style.opacity = S.txt ? 0 : 1;
      zgAt(orb, g.orbX, Y, `scale(${zgCl(g.o).toFixed(3)})`); orb.style.opacity = zgSeg(g.o, .4, .9) * (1 - zgCl(g.ap * 3));
      zgAt(app, CX, Y); app.style.opacity = zgSeg(g.ap, .5, 1);
      zgAt(chip, CX, Y + 56); chip.classList.toggle('lk', S.m === 3); chip.classList.toggle('bd', S.bold);
      typ.textContent = S.txt; bb.classList.toggle('on', S.bold);
    };
    C.step = dt => { let a = false; [S.orb, S.ap, S.mode].forEach(s => { a = zgStep(s, dt) || a; }); return a; };
    C.reset = () => { clearInterval(tt); S.orb = zgSp(0, 200, 17); S.ap = zgSp(0, 180, 18); S.mode = zgSp(0, 260, 24); S.m = 0; S.txt = ''; S.bold = false; };
    C.preset = C.reset;
    C.act = a => {
      if (a === 'bold' && S.m === 0){ S.bold = !S.bold; go(); }
      if (a === 'link' && S.m === 0){
        S.m = 1; S.mode.t = 1; api.hl(); go(); let i = 0; clearInterval(tt);
        setTimeout(() => { tt = setInterval(() => { i++; S.txt = URL.slice(0, i); if (i === 3){ S.orb.t = 1; S.orb.v = 2; } C.drawDom(); go(); if (i >= URL.length){ clearInterval(tt); S.m = 2; } }, 85); }, 450);
      }
      if (a === 'apply' && S.m >= 1 && S.txt){ clearInterval(tt); S.txt = URL; S.m = 3; S.ap.t = 1; S.orb.t = 0; api.hl(); go(); setTimeout(() => api.bubbles(CX + 82, Y - 30, '#c4b5fd'), 300); }
      if (a === 'reset' && S.m === 3){ C.reset(); go(); }
    };
    C.auto = async A => { await A.w(700); await A.tap(bb, 'bold'); await A.w(700); await A.tap($('.zglk'), 'link'); await A.w(450 + URL.length * 85 + 500); await A.tap(orb, 'apply'); await A.w(2300); };
  }
  if (k === 'stepper'){
    const Y = 128, R = 28, S = {b1: zgSp(0, 90, 13), b2: zgSp(0, 90, 13), fuse: zgSp(0, 120, 16), st: 0};
    const nodes = $$('.zgnode'), dashes = $$('.zgdash'), labs = $$('.zglab'), done = $('.zgdone');
    C.geo = () => { const f = zgCl(S.fuse.x, 0, 1.05), span = zgL(110, 86, zgCl(f)); return {f, span, N: [CX - span, CX, CX + span]}; };
    const bridge = (p, a, b, t, col, f) => { if (t < .005) return; const e = zgOC(t), dx = zgL(a, b, e), bw = Math.max(16, (dx - a)), bx = a + bw / 2; p.push(zgCap(bx, Y, bw + 10, zgL(14, 22, zgSS(f)), 22, col)); p.push(zgC(dx, Y, zgL(10, R, zgSeg(t, .75, 1)) * zgL(1, .45, zgSS(f)), 22, col)); };
    C.prims = () => {
      const g = C.geo(), b1 = zgCl(S.b1.x), b2 = zgCl(S.b2.x), c1 = zgMixC(ZG_SMOKE, ZG_GREEN, zgSeg(b1, .8, 1)), c2 = zgMixC(ZG_SMOKE, ZG_GREEN, zgSeg(b2, .8, 1));
      const rr = zgL(R, 13, zgSS(g.f)), p = [zgC(g.N[0], Y, rr, 0, ZG_GREEN), zgC(g.N[1], Y, rr, 0, c1), zgC(g.N[2], Y, rr, 0, c2)];
      bridge(p, g.N[0], g.N[1], b1, ZG_GREEN, g.f); bridge(p, g.N[1], g.N[2], b2, ZG_GREEN, g.f);
      if (g.f > .01) p.push(zgCap(CX, Y, zgL(40, 249, zgOC(g.f)), zgL(40, 55, zgOC(g.f)), zgL(22, 8, zgSS(g.f)), ZG_GREEN));
      return p;
    };
    C.drawDom = () => {
      const g = C.geo(), b = [1, zgCl(S.b1.x), zgCl(S.b2.x)], fo = 1 - zgSeg(g.f, 0, .4);
      nodes.forEach((n, i) => { zgAt(n, g.N[i], Y); const dn = i === 0 ? S.st >= 1 || true : b[i] > .95 && S.st > i; n.classList.toggle('dn', i === 0 ? true : b[i] > .95); n.classList.toggle('cur', i === S.st + 1 || (i === 1 && S.st === 0)); n.style.opacity = fo; });
      dashes.forEach((d, i) => { zgAt(d, (g.N[i] + g.N[i + 1]) / 2, Y); d.style.width = (g.span - 2 * R - 8) + 'px'; d.style.opacity = (b[i + 1] < .02 ? 1 : 0) * fo; });
      labs.forEach((l, i) => { zgAt(l, g.N[i], Y + 46); l.className = 'zglab zgab l' + i + (i === 0 || b[i] > .95 ? ' zgg' : i === S.st + 1 ? ' zgw' : ''); l.style.opacity = fo; });
      zgAt(done, CX, Y); done.style.opacity = zgSeg(g.f, .55, 1);
    };
    C.step = dt => { let a = false; [S.b1, S.b2, S.fuse].forEach(s => { a = zgStep(s, dt) || a; }); return a; };
    C.reset = () => { S.b1 = zgSp(0, 90, 13); S.b2 = zgSp(0, 90, 13); S.fuse = zgSp(0, 120, 16); S.st = 0; };
    C.preset = () => { C.reset(); S.b1.x = S.b1.t = 1; S.st = 1; };
    C.act = (a, el) => {
      if (a === 'node'){ const i = +el.dataset.i;
        if (i === 1 && S.st === 0){ S.st = 1; S.b1.t = 1; api.hl(); go(); }
        else if (i === 2 && S.st === 1){ S.st = 2; S.b2.t = 1; api.hl(); go(); setTimeout(() => { if (S.st === 2){ S.st = 3; S.fuse.t = 1; go(); setTimeout(() => api.bubbles(CX + 100, Y - 32, '#6ee7b7'), 300); } }, 1100); }
      }
      if (a === 'reset' && S.st === 3){ C.reset(); go(); }
    };
    C.auto = async A => { await A.w(700); await A.tap(nodes[1], 'node'); await A.w(1300); await A.tap(nodes[2], 'node'); await A.w(3200); };
  }
  if (k === 'password'){
    const Y = 120, PW = 'onyx-60fps!', S = {n: 0, eye: 0, eyeOn: false, fuse: zgSp(0, 120, 15), lit: [zgSp(0, 260, 20), zgSp(0, 260, 20), zgSp(0, 260, 20)], wave: 0, focus: false};
    const inp = $('.zgin'), ph = $('.zgph'), dots = $('.zgdots'), clr = $('.zgclear'), car = $('.zgcar'), eyeB = $('.zgeye'), wave = $('.zgwave'), str = $('.zgstr');
    let tt = 0, eyeT0 = 0, eyeAnim = false;
    C.geo = () => { const f = zgCl(S.fuse.x, 0, 1.05); return {f, spread: zgL(56, 36, zgIOC(f)), kF: zgL(0, 26, zgSS(zgSeg(f, .1, .85))) * (1 - .8 * zgSS(zgSeg(f, .55, 1))), bulge: Math.sin(zgCl(S.eye) * Math.PI)}; };
    C.prims = () => {
      const g = C.geo(), ex = CX + 118, p = [];
      const ys = 172, lw = zgL(32, 66, zgCl(g.f)), lh = zgL(13, 26, zgCl(g.f));
      for (let i = 0; i < 3; i++){ const L = zgCl(S.lit[i].x); if (L < .01 && g.f < .01) continue; p.push(zgCap(CX + (i - 1) * g.spread, ys, lw * zgL(.4, 1, L), lh * zgL(.5, 1, L), p.length ? g.kF : 0, ZG_GREEN)); }
      p.push(zgCap(CX, Y, 297, 55, 0));
      if (g.bulge > .01) p.push(zgC(ex, Y - g.bulge * 10, 16 + g.bulge * 18, 22, ZG_TEAL, {m: 2, w: g.bulge * .9}));
      return p;
    };
    C.drawDom = () => {
      const g = C.geo(); zgAt(inp, CX, Y); zgAt(str, CX, 172); str.style.opacity = zgSeg(g.f, .6, 1);
      ph.style.opacity = S.n ? 0 : 1; dots.textContent = '•'.repeat(S.n); clr.textContent = PW.slice(0, S.n);
      inp.classList.toggle('rev', S.eyeOn); car.style.opacity = S.focus ? 1 : 0;
      eyeB.innerHTML = S.eyeOn ? ZG_I.eye : ZG_I.eyeoff;
      wave.style.transform = `translate(-50%,-50%) scale(${(S.wave * 2.4).toFixed(3)})`; wave.style.opacity = S.wave > 0 && S.wave < 1 ? (1 - S.wave) * .9 : 0;
    };
    C.step = dt => {
      let a = zgStep(S.fuse, dt); S.lit.forEach(s => { a = zgStep(s, dt) || a; });
      if (eyeAnim){ const t = (performance.now() - eyeT0) / 750; S.eye = zgCl(t); S.wave = zgCl(t * 1.1); if (t >= 1.1){ eyeAnim = false; S.eye = 0; S.wave = 0; } a = true; }
      return a;
    };
    const lvl = () => { const n = S.n; [n >= 1, n >= 5, n >= 9].forEach((on, i) => { if (on && !S.lit[i].t){ S.lit[i].t = 1; S.lit[i].v = 3; } }); if (n >= PW.length && !S.fuse.t){ setTimeout(() => { S.fuse.t = 1; go(); setTimeout(() => api.bubbles(CX + 52, 152, '#6ee7b7'), 350); }, 250); } };
    C.reset = () => { clearInterval(tt); S.n = 0; S.eye = 0; S.eyeOn = false; S.wave = 0; S.focus = false; eyeAnim = false; S.fuse = zgSp(0, 120, 15); S.lit = [0, 1, 2].map(() => zgSp(0, 260, 20)); };
    C.preset = () => { C.reset(); S.n = PW.length; S.lit.forEach(s => { s.x = s.t = 1; }); S.fuse.x = S.fuse.t = 1; };
    C.act = a => {
      if (a === 'focus' && !S.focus){ S.focus = true; api.hl(); go(); if (S.n < PW.length){ clearInterval(tt); tt = setInterval(() => { S.n++; lvl(); C.drawDom(); go(); if (S.n >= PW.length) clearInterval(tt); }, 120); } }
      if (a === 'eye'){ S.eyeOn = !S.eyeOn; eyeT0 = performance.now(); eyeAnim = true; api.hl(); go(); }
    };
    C.auto = async A => { await A.w(700); await A.tap(inp, 'focus', {x: .35}); await A.w(PW.length * 120 + 900); await A.tap(eyeB, 'eye'); await A.w(2200); };
  }
  if (k === 'counter'){
    const Y = 138, S = {pull: zgSp(0, 260, 13), v: 1, stepT: 9, dir: 1, glow: 0, glowDir: 1};
    const pill = $('.zgpill'), num = $('.zgnum'), bead = $('.zgbead'), sum = $('.zgsum'), warm = $('.zgwarm'), tl = $('.zgtl'), pl = $('.zgpl'), mn = $('.zgmn');
    C.geo = () => { const dm = Math.sin(zgCl(S.stepT / .44) * Math.PI) * (S.stepT < .44 ? 1 : 0), pull = S.pull.x; return {dm, pillW: 192 + Math.abs(pull) * .85, pillCx: CX + pull * .45, beadX: CX + S.dir * zgL(84, 128, dm), beadR: zgL(8, 21, dm)}; };
    C.prims = () => { const g = C.geo(), p = [zgCap(g.pillCx, Y, g.pillW, 60)]; if (g.dm > .03) p.push(zgC(g.beadX, Y, g.beadR, 22)); return p; };
    C.drawDom = () => {
      const g = C.geo(); zgAt(pill, g.pillCx, Y); pill.style.width = g.pillW + 'px'; zgAt(tl, CX, Y - 58); zgAt(sum, CX, Y + 56);
      zgAt(bead, g.beadX, Y, `scale(${zgL(.5, 1, g.dm).toFixed(3)})`); bead.style.opacity = g.dm > .25 ? zgSeg(g.dm, .25, .7) : 0; bead.textContent = S.dir > 0 ? '+1' : '−1'; bead.classList.toggle('neg', S.dir < 0);
      warm.style.opacity = S.glow.toFixed(3); warm.style.left = S.glowDir > 0 ? '58%' : '-6%';
      sum.textContent = `${S.v} seat${S.v > 1 ? 's' : ''} · $${S.v * 29}/mo`;
      pl.classList.toggle('hot', S.glow > .1 && S.glowDir > 0); mn.classList.toggle('hot', S.glow > .1 && S.glowDir < 0);
    };
    C.step = dt => { let a = zgStep(S.pull, dt); if (S.stepT < .6){ S.stepT += dt; a = true; } if (S.glow > 0){ S.glow = Math.max(0, S.glow - dt * 1.1); a = true; } return a; };
    const roll = (v, dir) => { const o = num.querySelector('b'), n = document.createElement('b'); n.textContent = v; n.className = dir > 0 ? 'in' : 'in2'; o.className = dir > 0 ? 'out' : 'out2'; num.appendChild(n); setTimeout(() => o.remove(), 320); };
    C.reset = () => { S.pull = zgSp(0, 260, 13); S.v = 1; S.stepT = 9; S.glow = 0; num.innerHTML = '<b>1</b>'; };
    C.preset = () => { C.reset(); S.v = 4; num.innerHTML = '<b>4</b>'; };
    C.act = a => {
      const d = a === 'plus' ? 1 : a === 'minus' ? -1 : 0; if (!d) return; const nv = zgCl(S.v + d, 1, 99); if (nv === S.v){ S.pull.v += d * 40; go(); return; }
      S.v = nv; S.dir = d; S.stepT = 0; S.glow = 1; S.glowDir = d; S.pull.v += d * 120; roll(nv, d); api.hl(); go();
      setTimeout(() => api.bubbles(CX + d * 96, Y - 34, '#fdba74'), 160);
    };
    C.auto = async A => { await A.w(700); for (let i = 0; i < 3; i++){ await A.tap(pl, 'plus'); await A.w(800); } await A.tap(mn, 'minus'); await A.w(1800); };
  }
  if (k === 'pages'){
    const Y = 140, NX = n => CX - 92 + (n - 1) * 46.2, S = {lead: zgSp(NX(1), 320, 26), trail: zgSp(NX(1), 110, 17), tip: zgSp(0, 200, 17), p: 1};
    const tip = $('.zgtip'), lens = $('.zglens'), show = $('.zgshow'), bar = $('.zgbar'), btns = $$('.zgn');
    let hide = 0;
    C.geo = () => { const a = S.lead.x, b = S.trail.x, mx = (a + b) / 2, sw = Math.abs(a - b) + 40, t = zgCl(S.tip.x, 0, 1.1); return {mx, sw, t, tipY: zgL(Y - 12, Y - 47, t), tipK: zgL(28, 22, zgSS(t))}; };
    C.prims = () => { const g = C.geo(), p = [zgCap(CX, Y, 294, 54), zgCap(g.mx, Y, g.sw, 40, 16, ZG_BLUE, {m: 2, w: .95})]; if (g.t > .02) p.push(zgCap(S.lead.x, g.tipY, zgL(40, 96, zgCl(g.t)), zgL(14, 30, zgCl(g.t)), g.tipK)); return p; };
    C.drawDom = () => {
      const g = C.geo(); zgAt(bar, CX, Y); zgAt(lens, g.mx, Y); lens.style.width = g.sw + 'px';
      zgAt(tip, S.lead.x, g.tipY); tip.style.opacity = zgSeg(g.t, .6, 1); tip.textContent = `Page ${S.p} / 12`;
      zgAt(show, CX, Y + 50); show.textContent = `Showing ${(S.p - 1) * 20 + 1} – ${S.p * 20} of 240`;
      btns.forEach((b, i) => b.classList.toggle('on', ((S.p - 1) % 5) === i));
    };
    C.step = dt => { let a = false; [S.lead, S.trail, S.tip].forEach(s => { a = zgStep(s, dt) || a; }); return a; };
    const goP = p => { p = zgCl(p, 1, 12); if (p === S.p) return; S.p = p; const x = NX(((p - 1) % 5) + 1); S.lead.t = x; S.trail.t = x; S.tip.t = 1; clearTimeout(hide); hide = setTimeout(() => { S.tip.t = 0; go(); }, 1500); api.hl(); go(); };
    C.reset = () => { clearTimeout(hide); S.lead = zgSp(NX(1), 320, 26); S.trail = zgSp(NX(1), 110, 17); S.tip = zgSp(0, 200, 17); S.p = 1; };
    C.preset = () => { C.reset(); S.p = 2; S.lead.x = S.lead.t = S.trail.x = S.trail.t = NX(2); };
    C.act = (a, el) => { if (a === 'pg') goP(+el.dataset.n + Math.floor((S.p - 1) / 5) * 5); if (a === 'prev') goP(S.p - 1); if (a === 'next') goP(S.p + 1); };
    C.auto = async A => { await A.w(700); await A.tap(btns[3], 'pg'); await A.w(1300); await A.tap(btns[1], 'pg'); await A.w(2600); };
  }
  if (k === 'hover'){
    const PY = 224, CARD_Y = 136, S = {op: zgSp(0, 160, 17), fol: false, in: false};
    const card = $('.zgcard'), men = $('.zgmen'), fol = $('.zgfol');
    let lt = 0;
    C.geo = () => { const op = zgCl(S.op.x, 0, 1.06), e = zgOC(op); return {op, cy: zgL(PY - 10, CARD_Y, e), hw: zgL(54, 136, e), hh: zgL(14, 57, e), kk: zgL(34, 24, zgSS(zgSeg(op, .25, .92)))}; };
    C.prims = () => { const g = C.geo(), p = [zgCap(CX, PY, 134, 44)]; if (g.op > .02) p.push(zgBox(CX, g.cy, g.hw, g.hh, 22, g.kk)); return p; };
    C.drawDom = () => {
      const g = C.geo(); zgAt(men, CX, PY); zgAt(card, CX, g.cy, `scale(${zgL(.6, 1, zgOC(g.op)).toFixed(3)})`); card.style.opacity = zgSeg(g.op, .55, 1); card.style.pointerEvents = g.op > .8 ? 'auto' : 'none';
      fol.textContent = S.fol ? 'Following ✓' : 'Follow'; fol.classList.toggle('on', S.fol); men.querySelector('span').textContent = S.fol ? '@alex ✓' : '@alex';
    };
    C.step = dt => zgStep(S.op, dt);
    C.open = on => { clearTimeout(lt); if (on){ S.op.t = 1; S.op.v = .8; api.hl(); go(); } else lt = setTimeout(() => { S.op.t = 0; go(); }, 380); };
    C.reset = () => { clearTimeout(lt); S.op = zgSp(0, 160, 17); S.fol = false; };
    C.preset = () => { C.reset(); S.op.x = S.op.t = 1; };
    C.act = a => {
      if (a === 'pill') C.open(S.op.t < .5);
      if (a === 'follow'){ S.fol = !S.fol; go(); if (S.fol) api.bubbles(CX + 100, CARD_Y - 62, '#6ee7b7'); api.hl(); }
    };
    if (!api.thumb){
      [men, card].forEach(e => { e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') C.open(true); }); e.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') C.open(false); }); });
    }
    C.auto = async A => { await A.w(600); await A.move(men, .55); C.open(true); await A.w(1100); await A.tap(fol, 'follow'); await A.w(1500); await A.moveU(CX, 270); C.open(false); await A.w(1300); };
  }
  return C;
}

/* ---------- 外框 ---------- */
function zgHTML(name){
  return `<div class="zgx" role="img" aria-label="${name}"><div class="zgst"><div class="zgpg">
<div class="zgtop"><button class="zgback" data-zg="prev" aria-label="上一個"><svg viewBox="0 0 12 20"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<div class="zgdash2">${ZG_CD.map((c, i) => `<i data-go="${i}"></i>`).join('')}<i data-go="9"></i></div><h3 class="zgttl">${ZG_CD[0].title}</h3></div>
<div class="zgstage"><div class="zgsc"><canvas class="zgcv"></canvas><div class="zglayer"></div></div></div>
<div class="zgcode"><div class="zgchd"><span class="zgtl3"><i></i><i></i><i></i></span><i class="zgfd"></i><b class="zgfname">${ZG_CD[0].file}</b><em>60 fps · sdf</em></div><div class="zglines"></div></div>
<div class="zgall"><div class="zggrid">${ZG_CD.map((c, i) => `<div class="zgcell" role="button" tabindex="0" data-go="${i}"><div class="zgmini"><canvas></canvas><div class="zgml">${ZG_HTML[c.k]()}</div></div></div>`).join('')}</div><p class="zgfoot">Tap any <b>MODULE</b> to open it</p></div>
<div class="zgtap"><i></i></div>
</div></div><div class="zgbarx"><button data-zg="prev">‹ 上一個</button><button data-zg="next">下一個 ›</button><button data-zg="all">總覽</button><button data-zg="auto" class="on">自動示範</button></div></div>`;
}

let zgIO_ = null;
function initZgs(){
  if (!zgIO_ && 'IntersectionObserver' in window) zgIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.zgx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const st = x.querySelector('.zgst'), pg = x.querySelector('.zgpg'), cv = x.querySelector('.zgcv'), layer = x.querySelector('.zglayer'), lines = x.querySelector('.zglines'), ttl = x.querySelector('.zgttl'), fn = x.querySelector('.zgfname'), fd = x.querySelector('.zgfd'), tapEl = x.querySelector('.zgtap'), dash = [...x.querySelectorAll('.zgdash2 i')], codeBox = x.querySelector('.zgcode');
    const S = {i: -1, ctl: null, tok: 0, auto: true, raf: 0, last: 0, idle: 0, ppu: 1};
    const H0 = thumb ? 432 : ZG.H;
    let R = null; try { R = zgGL(cv); } catch (e){ R = null; }
    x.classList.toggle('nogl', !R);
    const scale = () => parseFloat(getComputedStyle(pg).getPropertyValue('--s')) || 1;
    function fit(){
      const s = Math.min(1.3, st.clientWidth / ZG.W); pg.style.setProperty('--s', s.toFixed(4)); st.style.height = (H0 * s).toFixed(1) + 'px';
      S.ppu = ZG.K * s * Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(ZG.SW * S.ppu); cv.height = Math.round(ZG.SH * S.ppu); draw();
    }
    function draw(){ if (!S.ctl) return; S.ctl.drawDom(); if (R) R.draw(S.ctl.prims(), S.ppu); }
    const api = {thumb, kick, unit: () => layer.getBoundingClientRect().width / ZG.SW,
      hl(){ codeBox.classList.add('act'); clearTimeout(api._h); api._h = setTimeout(() => codeBox.classList.remove('act'), 2600); },
      bubbles(bx, by, col){ for (let i = 0; i < 3; i++){ const b = document.createElement('i'); b.className = 'zgbub'; const r = [7, 4.5, 3.5][i]; b.style.cssText = `left:${bx + [0, -9, 8][i]}px;top:${by + [0, 7, 9][i]}px;width:${r * 2}px;height:${r * 2}px;--bc:${col};animation-delay:${i * 60}ms`; layer.appendChild(b); setTimeout(() => b.remove(), 1500); } }};
    function kick(){ if (S.raf) return; S.last = performance.now(); S.raf = requestAnimationFrame(loop); }
    function loop(now){
      const dt = Math.min(.034, (now - S.last) / 1000); S.last = now;
      const a = S.ctl ? S.ctl.step(dt) : false; draw();
      S.raf = a && x.isConnected ? requestAnimationFrame(loop) : 0;
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (zgIO_) zgIO_.observe(x);

    // 總覽小圖：同一個 WebGL 畫布輪流畫九個展示狀態，複製到各格的 2D 畫布
    function minis(){
      x.querySelectorAll('.zgcell').forEach((cell, i) => {
        const c = ZG_CD[i], ml = cell.querySelector('.zgml'), comp = ml.firstElementChild, mc = cell.querySelector('canvas');
        const ctl = zgCtl(c.k, comp, {thumb: true, kick(){}, hl(){}, bubbles(){}, unit: () => 1}); ctl.preset(); ctl.drawDom();
        if (!R) return;
        const ppu = 1.6; mc.width = Math.round(ZG.SW * ppu); mc.height = Math.round(ZG.SH * ppu);
        cv.width = mc.width; cv.height = mc.height; R.draw(ctl.prims(), ppu);
        mc.getContext('2d').drawImage(cv, 0, 0);
      });
      cv.width = Math.round(ZG.SW * S.ppu); cv.height = Math.round(ZG.SH * S.ppu);
    }
    minis();

    function show(i){
      x.classList.toggle('all', i === 9);
      dash.forEach((d, j) => d.classList.toggle('on', j === i));
      if (i === 9){ S.i = 9; ttl.textContent = 'Smoked Optical Glass'; S.ctl = null; return; }
      const c = ZG_CD[i]; S.i = i; ttl.textContent = c.title; fn.textContent = c.file; codeBox.style.setProperty('--zc', c.col); codeBox.classList.remove('act');
      lines.innerHTML = c.code.map((l, n) => `<div class="zgln${n + 1 >= c.hl[0] && n + 1 <= c.hl[1] ? ' hb' : ''}"><em>${n + 1}</em><span>${zgHi(l) || ' '}</span></div>`).join('');
      layer.innerHTML = ZG_HTML[c.k](); const comp = layer.firstElementChild;
      layer.classList.remove('in'); void layer.offsetWidth; layer.classList.add('in');
      const ctl = zgCtl(c.k, comp, api); ctl.reset(); S.ctl = ctl; draw();
      comp.addEventListener('click', e => { if (thumb) return; const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'row') return; e.stopPropagation(); ctl.act(b.dataset.a, b); });
    }
    function tapTo(cx, cy){ const Rr = pg.getBoundingClientRect(), s = scale(); tapEl.style.transform = `translate(${((cx - Rr.left) / s).toFixed(1)}px,${((cy - Rr.top) / s).toFixed(1)}px)`; }
    const uToClient = (ux, uy) => { const b = layer.getBoundingClientRect(), u = b.width / ZG.SW; return [b.left + ux * u, b.top + uy * u]; };
    const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === S.tok && S.auto) ? res() : rej(0), ms));
    function mkA(t){
      return {
        w: ms => wait(ms, t),
        async tap(el, a, o){ o = o || {}; const r = el.getBoundingClientRect(); tapEl.classList.add('on'); tapTo(r.left + r.width * (o.x == null ? .5 : o.x), r.top + r.height * (o.y == null ? .5 : o.y)); await wait(560, t); tapEl.classList.add('dn'); S.ctl.act(a, el); await wait(170, t); tapEl.classList.remove('dn'); },
        async move(el, yf){ const r = el.getBoundingClientRect(); tapEl.classList.add('on'); tapTo(r.left + r.width / 2, r.top + r.height * (yf || .5)); await wait(560, t); },
        async moveU(ux, uy){ const p = uToClient(ux, uy); tapTo(p[0], p[1]); await wait(560, t); },
        async drag(u0, u1, ms, fn){
          tapEl.classList.add('on'); let p = uToClient(u0[0], u0[1]); tapTo(p[0], p[1]); await wait(520, t); tapEl.classList.add('dn');
          const t0 = performance.now();
          await new Promise((res, rej) => { (function f(now){ if (t !== S.tok || !S.auto) return rej(0); const k = zgCl((now - t0) / ms), e = zgIOC(k), ux = zgL(u0[0], u1[0], e), uy = zgL(u0[1], u1[1], e); const q = uToClient(ux, uy); tapTo(q[0], q[1]); fn(ux, uy); if (k < 1) requestAnimationFrame(f); else res(); })(t0); });
          tapEl.classList.remove('dn');
        }
      };
    }
    async function run(){
      const t = ++S.tok;
      try {
        for (;;){
          while (x._vis === false) await wait(400, t);
          const i0 = S.i >= 9 || S.i < 0 ? 0 : S.i;
          for (let j = i0; j < 9; j++){ show(j); await wait(60, t); await S.ctl.auto(mkA(t)); tapEl.classList.remove('on'); await wait(250, t); }
          show(9); tapEl.classList.remove('on'); await wait(3600, t); S.i = 0;
        }
      } catch (e){ if (e !== 0) throw e; }
    }
    function setAuto(on){ S.auto = on; x.querySelector('[data-zg="auto"]').classList.toggle('on', on); if (!on){ S.tok++; tapEl.classList.remove('on', 'dn'); } else run(); }
    function touch(){ if (S.auto) setAuto(false); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected) setAuto(true); }, 16000); }
    pg.addEventListener('pointerdown', e => { if (e.isTrusted && !thumb) touch(); }, true);
    pg.addEventListener('click', e => { if (thumb) return; const g = e.target.closest('[data-go]'); if (g) show(+g.dataset.go); const b = e.target.closest('[data-zg="prev"]'); if (b) show(S.i <= 0 ? 9 : S.i - 1); });
    x.querySelectorAll('.zgbarx [data-zg]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.zg;
      if (k === 'auto'){ clearTimeout(S.idle); setAuto(!S.auto); return; }
      touch();
      if (k === 'prev') show(S.i <= 0 ? 9 : S.i - 1);
      if (k === 'next') show(S.i >= 9 ? 0 : S.i + 1);
      if (k === 'all') show(9);
    }));
    show(0); requestAnimationFrame(() => run());
  });
}
