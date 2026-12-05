/* CL-01 十款四色漸層色票、BG-07 漸層紙七種材質：同一張「漸層研究卡」，十張可左右滑。
   每張由上到下：編號、名稱、類型、漸層條（四個色標把手，中間兩個可拖）、四組色碼（點了複製）、
   色彩研究區（資料夾夾著一張「漸層紙」＋四格色票）。漸層紙各有材質：細顆粒、圓角玻璃磚、長虹玻璃、柔光、暈染疊層、摺紙斜面、抖色顆粒。
   尺寸全部用 cqw（卡片寬的百分比），原稿 1180×1475，所以 1cqw＝原稿 11.8px。
   卡片牆上只自動輪播、點了進示範頁；示範頁可滑動、拖色標、複製色碼與 CSS、換材質。
   對外：gsHTML(mode, name)、initGss()。外觀在 style.css 的 .gsx。 */
const GS_TEX = {grain: '細顆粒', tile: '圓角玻璃磚', flute: '長虹玻璃', bloom: '柔光', glow: '暈染疊層', fold: '摺紙斜面', dither: '抖色顆粒'};
const GS = [
  {zh: '地平線', en: 'Horizon', tex: 'grain', ac: '#0E4F8F', fd: '#BEDCFF', fr: '#EDF5FF', bg: ['#FAF8F9', '#F9F7F8', '#FCF6F6', '#F6F9FD'], st: [['#D9D9D9', 0], ['#EF8A6C', 37], ['#1E92FF', 67], ['#B8DCFE', 100]]},
  {zh: '雪酪', en: 'Sorbet', tex: 'tile', ac: '#8A1638', fd: '#FDCBD2', fr: '#FEEFF3', bg: ['#FCF2F3', '#F7F4F7', '#FAF6F5', '#F2EEFD'], st: [['#CF7C95', 0], ['#F6B86F', 37], ['#EA587F', 67], ['#957EF3', 100]]},
  {zh: '極光', en: 'Aurora', tex: 'flute', ac: '#6B2A86', fd: '#FBD7FF', fr: '#FAF3FB', bg: ['#FEF1FE', '#F3F6FC', '#F3F4FA', '#F5FFFB'], st: [['#EB84F8', 0], ['#8558D7', 37], ['#59D07F', 67], ['#A5FAD6', 100]]},
  {zh: '花漾', en: 'Blossom', tex: 'bloom', ac: '#8A3038', fd: '#FFDFDF', fr: '#FEF4F3', bg: ['#FFF5F4', '#FDF9FA', '#FDF9F8', '#FBF4F8'], st: [['#FF9B9A', 0], ['#FFDECC', 37], ['#FEF597', 67], ['#D898CA', 100]]},
  {zh: '蛋白石', en: 'Opal', tex: 'glow', ac: '#5B3F8C', fd: '#E9DAFD', fr: '#F6F3FA', bg: ['#FFF3F2', '#F8F8F8', '#FAF8F5', '#F2F5FF'], st: [['#FF9B9A', 0], ['#F6C46B', 37], ['#B88DEB', 52], ['#8CB2F8', 100]],
    blob: [[0, 6, 8, 36, 75], [1, 20, 100, 34, 62], [2, 55, 40, 38, 85], [3, 100, 60, 36, 95]]},
  {zh: '合成器浪潮', en: 'Synthwave', tex: 'fold', ac: '#7A0E96', fd: '#F9C5FF', fr: '#FDECFD', bg: ['#F4F0FE', '#FBF5F7', '#FFF2FB', '#FEFFF2'], st: [['#9A9AFF', 0], ['#DF0FFF', 37], ['#FF3EA8', 67], ['#EBF88C', 100]]},
  {zh: '餘暉', en: 'Afterglow', tex: 'dither', ac: '#1B4FA0', fd: '#B3C7EB', fr: '#EBEDFA', bg: ['#E5E9F8', '#F5F1F0', '#F2F1F7', '#FDEDE7'], st: [['#1653B8', 0], ['#4A70C1', 30], ['#7289C6', 57], ['#E26C29', 100]]},
  {zh: '餘燼', en: 'Ember', tex: 'glow', ac: '#8E1A0C', fd: '#F7C4B8', fr: '#FCEDEB', bg: ['#E8E7ED', '#FEEFE9', '#FDEEE8', '#FFF1EB'], st: [['#34317B', 0], ['#D64406', 45], ['#E79A6B', 75], ['#FD9950', 100]],
    blob: [[0, 8, 50, 40, 120], [1, 50, 48, 32, 78], [2, 84, 12, 30, 62], [3, 100, 88, 30, 70]]},
  {zh: '超新星', en: 'Supernova', tex: 'glow', ac: '#9A0A0A', fd: '#FFC1BC', fr: '#FEEEEE', bg: ['#FDF9F4', '#E9E8F2', '#EFEEF8', '#DDDEE2'], st: [['#FFCA7C', 0], ['#8381FF', 35], ['#F90021', 56], ['#000B21', 100]],
    blob: [[0, 4, 0, 38, 75], [2, 78, -5, 40, 66], [1, 44, 88, 30, 58], [3, 98, 100, 46, 72]]},
  {zh: '蔚藍海岸', en: 'Riviera', tex: 'glow', ac: '#1030B8', fd: '#AAC2FF', fr: '#E7EDFE', bg: ['#FFFDFC', '#EFF2F8', '#F7F9F9', '#DDE9FD'], st: [['#FFF2DF', 0], ['#FBFF81', 35], ['#3EFFF9', 57], ['#0008ED', 100]],
    blob: [[0, 4, 30, 34, 90], [1, 36, 55, 30, 70], [2, 62, 62, 28, 75], [3, 100, 45, 34, 100]]}
];
const gsPad = n => String(n + 1).padStart(2, '0');
const gsRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const gsHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const gsDark = h => { const c = gsRgb(h); return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 < 150; };
const gsUri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const GS_NOISE = gsUri("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='discrete' tableValues='1'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>");
const GS_DITHER = gsUri("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='d'><feTurbulence type='fractalNoise' baseFrequency='.42 1.1' numOctaves='2' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  22 0 0 0 -12.4'/></filter><rect width='100%' height='100%' filter='url(#d)'/></svg>");
const GS_TILE = gsUri("<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><g fill='none' stroke='#fff' stroke-opacity='.6' stroke-width='1'><path d='M0 26V14Q0 0 14 0H26'/><path d='M26 40Q40 40 40 26'/><path d='M14 40H26M0 26V40M40 26V14'/></g></svg>");
/* 目前色標位置下的 CSS 漸層字串 */
function gsStops(g, pos){ return g.st.map((s, i) => `${s[0]} ${pos[i]}%`).join(', '); }
function gsAt(g, pos, t){
  for (let i = 0; i < 3; i++) if (t <= pos[i + 1] || i === 2) { const a = gsRgb(g.st[i][0]), b = gsRgb(g.st[i + 1][0]), k = Math.max(0, Math.min(1, (t - pos[i]) / Math.max(.001, pos[i + 1] - pos[i]))); return gsHex(a.map((v, n) => v + (b[n] - v) * k)); }
}
function gsGlow(g, pos){
  const B = g.blob || [[0, 6, 20, 36, 80], [1, pos[1], 85, 32, 70], [2, pos[2], 40, 32, 80], [3, 100, 55, 36, 95]];
  return B.map(b => `radial-gradient(ellipse ${b[3]}% ${b[4]}% at ${b[1]}% ${b[2]}%, ${g.st[b[0]][0]} 0%, ${g.st[b[0]][0]}00 100%)`).join(', ') + `, linear-gradient(90deg, ${gsStops(g, pos)})`;
}
function gsPaper(g, pos, tex){
  if (tex === 'glow') return gsGlow(g, pos);
  if (tex === 'flute') { const n = 30, a = []; for (let i = 0; i < n; i++) { const c = gsAt(g, pos, (i + .5) / n * 100); a.push(`${c} ${(i / n * 100).toFixed(2)}% ${((i + 1) / n * 100).toFixed(2)}%`); } return `linear-gradient(90deg, ${a.join(', ')})`; }
  return `linear-gradient(90deg, ${gsStops(g, pos)})`;
}
function gsCss(g, pos, tex){ return 'background: ' + (tex === 'glow' ? gsGlow(g, pos).replace(/\), /g, '),\n  ') : `linear-gradient(90deg, ${gsStops(g, pos)})`) + ';'; }
function gsSlide(g, i, mode){
  const st = g.st, bgv = `radial-gradient(ellipse 60% 60% at 0% 0%, ${g.bg[0]}, transparent), radial-gradient(ellipse 60% 60% at 100% 0%, ${g.bg[1]}, transparent), radial-gradient(ellipse 60% 60% at 0% 100%, ${g.bg[2]}, transparent), radial-gradient(ellipse 60% 60% at 100% 100%, ${g.bg[3]}, transparent), #fbfafa`;
  return `<section class="gss" data-i="${i}" style="--ac:${g.ac};--fd:${g.fd};--fr:${g.fr}" aria-label="${g.zh}">
    <span class="gslogo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V8M12 8 7 13M12 8l5 5M7 3.500 12 8l5-4.500"/></svg>漸層研究</span>
    <span class="gstop">${i ? gsPad(i) + '／漸層研究' : '左右滑動 →'}</span>
    <span class="gsno">漸層研究／${gsPad(i)}</span>
    <h3 class="gsname">${g.zh}</h3>
    <p class="gstype"><b>${g.en}</b>${g.tex === 'glow' ? '暈染漸層／4 個色標／疊層' : '線性漸層／4 個色標／90°'}</p>
    <span class="gslb l">色標</span><span class="gslb r">0 → 100%</span>
    <div class="gsbarw"><div class="gsgr"></div>${st.map((s, k) => `<i class="gsln" data-k="${k}"></i><button type="button" class="gshd${k === 1 || k === 2 ? ' mv' : ''}" data-k="${k}" style="--c:${s[0]}" aria-label="第 ${k + 1} 個色標 ${s[0]}"></button><span class="gspc" data-k="${k}"></span>`).join('')}</div>
    <div class="gscodes">${st.map(s => `<button type="button" data-copy="${s[0]}"><i style="background:${s[0]}"></i><b>${s[0]}</b><small>RGB&nbsp; ${gsRgb(s[0]).join('&nbsp; ')}</small></button>`).join('')}</div>
    <div class="gsstudy" style="background:${bgv}"><span class="gsfl l">色彩研究／${gsPad(i)}</span><span class="gsfl r">圖 ${gsPad(i)}</span>
      <i class="gshalo"></i>
      <svg class="gsback" viewBox="0 0 870 439" preserveAspectRatio="none" aria-hidden="true"><path d="M30 39H556C612 39 600 0 652 0H800Q828 0 834 26Q838 39 852 39Q870 41 870 69V409Q870 439 840 439H30Q0 439 0 409V69Q0 39 30 39Z"/></svg>
      <div class="gspaper"><i class="gstex"></i><em></em></div>
      <svg class="gsfront" viewBox="0 0 896 240" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q0 0 30 0H222C300 0 290 60 366 60H866Q896 60 896 90V210Q896 240 866 240H30Q0 240 0 210Z"/></svg>
      <span class="gspl">漸層紙</span>
      <div class="gssw">${st.map(s => `<button type="button" data-copy="${s[0]}" class="${gsDark(s[0]) ? 'dk' : ''}" style="background:${s[0]}">${s[0]}</button>`).join('')}</div></div>
    <span class="gsft l">設計筆記</span><span class="gsft r">${gsPad(i)}／${mode === 'tex' ? '材質' : '漸層'}</span>
  </section>`;
}
function gsHTML(mode, name){
  return `<div class="gsx" data-mode="${mode}" role="group" aria-label="${name}示範">
    <div class="gsbar"><button type="button" data-g="prev" aria-label="上一張">‹</button><span class="gsn">01／10</span><button type="button" data-g="next" aria-label="下一張">›</button>
      <span class="gschips"><button type="button" data-tex="">原配</button>${Object.keys(GS_TEX).map(k => `<button type="button" data-tex="${k}">${GS_TEX[k]}</button>`).join('')}</span>
      <button type="button" data-g="css" class="pri">複製 CSS</button><button type="button" data-g="reset">還原</button></div>
    <div class="gsv" tabindex="0"><div class="gstrk">${GS.map((g, i) => gsSlide(g, i, mode)).join('')}</div><span class="gsmsg" role="status"></span></div>
  </div>`;
}
/* 把第 i 張的漸層條、把手、百分比、漸層紙照目前狀態畫出來 */
function gsPaint(x, i){
  const g = GS[i], pos = x._pos[i], s = x.querySelector(`.gss[data-i="${i}"]`), tex = x._tex || g.tex;
  s.querySelector('.gsgr').style.background = `linear-gradient(90deg, ${gsStops(g, pos)})`;
  pos.forEach((p, k) => { s.querySelector(`.gshd[data-k="${k}"]`).style.left = p + '%'; s.querySelector(`.gsln[data-k="${k}"]`).style.left = p + '%'; const pc = s.querySelector(`.gspc[data-k="${k}"]`); pc.style.left = p + '%'; pc.textContent = Math.round(p) + '%'; pc.className = 'gspc' + (p < 4 ? ' a' : p > 96 ? ' z' : ''); });
  const pp = s.querySelector('.gspaper'), tx = pp.querySelector('.gstex');
  pp.style.background = gsPaper(g, pos, tex); pp.dataset.tex = tex; tx.style.backgroundImage = tex === 'grain' ? GS_NOISE : tex === 'dither' ? GS_DITHER : tex === 'tile' ? GS_TILE + ', linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,0) 55%)' : '';
  pp.querySelector('em').textContent = x.dataset.mode === 'tex' || x._tex ? GS_TEX[tex] : tex === 'glow' ? '暈染' : '90°';
}
function gsGo(x, i, quick){
  x._i = (i + GS.length) % GS.length; const t = x.querySelector('.gstrk');
  t.style.transition = quick ? 'none' : ''; t.style.transform = `translateX(${-x._i * 10}%)`;
  x.querySelector('.gsn').textContent = gsPad(x._i) + '／' + GS.length;
  x.querySelectorAll('.gss').forEach((el, n) => { el.inert = n !== x._i; });   /* 畫面外的卡片不能被聚焦，免得瀏覽器把軌道捲走 */
}
function gsTexSet(x, k){ x._tex = k || null; x.querySelectorAll('[data-tex]').forEach(b => b.classList.toggle('on', b.dataset.tex === (k || ''))); GS.forEach((_, i) => gsPaint(x, i)); }
function gsSay(x, t){ const m = x.querySelector('.gsmsg'); m.textContent = t; m.classList.add('on'); clearTimeout(x._mt); x._mt = setTimeout(() => m.classList.remove('on'), 1600); }
function gsCopy(x, text, label){ const ok = () => gsSay(x, '已複製 ' + label); try { navigator.clipboard.writeText(text).then(ok, () => gsSay(x, label)); } catch (_) { gsSay(x, label); } }
let gsIO = null;
function initGss(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gsIO && 'IntersectionObserver' in window) gsIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .3});
  document.querySelectorAll('.gsx:not([data-on])').forEach((x, n) => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'), texMode = x.dataset.mode === 'tex'; x.classList.toggle('thumb', thumb);
    x._pos = GS.map(g => g.st.map(s => s[1])); x._tex = null; x._i = texMode ? 6 : 0;
    GS.forEach((_, i) => gsPaint(x, i)); gsGo(x, x._i, true); gsTexSet(x, null); if (gsIO) gsIO.observe(x);
    const touch = () => { x._user = performance.now(); };
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      touch(); if (x._drag) { x._drag = false; return; }
      const g = ev.target.closest('[data-g]'), t = ev.target.closest('[data-tex]'), c = ev.target.closest('[data-copy]');
      if (t) return gsTexSet(x, t.dataset.tex);
      if (c) return gsCopy(x, c.dataset.copy, c.dataset.copy);
      if (!g) return;
      if (g.dataset.g === 'prev') return gsGo(x, x._i - 1);
      if (g.dataset.g === 'next') return gsGo(x, x._i + 1);
      if (g.dataset.g === 'reset') { x._pos = GS.map(q => q.st.map(s => s[1])); gsTexSet(x, null); return gsSay(x, '色標與材質已還原'); }
      if (g.dataset.g === 'css') return gsCopy(x, gsCss(GS[x._i], x._pos[x._i], x._tex || GS[x._i].tex), GS[x._i].zh + ' 的 CSS');
    });
    const v = x.querySelector('.gsv'), trk = x.querySelector('.gstrk');
    v.addEventListener('scroll', () => { if (v.scrollLeft) v.scrollLeft = 0; });
    v.addEventListener('pointerdown', ev => {
      if (thumb || ev.button > 0) return; touch();
      const hd = ev.target.closest('.gshd.mv'), x0 = ev.clientX, y0 = ev.clientY, w = v.clientWidth; let mode = hd ? 'hd' : null, dx = 0;
      const i = x._i, k = hd && +hd.dataset.k, bar = hd && hd.parentNode.getBoundingClientRect();
      if (hd) { ev.preventDefault(); try { v.setPointerCapture(ev.pointerId); } catch (_) {} }
      const move = e => {
        dx = e.clientX - x0;
        if (mode === 'hd') { const p = x._pos[i], lo = p[k - 1] + 8, hi = p[k + 1] - 8; p[k] = Math.round(Math.max(lo, Math.min(hi, (e.clientX - bar.left) / bar.width * 100))); x._drag = true; return gsPaint(x, i); }
        if (!mode) { if (Math.abs(dx) < 8) return; if (Math.abs(e.clientY - y0) > Math.abs(dx)) return end(e, true); mode = 'sw'; x._drag = true; try { v.setPointerCapture(e.pointerId); } catch (_) {} }
        trk.style.transition = 'none'; trk.style.transform = `translateX(calc(${-i * 10}% + ${dx}px))`;
      };
      const end = (e, quiet) => {
        v.removeEventListener('pointermove', move); v.removeEventListener('pointerup', end); v.removeEventListener('pointercancel', end);
        if (mode === 'sw' && !quiet) gsGo(x, Math.max(0, Math.min(GS.length - 1, i + (dx < -w * .16 ? 1 : dx > w * .16 ? -1 : 0))));
        if (mode === 'hd') gsSay(x, `${GS[i].st[k][0]} 移到 ${x._pos[i][k]}%`);
        setTimeout(() => { x._drag = false; }, 60);
      };
      v.addEventListener('pointermove', move); v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
    });
    x.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') { touch(); gsGo(x, x._i + 1); } else if (ev.key === 'ArrowLeft') { touch(); gsGo(x, x._i - 1); } });
    if (still) return;
    const texKeys = Object.keys(GS_TEX); let tk = 0;
    const tick = () => {
      if (!x.isConnected) { if (gsIO) gsIO.unobserve(x); return; }
      if (x._vis && !document.hidden && performance.now() - (x._user || -1e9) > 9000) { if (texMode) { tk = (tk + 1) % (texKeys.length + 1); gsTexSet(x, tk ? texKeys[tk - 1] : null); } else gsGo(x, x._i + 1); }
      setTimeout(tick, texMode ? 1900 : 2700);
    };
    setTimeout(tick, 1800 + n * 300);
  });
}
