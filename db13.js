/* DB-13 語音系統自檢頁：深藍黑的全螢幕待命畫面，正中一條橫貫全寬的發光「語音光波」（左青藍、中間淡青轉粉、右粉紫，
   由一條粗的亮芯＋十幾條細絲組成）。說出「System check」之後，畫面上方出現標題「System Check」、
   標題底下一條當進度條用的底線、小字「n of 13 checked」＋ Stop 膠囊；光波下方一條漸層細線，13 個檢查項目分三欄
   照「由左到右、由上到下」每 0.1 秒冒出一項（先暗字 → 小圓點 → 打勾變亮）。全部跑完後光波先收成一條直線，
   再全幅爆開（約 1.5 秒，中途背景左藍右紫泛光一下），最後標題換成「System clear」、小字「13 of 13 confirmed」＋ Dismiss，
   標題上方多一顆黃字膠囊「SPEAKING · TAP TO STOP」，光波左側跟著語音起伏。
   光波用 WebGL 片段著色器逐像素算：24 條絲（亮芯、爆發時才出現的第二條粗絲、22 條細絲）各自是幾個正弦波乘上高斯包絡的總和，
   每個像素對每條絲算「到曲線的距離」（垂直差除以 √(1+斜率²)），亮芯＝高斯白芯＋兩層勞侖茲光暈，細絲＝細高斯＋淡光暈，
   全部相加後用 1−exp(−x) 壓縮，所以重疊的地方會過曝成白、外圈才留顏色，跟原片鏡頭拍到的泛光一樣。背景漸層與爆發時的泛光也在同一支著色器裡。
   三組包絡（左側語音、右側運算、全幅爆發）各有一個權重，時間軸只改權重的目標值，實際值用指數趨近（約 0.1 秒），所以「收成直線 → 爆開」是連續的。
   細絲另外共用一個「開合波」（每條乘上自己的 −1…1 係數），所以整束會在節點收攏、節點之間張開成梭形，像扭轉的絲帶。
   不支援 WebGL 時退回 canvas 2D 描線＋一張低解析度複本加 CSS blur 當泛光。
   兩套版面共用同一份結構：預設是把元件放大的精簡版（390×430，手機上看得清楚），「原比例」是照原片量的 1180×940。
   原作清單裡的品牌字樣（Instagram、OpenAI）換成一般名稱。「模擬異常」「中文」「聲音」是示範另外加的。
   MO-17 語音光波絲帶用同一支著色器，只留光波（vcHTML(name, 'wave')）：上方按鈕直接切五種狀態（待命、運算、收成直線、爆發、說話）與暖色，沒人操作時自動輪播。
   對外：vcHTML(name, mode)、initVcs()。外觀在 style.css 的 .vcx。 */
