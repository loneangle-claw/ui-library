/* MO-16 煙燻光學玻璃微互動九款：九個用 SDF 平滑聯集（smin）做出液態融合的煙燻玻璃元件。
   每款是一個 290×250 的設計格（中心 CX=145、CY=135），形狀由幾個圓角矩形／膠囊／圓組成，
   每一幀算出形狀參數，交給同一支 WebGL 著色器：逐像素求 SDF（smin 混合時連顏色一起混）、
   再上玻璃材質（上亮下暗的漸層、上緣亮邊、內側細亮線、外緣暗線、下方柔和落影）。字、圖示、氣泡是疊在上面的 HTML。
   一張 canvas 蓋住整個舞台，逐格用 scissor 畫，九格只用一個 WebGL context。
   各款的公式照原作畫面上的程式：沙漏 sepY=lerp(0,46,inOutCubic(m))、k=lerp(34,15,smoothstep(m))、腰部圓 11.5 以 smin 14 接上；
   篩選膠囊 x1→CX+14、x2→CX+82、k=lerp(0,30,smoothstep(seg(fc,.08,.85)))……（各款詳見條目規格）。
   兩種檢視：單款（像原片一次一款、自動輪播、可點選重播、旋鈕可拖）與總覽（3×3 九款同時跑）。
   卡片牆縮圖用總覽。對外：ogHTML(name)、initOgs()。外觀在 style.css 的 .ogx。 */
const OG_W = 290, OG_H = 250, CXo = 145, CYo = 135, OG_MAX = 10;
const ogCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ogSeg = (t, a, b) => ogCl((t - a) / (b - a));
const ogIoc = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const ogInc = u => u * u * u;
const ogSs = u => u * u * (3 - 2 * u);
const ogL = (a, b, u) => a + (b - a) * u;
const ogBack = u => { if (u <= 0) return 0; if (u >= 1) return 1; const s = 1.9, v = u - 1; return 1 + v * v * ((s + 1) * v + s); };
const ogMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/* 材質顏色 */
const SMT = [.25, .26, .31], SMB = [.13, .14, .18], SMM = [.2, .21, .26];
const ORT = [1, .76, .27], ORB = [.9, .5, .1], ORL = [.98, .64, .14];
const BLL = [.42, .4, .98], BLR = [.24, .6, .98];
const GRT = [.24, .82, .58], GRB = [.1, .6, .44];
const RED = [.93, .27, .29];
/* 形狀：[x,y,hw,hh, 保留, 圓角, smin k(0=硬聯集), 材質模式, A色rgb, 不透明度, B色rgb, 參數]
   模式 0 單色、1 上下液面（y>參數 用 B）、2 左右填充（x<參數 用 B）、3 放射（中心 B→邊 A）、4 左→右漸層、5 上→下漸層 */
