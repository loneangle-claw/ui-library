/* 參照與成效：按「參照」＝把代號放進這一批、複製成一句給 Claude 的話，並記一次。
   e.refs 是參照單號清單（不是數字），同步時取聯集，所以兩台裝置和 Claude 各自記也不會重複算或互相蓋掉；
   取消時寫入「!單號」。e.log 由 Claude 在做完後寫：{d 日期, r 結果, at 用在什麼畫面, why 原因, ref 單號}。 */
const LS_BATCH = 'uilib.batch', BATCH_IDLE = 30 * 60e3, USE_START = '2026-12-28', IDLE_DAYS = 90;
const USE_KEEP = ['GL', 'DR'];                                   /* 元件詞典、設計規則是查詢用，不列入淘汰 */
const RESULTS = ['採用', '改過才用', '不適合'];
let batch = {id: '', codes: [], t: 0};                           /* 這個檔比 app.js 先載入，還沒有 jget */
try { Object.assign(batch, JSON.parse(localStorage.getItem(LS_BATCH)) || {}); } catch (_) {}
const ymd = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('');
const refCount = e => { const r = new Set(e.refs || []); return [...r].filter(x => x[0] !== '!' && !r.has('!' + x)).length; };
const mergeRefs = (a, b) => { const s = [...new Set([...(a || []), ...(b || [])])]; return s.length ? s : undefined; };
const resOf = e => RESULTS.map(r => (e.log || []).filter(x => x.r === r).length);
const batchLive = () => batch.codes.length && Date.now() - batch.t < BATCH_IDLE;
const inBatch = e => !!batchLive() && batch.codes.includes(e.code);
const saveBatch = () => jset(LS_BATCH, batch);
function useBtnHTML(e, big){
  const n = refCount(e), on = inBatch(e);
  return `<button type="button" class="${big ? 'btn pri ' : ''}useb" data-act="use" aria-pressed="${on}" aria-label="參照 ${esc(e.code)}，已參照 ${n} 次">${on ? '✓ ' : ''}參照${n ? `<b>${n}</b>` : ''}</button>`;
}
function batchText(){
  const list = batch.codes.map(c => entries.find(x => x.code === c)).filter(Boolean);
  return `參照 UI 靈感庫：${list.map(e => `${e.code} ${e.name}`).join('、')}\n（參照單號 ${batch.id}；做完照 ui-library-data 的 README「參照紀錄」記下結果）`;
}
function copyBatch(msg){
  const t = batchText(), done = () => toast(msg || `已複製 ${batch.codes.length} 款，貼給 Claude`);
  const fail = () => toast('瀏覽器不給複製，請按下方的「複製」再試一次');
  try { navigator.clipboard.writeText(t).then(done, fail); } catch (_) { fail(); }
}
function useTap(e){
  if (!batchLive()) batch = {id: ymd() + '-' + Math.random().toString(36).slice(2, 6), codes: [], t: 0};
  const on = batch.codes.includes(e.code);
  /* 拿掉後同一批又加回來：取消記號可能已經同步出去，沿用舊單號會永遠算 0，所以加一個尾碼 */
  let ref = batch.id; const r = e.refs || [];
  while (r.includes('!' + ref)) ref += 'b';
  batch.codes = on ? batch.codes.filter(c => c !== e.code) : batch.codes.concat(e.code);
  batch.t = Date.now(); saveBatch();
  patch(e.id, {refs: [...new Set(on ? r.concat('!' + ref) : r.concat(ref))]});
  if (on && batch.codes.length) copyBatch(`已拿掉 ${e.code}，這次不算`);
  else if (on) toast(`已拿掉 ${e.code}，這次不算`);
  else copyBatch();
  refreshUse();
}
function refreshUse(){
  document.querySelectorAll('[data-act="use"]').forEach(b => {
    const h = b.closest('[data-id]'), e = h && entries.find(x => x.id === h.dataset.id);
    if (!e) return;
    const n = b.classList.contains('btn') && document.getElementById('usen'); if (n) n.textContent = refCount(e);
    b.outerHTML = useBtnHTML(e, b.classList.contains('btn'));
  });
  renderTray();
}
function renderTray(){
  let el = document.getElementById('usetray');
  if (!el) { el = document.createElement('div'); el.id = 'usetray'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', '這次要參照的'); document.body.appendChild(el);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.t === 'copy') copyBatch();
      else if (b.dataset.t === 'clear') { batch = {id: '', codes: [], t: 0}; saveBatch(); refreshUse(); }
      else { const e = entries.find(x => x.code === b.dataset.c); if (e) useTap(e); }
    }); }
  const live = batchLive(); el.hidden = !live;
  document.body.classList.toggle('has-tray', !!live);
  el.innerHTML = live ? `<div class="utc">${batch.codes.map(c => `<button type="button" class="utx" data-c="${esc(c)}" aria-label="拿掉 ${esc(c)}">${esc(c)}<i>×</i></button>`).join('')}</div>
    <button type="button" class="btn" data-t="clear">換下一批</button><button type="button" class="btn pri" data-t="copy">複製</button>` : '';
}
/* 成效頁：分四堆。規則寫死在這裡，README 的「參照紀錄」要一起改 */
function useGroup(e){
  const [a, b, c] = resOf(e), n = a + b + c;
  if (e.status === '淘汰') return 'out';
  if (n && (b + c) * 2 >= n) return 'fix';
  if (a >= 2) return 'good';
  if (refCount(e) || n) return 'few';
  const from = [String(e.addedAt || ''), USE_START].sort().pop();
  const idle = (Date.now() - new Date(from + 'T00:00:00').getTime()) / 864e5;
  return idle >= IDLE_DAYS && !e.star && e.status !== '想用' && !USE_KEEP.includes(String(e.code).split('-')[0]) ? 'idle' : '';
}
function renderUse(){
  const G = [['good', '好用', '採用兩次以上，海選優先拿來比'], ['fix', '要修', '一半以上改過才用或不適合'],
             ['few', '還在試', '有參照過，結果還不夠多'], ['idle', '可以淘汰', `${IDLE_DAYS} 天沒有參照過`], ['out', '已淘汰', '海選不會再拿出來']];
  const by = {}; entries.forEach(e => { const g = useGroup(e); if (g) (by[g] = by[g] || []).push(e); });
  const start = new Date(USE_START + 'T00:00:00'); start.setDate(start.getDate() + IDLE_DAYS);
  const total = entries.reduce((n, e) => n + refCount(e), 0), logs = entries.reduce((n, e) => n + (e.log || []).length, 0);
  const none = {good: '還沒有採用兩次以上的。', fix: '目前沒有要修的。', few: '還沒有參照過任何一款。',
    idle: Date.now() < start.getTime() ? `${start.getFullYear()}/${start.getMonth() + 1}/${start.getDate()} 起才會列出來，現在資料還不夠。` : '目前沒有。', out: '目前沒有。'};
  const row = (e, g) => { const [a, b, c] = resOf(e), last = (e.log || []).slice(-1)[0];
    return `<li data-id="${esc(e.id)}" style="--h:${hueOf(e)}"><a href="#${encodeURIComponent(e.id)}"><span class="mono">${esc(e.code)}</span><b>${esc(e.name)}</b>${last && last.why ? `<em>${esc(last.at ? last.at + '：' : '')}${esc(last.why)}</em>` : ''}</a>
      <span class="mono unum">參照 ${refCount(e)}${a + b + c ? `<i>/</i>採用 ${a}　改過 ${b}　不適合 ${c}` : ''}</span>
      ${g === 'idle' || g === 'fix' ? '<button type="button" class="btn" data-act="retire">淘汰</button>' : g === 'out' ? '<button type="button" class="btn" data-act="restore">放回來</button>' : ''}</li>`; };
  $('main').innerHTML = `<section class="hero"><a class="mono back" href="#">← 回到範例牆</a><h1>成效</h1>
      <p class="mono stats"><span><b>${total}</b> 次參照</span><span><b>${logs}</b> 筆結果</span></p></section>
    <div class="usewrap">${G.map(([k, t, d]) => { const l = (by[k] || []).sort((x, y) => refCount(y) - refCount(x) || byCode(x, y));
      return `<section><h2>${t}<b class="mono">${l.length}</b></h2><p class="small">${d}</p>${l.length ? `<ol class="usel">${l.map(e => row(e, k)).join('')}</ol>` : `<p class="empty">${none[k]}</p>`}</section>`; }).join('')}</div>`;
}
function useLogHTML(e){
  const l = e.log || [], n = refCount(e); if (!n && !l.length) return '';
  return `<h2 class="mono">參照紀錄<i>/</i><span id="usen">${n}</span> 次</h2>${l.length ? `<ol class="ulog">${l.slice().reverse().map(x => `<li><span class="mono">${esc(x.d)}</span><b>${esc(x.r)}</b><p>${esc([x.at, x.why].filter(Boolean).join('：'))}</p></li>`).join('')}</ol>` : '<p class="small">還沒有結果。</p>'}`;
}
