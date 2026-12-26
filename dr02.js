/* DR-02 明細用側滑面板，不要開新頁（原片：pixelfold studio〈Stop opening a new page for every detail〉） */
const SV = {W: 1240, H: 840};
const SV_R = [
  {g: 'TODAY ● JANUARY 4', n: 'HARBOUR LOFT', o: 'Dana Whit', st: 'SCHEDULED', as: 'UNASSIGNED', s: '09:00 AM', e: '10:00 AM', d: '60 MIN', t: 'DEEP CLEAN', p: 'HIGH', id: 'CL-2354', ck: 0},
  {n: 'MOUNTAIN VIEW ESTATES', o: 'Priya Raman', st: 'IN PROGRESS', as: 'SARA +1', s: '12:00 AM', e: '12:30 AM', d: '30 MIN', t: 'TURNOVER', p: 'MEDIUM', id: 'CL-2355', ck: 50},
  {n: 'COZY APARTMENT', o: 'Priya Raman', st: 'PENDING', as: 'UNASSIGNED', s: '12:00 AM', e: '12:30 AM', d: '30 MIN', t: 'TURNOVER', p: 'LOW', id: 'CL-2356', ck: 0},
  {g: 'TODAY ● JANUARY 4', n: 'LUXURY CONDO', o: 'Priya Raman', st: 'IN PROGRESS', as: 'SARA RAHMAN', s: '12:00 AM', e: '12:30 AM', d: '30 MIN', t: 'TURNOVER', p: 'MEDIUM', id: 'CL-2357', ck: 50},
  {n: 'MOUNTAIN VIEW ESTATES', o: 'Leo Marsh', st: 'IN PROGRESS', as: 'JON PARK', s: '01:00 PM', e: '02:00 PM', d: '60 MIN', t: 'TURNOVER', p: 'MEDIUM', id: 'CL-2358', ck: 25},
  {n: 'COZY APARTMENT', o: 'Leo Marsh', st: 'PENDING', as: 'UNASSIGNED', s: '02:30 PM', e: '03:00 PM', d: '30 MIN', t: 'TOUCH-UP', p: 'LOW', id: 'CL-2359', ck: 0},
  {g: 'WEDNESDAY ● JANUARY 3', n: 'LUXURY CONDO', o: 'Dana Whit', st: 'DONE', as: 'SARA RAHMAN', s: '09:00 AM', e: '10:30 AM', d: '90 MIN', t: 'DEEP CLEAN', p: 'HIGH', id: 'CL-2350', ck: 100},
  {n: 'HARBOUR LOFT', o: 'Dana Whit', st: 'DONE', as: 'JON PARK', s: '11:00 AM', e: '11:30 AM', d: '30 MIN', t: 'TURNOVER', p: 'LOW', id: 'CL-2351', ck: 100},
  {n: 'GARDEN STUDIO', o: 'Mina Sol', st: 'DONE', as: 'SARA +1', s: '03:00 PM', e: '04:00 PM', d: '60 MIN', t: 'TURNOVER', p: 'MEDIUM', id: 'CL-2352', ck: 100},
  {g: 'TUESDAY ● JANUARY 2', n: 'RIVER HOUSE', o: 'Mina Sol', st: 'DONE', as: 'JON PARK', s: '10:00 AM', e: '11:00 AM', d: '60 MIN', t: 'DEEP CLEAN', p: 'HIGH', id: 'CL-2347', ck: 100},
  {n: 'COZY APARTMENT', o: 'Priya Raman', st: 'DONE', as: 'SARA RAHMAN', s: '01:00 PM', e: '01:30 PM', d: '30 MIN', t: 'TURNOVER', p: 'LOW', id: 'CL-2348', ck: 100}
];
const SV_AN = ['Previous / next buttons', 'Close button', 'Sticky header', 'Scrolls on its own', 'Every action in one place'];
const SV_ANZ = ['上一筆／下一筆：不用關掉面板就能換一筆', '關閉鈕：固定在右上角，位置不變', '固定標題列：內容捲動時標題與按鈕不動', '面板自己捲動：清單不跟著動', '所有動作集中在一區'];
function svDet(r){
  const f = (v, l) => `<div class="svf" data-eye><b>${v}</b><small>${l}</small></div>`;
  const acts = ['VIEW CLEANINGS DETAILS', 'EDIT CLEANING', 'ADD NOTE', 'REASSIGN CLEANER', 'RESCHEDULE', 'ADD REQUIREMENTS', 'DUPLICATE CLEANING', 'VIEW ACTIVITY'];
  return `<div class="svdh"><div><b>${r.n}</b><small>${r.o}</small></div><em>● ${r.st}</em></div>
<div class="svsec svfs">${f(r.as, 'Assigned to')}${f('35 MINUTE AGO', 'Last Update')}${f(r.s, 'Start Time')}${f(r.e, 'End Time')}${f(r.d, 'Duration')}${f(r.t, 'Type')}${f(r.p, 'Priority')}${f(r.id, 'Task Id')}</div>
<div class="svsec svck" data-eye><h5>WORKING CHECKLIST<span>${r.ck}%</span></h5><div class="svbar">${[0, 1, 2, 3].map(i => `<i class="${r.ck > i * 25 ? 'on' : ''}"></i>`).join('')}</div></div>
<div class="svsec svrq"><h5>REQUIREMENTS<span>+</span></h5><p data-eye><label><i class="on"></i>1 GUEST ROOM</label><label><i></i>2 BATHROOMS</label><label><i></i>LINE CHANGE</label></p><div class="svnote" data-eye>Deep clean<u>ADD</u></div></div>
<div class="svsec svco"><h5>COST DETAILS</h5><div class="svc3"><div class="svf" data-eye><b>$90</b><small>Estimated</small></div><div class="svf" data-eye><b>$0.0</b><small>Actual</small></div><div class="svf" data-eye><b>WITHIN BUDGET</b><small>Cost Status</small></div></div></div>
<div class="svsec svacts"><h5>ALL ACTIONS</h5><div class="svab">${acts.map((a, i) => `<button type="button" data-a="act"${i === 4 ? ' data-eye' : ''}>${a}</button>`).join('')}</div><div class="svab2"><button type="button" data-a="act" data-eye>⊘ CANCEL CLEANING</button><button type="button" data-a="act" class="del" data-eye>DELETE CLEANING</button></div></div>`;
}
function svHTML(name){
  const rows = SV_R.map((r, i) => `${r.g ? `<h6>${r.g}</h6>` : ''}<button type="button" class="svrow" data-i="${i}"><i class="svcb"></i><i class="svic"></i><span class="svrn"><b>${r.n}</b><small>${r.st}</small></span><span class="svrt"><em>${i % 3 === 2 ? 'BEGIN' : 'START'}</em><em>▣ ${r.s}</em><small>⚲ 07 · ◔ 03 · ⚑ 01</small></span><span class="svrx"><em>END</em><em>▣ ${r.e}</em><small>${r.id}</small></span><span class="svtg"><i class="${r.ck ? 'on' : ''}"></i></span></button>`).join('');
  return `<div class="svx" aria-label="${name}"><div class="svst0"><div class="svpg">
<div class="svcap"><small class="svk"></small><h4 class="svh"></h4><div class="svchips"></div><span class="svlen"></span></div>
<div class="svapp"><aside class="svsd">${'<i></i>'.repeat(11)}</aside><div class="svmn">
<div class="svtop"><span class="svcrumb">▢ &nbsp;/ CLEANINGS</span><span class="svsrch">⌕ Search insights</span><span class="svkb">SHORTCUT OR AI COMMAND</span></div>
<div class="svlistw"><h3>CLEANINGS</h3><div class="svtabs"><b>▣ ALL</b><span>AUTO-ASSIGNMENT</span><span>COSTS</span><span>AI AUTOMATION</span><span>REQUIREMENTS</span></div><div class="svlist"><h4>CLEANINGS</h4>${rows}</div></div>
<div class="svfull"><div class="svfh"><button type="button" data-a="back">← BACK</button><b>CLEANINGS DETAILS</b></div><div class="svfb"></div></div>
<div class="svdim" data-a="blocked"></div>
<aside class="svpan"><div class="svph"><b>CLEANINGS DETAILS</b><span class="svnav"><button type="button" data-a="prev" aria-label="上一筆">‹</button><button type="button" data-a="next" aria-label="下一筆">›</button></span><button type="button" class="svclose" data-a="close">CLOSE ×</button></div><div class="svpb"></div><i class="svbadge"></i></aside>
</div></div>
<svg class="sveye" viewBox="0 0 ${SV.W} ${SV.H}"><polyline/><g></g></svg>
<div class="svtoast"></div><div class="svcur"><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="svmodes"><button type="button" data-m="page" class="on">① 整頁</button><button type="button" data-m="slide">② 側滑</button><button type="button" data-m="dim">③ 遮罩</button><button type="button" data-m="anat">④ 解剖</button></div>
<div class="svbar2"><b>明細用側滑面板</b><button type="button" data-sv="eye" class="on">視線路徑</button><button type="button" data-sv="zoom">放大</button><button type="button" data-sv="auto" class="on">自動示範</button></div>
<p class="svhint">點清單任一列開明細。① 整頁：欄位攤很開、視線要跑很遠，按 Back 回來清單跳回最上面；② 側滑面板：同樣內容收在右側，清單還能繼續點、位置不變，‹ › 換上一筆下一筆；③ 加遮罩：比較專注，但清單被擋住不能點；④ 面板解剖：點 1–5 看好用的側滑面板要有的五樣東西。「視線路徑」會畫出看完所有欄位的路線並算出總距離</p></div>`;
}
let svIO = null;
function initSvs(){
  if (!svIO && 'IntersectionObserver' in window) svIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.svx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], st = q('.svst0'), pg = q('.svpg'), cur = q('.svcur'), list = q('.svlist');
    const S = {mode: 'page', open: -1, eye: true, an: 0, zoom: false, auto: true, autoWas: 0, tok: 0, idle: 0, scale: 1, lens: {}};
    const now = () => performance.now() / 1000;
    function fit(){ const w = st.clientWidth || 360, s = S.zoom ? Math.max(.62, w / SV.W) : w / SV.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (SV.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / SV.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(() => { fit(); eye(); }).observe(st); if (svIO) svIO.observe(x);
    const pgXY = (cx, cy) => { const r = pg.getBoundingClientRect(); return [(cx - r.left) / S.scale, (cy - r.top) / S.scale]; };
    let toastT = 0; function toast(m){ const t = q('.svtoast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }
    function cap(){
      const o = S.open >= 0, m = S.mode; let k, h, chips = '';
      if (m === 'page') { k = 'THE PROBLEM'; h = o ? '<i class="no">✕</i>More distance.<br>More eye movement.' : 'Stop opening a new page<br>for every detail.'; if (o && S.eye) chips = '<span class="dot">Saccades: quick eye jumps between points of focus.</span>'; }
      else if (m === 'slide') { if (o && S.eye) { k = 'FIX 1 OF 3'; h = '<i class="ok">✓</i>Same details.<br>A shorter eye path.'; } else { k = 'FIX 2 OF 3'; h = 'Open details without<br>losing your place.'; } }
      else if (m === 'dim') { k = 'FIX 2 OF 3'; h = 'Keep people in<br>their workflow.'; chips = '<span class="pill">◉ More focus</span><span class="pill bad">⊘ List blocked</span>'; }
      else { k = 'FIX 3 OF 3'; h = 'Anatomy of a<br>better slideover.'; chips = SV_AN.map((a, i) => `<button type="button" class="svan${S.an === i ? ' on' : ''}" data-an="${i}"><i>${i + 1}</i>${S.an === i ? a : ''}</button>`).join(''); }
      q('.svk').textContent = k; q('.svk').classList.toggle('bad', m === 'page'); q('.svh').innerHTML = h; q('.svchips').innerHTML = chips;
    }
    function eye(){
      const sv = q('.sveye'), pl = sv.querySelector('polyline'), g = sv.querySelector('g'), ln = q('.svlen');
      const host = S.mode === 'page' ? q('.svfb') : q('.svpb'); const show = S.eye && S.open >= 0 && S.mode !== 'anat' && S.mode !== 'dim';
      sv.classList.toggle('on', show); ln.classList.toggle('on', show); if (!show) return;
      const hr = host.getBoundingClientRect(); const pts = [...host.querySelectorAll('[data-eye]')].map(e => { const r = e.getBoundingClientRect(); if (r.bottom > hr.bottom + 2 || r.top < hr.top - 2) return null; const wide = r.width / S.scale > 200; return pgXY(r.left + (wide ? Math.min(r.width * .12, 40 * S.scale) : r.width * .3), r.top + r.height / 2); }).filter(Boolean);
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      pl.setAttribute('points', pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')); g.innerHTML = pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>`).join('');
      pl.style.strokeDasharray = len; pl.style.strokeDashoffset = len; void pl.getBoundingClientRect(); pl.style.transition = 'stroke-dashoffset 1.1s ease'; pl.style.strokeDashoffset = 0;
      len = Math.round(len / 10) * 10; S.lens[S.mode === 'page' ? 'page' : 'slide'] = len; const a = S.lens.page, b = S.lens.slide;
      ln.innerHTML = `視線路徑 <b>${len.toLocaleString()} px</b>` + (S.mode !== 'page' && a && b ? `<em>比整頁短 ${Math.round((1 - b / a) * 100)}%</em>` : '');
    }
    function render(inst){
      const m = S.mode, o = S.open >= 0, r = o ? SV_R[S.open] : null;
      x.dataset.mode = m; x.classList.toggle('open', o); if (inst) { pg.classList.add('svinst'); setTimeout(() => pg.classList.remove('svinst'), 60); }
      qa('.svmodes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      qa('.svrow').forEach(b => b.classList.toggle('sel', +b.dataset.i === S.open && m !== 'page'));
      if (r) { const h = svDet(r); if (m === 'page') q('.svfb').innerHTML = h; else { const pb = q('.svpb'); pb.innerHTML = h; pb.classList.remove('swap'); void pb.offsetWidth; pb.classList.add('swap'); } }
      const pan = q('.svpan'); pan.className = 'svpan' + (m === 'anat' ? ' a' + (S.an + 1) : ''); q('.svbadge').textContent = m === 'anat' ? S.an + 1 : '';
      if (m === 'anat' && S.an === 4) { const pb = q('.svpb'); pb.scrollTo({top: pb.scrollHeight, behavior: 'smooth'}); } else if (m === 'anat' && S.an === 3) { const pb = q('.svpb'); pb.scrollTo({top: 150, behavior: 'smooth'}); }
      cap(); clearTimeout(S.eyeT); q('.sveye').classList.remove('on'); S.eyeT = setTimeout(eye, inst ? 30 : 520);
    }
    function setMode(m){ const was = S.mode; S.mode = m; S.an = 0; if (m === 'anat' || m === 'dim') { if (S.open < 0) S.open = 2; } else if (was === 'page' || m === 'page') S.open = -1; if (m === 'page') list.scrollTop = 0; q('.svpb').scrollTop = 0; render(); }
    function open(i){ S.open = i; if (S.mode === 'page') q('.svfull').scrollTop = 0; else q('.svpb').scrollTop = 0; render(); if (S.mode !== 'page') { const b = qa('.svrow')[i], lr = list.getBoundingClientRect(), br = b.getBoundingClientRect(); if (br.top < lr.top || br.bottom > lr.bottom) list.scrollTo({top: list.scrollTop + (br.top - lr.top) / S.scale - 120, behavior: 'smooth'}); } }
    function act(a, el){
      if (a === 'back') { S.open = -1; list.scrollTop = 0; render(); toast('回到清單最上面，剛剛看到哪裡已經不見了'); }
      else if (a === 'close') { S.open = -1; if (S.mode !== 'slide') S.mode = 'slide'; render(); }
      else if (a === 'prev' || a === 'next') { const n = SV_R.length; open((S.open + (a === 'next' ? 1 : n - 1)) % n); }
      else if (a === 'blocked') { toast('清單被遮罩擋住：要先關掉面板才能點別筆'); x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); }
      else if (a === 'act') { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 900); toast(el.textContent.replace('⊘ ', '') + '：示範用，不會真的執行'); }
    }
    x.addEventListener('click', e => {
      if (e.isTrusted) manual();
      const mb = e.target.closest('[data-m]'); if (mb) { setMode(mb.dataset.m); return; }
      const ab = e.target.closest('[data-an]'); if (ab) { S.an = +ab.dataset.an; q('.svpb').scrollTop = 0; render(true); return; }
      const zb = e.target.closest('[data-sv]');
      if (zb) { const k = zb.dataset.sv; if (k === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); eye(); } else if (k === 'eye') { S.eye = !S.eye; zb.classList.toggle('on', S.eye); cap(); eye(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const a = e.target.closest('[data-a]'); if (a) { act(a.dataset.a, a); return; }
      const row = e.target.closest('.svrow'); if (row) open(+row.dataset.i);
    });
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on', 'down'); S.autoWas = 1; } }
    pg.addEventListener('touchstart', () => manual(), {passive: true}); pg.addEventListener('wheel', () => manual(), {passive: true});
    q('.svpb').addEventListener('scroll', () => { if (S.eye) { clearTimeout(S.eyeT); S.eyeT = setTimeout(eye, 200); } }, {passive: true});
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    function curXY(px, py, tk, ms){ cur.classList.add('on'); cur.style.transitionDuration = (ms || 650) + 'ms'; cur.style.transform = `translate(${px}px,${py}px)`; return sleep(ms || 650, tk); }
    function curTo(el, tk, fx, fy){ const r = el.getBoundingClientRect(); const [a, c] = pgXY(r.left + r.width * (fx || .5), r.top + r.height * (fy || .55)); return curXY(a, c, tk); }
    async function tap(sel, tk, fx){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false; if (!(await curTo(el, tk, fx))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); el.click(); return sleep(260, tk); }
    async function demo(){
      const tk = ++S.tok; const ok = async ms => (await sleep(ms, tk)) && x._vis !== false && !document.hidden;
      while (tk === S.tok) {
        if (x._vis === false || document.hidden) { if (!(await sleep(600, tk))) return; continue; }
        setMode('page'); if (!(await ok(1500))) continue;
        if (!(await tap(qa('.svrow')[1], tk, .3))) return; if (!(await ok(3400))) continue;
        if (!(await tap('[data-a="back"]', tk))) return; if (!(await ok(2200))) continue;
        if (!(await tap('[data-m="slide"]', tk))) return; if (!(await ok(900))) continue;
        if (!(await tap(qa('.svrow')[1], tk, .3))) return; if (!(await ok(3200))) continue;
        if (!(await tap(qa('.svrow')[2], tk, .3))) return; if (!(await ok(1700))) continue;
        if (!(await tap(qa('.svrow')[4], tk, .3))) return; if (!(await ok(1700))) continue;
        if (!(await tap('[data-a="next"]', tk))) return; if (!(await ok(1500))) continue;
        if (!(await tap('[data-m="dim"]', tk))) return; if (!(await ok(1400))) continue;
        if (!(await tap('.svdim', tk, .45))) return; if (!(await ok(2400))) continue;
        if (!(await tap('[data-m="anat"]', tk))) return; if (!(await ok(1500))) continue;
        for (let i = 1; i < 5; i++) { if (!(await tap(`[data-an="${i}"]`, tk))) return; if (!(await ok(1700))) break; }
        if (!(await ok(1200))) continue;
      }
    }
    render(true);
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    if (thumb) { let k = 0; const seq = [['page', -1], ['page', 1], ['slide', 1], ['slide', 2], ['dim', 2], ['anat', 2]]; setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % seq.length; S.mode = seq[k][0]; S.open = seq[k][1]; S.an = 0; render(); }, 2600); }
    else setTimeout(() => { if (S.auto) demo(); }, 700);
  });
}
