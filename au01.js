/* AU-01 斜切布幕登入註冊：一張卡片裝登入和註冊兩個畫面，切換時兩片斜切布幕先蓋住再揭開。
   動效參數照原作（code_and_craft.dev〈Login page Part 3〉）：
   - 布幕一（深綠，樞紐在右下角）：rotate(10deg) skewY(40deg) ⇄ 0，0.95 秒，cubic-bezier(.77,0,.175,1)
   - 布幕二（米白，樞紐在左下角，原本藏在卡片下緣外）：0 ⇄ rotate(-11deg) skewY(-41deg)，同樣 0.95 秒
   - 兩片的延遲對調：去註冊時 一 0.16 秒／二 0.5 秒；回登入時 二 0.14 秒／一 0.52 秒（先蓋住、再揭開）
   - 內容逐項進出：離開 0.045 秒 × 第幾項，進來 0.055 秒 ×（17＋第幾項），各 0.58 秒，位移 115%＋模糊 8px
   .aua 是固定 880×553 的設計畫面（卡片本身 840×510），依容器寬度整層縮放（auFit 設 --s）；太小時（.sm）不能打字，點卡片只切換畫面。
   下面的「管理者看到的」是延伸（原作沒有）：註冊＝送出申請，管理者同意後才能登入。
   沒人操作時自動示範整個流程；碰過之後停下，按「播放示範」重來。資料只在這一頁的記憶體裡，不會存也不會送出。
   對外只有 auHTML() 與 initAus()；外觀在 style.css 的 .aux。 */
