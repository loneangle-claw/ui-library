/* UI-13 光學折射玻璃：WebGL 即時算出來的「真折射」玻璃元件，和 CSS 模糊版用一條直線左右對照。
   畫面是 360×620 的直式設計稿，整層用 --s 縮放。底下一張 canvas 畫背景（絲綢／泳池／緞帶三種，程式產生、緩慢流動），
   所有帶 data-glass 的 DOM 元件，每一幀把位置與圓角傳給著色器，著色器在那個圓角矩形的範圍內：
   - 對照線右邊：依邊緣斜面的法線用 Snell 定律折射（IOR 可調），三個色版用不同折射率取樣＝色散，中間不變形、邊緣清楚；
   - 對照線左邊：多點取樣平均＋白霧，模擬 CSS backdrop-filter: blur()。
   字和控制項是一般 DOM，疊在 canvas 上面。
   卡片牆上：對照線自動左右掃、點了進示範頁。示範頁：拖對照線、切背景、開關色散、拉 IOR。
   對外：gqHTML(name)、initGqs()。外觀在 style.css 的 .gqx。 */
const GQ_W = 360, GQ_H = 620, GQ_MAX = 16;
const GQ_BG = [['silk', '絲綢'], ['pool', '泳池'], ['ribbon', '緞帶']];
const GQ_VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const GQ_FS = `precision highp float;
uniform vec2 uRes;uniform float uS,uT,uSplit,uIor,uDisp;uniform int uN,uBg;
uniform vec4 uR[${GQ_MAX}];uniform vec4 uK[${GQ_MAX}];uniform vec4 uC[${GQ_MAX}];
vec3 silk(vec2 p){
  vec2 q=p/620.;
  float w=q.x*3.2+1.5*sin(q.y*3.1+uT*.12)+.7*sin(q.y*7.3-q.x*2.4+uT*.09)+.25*sin(q.y*17.-uT*.2);
  float m=smoothstep(-.35,.55,sin(q.x*2.3+q.y*1.6+.8*sin(q.y*4.2+uT*.08)-.6));
  vec3 navy=vec3(.06,.1,.34),coral=vec3(.96,.38,.25),cream=vec3(.95,.88,.82);
  vec3 c=mix(navy,coral,m);
  float s=sin(w*2.4),sh=cos(w*2.4);
  c=mix(c,cream,smoothstep(.82,.99,s)*.75);
  c*=.5+.55*(.5+.5*sh);
  c+=.035*sin(w*38.);
  return c;
}
vec3 pool(vec2 p){
  vec2 g=p/30.;vec2 f=fract(g);vec2 id=floor(g);
  float grout=1.-smoothstep(.0,.07,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
  float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5);
  vec3 tile=mix(vec3(.05,.42,.86),vec3(.2,.62,.98),h*.6);
  vec2 q=p*.035;
  float ca=0.;
  for(int i=0;i<3;i++){float fi=float(i);q+=vec2(sin(q.y*1.3+uT*.5+fi),cos(q.x*1.1-uT*.4+fi*1.7))*.6;ca+=abs(sin(q.x+q.y));}
  ca=pow(1.-ca/3.,6.)*1.6;
  return mix(tile,vec3(.85,.95,1.),grout*.55)+vec3(.6,.85,1.)*ca;
}
vec3 ribbon(vec2 p){
  vec3 c=mix(vec3(.08,.03,.2),vec3(.18,.05,.32),p.y/620.);
  vec3 col[4];col[0]=vec3(1.,.35,.6);col[1]=vec3(.35,.45,1.);col[2]=vec3(1.,.55,.2);col[3]=vec3(.6,.3,1.);
  for(int i=0;i<4;i++){
    float fi=float(i);
    float y=120.+fi*120.+70.*sin(p.x*.011+fi*1.9+uT*.25)+30.*sin(p.x*.023-fi+uT*.15);
    float d=p.y-y,th=26.+10.*sin(p.x*.02+fi);
    float b=exp(-d*d/(th*th));
    float fold=.55+.45*sin(p.x*.03+fi*2.+uT*.3);
    c=mix(c,col[i]*(.55+.6*fold)+.25*pow(b,6.),b*.92);
  }
  return c;
}
vec3 bg(vec2 p){if(uBg==1)return pool(p);if(uBg==2)return ribbon(p);return silk(p);}
float sdf(vec2 p,vec4 r,float rad){vec2 c=r.xy+r.zw*.5;vec2 q=abs(p-c)-r.zw*.5+rad;return length(max(q,0.))+min(max(q.x,q.y),0.)-rad;}
vec2 sgrad(vec2 p,vec4 r,float rad){float e=.5;return normalize(vec2(sdf(p+vec2(e,0),r,rad)-sdf(p-vec2(e,0),r,rad),sdf(p+vec2(0,e),r,rad)-sdf(p-vec2(0,e),r,rad))+1e-5);}
vec3 glass(vec2 p,vec4 r,vec4 k,vec4 tint){
  float rad=k.x,d=-sdf(p,r,rad),B=k.y;
  vec2 n2=sgrad(p,r,rad);
  float u=clamp(1.-d/B,0.,1.);
  float slope=u/sqrt(max(1.-u*u,.02));
  vec3 n=normalize(vec3(n2*slope,1.));
  vec3 col;
  if(p.x<uSplit){
    vec3 a=vec3(0.);
    for(int i=0;i<12;i++){float t=float(i)*2.39996;float rr=sqrt(float(i)+.5)/3.46*12.;a+=bg(p+vec2(cos(t),sin(t))*rr);}
    col=a/12.;
    col=mix(col,vec3(1.),.18);
    col+=smoothstep(1.5,0.,d)*.18;
  }else{
    float T=k.z;
    vec3 I=vec3(0.,0.,-1.);
    float dsp=uDisp*.045;
    vec3 rr=refract(I,n,1./(uIor-dsp)),rg=refract(I,n,1./uIor),rb=refract(I,n,1./(uIor+dsp));
    col=vec3(bg(p+rr.xy/max(-rr.z,.2)*T).r,bg(p+rg.xy/max(-rg.z,.2)*T).g,bg(p+rb.xy/max(-rb.z,.2)*T).b);
    vec3 L=normalize(vec3(-.5,-.7,.6));
    col+=pow(max(dot(n,L),0.),24.)*.55*step(.02,u);
    col+=smoothstep(1.2,0.,d)*.28*clamp(-n2.y*.8+.5,0.,1.);
    col*=1.03;
  }
  col=mix(col,tint.rgb,tint.a);
  return col;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uS;
  vec3 col=bg(p);
  float sh=0.;
  for(int i=0;i<${GQ_MAX};i++){if(i>=uN)break;float s=sdf(p-vec2(0.,6.),uR[i],uK[i].x);sh=max(sh,exp(-max(s,0.)/10.)*smoothstep(-4.,2.,s));}
  col*=1.-sh*.22;
  for(int i=0;i<${GQ_MAX};i++){
    if(i>=uN)break;
    float s=sdf(p,uR[i],uK[i].x);
    float a=clamp(-s*uS+.5,0.,1.);
    if(a>0.)col=mix(col,glass(p,uR[i],uK[i],uC[i]),a);
  }
  gl_FragColor=vec4(col,1.);
}`;
const gqIco = {
  home: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  prism: '<path d="M12 5l7 13H5z"/><path d="M2 12h6M16 11l6-2M16.5 13l5.5.5M16 15l5 3"/>',
  code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>'
};
const gqSvg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${gqIco[k]}</svg>`;
function gqHTML(name){
  return `<div class="gqx" role="group" aria-label="${name}示範">
    <div class="gqbar"><b>${name}</b>
      <span class="gqseg" role="radiogroup" aria-label="背景">${GQ_BG.map((b, i) => `<button type="button" data-bg="${i}" role="radio" aria-checked="${i === 0}">${b[1]}</button>`).join('')}</span>
      <label class="gqior">IOR <input type="range" min="100" max="200" value="150" data-q="ior" aria-label="折射率"><em>1.50</em></label>
      <button type="button" data-q="disp" class="on" aria-pressed="true">色散</button>
      <button type="button" data-q="split" class="on" aria-pressed="true">對照線</button></div>
    <div class="gqv"><div class="gqs"><div class="gqa">
      <canvas class="gqc"></canvas>
      <div class="gqtag l">CSS 模糊</div><div class="gqtag r">真折射</div>
      <nav class="gqnav" data-glass="99,10"><span class="gqlogo"><i></i>晶面</span><span class="gqlk">作品</span><span class="gqlk">光學</span><span class="gqlk">工作室</span><button type="button" class="gqgo" data-glass="99,9" data-tint="1,.45,.3,.55">探索 ↗</button></nav>
      <div class="gqrow"><button type="button" class="gqb pri" data-glass="99,12" data-tint=".45,.45,1,.35">啟動示範</button><button type="button" class="gqb" data-glass="99,12">看規格</button><button type="button" class="gqb heart" data-glass="99,12" aria-label="收藏" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button></div>
      <div class="gqrow"><div class="gqsg" data-glass="99,10"><span class="gqpill" data-glass="99,8" data-tint="1,1,1,.12"></span>${GQ_BG.map((b, i) => `<button type="button" data-bg="${i}">${b[1]}</button>`).join('')}</div>
        <button type="button" class="gqsw on" data-glass="99,9" data-q="disp" role="switch" aria-checked="true" aria-label="色散"><i data-glass="99,8" data-tint="1,1,1,.55"></i></button></div>
      <section class="gqcard" data-glass="26,16">
        <header><span><i></i>光線追蹤玻璃板</span><em data-glass="99,5" data-tint="0,0,0,.15">IOR <b class="gqiorv">1.50</b></em></header>
        <div class="gqhd"><span class="gqic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l8 15H4z"/><path d="M2 13h6M15 11l7-3M15.5 13.5l6.5.5M15 16l6 3"/></svg></span><div><h4>光學折射玻璃</h4><p>真的折射背景，邊緣清楚不模糊</p></div></div>
        <dl><div><dt>折射</dt><dd>Snell 3D</dd></div><div><dt>色散</dt><dd class="gqdv">RGB 稜鏡</dd></div><div><dt>大小</dt><dd>16 KB</dd></div></dl>
      </section>
      <nav class="gqtab" data-glass="99,14">${['home', 'layers', 'prism', 'code'].map((k, i) => `<button type="button"${i === 0 ? ' class="on" data-glass="99,10" data-tint="1,1,1,.14"' : ''} aria-label="${['首頁', '圖層', '光學', '程式'][i]}">${gqSvg(k)}<span>${['首頁', '圖層', '光學', '程式'][i]}</span></button>`).join('')}</nav>
      <div class="gqline" role="slider" tabindex="0" aria-label="對照線位置" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i><b>‹ ›</b></div>
      <p class="gqno" hidden>這台裝置不支援 WebGL，看不到折射效果</p>
    </div></div></div>
  </div>`;
}
function gqGL(x){
  const cv = x.querySelector('.gqc'), gl = cv.getContext('webgl', {antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false});
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; };
  const v = sh(gl.VERTEX_SHADER, GQ_VS), f = sh(gl.FRAGMENT_SHADER, GQ_FS); if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uRes', 'uS', 'uT', 'uSplit', 'uIor', 'uDisp', 'uN', 'uBg', 'uR', 'uK', 'uC'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
  return {gl, U, cv};
}
/* 收集所有 data-glass 元件在設計稿座標裡的位置（offset 系列不受 transform 影響） */
function gqRects(x){
  const a = x.querySelector('.gqa'), R = [], K = [], C = [];
  x.querySelectorAll('.gqa [data-glass]').forEach(el => {
    if (R.length / 4 >= GQ_MAX || el.offsetParent === null) return;
    let l = 0, t = 0, n = el; while (n && n !== a) { l += n.offsetLeft; t += n.offsetTop; n = n.offsetParent; }
    const [rad, bev] = el.dataset.glass.split(',').map(Number), w = el.offsetWidth, h = el.offsetHeight, tint = (el.dataset.tint || '1,1,1,.04').split(',').map(Number);
    R.push(l, t, w, h); K.push(Math.min(rad, w / 2, h / 2), Math.min(bev, w / 2, h / 2), Math.min(28, Math.min(w, h) * .55), 0); C.push(...tint);
  });
  x._rects = {R: new Float32Array(R), K: new Float32Array(K), C: new Float32Array(C), n: R.length / 4};
}
function gqFit(x){
  const v = x.querySelector('.gqv'), thumb = x.classList.contains('thumb');
  const s = thumb ? v.clientWidth / GQ_W : Math.min(v.clientWidth / GQ_W, 1.15);
  x._s = s; x.style.setProperty('--s', s.toFixed(4));
  const G = x._G; if (!G) return;
  const dpr = Math.min(window.devicePixelRatio || 1, thumb ? 1.5 : 2), px = s * dpr;
  G.cv.width = Math.round(GQ_W * px); G.cv.height = Math.round(GQ_H * px); x._px = G.cv.width / GQ_W;
  G.gl.viewport(0, 0, G.cv.width, G.cv.height); gqRects(x); x._dirty = true;
}
function gqDraw(x, t){
  const G = x._G; if (!G) return; const {gl, U} = G, S = x._S, r = x._rects;
  gl.uniform2f(U.uRes, G.cv.width, G.cv.height); gl.uniform1f(U.uS, x._px); gl.uniform1f(U.uT, t);
  gl.uniform1f(U.uSplit, S.split ? S.x * GQ_W : -1); gl.uniform1f(U.uIor, S.ior); gl.uniform1f(U.uDisp, S.disp ? 1 : 0);
  gl.uniform1i(U.uBg, S.bg); gl.uniform1i(U.uN, r.n);
  if (r.n) { gl.uniform4fv(U.uR, r.R); gl.uniform4fv(U.uK, r.K); gl.uniform4fv(U.uC, r.C); }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function gqSync(x){
  const S = x._S;
  x.querySelectorAll('[data-bg]').forEach(b => { const on = +b.dataset.bg === S.bg; b.classList.toggle('on', on); if (b.hasAttribute('role')) b.setAttribute('aria-checked', on); });
  x.querySelector('.gqsg').style.setProperty('--i', S.bg);
  x.querySelectorAll('[data-q="disp"]').forEach(b => { b.classList.toggle('on', S.disp); b.setAttribute(b.getAttribute('role') === 'switch' ? 'aria-checked' : 'aria-pressed', S.disp); });
  const sp = x.querySelector('.gqbar [data-q="split"]'); sp.classList.toggle('on', S.split); sp.setAttribute('aria-pressed', S.split);
  x.classList.toggle('nosplit', !S.split);
  const ln = x.querySelector('.gqline'); ln.style.left = (S.x * 100) + '%'; ln.setAttribute('aria-valuenow', Math.round(S.x * 100));
  x.querySelector('.gqtag.l').style.opacity = S.split && S.x > .18 ? 1 : 0; x.querySelector('.gqtag.r').style.opacity = !S.split || S.x < .82 ? 1 : 0;
  const iv = S.ior.toFixed(2); x.querySelector('.gqior em').textContent = iv; x.querySelector('.gqiorv').textContent = iv;
  x.querySelector('.gqdv').textContent = S.disp ? 'RGB 稜鏡' : '關閉';
  setTimeout(() => { if (x.isConnected) { gqRects(x); x._dirty = true; } }, 0);
  setTimeout(() => { if (x.isConnected) { gqRects(x); x._dirty = true; } }, 320);   /* 分段膠囊、開關圓鈕滑完再量一次 */
}
let gqIO = null;
function initGqs(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gqIO && 'IntersectionObserver' in window) gqIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .1});
  document.querySelectorAll('.gqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb);
    x._S = {bg: 0, disp: true, split: true, x: .5, ior: 1.5}; x._vis = true;
    x._G = gqGL(x); if (!x._G) x.querySelector('.gqno').hidden = false;
    gqFit(x); gqSync(x); if (gqIO) gqIO.observe(x);
    if ('ResizeObserver' in window) new ResizeObserver(() => gqFit(x)).observe(x.querySelector('.gqv'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { gqRects(x); x._dirty = true; });
    const touch = () => { x._user = performance.now(); };
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      const b = ev.target.closest('[data-bg]'), q = ev.target.closest('[data-q]'); touch();
      if (b) { x._S.bg = +b.dataset.bg; return gqSync(x); }
      if (q && q.dataset.q === 'disp') { x._S.disp = !x._S.disp; return gqSync(x); }
      if (q && q.dataset.q === 'split') { x._S.split = !x._S.split; return gqSync(x); }
      const hb = ev.target.closest('.heart'); if (hb) { const on = hb.getAttribute('aria-pressed') !== 'true'; hb.setAttribute('aria-pressed', on); return; }
      const tb = ev.target.closest('.gqtab button');
      if (tb && !tb.classList.contains('on')) { const o = x.querySelector('.gqtab .on'); o.classList.remove('on'); o.removeAttribute('data-glass'); o.removeAttribute('data-tint'); tb.classList.add('on'); tb.dataset.glass = '99,10'; tb.dataset.tint = '1,1,1,.14'; gqRects(x); x._dirty = true; }
    });
    x.querySelector('[data-q="ior"]').addEventListener('input', ev => { touch(); x._S.ior = ev.target.value / 100; gqSync(x); });
    const ln = x.querySelector('.gqline'), area = x.querySelector('.gqa');
    const setX = cx => { const r = area.getBoundingClientRect(); x._S.x = Math.max(0, Math.min(1, (cx - r.left) / r.width)); gqSync(x); };
    ln.addEventListener('pointerdown', ev => {
      if (thumb) return; ev.preventDefault(); touch(); try { ln.setPointerCapture(ev.pointerId); } catch (_) {} ln.classList.add('drag');
      const mv = e => { touch(); setX(e.clientX); }, up = () => { ln.classList.remove('drag'); ln.removeEventListener('pointermove', mv); ln.removeEventListener('pointerup', up); ln.removeEventListener('pointercancel', up); };
      ln.addEventListener('pointermove', mv); ln.addEventListener('pointerup', up); ln.addEventListener('pointercancel', up);
    });
    ln.addEventListener('keydown', ev => { const d = ev.key === 'ArrowLeft' ? -.05 : ev.key === 'ArrowRight' ? .05 : 0; if (d) { ev.preventDefault(); touch(); x._S.x = Math.max(0, Math.min(1, x._S.x + d)); gqSync(x); } });
    let t0 = performance.now(), last = 0;
    const frame = now => {
      if (!x.isConnected) { if (gqIO) gqIO.unobserve(x); return; }
      requestAnimationFrame(frame);
      if (!x._vis || document.hidden) return;
      if (thumb || !x._user) {
        if (!still) { const k = (now - t0) / 1000; x._S.x = .5 + .36 * Math.sin(k * .7); const ln2 = x.querySelector('.gqline'); ln2.style.left = (x._S.x * 100) + '%'; x.querySelector('.gqtag.l').style.opacity = x._S.split && x._S.x > .18 ? 1 : 0; x.querySelector('.gqtag.r').style.opacity = x._S.x < .82 ? 1 : 0; }
      }
      if (still && !x._dirty && !(x._user && now - x._user < 400)) return;
      if (now - last < (thumb ? 40 : 16)) return; last = now;
      x._dirty = false; gqDraw(x, still ? 0 : (now - t0) / 1000);
    };
    requestAnimationFrame(frame);
  });
}
