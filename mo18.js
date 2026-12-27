/* MO-18 十六個網頁動效工具展間（原片：bydpau1〈這 16 個系統〉）。3D 場景用 three.js（vendor/，進到畫面才載入） */
const RG_L = [
  ['Barba.js', '13.0K', '像 App', '流暢切換頁面', '換頁不整頁重載，舊頁滑出、新頁滑入。多頁網站想要像 App 一樣順時用。'],
  ['Theatre.js', '13.3K', '用時間軸', '為任何場景製作動畫', '有視覺化時間軸的動畫編輯器，適合要精修節奏的開場動畫或 3D 鏡頭。'],
  ['Paper.js', '15.3K', '用程式碼', '讓向量藝術任意變形', '在畫布上畫向量圖形並即時變形，適合會動的線條、波浪、流程圖。'],
  ['Typed.js', '16.3K', '會自己打字的', '標題特效', '標題一個字一個字打出來、刪掉、再打下一句。首頁標語、AI 回覆效果用。'],
  ['Lenis', '17.9K', '流暢的', '捲動體驗', '把整頁捲動變得平滑有慣性。長頁面、說故事式的頁面先裝這個。'],
  ['Matter.js', '18.0K', '在網站上', '實現重力與碰撞效果', '2D 物理引擎：東西會掉下來、彈跳、互撞。適合可玩的小互動。'],
  ['p5.js', '24.0K', '只需幾行程式碼', '就能打造生成藝術', '用很少的程式畫出會變化的圖形，適合背景、資料視覺化草稿。'],
  ['AOS', '28.0K', '捲動浮現的', '區塊動畫', '捲到哪裡、哪一塊就淡入或上移出現。最省事的進場動畫。'],
  ['GSAP', '32.6K', '專業級的', '網頁動畫', '最完整的動畫工具：時間軸、交錯、捲動觸發都有。複雜動畫的首選。'],
  ['Lottie', '33.2K', '將 After Effects 動畫', '轉成極小檔案', '播放設計師做好的向量動畫檔，適合圖示、載入中、成功打勾。'],
  ['React Three Fiber', '34.5K', '用 React 元件', '打造 3D 場景', '在 React 專案裡用元件的寫法做 3D。專案本來就是 React 時用它。'],
  ['Motion', '37.0K', '帶有彈簧效果的', '卡片與按鈕', 'React 的介面動畫庫（前身 Framer Motion）：彈簧、拖曳、版面過渡。'],
  ['Swiper', '41.9K', '觸控的滑動區塊', '與 3D 輪播', '手指左右滑的輪播，支援 3D 封面流。手機上的卡片輪播用它。'],
  ['PixiJS', '49.2K', '基於 WebGL 的', '超高效 2D 圖形渲染', '一次畫上千個 2D 物件也不卡，適合粒子、大量節點的畫面。'],
  ['Anime.js', '76.2K', '用單一 API', '讓萬物動起來', '輕量動畫庫，交錯（stagger）效果特別好寫。小專案、格狀動畫用。'],
  ['Three.js', '121.7K', '在瀏覽器中', '打造 3D 世界', '網頁 3D 的基礎：模型、燈光、陰影。這個示範本身就是用它做的。']
];
let rgThreeP = null; const rgThree = () => rgThreeP || (rgThreeP = import('./vendor/three.module.min.js'));
function rgHTML(name){
  return `<div class="rgx"><div class="rgst"><canvas></canvas><div class="rgov"><p class="rgtop"><span>給 AI 用的 16 個動效工具</span><b class="rgct"></b></p><div class="rgcap"><p class="rgh"></p><h4></h4><small></small></div></div><p class="rgload">載入 3D 場景…</p></div>
<div class="rgchips">${RG_L.map((l, i) => `<button data-i="${i}">${i + 1} ${l[0]}</button>`).join('')}<button data-i="16">全景</button></div>
<p class="rgzh"></p>
<div class="rgbar"><b>動效工具展間</b><button data-rg="prev" aria-label="上一間">‹</button><button data-rg="next" aria-label="下一間">›</button><button data-rg="all">全景</button><button data-rg="auto" class="on">自動示範</button></div>
<p class="rghint">在畫面上左右滑可以換一間；每一間的藍色物件就是那個工具在做的事。星數照原片畫面，會隨時間變動。</p></div>`;
}
function initRgs(){
  document.querySelectorAll('.rgx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), st = q('.rgst'), cv = q('canvas');
    const S = {i: 0, all: false, auto: true, autoWas: 0, idle: 0, tok: 0, ready: false}, now = () => Date.now() / 1000;
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; if (x._vis) boot(); })).observe(x);
    function ui(){
      const l = RG_L[S.i]; st.classList.toggle('all', S.all);
      q('.rgct').textContent = S.all ? '17/17' : `${S.i + 1}/17`;
      q('.rgh').innerHTML = S.all ? '十六間展間<br>排成一圈' : l[2] + '<br>' + l[3]; q('.rgcap h4').textContent = S.all ? '全景' : l[0]; q('.rgcap small').textContent = S.all ? '' : '★ ' + l[1];
      q('.rgzh').textContent = S.all ? '俯視全景：16 個工具依 GitHub 星數由少到多排成一圈。點下面任何一個名字回到那一間。' : `${l[0]}：${l[4]}`;
      x.querySelectorAll('.rgchips button').forEach((b, k) => { const on = S.all ? k === 16 : k === S.i; b.classList.toggle('on', on); if (on && !thumb) { const c = b.parentNode; c.scrollTo({left: b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'}); } });
      q('[data-rg="all"]').classList.toggle('on', S.all);
    }
    function go(i){ S.all = i === 16; if (!S.all) S.i = (i + 16) % 16; ui(); }
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; } }
    x.addEventListener('click', e => {
      const c = e.target.closest('[data-i]'), b = e.target.closest('[data-rg]'); if (!c && !b) return; manual();
      if (c) return go(+c.dataset.i);
      const k = b.dataset.rg; if (k === 'prev') go(S.all ? S.i : S.i - 1); else if (k === 'next') go(S.all ? S.i : S.i + 1); else if (k === 'all') go(S.all ? S.i : 16);
      else { S.auto = !S.auto; b.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else S.tok++; }
    });
    let tx = null; st.addEventListener('touchstart', e => { tx = e.touches[0].clientX; manual(); }, {passive: true});
    st.addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 36 && !S.all) go(S.i + (d < 0 ? 1 : -1)); }, {passive: true});
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    async function demo(){ const tk = ++S.tok; while (tk === S.tok) { if (!(await sleep(thumb ? 2600 : 3600, tk))) return; if (x._vis === false || document.hidden) continue; if (S.all) go(0); else if (S.i === 15) { go(16); if (!(await sleep(3000, tk))) return; } else go(S.i + 1); } }
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    ui(); demo();
    let booted = false;
    function boot(){ if (booted) return; booted = true; rgThree().then(T => scene(T)).catch(() => { q('.rgload').textContent = '這個裝置無法顯示 3D 場景'; }); }
    function scene(T){
      let R; try { R = new T.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'low-power'}); } catch (e) { q('.rgload').textContent = '這個裝置無法顯示 3D 場景'; return; }
      q('.rgload').remove(); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, thumb ? 1 : 2));
      const sc = new T.Scene(); sc.background = new T.Color('#737f96'); sc.fog = new T.Fog('#737f96', 26, 64);
      const cam = new T.PerspectiveCamera(48, 1, .1, 120);
      sc.add(new T.HemisphereLight('#dfe8ff', '#2c3140', .85));
      const sun = new T.DirectionalLight('#ffffff', 3.3); sun.position.set(-6, 14, 7); sun.castShadow = true; sun.shadow.mapSize.set(thumb ? 1024 : 2048, thumb ? 1024 : 2048);
      Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 52}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sc.add(sun);
      const M = (c, o) => new T.MeshStandardMaterial(Object.assign({color: c, roughness: .78, metalness: 0}, o));
      const gray = M('#b9c2d2'), wallM = M('#aeb8ca', {side: T.DoubleSide}), dark = M('#23252d'), blue = M('#1f5ad0', {roughness: .55}), blueF = M('#1f5ad0', {roughness: .55, flatShading: true});
      const mesh = (g, m, p) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
      const ring = new T.Group(); sc.add(ring);
      const floor = mesh(new T.CircleGeometry(14.2, 64), gray, ring); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
      mesh(new T.CylinderGeometry(14.1, 14.1, 11, 64, 1, true), M('#c3ccdb', {side: T.BackSide}), ring).position.y = 5.5;
      const ledge = mesh(new T.TorusGeometry(14.0, .11, 6, 64), gray, ring); ledge.rotation.x = Math.PI / 2; ledge.position.y = 3.7;
      mesh(new T.CylinderGeometry(7.7, 7.7, .46, 64, 1, true), M('#1b1d24', {side: T.DoubleSide}), ring).position.y = .23;
      const rail = mesh(new T.TorusGeometry(7.7, .07, 6, 64), gray, ring); rail.rotation.x = Math.PI / 2; rail.position.y = .5;
      const N = 16, step = Math.PI * 2 / N, BR = 11.2;
      const ws = new T.Shape(); ws.moveTo(8.3, 0); ws.lineTo(14.08, 0); ws.lineTo(14.08, 10); ws.lineTo(12.4, 10); ws.lineTo(8.3, 2.6); ws.closePath();
      const wg = new T.ExtrudeGeometry(ws, {depth: .16, bevelEnabled: false}); wg.translate(0, 0, -.08);
      for (let i = 0; i < N; i++) mesh(wg, wallM, ring).rotation.y = Math.PI / 2 - (i + .5) * step;
      const ups = [], B = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m || blue);
      const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, cl = v => Math.max(0, Math.min(1, v));
      const spring = k => k <= 0 ? 0 : 1 - Math.exp(-6 * k) * Math.cos(11 * k);
      const mk = [
        g => { const fr = B(2.3, 1.6, .16), a = B(1.9, 1.25, .1, dark), b = B(1.9, 1.25, .1); fr.position.set(0, 1.15, -.1); [a, b].forEach(o => o.position.set(0, 1.15, .1)); g.add(fr, a, b, B(2.7, .12, 1)); g.children[3].position.y = .06;
          return t => { const k = ease(cl((t % 2.6) / 1.1)), sw = Math.floor(t / 2.6) % 2, A = sw ? b : a, C = sw ? a : b; A.position.x = -2.3 * k; C.position.x = 2.3 * (1 - k); A.scale.x = Math.max(.001, 1 - k); C.scale.x = Math.max(.001, k); A.position.x = -.95 * k; C.position.x = .95 * (1 - k); }; },
        g => { const bar = B(.08, 1.5, .08, dark), cube = B(.5, .5, .5); g.add(bar, cube, B(3, .1, .5)); g.children[2].position.y = .05; for (let i = 0; i < 7; i++) { const s = new T.Mesh(new T.SphereGeometry(.11, 12, 8), blue); s.position.set(-1.2 + i * .4, .2, .5); g.add(s); }
          return t => { const k = (Math.sin(t * 1.4) + 1) / 2, px = -1.3 + k * 2.6; bar.position.set(px, .8, .5); cube.position.set(px, 1.2 + Math.sin(k * Math.PI * 3) * .5, -.2); cube.rotation.set(k * 4, k * 3, 0); }; },
        g => { const rs = [0, 1].map(j => { const o = new T.Mesh(new T.PlaneGeometry(3.2, .6, 48, 1), M('#1f5ad0', {side: T.DoubleSide, roughness: .55})); o.position.y = .7 + j * .75; g.add(o); return o; });
          return t => rs.forEach((o, j) => { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i); p.setZ(i, Math.sin(X * 2.2 + t * 2.4 + j * 1.7) * .34); p.setY(i, (i > 48 ? -.3 : .3) + Math.sin(X * 1.5 - t * 1.8 + j) * .16); } p.needsUpdate = true; o.geometry.computeVertexNormals(); }); },
        g => { g.add(B(3.2, .1, .6)); g.children[0].position.y = .5; const cs = []; for (let i = 0; i < 8; i++) { const c = B(.3, .34, .3, i > 4 ? dark : blue); c.position.set(-1.3 + i * .36, .72, 0); g.add(c); cs.push(c); } const cur = B(.08, .44, .3, M('#f2f5fb')); g.add(cur);
          return t => { const p = t % 6, n = p < 2.4 ? Math.floor(p / .3) : p < 3.8 ? 8 : Math.max(0, 8 - Math.floor((p - 3.8) / .16)); cs.forEach((c, i) => c.visible = i < n); cur.position.set(-1.3 + Math.min(n, 8) * .36 - .12, .76, 0); cur.visible = (t * 2.5 % 1) < .6; }; },
        g => { const slab = B(1.3, 2.6, .22); slab.position.set(0, 1.35, 0); slab.rotation.x = -.16; const ball = new T.Mesh(new T.SphereGeometry(.26, 20, 14), blue); g.add(slab, ball); let y = 1.3;
          return (t, dt) => { const tg = 1.35 + Math.sin(Math.floor(t / 1.2) * 2.4) * .85; y += (tg - y) * Math.min(1, dt * 3.2); ball.position.set(0, y, .17 - (y - 1.35) * .16); }; },
        g => { const cs = []; for (let i = 0; i < 7; i++) { const c = B(.5, .5, .5); g.add(c); cs.push({o: c, v: 0, w: new T.Vector3()}); } let T0 = -9;
          return (t, dt) => { if (t - T0 > 4.2) { T0 = t; cs.forEach((c, i) => { c.o.position.set((Math.random() - .5) * 2.2, 3 + i * .7, (Math.random() - .5) * 1.2); c.v = 0; c.w.set(Math.random() * 5, Math.random() * 5, Math.random() * 5); }); }
            cs.forEach(c => { c.v -= 12 * dt; c.o.position.y += c.v * dt; if (c.o.position.y < .3) { c.o.position.y = .3; c.v = Math.abs(c.v) * .42; c.w.multiplyScalar(.5); if (c.v < .8) { c.v = 0; c.w.set(0, 0, 0); } } c.o.rotation.x += c.w.x * dt; c.o.rotation.y += c.w.y * dt; c.o.rotation.z += c.w.z * dt; }); for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) { const A = cs[i].o.position, Bp = cs[j].o.position, dx = A.x - Bp.x, dy = A.y - Bp.y, dz = A.z - Bp.z, dd = Math.hypot(dx, dy, dz); if (dd < .56 && dd > .001) { const k = (.56 - dd) / dd / 2; A.x += dx * k; A.z += dz * k; Bp.x -= dx * k; Bp.z -= dz * k; if (dy > 0) { A.y += dy * k * 2; cs[i].v = Math.max(cs[i].v, 0); } else { Bp.y -= dy * k * 2; cs[j].v = Math.max(cs[j].v, 0); } } } }; },
        g => { const ps = []; const cg = new T.CylinderGeometry(.07, .07, 1, 8); cg.translate(0, .5, 0); for (let a = 0; a < 10; a++) for (let b = 0; b < 7; b++) { const o = new T.Mesh(cg, blue); o.position.set(-1.26 + a * .28, 0, -.84 + b * .28); g.add(o); ps.push(o); }
          return t => ps.forEach(o => o.scale.y = .25 + (Math.sin(o.position.x * 2.6 + t * 1.9) + Math.cos(o.position.z * 3.1 - t * 1.3) + 2) * .34); },
        g => { const cs = []; for (let i = 0; i < 4; i++) { const c = B(.95, .62, .16, i % 3 ? blue : dark); c.userData.p = [-.55 + (i % 2) * 1.1, .55 + (i >> 1) * .85]; g.add(c); cs.push(c); }
          return t => { const p = t % 4; cs.forEach((c, i) => { const k = p > 3.4 ? 1 - cl((p - 3.4) / .4) : ease(cl((p - i * .35) / .7)); c.position.set(c.userData.p[0], c.userData.p[1] - (1 - k) * 1.3, 0); c.scale.setScalar(.6 + .4 * k); c.visible = k > .02; }); }; },
        g => { const rs = []; for (let i = 0; i < 5; i++) { const rod = new T.Mesh(new T.CylinderGeometry(.035, .035, 1, 6), dark), b = new T.Mesh(new T.SphereGeometry(.19, 18, 12), blue); rod.geometry.translate(0, .5, 0); rod.position.x = b.position.x = -1 + i * .5; g.add(rod, b); rs.push([rod, b]); }
          return t => rs.forEach(([rod, b], i) => { const p = ((t - i * .16) % 2.4 + 2.4) % 2.4, k = p < 1.2 ? ease(p / 1.2) : 1 - ease((p - 1.2) / 1.2), h = .5 + k * 1.7; rod.scale.y = h; b.position.y = h; }); },
        g => { const a = new T.Mesh(new T.TorusGeometry(.62, .13, 14, 40), blue), b = new T.Mesh(new T.TorusGeometry(.26, .07, 10, 28), blue); g.add(a, b);
          return t => { const k = Math.abs(Math.sin(t * 2.2)); a.position.y = .8 + k * 1; a.scale.set(1 + (1 - k) * .18, 1 - (1 - k) * .22, 1); a.rotation.y = t * 1.4; a.rotation.x = Math.sin(t) * .5; b.position.set(Math.cos(t * 2) * 1.1, .5 + Math.sin(t * 3) * .2, Math.sin(t * 2) * .6); b.rotation.x = t * 3; }; },
        g => { const o = new T.Mesh(new T.IcosahedronGeometry(.95, 0), blueF); g.add(o); return t => { o.position.y = 1.25 + Math.sin(t * 1.3) * .15; o.rotation.set(t * .5, t * .8, 0); }; },
        g => { const cs = [0, 1, 2].map(i => { const c = B(.62, .62, .62); c.position.set(-.85 + i * .85, .5, 0); g.add(c); return c; });
          return t => cs.forEach((c, i) => { const p = (t - i * .22) % 2.6, k = p < 0 ? 1 : p < 1.6 ? spring(p / 1.1) : 1 - cl((p - 2.2) / .3) * .0; const s = .45 + .55 * k; c.scale.set(s, .45 + .75 * k - .2 * (k > 1 ? 0 : 0), s); c.position.y = .31 * c.scale.y; }); },
        g => { const cs = []; for (let i = 0; i < 6; i++) { const c = B(.85, 1.25, .08, i === 2 ? dark : blue); g.add(c); cs.push(c); }
          return t => { const s = Math.floor(t / 1.3) + ease(cl((t % 1.3) / .6)); cs.forEach((c, i) => { let a = ((i - s) % 6 + 6) % 6; if (a > 3) a -= 6; const th = a * .62; c.position.set(Math.sin(th) * 1.6, 1 + (a === 0 ? .0 : 0), Math.cos(th) * 1.1 - 1.1); c.rotation.y = th; c.visible = Math.abs(a) < 2.6; }); }; },
        g => { const n = 240, im = new T.InstancedMesh(new T.BoxGeometry(.09, .09, .09), blue, n), d = new T.Object3D(); im.castShadow = true; g.add(im); const sd = [...Array(n)].map((_, i) => [Math.random() * 6.28, .2 + Math.random() * 1.3, Math.random() * 6.28, .5 + Math.random()]);
          return t => { sd.forEach((s, i) => { const a = s[0] + t * s[3] * .9, r = s[1] * (1 + Math.sin(t * 1.2 + s[2]) * .25); d.position.set(Math.cos(a) * r, 1.1 + Math.sin(a * 2 + s[2] + t) * .55, Math.sin(a) * r * .6); d.rotation.set(a, t + s[2], 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; }; },
        g => { const ps = []; const cg = new T.CylinderGeometry(.09, .09, 1, 10); cg.translate(0, .5, 0); for (let a = 0; a < 8; a++) for (let b = 0; b < 7; b++) { const o = new T.Mesh(cg, blue); o.position.set(-1.12 + a * .32, 0, -.96 + b * .32); o.userData.d = Math.hypot(o.position.x, o.position.z); g.add(o); ps.push(o); }
          return t => ps.forEach(o => o.scale.y = .2 + Math.pow((Math.sin(t * 3 - o.userData.d * 2.4) + 1) / 2, 2) * 1.5); },
        g => { const s = new T.Mesh(new T.SphereGeometry(.8, 32, 20), blue), r = new T.Mesh(new T.TorusGeometry(1.12, .07, 10, 48), blue); g.add(s, r); return t => { s.position.y = r.position.y = 1.25 + Math.sin(t * 1.2) * .12; r.rotation.set(1.1 + Math.sin(t * .7) * .3, t * .9, 0); }; }
      ];
      mk.forEach((f, i) => { const bg = new T.Group(); bg.rotation.y = -i * step; ring.add(bg); const g = new T.Group(); g.position.set(0, 0, -BR); bg.add(g); const u = f(g); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ups.push(u); });
      const P0 = new T.Vector3(0, 3.0, -5.2), L0 = new T.Vector3(0, .35, -BR), P1 = new T.Vector3(0, 31, 8), L1 = new T.Vector3(0, 0, -.6), cp = P0.clone(), cl2 = L0.clone();
      let rot = 0, last = performance.now(), t = 0, acc = 0;
      function size(){ const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 58 : 48; cam.updateProjectionMatrix(); }
      new ResizeObserver(size).observe(st); size();
      function frame(){
        requestAnimationFrame(frame); const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; if (x._vis === false || document.hidden) return;
        if (thumb) { acc += dt; if (acc < .066) return; acc = 0; }
        const d = thumb ? .066 : dt; t += d;
        if (S.all) rot += d * .12; else { const df = ((S.i * step - rot) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; rot += df * Math.min(1, d * 3.4); }
        ring.rotation.y = rot; const k = Math.min(1, d * 2.6); cp.lerp(S.all ? P1 : P0, k); cl2.lerp(S.all ? L1 : L0, k); cam.position.copy(cp); cam.lookAt(cl2);
        ups.forEach((u, i) => { if (S.all || Math.abs(((i - S.i + 24) % 16) - 8) <= 2) u(t, d); });
        R.render(sc, cam);
      }
      frame();
    }
  });
}
