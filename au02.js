/* AU-02 極光登入頁：可以真的輸入的登入卡片，天空跟著狀態回應。
   畫面是 400×620 的直式設計稿，整層用 --s 縮放。場景用 WebGL 著色器（.a2g）：夜空星點、四層有皺褶與光束的極光、有積雪與凹凸光影的山、
   會被極光照亮的雪面、模糊並帶水波的湖面倒影；內部解析度比畫面低（極光本來就柔，看不出差別），手機上限 30fps，捲出畫面就暫停。
   上面一層 2D canvas（.a2c）畫流星、飄雪、帶拖尾的光粒子；不支援 WebGL 時退回純 2D 的簡化場景。表單是一般 HTML，疊在最上面。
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
      <canvas class="a2g"></canvas><canvas class="a2c"></canvas>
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
const A2_VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const A2_FS = `precision highp float;
uniform vec2 uRes;uniform float uT,uRed,uPur,uFlood,uFlash;uniform vec3 uPtr;
const float W=400.,H=620.,HZ=336.;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}
vec3 aurora(vec2 p){
  float x=p.x/W,up=(HZ-p.y)/HZ;
  if(uPtr.z>0.){float d=x-uPtr.x/W;x-=.1*sign(d)*exp(-d*d/.025)*clamp(up*1.5,0.,1.)*uPtr.z;}
  vec3 col=vec3(0.);
  for(int j=0;j<4;j++){
    float fj=float(j);
    float xw=x*(1.+fj*.35)+fj*.37+.24*fbm(vec2(x*1.3+fj*2.1,uT*.04+fj))+uT*.006*(fj+1.);
    float b=.06+.07*fj+.045*sin(xw*6.+uT*.25+fj*1.3)+.05*(noise(vec2(xw*8.,uT*.08+fj))-.5);
    float h=.72+.45*noise(vec2(xw*2.5+fj*4.,uT*.05))+uFlood*.6+uFlash*.3;
    float rays=.32+.68*pow(noise(vec2(xw*17.+fj*13.,uT*.12)),1.3);
    rays*=.8+.2*noise(vec2(xw*60.,uT*.25+fj));
    float d=up-b;
    float v=d>0.?exp(-d/h*2.)*smoothstep(0.,.03,d):exp(d*60.)*.45;
    float k=clamp(d/h,0.,1.);
    vec3 bot=mix(vec3(.12,1.,.62),vec3(.55,.38,1.),uPur*.6);
    vec3 top=mix(vec3(.55,.28,1.),vec3(1.,.42,.8),uPur*.5);
    bot=mix(bot,vec3(1.,.27,.1),uRed);top=mix(top,vec3(1.,.6,.18),uRed);
    float hu=fract(xw*.9+fj*.21+uT*.03);
    bot=mix(bot,hsv(hu,.62,1.),uFlood);top=mix(top,hsv(fract(hu+.3),.55,1.),uFlood);
    vec3 c=mix(bot,top,smoothstep(.05,.55,k));
    c+=vec3(.6)*smoothstep(.05,0.,abs(d))*.4;
    col+=c*v*rays*(1.-fj*.17);
    col+=bot*exp(-abs(d)*7.)*.12*(1.-fj*.2);
  }
  vec3 hb=mix(vec3(.12,1.,.7),vec3(.6,.4,1.),uPur*.6);hb=mix(hb,vec3(1.,.35,.15),uRed);hb=mix(hb,vec3(.9,.85,1.),uFlood);
  col+=(hb+.35)*exp(-max(up,0.)*7.)*.32+mix(hb,vec3(.55,.3,1.),.7)*.07*(1.-up*.5);
  return col*(1.6+uFlash*1.8+uFlood*.25)*(1.-smoothstep(.78,1.05,up)*.55*(1.-uFlood));
}
vec3 sky(vec2 p){
  float up=clamp((HZ-p.y)/HZ,0.,1.);
  vec3 c=mix(vec3(.05,.1,.2),vec3(.008,.015,.05),pow(up,.7));
  c=mix(c,mix(vec3(.26,.06,.03),vec3(.06,.01,.01),up),uRed*.85);
  float s=hash(floor(p/1.6));
  c+=step(.9965,s)*(.55+.45*sin(uT*2.+s*60.))*.9;
  c+=aurora(p);
  c+=uFlash*.3*vec3(.9,.95,1.)*(1.-up*.4);
  return c;
}
float ridge(float x,float sd){float n=0.,a=1.,f=1.;for(int i=0;i<3;i++){float r=1.-abs(noise(vec2(x*.0085*f+sd,sd))*2.-1.);n+=r*r*a;a*=.42;f*=2.3;}return n;}
vec3 atint(float x){float n=noise(vec2(x*.008,uT*.05));vec3 b=mix(vec3(.12,1.,.62),vec3(.55,.38,1.),uPur*.6);b=mix(b,vec3(1.,.3,.12),uRed);b=mix(b,hsv(fract(x*.002+uT*.03),.5,1.),uFlood);return b*(.25+.2*n)*(1.+uFlood*1.2+uFlash*1.5);}
float mh(float x){return 18.+56.*ridge(x,3.)+62.*exp(-pow((x-212.)/52.,2.))+30.*exp(-pow((x-330.)/40.,2.));}
float mh2(float x){return 44.+52.*ridge(x*.8+40.,11.);}
float F(vec2 p){return fbm(p*.017)+.14*fbm(p*.05+7.);}
vec3 rock(vec2 p,float hh,vec3 glow){
  float f0=F(p),fx=F(p+vec2(1.,0.)),fy=F(p+vec2(0.,1.));
  vec3 n=normalize(vec3((f0-fx)*44.,(f0-fy)*44.,1.));
  float dif=clamp(dot(n,normalize(vec3(-.55,-.65,.55))),0.,1.);
  float upf=clamp(-n.y*1.6,0.,1.);
  float sn=smoothstep(.35,1.,hh*.75+upf*.45+(f0-.55)*.25);
  vec3 rk=mix(vec3(.1,.11,.15),vec3(.4,.43,.5),dif);
  vec3 sw=mix(vec3(.5,.54,.63),vec3(.88,.91,.97),dif);
  vec3 m=mix(rk,sw,sn)+glow*(.15+.75*sn)*(.4+.6*dif);
  return m*(.45+.55*smoothstep(0.,.5,hh));
}
vec3 scene(vec2 p){
  vec3 c=sky(p);
  float h=mh(p.x),h2=mh2(p.x);
  if(p.y>HZ-max(h,h2)){
    vec3 glow=atint(p.x)+vec3(.02,.03,.05);
    if(p.y>HZ-h2){
      float hh=(HZ-p.y)/h2;
      vec3 m=rock(p*.8+vec2(50.,0.),hh,glow);
      c=mix(c,mix(m,c,.5),clamp((p.y-(HZ-h2))*1.5,0.,1.));
    }
    if(p.y>HZ-h){
      float hh=(HZ-p.y)/h;
      vec3 m=rock(p,hh,glow);
      c=mix(c,m,clamp((p.y-(HZ-h))*1.5,0.,1.));
    }
  }
  return c;
}
vec3 lake(vec2 p){
  float d=(p.y-HZ)/(H-HZ);
  float r=(noise(vec2(p.x*.012,p.y*.16-uT*.7))-.5)*(.8+d*4.5)+sin(p.y*.42+uT*1.4)*(.1+d*.45);
  vec2 q=vec2(p.x+r,HZ-(p.y-HZ)*(1.+d*.2));
  vec3 c=scene(q)*.55+scene(q+vec2(r*.6,-2.-d*12.))*.45;
  c*=mix(.66,.34,d);
  c+=vec3(.012,.025,.05)+smoothstep(2.5,0.,p.y-HZ)*.07;
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes*vec2(W,H);
  vec3 c=p.y<=HZ?scene(p):lake(p);
  c=1.-exp(-c*1.3);
  gl_FragColor=vec4(c,1.);
}`;
function a2GLInit(x){
  const cv = x.querySelector('.a2g'), gl = cv.getContext('webgl', {antialias: false, preserveDrawingBuffer: false});
  if (!gl) return null;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; };
  const v = sh(gl.VERTEX_SHADER, A2_VS), f = sh(gl.FRAGMENT_SHADER, A2_FS); if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uRes', 'uT', 'uRed', 'uPur', 'uFlood', 'uFlash', 'uPtr'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); x._G = null; cv.hidden = true; });
  return {gl, U, cv};
}
/* 光粒子用的柔光圓點，每個顏色先畫好一張 */
const a2Sprites = {};
function a2Sprite(col){
  const k = col.join(','); if (a2Sprites[k]) return a2Sprites[k];
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, a2C(col, .95)); r.addColorStop(.5, a2C(col, .28)); r.addColorStop(1, a2C(col, 0));
  g.fillStyle = r; g.fillRect(0, 0, 32, 32); return (a2Sprites[k] = c);
}
/* ───────── 畫面 ───────── */
function a2Draw(x, t, dt){
  const c = x._ctx, A = x._ac, ac = x._actx, M = x._M, P = x._ptr, still = x._still;
  const k = Math.min(1, dt * 3.2); for (const key in M.to) M[key] += (M.to[key] - M[key]) * (key === 'flash' ? Math.min(1, dt * 1.6) : k);
  const red = M.red, pur = M.pur + x._type * .35, fl = M.flood;
  if (x._G) {
    const {gl, U} = x._G; gl.uniform2f(U.uRes, x._G.cv.width, x._G.cv.height); gl.uniform1f(U.uT, t + 40);
    gl.uniform1f(U.uRed, red); gl.uniform1f(U.uPur, Math.min(1, pur)); gl.uniform1f(U.uFlood, fl); gl.uniform1f(U.uFlash, M.flash);
    x._pe += ((P.on ? 1 : 0) - x._pe) * Math.min(1, dt * 4); gl.uniform3f(U.uPtr, P.x, P.y, x._pe);
    gl.drawArrays(gl.TRIANGLES, 0, 3); c.clearRect(0, 0, A2_W, A2_H);
  } else a2Scene2D(x, t, red, pur, fl);
  a2Over(x, t, dt);
}
function a2Scene2D(x, t, red, pur, fl){
  const c = x._ctx, A = x._ac, ac = x._actx, M = x._M, P = x._ptr, still = x._still;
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
}
/* 疊在場景上面的一層：流星、飄雪、光粒子 */
function a2Over(x, t, dt){
  const c = x._ctx, still = x._still;
  if (x._G) { x._shoot = x._shoot.filter(m => t - m.t < .9);
    for (const m of x._shoot) { const u = (t - m.t) / .9, px = m.x + m.dx * u, py = m.y + m.dy * u; if (py > A2_HZ - 60) continue; const lg = c.createLinearGradient(px, py, px - m.dx * .3, py - m.dy * .3);
      lg.addColorStop(0, `rgba(255,255,255,${(1 - u).toFixed(3)})`); lg.addColorStop(1, 'rgba(200,230,255,0)'); c.strokeStyle = lg; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px - m.dx * .3, py - m.dy * .3); c.stroke(); } }
  /* 雪與光粒子 */
  if (!still) for (const f of x._snow) { f.y += f.v * dt; f.x += Math.sin(t + f.p) * 6 * dt; if (f.y > A2_H) { f.y = -4; f.x = Math.random() * A2_W; } c.globalAlpha = +f.a; c.drawImage(a2Sprite([235, 245, 255]), f.x - f.r * 1.6, f.y - f.r * 1.6, f.r * 3.2, f.r * 3.2); c.globalAlpha = 1; }
  c.save(); c.globalCompositeOperation = 'lighter';
  x._parts = x._parts.filter(p => p.life > 0);
  for (const p of x._parts) {
    const ox = p.x, oy = p.y;
    if (p.mode === 'gather') { const u = Math.min(1, Math.max(0, (t - p.t0) / p.dur)), e = 1 - (1 - u) ** 3; p.x = p.sx + (p.tx - p.sx) * e + Math.sin(u * 6 + p.ph) * 8 * (1 - u); p.y = p.sy + (p.ty - p.sy) * e; if (u >= 1) p.life -= dt * 1.6; }
    else { p.vy -= 40 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * .6; p.life -= dt * p.fade; }
    const a = Math.max(0, Math.min(1, p.life)), sp = Math.hypot(p.x - ox, p.y - oy);
    if (sp > .6 && sp < 40) { c.strokeStyle = a2C(p.col, a * .35); c.lineWidth = p.r * .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + (ox - p.x) * 3.5, p.y + (oy - p.y) * 3.5); c.stroke(); }
    const z = p.r * 4.2; c.globalAlpha = a * (.75 + .25 * Math.sin(t * 9 + p.r * 7)); c.drawImage(a2Sprite(p.col), p.x - z / 2, p.y - z / 2, z, z); c.globalAlpha = 1;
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
  for (let i = 0; i < (x._lite ? 220 : 420); i++) { const edge = Math.random() < .55, side = Math.random() * 4 | 0;
    const tx = edge ? (side < 2 ? r.x + Math.random() * r.w : r.x + (side === 2 ? 0 : r.w)) : r.x + Math.random() * r.w, ty = edge ? (side < 2 ? r.y + (side ? r.h : 0) : r.y + Math.random() * r.h) : r.y + Math.random() * r.h;
    x._parts.push({mode: 'gather', sx: Math.random() * A2_W, sy: -20 + Math.random() * 140, tx, ty, t0: t + Math.random() * .5, dur: 1 + Math.random() * .5, ph: Math.random() * 6, life: 1, r: 1 + Math.random() * 1.6, col: A2_RB[i % A2_RB.length]}); }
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
      err.textContent = ''; f.classList.remove('bad'); a2Burst(x, f, x._lite ? 220 : 380, true); x._card(false); x._M.to.flood = 1; x._M.flash = .8;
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
  if (x._G) { const q = s * Math.min(window.devicePixelRatio || 1, 2) * (thumb ? .5 : x._lite ? .62 : .8), g = x._G; g.cv.width = Math.round(A2_W * q); g.cv.height = Math.round(A2_H * q); g.gl.viewport(0, 0, g.cv.width, g.cv.height); }
}
function initA2s(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!a2IO && 'IntersectionObserver' in window) a2IO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .1});
  document.querySelectorAll('.a2x:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb);
    x._still = still; x._run = 0; x._vis = true; x._t = 0; x._type = 0; x._loop = thumb;
    x._cv = x.querySelector('.a2c'); x._ctx = x._cv.getContext('2d'); x._ac = document.createElement('canvas'); x._actx = x._ac.getContext('2d');
    x._lite = matchMedia('(pointer: coarse)').matches; x._pe = 0; x._G = a2GLInit(x); if (!x._G) x.querySelector('.a2g').hidden = true;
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
      if ((thumb || x._lite) && now - last < 32) return; last = now; x._t += dt;
      if (!still && x._t > nextStar) { nextStar = x._t + 5 + Math.random() * 6; x._shoot.push({x: 120 + Math.random() * 260, y: 20 + Math.random() * 90, dx: -170, dy: 100, t: x._t}); }
      a2Draw(x, x._t, dt);
    };
    requestAnimationFrame(frame);
    if (thumb && !still) a2Play(x); else a2Intro(x);
  });
}
