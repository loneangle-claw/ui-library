/* BT-01 拖放上傳按鈕：一顆膠囊走完整個上傳流程。
   檔案卡飄過來 → 靠近時膠囊變淡綠＋虛線框「放開就上傳」→ 放開後檔案落進膠囊，
   外框在檔案位置鼓起一個小包，小包帶著檔案由左滑到右就是進度，百分比浮在上方（灰 → 琥珀 → 綠）→
   滿了綠色由右往左刷滿 → 雲朵 → 打勾 → 縮成「已上傳」小膠囊並冒泡泡。
   自動循環播放；點一下舞台從頭重播。對外只有 btHTML() 與 initBts()；外觀在 style.css 的 .btx。 */
const BT_TXT = {idle: '把檔案拖到這裡', in: '把檔案拖到這裡', over: '放開就上傳', up: '第三季報告.pdf'};
const BT_SEQ = [['in', 80], ['over', 1000], ['up', 1850], ['fill', 4200], ['cloud', 4620], ['check', 5120], ['done', 5650], ['idle', 7700]];
const btCurve = t => t < .3 ? t * .7 : t < .62 ? .21 + (t - .3) * 1.25 : .61 + (t - .62) * 1.0263;
function btHTML(name){
  return `<div class="btx" role="group" aria-label="${name}示範">
    <div class="bthd"><small>拖放 → 進度 → 完成</small><b>一顆按鈕走完上傳</b></div>
    <button type="button" class="btst" data-s="idle" aria-label="重播上傳示範">
      <span class="btfile" aria-hidden="true"><i></i><i></i><i></i><em>PDF</em></span>
      <span class="btpill">
        <span class="btin"><span class="btfill"></span></span>
        <span class="btlump"><i class="cap"></i><i class="gap"></i><i class="doc"></i><b class="btpc">0%</b></span>
        <span class="btic"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 13V6.5M7.2 9 10 6.2 12.8 9M5 14.5h10"/></svg></span>
        <span class="bttx">${BT_TXT.idle}</span>
        <span class="btend"><svg class="cl" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17.6 9.1 4.5 4.5 0 0 1 17 18zM12 16v-5M9.8 13 12 10.8 14.2 13"/></svg><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17l8.5-9.5"/></svg><b>已上傳</b></span>
      </span>
      <span class="btbub" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
    <small class="btnote">自動播放 · 點一下重播</small>
  </div>`;
}
function btPlay(el){
  const st = el.querySelector('.btst'), tx = el.querySelector('.bttx'), pc = el.querySelector('.btpc'), run = ++el._run;
  const alive = () => run === el._run && el.isConnected;
  const set = s => { st.dataset.s = s; if (BT_TXT[s]) tx.textContent = BT_TXT[s]; };
  const prog = p => { st.style.setProperty('--p', p.toFixed(3)); const n = Math.round(p * 100); pc.textContent = n + '%'; pc.dataset.t = n >= 100 ? 'ok' : n >= 85 ? 'mid' : ''; };
  set('idle'); prog(0);
  BT_SEQ.forEach(([s, t]) => setTimeout(() => {
    if (!alive()) return;
    if (s === 'idle') { const r = el.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight ? (el._wait = setTimeout(() => alive() && btPlay(el), 1200)) : btPlay(el); }
    set(s);
    if (s === 'up') { const t0 = performance.now(), D = 2250;
      const f = now => { if (!alive()) return; const u = Math.min(1, (now - t0) / D); prog(Math.min(1, btCurve(u))); if (u < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f); }
  }, t));
}
function initBts(){
  document.querySelectorAll('.btx').forEach(el => {
    if (el._on) return; el._on = 1; el._run = 0;
    el.querySelector('.btst').addEventListener('click', () => btPlay(el));
    btPlay(el);
  });
}
