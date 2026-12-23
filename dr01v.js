/* DR-01 逐條講解：照 shiv.remastered〈5 Rules for Better UI〉原片重做的 36 秒講解播放器。
   9:16 舞台（設計尺寸 420×752，以 --s 縮放），格線底；開場 A／B 對照 → 五條規則各自的特寫動畫 → 結尾清單。
   時間軸驅動：RV_SC 每段有起始秒數、底色、build()、steps（相對秒數＋動作）；RV_CAP 是字幕。
   拖時間軸或點章節時，重建該段並瞬間套用到該時間點的所有步驟（.rvinst 關掉過渡），再接著播。
   品牌 Northwind 換成 Larkspur，交易對象 Stripe／AWS 換成一般名稱，其他照原片。
   對外：rvHTML()、rvInit(host)。外觀在 style.css 的 .rvx。 */
const RV_W = 420, RV_H = 752;
const RV_ACC = ['#A855F7', '#22C55E', '#EC4899', '#F97316', '#3B82F6', '#EAB308', '#14B8A6'];
const RV_BARS = [34, 44, 38, 52, 46, 58, 42, 50, 56, 80, 62, 48];
function rvDash(mode, extra){
  const sp = 'M0 20 L12 17 L22 19 L34 13 L46 15 L58 10 L70 12 L82 7 L94 9 L106 4 L118 6';
  return `<div class="rvd ${mode === 'A' ? 'dA' : 'dB'}${extra ? ' ' + extra : ''}">
<div class="rvdh" data-l="base"><i class="lg"></i><b>Larkspur</b><span class="tb"><em>Overview</em><span>Reports</span><span>Customers</span></span><span class="lv"><i></i>Live</span><i class="av">JK</i></div>
<div class="rvdr"><div class="dc c1" data-l="p"><small>Revenue</small><em class="chip">+12.4%</em><b class="v1">$128,420</b><svg viewBox="0 0 118 24"><path d="${sp}"/></svg></div>
<div class="dc c2" data-l="p"><small>Balance</small><b class="v2">$42,190</b><small class="av2">Available · USD</small><span class="bt"><em data-l="e">Withdraw</em><span data-l="e">Top up</span></span></div></div>
<div class="dc an" data-l="p"><div class="anh"><div><b>Analytics</b><small>Revenue · last 12 weeks</small></div><span class="sg" data-l="e"><span>7D</span><em>30D</em><span>90D</span></span></div>
<div class="bars">${RV_BARS.map((h, i) => `<i style="height:${h}%;--c:${RV_ACC[i % 7]}"${i === 9 ? ' class="hi"' : ''}></i>`).join('')}<span class="tip" data-l="o"><b>$14.2k</b>Week 10</span></div></div>
<div class="rvds">${[['Active users', '8,214', '#EAB308', '◉'], ['Conversion', '3.8%', '#14B8A6', '↗'], ['Churn', '1.2%', '#EF4444', '↘']].map(([a, b, c, ic]) => `<div class="dc st" data-l="p"><i class="ic" style="--c:${c}">${ic}</i><div><small>${a}</small><b>${b}</b></div></div>`).join('')}</div>
<div class="dc rt" data-l="p"><b>Recent transactions</b><div class="tr" data-l="e"><span>Client payout</span><span>+$4,200</span><em class="ok">Paid</em></div><div class="tr" data-l="e"><span>Cloud invoice</span><span>−$1,180</span><em class="pd">Pending</em></div></div></div>`;
}
const RV_CH = [['開場', 0], ['01 圓角', 6.4], ['02 間距', 12], ['03 陰影', 16.6], ['04 層級', 22.8], ['05 配色', 27.2], ['結尾', 31.8]];
const RV_CAP = [
  [0, 'the <b>60:30:10</b> rule.'], [1, 'These two interfaces have exactly'], [2.4, 'the <b>same components.</b>'], [3.4, 'So why does one look'], [4.2, 'so much <b>better</b> than the other?'],
  [5, 'Here are <b>five</b> simple design'], [5.7, 'rules that make the difference.'],
  [6.5, 'First,'], [7.1, '<b>concentric border radius.</b>'], [7.8, 'When you place one rounded'], [8.4, 'element inside another,'], [9, 'subtract the <b>padding</b> from the'], [9.7, 'outer <b>radius</b> to get the'], [10.3, '<b>inner radius.</b>'],
  [12, 'the <b>4-point</b> spacing system.'], [12.9, 'Instead of choosing random spacing'], [13.6, 'values,'], [14, 'use <b>multiples</b> of four.'], [15, 'This creates a consistent visual'], [15.8, '<b>rhythm</b> throughout your interface.'],
  [16.6, 'Third,'], [17.2, 'the <b>three-layer depth</b> rule.'], [18.2, 'Combine a soft <b>ambient</b> shadow,'], [19, 'a tighter <b>contact</b> shadow,'], [19.8, 'and a subtle <b>edge highlight</b>'], [20.8, 'to give flat elements a'], [21.8, 'sense of <b>depth.</b>'],
  [22.8, 'Fourth,'], [23.3, 'surface <b>elevation.</b>'], [24, 'In dark interfaces,'], [24.6, 'progressively <b>lighter</b> surfaces can make'], [25.4, 'elements appear <b>closer</b> to the'], [26, 'viewer, creating <b>hierarchy</b> without excessive'], [26.7, 'shadows.'],
  [27.2, 'And finally,'], [27.8, 'the <b>60:30:10</b> rule.'], [28.6, 'Use <b>60%</b> dominant color,'], [29.3, '<b>30%</b> secondary color,'], [29.9, 'and <b>10%</b> accent color to'], [30.6, 'create a <b>balanced</b> visual composition.'],
  [31.8, '<b>Five</b> simple rules,'], [32.8, 'one <b>dramatically better</b> interface.'], [34, '']
];
const RV_DUR = 36;

