/* 環形快捷選單（原片：Mac 環形選單 App 介紹片）。五種外觀、子動作外環、尺寸、多組選單、開啟方式 */
const AQ_I = {
  folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" fill="currentColor" stroke="none"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="var(--aqk,#111)" stroke="none"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2" fill="currentColor" stroke="none"/><path d="M4 7l8 6 8-6M4 17.5l5.5-5M20 17.5l-5.5-5" stroke="var(--aqk,#111)" stroke-width="1.3"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 9.5h16"/><path d="M8 13h1M11.5 13h1M15 13h1M8 16.5h1M11.5 16.5h1M15 16.5h1" stroke-width="1.8"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.6" fill="currentColor" stroke="none"/><rect x="13" y="4" width="7" height="7" rx="1.6" fill="currentColor" stroke="none"/><rect x="4" y="13" width="7" height="7" rx="1.6" fill="currentColor" stroke="none"/><rect x="13" y="13" width="7" height="7" rx="1.6" fill="currentColor" stroke="none"/>',
  note: '<rect x="4" y="5" width="16" height="14.5" rx="2.5"/><path d="M4 9h16M8 12.5h8M8 15.5h8"/>',
  shot: '<path d="M4 8V6.5A2.5 2.5 0 016.5 4H8M16 4h1.5A2.5 2.5 0 0120 6.5V8M20 16v1.5a2.5 2.5 0 01-2.500 2.5H16M8 20H6.500A2.500 2.500 0 014 17.500V16"/><rect x="7.500" y="8.500" width="9" height="7" rx="1.500" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.700" fill="var(--aqk,#111)" stroke="none"/>',
  layers: '<path d="M12 3.500l9 4.500-9 4.500-9-4.500z" fill="currentColor" stroke="none"/><path d="M4.500 12l7.500 3.800 7.500-3.800M4.500 15.800l7.500 3.800 7.500-3.800" stroke-width="1.900"/>',
  chat: '<path d="M12 4.500c5 0 9 3.100 9 7s-4 7-9 7c-1 0-2-.1-2.900-.4L5 20l1-3.300C4.200 15.400 3 13.600 3 11.500c0-3.900 4-7 9-7z" fill="currentColor" stroke="none"/>',
  list: '<circle cx="6" cy="8" r="2.200"/><circle cx="6" cy="16" r="2.200"/><path d="M11.500 8H20M11.500 16H20"/><path d="M5 8l.800.800 1.500-1.700" stroke-width="1.200"/>',
  cam: '<rect x="3" y="7" width="12.500" height="10" rx="2.500" fill="currentColor" stroke="none"/><path d="M16.500 10.500L21 8v8l-4.500-2.500z" fill="currentColor" stroke="none"/>',
  moon: '<path d="M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z" fill="currentColor" stroke="none"/>',
  term: '<rect x="3" y="5" width="18" height="14" rx="2.500" fill="currentColor" stroke="none"/><path d="M7 10l2.500 2L7 14M12 14.500h4" stroke="var(--aqk,#111)" stroke-width="1.500"/>',
  hammer: '<path d="M5 19.500L13.500 11" stroke-width="2.600"/><path d="M11 6.500l4-2.500 5.500 5.500-2.500 1.500-2-2-2.500 1.500z" fill="currentColor" stroke="none"/>',
  phone: '<rect x="7.500" y="3.500" width="9" height="17" rx="2.200"/><path d="M11 17.500h2"/>',
  braces: '<path d="M9 4.500c-2 0-2.500 1-2.500 2.500v2.500c0 1.300-.700 2-2 2.500 1.300.500 2 1.200 2 2.500V17c0 1.500.500 2.500 2.500 2.500M15 4.500c2 0 2.500 1 2.500 2.500v2.500c0 1.300.700 2 2 2.500-1.300.500-2 1.200-2 2.500V17c0 1.500-.500 2.500-2.500 2.500"/>',
  hash: '<path d="M9.500 4L8 20M16 4l-1.500 16M4.500 9h16M3.500 15h16"/>',
  branch: '<path d="M12 20v-7M12 13L6.500 5.500M12 13l5.500-7.500"/><circle cx="6.500" cy="5" r="1.600" fill="currentColor"/><circle cx="17.500" cy="5" r="1.600" fill="currentColor"/>',
  search: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500" stroke-width="2.200"/>',
  copy: '<rect x="8" y="3.500" width="11" height="14" rx="2" fill="currentColor" stroke="none"/><path d="M5.500 8v10.500a2 2 0 002 2H15"/>',
  music: '<path d="M9 18V6l11-2.500V15.500"/><circle cx="6.500" cy="18" r="2.700" fill="currentColor"/><circle cx="17.500" cy="15.500" r="2.700" fill="currentColor"/>',
  photo: '<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><circle cx="8.500" cy="10" r="1.600" fill="currentColor"/><path d="M4 17l5-4.500 3.500 3 3-2.500 4.500 4"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z" fill="currentColor"/>',
  mic: '<rect x="9" y="3.500" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v2.500"/>',
  book: '<path d="M4 5.500c3-1 5.500-.700 8 1 2.500-1.700 5-2 8-1v13c-3-1-5.500-.700-8 1-2.500-1.700-5-2-8-1zM12 6.500v13"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2.500"/><path d="M8 20.500h8"/>',
  rec: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
  vol: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" stroke="none"/><path d="M15.500 9a4.500 4.500 0 010 6M18 6.500a8 8 0 010 11"/>'
};
const AQ_M = [
  {n: 'Universal', st: 'classic', key: ['⌃', 'Space'], ic: 'layers', c: '#e2a72b', items: [['Finder', 'folder', '#e7b23a'], ['Safari', 'compass', '#35c1c9'], ['Mail', 'mail', '#a678f2'], ['Calendar', 'cal', '#7fd84a'], ['Dev', 'grid', '#4fd58c'], ['Notes', 'note', '#ef8a3c'], ['Screenshot', 'shot', '#ef5148'], ['Shortcuts', 'layers', '#7a6cf4']]},
  {n: 'Work', st: 'glass', key: ['⌥', 'Space'], ic: 'mail', c: '#3a8df4', items: [['Mail', 'mail', '#3a8df4'], ['Calendar', 'cal', '#ef4d4d'], ['Messages', 'chat', '#3cc65c'], ['Notes', 'note', '#e9b72e'], ['Reminders', 'list', '#f08a2e'], ['FaceTime', 'cam', '#30c96a'], ['Focus', 'moon', '#7d6af2'], ['Files', 'folder', '#2f9cf0']]},
  {n: 'Dev', st: 'pixel', key: ['⌃', 'D'], ic: 'braces', c: '#7fd84a', items: [['Terminal', 'term', '#9be36a'], ['Xcode', 'hammer', '#58b8ee'], ['Simulator', 'phone', '#4fd0e0'], ['Format JSON', 'braces', '#f0a03c'], ['New Issue', 'hash', '#a78bfa'], ['Branch', 'branch', '#f08a3c'], ['GitHub', 'search', '#b9a4ff'], ['Copy Path', 'copy', '#f0655a']]},
  {n: 'Media', st: 'sakura', key: ['⌃', 'M'], ic: 'rec', c: '#ee5a8a', items: [['Music', 'music', '#ee5a8a'], ['Photos', 'photo', '#f0a03c'], ['Video', 'play', '#7d6af2'], ['Podcasts', 'mic', '#a678f2'], ['Books', 'book', '#ef8a3c'], ['TV', 'tv', '#3a8df4'], ['Record', 'rec', '#ef5148'], ['Volume', 'vol', '#30b5a8']]}
];
const AQ_SUB = [['Format JSON', 'braces', '#e7b23a'], ['Search GitHub', 'search', '#7a6cf4'], ['Xcode', 'hammer', '#3f8fe8'], ['Terminal', 'term', '#7fd84a']];
const AQ_ST = [['glass', 'Liquid Glass', 'Glass', '<circle cx="12" cy="12" r="8" stroke-dasharray=".1 3.14"/>'],
  ['classic', 'Game', 'Game', '<path d="M7.5 7.500h9a4 4 0 014 3.600l.700 5.200a2 2 0 01-3.500 1.600L15.500 15.500h-7L6.300 17.900a2 2 0 01-3.500-1.600l.700-5.200a4 4 0 014-3.600z"/><path d="M8 10.200v2.800M6.600 11.600h2.800"/><circle cx="15" cy="10.500" r=".6" fill="currentColor"/><circle cx="17" cy="12.500" r=".6" fill="currentColor"/>'],
  ['doodle', 'Doodle', 'Doodle', '<path d="M4.500 16.500c1.500-6 4.500-10.500 6.200-9.500s-3.200 8.500-1.600 9.300 3.800-5.300 5.400-4.500-1.200 4.300.300 4.800 2.700-1.100 4.200-2.600" stroke-width="2.200"/>'],
  ['sakura', 'Sakura', 'Sakura', '<path d="M12 12.500c-3 0-4.500-2.200-4.500-6.500l2.500 2 2-3 2 3 2.500-2c0 4.300-1.500 6.500-4.500 6.500z" fill="currentColor"/><path d="M12 12.500v7.500M12 19.500c-.8-2.600-2.800-3.800-5.500-3.800M12 19.500c.8-2.600 2.800-3.800 5.500-3.800"/>'],
  ['pixel', 'Pixie Dot', 'Pixie', '<g stroke-width="1.300"><circle cx="7" cy="7" r="1.500"/><circle cx="12" cy="7" r="1.500"/><circle cx="17" cy="7" r="1.500"/><circle cx="7" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="17" cy="12" r="1.500"/><circle cx="7" cy="17" r="1.500"/><circle cx="12" cy="17" r="1.500"/><circle cx="17" cy="17" r="1.500"/></g>']];
const AQ_COL = ['#6fd13c', '#e7b23a', '#ef8a3c', '#8f78f2', '#35c1c9', '#ef5148'];
const AQ_STEP = [
  ['Everything', 'you use.', '常用的東西排成一圈：八格，每格一個圖示、一個名字、一個自己的顏色。指到哪一格，那格亮起來，正中央顯示它的名字。'],
  ['Sub-actions,', 'one click away.', '子動作：點有子項目的那一格（這裡是 Dev），外面多彈出一圈，四個子動作一次攤開，不用再進下一層。'],
  ['Make it', 'yours.', '外觀可以換：五種樣式、選中顏色、三種大小。換樣式時新舊畫面像時鐘指針一樣掃過去。'],
  ['As many menus', 'as you like.', '可以有好幾組選單，每一組有自己的內容、樣式和快捷鍵。下面的小膠囊切換。'],
  ['Open it', 'your way.', '四種叫出選單的方式：快捷鍵、滑鼠推到螢幕角落、搖晃滑鼠、按數字鍵直接選第幾格。']
];
function aqHTML(name){
  return `<div class="aqx"><div class="aqst"><div class="aqpg">
<h4 class="aqh"><b></b><span></span></h4>
<div class="aqwrap"><div class="aqw"></div></div>
<div class="aqdock"></div>
</div></div>
<div class="aqchips">${AQ_STEP.map((s, i) => `<button data-n="${i}">${i + 1} ${['一圈八格', '子動作', '外觀', '多組選單', '開啟方式'][i]}</button>`).join('')}</div>
<p class="aqzh"></p>
<div class="aqbar"><b>環形快捷選單</b><button data-aq="auto" class="aqon">自動示範</button></div>
<p class="aqhint">圓盤可以直接點，也可以按住在上面滑。第 2 步點最下面的 Dev 展開外圈；第 3 步下面的面板可以換樣式、顏色、大小。</p></div>`;
}
let aqUid = 0;
function initAqs(){
  document.querySelectorAll('.aqx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], st = q('.aqst'), pg = q('.aqpg'), W = q('.aqw'), dock = q('.aqdock'), id = 'aq' + (++aqUid);
    const S = {step: 0, menu: 0, style: 'classic', size: 1, sel: -1, sub: false, subSel: -1, col: null, open: true, auto: true, autoWas: 0, idle: 0, tok: 0}, now = () => Date.now() / 1000;
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; })).observe(x);
    new ResizeObserver(() => { pg.style.setProperty('--s', Math.min(1.25, st.clientWidth / 400)); st.style.height = Math.min(1.25, st.clientWidth / 400) * 620 + 'px'; }).observe(st);
    const R = 140, R0 = 52, P = (r, a) => { const t = a * Math.PI / 180; return [(r * Math.sin(t)).toFixed(2), (-r * Math.cos(t)).toFixed(2)]; };
    const sec = (r0, r1, a0, a1) => `M${P(r1, a0)}A${r1},${r1} 0 0 1 ${P(r1, a1)}L${P(r0, a1)}A${r0},${r0} 0 0 0 ${P(r0, a0)}Z`;
    const arc = (r, a0, a1) => `M${P(r, a0)}A${r},${r} 0 0 1 ${P(r, a1)}`;
    const ico = (k, cx, cy, s) => `<g class="aqic" transform="translate(${(cx - 12 * s).toFixed(1)},${(cy - 12 * s).toFixed(1)}) scale(${s})" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${AQ_I[k]}</g>`;
    const SA = [240, 200, 160, 120];
    function svg(){
      const m = AQ_M[S.menu], its = m.items; let segs = '', rims = '', labs = '', seps = '';
      its.forEach((it, i) => { const a = i * 45, c = (i === 1 && S.col && S.menu === 0) ? S.col : it[2], [lx, ly] = P(97, a);
        segs += `<path class="aqseg" data-i="${i}" d="${sec(R0 + 3, R - 2, a - 21.6, a + 21.6)}" style="--c:${c}"/>`;
        rims += `<path class="aqrim" data-i="${i}" d="${arc(R + 1, a - 21.2, a + 21.2)}" style="--c:${c}"/>`;
        seps += `<path class="aqsep" d="M${P(R0 + 4, a + 22.5)}L${P(R - 3, a + 22.5)}"/>`;
        labs += `<g class="aqlab" data-i="${i}" style="--c:${c}">${ico(it[1], +lx, +ly - 7, .86)}<text x="${lx}" y="${+ly + 14}" text-anchor="middle">${it[0]}</text></g>`; });
      let sub = '';
      AQ_SUB.forEach((it, j) => { const a = SA[j], [lx, ly] = P(184, a);
        sub += `<g class="aqsub" data-j="${j}" style="--c:${it[2]};--d:${j * 45}ms"><path class="aqsubp" d="${sec(R + 12, R + 76, a - 18.6, a + 18.6)}"/><path class="aqsubr" d="${arc(R + 76, a - 18.2, a + 18.2)}"/>${ico(it[1], +lx, +ly - 6, .8)}<text x="${lx}" y="${+ly + 13}" text-anchor="middle">${it[0]}</text></g>`; });
      let scal = ''; for (let k = 0; k < 44; k++) { const [cx, cy] = P(R + 1, k * 360 / 44); scal += `<circle cx="${cx}" cy="${cy}" r="11"/>`; }
      return `<svg class="aqsvg" viewBox="-222 -222 444 444"><defs>
<pattern id="${id}l" width="4" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5h4" stroke="#fff" stroke-opacity=".06" stroke-width="1"/></pattern>
<pattern id="${id}d" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.25" fill="#fff"/></pattern>
<mask id="${id}m" maskUnits="userSpaceOnUse" x="-222" y="-222" width="444" height="444"><rect x="-222" y="-222" width="444" height="444" fill="url(#${id}d)"/></mask>
<filter id="${id}w" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<filter id="${id}g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter></defs>
<g class="aqsubs">${sub}</g>
<g class="aqscal">${scal}</g>
<g class="aqbody" ${S.style === 'doodle' ? `filter="url(#${id}w)"` : ''}>
<circle class="aqdisc" r="${R + 3}"/><circle class="aqdisc2" r="${R + 9}"/>
${segs}<path class="aqhl" ${S.style === 'pixel' ? `mask="url(#${id}m)"` : ''}/><path class="aqglow" filter="url(#${id}g)"/>
${seps}<circle class="aqtex" r="${R}" fill="url(#${id}l)"/>
${rims}<circle class="aqhub" r="${R0}"/><circle class="aqhub2" r="${R0 - 6}"/></g>
${labs}
<text class="aqk" y="-9" text-anchor="middle"></text><text class="aqnm" y="11" text-anchor="middle"></text></svg>`;
    }
    function draw(){ W.className = 'aqw aqs-' + S.style + (S.sub ? ' aqsubon' : '') + (S.open ? '' : ' aqshut'); W.innerHTML = svg(); W.style.setProperty('--z', S.size); paint(); }
    function paint(){ const m = AQ_M[S.menu], hl = W.querySelector('.aqhl'), gl = W.querySelector('.aqglow'); if (!hl) return;
      W.classList.toggle('aqsubon', S.sub);
      const i = S.sel; let c = '';
      W.querySelectorAll('[data-i]').forEach(e => e.classList.toggle('aqon', +e.dataset.i === i));
      if (i >= 0) { c = (i === 1 && S.col && S.menu === 0) ? S.col : m.items[i][2]; const d = sec(R0 + 3, R - 2, i * 45 - 21.6, i * 45 + 21.6); hl.setAttribute('d', d); gl.setAttribute('d', arc(R + 2, i * 45 - 20, i * 45 + 20)); hl.style.setProperty('--c', c); gl.style.setProperty('--c', c); }
      hl.classList.toggle('aqon', i >= 0); gl.classList.toggle('aqon', i >= 0);
      W.querySelectorAll('.aqsub').forEach(e => e.classList.toggle('aqon', +e.dataset.j === S.subSel));
      const kk = S.step === 2 ? (S._k || 'MENU STYLE') : S.sub ? 'DEV' : S.step === 3 ? 'MENU' : m.n.toUpperCase();
      const nm = S.step === 2 && S._v ? S._v : S.subSel >= 0 ? AQ_SUB[S.subSel][0] : i >= 0 ? m.items[i][0] : m.n;
      W.querySelector('.aqk').textContent = kk; W.querySelector('.aqnm').textContent = nm; }
    function setStyle(s, wipe){ if (s === S.style) return; const old = W.querySelector('.aqsvg');
      if (wipe && old && x._vis !== false) { const g = document.createElement('div'); g.className = W.className + ' aqghost'; g.style.setProperty('--z', S.size); g.appendChild(old.cloneNode(true)); W.parentNode.appendChild(g); setTimeout(() => g.remove(), 760); }
      S.style = s; S._k = 'MENU STYLE'; S._v = AQ_ST.find(a => a[0] === s)[1]; draw(); head(); dockSync(); }
    function head(){ const h = q('.aqh'), t = AQ_STEP[S.step]; h.className = 'aqh' + (S.step === 2 ? ' aqy-' + S.style : ''); h.querySelector('b').textContent = t[0]; h.querySelector('span').textContent = t[1]; }
    function pop(){ W.classList.remove('aqpop'); void W.offsetWidth; W.classList.add('aqpop'); }
    function setMenu(n){ if (n === S.menu) return; S.menu = n; S.style = AQ_M[n].st; S.sel = -1; S.sub = false; S.subSel = -1; draw(); pop(); dockSync(); }
    function dockHTML(){
      if (S.step === 2) return `<div class="aqpanel"><p>Five styles.</p><div class="aqrow">${AQ_ST.map(a => `<button class="aqsty" data-sty="${a[0]}" aria-label="${a[1]}"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${a[3]}</svg></i><span>${a[2]}</span></button>`).join('')}</div><p>Any color.</p><div class="aqrow">${AQ_COL.map(c => `<button class="aqsw" data-col="${c}" style="--c:${c}" aria-label="顏色"></button>`).join('')}</div><p>Any size.</p><div class="aqrow aqseg3">${['Small', 'Medium', 'Large'].map((t, i) => `<button data-size="${[.8, 1, 1.1][i]}">${t}</button>`).join('')}</div></div>`;
      if (S.step === 3) return `<div class="aqsw4"><div class="aqpill">${AQ_M.map((m, i) => `<button data-menu="${i}" style="--c:${m.c}" aria-label="${m.n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="--aqk:#161618">${AQ_I[m.ic]}</svg></button>`).join('')}</div><kbd class="aqk1"></kbd><kbd class="aqk2"></kbd></div>`;
      if (S.step === 4) return `<div class="aqways">${[['key', '⌃ Space'], ['corner', 'Hot Corner'], ['shake', 'Shake to Open'], ['num', 'Press 1 to 8']].map((w, i) => `<button data-way="${w[0]}" style="--d:${i * 90}ms">${w[1]}</button>`).join('')}</div>`;
      return `<p class="aqtip">${S.step === 1 ? '點最下面的 Dev' : '點或滑過任一格'}</p>`;
    }
    function dockSync(){ dock.querySelectorAll('[data-sty]').forEach(b => b.classList.toggle('aqon', b.dataset.sty === S.style));
      dock.querySelectorAll('[data-col]').forEach(b => b.classList.toggle('aqon', b.dataset.col === S.col));
      dock.querySelectorAll('[data-size]').forEach(b => b.classList.toggle('aqon', +b.dataset.size === S.size));
      dock.querySelectorAll('[data-menu]').forEach(b => b.classList.toggle('aqon', +b.dataset.menu === S.menu));
      const k1 = dock.querySelector('.aqk1'); if (k1) { k1.textContent = AQ_M[S.menu].key[0]; dock.querySelector('.aqk2').textContent = AQ_M[S.menu].key[1]; } }
    function go(n){ S.step = n; S.sel = -1; S.sub = false; S.subSel = -1; S._k = S._v = null; S.size = 1; S.col = null; S.open = n !== 4; S.menu = 0; S.style = 'classic';
      if (n === 2) { S.sel = 1; S.col = AQ_COL[0]; S._k = 'MENU STYLE'; S._v = 'Game'; }
      pg.dataset.step = n; head(); draw(); pop(); dock.innerHTML = dockHTML(); dockSync();
      q('.aqzh').textContent = AQ_STEP[n][2];
      qa('.aqchips button').forEach(b => { const on = +b.dataset.n === n; b.classList.toggle('aqon', on); if (on && !thumb) { const p = b.parentNode; p.scrollTo({left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'}); } }); }
    function pick(i){ S.sel = i; S.subSel = -1; if (S.step === 2) { S._k = null; S._v = null; } const hasSub = S.menu === 0 && i === 4 && S.step <= 1; S.sub = hasSub ? true : false; paint(); }
    function openWay(w){ S.open = true; S.sel = -1; draw(); W.classList.remove('aqpop', 'aqcorner', 'aqshake'); void W.offsetWidth; W.classList.add(w === 'corner' ? 'aqcorner' : w === 'shake' ? 'aqshake' : 'aqpop');
      dock.querySelectorAll('[data-way]').forEach(b => b.classList.toggle('aqon', b.dataset.way === w));
      if (w === 'num') setTimeout(() => { S.sel = 2; paint(); }, 420); }
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; } }
    function hit(e){ const sv = W.querySelector('.aqsvg'); if (!sv) return null; const r = sv.getBoundingClientRect(), k = 444 / r.width, px = (e.clientX - r.left) * k - 222, py = (e.clientY - r.top) * k - 222, d = Math.hypot(px, py); let a = Math.atan2(px, -py) * 180 / Math.PI; if (a < 0) a += 360;
      if (d < R0) return {hub: 1}; if (d <= R + 4) return {i: Math.round(a / 45) % 8};
      if (S.sub && d > R + 10 && d <= R + 80) { const j = SA.findIndex(s => Math.abs(s - a) <= 19.5); if (j >= 0) return {j}; } return null; }
    let down = false;
    W.addEventListener('pointerdown', e => { if (!S.open) return; const h = hit(e); if (!h) return; manual(); down = true; if (h.i != null) pick(h.i); else if (h.j != null) { S.subSel = h.j; paint(); } else if (h.hub) { S.sel = -1; S.sub = false; S.subSel = -1; paint(); } });
    W.addEventListener('pointermove', e => { if (!S.open || thumb) return; if (e.pointerType !== 'mouse' && !down) return; const h = hit(e); if (!h) return;
      if (h.i != null && h.i !== S.sel && !(S.sub && e.pointerType === 'mouse' && !down)) { manual(); pick(h.i); } else if (h.j != null && h.j !== S.subSel) { manual(); S.subSel = h.j; paint(); } });
    addEventListener('pointerup', () => { down = false; });
    x.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
      if (d.aq) { S.auto = !S.auto; t.classList.toggle('aqon', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else S.tok++; return; }
      manual();
      if (d.n) go(+d.n); else if (d.sty) setStyle(d.sty, true);
      else if (d.col) { S.col = d.col; S.sel = 1; S._k = 'SHORTCUT COLOR'; S._v = 'Safari'; if (S.menu !== 0) { S.menu = 0; } draw(); dockSync(); }
      else if (d.size) { S.size = +d.size; S._k = 'MENU SIZE'; S._v = t.textContent; W.style.setProperty('--z', S.size); paint(); dockSync(); }
      else if (d.menu) setMenu(+d.menu); else if (d.way) openWay(d.way); });
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    async function demo(){ const tk = ++S.tok, w = async ms => { do { if (!(await sleep(ms, tk))) return false; } while (x._vis === false || document.hidden); return true; }, K = thumb ? .75 : 1;
      const A = sel => { const b = dock.querySelector(sel); if (!b) return; const d = b.dataset; b.classList.add('aqtap'); setTimeout(() => b.classList.remove('aqtap'), 260);
        if (d.sty) setStyle(d.sty, true); else if (d.col) { S.col = d.col; S.sel = 1; S._k = 'SHORTCUT COLOR'; S._v = 'Safari'; draw(); dockSync(); } else if (d.size) { S.size = +d.size; S._k = 'MENU SIZE'; S._v = b.textContent; W.style.setProperty('--z', S.size); paint(); dockSync(); } else if (d.menu) setMenu(+d.menu); else if (d.way) openWay(d.way); };
      while (tk === S.tok) {
        go(0); if (!(await w(900 * K))) return;
        for (const i of [7, 6, 0, 1, 2, 5]) { pick(i); if (!(await w(520 * K))) return; }
        go(1); if (!(await w(800 * K))) return; pick(4); if (!(await w(900 * K))) return;
        for (const j of [2, 1, 0, 3]) { S.subSel = j; paint(); if (!(await w(620 * K))) return; }
        go(2); if (!(await w(900 * K))) return;
        for (const s of ['glass', 'doodle', 'sakura', 'pixel', 'classic']) { A(`[data-sty="${s}"]`); if (!(await w(1150 * K))) return; }
        for (const c of [AQ_COL[5], AQ_COL[3], AQ_COL[0]]) { A(`[data-col="${c}"]`); if (!(await w(560 * K))) return; }
        for (const z of ['0.8', '1.1', '1']) { A(`[data-size="${z}"]`); if (!(await w(760 * K))) return; }
        go(3); if (!(await w(900 * K))) return;
        for (const n of [1, 2, 3, 0]) { A(`[data-menu="${n}"]`); if (!(await w(620 * K))) return; pick([1, 1, 0, 3][n]); if (!(await w(760 * K))) return; }
        go(4); if (!(await w(1000 * K))) return;
        for (const y of ['key', 'corner', 'shake', 'num']) { A(`[data-way="${y}"]`); if (!(await w(1300 * K))) return; S.open = false; W.classList.add('aqshut'); if (!(await w(380 * K))) return; }
      } }
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    go(0); demo();
  });
}