const VC = {
  L: {c: {W: 390, H: 430, wy: 213, ka: .43, kl: .6}, w: {W: 1180, H: 940, wy: 460, ka: 1, kl: 1}, v: {W: 390, H: 236, wy: 118, ka: .43, kl: .6}},
  WV: [['idle', '待命', 2.6], ['think', '運算', 2.2], ['flat', '收成直線', .35], ['burst', '爆發', 1.6], ['flat', '', .3], ['speak', '說話', 3]],
  FAIL: 8,
  T: {sub0: .7, item0: 1, step: .1, dot: .07, ok: .17, spk: 2.9, rest: 2.4, idle: 2.6},
  OK: {flat1: [3.3, 3.5], burst: [3.5, 5], flash: 4.5, flat2: [5.45, 5.7], end: 7.05},
  BAD: {flat1: [2.9, 3.1], burst: null, flash: 4.1, flat2: null, end: 4.1}
};
const VC_TX = {
  en: {
    items: ['Errors since deploy', 'Agent roster', 'Deploy · version', 'Voice identity', 'PC bridge', 'Guard suite', 'Loops beating', 'Database', 'Calendar token', 'Mail in', 'Social token', 'Live agent · LLM', 'Voice out · credits'],
    t0: 'System Check', ok: 'System clear', bad: '1 issue found', start: 'Starting checks', chk: (n, m) => `${n} of ${m} checked`, cf: (n, m) => `${n} of ${m} confirmed`,
    stop: 'Stop', dis: 'Dismiss', chip: 'Speaking · tap to stop', cl: 'Standing by', cr: 'Mic on',
    sayOk: 'All clear. Thirteen of thirteen checks passed.', sayBad: 'One issue found. Calendar token needs attention.', lang: 'en-US'
  },
  zh: {
    items: ['部署後錯誤', '代理人名單', '部署版本', '語音身分', '電腦橋接', '防護測試', '排程心跳', '資料庫', '行事曆權杖', '收信', '社群權杖', '即時代理人・模型', '語音額度'],
    t0: '系統自檢', ok: '系統正常', bad: '發現 1 項異常', start: '開始檢查', chk: (n, m) => `已檢查 ${n}／${m}`, cf: (n, m) => `${n}／${m} 已確認`,
    stop: '停止', dis: '關閉', chip: '播報中・點一下停止', cl: '待命中', cr: '麥克風開啟',
    sayOk: '全部正常。十三項檢查全數通過。', sayBad: '發現一項異常。行事曆權杖需要處理。', lang: 'zh-TW'
  }
};
const VC_MARK = '<b class="vcm"><svg class="ok" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4l2.7 2.7L10 3.5"/></svg><svg class="no" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6"/></svg><i></i></b>';
let vcObs = null;
const vcCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function vcRng(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const VC_VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const VC_FS = `precision highp float;
uniform vec2 uRes;uniform float uT;uniform vec4 uW;uniform vec4 uLay;uniform vec4 uFx;uniform vec4 uS[24];uniform float uA[24];
const float TAU=6.2831853;
vec3 pal(float u){
  vec3 c3=mix(vec3(1.,.60,.74),vec3(1.,.78,.56),uLay.w),c4=mix(vec3(.78,.50,1.),vec3(1.,.48,.32),uLay.w),c5=mix(vec3(.46,.30,1.),vec3(1.,.25,.34),uLay.w);
  vec3 c=mix(vec3(.02,.36,1.),vec3(.03,.60,1.),smoothstep(0.,.30,u));
  c=mix(c,vec3(.40,.80,1.),smoothstep(.32,.44,u));c=mix(c,c3,smoothstep(.43,.54,u));c=mix(c,c4,smoothstep(.58,.82,u));c=mix(c,c5,smoothstep(.82,1.,u));return c;
}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=gl_FragCoord.xy;vec2 uv=vec2(p.x/uRes.x,1.-p.y/uRes.y);float u=uv.x;float yy=(uRes.y-p.y)-uLay.x;
  float r=length((uv-vec2(.5,.46))/vec2(1.2,.9));
  vec3 col=mix(vec3(.060,.074,.150),vec3(.041,.053,.106),smoothstep(0.,.55,r));col=mix(col,vec3(.025,.035,.072),smoothstep(.55,1.,r));
  vec3 L=vec3(0.);
  if(uFx.x>.001){
    vec2 a=(uv-vec2(.29,.33))/vec2(.27,.36),b=(uv-vec2(.67,.36))/vec2(.24,.34);
    L+=uFx.x*mix(1.,.5,uLay.w)*(mix(vec3(.06,.42,1.),vec3(1.,.42,.22),uLay.w)*.74*exp(-dot(a,a))+mix(vec3(.42,.26,1.),vec3(1.,.20,.32),uLay.w)*.6*exp(-dot(b,b)));
  }
  float band=uFx.w;
  if(abs(yy)<band){
    float gL=exp(-pow((u-uW.w)/.25,2.)),gR=exp(-pow((u-.72)/.30,2.)),gB=mix(1.,.55,smoothstep(.55,1.,u));
    float D=uFx.z*sin(TAU*2.*u-1.1*uT+.7)*(.62+.38*sin(TAU*.8*u+.6*uT));
    float rip=2.2+3.6*max(uW.x,uW.y);
    vec3 pc=pal(u);float ka=uLay.y,kl=uLay.z;vec3 W=vec3(0.);
    vec3 tc=mix(mix(mix(vec3(.04,.42,1.),vec3(.40,.46,1.),smoothstep(.2,.6,u)),mix(vec3(.68,.42,1.),vec3(1.,.45,.40),uLay.w),smoothstep(.55,1.,u)),pc,.2);
    float rt=max(1.3*kl,.85),tk=1.3*kl/rt;
    for(int i=0;i<24;i++){
      vec4 s=uS[i];float al=uA[i];
      if(i==1){al*=uW.z;if(al<.01)continue;}
      float ph=s.x,sc=s.y,fj=s.z;
      float y=rip*sin(TAU*4.6*u+1.6*uT+2.4*ph)+s.w*(D+uFx.y),d=0.;
      if(uW.x>.004){float k=TAU*1.35*(1.+.05*fj),an=k*u-2.1*uT+1.25*ph,A=uW.x*58.*gL*(.35+.8*sc);y+=A*sin(an)+uW.x*15.*gL*sin(TAU*2.9*u-3.4*uT+1.3+1.3*ph);d+=A*k*cos(an);}
      if(uW.y>.004){float k=TAU*2.3*(1.+.06*fj),an=k*u-3.3*uT+1.4*ph,A=uW.y*88.*gR*(.25+.95*sc);y+=A*sin(an)+uW.y*16.*gR*sin(TAU*4.1*u-4.6*uT+2.1+1.6*ph);d+=A*k*cos(an);}
      if(uW.z>.004){float k=TAU*2.4*(1.+.04*fj),an=k*u-5.2*uT+1.15*ph,A=uW.z*gB*142.*(.2+.85*sc);y+=A*sin(an)+uW.z*gB*30.*sin(TAU*3.1*u-6.4*uT+.8+1.2*ph);d+=A*k*cos(an);}
      float sl=ka*d/uRes.x;float dist=abs(yy-ka*y)/sqrt(1.+sl*sl);
      if(i<2){float q=dist/(2.7*kl);W+=al*(mix(pc,vec3(1.),.14)*1.9*exp(-q*q)+pc*(1.3/(1.+pow(dist/(10.*kl),2.))+.32/(1.+pow(dist/(32.*kl),2.))));}
      else{float q=dist/rt;W+=al*tc*(tk*.78*exp(-q*q)+.085/(1.+pow(dist/(6.*kl),2.)));}
    }
    L+=W*smoothstep(band,band*.8,abs(yy));
  }
  vec3 light=1.-exp(-L*1.35);col=1.-(1.-col)*(1.-light);col+=(hash(p)-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;
function vcGL(cv){
  let gl = null; try { gl = cv.getContext('webgl', {antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power'}); } catch (_) {}
  if (!gl) return null;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const v = sh(gl.VERTEX_SHADER, VC_VS), f = sh(gl.FRAGMENT_SHADER, VC_FS); if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uRes', 'uT', 'uW', 'uLay', 'uFx', 'uS', 'uA'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
  return {gl, U};
}

function vcHTML(name, mode){
  if (mode === 'wave') return `<div class="vcx wv" role="img" aria-label="${name}">
<div class="vcbar"><b>語音光波</b>${VC.WV.filter(v => v[1]).map(v => `<button type="button" data-vc="wv" data-k="${v[0]}">${v[1]}</button>`).join('')}<button type="button" data-vc="warm">暖色</button><button type="button" data-vc="auto" class="on">自動輪播</button></div>
<div class="vcst"><canvas class="vcglow"></canvas><i class="vcflash"></i><canvas class="vccv"></canvas><div class="vcpg"><span class="vcwl"></span></div></div>
<p class="vchint">左青藍＝語音（待命與說話時起伏）・右粉紫＝運算・收成直線後全幅爆發＝確認完成；暖色是異常時右半邊轉橘紅</p></div>`;
  return `<div class="vcx" role="img" aria-label="${name}">
<div class="vcbar"><b>語音系統自檢</b><button type="button" data-vc="run">開始檢查</button><button type="button" data-vc="fail">模擬異常</button><button type="button" data-vc="zh">中文</button><button type="button" data-vc="snd">聲音</button><button type="button" data-vc="wide">原比例</button><button type="button" data-vc="auto" class="on">自動示範</button></div>
<div class="vcst"><canvas class="vcglow"></canvas><i class="vcflash"></i><canvas class="vccv"></canvas>
<div class="vcpg">
<span class="vccn l"><i></i><em></em></span><span class="vccn r"><em></em></span>
<div class="vcdock"><i class="on"></i><i></i><i></i><i></i><i></i><i></i></div>
<div class="vchead">
<button type="button" class="vcchip" data-vc="hush" tabindex="-1"><i></i><span></span></button>
<h3 class="vct"><span class="a"></span><span class="b"></span></h3>
<div class="vcul"><i></i></div>
<p class="vcsub"><span></span><button type="button" class="vcpill" data-vc="pill"></button></p>
</div>
<div class="vclist"><i class="vcrule"></i><ul>${VC_TX.en.items.map(() => `<li data-s="0">${VC_MARK}<span></span></li>`).join('')}</ul></div>
</div></div>
<p class="vchint">點一下光波＝說出「System check」・檢查中按 Stop 中止・播報時點黃色膠囊讓它閉嘴・Dismiss 回到待命</p></div>`;
}

function initVcs(){
  if (!vcObs && 'IntersectionObserver' in window) vcObs = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.vcx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'), wave = x.classList.contains('wv'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), st = q('.vcst'), pg = q('.vcpg'), glow = q('.vcglow'), fl = q('.vcflash'); let cv = q('.vccv');
    const lis = [...x.querySelectorAll('.vclist li')], N = lis.length;
    const elA = q('.vct .a'), elB = q('.vct .b'), elSub = q('.vcsub span'), elPill = q('.vcpill'), elUl = q('.vcul i'), elChip = q('.vcchip span');
    const S = {phase: 'idle', t0: 0, clock: 0, hold: 0, auto: still ? 0 : 1, fail: 0, bad: 0, zh: 0, snd: 0, wide: 0, spk: 0, spkHold: 0, key: '', lang: '', flash: 0, wi: 0, warmOn: 0};
    const w = {L: .75, R: .12, B: 0, c: .34, warm: 0, sp: 15, off: 3.5}, tg = {L: .75, R: .12, B: 0, c: .34, warm: 0, sp: 15, off: 3.5};
    /* 24 條絲：0＝亮芯、1＝爆發時的第二條粗絲、2–23＝細絲。ph 相位偏移、sc 振幅倍率、fj 頻率微差、dl 開合係數、a 亮度 */
    const rnd = vcRng(20261219);
    const strands = [{ph: 0, sc: 1, fj: 0, dl: 0, a: 1}, {ph: 1.65, sc: .94, fj: .4, dl: 0, a: .92}];
    for (let i = 0; i < 22; i++) strands.push({ph: rnd() * 2 - 1, sc: .1 + rnd() * 1.05, fj: rnd() * 2 - 1, dl: (i / 21) * 2 - 1 + (rnd() - .5) * .1, a: .4 + rnd() * .55});
    const uS = new Float32Array(96), uA = new Float32Array(24);
    strands.forEach((s, i) => { uS.set([s.ph, s.sc, s.fj, s.dl], i * 4); uA[i] = s.a; });
    const dpr = Math.min(window.devicePixelRatio || 1, thumb ? 1.5 : 2);
    let G = vcGL(cv), ctx = null, gctx = null, Wp = 0, Hp = 0, scl = 1, lastTs = 0, lastDraw = 0, flashV = -1, dead = false;
    if (!G) { const c2 = cv.cloneNode(false); cv.replaceWith(c2); cv = c2; ctx = cv.getContext('2d'); gctx = glow.getContext('2d'); x.classList.add('flat2d'); } /* 試過 webgl 的畫布拿不到 2d，換一張新的 */
    const glcv = cv;
    glcv.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; });
    glcv.addEventListener('webglcontextrestored', () => { if (!ctx) G = vcGL(glcv); });
    const lay = () => VC.L[wave ? 'v' : S.wide ? 'w' : 'c'];
    function fit(){
      const L = lay(), s = st.clientWidth / L.W; if (!(s > 0)) return; scl = s;
      pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (L.H * s).toFixed(1) + 'px';
      const wpx = Math.max(32, Math.round(L.W * s * dpr)), hpx = Math.max(32, Math.round(L.H * s * dpr));
      if (wpx !== Wp || hpx !== Hp) { Wp = wpx; Hp = hpx; cv.width = wpx; cv.height = hpx; if (gctx) { glow.width = Math.max(16, wpx >> 2); glow.height = Math.max(16, hpx >> 2); } }
      if (gctx) glow.style.filter = `blur(${(11 * L.kl * s).toFixed(1)}px) saturate(1.35) brightness(1.2)`;
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (vcObs) vcObs.observe(x);

    /* ---------- 狀態 ---------- */
    const tx = () => VC_TX[S.zh ? 'zh' : 'en'];
    const plan = () => S.bad ? VC.BAD : VC.OK;
    const tDone = VC.T.item0 + (N - 1) * VC.T.step + VC.T.ok;
    function say(text){
      if (!S.snd || !('speechSynthesis' in window)) return;
      try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = tx().lang; u.rate = 1.02; S.spkHold = S.clock + 9; u.onend = u.onerror = () => { S.spkHold = 0; }; speechSynthesis.speak(u); } catch (_) {}
    }
    function hush(){ S.spk = 0; S.spkHold = 0; try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (_) {} }
    function start(){ hush(); S.phase = 'run'; S.t0 = S.clock; S.bad = S.fail; }
    function finish(){ S.phase = 'done'; S.t0 = S.clock; S.spk = VC.T.spk; say(S.bad ? tx().sayBad : tx().sayOk); }
    function idle(){ hush(); S.phase = 'idle'; S.t0 = S.clock; }
    const speaking = tt => S.phase === 'done' && (tt < S.spk || (S.spkHold && S.clock < S.spkHold));
    function speech(tt){
      const inP = (tt > .25 && tt < 1) || (tt > 1.2 && tt < 2.6) || tt >= VC.T.spk;
      return inP ? .62 + .5 * Math.abs(Math.sin(6.2832 * 2.6 * tt)) * (.6 + .4 * Math.sin(6.2832 * .9 * tt + 1)) : .16;
    }
    function sync(){
      const T = VC.T, t = tx(), tt = S.clock - S.t0; let cnt = 0, ss = '', sub = '', pct = 0, flash = 0;
      if (S.phase === 'run') {
        for (let i = 0; i < N; i++) { const d = tt - (T.item0 + i * T.step); if (d >= 0) cnt++; ss += d < 0 ? 0 : d < T.dot ? 1 : d < T.ok ? 2 : (S.bad && i === VC.FAIL ? 4 : 3); }
        sub = tt < T.sub0 ? t.start : t.chk(cnt, N); pct = cnt / N;
        const P = plan(); if (P.burst) flash = vcBump((tt - P.flash) / .55);
      } else if (S.phase === 'done') {
        for (let i = 0; i < N; i++) ss += S.bad && i === VC.FAIL ? 4 : 3;
        sub = t.cf(S.bad ? N - 1 : N, N); pct = 1; if (S.bad) flash = vcBump(tt / .6);
      } else ss = '0'.repeat(N);
      S.flash = flash;
      if (!G && flash !== flashV) { flashV = flash; fl.style.opacity = flash ? (flash * .85).toFixed(3) : '0'; }
      const sp = speaking(tt), key = [S.phase, ss, sub, S.zh, S.bad, sp ? 1 : 0].join('|');
      if (key === S.key) return; S.key = key;
      x.dataset.ph = S.phase; x.classList.toggle('bad', S.phase !== 'idle' && !!S.bad); x.classList.toggle('speak', sp); x.classList.toggle('zh', !!S.zh);
      if (S.lang !== (S.zh ? 'zh' : 'en')) { S.lang = S.zh ? 'zh' : 'en'; lis.forEach((li, i) => { li.lastElementChild.textContent = t.items[i]; }); elA.textContent = t.t0; elChip.textContent = t.chip; q('.vccn.l em').textContent = t.cl; q('.vccn.r em').textContent = t.cr; }
      lis.forEach((li, i) => { if (li.dataset.s !== ss[i]) li.dataset.s = ss[i]; });
      elB.textContent = S.bad ? t.bad : t.ok; elSub.textContent = sub; elPill.textContent = S.phase === 'done' ? t.dis : t.stop;
      elUl.style.width = (pct * 100).toFixed(2) + '%';
    }
    function step(dt){
      const now = S.clock, tt = now - S.t0, T = VC.T;
      let L = .75, R = .12, B = 0, c = .34, warm = 0, sp = 15, off = 3.5;
      if (S.phase === 'idle') { if (S.auto && now >= S.hold && tt > T.idle) start(); }
      else if (S.phase === 'run') {
        const P = plan(), inR = r => r && tt >= r[0] && tt < r[1];
        if (tt < .9) { L = 0; R = .04; sp = 8; off = 7; }
        else if (tt < tDone + .05) { L = .3; R = 1; c = .3; sp = 20; }
        else if (inR(P.flat1) || inR(P.flat2)) { L = 0; R = 0; sp = 2.5; off = 3; }
        else if (tt < P.flat1[0]) { L = .8; R = .25; c = .2; sp = 16; }
        else if (inR(P.burst)) { L = 0; R = 0; B = 1; sp = 6; off = 2; }
        else if (P.flat2 && tt < P.flat2[0]) { L = .5; R = .2; sp = 14; }
        else { L = .12; R = .9; sp = 20; }
        if (tt >= P.end) finish();
      } else {
        const spk = speaking(tt); warm = S.bad ? 1 : 0;
        if (spk) { L = speech(tt); R = .14; c = .13; sp = 18; } else { L = .7; R = .12; c = .3; }
        if (S.auto && now >= S.hold && !spk && tt > S.spk + T.rest) idle();
      }
      tg.L = L; tg.R = R; tg.B = B; tg.c = c; tg.warm = warm; tg.sp = sp; tg.off = off;
      const k = 1 - Math.exp(-dt / .1), kc = 1 - Math.exp(-dt / .35);
      w.L += (tg.L - w.L) * k; w.R += (tg.R - w.R) * k; w.B += (tg.B - w.B) * k; w.sp += (tg.sp - w.sp) * k; w.off += (tg.off - w.off) * k; w.c += (tg.c - w.c) * kc; w.warm += (tg.warm - w.warm) * kc;
      sync();
    }

    /* MO-17：只有光波，狀態由按鈕或自動輪播決定 */
    function stepW(dt){
      const tt = S.clock - S.t0, cur = VC.WV[S.wi], k0 = cur[0];
      if (S.auto && S.clock >= S.hold && tt > cur[2]) { S.wi = (S.wi + 1) % VC.WV.length; S.t0 = S.clock; S.key = ''; }
      let L = .75, R = .12, B = 0, c = .34, sp = 15, off = 3.5;
      if (k0 === 'think') { L = .3; R = 1; c = .3; sp = 20; }
      else if (k0 === 'flat') { L = 0; R = 0; sp = 2.5; off = 3; }
      else if (k0 === 'burst') { L = 0; R = 0; B = 1; sp = 6; off = 2; }
      else if (k0 === 'speak') { L = speech(tt % 2.9); R = .14; c = .13; sp = 18; }
      S.flash = k0 === 'burst' ? vcBump((tt - .9) / .55) : 0;
      if (!G && S.flash !== flashV) { flashV = S.flash; fl.style.opacity = S.flash ? (S.flash * .85).toFixed(3) : '0'; }
      tg.L = L; tg.R = R; tg.B = B; tg.c = c; tg.warm = S.warmOn; tg.sp = sp; tg.off = off;
      const k = 1 - Math.exp(-dt / .1), kc = 1 - Math.exp(-dt / .35);
      w.L += (tg.L - w.L) * k; w.R += (tg.R - w.R) * k; w.B += (tg.B - w.B) * k; w.sp += (tg.sp - w.sp) * k; w.off += (tg.off - w.off) * k; w.c += (tg.c - w.c) * kc; w.warm += (tg.warm - w.warm) * kc;
      if (S.key !== k0) { S.key = k0; x.classList.toggle('bad', !!S.warmOn); const lb = q('.vcwl'); if (lb) lb.textContent = (VC.WV.find(v => v[0] === k0 && v[1]) || cur)[1]; x.querySelectorAll('[data-vc="wv"]').forEach(b => b.classList.toggle('on', b.dataset.k === k0)); }
    }

    /* ---------- 光波 ---------- */
    function drawGL(){
      const L = lay(), gl = G.gl, U = G.U, k = scl * dpr;
      gl.viewport(0, 0, Wp, Hp);
      gl.uniform2f(U.uRes, Wp, Hp); gl.uniform1f(U.uT, S.clock);
      gl.uniform4f(U.uW, w.L, w.R, w.B, w.c); gl.uniform4f(U.uLay, L.wy * k, L.ka * k, L.kl * k, w.warm);
      const amp = 8 + 90 * w.L + 136 * w.R + 190 * w.B + w.sp + w.off;
      gl.uniform4f(U.uFx, S.flash, w.off, w.sp, amp * L.ka * k + 130 * L.kl * k);
      gl.uniform4fv(U.uS, uS); gl.uniform1fv(U.uA, uA);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    /* 退路：canvas 2D 描線（沒有 WebGL 時） */
    function yAt(u, s, t){
      const T2 = 6.28318, gL = Math.exp(-Math.pow((u - w.c) / .25, 2)), gR = Math.exp(-Math.pow((u - .72) / .3, 2)), gB = 1 - .45 * vcCl((u - .55) / .45);
      let y = (2.2 + 3.6 * Math.max(w.L, w.R)) * Math.sin(T2 * 4.6 * u + 1.6 * t + 2.4 * s.ph) + s.dl * (w.off + w.sp * Math.sin(T2 * 2 * u - 1.1 * t + .7) * (.62 + .38 * Math.sin(T2 * .8 * u + .6 * t)));
      if (w.L > .004) y += w.L * (58 * gL * (.35 + .8 * s.sc) * Math.sin(T2 * 1.35 * u * (1 + .05 * s.fj) - 2.1 * t + 1.25 * s.ph) + 15 * gL * Math.sin(T2 * 2.9 * u - 3.4 * t + 1.3 + 1.3 * s.ph));
      if (w.R > .004) y += w.R * (88 * gR * (.25 + .95 * s.sc) * Math.sin(T2 * 2.3 * u * (1 + .06 * s.fj) - 3.3 * t + 1.4 * s.ph) + 16 * gR * Math.sin(T2 * 4.1 * u - 4.6 * t + 2.1 + 1.6 * s.ph));
      if (w.B > .004) y += w.B * gB * ((.2 + .85 * s.sc) * 142 * Math.sin(T2 * 2.4 * u * (1 + .04 * s.fj) - 5.2 * t + 1.15 * s.ph) + 30 * Math.sin(T2 * 3.1 * u - 6.4 * t + .8 + 1.2 * s.ph));
      return y;
    }
    const STOPS = [0, .3, .45, .55, .78, 1], PAL = [[8, 97, 255], [13, 158, 255], [189, 235, 255], [255, 201, 204], [204, 145, 255], [128, 82, 255]], PALW = [[8, 97, 255], [13, 158, 255], [189, 235, 255], [255, 204, 153], [255, 128, 87], [255, 69, 92]];
    function grad(white){
      const g = ctx.createLinearGradient(0, 0, Wp, 0);
      STOPS.forEach((o, i) => { const a = PAL[i], b = PALW[i], c = a.map((v, j) => { const m = v + (b[j] - v) * w.warm; return Math.round(m + (255 - m) * white); }); g.addColorStop(o, `rgb(${c[0]},${c[1]},${c[2]})`); });
      return g;
    }
    function path(s, t, L, n){
      const cy = L.wy * scl * dpr, ka = L.ka * scl * dpr; ctx.beginPath();
      for (let i = 0; i <= n; i++) { const u = i / n, X = u * Wp, Y = cy + yAt(u, s, t) * ka; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    }
    function draw2d(){
      const L = lay(), t = S.clock, n = Math.max(40, Math.round(Wp / (3 * dpr))), kl = L.kl * scl * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, Wp, Hp); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const gH = grad(0), gM = grad(.3), gC = grad(.62);
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = gH; path(strands[0], t, L, n);
      ctx.globalAlpha = .07; ctx.lineWidth = 34 * kl; ctx.stroke(); ctx.globalAlpha = .13; ctx.lineWidth = 18 * kl; ctx.stroke(); ctx.globalAlpha = .22; ctx.lineWidth = 9 * kl; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = gM; ctx.lineWidth = Math.max(.8, 1.15 * kl);
      for (let i = 2; i < strands.length; i++) { ctx.globalAlpha = strands[i].a * .8; path(strands[i], t, L, n); ctx.stroke(); }
      if (w.B > .02) { path(strands[1], t, L, n); ctx.strokeStyle = gC; ctx.globalAlpha = .9 * w.B; ctx.lineWidth = 3.4 * kl; ctx.stroke(); }
      path(strands[0], t, L, n); ctx.strokeStyle = gC; ctx.globalAlpha = .96; ctx.lineWidth = 4.6 * kl; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.globalAlpha = .75; ctx.lineWidth = 1.7 * kl; ctx.stroke(); ctx.globalAlpha = 1;
      gctx.clearRect(0, 0, glow.width, glow.height); gctx.drawImage(cv, 0, 0, glow.width, glow.height);
    }
    function draw(){ if (G) drawGL(); else if (ctx) draw2d(); }
    function frame(ts){
      if (dead) return;
      if (!x.isConnected) { dead = true; if (vcObs) vcObs.unobserve(x); try { if (G) { const e = G.gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } } catch (_) {} hush(); return; }
      requestAnimationFrame(frame);
      if (x._vis === false || document.hidden || !Wp) { lastTs = 0; return; }
      if (thumb && ts - lastDraw < 30) return;
      const dt = lastTs ? Math.min(.05, (ts - lastTs) / 1000) : .016; lastTs = ts; lastDraw = ts;
      S.clock += dt; if (wave) stepW(dt); else step(dt); draw();
    }
    if (still && !wave) { S.phase = 'done'; S.t0 = -99; }
    if (wave) stepW(.016); else sync();
    draw(); requestAnimationFrame(frame);
    x._vc = {S, w, step: wave ? stepW : step, draw, sync, start, finish, idle, fit};

    /* ---------- 操作 ---------- */
    if (thumb) return;
    const bar = k => q(`.vcbar [data-vc="${k}"]`);
    const touch = () => { S.hold = S.clock + 9; };
    x.addEventListener('click', e => {
      const b = e.target.closest('[data-vc]');
      if (wave) {
        if (!b) return; const k = b.dataset.vc;
        if (k === 'wv') { S.wi = VC.WV.findIndex(v => v[0] === b.dataset.k); S.t0 = S.clock; S.key = ''; S.hold = S.clock + 9; }
        else if (k === 'warm') { S.warmOn = S.warmOn ? 0 : 1; b.classList.toggle('on', !!S.warmOn); S.key = ''; }
        else if (k === 'auto') { S.auto = S.auto ? 0 : 1; b.classList.toggle('on', !!S.auto); S.hold = 0; }
        return;
      }
      if (!b) { if (e.target.closest('.vcst') && S.phase === 'idle') { touch(); start(); } return; }
      const k = b.dataset.vc;
      if (k === 'run') { touch(); start(); b.textContent = '重新檢查'; }
      else if (k === 'pill') { touch(); idle(); }
      else if (k === 'hush') { touch(); hush(); }
      else if (k === 'fail') { S.fail = S.fail ? 0 : 1; b.classList.toggle('on', !!S.fail); touch(); start(); }
      else if (k === 'zh') { S.zh = S.zh ? 0 : 1; b.classList.toggle('on', !!S.zh); S.key = ''; }
      else if (k === 'snd') {
        S.snd = S.snd ? 0 : 1; b.classList.toggle('on', !!S.snd);
        if (S.snd && 'speechSynthesis' in window) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (_) {} } else hush();
      }
      else if (k === 'wide') { S.wide = S.wide ? 0 : 1; b.classList.toggle('on', !!S.wide); x.classList.toggle('wide', !!S.wide); Wp = 0; fit(); flashV = -1; S.key = ''; }
      else if (k === 'auto') { S.auto = S.auto ? 0 : 1; b.classList.toggle('on', !!S.auto); S.hold = 0; }
    });
  });
}
function vcBump(u){ return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.pow(u, .6)); }
