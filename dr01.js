/* DR-01 UI 底層規則 13 條：上方分頁：預設「13 條開關」，第二頁「原片逐條講解」（dr01v.js，照原片的 36 秒五段特寫，切過去才開始播）。開關模式是同一個小儀表板，13 條規則各有一顆開關，逐條套用就能看到每條改了什麼。
   狀態只有一組：x._S.on（已套用的規則 id），ruSync 把它寫成 .rux 上的 r-s1 … r-c8 類別；外觀差異全部在 style.css 的 .rux（用變數覆寫）。
   沒人操作時自動示範：從全關開始，每 1.5 秒套一條，全開後停 5 秒再重來；點過之後停 9 秒再接手。
   規則的正本在 ui-foundation-rules 技能，這裡只是給人看的示範，改規則時先改技能。
   對外：ruHTML(name)、initRus()（自己處理點擊）。 */
const RU = [
  ['s1', '同心圓角', '內圓角 = 外圓角 − 內距。20 − 12 = 8，看清單列的轉角。'],
  ['s2', '4 點間距', '間距只用 4、8、12、16、24…，同一層級用同一個值。'],
  ['s3', '三層陰影', '環境、接觸、邊緣亮線三層一起疊，不用一層大黑影。'],
  ['s4', '表面層級', '卡片裡的分區再換一階深淺，浮起的數字框最靠近你。'],
  ['s5', '60:30:10', '背景 60、卡片 30、強調色 10。數字不必上色。'],
  ['c1', '帶色中性灰', '灰色摻一點主色，不用純灰。看背景與側欄。'],
  ['c2', '單一色溫', '灰色全偏冷或全偏暖。冷底不放米色卡片。'],
  ['c3', '用底色不用框線', '區塊靠底色深淺分開，拿掉外框與分隔線。'],
  ['c4', '飽和度是預算', '只有最重要的「開始簽核」用鮮豔實色，其他退成淡底。'],
  ['c5', '替細節上色', '錯誤訊息只有圖示是紅的，不是整張紅卡。'],
  ['c6', '重複主色', '選中的導覽、主要按鈕、圖表重點用同一個主色。'],
  ['c7', '同色同義', '紅色代表刪除，「新」就不能也用紅。'],
  ['c8', '色相協調', '長條用主色的鄰近色，要跳出來的那根用對比色。'],
];
let ruIO = null;

function ruHTML(name){
  const row = (t, tag) => `<div class="rurow"><span>${t}</span>${tag ? '<em class="runew">新</em>' : ''}<span class="rudel">刪除</span></div>`;
  return `<div class="rux" role="group" aria-label="${name}">
    <div class="rutabs"><button type="button" data-tab="ru" class="on">13 條開關</button><button type="button" data-tab="rv">原片逐條講解</button></div>
    ${rvHTML()}
    <div class="ruapp" role="img" aria-label="品質總覽示範畫面，外觀隨下方規則開關改變">
      <div class="runav"><i class="rulogo"></i><i class="ruon"></i><i></i><i></i><i></i></div>
      <div class="rumain">
        <div class="rutwo">
          <div class="rucard"><small>完成批次</small><b class="runum rua">1,284</b><em class="ruup">+12%</em></div>
          <div class="rucard"><small>待簽核</small><b class="runum rub">42</b><div class="rubtns"><span class="rupri">開始簽核</span><span class="rusec">匯出</span></div></div>
        </div>
        <div class="rucard ruchart"><small>近六週檢驗件數</small><div class="rubars">${[45, 70, 58, 92, 66, 80].map((h, i) => `<i class="rub${i + 1}" style="height:${h}%"></i>`).join('')}</div><span class="rutip">第 4 週 <b>312</b></span></div>
        <div class="rucard rualert"><i class="ruic">!</i><div><b>校正逾期</b><small>天平 B-07 已超過期限 3 天</small></div></div>
        <div class="rucard rulist"><div class="rurows">${row('清潔確效報告', 1)}${row('純水取樣紀錄')}${row('更衣作業程序')}</div></div>
      </div>
    </div>
    <div class="rubar">
      <p class="rucap" aria-live="off"><b></b><span></span></p>
      <div class="ruacts"><button type="button" data-ru="all">全部套用</button><button type="button" data-ru="none">全部取消</button><button type="button" data-ru="dark" aria-pressed="false">深色</button><button type="button" data-ru="auto" aria-pressed="true">自動示範</button></div>
      <div class="ruchips">${RU.map(r => `<button type="button" data-rule="${r[0]}" aria-pressed="false"><i>${r[0].toUpperCase()}</i>${r[1]}</button>`).join('')}</div>
    </div>
  </div>`;
}