const AU_W = 880, AU_H = 553, AU_MIN = 16 / 14.5;
const AU_IC = {
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7.5 12 13l8.5-5.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  off: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path d="M4 4l16 16"/>'
};
const auSvg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${AU_IC[k]}</svg>`;
const auEsc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const auNap = ms => new Promise(r => setTimeout(r, ms));
let auN = 0, auIO = null;

function auHTML(name){
  const id = 'au' + (++auN);
  const fld = (nm, lb, type, k, max) => `<div class="aub an" style="--k:${k}">
      <input id="${id}-${nm}" name="${nm}" type="${type}" placeholder=" " maxlength="${max}" autocomplete="${type === 'password' ? 'new-password' : 'off'}" autocapitalize="off" spellcheck="false">
      <label for="${id}-${nm}">${lb}</label>
      ${type === 'password' ? `<button type="button" class="aueye" data-eye="${nm}" aria-label="顯示密碼" aria-pressed="false">${auSvg('eye')}</button>` : `<span class="auic">${auSvg(type === 'email' ? 'mail' : 'user')}</span>`}
    </div>`;
  return `<div class="aux" role="group" aria-label="${name}示範">
    <div class="aubar"><b>登入與註冊</b><span class="aumode"></span><button type="button" data-bar="demo">▶ 播放示範</button><button type="button" data-bar="full" class="pri">⤢ 放大操作</button></div>
    <div class="auv"><div class="aus"><div class="aua"><div class="aush"><div class="auc">
      <div class="auk1" aria-hidden="true"></div><div class="auk2" aria-hidden="true"></div>
      <section class="auf in" aria-label="登入">
        <span class="auey an" style="--k:0">成員登入</span>
        <h3 class="auti an" style="--k:1">登入</h3>
        <form data-form="in" novalidate>
          ${fld('lu', '帳號', 'text', 2, 24)}${fld('lp', '密碼', 'password', 3, 40)}
          <button type="submit" class="augo an" style="--k:4">登入</button>
          <p class="ausw an" style="--k:5">還沒有帳號？<button type="button" data-sw="1">申請帳號</button></p>
        </form>
      </section>
      <aside class="aui in">
        <span class="aubd an" style="--k:0">內部系統</span>
        <h4 class="augh an" style="--k:1">歡迎<br>回來</h4>
        <p class="aucp an" style="--k:2">很高興再見到你。登入後就能接著上次的進度繼續。</p>
      </aside>
      <section class="auf up" aria-label="註冊" inert>
        <span class="auey an" style="--k:0">新成員</span>
        <h3 class="auti an" style="--k:1">註冊</h3>
        <form data-form="up" novalidate>
          ${fld('ru', '帳號', 'text', 2, 24)}${fld('re', '電子郵件', 'email', 3, 60)}${fld('rp', '密碼', 'password', 4, 40)}
          <button type="submit" class="augo an" style="--k:5">送出申請</button>
          <p class="ausw an" style="--k:6">已經有帳號了？<button type="button" data-sw="0">登入</button></p>
        </form>
      </section>
      <aside class="aui up" aria-hidden="true">
        <span class="aubd an" style="--k:0">內部系統</span>
        <h4 class="augh an" style="--k:1">歡迎加入</h4>
        <p class="aucp an" style="--k:2">資料自己填，送出就好，不用等人幫你設定。管理者同意後就能登入。</p>
      </aside>
    </div></div></div></div>
    <div class="aut" role="status" aria-live="polite"><i aria-hidden="true"></i><span></span></div></div>
    <div class="auadm"><div class="auah"><b>管理者看到的</b><small>延伸，原作沒有這一段</small><span class="aucnt"></span></div><ul class="aul"></ul><p class="auem"></p></div>
  </div>`;
}

/* 切換登入／註冊：只換一個 class，其餘都交給 CSS 的 transition 與延遲 */
function auSet(x, on){
  const S = x._S; S.on = !!on;
  x.querySelector('.auc').classList.toggle('on', S.on);
  x.querySelector('.auf.in').inert = S.on; x.querySelector('.auf.up').inert = !S.on;
  x.querySelector('.aui.in').setAttribute('aria-hidden', String(S.on)); x.querySelector('.aui.up').setAttribute('aria-hidden', String(!S.on));
  auPan(x, true);
}
/* 放大後畫面比螢幕寬時（手機直向），把正在用的那一半捲到中間 */
function auPan(x, smooth){
  const v = x.querySelector('.auv'); if (!x.classList.contains('full') || v.scrollWidth <= v.clientWidth + 1) return;
  const left = (x._S.on ? 656 : 226) * x._s - v.clientWidth / 2;
  v.scrollTo({left: Math.max(0, left), behavior: smooth ? 'smooth' : 'auto'});
}
function auToast(x, msg){
  const t = x.querySelector('.aut'); t.lastElementChild.textContent = msg; t.classList.add('on');
  clearTimeout(x._tt); x._tt = setTimeout(() => t.classList.remove('on'), 3200);
}
function auList(x, fresh){
  const ac = x._S.ac, wait = ac.filter(a => a.st === 'wait').length;
  x.querySelector('.aucnt').textContent = wait ? `待同意 ${wait}` : '沒有待辦';
  x.querySelector('.aucnt').classList.toggle('hot', wait > 0);
  x.querySelector('.auem').textContent = ac.length ? '' : '還沒有人申請。在上面的卡片按「申請帳號」，註冊一個試試。';
  x.querySelector('.aul').innerHTML = ac.map((a, i) => `<li class="${a.st}${a.u === fresh ? ' new' : ''}"><i aria-hidden="true">${auEsc(a.u.slice(0, 1).toUpperCase())}</i><span><b>${auEsc(a.u)}</b><small>${auEsc(a.e)}</small></span>${
    a.st === 'wait' ? `<button type="button" class="ok" data-adm="ok" data-i="${i}">同意</button><button type="button" data-adm="no" data-i="${i}">退回</button>`
      : `<em>${a.st === 'ok' ? '已同意' : '已退回'}</em>`}</li>`).join('');
}
function auAdm(x, i, how){
  const a = x._S.ac[i]; if (!a || a.st !== 'wait') return;
  a.st = how; auList(x);
  auToast(x, how === 'ok' ? `已同意 ${a.u}，現在可以登入了` : `已退回 ${a.u} 的申請`);
}
function auSubmit(x, kind){
  const S = x._S, f = x.querySelector(`[data-form="${kind}"]`), val = n => f.elements[n].value.trim();
  if (kind === 'in') {
    const u = val('lu');
    if (!u || !f.elements.lp.value) return auToast(x, '帳號和密碼都要填');
    const a = S.ac.find(a => a.u.toLowerCase() === u.toLowerCase());
    if (!a) return auToast(x, `找不到「${u}」這個帳號，請先申請`);
    if (a.st === 'wait') return auToast(x, '這個帳號還在等管理者同意');
    if (a.st === 'no') return auToast(x, '這個申請沒有通過，請找管理者');
    auToast(x, `歡迎回來，${a.u}。已登入`); auClear(f); return;
  }
  const u = val('ru'), e = val('re');
  if (!u || !e || !f.elements.rp.value) return auToast(x, '三個欄位都要填');
  if (!/^\S+@\S+\.\S+$/.test(e)) return auToast(x, '電子郵件的格式不對');
  if (S.ac.some(a => a.u.toLowerCase() === u.toLowerCase())) return auToast(x, `「${u}」已經有人申請了`);
  S.ac.unshift({u, e, st: 'wait'}); S.ac.length = Math.min(S.ac.length, 5);   /* 密碼不留，這裡只是示範 */
  auList(x, u); auToast(x, '申請已送出。管理者同意後就能登入'); auClear(f);
  setTimeout(() => { if (x._S === S && S.on) auSet(x, false); }, 700);
}
function auClear(f){
  f.reset();
  f.querySelectorAll('.aueye[aria-pressed="true"]').forEach(b => auEye(f, b));
}
function auEye(root, b){
  const inp = root.querySelector(`[name="${b.dataset.eye}"]`), show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? '隱藏密碼' : '顯示密碼'); b.innerHTML = auSvg(show ? 'off' : 'eye');
}
function auReset(x){
  x._S = {on: false, ac: []};
  x.querySelectorAll('form').forEach(auClear); x.querySelectorAll('.fc, .dn').forEach(n => n.classList.remove('fc', 'dn'));
  x.querySelector('.aut').classList.remove('on'); auSet(x, false); auList(x);
}
function auFit(x){
  const v = x.querySelector('.auv'), full = x.classList.contains('full'); let s = Math.min(1, v.clientWidth / AU_W);
  if (full) s = Math.max(AU_MIN, Math.min(v.clientWidth / AU_W, v.clientHeight / AU_H, 1.6));   /* 放大後字至少 16px，寧可左右捲 */
  x._s = s; x.style.setProperty('--s', s.toFixed(4));
  const sm = !full && s < .62; x.classList.toggle('sm', sm);
  x.querySelector('.aua').inert = sm || x.classList.contains('thumb');
  auPan(x, false);
}
function auFull(x, on){
  if (on) { x._home = document.createComment('au'); x.parentNode.insertBefore(x._home, x); document.body.appendChild(x); x.classList.add('full'); document.documentElement.classList.add('au-lock'); }
  else if (x._home) { x._home.parentNode.insertBefore(x, x._home); x._home.remove(); x._home = null; x.classList.remove('full'); document.documentElement.classList.remove('au-lock'); }
  x.querySelector('[data-bar="full"]').textContent = on ? '✕ 關閉' : '⤢ 放大操作'; auFit(x);
}
/* 自動示範：申請帳號 → 管理者同意 → 登入 */
async function auDemo(x, ok){
  const q = s => x.querySelector(s);
  const type = async (nm, t) => { const i = q(`[name="${nm}"]`), b = i.closest('.aub'); b.classList.add('fc'); for (let n = 1; n <= t.length && ok(); n++) { i.value = t.slice(0, n); await auNap(50); } b.classList.remove('fc'); };
  const press = async s => { const b = q(s); if (!b) return; b.classList.add('dn'); await auNap(280); b.classList.remove('dn'); };
  auReset(x); await auNap(1500); if (!ok()) return;
  auSet(x, true); await auNap(2300); if (!ok()) return;
  await type('ru', 'xiaoan'); await type('re', 'xiaoan@example.com'); await type('rp', 'demo1234'); if (!ok()) return;
  await press('.auf.up .augo'); if (!ok()) return; auSubmit(x, 'up');
  await auNap(3100); if (!ok()) return;
  await press('.aul [data-adm="ok"]'); if (!ok()) return; auAdm(x, 0, 'ok');
  await auNap(1400); if (!ok()) return;
  await type('lu', 'xiaoan'); await type('lp', 'demo1234'); if (!ok()) return;
  await press('.auf.in .augo'); if (!ok()) return; auSubmit(x, 'in');
  await auNap(3400);
}
function initAus(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!auIO && 'IntersectionObserver' in window) auIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .25});
  document.querySelectorAll('.aux:not([data-on])').forEach(x => {
    x.dataset.on = '1'; x._run = 0; x._vis = !auIO; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); auReset(x);
    if (auIO) auIO.observe(x); if ('ResizeObserver' in window) new ResizeObserver(() => auFit(x)).observe(x.querySelector('.auv')); auFit(x);
    const mode = () => { x.querySelector('.aumode').textContent = x._user ? '你操作中' : '自動示範中'; };
    const touch = () => { if (x._user) return; x._user = true; x._run++; x.querySelectorAll('form').forEach(auClear); x.querySelectorAll('.fc, .dn').forEach(n => n.classList.remove('fc', 'dn')); mode(); };
    x.addEventListener('click', ev => {
      if (thumb) { const h = x.closest('[data-id]'); if (h) location.hash = encodeURIComponent(h.dataset.id); return; }
      const bar = ev.target.closest('[data-bar]');
      if (bar) { if (bar.dataset.bar === 'full') { touch(); return auFull(x, !x.classList.contains('full')); } x._user = false; x._run++; mode(); return; }
      const adm = ev.target.closest('[data-adm]'); if (adm) { touch(); return auAdm(x, +adm.dataset.i, adm.dataset.adm); }
      if (x.classList.contains('sm')) { if (ev.target.closest('.auv')) { touch(); auSet(x, !x._S.on); } return; }
      const sw = ev.target.closest('[data-sw]'); if (sw) { touch(); return auSet(x, sw.dataset.sw === '1'); }
      const eye = ev.target.closest('.aueye'); if (eye) { touch(); auEye(x, eye); x.querySelector(`[name="${eye.dataset.eye}"]`).focus(); }
    });
    x.addEventListener('focusin', ev => { if (ev.target.matches('.aub input')) touch(); });
    x.addEventListener('submit', ev => { ev.preventDefault(); touch(); auSubmit(x, ev.target.dataset.form); });
    x.addEventListener('keydown', ev => { if (ev.key === 'Escape' && x.classList.contains('full')) auFull(x, false); });
    mode(); if (still) { x._user = true; mode(); return; }
    const tick = async () => {
      if (!x.isConnected && !x._home) { if (auIO) auIO.unobserve(x); return; }
      if (x._vis && !document.hidden && !x._user && !x.classList.contains('full')) {
        const run = ++x._run, ok = () => run === x._run && !x._user && x.isConnected;
        if (thumb) { await auNap(2600); if (ok()) auSet(x, !x._S.on); } else await auDemo(x, ok);
      }
      setTimeout(tick, 600);
    };
    setTimeout(tick, 500);
  });
}
