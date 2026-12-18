/* MD-01 串接式多步驟彈窗（不要疊彈窗）
   同一個「新增文件」任務的兩種做法：錯誤示範是四層彈窗往上疊（Select Document → Add Document → Attach a File → Add a Description），
   每層偏移、取消鈕位置都不同、暗幕一層層加深；正確做法是同一個視窗內串接步驟：內容左右滑動、視窗高度跟著變、底部有 Back 和頁面指示點。
   原片照章節自動播放：4 modals. 1 task. → Cognitive effort → Physical effort → Less visibility. Less context. → Chain, don't stack.
   設計尺寸 420×640（直式），以 --s 等比縮放。對外：mqHTML(name)、initMqs()。外觀在 style.css 的 .mqx。 */

const MQ = {W: 420, H: 640};
function mqCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
const mqSvg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const MQ_I = {
  x: '<path d="M7 7l10 10M17 7L7 17"/>', ok: '<path d="M5.5 12.5l4.2 4.2L18.5 8"/>', plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  back: '<path d="M19 12H6M11 6.5L5.5 12l5.5 5.5"/>', doc: '<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5M9.5 12.5h6M9.5 15.5h6"/>',
  updn: '<path d="M8.5 9.5L12 6l3.5 3.5M8.5 14.5L12 18l3.5-3.5"/>', clip: '<path d="M6.5 3.5h7l4 4v13h-11z"/><path d="M13.5 3.5v4h4"/>'
};
const mqI = (k, w) => mqSvg(MQ_I[k], w);
const MQ_FILES = [
  ['Client Requirements', '2.3 MB', 'PDF', '#e0393e', 'lines'], ['Project Budget', '847 KB', 'XSL', '#1f9d55', 'grid'],
  ['Product Logo', '655 KB', 'PNG', '#1d5fd1', 'check'], ['Product Features Demo', '8.9 MB', 'MP4', '#8b3fd9', 'play'], ['User Research Data', '5.4 MB', 'PPT', '#e0393e', 'pie']
];
function mqFile(ext, c, g){
  const glyph = g === 'lines' ? '<path d="M8 11h10M8 14h10M8 17h7" stroke-width="1.6"/>' : g === 'grid' ? '<path d="M7.5 10.5h11v8h-11zM7.5 14.5h11M11.2 10.5v8M14.8 10.5v8" stroke-width="1.3"/>'
    : g === 'check' ? '<path d="M8 10h2.5v2.5H8zM13 10h2.5v2.5H13zM10.5 12.5H13V15h-2.5zM8 15h2.5v2.5H8zM15.5 12.5H18V15h-2.5zM13 15h2.5v2.5H13z" fill="currentColor" stroke="none"/>'
    : g === 'play' ? '<rect x="7.5" y="10" width="11" height="8" rx="1.5" stroke-width="1.4"/><path d="M12 12.3l3 1.7-3 1.7z" fill="currentColor" stroke="none"/>' : '<path d="M13 9.5a4.5 4.5 0 1 0 4.5 4.5H13z" fill="currentColor" stroke="none"/><path d="M14.5 8a4.5 4.5 0 0 1 4.5 4.5h-4.5z" fill="currentColor" stroke="none" opacity=".6"/>';
  return `<i class="mqfi" style="--c:${c}"><svg viewBox="0 0 26 28" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M5 2.5h11l5.5 5.5v17.5H5z" stroke-width="1.5" fill="#fff"/><path d="M16 2.5V8h5.5" stroke-width="1.5"/>${glyph}</svg><b>${ext}</b></i>`;
}
/* ---------- 各步驟內容 ---------- */
const MQ_T = {sel: 'Select Document', add: 'Add Document', att: 'Attach a File', desc: 'Add a Description', done: 'Published'};
function mqBody(k, S){
  if (k === 'sel'){
    const files = MQ_FILES.slice(); if (S.added) files.push([S.name || 'Client Onboarding', S.file ? '1.2 MB' : 'Link', 'PDF', '#e0393e', 'lines']);
    return `<div class="mqls">${files.map((f, i) => `<button class="mqrow${S.pick === i ? ' on' : ''}${S.added && i === files.length - 1 ? ' nw' : ''}" data-a="pick" data-i="${i}">${mqFile(f[2], f[3], f[4])}<span><b>${f[0]}</b><small>${f[1]}</small></span><i class="mqrd"></i></button>`).join('')}</div>`;
  }
  if (k === 'add') return `<label class="mqlb">Document Type</label><button class="mqsel" data-a="type"><span>${S.type}</span>${mqI('updn', 1.8)}</button>
<label class="mqlb">Document Name</label><div class="mqinp"><input data-f="name" value="${S.name}" aria-label="Document Name"></div>
<label class="mqlb">Document Link</label><div class="mqinp"><input data-f="link" value="${S.link}" aria-label="Document Link"></div>
${S.file ? `<span class="mqchip">${mqI('clip', 1.8)}Client-Onboarding.pdf<em>1.2 MB${S.desc ? ' · described' : ''}</em></span>` : `<button class="mqlnk" data-a="attach">${mqI('doc', 1.8)}Attach a File</button>`}`;
  if (k === 'att') return `<button class="mqdrop${S.file ? ' has' : ''}" data-a="choose"><i>${mqI('doc', 1.7)}</i><span>${S.file ? '<b>Client-Onboarding.pdf</b> · 1.2 MB' : '<b>Choose a file</b> or drag and drop'}</span><small>${S.file ? (S.desc ? 'Description added' : 'Ready to attach') : 'Maximum file size 40 MB'}</small><u class="mqprog"><b></b></u></button>
<button class="mqlnk" data-a="desc">${mqI(S.desc ? 'ok' : 'plus', 2)}${S.desc ? 'Edit the Description' : 'Add a Description'}</button>`;
  if (k === 'desc') return `<label class="mqlb">Describe the File</label><div class="mqta"><textarea data-f="desc" aria-label="Describe the File">${S.desc}</textarea></div>`;
  return `<div class="mqok"><i>${mqI('ok', 2.6)}</i><b>1 document published</b><small>${S.name || 'Client Onboarding'} is now visible to your team.</small></div>`;
}
const MQ_PRI = {sel: ['publish', 'Publish'], add: ['addok', 'Add'], att: ['attok', 'Attach'], desc: ['save', 'Save'], done: ['finish', 'Done']};
function mqPanel(k, S, chain, depth, idx){
  const pri = MQ_PRI[k];
  const left = k === 'sel' ? `<button class="mqgh" data-a="add">${mqI('plus', 2)}Add Document</button>` : k === 'done' ? '<i></i>'
    : chain ? `<button class="mqbk" data-a="back">${mqI('back', 2)}Back</button><span class="mqdots">${Array.from({length: depth}, (_, i) => `<i class="${i === idx ? 'on' : ''}"></i>`).join('')}</span>` : `<button class="mqcn" data-a="cancel">Cancel</button>`;
  return `<div class="mqhd"><b>${MQ_T[k]}</b><button class="mqxb" data-a="x">${mqI('x', 2)}</button></div><div class="mqbd">${mqBody(k, S)}</div><div class="mqft">${left}<button class="mqpr" data-a="${pri[0]}">${pri[1]}</button></div>`;
}
function mqHTML(name){
  return `<div class="mqx" role="img" aria-label="${name}">
<div class="mqst"><div class="mqpg">
  <div class="mqhl"><i class="mqic">${mqI('x', 3)}</i><h2></h2><p></p></div>
  <div class="mqstk"></div>
  <div class="mqchn"><div class="mqm mqcm"><div class="mqvw"></div></div></div>
  <svg class="mqov" viewBox="0 0 420 640"></svg>
  <div class="mqcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
</div></div>
<div class="mqbar"><b>串接式彈窗</b><button type="button" data-mq="stack">疊彈窗</button><button type="button" data-mq="chain">串接</button><button type="button" data-mq="auto" class="on">自動示範</button></div>
<p class="mqhint">「疊彈窗」：+ Add Document → Attach a File → Add a Description 一層層疊，Cancel／× 關最上層｜「串接」：同一個視窗內前進、Back 返回，選檔、寫描述、Add 後回清單，Publish 發布</p></div>`;
}

