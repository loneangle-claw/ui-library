/* SW-07 花瓣放射選單：八瓣圍成一圈，每瓣外層是深色標籤、內層是淺色花瓣；
   指到哪一瓣，那一瓣內外連成一整片淺色並往外長一點，前一瓣慢慢淡掉留下殘影；中心小臉的眼睛跟著游標看。
   選取後下方顯示選了什麼，選單逆時針收回中心，再從正上方順時針一瓣一瓣甩出來。
   可操作：滑過（手機在示範頁可按住拖曳）看亮起、點一瓣選取、點中間的臉開合。
   沒人操作時由假游標自動示範（看得到時才跑）；碰過之後停 9 秒再接手。
   對外只有 rmHTML()、rmTap() 與 initRms()；外觀在 style.css 的 .rmx。 */
const RM_ITEMS = [
  {t: '收件匣', n: 12}, {t: '草稿', n: 3}, {t: '分享', ic: 'share', more: 1}, {t: '留言', n: 5},
  {t: '新增', ic: 'plus', more: 1}, {t: '編輯', ic: 'pen'}, {t: '封存', n: 48}, {t: '刪除', ic: 'trash'}
];
const RM_IC = {
  share: '<path d="M12 15V5M8 8.5 12 5l4 3.5M6 13v5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5"/>',
  plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  pen: '<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>'
};
const RM_HINT = '滑過看亮起 · 點一瓣選取';
const rmWait = ms => new Promise(r => setTimeout(r, ms));
/* 環形扇片：兩側邊線和分隔線平行（各退 d），所以瓣與瓣之間的縫由內到外一樣寬 */
function rmArc(ri, ro, a0, a1, d){
  const P = (r, a) => (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2);
  const bi = Math.asin(d / ri), bo = Math.asin(d / ro);
  return `M${P(ro, a0 + bo)}A${ro} ${ro} 0 0 1 ${P(ro, a1 - bo)}L${P(ri, a1 - bi)}A${ri} ${ri} 0 0 0 ${P(ri, a0 + bi)}Z`;
}
const rmMid = k => (k * 45 - 90) * Math.PI / 180;
function rmHTML(name){
  const H = Math.PI / 8;
  const ws = RM_ITEMS.map((it, k) => {
    const c = rmMid(k), a0 = c - H, a1 = c + H, tx = 73 * Math.cos(c), ty = 73 * Math.sin(c);
    const top = it.n != null
      ? `<text class="n" x="${tx.toFixed(1)}" y="${(ty + 2).toFixed(1)}">${it.n}</text>`
      : `<g class="ic" transform="translate(${tx.toFixed(1)} ${(ty - 4.5).toFixed(1)}) scale(.46) translate(-12 -12)">${RM_IC[it.ic]}</g>`;
    return `<g class="rmw" data-k="${k}" style="--k:${k}"><g class="rmi">
      <path class="rmo" d="${rmArc(53.5, 94.5, a0, a1, 5.25)}"/>
      <path class="rmp" d="${rmArc(31.5, 41.5, a0, a1, 6.25)}"/>
      <path class="rmf" d="${rmArc(31, 99, a0, a1, 5.25)}"/>
      <g class="rmt">${top}<text class="l" x="${tx.toFixed(1)}" y="${(ty + 11).toFixed(1)}">${it.t}${it.more ? ' ›' : ''}</text></g>
    </g></g>`;
  }).join('');
  return `<div class="rmx user" role="group" aria-label="${name}示範">
    <div class="rmhd"><small>八瓣 · 眼睛跟著游標</small><b>指到哪瓣，哪瓣整片亮</b></div>
    <svg class="rmsv" viewBox="-110 -110 220 220" role="img" aria-label="放射選單：${RM_ITEMS.map(i => i.t).join('、')}">
      ${ws}
      <circle class="rmhub" r="24"/>
      <g class="rmface"><circle class="rmring" r="12.5"/><circle class="rmhead" r="12.5"/>
        <g class="rmey"><g class="rmbk"><circle cx="-3.4" r="1.75"/><circle cx="3.4" r="1.75"/></g></g></g>
      <g class="rmcur" aria-hidden="true"><path d="M0 0v13.5l3.7-3.3 2.5 5.6 2.3-1-2.5-5.5h4.9z"/></g>
    </svg>
    <p class="rmst" role="status">${RM_HINT}</p>
  </div>`;
}
const rmSv = x => x.querySelector('.rmsv');
function rmSet(x, i){
  if (x._act === i) return; x._act = i;
  x.querySelectorAll('.rmw').forEach((w, k) => w.classList.toggle('on', k === i));
}
/* 眼睛朝 (ux, uy) 看；座標是 viewBox 單位，中心為 0,0 */
function rmLook(x, ux, uy){
  const d = Math.hypot(ux, uy), m = Math.min(1, d / 42) * 6.4, e = x.querySelector('.rmey');
  e.style.transform = d < .01 ? '' : `translate(${(ux / d * m).toFixed(2)}px,${(uy / d * m).toFixed(2)}px)`;
}
function rmSay(x, s){ x.querySelector('.rmst').innerHTML = s; }
function rmShut(x, shut){
  x.classList.toggle('shut', shut); rmSet(x, -1); if (shut) rmLook(x, 0, 0);
}
/* 選取第 i 瓣：按一下的回饋 → 顯示結果 → 收回 → 重新甩出來 */
function rmPick(x, i){
  const run = ++x._run, live = () => run === x._run && x.isConnected;
  const w = x.querySelectorAll('.rmw')[i];
  rmSet(x, i); w.classList.add('hit'); setTimeout(() => w.classList.remove('hit'), 140);
  rmSay(x, `已選 <b>${RM_ITEMS[i].t}</b>`);
  setTimeout(() => { if (live()) rmShut(x, true); }, 560);
  setTimeout(() => { if (live()) rmShut(x, false); }, 1650);
  setTimeout(() => { if (live()) rmSay(x, RM_HINT); }, 2600);
}
/* 視窗座標換成 viewBox 座標與所在區域：0–7 是哪一瓣，-2 是中間的臉，-1 是外面 */
function rmAt(x, ev){
  const r = rmSv(x).getBoundingClientRect();
  const ux = (ev.clientX - r.left) / r.width * 220 - 110, uy = (ev.clientY - r.top) / r.height * 220 - 110, d = Math.hypot(ux, uy);
  const z = d < 25 ? -2 : d > 106 ? -1 : Math.round(((Math.atan2(uy, ux) * 180 / Math.PI + 450) % 360) / 45) % 8;
  return {ux, uy, z};
}
/* 回傳 true 表示點在示範的選單上（不要進示範頁）；實際動作在指標事件裡做 */
function rmTap(ev){
  const x = ev.target.closest('.rmx');
  return !!(x && ev.target.closest('.rmsv') && rmAt(x, ev).z !== -1);
}
function rmCur(x, ux, uy){ x.querySelector('.rmcur').style.transform = `translate(${ux.toFixed(1)}px,${uy.toFixed(1)}px)`; }
/* 自動示範一輪：假游標繞幾瓣 → 回到正上方點下去 → 收回再甩出來 */
async function rmDemo(x, ok){
  const go = ms => rmWait(ms).then(() => { if (!ok() || !x.isConnected) throw 0; });
  try {
    x.classList.remove('user');
    if (x.classList.contains('shut')) { rmShut(x, false); await go(1000); }
    for (const k of [0, 2, 3, 4, 5, 7, 6, 0]) {
      const c = rmMid(k), ux = 54 * Math.cos(c), uy = 54 * Math.sin(c);
      rmCur(x, ux + 2, uy + 4); await go(250);
      rmSet(x, k); rmLook(x, ux, uy); await go(330);
    }
    await go(350); rmPick(x, 0); await go(1650);
    rmCur(x, 62, 84); await go(1500);
  } catch (_) { if (x.isConnected) x.classList.add('user'); }
}
let rmIO = null;
function initRms(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!rmIO && 'IntersectionObserver' in window) rmIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .4});
  document.querySelectorAll('.rmx:not([data-on])').forEach((x, i) => {
    x.dataset.on = '1'; x._act = -1; x._run = 0; if (rmIO) rmIO.observe(x);
    const sv = rmSv(x);
    const touch = () => { x._user = performance.now(); x.classList.add('user'); };
    const track = ev => {
      const p = rmAt(x, ev); touch();
      if (x.classList.contains('shut')) return p;
      rmSet(x, p.z >= 0 ? p.z : -1); rmLook(x, p.ux, p.uy); return p;
    };
    sv.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || x._down) track(ev); });
    sv.addEventListener('pointerdown', ev => { x._down = true; track(ev); });
    sv.addEventListener('pointerup', ev => {
      if (!x._down) return; x._down = false;
      const p = rmAt(x, ev); touch();
      if (p.z === -2) { x._run++; rmShut(x, !x.classList.contains('shut')); rmSay(x, x.classList.contains('shut') ? '點中間的臉再打開' : RM_HINT); }
      else if (p.z >= 0 && !x.classList.contains('shut')) rmPick(x, p.z);
      else if (ev.pointerType !== 'mouse') { rmSet(x, -1); rmLook(x, 0, 0); }
    });
    const out = () => { x._down = false; if (x.classList.contains('user')) { rmSet(x, -1); rmLook(x, 0, 0); } };
    sv.addEventListener('pointerleave', out); sv.addEventListener('pointercancel', out);
    if (still) return;
    const idle = () => performance.now() - (x._user || -1e9) > 9000;
    const tick = async () => {
      if (!x.isConnected) { if (rmIO) rmIO.unobserve(x); return; }
      if (x._vis && !document.hidden && idle()) await rmDemo(x, idle);
      setTimeout(tick, 700);
    };
    setTimeout(tick, 900 + i * 300);
  });
}