function rvHTML(){
  return `<div class="rvx"><div class="rvst0"><div class="rvpg"><div class="rvbg"></div><div class="rvsc"></div><p class="rvcap"></p></div></div>
<div class="rvctl"><button type="button" class="rvpp" aria-label="播放或暫停">❚❚</button><span class="rvtm">0:00</span><div class="rvsb"><i class="rvfill"></i>${RV_CH.map(c => `<i class="rvmk" style="left:${c[1] / RV_DUR * 100}%"></i>`).join('')}<input type="range" min="0" max="${RV_DUR * 10}" value="0" aria-label="時間軸"></div></div>
<div class="rvchs">${RV_CH.map((c, i) => `<button type="button" data-i="${i}">${c[0]}</button>`).join('')}</div></div>`;
}

function rvInit(host){
  const x = host.querySelector('.rvx'); if (!x || x.dataset.on) return; x.dataset.on = '1';
  const q = s => x.querySelector(s), st = q('.rvst0'), pg = q('.rvpg'), sc = q('.rvsc'), bg = q('.rvbg'), cap = q('.rvcap'), rng = q('input'), fill = q('.rvfill'), pp = q('.rvpp'), tm = q('.rvtm');
  const R = {t: 0, play: true, si: -1, step: 0, ci: -1, last: 0, vis: true};
  function fit(){ const w = st.clientWidth || 340, s = w / RV_W; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (RV_H * s).toFixed(1) + 'px'; }
  fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { R.vis = e.isIntersecting; })).observe(x);
  const el = (cls, html, css) => { const d = document.createElement('div'); d.className = cls; if (html != null) d.innerHTML = html; if (css) d.style.cssText = css; sc.appendChild(d); return d; };
  const $ = s => sc.querySelector(s), $$ = s => [...sc.querySelectorAll(s)];
  const on = (s, c = 'on') => $$(s).forEach(e => e.classList.add(c)), off = (s, c = 'on') => $$(s).forEach(e => e.classList.remove(c));
  const title = (h, cls) => el('rvt' + (cls ? ' ' + cls : ''), h);
  /* 間距標示：量 dash 內各區塊，畫紅色 16 帶 */
  function guides(d, box){
    const s = d.getBoundingClientRect(), k = s.width / 300, rel = e => { const r = e.getBoundingClientRect(); return {x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k}; };
    const secs = [d.querySelector('.rvdh'), d.querySelector('.rvdr'), d.querySelector('.an'), d.querySelector('.rvds'), d.querySelector('.rt')].map(rel);
    let h = '<i class="gb" style="left:0;top:0;width:300px;height:8px"><em>16</em></i>';
    for (let i = 0; i < secs.length - 1; i++) { const y0 = secs[i].y + secs[i].h, y1 = secs[i + 1].y; h += `<i class="gb" style="left:0;top:${y0}px;width:300px;height:${Math.max(4, y1 - y0)}px"><em>16</em></i>`; }
    const c1 = rel(d.querySelector('.c1')), c2 = rel(d.querySelector('.c2')); h += `<i class="gb v" style="left:${c1.x + c1.w}px;top:${c1.y}px;width:${c2.x - c1.x - c1.w}px;height:${c1.h}px"><em>16</em></i>`;
    const ss = [...d.querySelectorAll('.st')].map(rel); for (let i = 0; i < 2; i++) h += `<i class="gb v" style="left:${ss[i].x + ss[i].w}px;top:${ss[i].y}px;width:${ss[i + 1].x - ss[i].x - ss[i].w}px;height:${ss[i].h}px"><em>16</em></i>`;
    box.innerHTML = h;
  }
  /* 表面層級：把 dash 拆成四層矩形 */
  function layers(d, box){
    const s = d.getBoundingClientRect(), k = s.width / 300, rel = e => { const r = e.getBoundingClientRect(); return `left:${(r.left - s.left) / k}px;top:${(r.top - s.top) / k}px;width:${r.width / k}px;height:${r.height / k}px`; };
    const L = [['base', [d]], ['p', [...d.querySelectorAll('[data-l="p"]')]], ['e', [...d.querySelectorAll('[data-l="e"], .bars i')]], ['o', [...d.querySelectorAll('[data-l="o"], .rvdh .av, .rvdh .tb em')]]];
    box.innerHTML = L.map(([n, es], i) => `<div class="ly ly${i}">${es.map(e => `<i style="${rel(e)}"></i>`).join('')}</div>`).join('');
  }
  const SC = [
    {t: 0, bg: '#ff8a1f', b(){ el('rvno dk on', '05'); title('60 : 30 : 10<br>color rule', 'big blk'); el('rvdw w5', rvDash('A')); el('rvsw', RV_ACC.map(c => `<span><i style="background:${c}"></i>${c}</span>`).join('')); el('rvtag t7', '7 ACCENTS COMPETE'); }, s: [[0, () => { on('.rvt'); on('.rvdw'); on('.rvsw'); on('.rvsw span', 'in'); on('.rvtag'); }]]},
    {t: 1, bg: '#f4f4f2', grid: 'l', b(){ title('Same components.<br><span class="gy">Different result.</span>', 'big blk hi nw'); el('rvab', `<div><p>A · WITHOUT THE RULES</p><div class="rvdw ab">${rvDash('A')}</div></div><div><p>B · WITH THE RULES</p><div class="rvdw ab">${rvDash('B')}</div></div><i class="eq">=</i>`); },
      s: [[0, () => { on('.rvt'); on('.rvab'); }], [1.35, () => on('.rvab .eq')]]},
    {t: 3.4, bg: '#f4f4f2', grid: 'l', b(){ title('So why does one look<br><b>so much better?</b>', 'mid blk'); el('rvdw w1', rvDash('A')); el('rvchips', ['01 Radius', '02 Spacing', '03 Depth', '04 Elevation', '05 Color'].map(c => `<span>${c}</span>`).join('')); },
      s: [[0, () => { on('.rvt'); on('.rvdw'); }], [.9, () => { const d = $('.rvd'); d.classList.remove('dA'); d.classList.add('dB'); }], [1.1, () => on('.rvchips')]]},
    {t: 5, bg: '#f4f4f2', grid: 'l', b(){ title('<b class="n5">5</b><span>simple design<br>rules</span>', 'five blk'); el('rvdw w2 on', rvDash('B')); el('rvnums', [['01', 92, 8], ['05', 66, 31], ['03', 0, 37], ['04', 82, 52], ['02', 35, 85]].map(([n, l, t]) => `<i style="left:${l}%;top:${t}%">${n}</i>`).join('')); },
      s: [[0, () => on('.rvt')], [.15, () => on('.rvnums i:nth-child(1)')], [.35, () => on('.rvnums i:nth-child(2)')], [.55, () => on('.rvnums i:nth-child(3)')], [.75, () => on('.rvnums i:nth-child(4)')], [.95, () => on('.rvnums i:nth-child(5)')], [1.25, () => on('.rvnums', 'out')]]},
    /* 01 同心圓角 */
    {t: 6.4, bg: '#2b4dff', grid: 'd', b(){ el('rvno', '01'); title('Concentric<br>border radius', 'big wht blur');
      el('rvcard', '<div class="in"><small>Balance</small><b>$42,190</b></div>');
      el('rvlab l1', 'OUTER · R 24'); el('rvlab l2', 'INNER · R 24 <em>✕</em>'); el('rvcr c1'); el('rvcr c2');
      el('rvzoom', `<svg viewBox="0 0 420 752"><circle class="co" cx="95" cy="264" r="83"/><line class="rl" x1="36.3" y1="205.3" x2="95" y2="264"/><line class="hl" x1="95" y1="264" x2="178" y2="264"/><circle class="dot" cx="95" cy="264" r="3"/>
<circle class="ci" cx="150" cy="317" r="83"/><circle class="dot p" cx="150" cy="317" r="3"/></svg><span class="zl r1">R 24</span><span class="zl r2">R <b>24</b></span><span class="zt gap">GAP AT CORNER · 22.6 PX</span><span class="zt all">16 PX ALL AROUND ✓</span><span class="pad"><i></i><em>PADDING · 16 PX</em></span>`);
      el('rvfx', 'inner = max(0, outer − padding)'); el('rveq', '<span>24</span><span>−</span><span>16</span><span>=</span><span class="r">8</span>'); title('Same radius,<br><b>uneven corner.</b>', 'mid wht t2'); },
      s: [[0, () => on('.rvno')], [.35, () => { on('.rvt'); off('.rvt.t2'); on('.rvcard'); }], [1, () => { on('.rvlab.l1'); on('.rvcr.c1'); }], [1.35, () => { on('.rvlab.l2'); on('.rvcr.c2'); }],
        [1.6, () => { on('.rvt', 'gone'); off('.rvt.t2', 'gone'); off('.rvlab'); off('.rvcr'); off('.rvno'); on('.rvcard', 'zm'); }], [2.15, () => on('.rvt.t2')],
        [2.45, () => on('.rvzoom')], [2.8, () => on('.rvzoom .gap')], [3.05, () => on('.rvzoom .pad')], [3.1, () => { on('.rvt.t2', 'gone'); on('.rvfx'); }],
        [3.8, () => { on('.rveq'); on('.rveq span:nth-child(-n+3)', 'v'); }], [4.3, () => { on('.rveq span:nth-child(4)', 'v'); }],
        [4.5, () => { on('.rvcard', 'fix'); on('.rvzoom', 'fix'); off('.rvzoom .gap'); $('.rvzoom .r2 b').textContent = '8'; on('.rveq .r', 'v'); }], [5.05, () => { on('.rvzoom .all'); off('.rvzoom .pad'); }]]},
    /* 02 4 點間距 */
    {t: 12, bg: '#7ff52b', grid: 'g', b(){ el('rvno dk', '02'); title('4-point<br>spacing', 'big blk');
      el('rvstk', [['◉', 'Active users', '8,214'], ['↗', 'Conversion', '3.8%'], ['↘', 'Churn', '1.2%']].map(([i, a, b]) => `<div><i>${i}</i><small>${a}</small><b>${b}</b></div>`).join(''));
      el('rvms', [19, 13, 27].map((v, i) => `<span class="m${i}"><i></i><em data-a="${v}" data-b="${[24, 16, 16][i]}">${v}</em></span>`).join(''));
      el('rvmono ar', 'ARBITRARY: 19 · 13 · 27 PX'); el('rvmono os', 'ON THE SCALE: 24 · 16 · 16 PX');
      el('rvscale', [4, 8, 12, 16, 24, 32, 48, 64].map(v => `<span class="${v === 16 || v === 24 ? 'hl' : ''}"><i style="width:${Math.sqrt(v) * 3.2}px;height:${Math.sqrt(v) * 3.2}px"></i>${v}</span>`).join(''));
      title('Multiples of four.', 'mid blk t2'); title('A consistent<br><b>visual rhythm.</b>', 'mid blk t3'); el('rvdw w3', rvDash('B') + '<div class="rvgd"></div>'); },
      s: [[0, () => on('.rvno')], [.3, () => { on('.rvt'); off('.rvt.t2'); off('.rvt.t3'); on('.rvstk'); }], [.9, () => on('.rvstk', 'arb')], [1.05, () => on('.rvms')], [1.55, () => { on('.rvmono.ar'); on('.rvt:not(.t2):not(.t3)', 'gone'); off('.rvno'); }],
        [2, () => { on('.rvt.t2'); on('.rvscale'); }], [2.6, () => { off('.rvstk', 'arb'); on('.rvms', 'ok'); $$('.rvms em').forEach(e => { e.textContent = e.dataset.b; }); off('.rvmono.ar'); on('.rvmono.os'); }],
        [3, () => { on('.rvt.t2', 'gone'); off('.rvscale'); off('.rvstk'); off('.rvms'); off('.rvmono.os'); on('.rvt.t3'); on('.rvdw.w3'); }], [3.35, () => { guides($('.w3 .rvd'), $('.rvgd')); on('.rvgd'); }]]},
    /* 03 三層陰影 */
    {t: 16.6, bg: '#8b2cff', grid: 'd', b(){ el('rvno', '03'); title('Three-layer<br>depth', 'big wht'); title('Three layers,<br><b>one surface.</b>', 'mid wht t2'); title('Flat → <b>dimensional.</b>', 'mid wht t3');
      const card = '<small>Revenue</small><em>+12.4%</em><b>$128,420</b><svg viewBox="0 0 118 24"><path d="M0 20 L12 17 L22 19 L34 13 L46 15 L58 10 L70 12 L82 7 L94 9 L106 4 L118 6"/></svg>';
      el('rviso', `<div class="pl"><div class="edge"></div><div class="rvrc">${card}</div><div class="cs"></div><div class="as"></div></div>`); el('rvmono fl', 'BOX-SHADOW: NONE · FLAT');
      el('rvdl d1', '<b>01 · AMBIENT</b>0 24px 48px −12px<br>#00000073'); el('rvdl d2', '<b>02 · CONTACT</b>0 2px 4px<br>#00000099'); el('rvdl d3', '<b>03 · EDGE</b>inset 0 1px 0<br>#FFFFFF14');
      el('rvba', `<p>BEFORE · NO DEPTH</p><div class="rvrc f">${card}</div><p>AFTER · 3 LAYERS</p><div class="rvrc d">${card}</div>`); },
      s: [[0, () => on('.rvno')], [.3, () => { on('.rvt:not(.t2):not(.t3)'); on('.rviso'); }], [.9, () => on('.rvmono.fl')], [1.5, () => { on('.rvt:not(.t2):not(.t3)', 'gone'); off('.rvno'); off('.rvmono.fl'); on('.rvt.t2'); on('.rviso', 'tilt'); }],
        [1.7, () => on('.rvdl.d1')], [1.75, () => on('.rviso', 'l1')], [2.45, () => { on('.rvdl.d2'); on('.rviso', 'l2'); }], [3.25, () => { on('.rvdl.d3'); on('.rviso', 'l3'); }],
        [4.05, () => { on('.rvt.t2', 'gone'); off('.rvdl'); off('.rviso'); on('.rvt.t3'); on('.rvba'); }], [4.6, () => on('.rvba', 'go')]]},
    /* 04 表面層級 */
    {t: 22.8, bg: '#f4f4f2', grid: 'l', b(){ el('rvno dk', '04'); title('Surface<br>elevation', 'big blk'); title('Pull the layers<br><b>apart.</b>', 'mid blk t2'); title('Lighter =<br><b>closer.</b>', 'mid blk t3'); title('Hierarchy without<br><b>extra shadows.</b>', 'mid blk t4');
      el('rvdw w4', rvDash('B', 'flat')); el('rvtag t4', 'EVERY SURFACE · #18181B'); el('rvex', '<div class="ex3"></div>');
      el('rvlg', [['OVERLAY', '#18181B', '#3F3F46'], ['ELEVATED', '#18181B', '#27272A'], ['PRIMARY', '#18181B', '#18181B'], ['BASE', '#18181B', '#09090B']].map(([n, a, b]) => `<p><b>${n}</b><span><i data-a="${a}" data-b="${b}" style="background:${a}"></i><em>${a}</em></span></p>`).join('') + '<i class="arw"><em>ELEVATION</em></i>');
      el('rvhs', `<div><span class="rvtag">ONE SURFACE COLOR</span><div class="rvdw">${rvDash('B', 'flat')}</div></div><div><span class="rvtag">4 ELEVATION STEPS</span><div class="rvdw">${rvDash('B')}</div></div>`); },
      s: [[0, () => on('.rvno')], [.3, () => { on('.rvt:not(.t2):not(.t3):not(.t4)'); on('.rvdw.w4'); }], [.6, () => on('.rvtag.t4')],
        [.6, () => { on('.rvt:not(.t2):not(.t3):not(.t4)', 'gone'); off('.rvno'); off('.rvtag.t4'); on('.rvt.t2'); layers($('.w4 .rvd'), $('.ex3')); on('.rvex'); off('.rvdw.w4'); }], [.7, () => on('.rvex', 'iso')], [1.1, () => { on('.rvex', 'spread'); on('.rvlg'); on('.rvt.t2', 'gone'); on('.rvt.t3'); }],
        [2, () => { on('.rvex', 'lit'); on('.rvlg', 'lit'); $$('.rvlg i[data-b]').forEach(i => { i.style.background = i.dataset.b; i.nextElementSibling.textContent = i.dataset.b; }); }],
        [3.2, () => { on('.rvt.t3', 'gone'); off('.rvex'); off('.rvlg'); on('.rvt.t4'); on('.rvhs'); }]]},
    /* 05 60:30:10 */
    {t: 27.2, bg: '#ff8a1f', grid: 'o', b(){ el('rvno dk', '05'); title('60 : 30 : 10<br>color rule', 'big blk'); title('7 colors →<br><b>3 roles.</b>', 'mid blk t2'); title('Accent only<br><b>where it matters.</b>', 'mid blk t3');
      el('rvdw w5', rvDash('A')); el('rvsw', RV_ACC.map(c => `<span><i style="background:${c}"></i>${c}</span>`).join('')); el('rvtag t7', '7 ACCENTS COMPETE');
      el('rvbar', '<div class="bx"><i class="s60"><b>60</b></i><i class="s30"><b>30</b></i><i class="s10"><b>10</b></i></div><p class="k1"><i></i><b>60% dominant</b><span>background</span></p><p class="k2"><i></i><b>30% secondary</b><span>cards · structure</span></p><p class="k3"><i></i><b>10% accent</b><span>actions · selected</span></p>');
      el('rvdw w6', rvDash('B') + '<i class="mk a">60</i><i class="mk b">30</i><i class="mk c">10</i>'); },
      s: [[0, () => on('.rvno')], [.3, () => { on('.rvt:not(.t2):not(.t3)'); on('.rvdw.w5'); }], [.5, () => on('.rvsw')], ...RV_ACC.map((_, i) => [.55 + i * .1, () => on(`.rvsw span:nth-child(${i + 1})`, 'in')]), [1.3, () => on('.rvtag.t7')],
        [1.4, () => { on('.rvt:not(.t2):not(.t3)', 'gone'); off('.rvno'); off('.rvtag.t7'); off('.rvdw.w5'); on('.rvsw', 'suck'); on('.rvt.t2'); on('.rvbar'); }], [1.6, () => on('.rvbar', 'b60')], [1.75, () => on('.rvbar .k1')],
        [2.1, () => { on('.rvbar', 'b30'); on('.rvbar .k2'); off('.rvsw'); }], [2.7, () => { on('.rvbar', 'b10'); on('.rvbar .k3'); }],
        [3.4, () => { on('.rvt.t2', 'gone'); off('.rvbar'); on('.rvt.t3'); on('.rvdw.w6'); }], [3.9, () => on('.rvdw.w6 .mk.c')], [4.15, () => on('.rvdw.w6 .mk.a')], [4.3, () => on('.rvdw.w6 .mk.b')]]},
    /* 結尾 */
    {t: 31.8, bg: '#2b4dff', grid: 'd', b(){ title('Five simple rules.', 'mid wht o1'); title('Five simple rules.<br><b>One better interface.</b>', 'mid wht o2'); el('rvdw w1 wb', rvDash('A'));
      el('rvchips wb', ['01 Radius', '02 Spacing', '03 Depth', '04 Elevation', '05 Color'].map(c => `<span>${c}</span>`).join(''));
      el('rvab ba', `<div><p>BEFORE</p><div class="rvdw ab">${rvDash('A')}</div></div><div><p>AFTER</p><div class="rvdw ab">${rvDash('B')}</div></div>`); },
      s: [[0, () => { on('.rvt.o1'); on('.rvdw.wb'); }], [.3, () => on('.rvchips.wb')], [.6, () => $$('.rvchips.wb span').forEach((s, i) => setTimeout(() => s.classList.add('lit'), i * 70))],
        [1, () => { on('.rvt.o1', 'gone'); off('.rvdw.wb'); off('.rvchips.wb'); on('.rvt.o2'); on('.rvab.ba'); }], [1.6, () => on('.rvab.ba div:last-child', 'pop')]]},
    {t: 34, bg: '#7ff52b', grid: 'g', b(){ title('5 Rules for<br>Better UI', 'big blk hi');
      el('rvlist', ['Concentric Border Radius', '4-Point Spacing', 'Three-Layer Depth', 'Surface Elevation', '60:30:10 Color Rule'].map((r, i) => `<p><em>0${i + 1}</em>${r}</p>`).join('')); el('rvsave', '<i>🔖</i>Save this for your next project'); },
      s: [[0, () => on('.rvt')], ...[0, 1, 2, 3, 4].map(i => [.2 + i * .16, () => on(`.rvlist p:nth-child(${i + 1})`)]), [1.1, () => on('.rvsave')]]}
  ];
  function build(i){
    R.si = i; R.step = 0; const S = SC[i]; sc.innerHTML = ''; pg.style.setProperty('--bg', S.bg); pg.dataset.grid = S.grid || 'd'; S.b();
    q('.rvchs').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', RV_CH[k][1] <= S.t + .01 && (!RV_CH[k + 1] || RV_CH[k + 1][1] > S.t + .01)));
  }
  function sceneAt(t){ let i = 0; while (i + 1 < SC.length && SC[i + 1].t <= t) i++; return i; }
  function capAt(t){ let i = 0; while (i + 1 < RV_CAP.length && RV_CAP[i + 1][0] <= t) i++; return i; }
  function setCap(i, inst){ if (i === R.ci) return; R.ci = i; const h = RV_CAP[i][1]; if (inst) { cap.innerHTML = h; cap.classList.add('on'); return; } cap.classList.remove('on'); setTimeout(() => { cap.innerHTML = h; if (h) cap.classList.add('on'); }, 120); }
  function seek(t){
    R.t = t; pg.classList.add('rvinst'); build(sceneAt(t)); advance(true); void pg.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => pg.classList.remove('rvinst'))); R.ci = -1; setCap(capAt(t), true); ui();
  }
  function advance(inst){ const S = SC[R.si], lt = R.t - S.t; while (R.step < S.s.length && S.s[R.step][0] <= lt) { S.s[R.step][1](); R.step++; } }
  function ui(){ rng.value = Math.round(R.t * 10); fill.style.width = (R.t / RV_DUR * 100) + '%'; tm.textContent = `0:${String(Math.floor(R.t)).padStart(2, '0')}`; pp.textContent = R.play ? '❚❚' : '▶'; }
  function frame(now){
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - R.last) / 1000); R.last = now;
    if (!R.play || !R.vis || document.hidden || !x.isConnected || x.offsetParent === null) return;
    R.t += dt; if (R.t >= RV_DUR) { seek(0); return; }
    const si = sceneAt(R.t); if (si !== R.si) build(si); advance(false); setCap(capAt(R.t)); ui();
  }
  pp.addEventListener('click', () => { R.play = !R.play; ui(); });
  rng.addEventListener('input', () => { R.play = false; seek(rng.value / 10); });
  rng.addEventListener('change', () => { R.play = true; ui(); });
  q('.rvchs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; R.play = true; seek(RV_CH[+b.dataset.i][1] + .01); });
  seek(0); R.last = performance.now(); requestAnimationFrame(frame);
}
