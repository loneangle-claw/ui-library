/* DR-04 十四個 UI 細節，全靠 CSS（原片：aron1tw〈14 個 UI 細節，全靠 CSS〉） */
const UQ = [
  ['黑曜石，不是全黑。', '深色主題', 'background: <i>#000</i>', 'background: <b>var(--color-surface-*)</b>', '深色主題不要全部填純黑。頁面、面板、選單、托盤各用一個略有差別的深灰（亮度約 19、23、26、17），層次靠明暗分出來，不用靠框線。'],
  ['內外圓角，同一個圓心。', '表面', 'border-radius: <i>16px</i>', 'border-radius: <b>calc(16px + 4px)</b>', '外框包著內框時，外框圓角＝內框圓角＋兩者的間距。這樣兩個圓弧共用同一個圓心，轉角處的間距和直邊一樣是 4；都寫 16 的話轉角會變胖成 5.7。'],
  ['直線彎進圓角，沒有接痕。', '圓角', 'corner-shape: <i>round</i>', 'corner-shape: <b>squircle</b>', '一般圓角是直線突然接上圓弧，曲率從 0 直接跳到固定值，眼睛會看到一個接點。squircle 的曲率是慢慢變大的，所以看起來更順。換成 squircle 時半徑要乘 1.6 才會一樣大。'],
  ['每一列都有自己的角度。', '滾輪選擇器', 'animation: <i>none</i>', 'animation-timeline: <b>view()</b>', '滾輪選擇器的每一列，依照它離中心多遠往後傾斜、變淡（隔一列 22 度、隔兩列 37 度），看起來才像一個圓筒。用捲動位置驅動動畫，不用寫程式算。'],
  ['滑塊走到哪，填到哪。', '滑桿', 'animation-timeline: <i>none</i>', 'animation-timeline: <b>--slider-thumb</b>', '滑桿左邊的填色要跟著滑塊走。把填色的長度綁在滑塊的位置上，滑塊到 64% 填色就是 64%，不會有延遲或對不上。'],
  ['關掉了，還是接得到光。', '開關', '--color-switch-lit: <i>initial</i>', '--color-switch-lit: <b>#fff3</b>', '開關關掉時軌道不要比底下的面板還暗（亮度 18 對面板 23，看起來像一個洞）。疊一層半透明的白，讓它比面板亮（41），關著也看得出這是個可以按的東西。'],
  ['同一片，一路滑過去。', '分段控制項', '<i>.segmented-item</i>:has(:checked)', 'inset: … <b>anchor(right)</b> … <b>anchor(left)</b>', '分段切換的選中底色只做一片，讓它從舊位置滑到新位置（280 毫秒，前緣先走、後緣跟上），不要每一格各自亮滅。'],
  ['月光石，不是全白。', '淺色主題', 'background: <i>#fff</i>', 'background: <b>var(--color-surface-*)</b>', '淺色主題同理，不要全部純白。頁面 98.6、面板 99.6、選單 100，越浮起來的越白，差別很小但層次就出來了。'],
  ['一道陰影，疊了六層。', '選單', 'box-shadow: <i>0 24px 48px -24px</i>', 'box-shadow: <b>0 y 2y -y</b>, …', '浮層的陰影不要只寫一層。疊六層，下移量每層加倍（1、3、6、12、24、48），模糊是下移的兩倍、擴散是負的下移。近處銳利、遠處柔和，像真的光。'],
  ['選單知道邊界在哪。', '選單', 'position-try-fallbacks: <i>none</i>', 'position-try-fallbacks: <b>flip-block</b>, …', '下拉選單需要 148 的高度。下面空間不夠時自動翻到按鈕上方，不要被視窗切掉。拖下面的滑桿移動按鈕試試。'],
  ['左右鄰居會讓位。', 'Dock', '<i>.dock-item:hover</i>', '<b>:hover + .dock-item</b>, <b>:has(+ :hover)</b>, …', 'Dock 上指到的那一格放大時（40 變 60），左右鄰居也跟著放大一點（51、44），形成一個山丘，不會只有一格孤零零凸起來。'],
  ['看起來 28，按起來 44。', '按鈕 ::after', 'inset: <i>0</i>', 'inset: min(0px, <b>(100% - 44px) / 2</b>)', '按鈕可以畫得小（28 高），但可點的範圍要有 44。用一個看不見的 ::after 往外撐開。點按鈕上下邊緣外面一點試試。'],
  ['填得慢，退得快。', '長按按鈕', 'transition: <i>1.2s</i>', 'transition: calc(<b>1.2s*p + .28s*(1 - p)</b>)', '長按確認的進度條：按住時慢慢填滿（1.2 秒），放開要馬上退回去（0.28 秒）。退得跟填的一樣慢，使用者會以為還在執行。按住下面的按鈕試試。'],
  ['只看得到朝你的那一面。', '翻轉卡片', 'backface-visibility: <i>visible</i>', 'backface-visibility: <b>hidden</b>', '卡片翻面時，每一面只在朝向你的時候看得到（正面 0 到 90 度、背面 90 到 180 度）。沒設定的話，正面翻過去後會變成鏡像蓋在背面上。']
];
const UQ_SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.500"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600L18 18M6 18l1.400-1.400M16.600 7.400L18 6"/></svg>';
const UQ_MI = [['日間模式', UQ_SUN], ['傍晚模式', '<svg viewBox="0 0 24 24"><path d="M4 18h16M7.500 18a4.500 4.500 0 019 0M12 8.500v2M6.500 12l1.200 1.200M17.500 12l-1.200 1.200"/></svg>'], ['閱讀模式', '<svg viewBox="0 0 24 24"><path d="M4 6c3-.800 5.500-.500 8 1 2.500-1.500 5-1.800 8-1v12c-3-.800-5.500-.500-8 1-2.500-1.500-5-1.800-8-1zM12 7v12"/></svg>'], ['夜間模式', '<svg viewBox="0 0 24 24"><path d="M19 14.500A7.500 7.500 0 019.500 5a7.500 7.500 0 109.500 9.500z"/></svg>']];
const UQ_PK = ['10 分鐘', '15 分鐘', '20 分鐘', '30 分鐘', '45 分鐘', '1 小時', '2 小時'];
const uqMenu = () => `<div class="uqmenu">${UQ_MI.map((m, i) => `<div class="uqmi${i === 1 ? ' uqcur' : ''}">${m[1]}<span>${m[0]}</span></div>`).join('')}</div>`;
const uqDockPic = k => `<i class="uqpic uqp${k}"></i>`;
function uqPanel(o){ o = o || {};
  return `<div class="uqfp">${o.toast ? `<div class="uqtoast uqL3"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M8.500 12l2.500 2.500 4.500-5"/></svg><span>傍晚模式已儲存</span><em>復原</em><em class="uqtx2">×</em></div>` : ''}
<div class="uqrow"><div class="uqcard uqL1"><div class="uqhd"><b>顯示器</b><small>ⓘ</small><span class="uqsel">傍晚模式 ⌄</span></div>
<div class="uqsg"><span>深色</span><span class="uqcur">淺色</span><span>自動</span></div>
<div class="uqlb"><span>亮度</span><span>64%</span></div><div class="uqsl"><i></i><b></b></div>
<div class="uqlb uqsw"><span>暖色調</span><u></u></div>${o.menu ? uqMenu().replace('uqmenu', 'uqmenu uqL2') : ''}</div>
<div class="uqcard uqL1 uqside"><div class="uqhd"><b>自動休眠</b></div><div class="uqpk"><span>15 分鐘</span><span>20 分鐘</span><span class="uqcur">30 分鐘</span><span>45 分鐘</span><span>1 小時</span></div></div></div>
${o.reset ? `<div class="uqcard uqL1 uqrst"><div><b>預設值</b><small>還原所有變更</small></div><em>長按即可重設</em></div>` : ''}
${o.dock ? `<div class="uqtray uqL0">${[0, 1, 2, 3].map(uqDockPic).join('')}<s></s><i class="uqdi">⌕</i><i class="uqdi">▭</i></div>` : ''}</div>`;
}
function drHTML4(name){
  return `<div class="uqx"><div class="uqst"><div class="uqpg" data-th="dark">
<h4 class="uqt"></h4><p class="uqsub"><b></b><span></span></p>
<div class="uqbox"></div>
<p class="uqcss"><em></em><code></code></p>
<div class="uqprog">${UQ.map((_, i) => `<i data-n="${i}"></i>`).join('')}<span></span></div>
</div></div>
<div class="uqtg"><button data-ok="0"><em class="uqno">✕</em> 錯的寫法</button><button data-ok="1"><em class="uqyes">○</em> 對的寫法</button></div>
<div class="uqchips"><button data-n="14">總覽</button>${UQ.map((u, i) => `<button data-n="${i}">${i + 1} ${u[1].replace(' ::after', '')}</button>`).join('')}</div>
<p class="uqzh"></p>
<div class="uqbar"><b>14 個 UI 細節</b><button data-uq="auto" class="uqon">自動示範</button></div>
<p class="uqhint">每一條都可以切「錯的寫法／對的寫法」比較。滑桿、開關、分段、選單、Dock、長按、翻卡都能直接操作。總覽裡點數字可以跳到那一條。</p></div>`;
}
let uqUid = 0;
function initUqs(){
  document.querySelectorAll('.uqx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], st = q('.uqst'), pg = q('.uqpg'), box = q('.uqbox'), id = 'uq' + (++uqUid);
    const S = {n: 14, ok: 1, auto: true, autoWas: 0, idle: 0, tok: 0, gen: 0, v: {}}, now = () => Date.now() / 1000;
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; })).observe(x);
    new ResizeObserver(() => { const k = Math.min(1.3, st.clientWidth / 400); pg.style.setProperty('--s', k); st.style.height = k * 520 + 'px'; }).observe(st);
    const defs = `<defs><pattern id="${id}h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0v5" stroke="currentColor" stroke-opacity=".55" stroke-width="1"/></pattern><filter id="${id}b"><feGaussianBlur stdDeviation="5"/></filter><filter id="${id}b2"><feGaussianBlur stdDeviation="2"/></filter></defs>`;
    const H = `url(#${id}h)`, bx = sel => box.querySelector(sel);
    const sc = { /* 每條的畫法；回傳 tick(k) 供自動示範用 */ };
    // 1 / 8 表面色階
    function surf(light){ return ok => { const L = light ? (ok ? [98.6, 99.6, 100, 97.4] : [100, 100, 100, 100]) : (ok ? [19.4, 23.5, 26.4, 17.2] : [0, 0, 0, 0]);
      const h = v => light ? (100 - v) * 9 + 4 : v * 1.5 + 3, seg = [[0, 44, 0], [44, 150, 1], [150, 232, 2], [232, 250, 1], [262, 330, 3], [330, 368, 0]];
      let d = 'M0,70'; seg.forEach(s => { const y = light ? 22 + h(L[s[2]]) : 70 - h(L[s[2]]); d += `L${s[0]},${y}L${s[1]},${y}`; }); d += 'L368,70';
      box.innerHTML = `<div class="uqsurf${ok ? '' : ' uqflat'}">${uqPanel({menu: 1})}</div><div class="uqlv">${['頁面', '面板', '選單', '托盤'].map((t, i) => `<span style="left:${[4, 70, 160, 300][i]}px">${t}<b class="${ok ? 'uqg' : 'uqr'}">${L[i]}</b></span>`).join('')}</div>
<svg class="uqsv" style="top:232px;height:76px" viewBox="0 0 368 76">${defs}<path d="${d}${light ? 'L368,22L0,22Z' : 'Z'}" fill="${H}"/><path d="${d}" class="uqln"/></svg>`; }; }
    sc[0] = surf(false); sc[7] = surf(true);
    sc[1] = ok => { const Ro = ok ? 140 : 112, cx = 90 + Ro, cy = 40 + Ro, gap = ok ? '4.0' : '5.7';
      box.innerHTML = `<svg class="uqsv" viewBox="0 0 368 320">${defs}
<path d="M90,320V${40 + Ro}a${Ro},${Ro} 0 0 1 ${Ro},-${Ro}H368V320Z" fill="var(--uq-l0)"/>
<path d="M118,320V180a112,112 0 0 1 112,-112H368V320Z" fill="var(--uq-l1)"/>
<circle cx="230" cy="180" r="112" class="uqln uqw"/><circle cx="${cx}" cy="${cy}" r="${Ro}" class="uqln"/>
<path d="M224,180h12M230,174v12" class="uqln uqw"/>${ok ? '' : `<path d="M${cx - 6},${cy}h12M${cx},${cy - 6}v12" class="uqln"/>`}
<path d="M230,180L152,160" class="uqln uqw"/><text x="176" y="160" class="uqtx uqw2">16</text>
<path d="M${cx},${cy}L${cx - Ro * .26},${cy - Ro * .965}" class="uqln"/><text x="${cx - 8}" y="${cy - Ro * .5}" class="uqtx uqa">${ok ? 20 : 16}</text>
<path d="M62,46l${ok ? 66 : 60},${ok ? 50 : 40}" class="uqln"/><text x="40" y="38" class="uqtx uqbig ${ok ? 'uqg' : 'uqr'}">${gap}</text>
<path d="M62,290h24M122,290h24" class="uqln"/><text x="40" y="296" class="uqtx uqw2">4</text></svg>`; };
    sc[2] = ok => { let path, comb = '', dots = '', dim;
      if (!ok) { path = 'M60,320V180A120,120 0 0 1 180,60H368'; for (let a = 0; a <= 90; a += 3) { const t = a * Math.PI / 180, px = 180 - 120 * Math.cos(t), py = 180 - 120 * Math.sin(t); comb += `M${px.toFixed(1)},${py.toFixed(1)}l${(-34 * Math.cos(t)).toFixed(1)},${(-34 * Math.sin(t)).toFixed(1)}`; }
        comb += 'M26,180A154,154 0 0 1 180,26'; dots = '<circle cx="60" cy="180" r="4" class="uqrd"/><circle cx="180" cy="60" r="4" class="uqrd"/><path d="M180,60V26M60,180H26" class="uqln"/><text x="200" y="44" class="uqtx uqr">接痕</text>'; dim = ['20', '16 + 4', 180]; }
      else { const a = 178, n = 4, P = []; for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI / 2; P.push([60 + a * (1 - Math.pow(Math.cos(t), 2 / n)), 60 + a * (1 - Math.pow(Math.sin(t), 2 / n))]); }
        path = 'M60,320V238' + P.map(p => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'H368'; const tip = [];
        for (let i = 1; i < 60; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = (x2 - x0) / 2, dy = (y2 - y0) / 2, ddx = x2 - 2 * x1 + x0, ddy = y2 - 2 * y1 + y0, k = Math.abs(dx * ddy - dy * ddx) / Math.pow(dx * dx + dy * dy, 1.5), l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, L = Math.min(60, k * 3400); tip.push([x1 + nx * L, y1 + ny * L]); if (i % 2) comb += `M${x1.toFixed(1)},${y1.toFixed(1)}L${(x1 + nx * L).toFixed(1)},${(y1 + ny * L).toFixed(1)}`; }
        comb += 'M60,238' + tip.map(p => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'L238,60';
        dots = '<path d="M60,320V180A120,120 0 0 1 180,60H238" class="uqln uqdash"/><text x="214" y="40" class="uqtx uqg">沒有接痕</text>'; dim = ['29.6', '16 × 1.6 + 4', 238]; }
      box.innerHTML = `<svg class="uqsv" viewBox="0 0 368 320">${defs}<path d="${path}V320Z" fill="var(--uq-l0)"/><path d="M84,320V${ok ? 230 : 180}${ok ? 'C84,110 110,84 230,84' : 'A96,96 0 0 1 180,84'}H368V320Z" fill="var(--uq-l1)"/>
<path d="${comb}" class="uqln uqthin"/><path d="${path}" class="uqln uqbold"/>${dots}
<path d="M${dim[2]},60V300" class="uqln uqdash"/><path d="M60,286H${dim[2]}" class="uqln"/><text x="${60 + (dim[2] - 60) / 2}" y="276" text-anchor="middle" class="uqtx uqbig uqa">${dim[0]}</text><text x="${60 + (dim[2] - 60) / 2}" y="306" text-anchor="middle" class="uqtx uqa">${dim[1]}</text></svg>`; };
    sc[3] = ok => { box.innerHTML = `<div class="uqwheel${ok ? '' : ' uqflat'}"><div class="uqwl">${['', '', ...UQ_PK, '', ''].map(t => `<div class="uqwr${t ? '' : ' uqe'}"><span>${t}</span></div>`).join('')}</div><i class="uqwsel"></i></div><svg class="uqsv uqside2" viewBox="0 0 150 240"></svg>`;
      const wl = bx('.uqwl'), rows = [...wl.querySelectorAll('.uqwr')], side = bx('.uqside2'), RH = 46;
      const upd = () => { const c = wl.scrollTop + 115; let g = ''; rows.forEach((r, i) => { const d = (i * RH + RH / 2 - c) / RH, ad = Math.abs(d), ang = ok ? Math.min(62, 22 * ad - 3.5 * ad * Math.max(0, ad - 1)) * Math.sign(d) : 0; r.firstChild.style.transform = `perspective(320px) rotateX(${-ang}deg) scale(${ok ? 1 - Math.min(.16, ad * .05) : 1})`; r.firstChild.style.opacity = ok ? Math.max(.12, 1 - ad * .34) : (ad < .5 ? 1 : .8); r.classList.toggle('uqcur', ad < .5);
          const y = 115 + d * RH; if (y > 4 && y < 236 && !r.classList.contains('uqe')) { const t = ang * Math.PI / 180, sx = Math.sin(t) * 26, sy = Math.cos(t) * 26; g += `<path d="M0,${y}H56" class="uqln uqdash"/><path d="M${70 + sx},${y - sy}L${70 - sx},${y + sy}" class="${ad < .5 ? 'uqln uqbold' : 'uqln uqw uqbold'}"/><text x="146" y="${y + 5}" text-anchor="end" class="uqtx ${ok ? 'uqg' : 'uqr'}">${Math.round(Math.abs(ang))}°</text>`; } }); side.innerHTML = g; };
      wl.addEventListener('scroll', upd, {passive: true}); wl.scrollTop = (S.v.wh == null ? 3 : S.v.wh) * RH; upd(); wl.addEventListener('pointerdown', manual);
      wl.addEventListener('scroll', () => { S.v.wh = wl.scrollTop / RH; }, {passive: true});
      return k => wl.scrollTo({top: [3, 1, 2, 4, 3][k % 5] * RH, behavior: 'smooth'}); };
    sc[4] = ok => { if (S.v.sl == null) S.v.sl = 64; box.innerHTML = `<div class="uqlb uqL"><span>亮度</span><span class="uqpct"></span></div><div class="uqslider"><i></i><b></b></div><svg class="uqsv" style="top:96px;height:224px" viewBox="0 0 368 224"></svg>`;
      const tr = bx('.uqslider'), sv = bx('.uqsv'), upd = () => { const v = S.v.sl, f = ok ? v : 0, X = 20 + v * 3.28, Y = 196 - f * 1.5; tr.style.setProperty('--v', v + '%'); tr.style.setProperty('--f', f + '%'); bx('.uqpct').textContent = Math.round(v) + '%';
        sv.innerHTML = `${defs}<path d="M20,40V196H348" class="uqln uqw"/><path d="M20,196L348,46" class="uqln uqdash"/><text x="30" y="46" class="uqtx uqw2">填色</text><text x="20" y="216" class="uqtx uqw2">0</text><text x="184" y="216" text-anchor="middle" class="uqtx uqw2">滑塊</text><text x="348" y="216" text-anchor="end" class="uqtx uqw2">100</text>
${ok ? `<path d="M20,196L${X},${Y}V196Z" fill="${H}"/><path d="M20,196L${X},${Y}" class="uqln uqbold"/>` : `<path d="M20,196H${X}" class="uqln uqbold"/>`}<path d="M${X},0V196" class="uqln"/><circle cx="${X}" cy="${Y}" r="6" class="uqpt"/><text x="${Math.max(90, X - 14)}" y="${Math.max(30, Y - 10)}" text-anchor="end" class="uqtx uqbig ${ok ? 'uqg' : 'uqr'}">填色 ${Math.round(f)}%</text>`; };
      const set = e => { const r = tr.getBoundingClientRect(); S.v.sl = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)); upd(); };
      tr.addEventListener('pointerdown', e => { manual(); tr.setPointerCapture(e.pointerId); set(e); tr.onpointermove = set; }); tr.addEventListener('pointerup', () => { tr.onpointermove = null; }); upd();
      return k => { const a = S.v.sl, b = [92, 41, 79, 64][k % 4], t0 = performance.now(), g = S.gen; const f = () => { if (g !== S.gen) return; const u = Math.min(1, (performance.now() - t0) / 520), e = 1 - Math.pow(1 - u, 3); S.v.sl = a + (b - a) * e; upd(); if (u < 1) requestAnimationFrame(f); }; f(); }; };
    sc[5] = ok => { const on = !!S.v.sw, lv = on ? 96 : ok ? 41 : 18, top = 78 - (lv - 23) * 1.1;
      box.innerHTML = `<button class="uqbsw${on ? ' uqswon' : ''}${ok ? '' : ' uqflat'}" aria-label="開關"><i></i></button><svg class="uqsv" style="top:170px;height:150px" viewBox="0 0 368 150">${defs}
<path d="M0,78H84V${top}H284V78H368V150H0Z" fill="${H}"/><path d="M0,78H84V${top}H284V78H368" class="uqln"/><path d="M84,0V150M284,0V150" class="uqln uqdash"/>
<text x="184" y="${Math.min(top - 26, 40)}" text-anchor="middle" class="uqtx uqw2">${on ? '開啟' : '關閉'}</text><text x="184" y="${Math.min(top - 8, 58)}" text-anchor="middle" class="uqtx uqbig ${on || ok ? 'uqg' : 'uqr'}">${lv}</text><text x="326" y="54" text-anchor="middle" class="uqtx uqw2">面板</text><text x="326" y="72" text-anchor="middle" class="uqtx uqbig">23</text></svg>`;
      bx('.uqbsw').addEventListener('click', () => { manual(); S.v.sw = !S.v.sw; draw(); });
      return k => { if (k === 2 || k === 3) { S.v.sw = !S.v.sw; draw(); } }; };
    sc[6] = ok => { if (S.v.sg == null) { S.v.sg = 0; S.v.sgp = 0; } const a = S.v.sgp, b = S.v.sg, W = 112, x0 = 4 + a * W, x1 = 4 + b * W, dist = Math.abs(b - a) * W;
      box.innerHTML = `<div class="uqseg"><i class="uqpill"></i>${['深色', '淺色', '自動'].map((t, i) => `<button data-i="${i}"${i === b ? ' class="uqcur"' : ''}>${t}</button>`).join('')}</div><svg class="uqsv" style="top:120px;height:200px" viewBox="0 0 344 200"></svg>`;
      const pill = bx('.uqpill'), dir = b >= a; pill.style.transition = 'none'; pill.style.left = x0 + 'px'; pill.style.right = (344 - x0 - W) + 'px'; void pill.offsetWidth;
      if (ok && a !== b) pill.style.transition = `left .28s ${dir ? 'cubic-bezier(.7,0,.5,1)' : 'cubic-bezier(.1,.8,.2,1)'},right .28s ${dir ? 'cubic-bezier(.1,.8,.2,1)' : 'cubic-bezier(.7,0,.5,1)'}`;
      pill.style.left = x1 + 'px'; pill.style.right = (344 - x1 - W) + 'px';
      let shape = ''; if (ok && a !== b) { const lead = u => 1 - Math.pow(1 - u, 3), trail = u => u * u * u, L = [], Rr = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = 50 + u * 130, l = x0 + (x1 - x0) * (dir ? trail(u) : lead(u)), r = x0 + W + (x1 - x0) * (dir ? lead(u) : trail(u)); L.push(`${l.toFixed(1)},${y.toFixed(1)}`); Rr.unshift(`${r.toFixed(1)},${y.toFixed(1)}`); } shape = `<path d="M${L.join('L')}L${Rr.join('L')}Z" fill="${H}" class="uqln"/>`; }
      else shape = `<path d="M${x1},50H${x1 + W}V180H${x1}Z" fill="${H}" class="uqln"/>`;
      bx('.uqsv').innerHTML = `${defs}<path d="M${Math.min(x0, x1)},14H${Math.max(x0, x1) + (a === b ? W : 0)}" class="uqln"/><text x="${(x0 + x1) / 2 + (a === b ? W / 2 : 0)}" y="38" text-anchor="middle" class="uqtx uqbig">${a === b ? W : dist}</text><text x="${dir ? 340 : 4}" y="38" text-anchor="${dir ? 'end' : 'start'}" class="uqtx uqbig">4</text><path d="M0,50H344M0,180H344" class="uqln uqw"/>${shape}<text x="${dir ? 6 : 338}" y="68" text-anchor="${dir ? 'start' : 'end'}" class="uqtx ${ok ? 'uqw2' : 'uqr'}">0 ms</text>${ok ? `<text x="${dir ? 338 : 6}" y="172" text-anchor="${dir ? 'end' : 'start'}" class="uqtx uqg">280 ms</text>` : ''}`;
      bx('.uqseg').addEventListener('click', e => { const t = e.target.closest('[data-i]'); if (!t) return; manual(); S.v.sgp = S.v.sg; S.v.sg = +t.dataset.i; draw(); });
      return k => { S.v.sgp = S.v.sg; S.v.sg = [2, 0, 1, 0][k % 4]; draw(); }; };
    sc[8] = ok => { const ys = [1, 3, 6, 12, 24, 48], rh = (cy, o) => `M184,${cy - 34}L262,${cy}L184,${cy + 34}L106,${cy}Z`;
      box.innerHTML = `<div class="uqshm ${ok ? 'uqsh6' : 'uqsh1'}">${uqMenu()}</div><p class="uqcnt ${ok ? 'uqg' : 'uqr'}">${ok ? 6 : 1} 層</p><svg class="uqsv" style="left:150px;width:218px" viewBox="60 0 300 320">${defs}
<path d="M70,262L184,214L298,262L184,310Z" class="uqln uqthin uqdash"/>${ok ? ys.map((y, i) => `<path d="${rh(92 + [16, 34, 56, 84, 122, 170][i])}" class="uqlay" style="opacity:${.5 - i * .06}" ${i > 1 ? `filter="url(#${id}b2)"` : ''}/><path d="M262,${92 + [16, 34, 56, 84, 122, 170][i]}H318" class="uqln"/><text x="324" y="${97 + [16, 34, 56, 84, 122, 170][i]}" class="uqtx uqbig">${y}</text>`).join('') : `<path d="${rh(262)}" fill="#000" opacity=".5" filter="url(#${id}b)"/><path d="${rh(262)}" class="uqln uqw"/><path d="M262,262H318" class="uqln"/><text x="324" y="267" class="uqtx uqbig">24</text>`}
<path d="${rh(60)}" class="uqtopc"/><path d="M106,60V262M262,60V262" class="uqln uqdash"/><text x="300" y="${ok ? 74 : 230}" class="uqtx uqa">下移 px</text></svg>`; };
    sc[9] = ok => { if (S.v.my == null) S.v.my = 170; box.innerHTML = `<div class="uqvp"></div><label class="uqrng"><span>捲動 ↓</span><input type="range" min="10" max="240" value="${S.v.my}"></label>`;
      const vp = bx('.uqvp'), r = bx('input'), upd = () => { const VH = 280, y = S.v.my, below = VH - (y + 28) - 4, above = y - 4, flip = ok && below < 148 && above >= 148, my = flip ? y - 6 - 148 : y + 34, over = Math.max(0, my + 148 - VH), free = flip ? above : below; r.value = y;
        vp.innerHTML = `<span class="uqsel" style="top:${y}px">傍晚模式 ⌄</span><div class="uqvm" style="top:${my}px">${uqMenu()}${over ? `<i class="uqover" style="height:${over}px"></i>` : ''}</div>
<span class="uqdim" style="top:${my}px;height:148px"><b>148</b>需要</span><span class="uqdim uqrt ${free >= 148 ? 'uqg' : 'uqr'}" style="top:${flip ? 4 : y + 30}px;height:${Math.max(0, free)}px"><b>${Math.round(free)}</b>剩餘</span><i class="uqedge"></i><em class="uqvl">視窗</em>`; };
      r.addEventListener('input', () => { manual(); S.v.my = +r.value; upd(); }); upd();
      return k => { const a = S.v.my, b = [170, 210, 60, 120][k % 4], t0 = performance.now(), g = S.gen; const f = () => { if (g !== S.gen) return; const u = Math.min(1, (performance.now() - t0) / 500); S.v.my = Math.round(a + (b - a) * u); upd(); if (u < 1) requestAnimationFrame(f); }; f(); }; };
    sc[10] = ok => { const names = ['木橋', '沙丘', '松林', '燈塔', '搜尋', '封存'], n = 6, size = j => { const h = S.v.dk; if (h == null || h < 0) return 40; const d = Math.abs(j - h); return d === 0 ? 60 : ok ? (d === 1 ? 51 : d === 2 ? 44 : 40) : 40; };
      box.innerHTML = `<svg class="uqsv" style="height:170px" viewBox="0 0 368 170"></svg><div class="uqdock"><b class="uqtip"></b>${[0, 1, 2, 3].map(k => `<span data-j="${k}">${uqDockPic(k)}</span>`).join('')}<s></s><span data-j="4" class="uqdbt"><svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/></svg></span><span data-j="5" class="uqdbt"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="4" rx="1"/><path d="M5.500 9v9a1 1 0 001 1h11a1 1 0 001-1V9M10 13h4"/></svg></span></div><div class="uqnums"></div>`;
      const dk = bx('.uqdock'), its = [...dk.querySelectorAll('[data-j]')], sv = bx('.uqsv'), nums = bx('.uqnums'), tip = bx('.uqtip'), g = S.gen;
      const upd = () => { its.forEach((e, j) => { e.style.setProperty('--z', size(j) + 'px'); e.classList.toggle('uqcur', j === S.v.dk); }); tip.textContent = S.v.dk >= 0 ? names[S.v.dk] : ''; tip.style.opacity = S.v.dk >= 0 ? 1 : 0;
        const t0 = performance.now(); const f = () => { if (g !== S.gen) return; const br = box.getBoundingClientRect(), k = 368 / br.width, P = its.map(e => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - br.left) * k, 150 - (r.width * k - 40) * 5.6, r.width * k]; });
          let d = `M0,150L${P[0][0] - 30},150`; const Q = [[P[0][0] - 30, 150], ...P, [P[5][0] + 30, 150]]; for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], mx = (a[0] + b[0]) / 2; d += `C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`; } d += 'L368,150';
          sv.innerHTML = `${defs}<path d="M0,40H368M0,96H368" class="uqln uqdash uqthin"/><path d="${d}V150Z" fill="${H}"/><path d="${d}" class="uqln uqbold"/>${P.map(p => `<path d="M${p[0]},${p[1]}V170" class="uqln uqdash"/><circle cx="${p[0]}" cy="${p[1]}" r="4" class="uqpt2"/>`).join('')}`;
          nums.innerHTML = P.map((p, j) => `<span style="left:${p[0]}px" class="${j === S.v.dk ? 'uqa' : p[2] > 41 ? 'uqg' : ''}">${Math.round(p[2])}</span>`).join(''); if (S.v.dk >= 0) tip.style.left = (P[S.v.dk][0] - 16 * 1) + 'px';
          if (performance.now() - t0 < 320) requestAnimationFrame(f); }; f(); };
      const pick = e => { const t = document.elementFromPoint(e.clientX, e.clientY), it = t && t.closest('[data-j]'); if (it && dk.contains(it) && +it.dataset.j !== S.v.dk) { manual(); S.v.dk = +it.dataset.j; upd(); } };
      dk.addEventListener('pointermove', pick); dk.addEventListener('pointerdown', pick); dk.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { S.v.dk = -1; upd(); } });
      if (S.v.dk == null) S.v.dk = 2; upd(); return k => { S.v.dk = [3, 1, 2, 4][k % 4]; upd(); }; };
    sc[11] = ok => { box.innerHTML = `<div class="uqhit"><span class="uqh28"><b>28</b></span>${ok ? '<span class="uqh44"><b>44</b></span>' : ''}<div class="uqbigtoast"><i class="uqarea${ok ? '' : ' uqsmall'}"></i><button>復原</button><em>×</em></div><i class="uqfinger"></i></div><p class="uqres"></p>`;
      const hit = bx('.uqhit'), btn = bx('button'), fg = bx('.uqfinger'), res = bx('.uqres');
      const tap = (cx, cy) => { const hr = hit.getBoundingClientRect(), r = btn.getBoundingClientRect(), k = hr.width / 368, ext = ok ? (106 * k - r.height) / 2 : 0, inside = cx >= r.left && cx <= r.right && cy >= r.top - ext && cy <= r.bottom + ext;
        fg.style.left = (cx - hr.left) / k + 'px'; fg.style.top = (cy - hr.top) / k + 'px'; fg.classList.remove('uqgo'); void fg.offsetWidth; fg.classList.add('uqgo'); btn.classList.toggle('uqpress', inside); setTimeout(() => btn.classList.remove('uqpress'), 320);
        res.innerHTML = inside ? '<b class="uqg">○ 按到了</b>' : '<b class="uqr">✕ 沒按到</b>'; };
      hit.addEventListener('pointerdown', e => { manual(); tap(e.clientX, e.clientY); });
      return k => { const r = btn.getBoundingClientRect(), s = r.height / 68; tap(r.left + r.width * [.5, .5, .3, .6][k % 4], [r.bottom + 12 * s, r.top - 10 * s, r.top + r.height / 2, r.bottom + 14 * s][k % 4]); }; };
    sc[12] = ok => { box.innerHTML = `<button class="uqhold"><i></i><span>長按即可重設</span></button><p class="uqpp"><b>↑</b><span>0%</span></p><svg class="uqsv" style="top:130px;height:190px" viewBox="0 0 368 190"></svg>`;
      const b = bx('.uqhold'), fill = b.firstChild, lab = b.lastChild, pp = bx('.uqpp'), sv = bx('.uqsv'), g = S.gen; let p = 0, held = false, last = 0, tr = [], t0 = 0, relT = null, relP = 0, done = false;
      const X = t => 24 + t * 172, Y = v => 160 - v * 120;
      const paint = () => { fill.style.width = p * 100 + '%'; pp.style.left = 16 + p * 336 + 'px'; pp.lastChild.textContent = Math.round(p * 100) + '%';
        sv.innerHTML = `${defs}<path d="M24,30V160H360" class="uqln uqw"/><path d="M24,40H360" class="uqln uqdash uqthin"/><text x="34" y="36" class="uqtx uqw2">p</text><text x="24" y="182" class="uqtx uqw2">0</text><text x="${X(.6)}" y="182" text-anchor="middle" class="uqtx uqw2">0.6 s</text><text x="${X(1.2)}" y="182" text-anchor="middle" class="uqtx uqw2">1.2 s</text>
${tr.length > 1 ? `<path d="M${tr.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join('L')}V160H24Z" fill="${H}"/><path d="M${tr.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join('L')}" class="uqln uqbold"/><circle cx="${X(tr[tr.length - 1][0])}" cy="${Y(tr[tr.length - 1][1])}" r="5" class="uqpt"/>` : ''}
${relT != null ? `<text x="${Math.min(300, X(relT) + 40)}" y="${Y(relP) + 30}" class="uqtx ${ok ? 'uqg' : 'uqr'}">${ok ? Math.round(280 * relP) : Math.round(1200 * relP)} ms</text>` : ''}`; };
      const loop = ts => { if (g !== S.gen) return; const dt = Math.min(.05, (ts - last) / 1000); last = ts; let mv = false;
        if (held && !done) { p = Math.min(1, p + dt / 1.2); mv = true; if (p >= 1) { done = true; held = false; lab.textContent = '已重設'; b.classList.add('uqdone'); setTimeout(() => { if (g !== S.gen) return; p = 0; done = false; tr = []; relT = null; lab.textContent = '長按即可重設'; b.classList.remove('uqdone'); paint(); }, 1100); } }
        else if (!held && !done && p > 0) { p = Math.max(0, p - dt / (ok ? .28 : 1.2)); mv = true; }
        if (mv) { const t = (ts - t0) / 1000; if (t < 1.95) tr.push([t, p]); paint(); } requestAnimationFrame(loop); };
      const dn = () => { if (done) return; if (p === 0) { tr = [[0, 0]]; t0 = performance.now(); relT = null; } held = true; lab.textContent = '長按即可重設'; }, up = () => { if (!held) return; held = false; relT = (performance.now() - t0) / 1000; relP = p; if (!done) lab.textContent = '再按一次即可重設'; };
      b.addEventListener('pointerdown', e => { manual(); dn(); }); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('contextmenu', e => e.preventDefault());
      paint(); last = performance.now(); requestAnimationFrame(loop);
      return k => { if (k === 0) { dn(); setTimeout(up, 560); } if (k === 3 && ok) { dn(); } }; };
    sc[13] = ok => { if (S.v.fa == null) S.v.fa = 53; box.innerHTML = `<p class="uqang uqg"></p><div class="uqflip"><div class="uqfc${ok ? '' : ' uqshow'}"><div class="uqback"><small>顯示器</small><b>2.6</b><i class="uqbarc"></i><small>SN-2.6.0 · 傍晚模式 · 色溫 72%</small></div><div class="uqfront">${uqPanel({reset: 1})}</div></div></div>
<svg class="uqsv" style="top:224px;height:56px" viewBox="0 0 368 56"></svg><label class="uqrng"><span>翻轉</span><input type="range" min="0" max="180" value="${S.v.fa}"></label>`;
      const fc = bx('.uqfc'), sv = bx('.uqsv'), r = bx('input'), g = S.gen, upd = () => { const a = S.v.fa, X = 60 + a * 1.6; fc.style.transform = `rotateY(${a}deg)`; bx('.uqang').textContent = Math.round(a) + '°'; r.value = a;
        sv.innerHTML = `${defs}<text x="0" y="14" class="uqtx uqa">正面</text><text x="0" y="34" class="uqtx uqw2">背面</text><path d="M60,4H${ok ? 204 : 348}V16H60Z" fill="${H}" class="uqln"/><path d="M204,24H348V36H204Z" fill="${H}" class="uqln"/><path d="M60,44H348M60,40v8M204,40v8M348,40v8" class="uqln uqw"/><path d="M${X},0V44" class="uqln uqbold"/><circle cx="${X}" cy="2" r="3.500" class="uqpt2"/><text x="60" y="56" text-anchor="middle" class="uqtx uqw2">0°</text><text x="204" y="56" text-anchor="middle" class="uqtx uqw2">90°</text><text x="348" y="56" text-anchor="end" class="uqtx uqw2">180°</text>`; };
      r.addEventListener('input', () => { manual(); S.v.fa = +r.value; upd(); }); upd();
      return k => { const a = S.v.fa, b = [120, 180, 40, 0][k % 4], t0 = performance.now(); const f = () => { if (g !== S.gen) return; const u = Math.min(1, (performance.now() - t0) / 600), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; S.v.fa = a + (b - a) * e; upd(); if (u < 1) requestAnimationFrame(f); }; f(); }; };
    sc[14] = ok => { if (S.v.split == null) S.v.split = 50; const tags = [[1, 4, 306], [2, 95, 52], [3, 7, 52], [4, 85, 150], [5, 40, 141], [6, 63, 160], [7, 28, 99], [8, 96, 306], [9, 50, 69], [10, 67, 56], [11, 30, 284], [12, 75, 29], [13, 80, 236], [14, 18, 190]];
      box.innerHTML = `<div class="uqov${S.v.ex ? ' uqex' : ''}"><div class="uqsurf uqthd">${uqPanel({toast: 1, reset: 1, dock: 1})}</div><div class="uqsurf uqthl" style="clip-path:inset(0 0 0 ${S.v.split}%)">${uqPanel({toast: 1, reset: 1, dock: 1})}</div>
<i class="uqdiv" style="left:${S.v.split}%"></i>${tags.map(t => `<button class="uqtag" data-go="${t[0] - 1}" style="left:${t[1]}%;top:${t[2]}px">${t[0]}</button>`).join('')}
</div><div class="uqlvl"><span>浮層</span><span>面板</span><span>托盤</span><span>頁面</span></div><button class="uqexb">${S.v.ex ? '收回' : '拆開看層次'}</button>`;
      const ov = bx('.uqov'), dv = bx('.uqdiv'), mv = e => { const r = ov.getBoundingClientRect(); S.v.split = Math.max(4, Math.min(96, (e.clientX - r.left) / r.width * 100)); dv.style.left = S.v.split + '%'; bx('.uqthl').style.clipPath = `inset(0 0 0 ${S.v.split}%)`; };
      dv.addEventListener('pointerdown', e => { manual(); dv.setPointerCapture(e.pointerId); dv.onpointermove = mv; }); dv.addEventListener('pointerup', () => { dv.onpointermove = null; });
      bx('.uqexb').addEventListener('click', () => { manual(); S.v.ex = !S.v.ex; draw(); });
      ov.addEventListener('click', e => { const t = e.target.closest('[data-go]'); if (t) { manual(); go(+t.dataset.go); } });
      return k => { if (k === 1) { S.v.ex = true; draw(); } if (k === 4) { S.v.ex = false; draw(); } if (k === 0 || k === 5) { const a = S.v.split, b = k ? 50 : 28, t0 = performance.now(), g = S.gen; const f = () => { if (g !== S.gen) return; const u = Math.min(1, (performance.now() - t0) / 600); S.v.split = a + (b - a) * u; const d = bx('.uqdiv'); if (d) { d.style.left = S.v.split + '%'; bx('.uqthl').style.clipPath = `inset(0 0 0 ${S.v.split}%)`; } if (u < 1) requestAnimationFrame(f); }; f(); } }; };
    let tick = null;
    function draw(){ S.gen++; const n = S.n, u = UQ[n]; pg.dataset.th = n === 14 ? 'dark' : n >= 7 ? 'light' : 'dark'; pg.dataset.n = n; box.className = 'uqbox uqb' + n;
      q('.uqt').innerHTML = n === 14 ? '14 個 UI 細節，<br>全靠 CSS。' : u[0]; q('.uqsub b').textContent = n === 14 ? '' : n + 1; q('.uqsub span').textContent = n === 14 ? '' : u[1];
      q('.uqcss').style.visibility = n === 14 ? 'hidden' : ''; if (n < 14) { q('.uqcss em').className = S.ok ? 'uqyes' : 'uqno'; q('.uqcss em').textContent = S.ok ? '○' : '✕'; q('.uqcss code').innerHTML = u[S.ok ? 3 : 2]; }
      qa('.uqprog i').forEach((e, i) => e.classList.toggle('uqon', n < 14 && i <= n)); q('.uqprog span').textContent = n === 14 ? '' : (n + 1) + ' / 14';
      qa('.uqtg button').forEach(b => { b.classList.toggle('uqon', +b.dataset.ok === S.ok); b.disabled = n === 14; }); q('.uqtg').classList.toggle('uqoff', n === 14);
      tick = sc[n](S.ok) || null; }
    function go(n){ S.n = n; S.v = {}; draw(); q('.uqzh').textContent = n === 14 ? '同一塊設定面板，左半深色、右半淺色，上面標了十四個細節各自在哪裡。拖中間的線可以改分界；點數字跳到那一條；「拆開看層次」會把頁面、托盤、面板、浮層四層攤開。' : UQ[n][4];
      qa('.uqchips button').forEach(b => { const on = +b.dataset.n === n; b.classList.toggle('uqon', on); if (on && !thumb) { const p = b.parentNode; p.scrollTo({left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'}); } }); }
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; } }
    x.addEventListener('click', e => { const t = e.target.closest('button'); if (!t || box.contains(t)) return; const d = t.dataset;
      if (d.uq) { S.auto = !S.auto; t.classList.toggle('uqon', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else S.tok++; return; }
      manual(); if (d.n != null) go(+d.n); else if (d.ok != null && S.n < 14) { S.ok = +d.ok; draw(); } });
    q('.uqprog').addEventListener('click', e => { const t = e.target.closest('[data-n]'); if (t) { manual(); go(+t.dataset.n); } });
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    async function demo(){ const tk = ++S.tok, w = async ms => { do { if (!(await sleep(ms, tk))) return false; } while (x._vis === false || document.hidden); return true; }; let n = thumb ? 14 : S.n;
      while (tk === S.tok) { S.ok = n === 14 ? 1 : 0; go(n);
        if (n === 14) { for (let k = 0; k < 6; k++) { if (!(await w(800))) return; if (tick) tick(k); } if (!(await w(700))) return; }
        else { if (!(await w(700))) return; if (tick) tick(0); if (!(await w(1100))) return; S.ok = 1; draw(); for (let k = 0; k < 4; k++) { if (!(await w(k ? 850 : 700))) return; if (tick) tick(k); } if (!(await w(900))) return; }
        n = (n + 1) % 15; } }
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    go(14); demo();
  });
}
