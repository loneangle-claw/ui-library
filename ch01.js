/* CH-01 事件時間軸與年捲軸：上方是一條橫向主軸，事件節點釘在軸上、卡片掛在軸下；
   底部一整年十二個月的縮圖捲軸，深色視窗可以直接拖曳（或點月份跳過去），上方時間軸同步換區間。
   今天之後的軸線改成虛線。換區間時卡片交錯淡入上移。
   沒人操作時自己慢慢往前走，碰過之後停 9 秒再接手。
   對外只有 chHTML() 與 initChs()；外觀在 style.css 的 .chx，尺寸用 em。 */
const CH_SPAN = 3, CH_TODAY = 9;
const CH_MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
/* 每個月：第幾週、軸上節點圖示與未讀數、掛在軸上的小膠囊、底下的卡片 */
const CH_DATA = [
  {w: '第 1–2 週', ic: 'check', cap: '', cards: [{t: 'v', n: '稼動率', v: '92.4', u: '%', d: '+0.8', s: [.45, .5, .44, .58, .62, .55, .68]}]},
  {w: '第 3 週', ic: 'tool', cap: '濾材 ×2', cards: [{t: 'e', n: '定期保養', tag: '已完成', l1: '更換濾材、潤滑傳動', l2: '週二 · 第 2 班'}]},
  {w: '第 2–4 週', ic: 'check', n: 2, cap: '', cards: [{t: 'v', n: '稼動率', v: '93.1', u: '%', d: '+0.7', s: [.5, .56, .52, .6, .66, .7, .72]}, {t: 'e', n: '校正', tag: '合格', l1: '溫度探棒三點校正', l2: '週五 · 外校'}]},
  {w: '第 1 週', ic: 'alert', cap: '', cards: [{t: 'e', n: '異常停機', tag: '偏差', bad: 1, l1: '進料閥卡住 42 分鐘', l2: '週一 · 已開 CAPA'}]},
  {w: '第 2–3 週', ic: 'tool', cap: '軸承 ×1', cards: [{t: 'v', n: '稼動率', v: '88.6', u: '%', d: '−4.5', bad: 1, s: [.7, .66, .5, .38, .42, .46, .5]}]},
  {w: '第 1–4 週', ic: 'check', cap: '', cards: [{t: 'e', n: '復機驗證', tag: '通過', l1: '連續三批確認', l2: '週四 · 品保會簽'}]},
  {w: '第 2 週', ic: 'check', cap: '', cards: [{t: 'v', n: '稼動率', v: '94.0', u: '%', d: '+5.4', s: [.4, .48, .58, .66, .72, .76, .8]}]},
  {w: '第 3–4 週', ic: 'tool', n: 1, cap: '', cards: [{t: 'e', n: '季保養', tag: '已完成', l1: '全機清潔、墊片更換', l2: '週六 · 停機 4 小時'}]},
  {w: '第 1–2 週', ic: 'check', cap: '', cards: [{t: 'v', n: '稼動率', v: '94.6', u: '%', d: '+0.6', s: [.6, .64, .7, .68, .74, .78, .82]}]},
  {w: '第 2 週', ic: 'check', n: 3, cap: '', cards: [{t: 'e', n: '年度稽核', tag: '無缺失', l1: '紀錄與校正證書查核', l2: '週三 · 稽核組'}]},
  {w: '預定', ic: 'plan', cap: '', cards: [{t: 'e', n: '校正到期', tag: '待辦', soft: 1, l1: '壓力計、溫度探棒', l2: '預定下旬'}]},
  {w: '預定', ic: 'plan', cap: '', cards: [{t: 'e', n: '年度保養', tag: '待辦', soft: 1, l1: '需排兩天停機', l2: '待確認'}]}
];
const CH_IC = {
  check: '<path d="M4 8.5 7 11.5 12.5 5"/>',
  tool: '<path d="M11 4.6a3.4 3.4 0 0 1-4.5 4.4L4 11.5l.8.8 2.5-2.5a3.4 3.4 0 0 0 4.4-4.5z"/>',
  alert: '<path d="M8 4.4v4.3M8 11.1h.01M8 3 2.9 12h10.2z"/>',
  plan: '<path d="M3.6 4.4h8.8v8H3.6zM3.6 7h8.8M6 3v2.4M10 3v2.4"/>'
};
const chSpark = s => {
  const w = 100, h = 26, p = s.map((v, i) => [i / (s.length - 1) * w, h - 3 - v * (h - 7)]);
  const d = p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="${d} L${w} ${h} L0 ${h}Z"/><path class="ln" d="${d}"/></svg>`;
};
function chCard(c, i){
  if (c.t === 'v') return `<div class="chc chv" style="--i:${i}"><span class="chk"><b>${c.n}</b><i>週趨勢</i></span>
    <span class="chsp">${chSpark(c.s)}<em${c.bad ? ' class="bad"' : ''}>${c.v}<u>${c.u}</u></em></span>
    <span class="chf">平均 ${c.v}${c.u}<i class="${c.bad ? 'bad' : 'ok'}">${c.d}</i></span></div>`;
  return `<div class="chc${c.bad ? ' bad' : ''}${c.soft ? ' soft' : ''}" style="--i:${i}"><span class="chk"><b>${c.n}</b><i class="chg">${c.tag}</i></span>
    <span class="chl">${c.l1}</span><span class="chl dim">${c.l2}</span></div>`;
}
function chCol(m, abs){
  const d = CH_DATA[m], future = m > CH_TODAY;
  return `<div class="chcol${future ? ' fut' : ''}"${abs ? ` style="--i:${abs}"` : ''}>
    <span class="chm"><b>${CH_MON[m]}</b><i>${d.w}</i></span>
    <span class="chseg"><em class="chnode"><svg viewBox="0 0 16 16" aria-hidden="true">${CH_IC[d.ic]}</svg>${d.n ? `<u>${d.n}</u>` : ''}</em>${m === CH_TODAY ? '<b class="chtd">今天</b>' : ''}</span>
    <span class="chdrop"></span>
    ${d.cap ? `<span class="chcap">${d.cap}</span>` : ''}
    ${d.cards.map(chCard).join('')}</div>`;
}
function chHTML(name){
  return `<div class="chx" role="group" aria-label="${name}示範">
    <div class="chh"><small>設備 EQ-204 ／ 2026 年履歷</small><b>這一年發生了什麼</b></div>
    <div class="cht"><div class="chcols"></div></div>
    <div class="chs"><span class="chnow"></span>
      <div class="chtrack" role="slider" tabindex="0" aria-label="時間區間" aria-valuemin="1" aria-valuemax="${12 - CH_SPAN + 1}" aria-valuenow="1">
        ${CH_MON.map((t, i) => `<span class="chtk${i > CH_TODAY ? ' fut' : ''}"><i>${i + 1}</i>${CH_DATA[i].n ? `<u>${CH_DATA[i].n}</u>` : ''}</span>`).join('')}
        <span class="chwin"></span>
      </div></div>
  </div>`;
}
/* 每個示範各自記狀態 */
function chRender(el, anim){
  const cols = el.querySelector('.chcols'), s = el._i;
  cols.innerHTML = [0, 1, 2].map(k => chCol(s + k, anim ? k + 1 : 0)).join('');
  if (anim) { cols.classList.remove('in'); void cols.offsetWidth; cols.classList.add('in'); }
  const win = el.querySelector('.chwin');
  win.style.left = (s / 12 * 100).toFixed(3) + '%';
  el.querySelector('.chnow').textContent = CH_MON[s];
  const tr = el.querySelector('.chtrack');
  tr.setAttribute('aria-valuenow', s + 1);
  tr.setAttribute('aria-valuetext', `${CH_MON[s]} 到 ${CH_MON[s + CH_SPAN - 1]}`);
  el.querySelectorAll('.chtk').forEach((t, i) => t.classList.toggle('on', i >= s && i < s + CH_SPAN));
}
function chGo(el, i, anim){
  i = Math.max(0, Math.min(12 - CH_SPAN, Math.round(i)));
  if (i === el._i) return;
  el._i = i; chRender(el, anim !== false);
}
const chHold = el => { el._hold = performance.now() + 9000; };
function initChs(){
  document.querySelectorAll('.chx').forEach(el => {
    if (el._on) return; el._on = 1; el._i = 0; el._hold = 0;
    chRender(el, false);
    const tr = el.querySelector('.chtrack'), win = el.querySelector('.chwin');
    const at = x => { const r = tr.getBoundingClientRect(); return (x - r.left) / r.width * 12 - CH_SPAN / 2; };
    let drag = 0, off = 0;
    win.addEventListener('pointerdown', e => {
      drag = 1; chHold(el); win.setPointerCapture(e.pointerId); el.classList.add('drag');
      off = el._i - at(e.clientX); e.preventDefault();
    });
    win.addEventListener('pointermove', e => { if (drag) chGo(el, at(e.clientX) + off, false); });
    const end = () => { if (!drag) return; drag = 0; el.classList.remove('drag'); chHold(el); };
    win.addEventListener('pointerup', end); win.addEventListener('pointercancel', end);
    tr.addEventListener('pointerdown', e => { if (drag || e.target.closest('.chwin')) return; chHold(el); chGo(el, at(e.clientX)); });
    tr.addEventListener('keydown', e => {
      const k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (!k) return; e.preventDefault(); chHold(el); chGo(el, el._i + k);
    });
    el._tick = setInterval(() => {
      if (drag || performance.now() < el._hold || !el.isConnected) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      chGo(el, el._i >= 12 - CH_SPAN ? 0 : el._i + 1);
    }, 2600);
  });
}