const ogP = (x, y, hw, hh, r, k, mode, A, B, alpha = 1, bw = 0) => [x, y, hw, hh, 0, r, k, mode, A[0], A[1], A[2], alpha, B[0], B[1], B[2], bw];
const ogSmoke = (x, y, hw, hh, r, k = 0) => ogP(x, y, hw, hh, r, k, 5, SMT, SMB, .93);
const OG_VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const OG_FS = `precision highp float;
uniform vec2 uO;uniform float uS;uniform int uN;
uniform vec4 uG[${OG_MAX}];uniform vec4 uP[${OG_MAX}];uniform vec4 uA[${OG_MAX}];uniform vec4 uB[${OG_MAX}];
float sdb(vec2 p,vec4 g,float r){vec2 q=abs(p-g.xy)-g.zw+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void scene(vec2 p,out float d,out vec4 col,out float lv){
  d=1e5;col=vec4(0.);lv=0.;
  for(int i=0;i<${OG_MAX};i++){
    if(i>=uN)break;
    vec4 g=uG[i],P=uP[i],A=uA[i],B=uB[i];
    float r=min(P.y,min(g.z,g.w));
    float di=sdb(p,g,r);
    vec3 c=A.rgb;float m=P.w;
    if(m>.5&&m<1.5)c=mix(A.rgb,B.rgb,smoothstep(B.w-.7,B.w+.7,p.y));
    else if(m>1.5&&m<2.5)c=mix(B.rgb,A.rgb,smoothstep(B.w-.7,B.w+.7,p.x));
    else if(m>2.5&&m<3.5){float rr=length(p-g.xy+vec2(g.z*.22,g.w*.28))/(g.z*1.25);c=mix(B.rgb,A.rgb,smoothstep(0.,1.,rr));}
    else if(m>3.5&&m<4.5)c=mix(A.rgb,B.rgb,clamp((p.x-g.x+g.z)/(2.*g.z),0.,1.));
    else if(m>4.5)c=mix(A.rgb,B.rgb,clamp((p.y-g.y+g.w)/(2.*g.w),0.,1.));
    vec4 ci=vec4(c,A.a);float li=clamp((p.y-g.y)/max(g.w,1.),-1.,1.);float k=P.z;
    if(i==0){d=di;col=ci;lv=li;}
    else if(k<=0.){if(di<d){d=di;col=ci;lv=li;}}
    else{float h=clamp(.5+.5*(d-di)/k,0.,1.);d=mix(d,di,h)-k*h*(1.-h);col=mix(col,ci,h);lv=mix(lv,li,h);}
  }
}
void main(){
  vec2 p=vec2((gl_FragCoord.x-uO.x)/uS,(uO.y-gl_FragCoord.y)/uS);
  float d,dx,dy,ds,t2;vec4 col,t1;float lv;
  scene(p,d,col,lv);
  if(d>30.){gl_FragColor=vec4(0.);return;}
  scene(p+vec2(.75,0.),dx,t1,t2);scene(p+vec2(0.,.75),dy,t1,t2);scene(p-vec2(0.,7.),ds,t1,t2);
  vec2 n=normalize(vec2(dx-d,dy-d)+1e-6);
  float inside=clamp(.5-d*uS,0.,1.);
  float edge=1.-clamp(-d/12.,0.,1.);
  vec3 c=col.rgb;
  c*=1.06-.12*lv;
  c+=vec3(.15)*edge*edge*max(0.,-n.y);
  c*=1.-.24*edge*max(0.,n.y);
  float rim=1.-smoothstep(0.,1.1,abs(d+1.8));
  c+=vec3(.86,.89,1.)*rim*(.1+.3*max(0.,-n.y));
  float outer=1.-smoothstep(0.,.9,abs(d+.35));
  c=mix(c,c*.55,outer*.55);
  c+=vec3(.06)*smoothstep(.15,-1.,lv)*(1.-edge);
  float a=inside*col.a;
  float sh=(1.-smoothstep(-3.,18.,ds))*.55*(1.-inside);
  gl_FragColor=vec4(c*a,a+sh*(1.-a));
}`;
/* ───────── 小工具：字、氣泡、點擊指示 ───────── */
const ogT = (k, x, y, html, cls = '', st = '') => `<span class="ogt ${cls}" data-k="${k}" style="left:${x}px;top:${y}px;${st}">${html}</span>`;
const OG_I = {
  hg: '<svg viewBox="0 0 24 24"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/></svg>',
  ck: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  sp: '<svg viewBox="0 0 24 24"><path d="M12 2.5c.7 5.2 2.8 7.3 8 8-5.2.7-7.3 2.8-8 8-.7-5.2-2.8-7.3-8-8 5.2-.7 7.3-2.8 8-8z" class="f"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z" class="f"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" class="f"/></svg>'
};
function ogBub(c, x, y, col){
  const box = c.el.querySelector('.ogi');
  [[0, 0, 5], [12, -10, 6.5], [-4, -16, 4], [18, 6, 3.5]].forEach((b, i) => {
    const s = document.createElement('i'); s.className = 'ogb'; s.style.cssText = `left:${x + b[0]}px;top:${y + b[1]}px;width:${b[2] * 2}px;height:${b[2] * 2}px;--c:${col};animation-delay:${i * 45}ms`;
    box.appendChild(s); setTimeout(() => s.remove(), 1300);
  });
}
function ogTap(c, x, y){ if (c.user) return; const e = c.el.querySelector('.ogtap'); e.style.left = x + 'px'; e.style.top = y + 'px'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
const ogX = (c, t0) => c.pt < t0 && c.t >= t0;          /* 這一幀剛跨過 t0 */
const ogO = (el, v) => { el.style.opacity = v.toFixed(3); };
const ogXY = (el, x, y) => { el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px'; };
const ogMM = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const ogRv = (el, u) => { el.style.opacity = u > 0 ? '1' : '0'; el.style.clipPath = `inset(-6px ${((1 - u) * 100).toFixed(1)}% -6px -6px)`; };
const ogCss = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;

/* ───────── 九款 ───────── */
const OG_C = [
/* 1 沙漏專注計時：膠囊 → 上下兩個玻璃艙＋收腰 → 液體由上往下流 → 合回一顆 → 橘色「完成」 */
{ id: 'hg', title: 'Focus Hourglass', short: '沙漏', L: 8.4, tap: .9,
  html: () => ogT('lab', CXo, 30, 'Focus · <b>25:00</b>', 'amber') + ogT('idle', CXo, CYo, OG_I.hg + 'Focus · 25m', 'pill dim ico-amber') + ogT('done', CXo, CYo, OG_I.ck + 'Session done', 'pill bold') + `<i class="ogglow" data-k="glow" style="left:${CXo}px;top:${CYo}px"></i>` + '<i class="ogdrop" data-k="drop"></i>',
  frame(c, t){
    const $ = c.$, mr = ogSeg(t, 1, 1.7), drain = ogIoc(ogSeg(t, 1.9, 5.6)), mg = ogIoc(ogSeg(t, 5.9, 6.6)), done = ogSs(ogSeg(t, 6.4, 6.9)), rs = ogIoc(ogSeg(t, 8, 8.4));
    const g = ogIoc(mr) * (1 - mg);
    const pl = ogBack(ogSeg(t, 6.45, 7));
    let w, h, r;
    if (rs > 0) { w = 90; h = 29; r = 29; }
    else if (pl > 0) { w = ogL(76, 90, pl); h = ogL(52, 29, pl); r = ogL(20, 29, pl); }
    else if (mg > 0) { w = ogL(54, 76, mg); h = ogL(36, 52, mg); r = ogL(17, 20, mg); }
    else { w = ogL(88, 54, ogIoc(mr)); h = ogL(29, 36, ogIoc(mr)); r = ogL(29, 17, ogIoc(mr)); }
    const sepY = ogL(0, 46, g), k = ogL(34, 15, ogSs(g)), tY = CYo - sepY, bY = CYo + sepY;
    const fillIn = ogSs(ogSeg(mr, .3, .9));
    const tLine = ogL(ogL(tY + h + 2, tY - h * .25, fillIn), tY + h + 2, drain), bLine = ogL(bY + h + 2, bY - h * .55, drain);
    let P;
    if (t < 1 || rs > 0) { const A = ogMix(ORT, SMT, t < 1 ? 1 : rs), B = ogMix(ORB, SMB, t < 1 ? 1 : rs); P = [ogP(CXo, CYo, w, h, r, 0, 5, A, B, ogL(1, .93, t < 1 ? 1 : rs))]; }
    else if (mg >= 1) { const u = ogSs(ogSeg(t, 6.45, 6.8)); P = [ogP(CXo, CYo, w, h, r, 0, 5, ogMix([.36, .3, .26], ORT, u), ogMix([.2, .17, .15], ORB, u), ogL(.9, 1, u))]; }
    else {
      const top = ogMix(SMM, [.36, .3, .26], mg);
      const liq = ogMix(ORL, [.36, .3, .26], mg); P = [ogP(CXo, tY, w, h, r, 0, 1, top, liq, .94, ogL(tLine, tY + h + 2, mg)), ogP(CXo, bY, w, h, r, k, 1, top, liq, .94, ogL(bLine, bY + h + 2, mg))];
      if (g > .02) P.push(ogP(CXo, CYo, 11.5 * g, 11.5 * g, 11.5 * g, 14, 0, ogMix(SMM, ORL, .35), ORL, .94));
    }
    const flow = drain > 0 && drain < 1 ? 1 : 0;
    ogO($.glow, flow * g); const dp = (t * 2.3) % 1; ogXY($.drop, CXo, CYo - 8 + dp * (sepY - 2)); ogO($.drop, flow * g * (1 - dp * .6));
    ogO($.lab, ogSs(ogSeg(t, 1.3, 1.7)) * (1 - ogSeg(t, 5.8, 6.2))); $.lab.querySelector('b').textContent = ogMM(25 * 60 * (1 - drain));
    ogO($.idle, Math.max(1 - ogSeg(t, 1, 1.2), ogSeg(t, 8.15, 8.4))); ogRv($.done, ogSeg(t, 6.8, 7.3)); ogO($.done, 1 - ogSeg(t, 8, 8.15));
    if (ogX(c, .9)) ogTap(c, CXo, CYo); if (ogX(c, 6.95)) ogBub(c, CXo + 74, CYo - 40, '#f5b13d');
    return P;
  } },
/* 2 篩選膠囊融合：選兩顆 → 兩顆像磁鐵吸在一起融成一顆 */
{ id: 'ft', title: 'Filter Fusion', short: '篩選', L: 7.5, tap: .95,
  html: () => ogT('lab', CXo, 80, '2 filters active', 'sky') + ogT('a', 0, CYo, 'All', 'chip') + ogT('b', 0, CYo, '<i class="dot"></i>3D', 'chip') + ogT('c', 0, CYo, '<i class="dot"></i>Shaders', 'chip'),
  frame(c, t){
    const $ = c.$, un = ogIoc(ogSeg(t, 6.4, 7.2)), s1 = ogSs(ogSeg(t, 1, 1.3)) * (1 - un), s2 = ogSs(ogSeg(t, 2, 2.3)) * (1 - un), f = ogIoc(ogSeg(t, 2.6, 3.5)) * (1 - un);
    const x0 = ogL(CXo - 98, CXo - 96, f), x1 = ogL(CXo - 14, CXo + 8, f), x2 = ogL(CXo + 84, CXo + 76, f), k = ogL(0, 30, ogSs(ogSeg(f, .08, .85)));
    const chip = (x, hw, hh, s, kk) => ogP(x, CYo, hw, hh, hh, kk, 4, ogMix(SMT, BLL, s), ogMix(SMM, BLR, s), ogL(.93, 1, s));
    ogXY($.a, x0, CYo); ogXY($.b, x1, CYo); ogXY($.c, x2 - 6 * f, CYo);
    $.b.querySelector('.dot').style.width = (s1 * 5) + 'px'; $.c.querySelector('.dot').style.width = (s2 * 5) + 'px';
    $.b.style.color = s1 > .5 ? '#fff' : ''; $.c.style.color = s2 > .5 ? '#fff' : '';
    ogO($.lab, ogSs(ogSeg(t, 3.3, 3.7)) * (1 - un)); ogXY($.lab, (x1 - 38 + x2 + 50) / 2, 80);
    if (ogX(c, .95)) ogTap(c, x1, CYo); if (ogX(c, 1.95)) ogTap(c, x2, CYo); if (ogX(c, 3.5)) ogBub(c, x2 + 44, CYo - 36, '#60a5fa');
    return [chip(x1, 38, 25, s1, 0), chip(x2, 50, 25, s2, k), ogP(x0, CYo, 34, 23, 23, 0, 5, SMT, SMB, .93)];
  } },
/* 3 黑膠唱片：唱片從液態封套裡滑出來，邊轉邊播 */
{ id: 'vn', title: 'Vinyl Sleeve', short: '黑膠', L: 7.5, tap: .95,
  html: () => ogT('lab', CXo, 82, 'Now playing · Vinyl', 'lav') + ogT('play', CXo - 60, CYo, OG_I.play, 'playbtn') +
    `<svg class="ogdisc" data-k="disc" viewBox="-32 -32 64 64"><g>${[27, 23, 19, 15].map(r => `<circle r="${r}"/>`).join('')}<path d="M0 -27A27 27 0 0 1 19 -19" class="hl"/><circle r="6" class="lb"/><circle r="2.2" class="ct"/></g></svg>` +
    `<span class="ogt vtxt" data-k="txt" style="left:${CXo - 40}px;top:${CYo}px"><b>Midnight Glass</b><small>02:14 · <em>Paused</em></small></span>` +
    `<span class="ogeq" data-k="eq" style="left:${CXo + 98}px;top:${CYo}px">${'<i></i>'.repeat(5)}</span>`,
  frame(c, t){
    const $ = c.$, cx = CXo + 20, back = ogIoc(ogSeg(t, 6.5, 7.3));
    const disc = ogCl(ogBack(ogSeg(t, 1, 1.9)) * 1.04, 0, 1.12) * (1 - back);
    const dx = ogL(cx - 66, cx - 118, disc), k = ogL(34, 18, ogSs(ogSeg(disc, .3, .9))), on = ogSs(ogSeg(t, 1.6, 2)) * (1 - ogSeg(t, 6.3, 6.6));
    const P = [ogSmoke(cx, CYo, 106, 28, 28)];
    if (disc > .02) P.push(ogP(dx, CYo, 30, 30, 30, k, 3, [.09, .15, .34], [.36, .6, .94], 1));
    ogXY($.disc, dx, CYo); ogO($.disc, ogSs(ogSeg(disc, .15, .5))); $.disc.firstElementChild.setAttribute('transform', `rotate(${(c.t * 145) % 360})`);
    ogO($.play, 1 - ogSs(ogSeg(t, 1, 1.3)) + ogSs(ogSeg(t, 7, 7.4))); ogO($.lab, on); ogO($.eq, on);
    $.txt.style.opacity = (.62 + .38 * ogSs(ogSeg(t, 1.2, 1.6)) * (1 - back)).toFixed(3); $.txt.querySelector('em').textContent = disc > .3 ? 'Playing' : 'Paused';
    $.eq.querySelectorAll('i').forEach((b, i) => { b.style.height = (5 + 13 * Math.abs(Math.sin(c.t * (5 + i * 1.3) + i * 1.7)) * on) + 'px'; });
    if (ogX(c, .95)) ogTap(c, CXo - 60, CYo);
    return P;
  } },
/* 4 ⌘K 指令面板：小鍵帽在 2D 裡綻開成面板，選一行，收成綠色「已部署」 */
{ id: 'cm', title: 'Command Sheet', short: '指令', L: 7.8, tap: .95,
  html: () => ogT('key', CXo, CYo, '⌘K', 'keycap') +
    `<div class="ogsheet" data-k="sheet" style="left:${CXo - 128}px"><div class="hd"><span>&gt; quartz_action</span><em>ESC</em></div><i class="sel" data-k="sel"></i>` +
    [['Export 60fps Master', '⌘E'], ['Copy SDF Contour', '⌘C'], ['Deploy to production', '⌘↵']].map((r, i) => `<div class="row" data-r="${i}" style="top:${[55, 97, 139][i]}px"><span>${r[0]}</span><em>${r[1]}</em></div>`).join('') + '</div>' +
    ogT('done', CXo, CYo, OG_I.ck + 'Deployed live', 'pill bold'),
  frame(c, t){
    const $ = c.$, op = ogBack(ogSeg(t, 1, 1.55)), cl = ogIoc(ogSeg(t, 4, 4.6)), rs = ogIoc(ogSeg(t, 7.1, 7.7));
    let hw = ogL(42, 128, op), hh = ogL(28, 88, op), r = ogL(16, 22, op);
    if (cl > 0) { hw = ogL(128, 92, cl); hh = ogL(88, 28, cl); r = ogL(22, 28, cl); }
    if (rs > 0) { hw = ogL(92, 42, rs); hh = 28; r = ogL(28, 16, rs); }
    const g = cl * (1 - rs);
    const rows = [CYo - 34, CYo + 8, CYo + 50], idx = t < 2.5 ? 0 : t < 3.3 ? 1 : 2;
    const ry = t < 2.5 ? rows[0] : t < 3.3 ? ogL(rows[0], rows[1], ogBack(ogSeg(t, 2.5, 2.85))) : ogL(rows[1], rows[2], ogBack(ogSeg(t, 3.3, 3.65)));
    ogO($.sheet, ogSeg(t, 1.35, 1.7) * (1 - ogSeg(t, 3.95, 4.12))); $.sel.style.top = (ry - (CYo - 88) - 16).toFixed(1) + 'px';
    $.sheet.querySelectorAll('.row').forEach((e, i) => e.classList.toggle('on', i === idx));
    ogO($.key, Math.max(1 - ogSeg(t, 1, 1.15), ogSeg(t, 7.35, 7.6))); ogRv($.done, ogSeg(t, 4.5, 5)); ogO($.done, 1 - ogSeg(t, 7, 7.15));
    if (ogX(c, .95)) ogTap(c, CXo, CYo); if (ogX(c, 2.4)) ogTap(c, CXo, rows[1]); if (ogX(c, 3.2)) ogTap(c, CXo, rows[2]); if (ogX(c, 3.85)) ogTap(c, CXo, rows[2]);
    if (ogX(c, 4.75)) ogBub(c, CXo + 76, CYo - 40, '#34d399');
    return [ogP(CXo, CYo, hw, hh, r, 0, 5, ogMix(SMT, GRT, g), ogMix(SMB, GRB, g), ogL(.93, 1, g))];
  } },
/* 5 AI 思考：按鈕散成三顆液態球，以 8 字形軌道互相吸合，最後合成藍色「完成」 */
{ id: 'ai', title: 'AI Singularity', short: 'AI', L: 8, tap: .95,
  html: () => ['Reasoning...', 'Synthesizing...', 'Finalizing...'].map((s, i) => ogT('l' + i, CXo, 66, s, 'lav')).join('') +
    ogT('idle', CXo, CYo, OG_I.sp + 'Ask AI', 'pill big ico-lav') + ogT('done', CXo, CYo, OG_I.sp + 'Done · 3 steps', 'pill big'),
  frame(c, t){
    const $ = c.$, sp = ogSs(ogSeg(t, 1, 1.55)), mg = ogIoc(ogSeg(t, 5.6, 6.15)), dp = ogBack(ogSeg(t, 6, 6.5)), rs = ogIoc(ogSeg(t, 7.4, 8));
    const P = [], sc = sp * (1 - mg);
    if (t < 6) { const p = 1 - sp; if (p > .01) P.push(ogSmoke(CXo, CYo, 74 * p + 6 * sp, 28 * p + 6 * sp, 28)); }
    else { const w = rs > 0 ? ogL(104, 74, rs) : 104 * dp + 8, h = rs > 0 ? ogL(30, 28, rs) : 30 * dp + 6; P.push(ogP(CXo, CYo, w, h, 30, 0, 4, ogMix([.2, .36, .86], SMT, rs), ogMix([.24, .6, .97], SMM, rs), ogL(1, .93, rs))); }
    if (sc > .01) {
      const ph = (t - 1) * 2.4;
      [24, 21, 21].forEach((rr, i) => { const a = ph + i * 2.094; P.push(ogP(CXo + Math.cos(a) * 46 * sc, CYo + Math.sin(2 * a) * 24 * sc, rr * sc, rr * sc, rr * sc, 26, 3, [.43, .38, .88], [.24, .78, .99], .97)); });
    }
    [[1.5, 3], [3, 4.5], [4.5, 5.6]].forEach((w, i) => ogO($['l' + i], ogSeg(t, w[0], w[0] + .25) * (1 - ogSeg(t, w[1] - .2, w[1]))));
    ogO($.idle, Math.max(1 - ogSeg(t, 1, 1.2), ogSeg(t, 7.7, 8))); ogRv($.done, ogSeg(t, 6.3, 6.75)); ogO($.done, 1 - ogSeg(t, 7.4, 7.6));
    if (ogX(c, .95)) ogTap(c, CXo, CYo); if (ogX(c, 6.45)) ogBub(c, CXo + 88, CYo - 42, '#60a5fa');
    return P;
  } },
/* 6 MagSafe 充電：磁吸圓片吸進電池膠囊，綠色電量像浪一樣往右推 */
{ id: 'mg', title: 'MagSafe Charge', short: '充電', L: 8, tap: .9,
  html: () => ogT('lab', CXo, 80, 'MagSafe connected', 'mint') + `<span class="ogpuck" data-k="puck">${OG_I.bolt}</span>` +
    ogT('ic', 0, CYo, OG_I.bolt, 'bolt') + `<span class="ogt mtxt" data-k="txt" style="left:${CXo - 30}px;top:${CYo}px">Low battery</span>` + ogT('pct', CXo + 98, CYo, '18%', 'pct'),
  frame(c, t){
    const $ = c.$, cc = CXo + 24, le = cc - 100, rs = ogIoc(ogSeg(t, 7.2, 7.9)), d = ogIoc(ogSeg(t, 1, 1.8)) * (1 - rs);
    const ch = ogSs(ogSeg(t, 2, 5)), lvl = rs > 0 ? ogL(1, .18, rs) : ogL(.18, 1, ch), wx = le + 200 * lvl;
    const puckX = ogL(CXo - 114, le + 26, d), dockK = ogL(0, 32, ogSs(d)), green = ogSs(ogSeg(t, 1.6, 2)) * (1 - ogSs(ogSeg(t, 7.2, 7.6)));
    const fill = ogMix(RED, [.16, .8, .56], green), wr = (25 + 2.5 * Math.sin(c.t * 9)) * ogSs(ogSeg(t, 2, 2.3)) * (1 - ogSs(ogSeg(t, 4.6, 5)));
    const full = ogSs(ogSeg(t, 4.8, 5.2)) * (1 - ogSs(ogSeg(t, 7.2, 7.5)));
    const P = [full > .02 ? ogP(cc, CYo, 100, 28, 28, 0, 4, ogMix(fill, [.1, .58, .42], full), ogMix(fill, [.26, .88, .62], full), 1) : ogP(cc, CYo, 100, 28, 28, 0, 2, SMM, fill, .94, wx)];
    if (d < .96) P.push(ogP(puckX, CYo, 22, 22, 22, dockK, 5, SMT, SMB, .95));
    if (wr > .5) P.push(ogP(wx, CYo, wr, wr, wr, 24, 0, fill, fill, 1));
    ogXY($.puck, puckX, CYo); ogO($.puck, 1 - ogSs(ogSeg(d, .75, 1))); ogXY($.ic, le + 26, CYo);
    $.ic.style.color = green > .5 ? '#a7f3d0' : '#fff';
    const pc = Math.round(lvl * 100); $.pct.textContent = pc + '%'; $.txt.textContent = t < 2 || t > 7.6 ? 'Low battery' : t < 5 ? 'Charging' : 'Charged'; if (t > 7.2 && t <= 7.6) $.pct.textContent = '100%';
    ogO($.lab, ogSs(ogSeg(t, 1.6, 2)) * (1 - ogSeg(t, 6.8, 7.2)));
    if (ogX(c, .9)) ogTap(c, CXo - 114, CYo); if (ogX(c, 5.05)) ogBub(c, CXo + 112, CYo - 40, '#34d399');
    return P;
  } },
/* 7 液態溫度旋鈕：拖動時，軌道上的小珠子從旋鈕邊緣被拉出來（smin 22），顏色跟著冷暖變 */
{ id: 'dl', title: 'Liquid Dial', short: '旋鈕', L: 8, tap: 1,
  html: () => `<svg class="ogdial" data-k="svg" viewBox="0 0 ${OG_W} ${OG_H}"><g data-k="ticks"></g><path class="trk"/><path class="arc"/></svg>` +
    ogT('val', CXo, CYo - 7, '67°', 'dval') + ogT('cat', CXo, CYo + 19, 'COOL', 'dcat') + '<i class="ogbead" data-k="bead"></i><i class="ogring" data-k="ring"></i>',
  init(c){ const g = c.el.querySelector('[data-k="ticks"]'); let s = ''; for (let i = 0; i < 28; i++) { const a = (-225 + 270 * i / 27) * Math.PI / 180; s += `<line x1="${(CXo + Math.cos(a) * 80).toFixed(1)}" y1="${(CYo + Math.sin(a) * 80).toFixed(1)}" x2="${(CXo + Math.cos(a) * 87).toFixed(1)}" y2="${(CYo + Math.sin(a) * 87).toFixed(1)}"/>`; } g.innerHTML = s; c.ticks = [...g.children]; },
  frame(c, t){
    const $ = c.$;
    let v, pull;
    if (c.drag) { v = c.drag.v; pull = c.drag.pull = ogL(c.drag.pull, 1, .25); }
    else if (c.hold && c.hold.until > performance.now()) { v = c.hold.v; pull = c.hold.pull = ogL(c.hold.pull, 0, .2); }
    else {
      v = t < 1.2 ? .23 : t < 3.4 ? ogL(.23, .7, ogIoc(ogSeg(t, 1.2, 3.4))) : t < 4 ? .7 : t < 5.6 ? ogL(.7, .5, ogIoc(ogSeg(t, 4, 5.6))) : t < 7.6 ? .5 : ogL(.5, .23, ogIoc(ogSeg(t, 7.6, 8)));
      pull = ogSs(ogSeg(t, 1, 1.25)) * (1 - ogSs(ogSeg(t, 5.7, 6.1)));
    }
    const T = Math.round(60 + 30 * v), tc = T <= 66 ? [.38, .6, .98] : T < 72 ? ogMix([.38, .6, .98], [.75, .52, .99], (T - 66) / 6) : T <= 76 ? [.75, .52, .99] : T < 79 ? ogMix([.75, .52, .99], [.99, .57, .4], (T - 76) / 3) : [.99, .57, .4];
    const rad = ogL(-225, 45, v) * Math.PI / 180, dist = 66 - 4 + pull * 15, bx = CXo + Math.cos(rad) * dist, by = CYo + Math.sin(rad) * dist, br = 12 + pull * 4.5;
    const col = ogCss(tc), arc = (r, a0, a1) => { const p = a => [(CXo + Math.cos(a * Math.PI / 180) * r).toFixed(2), (CYo + Math.sin(a * Math.PI / 180) * r).toFixed(2)]; const s = p(a0), e = p(a1); return `M${s[0]} ${s[1]}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0]} ${e[1]}`; };
    const ang = ogL(-225, 45, v);
    $.svg.querySelector('.trk').setAttribute('d', arc(54, -225, 45)); $.svg.querySelector('.arc').setAttribute('d', arc(54, -225, Math.max(-224.5, ang)));
    $.svg.style.setProperty('--tc', col); c.ticks.forEach((l, i) => l.classList.toggle('on', i / 27 <= v + .001));
    $.val.textContent = T + '°'; $.cat.textContent = T < 70 ? 'COOL' : T < 78 ? 'IDEAL' : 'WARM';
    ogXY($.bead, bx, by); $.bead.style.background = col; $.bead.style.boxShadow = `0 0 10px ${col}`;
    ogXY($.ring, bx + Math.cos(rad) * 8, by + Math.sin(rad) * 8); ogO($.ring, c.user ? 0 : ogSs(ogSeg(pull, .3, .8)));
    const knobB = ogMix([.27, .28, .34], tc, .38);
    return [ogP(CXo, CYo, 66, 66, 66, 0, 3, [.13, .14, .18], knobB, .95), ogP(bx, by, br, br, br, 22, 3, [.15, .16, .2], ogMix([.3, .31, .37], tc, .15), .95)];
  } },
/* 8 通知堆疊：一顆膠囊往下展開成三張卡片（手風琴），看完收回變綠色「都看完了」 */
{ id: 'nt', title: 'Notification Stack', short: '通知', L: 8, tap: .95,
  html: () => ogT('idle', CXo, CYo, '<i class="rdot"></i>3 new alerts', 'pill') + ogT('done', CXo, CYo, OG_I.ck + 'All caught up', 'pill bold') +
    [['PR #418 merged', '2m', '#818cf8'], ['Build passed', '5m', '#34d399'], ['New comment', '9m', '#22d3ee']].map((r, i) => `<span class="ogrow" data-k="r${i}" style="--d:${r[2]}"><i></i><b>${r[0]}</b><em>${r[1]}</em></span>`).join(''),
  frame(c, t){
    const $ = c.$, cl = ogIoc(ogSeg(t, 4, 4.7)), P0 = ogSs(ogSeg(t, 1, 1.9)) * (1 - cl), P1 = ogBack(ogSeg(t, 1.05, 1.7)) * (1 - cl), P2 = ogBack(ogSeg(t, 1.2, 1.9)) * (1 - cl);
    const dn = ogBack(ogSeg(t, 4.7, 5.2)), rs = ogIoc(ogSeg(t, 7.3, 8));
    const hY = ogL(CYo, CYo - 60, P0), ys = [hY, ogL(hY, CYo, P1), ogL(hY, CYo + 60, P2)], k = ogL(34, 8.5, ogSs(ogSeg(P0, .35, .9))), cw = ogL(100 * .9, 118, ogCl(P0));
    let hw = ogL(100, 118, P0), hh = 24, r = 21, g = 0;
    if (t >= 4.7) { g = dn * (1 - rs); hw = ogL(100, 94, g); hh = ogL(24, 28, g); r = ogL(21, 28, g); }
    const P = [ogP(CXo, ys[0], hw, hh, r, 0, 5, ogMix(SMT, GRT, g), ogMix(SMB, GRB, g), ogL(.93, 1, g))];
    if (P0 > .01) for (let i = 1; i < 3; i++) P.push(ogP(CXo, ys[i], cw, 23, 20, k, 5, SMT, SMB, .93));
    const ro = ogSs(ogSeg(P0, .6, 1));
    for (let i = 0; i < 3; i++) { ogXY($['r' + i], CXo, ys[i]); ogO($['r' + i], ro); }
    ogO($.idle, (1 - ogSeg(t, 1, 1.2)) * (t < 4.5 ? 1 : 0) + ogSeg(t, 7.7, 8)); ogRv($.done, ogSeg(t, 4.95, 5.4)); ogO($.done, 1 - ogSeg(t, 7.3, 7.5));
    if (ogX(c, .95)) ogTap(c, CXo, CYo); if (ogX(c, 3.9)) ogTap(c, CXo, CYo - 60); if (ogX(c, 5.1)) ogBub(c, CXo + 80, CYo - 40, '#34d399');
    return P;
  } },
/* 9 取色器：顏料滴從色珠飛進色條被吸收，濺起小水珠、盪出一圈漣漪，色條換色 */
{ id: 'cp', title: 'Color Pipette', short: '取色', L: 8.4, tap: .12,
  html: () => [0, 1, 2, 3].map(i => `<span class="ogsw" data-k="s${i}" style="left:${CXo - 96 + 64 * i}px;top:${[CYo - 50, CYo - 58, CYo - 58, CYo - 50][i]}px;--c:${['#38bdf8', '#a78bfa', '#fb7185', '#fbbf24'][i]}"><i></i></span>`).join('') +
    `<span class="ogrip" data-k="rip" style="left:${CXo - 125}px;top:${CYo + 22 - 28}px"><i></i></span>` +
    ogT('dot', CXo - 92, CYo + 22, '', 'cdot') + `<span class="ogt chex" data-k="hex" style="left:${CXo - 70}px;top:${CYo + 22}px">#818CF8</span>` + ogT('nm', CXo + 106, CYo + 22, 'Indigo', 'cname'),
  frame(c, t){
    const $ = c.$, SW = [[.22, .74, .97], [.51, .55, .97], [.98, .44, .52], [.98, .75, .14]], HEX = ['#38BDF8', '#818CF8', '#FB7185', '#FBBF24'], NM = ['Sky', 'Indigo', 'Coral', 'Amber'];
    const ORD = [0, 2, 3, 1], j = Math.min(3, Math.floor(t / 2.1)), u = t - j * 2.1, tg = ORD[j], pv = ORD[(j + 3) % 4], BY = CYo + 22;
    const sx = CXo - 96 + 64 * tg, sy = [CYo - 50, CYo - 58, CYo - 58, CYo - 50][tg];
    const fp = ogSeg(u, .25, .85), cu = ogSs(ogSeg(u, .82, 1.1)), cc = ogMix(SW[pv], SW[tg], cu);
    const P = [ogP(CXo, BY, 125, 28, 28, 0, 5, ogMix(SMT, cc, .42), ogMix(SMB, cc, .3), .95)];
    if (fp > 0 && fp < 1) { const fx = ogL(sx, CXo, ogIoc(fp)), fy = ogL(sy, BY, ogInc(fp)), fr = ogL(15, 11, fp); P.push(ogP(fx, fy, fr, fr, fr, ogL(12, 34, ogSs(ogSeg(fp, .35, .85))), 3, ogMix(SW[tg], [0, 0, 0], .25), ogMix(SW[tg], [1, 1, 1], .25), 1)); }
    const spl = ogSeg(u, .85, 1.35);
    if (spl > 0 && spl < 1) [[-26, 14, 5], [4, 20, 4], [30, 12, 4.5]].forEach(q => { const rr = q[2] * (1 - spl * .55); P.push(ogP(CXo + q[0] * (.4 + spl), BY - 26 - Math.sin(Math.PI * spl) * q[1], rr, rr, rr, 10, 0, cc, cc, 1)); });
    for (let i = 0; i < 4; i++) { const e = $['s' + i]; e.classList.toggle('ogout', i === tg && u > .2 && u < 1.25); }
    const wp = ogSeg(u, .85, 1.45), ri = $.rip.firstElementChild; ri.style.transform = `translate(-50%,-50%) scale(${(wp * 175 / 50).toFixed(3)})`; ri.style.borderColor = ogCss(SW[tg]); ogO(ri, (1 - wp) * .7 * (wp > 0 ? 1 : 0));
    const k2 = cu > .5 ? tg : pv; $.dot.style.background = ogCss(cc); $.dot.style.boxShadow = `0 0 10px ${ogCss(cc)}`; $.hex.textContent = HEX[k2]; $.nm.textContent = NM[k2];
    if (Math.abs(u - .12) < .02 && !c.tapped) { c.tapped = true; ogTap(c, sx, sy); } if (u > .5) c.tapped = false;
    if (ogX(c, j * 2.1 + .95)) ogBub(c, CXo + 112, BY - 40, HEX[tg]);
    return P;
  } }
];

/* ───────── 外框與繪製 ───────── */
function ogHTML(name){
  return `<div class="ogx" data-view="one" role="group" aria-label="${name}示範">
    <div class="ogbar"><b>${name}</b><span class="ogtabs">${OG_C.map((c, i) => `<button type="button" data-og="${i}">${c.short}</button>`).join('')}</span><button type="button" data-ogv="grid">總覽</button></div>
    <div class="ogv"><canvas class="ogcv"></canvas>${OG_C.map((c, i) => `<div class="ogc" data-i="${i}"><b class="ogtitle">${c.title}</b><div class="ogs"><div class="ogi">${c.html()}<i class="ogtap"></i></div></div></div>`).join('')}</div>
    <p class="oghint">點元件重播　旋鈕可以拖</p>
  </div>`;
}
function ogGL(x){
  const cv = x.querySelector('.ogcv'), gl = cv.getContext('webgl', {premultipliedAlpha: true, antialias: false, alpha: true});
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; };
  const v = sh(gl.VERTEX_SHADER, OG_VS), f = sh(gl.FRAGMENT_SHADER, OG_FS); if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uO', 'uS', 'uN', 'uG', 'uP', 'uA', 'uB'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
  gl.enable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0);
  return {gl, U, cv, G: new Float32Array(OG_MAX * 4), P: new Float32Array(OG_MAX * 4), A: new Float32Array(OG_MAX * 4), B: new Float32Array(OG_MAX * 4)};
}
function ogFit(x){
  const v = x.querySelector('.ogv'), grid = x.dataset.view === 'grid';
  x.querySelectorAll('.ogc').forEach(c => { const w = c.clientWidth; c.style.setProperty('--s', (w / OG_W).toFixed(4)); });
  const R = x._R; if (!R) return; const dpr = Math.min(window.devicePixelRatio || 1, x._thumb ? 1.5 : 2);
  R.cv.width = Math.round(v.clientWidth * dpr); R.cv.height = Math.round(v.clientHeight * dpr); R.dpr = dpr;
}
function ogDraw(x){
  const R = x._R; if (!R) return; const {gl, U} = R, vr = x.querySelector('.ogv').getBoundingClientRect(), H = R.cv.height, dpr = R.dpr;
  gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, R.cv.width, H); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
  for (const c of x._comps) {
    if (!c.visible || !c.prims) continue;
    const r = c.inner.getBoundingClientRect(), s = r.width / OG_W * dpr, ox = (r.left - vr.left) * dpr, oy = H - (r.top - vr.top) * dpr;
    const sx = Math.max(0, Math.floor((c.box.left - vr.left) * dpr)), sy = Math.max(0, Math.floor(H - (c.box.bottom - vr.top) * dpr));
    gl.scissor(sx, sy, Math.ceil(c.box.width * dpr), Math.ceil(c.box.height * dpr));
    const n = Math.min(OG_MAX, c.prims.length);
    for (let i = 0; i < n; i++) { const p = c.prims[i]; R.G.set([p[0], p[1], p[2], p[3]], i * 4); R.P.set([p[4], p[5], p[6], p[7]], i * 4); R.A.set([p[8], p[9], p[10], p[11]], i * 4); R.B.set([p[12], p[13], p[14], p[15]], i * 4); }
    gl.uniform2f(U.uO, ox, oy); gl.uniform1f(U.uS, s); gl.uniform1i(U.uN, n);
    gl.uniform4fv(U.uG, R.G); gl.uniform4fv(U.uP, R.P); gl.uniform4fv(U.uA, R.A); gl.uniform4fv(U.uB, R.B);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
function ogView(x, view, idx){
  x.dataset.view = view; if (idx != null) x._cur = idx;
  x._comps.forEach((c, i) => { c.el.classList.toggle('on', view === 'grid' || i === x._cur); });
  x.querySelectorAll('[data-og]').forEach(b => b.classList.toggle('on', view === 'one' && +b.dataset.og === x._cur));
  x.querySelector('[data-ogv]').classList.toggle('on', view === 'grid');
  ogFit(x);
}
let ogIO = null;
function initOgs(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!ogIO && 'IntersectionObserver' in window) ogIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .05});
  document.querySelectorAll('.ogx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x._thumb = thumb; x.classList.toggle('thumb', thumb); x._vis = true; x._cur = 0; x._auto = true;
    x._comps = OG_C.map((d, i) => {
      const el = x.querySelector(`.ogc[data-i="${i}"]`), c = Object.assign(Object.create(d), {el, inner: el.querySelector('.ogi'), t: i * .7 % d.L, pt: 0, $: {}});
      el.querySelectorAll('[data-k]').forEach(e => { c.$[e.dataset.k] = e; }); if (d.init) d.init(c); return c;
    });
    x._R = ogGL(x); if (!x._R) x.classList.add('nogl');
    ogView(x, thumb ? 'grid' : 'one', 0); if (ogIO) ogIO.observe(x);
    if ('ResizeObserver' in window) new ResizeObserver(() => ogFit(x)).observe(x.querySelector('.ogv'));
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      const b = ev.target.closest('[data-og]'), g = ev.target.closest('[data-ogv]');
      if (b) { x._auto = false; const c = x._comps[+b.dataset.og]; c.t = 0; c.pt = 0; return ogView(x, 'one', +b.dataset.og); }
      if (g) { x._auto = false; return ogView(x, x.dataset.view === 'grid' ? 'one' : 'grid'); }
      const ce = ev.target.closest('.ogc'); if (!ce) return;
      const c = x._comps[+ce.dataset.i]; if (c.id === 'dl' && c.dragged) { c.dragged = false; return; }
      if (x.dataset.view === 'grid') { x._auto = false; return ogView(x, 'one', +ce.dataset.i); }
      x._auto = false; c.user = true; c.t = Math.max(0, c.tap - .05); c.pt = c.t;
    });
    /* 旋鈕可以拖 */
    const dial = x._comps.find(c => c.id === 'dl'), toV = ev => { const r = dial.inner.getBoundingClientRect(), s = r.width / OG_W, px = (ev.clientX - r.left) / s - CXo, py = (ev.clientY - r.top) / s - CYo; let a = Math.atan2(py, px) * 180 / Math.PI; if (a > 45 && a < 135) return a < 90 ? 1 : 0; if (a >= 135) a -= 360; return ogCl((a + 225) / 270); };
    dial.el.addEventListener('pointerdown', ev => {
      if (thumb || x.dataset.view === 'grid') return; ev.preventDefault(); x._auto = false; dial.user = true; dial.drag = {v: toV(ev), pull: 0}; dial.dragged = true;
      try { dial.el.setPointerCapture(ev.pointerId); } catch (_) {}
      const mv = e => { dial.drag.v = toV(e); }, up = () => { dial.hold = {v: dial.drag.v, pull: dial.drag.pull, until: performance.now() + 4000}; dial.drag = null; dial.el.removeEventListener('pointermove', mv); dial.el.removeEventListener('pointerup', up); dial.el.removeEventListener('pointercancel', up); };
      dial.el.addEventListener('pointermove', mv); dial.el.addEventListener('pointerup', up); dial.el.addEventListener('pointercancel', up);
    });
    let last = performance.now();
    const frame = now => {
      if (!x.isConnected) { if (ogIO) ogIO.unobserve(x); return; }
      requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); if (!x._vis || document.hidden) { last = now; return; }
      if ((thumb || matchMedia('(pointer: coarse)').matches) && now - last < 32) return; last = now;
      const grid = x.dataset.view === 'grid';
      for (const [i, c] of x._comps.entries()) {
        c.visible = grid || i === x._cur; if (!c.visible) continue;
        c.pt = c.t; c.t += still ? 0 : dt;
        if (c.t >= c.L) { c.t -= c.L; c.pt = -1; c.user = false; if (!grid && x._auto && i === x._cur) { const nx = (i + 1) % OG_C.length, n = x._comps[nx]; n.t = 0; n.pt = -1; ogView(x, 'one', nx); } }
        c.prims = c.frame(c, c.t); c.box = c.el.getBoundingClientRect();
      }
      ogDraw(x);
    };
    requestAnimationFrame(frame);
  });
}