function initRus(){
  if (!ruIO && 'IntersectionObserver' in window) ruIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .05});
  document.querySelectorAll('.rux:not([data-on])').forEach(x => {
    x.dataset.on = '1'; x._vis = !ruIO; x.classList.toggle('thumb', !!x.closest('.card'));
    if (ruIO) ruIO.observe(x);
    if (x.classList.contains('thumb')) x.classList.remove('rv-on'); else if (typeof rvInit === 'function') rvInit(x);
    const S = x._S = {on: new Set(), cur: null, auto: !matchMedia('(prefers-reduced-motion: reduce)').matches, at: performance.now(), wait: 1200};
    if (!S.auto) RU.forEach(r => S.on.add(r[0]));
    const sync = () => {
      RU.forEach(r => x.classList.toggle('r-' + r[0], S.on.has(r[0])));
      x.querySelectorAll('[data-rule]').forEach(b => { b.setAttribute('aria-pressed', S.on.has(b.dataset.rule)); b.classList.toggle('cur', b.dataset.rule === S.cur); });
      const r = RU.find(q => q[0] === S.cur), n = S.on.size;
      x.querySelector('.rucap b').textContent = r ? `${r[0].toUpperCase()} ${r[1]}${S.on.has(r[0]) ? '' : '（已取消）'}` : n ? '13 條都套用了' : '一條都沒套用';
      x.querySelector('.rucap span').textContent = r ? r[2] : n ? '元件完全一樣，只是算法不同。' : '同樣的元件，還沒有規則。';
      x.querySelector('[data-ru="auto"]').setAttribute('aria-pressed', S.auto);
    };
    x.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b || x.classList.contains('thumb') || b.closest('.rvx')) return;
      if (b.dataset.tab) { x.classList.toggle('rv-on', b.dataset.tab === 'rv'); x.querySelectorAll('.rutabs button').forEach(z => z.classList.toggle('on', z === b)); if (b.dataset.tab === 'rv') { const c0 = x.querySelector('.rvchs button'); if (c0) c0.click(); } return; }
      S.at = performance.now(); S.wait = 9000;
      if (b.dataset.rule) { const k = b.dataset.rule; S.on.has(k) ? S.on.delete(k) : S.on.add(k); S.cur = k; }
      else if (b.dataset.ru === 'all') { RU.forEach(r => S.on.add(r[0])); S.cur = null; }
      else if (b.dataset.ru === 'none') { S.on.clear(); S.cur = null; }
      else if (b.dataset.ru === 'dark') b.setAttribute('aria-pressed', x.classList.toggle('rudark'));
      else if (b.dataset.ru === 'auto') { S.auto = !S.auto; S.wait = 300; }
      sync();
    });
    const iv = setInterval(() => {
      if (!x.isConnected) { clearInterval(iv); if (ruIO) ruIO.unobserve(x); return; }
      const t = performance.now(); if (!S.auto || !x._vis || t - S.at < S.wait) return;
      S.at = t; S.wait = 1500;
      const nx = RU.find(r => !S.on.has(r[0]));
      if (nx) { S.on.add(nx[0]); S.cur = nx[0]; }
      else if (S.cur) { S.cur = null; S.wait = 5000; }
      else S.on.clear();
      sync();
    }, 150);
    sync();
  });
}
