/* DR-03 陰影只用一個光源，每個高度一組數字（原片：designmotionhq〈This screen has three suns〉） */
const LX_I = {
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 011-1h9"/>',
  arc: '<rect x="4" y="5" width="16" height="4" rx="1"/><path d="M6 9v9a1 1 0 001 1h10a1 1 0 001-1V9M10 13h4"/>', fol: '<path d="M4 7a1 1 0 011-1h4l2 2h8a1 1 0 011 1v8a1 1 0 01-1 1H5a1 1 0 01-1-1z"/>'
};
const lxI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${LX_I[k]}</svg>`;
const LX_ST = [
  {t: '<b>This screen</b><br><b>has three suns.</b>', zh: '這個畫面有三個太陽：卡片、選單、對話框的陰影各往不同方向掉，所以看起來不像同一個畫面。', tab: '三個太陽'},
  {t: '<b>Follow the</b><br><b>shadows.</b>', zh: '順著陰影找光源：卡片的光從右邊來、選單從左邊、對話框從下面。點藍色或紅色的太陽可以把它關掉。', tab: '找光源'},
  {t: '<b>One sun,</b><br><b>up top.</b>', zh: '只留上方一個光源，每個陰影都往正下方掉，畫面就是一體的。', tab: '一個太陽'},
  {t: '<b>The higher it floats,</b><br><span>the further the shadow drops, and the softer it gets.</span>', zh: '接著是高度：元件浮得越高，陰影掉得越遠、也越模糊。拉下面的滑桿試試。', tab: '高度'},
  {t: '<b>Both numbers</b><br><b>grow together.</b>', zh: '位移和模糊一起變大，模糊固定是位移的兩倍。拉滑桿看數字。', tab: '兩個數字'},
  {t: '<b>Card <em>4</em>, menu <em>12</em>,</b><br><b>dialog <em>24</em>.</b>', zh: '每個高度只給一組數字：卡片 0 4px 8px、選單 0 12px 24px、對話框 0 24px 48px。', tab: '4・12・24'},
  {t: '<b>One sun.</b><br><b>One number per height.</b>', zh: '結論：一個光源，每個高度一組數字。', tab: ''}
];
const LX_EL = {card: {z: 8, sun: 0, one: [0, 4, 8], three: [-22, 10, 24]}, menu: {z: 22, sun: 1, one: [0, 12, 24], three: [22, 6, 22]}, dlg: {z: 40, sun: 2, one: [0, 24, 48], three: [0, -22, 26]}};
const LX_SC = ['none', 'translateY(46px) rotateX(50deg) rotateZ(-22deg) scale(.8)', 'translateY(40px) rotateX(34deg) scale(.82)', 'translate(34px,-6px) rotateX(52deg) rotateZ(-30deg) scale(.86)', 'translate(-16px,-287px) scale(1.45)', 'none', 'none'];
function lxHTML(name){
  const c4 = '<i class="lxc"></i><i class="lxc"></i><i class="lxc"></i><i class="lxc"></i>';
  const el = (k, body) => `<div class="lxel lx-${k}" data-k="${k}"><i class="lxg">${c4}</i><i class="lxsh"></i><div class="lxbd">${c4}${body}</div><span class="lxtag"></span></div>`;
  return `<div class="lxx"><div class="lxst0"><div class="lxpg" data-step="0">
