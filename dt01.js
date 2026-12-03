/* DT-01 十種資料表格：同一份客戶名單，在十種表格做法之間切換——
   批次勾選、展開列、行內編輯、固定表頭、迷你走勢、排序動畫、手機卡片、搜尋標示、熱度圖、密度切換。
   每一種都能直接點（勾選、展開、點儲存格、點欄名排序、點搜尋框換關鍵字、切密度）。
   沒人操作時自己示範並每隔幾秒換下一種，碰過之後停 10 秒再接手。
   對外只有 dtHTML() 與 initDts()；外觀在 style.css 的 .dtx，尺寸用 em。 */
/* 名稱、月費（千）、健康度、狀態、色相、次要資訊 */
const DT_ROWS = [
  ['青山', 12.4, 82, 'on', 24, '12 席'], ['北山', 8.9, 40, 'trial', 205, '5 席'], ['雲杉', 22.0, 95, 'on', 140, '30 席'], ['紅杉', 4.3, 10, 'off', 42, '3 席'],
  ['松嶺', 15.7, 70, 'on', 262, '18 席'], ['晴川', 31.2, 88, 'on', 16, '44 席'], ['海川', 9.6, 35, 'trial', 190, '8 席'], ['楓林', 18.3, 66, 'on', 330, '21 席']
];
const DT_ST = {on: '使用中', trial: '試用', off: '已流失'};
const DT_LAYS = [['bulk', '批次勾選'], ['expand', '展開列'], ['inline', '行內編輯'], ['sticky', '固定表頭'], ['spark', '迷你走勢'],
  ['sort', '排序動畫'], ['cards', '手機卡片'], ['search', '搜尋標示'], ['heat', '熱度圖'], ['dense', '密度切換']];
