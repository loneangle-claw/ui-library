/* CD-02 十種卡片版面：同一批六筆內容，在十種排法之間切換——
   均等網格、Bento、清單、瀑布流、滑卡、主打、玻璃、展開、圖示、窺視輪播。
   換版面時標題先換、卡片交錯淡入上移；滑卡會自己發牌、窺視輪播會自己走、展開卡可以點開點收。
   沒人操作時每 2.4 秒換下一種版面，碰過之後停 10 秒再接手。
   對外只有 ceHTML() 與 initCes()；外觀在 style.css 的 .cex，尺寸用 em。 */
const CE_ITEMS = [
  ['晨光', 24], ['海灣', 205], ['森徑', 140], ['炭橙', 16], ['夜域', 258], ['花綻', 330]
];
const CE_FN = [
  ['分析', 262, 'M5 15V9M9.5 15V5M14 15v-8'], ['收件匣', 188, 'M3 5h14v10H3zM3 6l7 5 7-5'],
  ['評價', 38, 'M10 3.5l2 4.2 4.5.6-3.3 3.2.8 4.5L10 13.8 5.9 16l.8-4.5L3.4 8.3l4.6-.6z'],
  ['自動化', 148, 'M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M10 2v2M10 16v2M2 10h2M16 10h2M4.8 4.8l1.5 1.5M13.7 13.7l1.5 1.5M15.2 4.8l-1.5 1.5M6.3 13.7l-1.5 1.5'],
  ['權限', 354, 'M6 9V6.5a4 4 0 0 1 8 0V9M4.5 9h11v7h-11z'], ['檔案', 218, 'M3 5.5h5l1.5 2H17V15H3z']
];
const CE_LAYS = [
  ['grid', '均等網格'], ['bento', 'Bento'], ['list', '清單卡'], ['mason', '瀑布流'], ['swipe', '滑卡'],
  ['feat', '主打'], ['glass', '玻璃卡'], ['expand', '展開卡'], ['icon', '圖示卡'], ['peek', '窺視輪播']
];
const ceArt = (i, cls) => `<span class="cea ${cls || ''}" style="--c:${CE_ITEMS[i][1]}"><u></u></span>`;
const ceLn = n => `<span class="cen"></span>`.repeat(n);
/* 每種版面自己的內容 */
const CE_BUILD = {
  grid: () => CE_ITEMS.map((t, i) => `<div class="cec" style="--i:${i}">${ceArt(i)}<b>${t[0]}</b>${ceLn(1)}</div>`).join(''),
  bento: () => [0, 1, 2, 3, 4].map((i, k) => `<div class="cec fill b${k}" style="--i:${k}">${ceArt(i, 'full')}<b>${CE_ITEMS[i][0]}</b></div>`).join(''),
  list: () => CE_ITEMS.map((t, i) => `<div class="cec row" style="--i:${i}">${ceArt(i, 'sq')}<span class="cetx"><b>${t[0]}</b>${ceLn(2)}</span><i class="cearr" style="--c:${t[1]}">→</i></div>`).join(''),
  mason: () => [[[0, 1], [2, 2], [4, 1]], [[1, 3], [3, 1], [5, 2]]].map(col => `<div class="cecol">${col.map(([i, h]) => `<div class="cec art h${h}" style="--i:${i}">${ceArt(i)}</div>`).join('')}</div>`).join(''),
  swipe: () => `<div class="cedeck"><span class="cesh s2"></span><span class="cesh s1"></span>
    <div class="cec tp" data-top>${ceArt(0, 'tall')}<b>${CE_ITEMS[0][0]}</b><small>往右滑收藏</small></div></div>`,
  feat: () => `<div class="cec fill hero" style="--i:0">${ceArt(1, 'full')}<em class="cebadge">主打</em><b>${CE_ITEMS[1][0]}改版</b></div>
    <div class="cesub">${[2, 3, 4, 5].map((i, k) => `<div class="cec" style="--i:${k + 1}">${ceArt(i)}<b>${CE_ITEMS[i][0]}</b>${ceLn(1)}</div>`).join('')}</div>`,
  glass: () => CE_FN.slice(0, 4).map((f, i) => `<div class="cec gl" style="--i:${i}"><span class="ceic" style="--c:${f[1]}"><svg viewBox="0 0 20 20"><path d="${f[2]}"/></svg></span><b>${f[0]}</b>${ceLn(2)}<em>${['$48k', '12', '28', '開'][i]}</em></div>`).join(''),
  expand: () => [0, 1, 2, 3].map(i => `<div class="cec ex" data-ex="${i}" style="--i:${i}">${ceArt(i)}<b>${CE_ITEMS[i][0]}</b>${ceLn(1)}</div>`).join(''),
  icon: () => CE_FN.map((f, i) => `<div class="cec" style="--i:${i}"><span class="ceic sq" style="--c:${f[1]}"><svg viewBox="0 0 20 20"><path d="${f[2]}"/></svg></span><b>${f[0]}</b>${ceLn(2)}<i class="cemore" style="--c:${f[1]}">了解更多 →</i></div>`).join(''),
  peek: () => `<div class="cetrack">${CE_ITEMS.map((t, i) => `<div class="cec pk" data-pk="${i}">${ceArt(i, 'full tall')}<b>${t[0]}</b>${ceLn(1)}</div>`).join('')}</div>`
};
function ceHTML(name){
  return `<div class="cex" role="group" aria-label="${name}示範">
    <div class="ceh"><small>同一批內容 ／ 10 種排法</small><b>換個排法就是另一個產品</b></div>
    <div class="cep"><b class="cet"></b><div class="cew"></div></div>
    <div class="cel" role="tablist" aria-label="版面">${CE_LAYS.map((l, i) => `<button type="button" class="ceb" role="tab" data-ce="${i}"><i>${String(i + 1).padStart(2, '0')}</i><span>${l[1]}</span></button>`).join('')}</div>
  </div>`;
}
function cePeek(el, k){
  const tr = el.querySelector('.cetrack'); if (!tr) return;
  const n = CE_ITEMS.length; el._k = (k + n) % n;
  tr.querySelectorAll('.cec').forEach((c, i) => {
    let d = i - el._k; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    const a = Math.min(2, Math.abs(d));
    c.style.translate = (d * 68) + '% 0';
    c.style.scale = (1 - a * .1).toFixed(2);
    c.style.opacity = a > 1.5 ? 0 : (1 - a * .35).toFixed(2);
    c.style.zIndex = 5 - a;
  });
}
function ceSwipe(el){
  const t = el.querySelector('[data-top]'); if (!t) return;
  t.classList.add('go');
  setTimeout(() => {
    if (!t.isConnected) return;
    el._s = (el._s + 1) % CE_ITEMS.length;
    const a = t.querySelector('.cea'), b = t.querySelector('b');
    a.style.setProperty('--c', CE_ITEMS[el._s][1]); b.textContent = CE_ITEMS[el._s][0];
    t.classList.remove('go'); void t.offsetWidth; t.classList.add('back');
    setTimeout(() => t.classList.remove('back'), 340);
  }, 360);
}
function ceShow(el, n){
  el._n = (n + CE_LAYS.length) % CE_LAYS.length;
  const [k, label] = CE_LAYS[el._n], w = el.querySelector('.cew');
  el.querySelector('.cet').textContent = label;
  w.className = 'cew k-' + k;
  w.innerHTML = CE_BUILD[k]();
  void w.offsetWidth; w.classList.add('in');
  el.querySelectorAll('.ceb').forEach((b, i) => b.setAttribute('aria-selected', i === el._n));
  el._s = 0;
  if (k === 'peek') { el._k = 0; cePeek(el, 0); }
}
const ceHold = el => { el._hold = performance.now() + 10000; };
function initCes(){
  document.querySelectorAll('.cex').forEach(el => {
    if (el._on) return; el._on = 1; el._n = 0; el._hold = 0; el._s = 0; el._t = 0;
    ceShow(el, 0);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('.ceb');
      if (b) { ceHold(el); ceShow(el, +b.dataset.ce); return; }
      const ex = ev.target.closest('.ex');
      if (ex) { ceHold(el); const w = ex.parentElement, on = ex.classList.contains('on');
        w.querySelectorAll('.ex').forEach(c => c.classList.remove('on'));
        w.classList.toggle('open', !on); if (!on) ex.classList.add('on'); return; }
      const pk = ev.target.closest('.pk');
      if (pk) { ceHold(el); cePeek(el, +pk.dataset.pk); }
    });
    el._tick = setInterval(() => {
      if (!el.isConnected) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const k = CE_LAYS[el._n][0];
      if (performance.now() < el._hold) { if (k === 'swipe') ceSwipe(el); else if (k === 'peek') cePeek(el, el._k + 1); return; }
      el._t++;
      if (k === 'swipe' && el._t % 3) return ceSwipe(el);
      if (k === 'peek' && el._t % 3) return cePeek(el, el._k + 1);
      ceShow(el, el._n + 1);
    }, 2400);
  });
}