<i class="lxglow g0"></i><i class="lxglow g1"></i><i class="lxglow g2"></i><i class="lxglow g3"></i>
<div class="lxcap"></div>
<div class="lxpv"><div class="lxsc">
<p class="lxlb">Projects</p>
${el('card', `<i class="lxth"></i><h5>Harbor redesign</h5><small>12 of 18 tasks done</small><i class="lxpb"><u></u></i><p class="lxmeta"><b>MO</b><b>TK</b><b>+3</b><span>Due Friday</span><em>···</em></p>`)}
<p class="lxact">Mina moved 3 tasks<small>2 hours ago</small></p>
${el('menu', `<p>${lxI('pen')}Rename</p><p>${lxI('copy')}Duplicate</p><p class="on">${lxI('arc')}Archive</p>`)}
${el('dlg', `<h5>Archive this project?</h5><small>You can restore it for 30 days.</small><p class="lxbtns"><span>Cancel</span><span class="pri">${lxI('arc')}Archive</span></p>`)}
<div class="lxlist"><p>${lxI('fol')}<span>Field notes<small>Edited Monday</small></span></p><p>${lxI('fol')}<span>Winter catalog<small>Edited last week</small></span></p><p>${lxI('fol')}<span>Ferry timetable<small>Edited in November</small></span></p></div>
</div></div>
<svg class="lxrays"></svg>
<button class="lxsun s0" data-sun="0" aria-label="右上光源"></button><button class="lxsun s1" data-sun="1" aria-label="左上光源"></button><button class="lxsun s2" data-sun="2" aria-label="下方光源"></button>
<div class="lxpan"><label><span>drop</span><input type="range" min="2" max="32" value="24" aria-label="陰影位移"></label><p class="lxnum"><i class="b1"></i><span>drop</span><b class="d"></b></p><p class="lxnum"><i class="b2"></i><span>blur</span><b class="b"></b><em>2 × drop</em></p><code></code></div>
</div></div>
<div class="lxmodes">${LX_ST.slice(0, 6).map((s, i) => `<button data-st="${i}">${'①②③④⑤⑥'[i]} ${s.tab}</button>`).join('')}</div>
<p class="lxzh"></p>
<div class="lxbar"><b>陰影規則 · 一個光源</b><button data-lx="auto" class="on">自動示範</button></div>
<p class="lxhint">原片七句話照順序做成六個分頁：三個太陽 → 找光源 → 一個太陽 → 高度 → 兩個數字一起變 → 4・12・24。④⑤可以拉滑桿，②可以點太陽關掉。</p></div>`;
}
function initLxs(){
  document.querySelectorAll('.lxx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], st0 = q('.lxst0'), pg = q('.lxpg'), sc = q('.lxsc'), svg = q('.lxrays'), rng = q('.lxpan input');
    const S = {step: 0, drop: 24, off: [0, 0, 0], auto: true, autoWas: 0, idle: 0, tok: 0, s: 1, until: 0}, now = () => Date.now() / 1000;
    function fit(){ const w = st0.clientWidth; if (!w) return; S.s = w / 400; pg.style.setProperty('--s', S.s); st0.style.height = 700 * S.s + 'px'; kick(); }
    new ResizeObserver(fit).observe(st0); fit();
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; if (x._vis) kick(); })).observe(x);
    const COL = ['#ffb561', '#6fa8ff', '#ff6a5c'];
    function pt(el){ const r = el.getBoundingClientRect(), p = pg.getBoundingClientRect(); return [(r.left - p.left) / S.s, (r.top - p.top) / S.s]; }
    function rays(){
      let h = ''; const st = S.step;
      if (st === 1) qa('.lxel').forEach(e => { const d = LX_EL[e.dataset.k]; if (S.off[d.sun]) return; const sun = q('.lxsun.s' + d.sun), sr = pt(sun), sx = sr[0] + 9, sy = sr[1] + 9, c = [...e.querySelectorAll('.lxbd>.lxc')].map(pt);
        h += `<polygon points="${[c[0], c[1], c[3], c[2]].map(p => p.join(',')).join(' ')}" fill="none" stroke="${COL[d.sun]}" stroke-width="1.4"/>` + c.map(p => `<line x1="${sx}" y1="${sy}" x2="${p[0]}" y2="${p[1]}" stroke="${COL[d.sun]}" stroke-opacity=".55" stroke-width=".8"/>`).join(''); });
      if (st === 2 || st === 3) qa('.lxel').forEach(e => { const c = [...e.querySelectorAll('.lxbd>.lxc')].map(pt), g = [...e.querySelectorAll('.lxg>.lxc')].map(pt);
        if (st === 2) h += `<polyline points="${[c[2], c[3], c[1]].map(p => p.join(',')).join(' ')}" fill="none" stroke="#35d0ba" stroke-width="1.3"/>`;
        else h += c.map((p, i) => `<line x1="${p[0]}" y1="${p[1]}" x2="${g[i][0]}" y2="${g[i][1]}" stroke="#35d0ba" stroke-width="1" stroke-dasharray="2 3"/><circle cx="${g[i][0]}" cy="${g[i][1]}" r="1.6" fill="#35d0ba"/>`).join(''); });
      svg.innerHTML = h;
    }
    function loop(){ rays(); if (performance.now() < S.until && x._vis !== false) requestAnimationFrame(loop); else S.run = 0; }
    function kick(){ S.until = performance.now() + 1500; if (!S.run) { S.run = 1; requestAnimationFrame(loop); } }
    function paint(){
      const st = S.step, three = st < 2, d = S.drop; pg.dataset.step = st; sc.style.transform = LX_SC[st];
      pg.classList.toggle('lift', st >= 1 && st <= 3);
      qa('.lxel').forEach(e => { const k = e.dataset.k, o = LX_EL[k]; let v = three ? o.three : o.one, z = o.z;
        if (three && S.off[o.sun]) v = o.one;
        if (k === 'dlg' && (st === 3 || st === 4)) { v = [0, d, d * 2]; z = d * 1.8; } else if (st === 3) z = o.one[1] * 1.8;
        e.style.setProperty('--dx', v[0] + 'px'); e.style.setProperty('--dy', v[1] + 'px'); e.style.setProperty('--b', v[2] + 'px'); e.style.setProperty('--z', z + 'px');
        e.querySelector('.lxtag').textContent = `0 ${o.one[1]}px ${o.one[2]}px`; });
      [0, 1, 2].forEach(i => q('.lxsun.s' + i).classList.toggle('off', !!S.off[i] || (st >= 2 && i > 0)));
      q('.lxcap').innerHTML = LX_ST[st].t; q('.lxzh').textContent = LX_ST[st].zh;
      qa('.lxmodes button').forEach((b, i) => b.classList.toggle('on', i === Math.min(st, 5)));
      rng.value = d; q('.lxnum .d').textContent = d; q('.lxnum .b').textContent = d * 2; q('.lxnum .b1').style.height = 6 + d * .5 + 'px'; q('.lxnum .b2').style.height = 6 + d + 'px';
      q('.lxpan code').textContent = `box-shadow: 0 ${d}px ${d * 2}px`; kick();
    }
    function setStep(i){ S.step = i; if (i !== 1) S.off = [0, 0, 0]; if (i === 3 || i === 4) S.drop = i === 3 ? 12 : 16; paint(); }
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; } }
    x.addEventListener('click', e => {
      manual();
      const m = e.target.closest('[data-st]'); if (m) { setStep(+m.dataset.st); return; }
      const sn = e.target.closest('[data-sun]'); if (sn && S.step === 1) { const i = +sn.dataset.sun; if (i === 0) return; S.off[i] = 1; if (S.off[1] && S.off[2]) setStep(2); else paint(); return; }
      const a = e.target.closest('[data-lx]'); if (a) { S.auto = !S.auto; a.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else S.tok++; }
    });
    rng.addEventListener('input', () => { manual(); S.drop = +rng.value; paint(); });
    pg.addEventListener('touchstart', manual, {passive: true});
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    async function ramp(to, tk){ const from = S.drop, n = Math.abs(to - from); for (let i = 1; i <= n; i++) { S.drop = from + Math.sign(to - from) * i; paint(); if (!(await sleep(60, tk))) return false; } return true; }
    async function demo(){
      const tk = ++S.tok;
      while (tk === S.tok) {
        if (x._vis === false || document.hidden) { if (!(await sleep(600, tk))) return; continue; }
        setStep(0); if (!(await sleep(2600, tk))) return;
        setStep(1); if (!(await sleep(3400, tk))) return;
        S.off[1] = 1; paint(); if (!(await sleep(900, tk))) return; S.off[2] = 1; paint(); if (!(await sleep(900, tk))) return;
        setStep(2); if (!(await sleep(3000, tk))) return;
        setStep(3); S.drop = 4; paint(); if (!(await sleep(1200, tk))) return; if (!(await ramp(28, tk))) return; if (!(await sleep(1400, tk))) return;
        setStep(4); if (!(await sleep(1300, tk))) return; if (!(await ramp(24, tk))) return; if (!(await sleep(700, tk))) return; if (!(await ramp(17, tk))) return; if (!(await ramp(24, tk))) return; if (!(await sleep(1800, tk))) return;
        setStep(5); if (!(await sleep(3200, tk))) return;
        S.step = 6; paint(); if (!(await sleep(3000, tk))) return;
      }
    }
    paint();
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    if (thumb) { let k = 0; const seq = [0, 1, 2, 3, 5]; setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % seq.length; setStep(seq[k]); }, 2600); }
    else setTimeout(() => { if (S.auto) demo(); }, 700);
  });
}