const DT_Q = ['山', '杉', '川', ''];
const dtAmt = v => '$' + v.toFixed(1) + 'k';
const dtDot = r => `<u class="dtdot" style="--c:${r[4]}"></u>`;
const dtPill = s => `<i class="dtpill ${s}">${DT_ST[s]}</i>`;
const dtRnd = x => { const s = Math.sin(x * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
const dtTone = v => v >= 60 ? 'ok' : v >= 30 ? 'mid' : 'bad';
function dtSpark(i){
  const up = DT_ROWS[i][2] >= 60, n = 9, p = [];
  for (let k = 0; k < n; k++) p.push([k / (n - 1) * 60, 9 + (dtRnd(i * 7 + k) - .5) * 11 + (up ? -1 : 1) * (k - 4) * .9]);
  return `<svg class="dtsp ${up ? 'up' : 'dn'}" viewBox="0 0 60 18" aria-hidden="true"><path d="${p.map((q, k) => (k ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ')}"/></svg>`;
}
const DT_BUILD = {
  bulk: el => DT_ROWS.map((r, i) => `<div class="dtr${el._sel.has(i) ? ' sel' : ''}" data-ck="${i}" style="--i:${i}"><i class="dtcb"></i>${dtDot(r)}<b>${r[0]}</b><span class="dtv">${dtAmt(r[1])}</span></div>`).join('')
    + `<div class="dtbar${el._sel.size ? ' on' : ''}"><b>已選 ${el._sel.size} 筆</b><span>匯出</span><span class="del">刪除</span></div>`,
  expand: el => DT_ROWS.slice(0, 6).map((r, i) => `<div class="dtr${el._open === i ? ' open' : ''}" data-ex="${i}" style="--i:${i}"><i class="dtch">›</i><b>${r[0]}</b><span class="dtv">${dtAmt(r[1])}</span></div>
    <div class="dtdet${el._open === i ? ' open' : ''}"><div><small>聯絡人</small><b>${r[0]}採購 · ${r[5]}</b><small>用量</small><span class="dtbr ${dtTone(r[2])}"><i style="width:${r[2]}%"></i></span><em>開啟</em></div></div>`).join(''),
  inline: el => `<div class="dth"><span>名稱</span><span>月費</span><span>狀態</span></div>` + DT_ROWS.slice(0, 7).map((r, i) => `<div class="dtr c3" style="--i:${i}"><b>${r[0]}</b><span class="dtcell" data-ed="${i}">${dtAmt(el._amt[i])}</span>${dtPill(r[3])}</div>`).join(''),
  sticky: () => `<div class="dtsc"><div class="dth stk"><span>客戶</span><span>健康度</span></div>${DT_ROWS.concat(DT_ROWS).map((r, i) => `<div class="dtr c2" style="--i:${Math.min(i, 8)}">${dtDot(r)}<b>${r[0]}</b><span class="dtbr ${dtTone(r[2])}"><i style="width:${r[2]}%"></i></span><small>${r[2]}%</small></div>`).join('')}</div>`,
  spark: () => DT_ROWS.map((r, i) => `<div class="dtr dk" style="--i:${i}"><span class="dtnm"><b>${r[0]}</b><small>${r[5]}</small></span>${dtSpark(i)}<span class="dtv">${dtAmt(r[1])}</span></div>`).join(''),
  sort: el => `<div class="dth"><span>名稱</span><button type="button" class="dtsb" data-sort>月費 <i>${el._sort > 0 ? '↓' : el._sort < 0 ? '↑' : '↕'}</i></button></div><div class="dtab">${DT_ROWS.map((r, i) => `<div class="dtr abs" data-row="${i}"><b>${r[0]}</b><span class="dtv">${dtAmt(r[1])}</span>${dtDot(r)}</div>`).join('')}</div>`,
  cards: () => DT_ROWS.slice(0, 4).map((r, i) => `<div class="dtcard" style="--i:${i}"><span class="dtct">${dtDot(r)}<b>${r[0]}</b>${dtPill(r[3])}</span><span class="dtcf"><span><small>月費</small><b>${dtAmt(r[1])}</b></span><span><small>席次</small><b>${r[5]}</b></span><span><small>健康度</small><b>${r[2]}%</b></span></span></div>`).join(''),
  search: el => {
    const q = DT_Q[el._q], hit = DT_ROWS.filter(r => !q || r[0].includes(q));
    return `<button type="button" class="dtq" data-q><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2 13.5 13.5"/></svg><span>${q || '<i>搜尋客戶</i>'}</span><u></u></button>`
      + hit.map((r, i) => `<div class="dtr" style="--i:${i}"><b>${q ? r[0].replace(q, `<mark>${q}</mark>`) : r[0]}</b><span class="dtv">${dtAmt(r[1])}</span></div>`).join('')
      + `<div class="dtfoot"><span>${hit.length} 筆結果</span></div>`;
  },
  heat: () => `<div class="dthm hd"><span></span>${['一', '二', '三', '四', '五', '六', '日'].map(d => `<i>${d}</i>`).join('')}</div>` + DT_ROWS.map((r, i) => `<div class="dthm" style="--i:${i}"><b>${r[0]}</b>${[0, 1, 2, 3, 4, 5, 6].map(k => `<u style="--o:${(.14 + dtRnd(i * 11 + k * 3) * (k > 4 ? .3 : .86)).toFixed(2)}"></u>`).join('')}</div>`).join(''),
  dense: el => `<div class="dttg"><button type="button" data-dn="0"${el._tight ? '' : ' aria-pressed="true"'}>寬鬆</button><button type="button" data-dn="1"${el._tight ? ' aria-pressed="true"' : ''}>緊湊</button></div>
    <div class="dtdn${el._tight ? ' tight' : ''}">${DT_ROWS.map((r, i) => `<div class="dtr" style="--i:${i}"><b>${r[0]}</b><span class="dtv">${dtAmt(r[1])}</span></div>`).join('')}</div>
    <div class="dtfoot"><span>1–8 / 48</span><span class="dtpg"><i>‹</i><i class="on">1</i><i>2</i><i>3</i><i>›</i></span></div>`
};
function dtHTML(name){
  return `<div class="dtx" role="group" aria-label="${name}示範">
    <div class="dthd"><small>同一份名單 ／ 10 種表格</small><b>表格不只一種長相</b></div>
    <div class="dtp"><b class="dtt"></b><div class="dtw"></div></div>
    <div class="dtl" role="tablist" aria-label="表格做法">${DT_LAYS.map((l, i) => `<button type="button" class="dtb" role="tab" data-dt="${i}"><i>${String(i + 1).padStart(2, '0')}</i><span>${l[1]}</span></button>`).join('')}</div>
  </div>`;
}
function dtPlace(el){
  const order = DT_ROWS.map((r, i) => i);
  if (el._sort) order.sort((a, b) => (DT_ROWS[b][1] - DT_ROWS[a][1]) * el._sort);
  order.forEach((i, rank) => { const r = el.querySelector(`[data-row="${i}"]`); if (r) r.style.top = (rank * 2.25) + 'em'; });
  const ic = el.querySelector('.dtsb i'); if (ic) ic.textContent = el._sort > 0 ? '↓' : el._sort < 0 ? '↑' : '↕';
}
function dtDraw(el, anim){
  const k = DT_LAYS[el._n][0], w = el.querySelector('.dtw');
  w.className = 'dtw k-' + k;
  w.innerHTML = DT_BUILD[k](el);
  if (anim) { void w.offsetWidth; w.classList.add('in'); }
  if (k === 'sort') dtPlace(el);
}
function dtShow(el, n){
  el._n = (n + DT_LAYS.length) % DT_LAYS.length;
  const k = DT_LAYS[el._n][0];
  el._sel = new Set([0, 1, 2, 3]); el._open = -1; el._sort = 0; el._q = 3; el._tight = 0; el._amt = DT_ROWS.map(r => r[1]); el._a = 0;
  el.querySelector('.dtt').textContent = k === 'heat' ? '每週用量' : '客戶';
  el.querySelector('.dtp').classList.toggle('dark', k === 'spark');
  dtDraw(el, true);
  el.querySelectorAll('.dtb').forEach((b, i) => b.setAttribute('aria-selected', i === el._n));
}
function dtEdit(el, i){
  const c = el.querySelector(`[data-ed="${i}"]`); if (!c || c.classList.contains('ed')) return;
  c.classList.add('ed');
  setTimeout(() => { if (!c.isConnected) return;
    el._amt[i] = +(el._amt[i] + 1.5 + dtRnd(el._amt[i]) * 4).toFixed(1); c.textContent = dtAmt(el._amt[i]);
    setTimeout(() => { if (!c.isConnected) return; c.classList.remove('ed'); c.classList.add('ok'); setTimeout(() => c.classList.remove('ok'), 700); }, 520);
  }, 620);
}
/* 沒人操作時每種做法自己示範一下；回傳 true 表示這一拍用掉了 */
function dtAct(el){
  const k = DT_LAYS[el._n][0], a = el._a++;
  if (k === 'bulk' && a < 2) { const i = a ? 5 : 4; el._sel.add(i); dtDraw(el); return true; }
  if (k === 'expand' && a < 2) { el._open = a ? 3 : 1; dtDraw(el); return true; }
  if (k === 'inline' && a < 2) { dtEdit(el, a ? 4 : 2); return true; }
  if (k === 'sticky' && a < 2) { const s = el.querySelector('.dtsc'); s.scrollTo({top: a ? 0 : s.scrollHeight, behavior: 'smooth'}); return true; }
  if (k === 'sort' && a < 2) { el._sort = a ? -1 : 1; dtPlace(el); return true; }
  if (k === 'search' && a < 3) { el._q = a; dtDraw(el); return true; }
  if (k === 'dense' && a < 2) { el._tight = a ? 0 : 1; dtDraw(el); return true; }
  return false;
}
const dtHold = el => { el._hold = performance.now() + 10000; };
function initDts(){
  document.querySelectorAll('.dtx').forEach(el => {
    if (el._on) return; el._on = 1; el._hold = 0;
    dtShow(el, 0);
    el.addEventListener('click', ev => {
      const t = ev.target, b = t.closest('.dtb');
      if (b) { dtHold(el); dtShow(el, +b.dataset.dt); return; }
      const ck = t.closest('[data-ck]'), ex = t.closest('[data-ex]'), ed = t.closest('[data-ed]'), dn = t.closest('[data-dn]');
      if (ck) { const i = +ck.dataset.ck; el._sel.has(i) ? el._sel.delete(i) : el._sel.add(i); dtDraw(el); }
      else if (ex) { const i = +ex.dataset.ex; el._open = el._open === i ? -1 : i; dtDraw(el); }
      else if (ed) dtEdit(el, +ed.dataset.ed);
      else if (t.closest('[data-sort]')) { el._sort = el._sort > 0 ? -1 : 1; dtPlace(el); }
      else if (t.closest('[data-q]')) { el._q = (el._q + 1) % DT_Q.length; dtDraw(el); }
      else if (dn) { el._tight = +dn.dataset.dn; dtDraw(el); }
      else return;
      dtHold(el);
    });
    el._tick = setInterval(() => {
      if (!el.isConnected || performance.now() < el._hold) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (!dtAct(el)) dtShow(el, el._n + 1);
    }, 1700);
  });
}