let mqIO_ = null;
function initMqs(){
  if (!mqIO_ && 'IntersectionObserver' in window) mqIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.mqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.mqst'), pg = q('.mqpg'), stk = q('.mqstk'), cm = q('.mqcm'), vw = q('.mqvw'), ov = q('.mqov'), cur = q('.mqcur'), hl = q('.mqhl');
    const fresh = () => ({mode: 'stack', layers: [], path: ['sel'], pick: -1, type: 'Business', name: 'Client Onboarding', link: 'https://files.example.com/649763ecfeda.pdf', file: 0, desc: '', added: 0});
    let S = Object.assign(fresh(), {auto: true, tok: 0, scale: 1});
    function fit(){ const s = st.clientWidth / MQ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (MQ.H * s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (mqIO_) mqIO_.observe(x);

    /* ---- 標題 ---- */
    function head(lines, sub, good, low){
      const h = hl.querySelector('h2'), p = hl.querySelector('p'), html = lines.map(l => `<span>${l}</span>`).join('');
      hl.classList.toggle('good', !!good); hl.querySelector('.mqic').innerHTML = mqI(good ? 'ok' : 'x', 3); hl.classList.toggle('low', !!low);
      if (h.innerHTML === html && p.textContent === (sub || '')) return;
      const grow = h.innerHTML && html.startsWith(h.innerHTML) && p.textContent === (sub || '');
      if (grow){ h.innerHTML = html; const last = h.lastElementChild; last.classList.add('nw'); return; }
      hl.classList.remove('sw'); void hl.offsetWidth; h.innerHTML = html; p.textContent = sub || ''; hl.classList.add('sw');
    }
    /* ---- 疊彈窗 ---- */
    function stackHTML(i){ const k = S.layers[i]; return `<div class="mqm mql l${i}" data-i="${i}" style="left:${22 + i * 32}px;top:${14 + i * 30}px">${mqPanel(k, S, false)}<em class="mqnum" style="left:${170 + i * 24}px">${i + 1}</em></div>`; }
    function push(k){
      S.layers.push(k); const i = S.layers.length - 1; stk.insertAdjacentHTML('beforeend', stackHTML(i));
      const el = stk.lastElementChild; el.classList.add('pre'); void el.offsetWidth; el.classList.remove('pre'); markTop();
    }
    function pop(){
      if (S.layers.length <= 1){ const el = stk.lastElementChild; if (el){ el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); } return; }
      S.layers.pop(); const el = stk.lastElementChild; el.classList.add('out'); setTimeout(() => el.remove(), 260); markTop();
    }
    function markTop(){ qa('.mql').forEach((m, i) => m.classList.toggle('mqtop', i === S.layers.length - 1)); }
    function rebuildStack(){ stk.innerHTML = ''; const ls = S.layers; S.layers = []; ls.forEach(k => { S.layers.push(k); stk.insertAdjacentHTML('beforeend', stackHTML(S.layers.length - 1)); }); markTop(); }
    function refreshTop(){ const i = S.layers.length - 1, el = stk.children[i]; if (!el) return; el.innerHTML = mqPanel(S.layers[i], S, false) + `<em class="mqnum" style="left:${170 + i * 24}px">${i + 1}</em>`; }
    /* ---- 串接 ---- */
    function chainPanel(){ const k = S.path[S.path.length - 1]; return mqPanel(k, S, true, S.path.length, S.path.length - 1); }
    function chainGo(dir){
      const old = vw.querySelector('.mqpn.cur'), nw = document.createElement('div');
      nw.className = 'mqpn'; nw.innerHTML = chainPanel(); vw.appendChild(nw);
      const h0 = old ? old.offsetHeight : 0, h1 = nw.offsetHeight;
      if (!old || !dir){ if (old) old.remove(); nw.classList.add('cur'); cm.style.height = h1 + 'px'; return; }
      cm.style.height = h0 + 'px'; nw.style.transform = `translateX(${dir * 100}%)`; void nw.offsetWidth;
      nw.classList.add('cur', 'mv'); old.classList.add('mv'); old.classList.remove('cur');
      nw.style.transform = 'translateX(0)'; old.style.transform = `translateX(${-dir * 100}%)`; cm.style.height = h1 + 'px';
      setTimeout(() => old.remove(), 480);
    }
    function chainRefresh(){ const c = vw.querySelector('.mqpn.cur'); if (!c) return; const sc = c.querySelector('textarea'); c.innerHTML = chainPanel(); cm.style.height = c.offsetHeight + 'px'; }
    function setMode(m, quiet){
      S.mode = m; x.classList.toggle('chain', m === 'chain'); qa('[data-mq="stack"],[data-mq="chain"]').forEach(b => b.classList.toggle('on', b.dataset.mq === m));
      clearOv(); x.classList.remove('cog', 'scrim');
      if (m === 'stack'){ S.layers = ['sel']; rebuildStack(); if (!quiet) head(['4 modals.'], ''); }
      else { S.path = ['sel']; vw.innerHTML = ''; chainGo(0); if (!quiet) head(['Chain, don’t stack.'], 'One window. Multiple steps.', true); }
    }
    /* ---- 共用動作 ---- */
    const curK = () => S.mode === 'stack' ? S.layers[S.layers.length - 1] : S.path[S.path.length - 1];
    function fwd(k){ if (S.mode === 'stack') push(k); else { S.path.push(k); chainGo(1); } }
    function bwd(){ if (S.mode === 'stack') pop(); else if (S.path.length > 1){ S.path.pop(); chainGo(-1); } }
    function refresh(){ if (S.mode === 'stack') refreshTop(); else chainRefresh(); }
    function chooseFile(el){
      if (S.file) return; const p = el.querySelector('.mqprog'); el.classList.add('up');
      setTimeout(() => { S.file = 1; refresh(); }, 900);
    }
    function handle(t){
      const a = t.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (S.mode === 'stack'){ const m = a.closest('.mql'); if (m && !m.classList.contains('mqtop')) return; }
      if (k === 'add') fwd('add');
      else if (k === 'attach') fwd('att');
      else if (k === 'desc') fwd('desc');
      else if (k === 'pick'){ S.pick = +a.dataset.i; qa('.mqrow').forEach(r => r.classList.toggle('on', +r.dataset.i === S.pick && r.closest('.mqm') === a.closest('.mqm'))); }
      else if (k === 'type'){ const T = ['Business', 'Legal', 'Finance', 'Marketing']; S.type = T[(T.indexOf(S.type) + 1) % T.length]; a.querySelector('span').textContent = S.type; }
      else if (k === 'choose') chooseFile(a);
      else if (k === 'cancel' || k === 'x'){ if (S.mode === 'chain' && k === 'x'){ S.path = ['sel']; chainGo(-1); } else bwd(); }
      else if (k === 'back') bwd();
      else if (k === 'save'){ const ta = x.querySelector(S.mode === 'stack' ? '.mql.mqtop textarea' : '.mqpn.cur textarea'); S.desc = (ta ? ta.value : S.desc).trim() || 'No description'; bwd(); setTimeout(refresh, S.mode === 'stack' ? 0 : 20); }
      else if (k === 'attok'){ if (!S.file){ const d = x.querySelector(S.mode === 'stack' ? '.mql.mqtop .mqdrop' : '.mqpn.cur .mqdrop'); if (d){ d.classList.remove('shk'); void d.offsetWidth; d.classList.add('shk'); } return; } bwd(); setTimeout(refresh, 20); }
      else if (k === 'addok'){ S.added = 1; S.pick = MQ_FILES.length; bwd(); setTimeout(refresh, 20); }
      else if (k === 'publish'){ if (S.mode === 'chain'){ S.path = ['sel', 'done']; chainGo(1); } else { S.layers[0] = 'done'; refreshTop(); } }
      else if (k === 'finish'){ Object.assign(S, {pick: -1, file: 0, desc: '', added: 0}); if (S.mode === 'chain'){ S.path = ['sel']; chainGo(-1); } else { S.layers = ['sel']; rebuildStack(); } }
    }
    pg.addEventListener('click', e => { if (thumb) return; if (e.isTrusted) touch(); if (e.target.closest('input,textarea')) return; handle(e.target); });
    pg.addEventListener('input', e => { const f = e.target.dataset.f; if (f && f !== 'desc') S[f] = e.target.value; });
    st.addEventListener('pointerdown', e => { if (e.isTrusted) touch(); }, {passive: true});
    pg.addEventListener('keydown', e => { if (e.isTrusted) touch(); }, true);
    q('[data-mq="auto"]').addEventListener('click', e => { if (S.auto) stop(); else { e.currentTarget.classList.add('on'); S.auto = true; run(); } });
    qa('[data-mq="stack"],[data-mq="chain"]').forEach(b => b.addEventListener('click', () => { touch(); Object.assign(S, {pick: -1, file: 0, desc: '', added: 0}); setMode(b.dataset.mq); }));
    function touch(){ if (S.auto) stop(); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected){ q('[data-mq="auto"]').classList.add('on'); S.auto = true; run(); } }, 16000); }
    function stop(){ S.auto = false; S.tok++; cur.classList.remove('on'); q('[data-mq="auto"]').classList.remove('on'); clearOv(); x.classList.remove('cog', 'scrim'); hl.classList.remove('low'); x.classList.remove('phys'); }

    /* ---- 標註圖層 ---- */
    function relR(el){ const r = el.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale || 1; return {x: (r.left - R.left) / s, y: (r.top - R.top) / s, w: r.width / s, h: r.height / s}; }
    function clearOv(){ ov.innerHTML = ''; }
    function arrows(){
      const bs = qa('.mql .mqcn'); let h = '';
      bs.forEach((b, i) => { const r = relR(b); const cx = r.x + 18, y0 = r.y + r.h + 4, y1 = Math.min(y0 + 46, 452); if (r.x + 18 > 418) return;
        h += `<g class="mqarw" style="--d:${i * 120}ms"><path d="M${cx} ${y1}V${y0 + 6}" stroke="#d6312b" stroke-width="2.2"/><path d="M${cx - 5} ${y0 + 10}L${cx} ${y0 + 2}L${cx + 5} ${y0 + 10}" fill="#d6312b"/></g>`; });
      ov.insertAdjacentHTML('beforeend', h);
    }
    function trail(a, b){
      const mx = (a.x + b.x) / 2 + 30, my = Math.max(a.y, b.y) + 40;
      ov.insertAdjacentHTML('beforeend', `<path class="mqtr" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke="#d6312b" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 6" fill="none"/><circle class="mqtd" cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="3" fill="#d6312b"/>`);
    }
    function callouts(){
      const b = q('.mqpn.cur .mqbk'), d = q('.mqpn.cur .mqdots'); if (!b || !d) return;
      const rb = relR(b), rd = relR(d), yb = rb.y + rb.h, G = '#1e8a4c';
      ov.innerHTML = `<g class="mqcall"><rect x="${rb.x - 4}" y="${rb.y - 4}" width="${rb.w + 8}" height="${rb.h + 8}" rx="${(rb.h + 8) / 2}" fill="none" stroke="${G}" stroke-width="2"/>
<rect x="${rd.x - 7}" y="${rd.y - 7}" width="${rd.w + 14}" height="${rd.h + 14}" rx="${(rd.h + 14) / 2}" fill="none" stroke="${G}" stroke-width="2"/>
<path d="M${rb.x + rb.w / 2} ${yb + 6}V${yb + 62}M${rd.x + rd.w / 2} ${rd.y + rd.h + 9}V${yb + 62}" stroke="${G}" stroke-width="1.8"/>
<path d="M${rb.x + rb.w / 2 - 4} ${yb + 13}L${rb.x + rb.w / 2} ${yb + 5}L${rb.x + rb.w / 2 + 4} ${yb + 13}M${rd.x + rd.w / 2 - 4} ${rd.y + rd.h + 16}L${rd.x + rd.w / 2} ${rd.y + rd.h + 8}L${rd.x + rd.w / 2 + 4} ${rd.y + rd.h + 16}" fill="${G}"/>
<text x="${rb.x + rb.w / 2}" y="${yb + 80}" text-anchor="middle" fill="${G}" font-size="11">back button</text><text x="${rd.x + rd.w / 2}" y="${yb + 80}" text-anchor="middle" fill="${G}" font-size="11">page indicators</text></g>`;
    }

    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise((res, rej) => { const t0 = performance.now(); (function w(){ if (tk !== undefined && tk !== S.tok) return rej(0); if (performance.now() - t0 >= ms && x._vis !== false) return res(); setTimeout(w, x._vis === false ? 300 : Math.min(50, ms)); })(); });
    const CP = {x: 300, y: 600};
    function rel(el){ const r = relR(el); return {x: r.x + r.w * .45, y: r.y + r.h * .55}; }
    async function moveTo(sel, tk, dur = 600){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el) return null;
      const p = rel(el), fr = {...CP}, t0 = performance.now(); cur.classList.add('on');
      await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = mqCl((now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; CP.x = fr.x + (p.x - fr.x) * e; CP.y = fr.y + (p.y - fr.y) * e - Math.sin(u * Math.PI) * 12; cur.style.transform = `translate(${CP.x.toFixed(1)}px,${CP.y.toFixed(1)}px)`; if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
      return el;
    }
    async function click(sel, tk, dur){ const el = await moveTo(sel, tk, dur); if (!el) return; await sleep(100, tk); cur.classList.add('dn'); const r = document.createElement('i'); r.className = 'mqrip'; r.style.left = CP.x + 'px'; r.style.top = CP.y + 'px'; pg.appendChild(r); setTimeout(() => r.remove(), 600); handle(el); await sleep(130, tk); cur.classList.remove('dn'); }
    async function typeIn(el, text, tk){ el.value = ''; for (const ch of text){ el.value += ch; await sleep(45, tk); } }
    async function run(){
      const tk = ++S.tok;
      try {
        const keep = {auto: S.auto, tok: tk, scale: S.scale}; S = Object.assign(fresh(), keep);
        x.classList.remove('phys', 'cog', 'scrim'); clearOv(); setMode('stack'); cur.classList.remove('on'); CP.x = 330; CP.y = 610;
        await sleep(900, tk);
        await click('.mql.mqtop .mqgh', tk, 800); await sleep(800, tk);
        await click('.mql.mqtop .mqlnk', tk, 600); await sleep(700, tk);
        await click('.mql.mqtop .mqlnk', tk, 600); await sleep(300, tk);
        head(['4 modals.', '1 task.'], ''); await sleep(1700, tk);
        cur.classList.remove('on');
        head(['Cognitive effort'], 'Losing track of the task flow'); x.classList.add('cog'); await sleep(2600, tk);
        x.classList.remove('cog');
        head(['Physical effort'], 'Repeated clicks. Inconsistent positions.', false, true); x.classList.add('phys'); await sleep(700, tk);
        arrows(); await sleep(1300, tk);
        let prev = null;
        for (let i = 0; i < 3; i++){
          const b = q('.mql.mqtop .mqcn'); if (!b) break; await moveTo(b, tk, prev ? 700 : 600); const p = {x: CP.x, y: CP.y};
          if (prev) trail(prev, p); prev = p; await sleep(180, tk); await click(b, tk, 60); await sleep(650, tk);
        }
        await sleep(900, tk); clearOv(); cur.classList.remove('on');
        x.classList.remove('phys'); hl.classList.remove('low');
        head(['Less visibility.', 'Less context.'], ''); await sleep(300, tk);
        for (const k of ['add', 'att', 'desc']){ push(k); await sleep(260, tk); }
        x.classList.add('scrim'); await sleep(2800, tk); x.classList.remove('scrim'); await sleep(300, tk);
        setMode('chain'); await sleep(1000, tk);
        await click('.mqpn.cur .mqgh', tk, 800); await sleep(800, tk);
        callouts(); await sleep(2400, tk); clearOv();
        await click('.mqpn.cur .mqbk', tk, 700); await sleep(1100, tk);
        await click('.mqpn.cur .mqgh', tk, 600); await sleep(800, tk);
        await click('.mqpn.cur .mqlnk', tk, 700); await sleep(800, tk);
        await click('.mqpn.cur .mqdrop', tk, 600); await sleep(1400, tk);
        await click('.mqpn.cur .mqlnk', tk, 600); await sleep(700, tk);
        const ta = q('.mqpn.cur textarea'); if (ta){ await moveTo(ta, tk, 500); await typeIn(ta, 'Signed onboarding pack for the Q1 kickoff.', tk); await sleep(400, tk); }
        await click('.mqpn.cur .mqpr', tk, 600); await sleep(900, tk);
        await click('.mqpn.cur .mqpr', tk, 500); await sleep(900, tk);
        await click('.mqpn.cur .mqpr', tk, 500); await sleep(1300, tk);
        await click('.mqpn.cur .mqpr', tk, 700); await sleep(1800, tk);
        await click('.mqpn.cur .mqpr', tk, 600); await sleep(900, tk);
        cur.classList.remove('on'); await sleep(600, tk);
        if (S.auto) run();
      } catch (e){ if (e !== 0) throw e; }
    }
    setMode('stack', true);
    run();
  });
}
