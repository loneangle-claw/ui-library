/* SD-04 九種側邊導覽的目前項目指示（原片：ariakitjs〈9 types of navigation〉） */
const NV_IC = {home: '<path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z"/>', inbox: '<path d="M4 13l2.5-7h11L20 13v5a1 1 0 01-1 1H5a1 1 0 01-1-1z"/><path d="M4 13h4.5a3.5 3.5 0 007 0H20"/>', chart: '<path d="M5 4v16h15M9 16h7M9 12h10M9 8h4"/>', users: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5M16 5.5a3 3 0 010 5.5M18 14.5c2 .6 3 2.1 3 4.5"/>', card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'};
const nvIc = k => `<svg class="nvic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${NV_IC[k]}</svg>`;
const NV = [
  {k: 'edge', t: 'Edge bar', zh: '邊緣直條：選中項目有底色，左邊外側一根白色直條跟著滑過去。最常見、最不會出錯的一種，適合主選單。', rows: [['Home', 0, {ic: 'home'}], ['Inbox', 0, {ic: 'inbox'}], ['Reports', 0, {ic: 'chart'}], ['Team', 0, {ic: 'users'}], ['Billing', 0, {ic: 'card'}], ['Settings', 0, {ic: 'gear'}]]},
  {k: 'rail', t: 'Rail guide', zh: '直線導軌：左邊一條淡淡的直線貫穿全部，白色直條在線上滑動。項目有縮排，但導軌保持筆直。適合文件目錄。', rows: [['Overview', 0], ['Components', 0], ['Button', 1], ['Dialog', 1], ['Modal', 2], ['Theming', 0]]},
  {k: 'smooth', t: 'Smooth guide', zh: '轉彎導軌：導軌跟著縮排層級左右移，轉折處是圓滑的彎。白色直條經過彎道時會順著彎過去。層級很多的目錄用這個最清楚。', rows: [['Introduction', 0], ['Installation', 0], ['Vite', 1], ['Next.js', 1], ['App Router', 2], ['Styling', 0]]},
  {k: 'dot', t: 'Dotted', zh: '圓點：每個項目在導軌上有一顆暗點，選中的是亮白點。移動時白點會拉長成一小段線再縮回圓點。適合流程階段。', rows: [['Research', 0], ['Design', 0], ['Prototype', 0], ['Build', 0], ['Test', 0], ['Launch', 0]]},
  {k: 'num', t: 'Numbered', zh: '編號步驟：主要步驟有數字圓標，選中的圓標變成白底黑字；子步驟縮排、用彎線接回主線。適合有先後順序的設定流程。', rows: [['Create the project', 0, {n: 1}], ['Add the database', 0, {n: 2}], ['Choose a provider', 1], ['Run the setup', 1], ['Connect the API', 0, {n: 3}], ['Deploy the app', 0, {n: 4}]]},
  {k: 'ring', t: 'Ring markers', zh: '圓環標記：選中的數字外面畫一圈白環，白環是繞著畫出來的，離開時再繞回去。比整顆填白更輕。適合精靈式步驟。', rows: [['Account', 0, {n: 1}], ['Profile', 0, {n: 2}], ['Workspace', 0, {n: 3}], ['Integrations', 0, {n: 4}], ['Invite the team', 0, {n: 5}], ['Finish', 0, {n: 6}]]},
  {k: 'disc', t: 'Disclosure', zh: '可收合群組：群組標題前有箭頭，點了展開或收起；導軌只出現在展開的群組裡，白色直條可以跨群組滑過去。', rows: [['Guides', 0, {hdr: 'g', open: 1}], ['Install', 1, {g: 'g'}], ['Deploy', 1, {g: 'g'}], ['Reference', 0, {hdr: 'r', open: 0}], ['Hooks', 1, {g: 'r'}], ['Utilities', 1, {g: 'r'}]]},
  {k: 'check', t: 'Checked', zh: '完成打勾：做過的子項目變藍色打勾，群組的數字外圈是進度弧線，全部做完整顆變成藍勾。適合訓練課程、檢查表。', rows: [['Basics', 0, {hdr: 'b', open: 0, done: 1, chev: 1}], ['Elements', 1, {g: 'b', done: 1}], ['Props', 1, {g: 'b', done: 1}], ['State', 0, {hdr: 's', open: 1, n: 2, chev: 1}], ['Adding state', 1, {g: 's', step: 0}], ['Derived state', 1, {g: 's', step: 1}], ['Effects', 1, {g: 's', step: 2}], ['Refs', 1, {g: 's', step: 3}]]},
  {k: 'toc', t: 'Table of contents', zh: '文章目錄：右邊是文章縮圖，捲動時左邊的白線會蓋住「目前畫面上看得到的所有段落」，不是只標一個。點目錄也會捲到那一段。', rows: [['Overview', 0], ['Examples', 0], ['Basic tabs', 1, {dot: 1}], ['Vertical tabs', 1, {dot: 1}], ['Styling', 0], ['Active tab', 1, {dot: 1}], ['Tab panels', 1, {dot: 1}], ['Accessibility', 0]]}
];
function nvCard(v, i){
  const rows = v.rows.map((r, j) => { const o = r[2] || {}; let pre = '', cls = 'nvrow' + (o.hdr ? ' nvhdr' : '') + (o.g ? ' g-' + o.g : '');
    if (o.ic) pre = nvIc(o.ic);
    let mk = ''; if (v.k === 'dot' || o.dot) mk = '<i class="nvdot"></i>';
    if (o.n || o.done && o.hdr) mk = `<i class="nvbadge${o.done ? ' nvdone' : ''}">${v.k === 'ring' || v.k === 'check' ? '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13.4"/></svg>' : ''}<b>${o.n || ''}</b><svg class="nvtk" viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.6 7.4-8"/></svg></i>`;
    if (o.g && v.k === 'check') pre = `<i class="nvradio${o.done ? ' nvdone' : ''}"><svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.6 3.6 7.4-8"/></svg></i>`;
    const chev = o.hdr ? `<svg class="nvchev${o.chev ? ' nvr' : ''}" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>` : '';
    return `<div class="${cls}" data-j="${j}" data-d="${r[1]}"${o.hdr ? ` data-h="${o.hdr}" data-open="${o.open}"` : ''}>${mk}<button class="nvit" type="button">${o.hdr && !o.chev ? chev : ''}${pre}<span>${r[0]}</span>${o.hdr && o.chev ? chev : ''}</button></div>`; }).join('');
  const page = v.k === 'toc' ? `<div class="nvpage"><div class="nvpgi">${v.rows.map((r, j) => `<section data-j="${j}"><h6 style="width:${[62, 58, 44, 52, 40, 46, 50, 60][j]}%"></h6>${'<p></p>'.repeat(j % 2 ? 4 : 5)}</section>`).join('')}</div></div>` : '';
  return `<div class="nvcard nvk-${v.k}" data-v="${i}"><header><h5>${v.t}</h5><em class="nvms"></em></header><div class="nvbody"><div class="nvlist"><svg class="nvsvg"><path class="nvrail"/><path class="nvind"/></svg>${rows}</div>${page}</div></div>`;
}
function nvHTML(name){
  return `<div class="nvx"><div class="nvst"><div class="nvgrid">${NV.map(nvCard).join('')}</div></div>
<div class="nvchips"><button data-n="-1">九宮格</button>${NV.map((v, i) => `<button data-n="${i}">${i + 1} ${v.t}</button>`).join('')}</div>
<p class="nvzh"></p>
<div class="nvbar"><b>九種導覽指示</b><button data-nv="slow">0.1× 慢動作</button><button data-nv="auto" class="on">自動示範</button></div>
<p class="nvhint">每張卡片都可以直接點項目。開「0.1× 慢動作」可以看清楚指示條怎麼沿著線移動、轉彎；⑨ 可以捲右邊的文章縮圖。</p></div>`;
}
function initNvs(){
  document.querySelectorAll('.nvx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], st = q('.nvst'), grid = q('.nvgrid');
    const S = {one: thumb ? -1 : 0, slow: false, auto: true, autoWas: 0, idle: 0, tok: 0}, now = () => Date.now() / 1000;
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; })).observe(x);
    const C = qa('.nvcard').map((el, i) => {
      const v = NV[i], list = el.querySelector('.nvlist'), svg = el.querySelector('.nvsvg'), rail = el.querySelector('.nvrail'), ind = el.querySelector('.nvind'), ms = el.querySelector('.nvms');
      const c = {el, v, i, act: [0, 0], a: 0, b: 0, A: 0, B: 0, raf: 0, geo: null, step: 0};
      if (v.k === 'disc') c.act = [1, 1]; if (v.k === 'check') c.act = [4, 4];
      const rowEls = [...el.querySelectorAll('.nvrow')];
      function vis(j){ const g = (v.rows[j][2] || {}).g; if (!g) return true; return el.querySelector(`[data-h="${g}"]`).dataset.open === '1'; }
      c.measure = () => {
        const fs = parseFloat(getComputedStyle(el).fontSize) || 13, curved = !['edge', 'rail', 'dot'].includes(v.k), x0 = (v.k === 'edge' ? .25 : .95) * fs, indp = 1.05 * fs;
        rowEls.forEach((r, j) => r.classList.toggle('nvhide', !vis(j)));
        const pts = []; rowEls.forEach((r, j) => { if (!vis(j)) return; const d = +r.dataset.d; pts.push({j, y: r.offsetTop + r.offsetHeight / 2, h: r.offsetHeight, x: x0 + (curved ? d * indp : 0), d}); });
        if (!pts.length || !list.offsetHeight) return;
        const H = list.offsetHeight; svg.setAttribute('width', list.offsetWidth); svg.setAttribute('height', H);
        let d = `M${pts[0].x},${pts[0].y - pts[0].h / 2 + 2}`;
        for (let n = 1; n < pts.length; n++) { const p = pts[n - 1], t = pts[n]; if (p.x !== t.x) { const yb = (p.y + t.y) / 2, r = Math.min(fs * .62, Math.abs(t.x - p.x)); d += `L${p.x},${yb - r}C${p.x},${yb} ${t.x},${yb} ${t.x},${yb + r}`; } }
        const last = pts[pts.length - 1]; d += `L${last.x},${last.y + last.h / 2 - 2}`; ind.setAttribute('d', d);
        let rd = d; if (v.k === 'edge') rd = ''; else if (v.k === 'disc' || v.k === 'check') { rd = ''; let run = null; pts.concat([{d: 0}]).forEach(p => { if (p.d > 0) { if (!run) run = [p, p]; else run[1] = p; } else if (run) { rd += `M${run[0].x},${run[0].y - run[0].h / 2 + 1}L${run[1].x},${run[1].y + run[1].h / 2 - 1}`; run = null; } }); }
        rail.setAttribute('d', rd);
        const tot = ind.getTotalLength(), tab = []; for (let l = 0; l <= tot; l += 1.5) tab.push([ind.getPointAtLength(l).y, l]); tab.push([last.y + last.h, tot]);
        const L = y => { let lo = 0, hi = tab.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tab[m][0] < y) lo = m + 1; else hi = m; } return tab[lo][1]; };
        c.geo = {pts, tot, L, fs};
        rowEls.forEach((r, j) => { const dd = +r.dataset.d, o = v.rows[j][2] || {}, px = (v.k === 'edge' ? .25 : .95) + (curved ? dd * 1.05 : 0); r.style.setProperty('--rx', px + 'em'); r.style.setProperty('--pl', (v.k === 'edge' ? .8 : v.k === 'rail' ? 1.7 + dd * .75 : px + (o.n || o.done && o.hdr || o.hdr && v.k === 'check' ? 1.05 : .75)) + 'em'); });
        target(true);
      };
      function seg(){ const g = c.geo, f = g.fs, p0 = g.pts.find(p => p.j === c.act[0]), p1 = g.pts.find(p => p.j === c.act[1]); if (!p0 || !p1) return [0, 0];
        const half = v.k === 'dot' ? .01 : v.k === 'ring' ? 0 : (v.k === 'num' && (v.rows[p0.j][2] || {}).n) ? 0 : Math.min(p0.h * .3, f * .7);
        return [g.L(p0.y - half), g.L(p1.y + half)]; }
      function paint(){ const len = Math.max(0, c.b - c.a); ind.style.strokeDasharray = `${len < .005 ? 0 : len} ${c.geo.tot + 10}`; ind.style.strokeDashoffset = -c.a; ind.style.opacity = len < .005 && v.k !== 'dot' ? 0 : 1; }
      function target(inst){ if (!c.geo) return; const [A, B] = seg(); c.A = A; c.B = B; cancelAnimationFrame(c.raf);
        if (inst || thumb && x._vis === false) { c.a = A; c.b = B; paint(); return; }
        const a0 = c.a, b0 = c.b, dn = A + B >= a0 + b0, dur = Math.min(520, 220 + Math.abs(A - a0) * 2.2) * (S.slow ? 10 : 1), t0 = performance.now(), e = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
        el.classList.add('moving');
        const tick = () => { const k = (performance.now() - t0) / dur, lead = e(k / .72), lag = e((k - .28) / .72); c.a = a0 + (A - a0) * (dn ? lag : lead); c.b = b0 + (B - b0) * (dn ? lead : lag); paint(); ms.textContent = S.slow ? `0.1× speed | ${Math.min(Math.round(k * dur / 10), Math.round(dur / 10))} ms` : ''; if (k < 1) c.raf = requestAnimationFrame(tick); else el.classList.remove('moving'); };
        c.raf = requestAnimationFrame(tick); }
      c.mark = () => { rowEls.forEach((r, j) => r.classList.toggle('on', j >= c.act[0] && j <= c.act[1] && !(v.rows[j][2] || {}).hdr));
        if (v.k === 'check') { const cur = (v.rows[c.act[0]][2] || {}).step; rowEls.forEach((r, j) => { const o = v.rows[j][2] || {}; if (o.step != null) r.querySelector('.nvradio').classList.toggle('nvdone', o.step < cur); if (o.hdr === 's') { const b = r.querySelector('.nvbadge'); b.style.setProperty('--p', cur / 4); } }); } };
      c.go = (j, j2) => { c.act = [j, j2 == null ? j : j2]; c.mark(); target(); };
      c.toggle = h => { const r = el.querySelector(`[data-h="${h}"]`); r.dataset.open = r.dataset.open === '1' ? '0' : '1'; const g = (v.rows[c.act[0]][2] || {}).g; if (g === h && r.dataset.open === '0') { const alt = v.rows.findIndex((w, j) => (w[2] || {}).g && (w[2] || {}).g !== h && vis(j)); if (alt >= 0) c.act = [alt, alt]; } c.measure(); c.mark(); };
      if (v.k === 'toc') { const pg = el.querySelector('.nvpage'), secs = [...pg.querySelectorAll('section')];
        c.sync = () => { const t = pg.scrollTop, b = t + pg.clientHeight; let f = -1, l = -1; secs.forEach((s, j) => { const m = s.offsetTop + s.offsetHeight * .5; if (s.offsetTop < b - 6 && s.offsetTop + s.offsetHeight > t + 6 && (m > t - s.offsetHeight * .2) && (s.offsetTop + 10 < b)) { if (f < 0) f = j; l = j; } }); if (f >= 0 && (f !== c.act[0] || l !== c.act[1])) c.go(f, l); };
        pg.addEventListener('scroll', () => c.sync(), {passive: true}); c.scrollTo = j => pg.scrollTo({top: secs[j].offsetTop, behavior: 'smooth'}); c.pg = pg; }
      el.addEventListener('click', e => { const r = e.target.closest('.nvrow'); if (!r) return; manual(); const j = +r.dataset.j; if (r.dataset.h) return c.toggle(r.dataset.h); if (v.k === 'toc') return c.scrollTo(j); c.go(j); });
      return c;
    });
    function layout(){ const one = S.one >= 0; st.classList.toggle('nvone', one); C.forEach(c => c.el.classList.toggle('nvcur', c.i === S.one));
      if (!one) { const w = st.clientWidth; grid.style.setProperty('--s', Math.min(1, w / 760)); st.style.height = Math.min(1, w / 760) * grid.offsetHeight + 'px'; } else st.style.height = '';
      C.forEach(c => { if (!one || c.i === S.one) { c.measure(); c.mark(); if (c.sync) c.sync(); } });
      q('.nvzh').textContent = one ? NV[S.one].zh : '九種「目前在哪一項」的指示方式，同一份深色樣式。點上面的名字放大其中一種。';
      qa('.nvchips button').forEach(b => { const on = +b.dataset.n === S.one; b.classList.toggle('on', on); if (on && !thumb) { const p = b.parentNode; p.scrollTo({left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'}); } }); }
    let lw = 0; new ResizeObserver(() => { const w = st.clientWidth; if (w && w !== lw) { lw = w; layout(); } }).observe(st);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; } }
    x.addEventListener('click', e => { const n = e.target.closest('[data-n]'), b = e.target.closest('[data-nv]'), h = e.target.closest('.nvcard header');
      if (n) { manual(); S.one = +n.dataset.n; layout(); return; }
      if (h && S.one < 0) { manual(); S.one = +h.parentNode.dataset.v; layout(); return; }
      if (b) { if (b.dataset.nv === 'slow') { S.slow = !S.slow; b.classList.toggle('on', S.slow); if (!S.slow) qa('.nvms').forEach(m => m.textContent = ''); } else { S.auto = !S.auto; b.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else S.tok++; } } });
    st.addEventListener('touchstart', manual, {passive: true}); st.addEventListener('wheel', manual, {passive: true});
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    function stepCard(c){ const v = c.v; if (v.k === 'toc') { const pg = c.pg, mx = pg.scrollHeight - pg.clientHeight; c.step = (c.step + 1) % 6; pg.scrollTo({top: mx * c.step / 5, behavior: 'smooth'}); return; }
      const sel = v.rows.map((r, j) => j).filter(j => !(v.rows[j][2] || {}).hdr && !c.el.querySelector(`.nvrow[data-j="${j}"]`).classList.contains('nvhide'));
      if (v.k === 'disc' && c.act[0] === 2 && c.el.querySelector('[data-h="r"]').dataset.open === '0') { c.toggle('r'); return; }
      const k = sel.indexOf(c.act[0]); c.go(sel[(k + 1) % sel.length]); }
    async function demo(){ const tk = ++S.tok; let n = 0;
      while (tk === S.tok) { if (!(await sleep(thumb ? 900 : S.slow ? 3600 : 1150, tk))) return; if (x._vis === false || document.hidden) continue;
        if (S.one < 0) { stepCard(C[n % 9]); stepCard(C[(n + 4) % 9]); n++; } else { stepCard(C[S.one]); if (++n >= (S.slow ? 4 : 8)) { n = 0; if (!(await sleep(900, tk))) return; S.one = (S.one + 1) % 9; layout(); } } } }
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    layout(); demo();
  });
}
