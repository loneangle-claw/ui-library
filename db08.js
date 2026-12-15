/* DB-08 可換主題與選單的 CRM 後台（原片：2f.glass〈The menu that adapts〉）
   一個 CRM 後台，右上角彩色圓鈕打開「設定小面板」：WORKSPACE THEME 10 種寶石配色（2 欄卡片）、
   APPEARANCE 深／淺色、NAVIGATION 側邊欄／浮動選單列（Floating dock）。
   側邊欄可收成 54px 圖示軌或展開 196px（分 OVERVIEW / CRM / SYSTEM 三段，數字徽章），
   左上 logo／工作區名稱點開是另一個主題清單。選 Floating dock 時側邊欄滑出左邊、
   底部升起一條白色膠囊選單，選中的黑色膠囊換頁時會「伸長再收回」（前緣快、後緣慢的彈簧）。
   換頁：內容模糊淡出 → 空白 → 模糊淡入，數字從 0 數上去、進度條長出、漏斗與折線畫出。
   頁面：Home（漏斗、AI 指令列、11 月目標 + 熱度月曆可懸停）、Dashboard（Performance）、
   Conversations（收件匣 + 對話）、Contacts、Deals（看板）、Calendar、Reports，以及系統頁。
   畫面以 600×690 的設計尺寸排版，整塊用 --s 等比縮放。自動示範照原片順序操作，一碰就停、閒置 16 秒再播。
   對外：tmHTML(name)、initTms()；BN-12 的獨立底部選單：dkHTML(name)、initDks()。外觀在 style.css 的 .tmx / .dkx。 */
const TM = {W: 600, H: 690};
const TM_TH = [
  ['sapphire', 'Sapphire', 'Deep blue', '#3b57f5', 'Team plan'],
  ['emerald', 'Emerald', 'Vivid green', '#1fc48d', 'Starter plan'],
  ['rubellite', 'Rubellite', 'Intense pink', '#e8357f', 'Business plan'],
  ['topaz', 'Topaz', 'Imperial orange', '#f26a28', 'Team plan'],
  ['amethyst', 'Amethyst', 'Violet', '#8b6cf6', 'Business plan'],
  ['aquamarine', 'Aquamarine', 'Light blue', '#52c4f2', 'Enterprise plan'],
  ['peridot', 'Peridot', 'Lime green', '#d9f04c', 'Starter plan'],
  ['tourmaline', 'Tourmaline', 'Teal', '#13777d', 'Business plan'],
  ['onyx', 'Onyx', 'Black and ivory', '#1b1a18', 'Enterprise plan'],
  ['diamond', 'Diamond', 'White and sparkle', '#111214', 'Enterprise plan']
];
const tmCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tmHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tmMix = (a, b, t) => { const A = tmHex(a), B = tmHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const tmLum = h => { const [r, g, b] = tmHex(h).map(v => { v /= 255; return v < .04 ? v / 12.9 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
function tmHue(hex){
  const [r, g, b] = tmHex(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h;
}
/* 主題 → CSS 變數 */
function tmVars(key, dark){
  const T = TM_TH.find(t => t[0] === key) || TM_TH[9], mono = key === 'onyx' || key === 'diamond';
  const h = Math.round(tmHue(T[3])), V = {};
  let ac = T[3];
  if (dark){
    if (key === 'diamond') ac = '#f4f4f5'; else if (key === 'onyx') ac = '#efe8d6';
    const s = mono ? 0 : (key === 'peridot' ? 38 : 52);
    V['--bg'] = mono ? (key === 'onyx' ? '#12110e' : '#0c0c0e') : `hsl(${h} ${s}% 7%)`;
    V['--glow'] = mono ? 'rgba(255,255,255,.05)' : `hsl(${h} ${s + 10}% 32% / .5)`;
    V['--pn'] = mono ? (key === 'onyx' ? 'rgba(40,37,31,.72)' : 'rgba(30,30,34,.7)') : `hsl(${h} ${s - 8}% 12% / .78)`;
    V['--cd'] = mono ? 'rgba(255,255,255,.035)' : `hsl(${h} ${s - 10}% 60% / .055)`;
    V['--cd2'] = mono ? 'rgba(255,255,255,.06)' : `hsl(${h} ${s - 10}% 60% / .09)`;
    V['--bd'] = 'rgba(255,255,255,.09)';
    V['--tx'] = '#f3f3f6'; V['--mu'] = mono ? 'rgba(235,235,240,.55)' : `hsl(${h} 25% 86% / .6)`;
    V['--fl'] = 'rgba(255,255,255,.07)'; V['--fl2'] = 'rgba(255,255,255,.12)';
    V['--sh'] = '0 10px 30px -12px rgba(0,0,0,.6)';
    V['--dock'] = mono ? 'rgba(34,34,38,.82)' : `hsl(${h} ${s - 12}% 15% / .82)`;
    V['--hot'] = mono ? 'rgba(255,255,255,.2)' : `hsl(${h} 70% 62% / .9)`;
  } else {
    const s = mono ? 0 : 22;
    V['--bg'] = mono ? (key === 'onyx' ? '#ebe8e1' : '#e9eaed') : `hsl(${h} ${s}% 92%)`;
    V['--glow'] = mono ? 'rgba(255,255,255,.9)' : `hsl(${h} 60% 97% / .9)`;
    V['--pn'] = 'rgba(255,255,255,.88)'; V['--cd'] = '#fff'; V['--cd2'] = mono ? '#f4f4f5' : `hsl(${h} 30% 97%)`;
    V['--bd'] = 'rgba(15,18,25,.075)';
    V['--tx'] = '#121316'; V['--mu'] = '#6c7078'; V['--fl'] = 'rgba(15,18,25,.055)'; V['--fl2'] = 'rgba(15,18,25,.09)';
    V['--sh'] = '0 12px 30px -16px rgba(20,24,40,.35)';
    V['--dock'] = 'rgba(255,255,255,.9)';
    V['--hot'] = mono ? '#8d8f95' : tmMix(T[3], '#ffffff', .25);
  }
  V['--ac'] = ac;
  V['--acT'] = tmLum(ac) > .4 ? '#101114' : '#ffffff';
  V['--acS'] = dark ? (mono ? 'rgba(255,255,255,.14)' : tmMix(ac, '#000000', .55)) : (mono ? 'rgba(15,18,25,.12)' : tmMix(ac, '#ffffff', .72));
  /* 漏斗漸層 */
  if (key === 'diamond' || key === 'onyx'){
    V['--f1'] = dark ? '#5d5d63' : '#b3b4b8'; V['--f2'] = dark ? '#e9e9ec' : '#2a2b2f';
  } else {
    V['--f1'] = dark ? tmMix(ac, '#000000', .45) : tmMix(ac, '#ffffff', .45); V['--f2'] = dark ? ac : tmMix(ac, '#000000', .15);
  }
  V['--heat'] = dark ? ac : (mono ? '#4a4b50' : ac);
  V['--ln'] = mono ? V['--tx'] : ac;
  V['--aiav'] = mono ? 'radial-gradient(circle at 35% 30%,#f5844a,#a5300e)' : `radial-gradient(circle at 35% 30%,${tmMix(ac, '#ffffff', .35)},${ac})`;
  return V;
}
/* 線條圖示（24 格，stroke） */
const TM_I = {
  home: 'M3.5 10.5 12 4l8.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19z',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  msg: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.4-3.6 3-5.6 6.5-5.6s6.1 2 6.5 5.6M16 4.3a3.4 3.4 0 0 1 0 6.4M18 14.6c2 .7 3.3 2.5 3.5 5.4',
  bld: 'M4 20.5V6l7-2.5v17M11 8.5h7.5a1.5 1.5 0 0 1 1.5 1.5v10.5M2.5 20.5h19M7 8.5h1M7 12h1M7 15.5h1M14.5 12.5h2M14.5 16h2',
  deal: 'M4.5 4h15A1.5 1.5 0 0 1 21 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-13A1.5 1.5 0 0 1 4.5 4zM8 8v5M12 8v8M16 8v3',
  cal: 'M5 5.5h14A1.5 1.5 0 0 1 20.5 7v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5zM3.5 10h17M8 3.5v4M16 3.5v4M7.5 13.5h1M11.5 13.5h1M15.5 13.5h1M7.5 17h1M11.5 17h1',
  chart: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6M20 16v-2',
  set: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM19.4 13.5l1.6 1.2-1.9 3.3-1.9-.7a7.4 7.4 0 0 1-2 1.2L14.9 21h-3.8l-.3-2.5a7.4 7.4 0 0 1-2-1.2l-1.9.7L5 14.7l1.6-1.2a7 7 0 0 1 0-3L5 9.3 6.9 6l1.9.7a7.4 7.4 0 0 1 2-1.2L11.1 3h3.8l.3 2.5a7.4 7.4 0 0 1 2 1.2l1.9-.7L21 9.3l-1.6 1.2a7 7 0 0 1 0 3z',
  mig: 'M4 8h14l-3.5-3.5M20 16H6l3.5 3.5',
  card: 'M4.5 5.5h15A1.5 1.5 0 0 1 21 7v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17V7a1.5 1.5 0 0 1 1.5-1.5zM3 10h18',
  car: 'M9 4.5h9A1.5 1.5 0 0 1 19.5 6v12a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 18V6A1.5 1.5 0 0 1 9 4.5zM4.5 6v12M2 8v8',
  wal: 'M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5zM3.5 9.5h17M3.5 13c3 0 4 2.5 8.5 2.5s5.5-2.5 8.5-2.5',
  pal: 'M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.7-.8 1.7-1.6 0-1.3-1-1.7-1-2.7 0-.9.8-1.6 1.8-1.6h2.1A3.9 3.9 0 0 0 20.5 11 8 8 0 0 0 12 3.5zM7.6 12.3h.1M9.2 8.2h.1M13.6 7.3h.1M16.6 10.2h.1',
  help: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.3-2.4 3.6M12 16.8h.01',
  srch: 'M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6zM16 16l4.5 4.5',
  plus: 'M12 5v14M5 12h14',
  moon: 'M19.5 14.6A8 8 0 0 1 9.4 4.5 8 8 0 1 0 19.5 14.6z',
  sun: 'M12 16.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  bell: 'M6 10a6 6 0 0 1 12 0c0 5.5 2 6.5 2 6.5H4s2-1 2-6.5zM10 20a2.2 2.2 0 0 0 4 0',
  side: 'M5 4h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 4zM9.5 4v16',
  gem: 'M7 4h10l4 5-9 11L3 9zM3 9h18M9.5 4 8 9l4 11 4-11-1.5-5',
  chev: 'M7 10l5 5 5-5', chevR: 'M10 7l5 5-5 5',
  send: 'M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4z',
  chk: 'M5 12.5l4.5 4.5L19 7.5', chks: 'M2.5 12.5 6 16l8.5-8.5M10 16l1 0 8.5-8.5',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  dl: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15',
  warn: 'M12 4 21 19.5H3zM12 10v4M12 17h.01',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2',
  menu: 'M5 7h14M5 12h14M5 17h14',
  lock: 'M6.5 11h11v8.5h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  clip: 'M20 11.5 12.3 19.2a4.6 4.6 0 0 1-6.5-6.5l7.7-7.7a3 3 0 0 1 4.3 4.3l-7.6 7.6a1.5 1.5 0 0 1-2.2-2.2L15 7.7',
  mic: 'M12 3.5a2.8 2.8 0 0 1 2.8 2.8v5.4a2.8 2.8 0 0 1-5.6 0V6.3A2.8 2.8 0 0 1 12 3.5zM6 11.5a6 6 0 0 0 12 0M12 17.5v3',
  spark: 'M12 3.5l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8zM18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  panel: 'M4.5 5h15v14h-15zM12 5v14',
  x: 'M6 6l12 12M18 6 6 18'
};
const tmI = (k, sw = 1.7) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TM_I[k]}"/></svg>`;
const TM_NAV = [
  ['OVERVIEW', [['home', 'Home', 'home'], ['dash', 'Dashboard', 'grid']]],
  ['CRM', [['conv', 'Conversations', 'msg', 5], ['contacts', 'Contacts', 'users'], ['companies', 'Companies', 'bld'], ['deals', 'Deals', 'deal', 4], ['calendar', 'Calendar', 'cal'], ['reports', 'Reports', 'chart']]],
  ['SYSTEM', [['settings', 'Settings', 'set'], ['migration', 'Migration', 'mig'], ['checkout', 'Checkout', 'card'], ['carousel', 'Carousel', 'car'], ['wallet', 'Wallet', 'wal'], ['components', 'Components', 'pal'], ['help', 'Help', 'help']]]
];
const TM_DOCK = [['home', 'Home', 'home'], ['dash', 'Dashboard', 'grid'], ['conv', 'Conversations', 'msg'], ['contacts', 'Contacts', 'users'], ['deals', 'Deals', 'deal'], ['calendar', 'Calendar', 'cal'], ['reports', 'Reports', 'chart']];
const TM_AV = {HD: ['#d9b77c', '#8d6a3c'], CM: ['#9fd27f', '#4f8f43'], AF: ['#8ab7d6', '#3f6f93'], RM: ['#e0a0b4', '#9a4f68'], MR: ['#8fb8d4', '#3e6f8e'], BL: ['#e3a0b5', '#a04a6a'], DS: ['#e0c08a', '#9b7a3c'], EP: ['#a7b4e8', '#5262b0'], FA: ['#eaa3b6', '#b04f6e'], GR: ['#a3d99a', '#4f9a52'], CI: ['#f0b27a', '#b6662e'], OL: ['#b3a3e8', '#6a52b8']};
const tmAv = (ini, sz = 22, cls = '') => { const c = TM_AV[ini] || ['#bbb', '#777']; return `<i class="tmav ${cls}" style="width:${sz}px;height:${sz}px;font-size:${(sz * .36).toFixed(1)}px;background:radial-gradient(circle at 35% 30%,${c[0]},${c[1]})">${ini}</i>`; };
const tmFmt = (v, o) => { const d = o.d || 0; let s = v.toFixed(d); if (o.c !== false){ const [a, b] = s.split('.'); s = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : ''); } return (o.p || '') + s + (o.u || ''); };
const tmCnt = (v, o = {}) => `<span class="cnt" data-v="${v}" data-d="${o.d || 0}" data-p="${o.p || ''}" data-u="${o.u || ''}"${o.c === false ? ' data-c="0"' : ''}>${tmFmt(v, o)}</span>`;

/* ---------- 頁面 ---------- */
const TM_DAYS = {2: 18.2, 3: 27.5, 4: 31.9, 5: 24.4, 6: 35.1, 9: 22.7, 10: 30.6, 11: 26.3, 12: 33.8, 13: 29.4, 16: 24.3, 17: 13.3};
function tmFunnel(){
  /* 五段高度（px），段與段之間用 S 形曲線過渡 */
  const W = 470, H = 92, hs = [86, 52, 33, 19, 11], cw = W / 5;
  const top = i => (H - hs[i]) / 2, bot = i => (H + hs[i]) / 2;
  let d = `M0 ${top(0)}`;
  for (let i = 0; i < 5; i++){
    const x0 = i * cw, x1 = (i + 1) * cw;
    if (i === 0) d += ` L${x0 + cw * .52} ${top(0)}`;
    if (i < 4){ const xa = x1 - cw * .48, xb = x1 + cw * .02; d += ` C${xa + cw * .3} ${top(i)} ${xb - cw * .3} ${top(i + 1)} ${xb} ${top(i + 1)} L${x1 + cw * .52} ${top(i + 1)}`; }
    else d += ` L${W} ${top(4)}`;
  }
  d += ` L${W} ${bot(4)}`;
  for (let i = 4; i >= 0; i--){
    const x0 = i * cw;
    if (i > 0){ const xa = x0 + cw * .02, xb = x0 - cw * .48; d += ` L${xa + cw * .5} ${bot(i)} L${xa} ${bot(i)} C${xa - cw * .3} ${bot(i)} ${xb + cw * .3} ${bot(i - 1)} ${xb} ${bot(i - 1)}`; }
    else d += ` L0 ${bot(0)}`;
  }
  return `<svg class="tmfun" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="tmfg" x1="0" x2="1"><stop offset="0" style="stop-color:var(--f1)"/><stop offset="1" style="stop-color:var(--f2)"/></linearGradient></defs><path d="${d} Z" fill="url(#tmfg)"/></svg>`;
}
function tmHome(){
  const st = [['Lead', 142, '$2.36M', ''], ['Qualified', 71, '$1.44M', '50% of Lead'], ['Proposal', 36, '$918k', '51% of Qualified'], ['Negotiation', 17, '$486k', '47% of Proposal'], ['Won', 11, '$317.5k', '65% of Negotiation']];
  let cal = '<div class="tmcal"><div class="wk">' + 'MTWTFSS'.split('').map(c => `<i>${c}</i>`).join('') + '</div><div class="cdg">';
  for (let i = 0; i < 6; i++) cal += '<i class="e"></i>';
  for (let d = 1; d <= 30; d++){ const v = TM_DAYS[d]; cal += `<b data-day="${d}" class="${d === 17 ? 'today' : ''}${d > 17 ? ' fut' : ''}" style="--o:${v ? (.28 + v / 35.1 * .72).toFixed(2) : 0}">${d}</b>`; }
  cal += '</div><div class="cf"><span class="dl">Day 17 · today</span><b class="dv">$13.3k</b></div></div>';
  const wait = [['Palmera Group', 'Proposal expired 3 days ago', '$48k', 'r'], ['Stonebrook Ltd.', 'Discount above policy', '$27.3k', 'a'], ['Glass Pavilion', 'Countersignature pending', '$61k', 'a'], ['Alder & Co.', 'Invoice overdue 5 days', '$12.4k', 'r']];
  return `<div class="tmh"><div><h1>Helena, November is ahead of pace</h1><p>4 decisions are waiting for you and your next activity is at 10:30.</p></div><span class="ib">${tmI('eye')}</span><span class="ib">${tmI('dl')}</span></div>
<section class="tmcd tmpipe"><div class="hd"><div><b>Pipeline</b><small>This month's deals by stage</small></div><button class="tmbo" data-act="newdeal">${tmI('plus', 2)}New deal</button></div>
<div class="stg">${st.map(s => `<div><small>${s[0]}</small><b>${tmCnt(s[1])}</b><em>${s[2]}</em><em>${s[3]}</em></div>`).join('')}</div>${tmFunnel()}</section>
<div class="tmai"><i class="aiav">${tmI('spark', 1.8)}</i><span>Ask the AI: “summarize stuck deals”</span><button class="tmsend">${tmI('send', 2)}Send</button></div>
<div class="tmchips"><button>Summarize stuck deals</button><button>How is this month's goal going?</button><button>What's on my day?</button></div>
<section class="tmcd tmgoal"><div class="gl"><b>November goal</b><small>Invoiced through the 17th</small><strong>${tmCnt(317480, {p: '$'})}</strong><p>58.8% of goal, with 13 days to go</p>
<div class="gbar"><i class="gf" data-w="58.8"></i><i class="gx"></i><i class="mk" style="left:54%"></i><i class="mk" style="left:96%"></i></div><div class="gk"><span style="left:54%">Expected today</span><span style="left:96%">Goal $540k</span></div>
<div class="gfc"><span>Forecast for the 30th</span><b>$560.3k</b></div></div>${cal}</section>
<h3 class="tmh3">Waiting for your decision</h3><div class="tmwait">${wait.map(w => `<button class="${w[3]}"><i>${tmI('warn', 1.8)}</i><span><b>${w[0]}</b><small>${w[1]}</small></span><em>${w[2]}</em>${tmI('chevR', 2)}</button>`).join('')}</div>`;
}
function tmPerf(){
  const pts = [110.8, 113.2, 115.9, 114.6, 119.8, 123.1, 126.4, 128.9, 133.0, 138.2, 143.3, 149.6];
  const W = 500, H = 92, mn = 105, mx = 152, xy = pts.map((v, i) => [i / 11 * W, H - (v - mn) / (mx - mn) * H]);
  let d = `M${xy[0][0]} ${xy[0][1].toFixed(1)}`;
  for (let i = 1; i < xy.length; i++){ const [x0, y0] = xy[i - 1], [x1, y1] = xy[i], cx = (x0 + x1) / 2; d += ` C${cx} ${y0.toFixed(1)} ${cx} ${y1.toFixed(1)} ${x1} ${y1.toFixed(1)}`; }
  const goals = [['Q4 revenue', '$1.09M of $1.52M', 72], ['New customers', '6 of 8 in November', 75], ['NPS', '68 of 100 points', 68], ['12-month retention', '88% of contracts', 88]];
  return `<div class="tmh tmh2"><div><h1>Performance</h1></div><nav class="tmtabs"><b class="on">Overview</b><b>Sales</b><b>Customers</b></nav></div>
<section class="tmcd tmmrr"><small>Monthly recurring revenue</small><div class="mv"><strong>${tmCnt(149580, {p: '$'})}</strong><span class="pill">+4.4% this month</span></div>
<svg class="tmline" viewBox="0 0 ${W} ${H + 6}" preserveAspectRatio="none"><defs><linearGradient id="tmlg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--ac);stop-opacity:.18"/><stop offset="1" style="stop-color:var(--ac);stop-opacity:0"/></linearGradient></defs><path class="ar" d="${d} L${W} ${H + 6} L0 ${H + 6}Z" fill="url(#tmlg)"/><path class="ln" d="${d}" fill="none" pathLength="1"/></svg>
<div class="ax"><span>December · $110.8k</span><span>November</span></div>
<div class="kp"><div><b>Active customers</b><small>6 new in November</small><strong>${tmCnt(107)}</strong></div><div><b>Revenue per customer</b><small>monthly average</small><strong>${tmCnt(1125, {p: '$'})}</strong></div><div><b>Churn</b><small>within the 2.5% limit</small><strong>${tmCnt(1.6, {d: 1, u: '%'})}</strong></div></div></section>
<section class="tmcd tmgoals"><b>Team goals</b><small>Tap + to log progress</small>${goals.map(g => `<div class="gl2"><div><b>${g[0]}</b><small>${g[1]}</small></div><em>${tmCnt(g[2], {u: '%'})}</em><button class="pl">${tmI('plus', 2)}</button><i class="bar"><i data-w="${g[2]}"></i></i></div>`).join('')}<button class="tmadd">+ New goal</button></section>`;
}
function tmConv(){
  const L = [['MR', 'Mariana Reyes', '09:40', 'Perfect! Can you send the revised proposal today?', 'waiting 12 min', ['Open'], 'HD', 2, 'wa', 1],
    ['BL', 'Bruno Lima', '09:34', 'How long does onboarding take?', 'waiting 6 min', ['AI', 'Open'], 'CM', 1, 'ig'],
    ['CM', 'Carla Mendes', '09:15', 'Attached is the signed contract.', '', ['Open'], 'CM', 0, 'em'],
    ['DS', 'Diego Stone', '08:52', 'Can we move it to Thursday?', 'waiting 48 min', ['Pending'], 'HD', 1, 'wa'],
    ['EP', 'Elisa Prado', '07:58', "Hi! I'd like to know about the Business plan", 'waiting 1h42', ['AI', 'Open'], 'RM', 1, 'em'],
    ['FA', 'Felix Anders', 'yesterday', 'Thanks for the help!', '', ['Resolved'], 'AF', 0, 'wa'],
    ['GR', 'Gabriela Reed', 'yesterday', 'Do you operate in Chicago?', '', ['Open'], 'RM', 0, 'ig']];
  const ch = {wa: '#25c16f', ig: '#e1306c', em: '#5b7cf0'};
  return `<div class="tmh"><div><h1>Conversations</h1><p>5 unread · 5 open · AI is handling 2 in parallel.</p></div></div>
<div class="tmconv"><section class="tmcd cl"><div class="ch"><b>Conversations <span>· 5 unread</span></b>${tmI('chks', 1.8)}${tmI('plus', 1.8)}</div><div class="tmin">${tmI('srch')}<span>Search chat or contact...</span></div>
<div class="flt"><span class="seg"><b class="on">All</b><b>Mine</b><b>Unread</b></span><span class="sel">Status${tmI('chev', 2)}</span></div>
${L.map(c => `<div class="ci${c[9] ? ' on' : ''}"><span class="ca">${tmAv(c[0], 30)}<i style="background:${ch[c[8]]}"></i></span><div class="cb"><div class="r1"><b>${c[1]}</b><time>${c[2]}</time></div><p>${c[3]}</p><div class="r3">${c[4] ? `<span class="wt">${tmI('clock', 2)}${c[4]}</span>` : ''}${c[5].map(t => `<span class="tg ${t.toLowerCase()}">${t}</span>`).join('')}<span class="sp"></span>${tmAv(c[6], 16)}${c[7] ? `<i class="un">${c[7]}</i>` : ''}</div></div></div>`).join('')}</section>
<section class="tmcd cv"><div class="cvh">${tmAv('MR', 28)}<div class="nm"><b>Mariana Reyes</b><small>WhatsApp</small></div><span class="air">AI is replying<i class="tg0"></i></span><span class="sel">${tmAv('HD', 16)}With Helena${tmI('chev', 2)}</span><button class="rs">${tmI('chk', 2.2)}Resolve</button></div>
<div class="msgs"><span class="dt">Today</span><p class="in">Good morning! I got the Business plan proposal, thank you.<time>09:12</time></p><p class="out">Good morning, Mariana! Great. Any questions about the items?<time>09:20</time></p><p class="in">Yes. Does the price per seat drop if we go over 40 users?<time>09:24</time></p><p class="cnote"><small>${tmI('lock', 2)}INTERNAL NOTE · CAIO</small>Her budget goes up to $52k. We can offer 8% above 40 seats.<time>09:27</time></p><p class="out">It does! Above 40 seats we apply an 8% discount to all of them.<time>09:31</time></p><p class="in">Perfect! Can you send the revised proposal today?<time>09:40</time></p></div>
<div class="cmp"><div class="ct"><b class="on">Reply</b><b>${tmI('lock', 2)}Internal note</b><span>Enter sends · Shift+Enter adds a line</span></div><div class="qr"><b>Hi! How can I help?</b><b>Let me check and get right back to you.</b><b>Can I book a call?</b></div><div class="ip"><span>Write a message to Mariana...</span></div><div class="ib2">${tmI('clip')}${tmI('mic')}${tmI('spark')}<button class="tmsend">${tmI('send', 2)}Send</button></div></div></section></div>`;
}
const TM_DEALS = [
  ['Lead', '$179k · 10% chance', '#8fa3c9', [['w', 'Dec 1', 'Business plan · 40 seats', 'Palmera Group', 25000, 'HD', 14], ['w', 'Nov 6', 'Annual renewal', 'Linden Labs', 25000, 'CM', 9], ['c', 'Nov 11', 'Expansion · 15 seats', 'Ventura Foods', 44000, 'AF', 11], ['w', 'Dec 16', 'New contract', 'Juniper & Co.', 71000, 'RM', 12], ['h', 'Nov 21', 'Pilot · 5 seats', 'Orchard Studio', 14000, 'HD', 8]]],
  ['Qualified', '$286k · 30% chance', '#e3b43f', [['w', 'Nov 26', 'Upgrade to Enterprise', 'Quartz Finance', 93000, 'CM', 40], ['h', 'Dec 3', 'Pro plan · 12 seats', 'Alder & Co.', 76000, 'AF', 31], ['c', 'Nov 8', 'Automation module', 'Pinecrest Tech', 37000, 'RM', 35], ['w', 'Nov 13', 'ERP integration', 'Mesa Verde', 80000, 'HD', 39]]],
  ['Proposal', '$267k · 55% chance', '#9d8be2', [['c', 'Dec 18', 'Onboarding consulting', 'Glass Pavilion', 61000, 'CM', 64], ['c', 'Nov 23', 'Business plan · 40 seats', 'Boreal Edu', 96000, 'AF', 57], ['w', 'Nov 28', 'Annual renewal', 'Cedar Ridge', 18000, 'RM', 66], ['w', 'Dec 5', 'Expansion · 15 seats', 'Atlas Health', 92000, 'HD', 56]]],
  ['Negotiation', '$168k · 75% chance', '#e68b5d', [['h', 'Nov 30', 'Platform license', 'Northwind Ltd', 62000, 'HD', 78], ['w', 'Dec 2', 'Support add-on', 'Harbor & Pine', 24000, 'AF', 74], ['h', 'Nov 27', 'Team plan · 25 seats', 'Lumen & Vale', 51000, 'CM', 81], ['c', 'Dec 9', 'Data migration', 'Corvo Coffee', 31000, 'RM', 70]]]
];
function tmDeals(){
  const T = {w: ['Warm', '#e8a13a'], h: ['Hot', '#e5484d'], c: ['Cold', '#5b7cf0']};
  return `<div class="tmh"><div><small class="ey">Sales pipeline</small><h1 class="big">Deals</h1><p>17 open deals · $900k in the pipeline · weighted forecast $426k</p></div><button class="tmbk" data-act="newdeal">${tmI('plus', 2)}New deal</button></div>
<div class="tmfl"><div class="tmin">${tmI('srch')}<span>Search deal or company...</span></div><span class="sel">Owner${tmI('chev', 2)}</span><span class="sel">Temperature${tmI('chev', 2)}</span></div>
<div class="tmkb">${TM_DEALS.map(c => `<section class="col"><i class="tb" style="background:${c[2]}"></i><div class="chd"><b>${c[0]}</b><i>${c[3].length}</i><small>${c[1]}</small></div>${c[3].map(d => `<div class="dc"><div class="r1"><span><i style="background:${T[d[0]][1]}"></i><em style="color:${T[d[0]][1]}">${T[d[0]][0]}</em></span><time>${d[1]}</time></div><b>${d[2]}</b><small>${d[3]}</small><i class="pb"><i data-w="${d[6]}"></i></i><div class="r4"><strong>$${d[4].toLocaleString('en-US')}</strong>${tmAv(d[5], 20)}</div></div>`).join('')}<button class="ad">+ Add deal</button></section>`).join('')}</div>`;
}
function tmContacts(){
  const R = [['MR', 'Mariana Reyes', 'Palmera Group', 'Proposal', '2 min ago'], ['BL', 'Bruno Lima', 'Linden Labs', 'Lead', '18 min ago'], ['CM', 'Carla Mendes', 'Quartz Finance', 'Won', '1 h ago'], ['DS', 'Diego Stone', 'Ventura Foods', 'Qualified', '3 h ago'], ['EP', 'Elisa Prado', 'Boreal Edu', 'Lead', 'yesterday'], ['FA', 'Felix Anders', 'Atlas Health', 'Won', 'yesterday'], ['GR', 'Gabriela Reed', 'Mesa Verde', 'Negotiation', 'Mon'], ['OL', 'Oliver Lund', 'Cedar Ridge', 'Proposal', 'Mon']];
  return `<div class="tmh"><div><h1>Contacts</h1><p>1,284 people · 312 companies · 46 added this month</p></div><button class="tmbk">${tmI('plus', 2)}Add contact</button></div>
<div class="tmfl"><div class="tmin">${tmI('srch')}<span>Search name, company or email...</span></div><span class="sel">Stage${tmI('chev', 2)}</span><span class="sel">Owner${tmI('chev', 2)}</span></div>
<section class="tmcd tmtbl"><div class="th"><span>Name</span><span>Company</span><span>Stage</span><span>Last touch</span></div>${R.map(r => `<div class="tr">${tmAv(r[0], 26)}<b>${r[1]}</b><span>${r[2]}</span><span class="tg">${r[3]}</span><span class="mu">${r[4]}</span></div>`).join('')}</section>`;
}
function tmCalendar(){
  const ev = [[0, 9.5, 1, 'Pipeline review', 'ac'], [0, 13, 1.5, 'Palmera Group · call', ''], [1, 10.5, 1, 'Onboarding · Boreal', ''], [1, 15, 1, 'Team sync', 'ac'], [2, 9, 2, 'Workshop · Quartz', ''], [2, 14, 1, 'Demo · Alder & Co.', 'ac'], [3, 11, 1, 'Mesa Verde · ERP', ''], [3, 16, 1, '1:1 Caio', ''], [4, 10, 1.5, 'Forecast', 'ac'], [4, 13.5, 1, 'Cedar Ridge', '']];
  const days = ['Mon 16', 'Tue 17', 'Wed 18', 'Thu 19', 'Fri 20'];
  return `<div class="tmh"><div><h1>Calendar</h1><p>Week of 16 November · 10 meetings · next at 10:30</p></div><button class="tmbk">${tmI('plus', 2)}New event</button></div>
<section class="tmcd tmwk"><div class="dh"><i></i>${days.map((d, i) => `<b class="${i === 1 ? 'on' : ''}">${d}</b>`).join('')}</div><div class="gd">${[9, 10, 11, 12, 13, 14, 15, 16].map(h => `<span class="hr" style="top:${(h - 9) * 34}px">${h}:00</span>`).join('')}${ev.map(e => `<i class="ev ${e[4]}" style="left:calc(44px + (100% - 44px) / 5 * ${e[0]} + 3px);top:${(e[1] - 9) * 34 + 2}px;height:${e[2] * 34 - 4}px">${e[3]}</i>`).join('')}<i class="now" style="top:${(10.5 - 9) * 34}px"></i></div></section>`;
}
function tmReports(){
  const m = [['Jun', 82], ['Jul', 91], ['Aug', 88], ['Sep', 104], ['Oct', 121], ['Nov', 138]];
  return `<div class="tmh"><div><h1>Reports</h1><p>Revenue, conversion and team activity for the last six months.</p></div><button class="tmbo">${tmI('dl', 2)}Export</button></div>
<div class="tmrep"><section class="tmcd"><b>Invoiced per month</b><small>in thousands</small><div class="rbars">${m.map(x => `<div><i data-h="${(x[1] / 138 * 100).toFixed(0)}"><em>${x[1]}k</em></i><span>${x[0]}</span></div>`).join('')}</div></section>
<section class="tmcd tmdon"><b>Win rate</b><small>Proposal → Won</small><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" class="bgc"/><circle cx="60" cy="60" r="46" class="fgc" pathLength="100" style="--p:65"/></svg><strong>${tmCnt(65, {u: '%'})}</strong><p>11 of 17 deals that reached negotiation</p></section></div>`;
}
function tmSys(id){
  const nm = id[0].toUpperCase() + id.slice(1);
  return `<div class="tmh"><div><h1>${nm}</h1><p>Workspace preferences and integrations.</p></div></div><section class="tmcd tmtbl">${['Workspace name', 'Billing contact', 'Default currency', 'Time zone', 'Data region'].map((r, i) => `<div class="tr sy"><b>${r}</b><span class="mu">${['Helena Duarte', 'finance@workspace.example', 'USD', 'Europe/Lisbon', 'EU'][i]}</span>${tmI('chevR', 2)}</div>`).join('')}</section>`;
}
const TM_PAGES = {home: tmHome, dash: tmPerf, conv: tmConv, contacts: tmContacts, companies: tmContacts, deals: tmDeals, calendar: tmCalendar, reports: tmReports};
const TM_CRUMB = {home: 'Home', dash: 'Dashboard', conv: 'Conversations', contacts: 'Contacts', companies: 'Companies', deals: 'Deals', calendar: 'Calendar', reports: 'Reports'};

/* ---------- 版面 ---------- */
function tmDockHTML(){
  return `<div class="tmdock"><div class="dkin">${TM_DOCK.map(d => `<button data-go="${d[0]}">${tmI(d[2])}<span>${d[1]}</span></button>`).join('')}<i class="pill"></i><div class="lit" aria-hidden="true">${TM_DOCK.map(d => `<span data-go="${d[0]}">${tmI(d[2])}<span>${d[1]}</span></span>`).join('')}</div></div><button class="more" data-act="more">${tmI('menu', 2)}</button></div>`;
}
function tmHTML(name){
  const th = TM_TH.map(t => `<button data-th="${t[0]}"><i class="sw sw-${t[0]}" style="--c:${t[3]}"></i><span><b>${t[1]}</b><small>${t[2]}</small></span></button>`).join('');
  const thl = TM_TH.map(t => `<button data-th="${t[0]}"><i class="sw sw-${t[0]}" style="--c:${t[3]}"></i><span>${t[1]} · ${t[2]}</span></button>`).join('');
  return `<div class="tmx" role="img" aria-label="${name}">
<div class="tmbar"><b>可換主題的 CRM 後台</b><button type="button" data-tm="auto" class="on">自動示範</button></div>
<div class="tmst"><div class="tmpg">
<aside class="tmsb"><div class="sbh"><button class="logo" data-act="wsmenu">${tmI('gem', 1.8)}</button><button class="ws" data-act="wsmenu"><b><span class="wsn">Diamond</span>${tmI('chev', 2.2)}</b><small class="wsp">Enterprise plan</small></button><button class="tg" data-act="side">${tmI('side', 1.7)}</button></div>
<nav class="sbn">${TM_NAV.map(([h, items]) => `<small class="sec">${h}</small>${items.map(it => `<button data-go="${it[0]}"${it[3] ? ` data-badge="${it[3]}"` : ''}>${tmI(it[2])}<span>${it[1]}</span>${it[3] ? `<i class="bd">${it[3]}</i>` : ''}</button>`).join('')}`).join('')}</nav>
<span class="tmme">${tmAv('HD', 26)}<i class="dot"></i></span>
<div class="wsdd">${thl}</div></aside>
<main class="tmmain"><header class="tmtop"><span class="cr"><span class="wsn">Diamond</span><i>›</i><b class="crb">Home</b></span><span class="tmin sr">${tmI('srch')}<span>Search contacts, companies, pages...</span></span><button class="sq ac">${tmI('plus', 2)}</button><button class="sq th" data-act="theme"><i class="rb"></i></button><button class="sq dm" data-act="dark">${tmI('moon', 1.8)}</button><button class="sq bl">${tmI('bell', 1.8)}<i>3</i></button>${tmAv('HD', 28, 'tav')}</header>
<div class="tmsc"><div class="tmview"></div><div class="tmpad"></div></div>
<div class="tmpop"><small>WORKSPACE THEME</small><div class="tgrid">${th}</div><small>APPEARANCE</small><span class="seg2"><button data-ap="dark">Dark</button><button data-ap="light">Light</button></span><small>NAVIGATION</small><span class="seg2"><button data-nv="side">Sidebar</button><button data-nv="dock">Floating dock</button></span></div>
</main>
${tmDockHTML()}
<div class="tmmore"><button data-go="settings">${tmI('set')}Settings</button><button data-go="migration">${tmI('mig')}Migration</button><button data-go="checkout">${tmI('card')}Checkout</button><button data-go="wallet">${tmI('wal')}Wallet</button><button data-go="help">${tmI('help')}Help</button></div>
<div class="tmtoast"><i>${tmI('chk', 2.4)}</i><span>Diamond workspace is active</span></div>
<div class="tmcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<p class="tmhint">右上彩色圓鈕：主題・深淺色・側邊欄／浮動選單｜左上 logo 也能換主題｜點選單換頁，月曆可懸停</p></div>`;
}

/* ---------- 底部浮動選單：彈性膠囊 ---------- */
/* 膠囊左右兩緣各一個彈簧：往右移時右緣 k 大（先到）、左緣 k 小（後到），所以會先拉長再收回 */
function tmPillNew(){ return {l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, ready: 0}; }
function tmPillStep(P, dt){
  const dir = Math.sign((P.tl + P.tr) - (P.l + P.r)) || 1;
  const kL = dir > 0 ? 150 : 420, kR = dir > 0 ? 420 : 150, c = 2 * Math.sqrt(1) * .82;
  for (const [x, v, t, k] of [['l', 'vl', 'tl', kL], ['r', 'vr', 'tr', kR]]){
    const a = -k * (P[x] - P[t]) - c * Math.sqrt(k) * P[v];
    P[v] += a * dt; P[x] += P[v] * dt;
  }
  return Math.abs(P.l - P.tl) + Math.abs(P.r - P.tr) + Math.abs(P.vl) + Math.abs(P.vr) > .05;
}

let tmIO_ = null;
function initTms(){
  if (!tmIO_ && 'IntersectionObserver' in window) tmIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.tmx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const coarse = matchMedia('(pointer: coarse)').matches, lite = coarse || thumb;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.tmst'), pg = q('.tmpg'), view = q('.tmview'), sc = q('.tmsc'), pop = q('.tmpop'), dock = q('.tmdock'), pill = q('.tmdock .pill'), lit = q('.tmdock .lit'), toast = q('.tmtoast'), cur = q('.tmcur'), more = q('.tmmore'), wsdd = q('.wsdd');
    const S = {th: 'diamond', dark: 0, nav: 'side', exp: 0, page: 'home', pop: 0, ws: 0, more: 0, auto: !thumb || true, tok: 0, idle: null, scale: 1};
    const P = tmPillNew(); let raf = 0, last = 0;
    function fit(){ const s = st.clientWidth / TM.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (TM.H * s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (tmIO_) tmIO_.observe(x);
    /* 主題 */
    function applyTheme(anim){
      const V = tmVars(S.th, S.dark);
      if (anim){ pg.classList.add('tmtr'); clearTimeout(S.trT); S.trT = setTimeout(() => pg.classList.remove('tmtr'), 520); }
      for (const k in V) pg.style.setProperty(k, V[k]);
      pg.classList.toggle('dark', !!S.dark);
      const T = TM_TH.find(t => t[0] === S.th);
      qa('.wsn').forEach(e => { e.textContent = T[1]; }); q('.wsp').textContent = T[4];
      qa('[data-th]').forEach(b => b.classList.toggle('on', b.dataset.th === S.th));
      qa('[data-ap]').forEach(b => b.classList.toggle('on', (b.dataset.ap === 'dark') === !!S.dark));
      qa('[data-nv]').forEach(b => b.classList.toggle('on', b.dataset.nv === S.nav));
      q('.dm').innerHTML = tmI(S.dark ? 'sun' : 'moon', 1.8);
    }
    function showToast(t){ toast.querySelector('span').textContent = t; toast.classList.remove('in'); void toast.offsetWidth; toast.classList.add('in'); clearTimeout(S.toT); S.toT = setTimeout(() => toast.classList.remove('in'), 2200); }
    function setTheme(k){ if (k === S.th) return; S.th = k; applyTheme(1); showToast(TM_TH.find(t => t[0] === k)[1] + ' workspace is active'); }
    function setDark(v){ if (!!v === !!S.dark) return; S.dark = v ? 1 : 0; applyTheme(1); }
    function setNav(v){
      if (v === S.nav) return; S.nav = v; pg.classList.toggle('dock', v === 'dock'); applyTheme(0);
      if (v === 'dock'){ S.exp = 0; pg.classList.remove('exp'); requestAnimationFrame(() => placePill(true)); }
    }
    function setExp(v){ S.exp = v ? 1 : 0; pg.classList.toggle('exp', !!S.exp); closeAll(); }
    function closeAll(except){
      if (except !== 'pop'){ S.pop = 0; pop.classList.remove('open'); q('.th').classList.remove('on'); }
      if (except !== 'ws'){ S.ws = 0; wsdd.classList.remove('open'); }
      if (except !== 'more'){ S.more = 0; more.classList.remove('open'); }
    }
    /* 換頁 */
    function enter(){
      view.querySelectorAll('.cnt').forEach(e => { e._v = +e.dataset.v; e.textContent = tmFmt(0, {d: +e.dataset.d, p: e.dataset.p, u: e.dataset.u, c: e.dataset.c !== '0'}); });
      view.querySelectorAll('[data-w]').forEach(e => { e.style.transition = 'none'; e.style.width = '0%'; });
      view.querySelectorAll('[data-h]').forEach(e => { e.style.transition = 'none'; e.style.height = '0%'; });
      void view.offsetWidth;
      const t0 = performance.now();
      view.querySelectorAll('[data-w]').forEach((e, i) => { e.style.transition = `width .9s cubic-bezier(.22,1,.36,1) ${(.05 + i * .025).toFixed(3)}s`; e.style.width = e.dataset.w + '%'; });
      view.querySelectorAll('[data-h]').forEach((e, i) => { e.style.transition = `height .8s cubic-bezier(.22,1,.36,1) ${(.05 + i * .06).toFixed(2)}s`; e.style.height = e.dataset.h + '%'; });
      view.classList.add('draw');
      const cs = [...view.querySelectorAll('.cnt')];
      (function tick(now){
        const u = tmCl((now - t0) / 1100), e = 1 - Math.pow(1 - u, 3);
        cs.forEach(c => { c.textContent = tmFmt(c._v * e, {d: +c.dataset.d, p: c.dataset.p, u: c.dataset.u, c: c.dataset.c !== '0'}); });
        if (u < 1 && view.isConnected) requestAnimationFrame(tick);
      })(t0);
    }
    function go(id, inst){
      if (!TM_PAGES[id] && !['settings', 'migration', 'checkout', 'carousel', 'wallet', 'components', 'help'].includes(id)) return;
      closeAll();
      const same = id === S.page && !inst; S.page = id;
      qa('[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === id));
      q('.crb').textContent = TM_CRUMB[id] || id[0].toUpperCase() + id.slice(1);
      placePill();
      if (same) return;
      const html = (TM_PAGES[id] || (() => tmSys(id)))();
      clearTimeout(S.pgT); clearTimeout(S.pgT2);
      if (inst){ view.innerHTML = html; view.className = 'tmview ' + id; sc.scrollTop = 0; enter(); return; }
      view.classList.add('out'); sc.classList.add('blank');
      S.pgT = setTimeout(() => {
        view.innerHTML = html; view.className = 'tmview ' + id + ' pre'; sc.scrollTop = 0; void view.offsetWidth;
        S.pgT2 = setTimeout(() => { sc.classList.remove('blank'); view.classList.remove('pre'); enter(); }, 170);
      }, 200);
    }
    /* 膠囊位置 */
    function placePill(snap){
      const b = dock.querySelector(`.dkin [data-go="${S.page}"]`), inn = dock.querySelector('.dkin');
      if (!b){ P.tl = P.l; P.tr = P.l; pill.style.opacity = 0; lit.style.opacity = 0; return; }
      pill.style.opacity = 1; lit.style.opacity = 1;
      P.tl = b.offsetLeft; P.tr = b.offsetLeft + b.offsetWidth;
      if (snap || !P.ready){ P.l = P.tl; P.r = P.tr; P.vl = P.vr = 0; P.ready = 1; drawPill(); return; }
      loop();
    }
    function drawPill(){
      const W = dock.querySelector('.dkin').offsetWidth;
      pill.style.transform = `translateX(${P.l.toFixed(2)}px)`; pill.style.width = Math.max(10, P.r - P.l).toFixed(2) + 'px';
      lit.style.clipPath = `inset(0 ${(W - P.r).toFixed(2)}px 0 ${P.l.toFixed(2)}px round 999px)`;
    }
    function loop(){ if (raf) return; last = performance.now(); raf = requestAnimationFrame(function f(now){
      const dt = Math.min(.034, (now - last) / 1000); last = now;
      let more = tmPillStep(P, dt); drawPill();
      if (more && x.isConnected){ raf = requestAnimationFrame(f); } else { raf = 0; }
    }); }
    /* 點擊 */
    function ripple(px, py){ const r = document.createElement('i'); r.className = 'tmrip'; r.style.left = px + 'px'; r.style.top = py + 'px'; pg.appendChild(r); setTimeout(() => r.remove(), 600); }
    function handle(t){
      const th = t.closest('[data-th]'), gg = t.closest('[data-go]'), ac = t.closest('[data-act]'), ap = t.closest('[data-ap]'), nv = t.closest('[data-nv]'), day = t.closest('[data-day]');
      if (th){ setTheme(th.dataset.th); if (th.closest('.wsdd')) closeAll(); return; }
      if (ap){ setDark(ap.dataset.ap === 'dark'); return; }
      if (nv){ setNav(nv.dataset.nv); return; }
      if (gg){ go(gg.dataset.go); return; }
      if (day){ hoverDay(day); return; }
      if (ac){
        const a = ac.dataset.act;
        if (a === 'theme'){ const o = !S.pop; closeAll('pop'); S.pop = o; pop.classList.toggle('open', o); q('.th').classList.toggle('on', o); }
        else if (a === 'dark') setDark(!S.dark);
        else if (a === 'side') setExp(!S.exp);
        else if (a === 'wsmenu'){ const o = !S.ws; closeAll('ws'); S.ws = o; wsdd.classList.toggle('open', o); }
        else if (a === 'more'){ const o = !S.more; closeAll('more'); S.more = o; more.classList.toggle('open', o); }
        return;
      }
      if (!t.closest('.tmpop,.wsdd,.tmmore')) closeAll();
    }
    function hoverDay(d){
      const cal = d.closest('.tmcal'); if (!cal) return;
      cal.querySelectorAll('[data-day]').forEach(b => b.classList.toggle('hov', b === d));
      const n = +d.dataset.day, v = TM_DAYS[n];
      cal.querySelector('.dl').textContent = n === 17 ? 'Day 17 · today' : n > 17 ? `Day ${n} · upcoming` : `Day ${n}`;
      cal.querySelector('.dv').textContent = v ? `$${v.toFixed(1)}k` : '—';
    }
    pg.addEventListener('click', e => { if (thumb) return; if (e.isTrusted) userTouch(); handle(e.target); });
    pg.addEventListener('pointerover', e => { if (thumb || !e.isTrusted || e.pointerType === 'touch') return; const d = e.target.closest('[data-day]'); if (d) hoverDay(d); });
    x.querySelector('[data-tm="auto"]').addEventListener('click', e => { const b = e.currentTarget; if (S.auto){ stopAuto(); } else { b.classList.add('on'); startAuto(); } });
    sc.addEventListener('pointerdown', e => { if (e.isTrusted) userTouch(); }, {passive: true});
    sc.addEventListener('wheel', () => userTouch(), {passive: true});
    function userTouch(){ if (S.auto) stopAuto(); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto){ x.querySelector('[data-tm="auto"]').classList.add('on'); startAuto(); } }, 16000); }
    function stopAuto(){ S.auto = false; S.tok++; cur.classList.remove('on'); x.querySelector('[data-tm="auto"]').classList.remove('on'); }
    /* ---------- 自動示範（照原片順序） ---------- */
    const CP = {x: 300, y: 380};
    const sleep = (ms, tk) => new Promise((res, rej) => { const t0 = performance.now(); (function w(){ if (tk !== S.tok) return rej(0); if (performance.now() - t0 >= ms && x._vis !== false) return res(); setTimeout(w, x._vis === false ? 300 : Math.min(60, ms)); })(); });
    function rel(el){ const r = el.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale || 1; return {x: (r.left + r.width / 2 - R.left) / s, y: (r.top + r.height / 2 - R.top) / s, w: r.width / s, h: r.height / s}; }
    async function moveTo(sel, tk, dur = 650, dx = 0, dy = 0){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el) return null;
      const p = rel(el), to = {x: p.x + dx, y: p.y + dy}, fr = {...CP}, t0 = performance.now();
      cur.classList.add('on');
      await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = tmCl((now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; CP.x = fr.x + (to.x - fr.x) * e; CP.y = fr.y + (to.y - fr.y) * e + Math.sin(u * Math.PI) * -18; cur.style.transform = `translate(${CP.x.toFixed(1)}px,${CP.y.toFixed(1)}px)`; if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
      return el;
    }
    async function click(sel, tk, dur, dx, dy){
      const el = await moveTo(sel, tk, dur, dx, dy); if (!el) return;
      await sleep(120, tk); cur.classList.add('dn'); ripple(CP.x, CP.y); handle(el); await sleep(140, tk); cur.classList.remove('dn');
    }
    async function scrollTo(y, tk, dur = 700){ const y0 = sc.scrollTop, t0 = performance.now(); await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = tmCl((now - t0) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; sc.scrollTop = y0 + (y - y0) * e; if (u < 1) requestAnimationFrame(f); else res(); })(t0); }); }
    function resetState(){ closeAll(); S.th = 'diamond'; S.dark = 0; S.nav = 'side'; pg.classList.remove('dock'); setExp(0); applyTheme(0); go('home', 1); placePill(true); }
    async function run(){
      const tk = ++S.tok;
      try {
        resetState(); CP.x = 330; CP.y = 300; cur.style.transform = `translate(${CP.x}px,${CP.y}px)`;
        await sleep(1400, tk);
        await click('.sbn [data-go="deals"]', tk); await sleep(1300, tk);
        await click('.th', tk); await sleep(900, tk);
        await moveTo('.tmpop [data-th="sapphire"]', tk, 500); await sleep(250, tk);
        await click('.tmpop [data-ap="dark"]', tk); await sleep(700, tk);
        await click('.tmpop [data-th="amethyst"]', tk); await sleep(1100, tk);
        await click('.tmsb .tg', tk); await sleep(900, tk);
        await click('.tmsb .ws', tk); await sleep(600, tk);
        for (const k of ['emerald', 'topaz', 'amethyst']){ await moveTo(`.wsdd [data-th="${k}"]`, tk, 280); await sleep(120, tk); }
        await click('.wsdd [data-th="aquamarine"]', tk, 400); await sleep(800, tk);
        await click('.sbn [data-go="home"]', tk); await sleep(1200, tk);
        await click('.tmsb .tg', tk); await sleep(800, tk);
        await click('.tmsb .logo', tk); await sleep(600, tk);
        await click('.wsdd [data-th="peridot"]', tk, 500); await sleep(1300, tk);
        await click('.th', tk); await sleep(600, tk);
        await click('.tmpop [data-ap="light"]', tk); await sleep(600, tk);
        await click('.tmpop [data-th="tourmaline"]', tk); await sleep(1000, tk);
        await click('.tmpop [data-th="onyx"]', tk); await sleep(1000, tk);
        await click('.tmpop [data-th="diamond"]', tk); await sleep(900, tk);
        await click('.tmview', tk, 500, 0, 60); await sleep(400, tk);
        await click('.sbn [data-go="deals"]', tk); await sleep(1200, tk);
        await click('.th', tk); await sleep(600, tk);
        await click('.tmpop [data-nv="dock"]', tk); await sleep(700, tk);
        await click('.tmview', tk, 450, 0, 40); await sleep(900, tk);
        await click('.dkin [data-go="dash"]', tk); await sleep(1900, tk);
        await click('.dkin [data-go="conv"]', tk); await sleep(1900, tk);
        await click('.dkin [data-go="home"]', tk); await sleep(1500, tk);
        await click('.th', tk); await sleep(600, tk);
        await click('.tmpop [data-th="sapphire"]', tk); await sleep(500, tk);
        await click('.tmpop [data-ap="dark"]', tk); await sleep(500, tk);
        await click('.tmpop [data-nv="side"]', tk); await sleep(500, tk);
        await click('.tmview', tk, 450, 0, 40); await sleep(500, tk);
        await scrollTo(250, tk); await sleep(300, tk);
        for (const d of [10, 12, 13, 5]){ const el = q(`[data-day="${d}"]`); if (el){ await moveTo(el, tk, 420); hoverDay(el); await sleep(650, tk); } }
        await sleep(1200, tk); await scrollTo(0, tk); await sleep(800, tk);
        cur.classList.remove('on'); await sleep(600, tk);
        if (S.auto) run();
      } catch (e){ /* 被打斷 */ }
    }
    function startAuto(){ S.auto = true; run(); }
    applyTheme(0); go('home', 1);
    if ('ResizeObserver' in window) new ResizeObserver(() => placePill(true)).observe(dock);
    if (thumb){ S.auto = true; run(); } else startAuto();
  });
}

/* ---------- BN-12：獨立的彈性膠囊浮動選單 ---------- */
function dkHTML(name){
  return `<div class="dkx" role="img" aria-label="${name}"><div class="dkst"><div class="dkpg">
<div class="dkbg"><b class="dkt">Deals</b><i></i><i></i><i></i><i class="s"></i><i class="s"></i></div>
${tmDockHTML()}
<div class="dkcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
</div></div><div class="dkbar"><span class="seg"><button data-dk="light" class="on">淺色</button><button data-dk="dark">深色</button></span><span class="seg"><button data-dk="spring" class="on">彈性</button><button data-dk="plain">一般滑動</button></span><button data-dk="auto" class="on">自動示範</button></div></div>`;
}
let dkIO_ = null;
function initDks(){
  if (!dkIO_ && 'IntersectionObserver' in window) dkIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.dkx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const st = x.querySelector('.dkst'), pg = x.querySelector('.dkpg'), dock = x.querySelector('.tmdock'), pill = dock.querySelector('.pill'), lit = dock.querySelector('.lit'), inn = dock.querySelector('.dkin'), cur = x.querySelector('.dkcur'), title = x.querySelector('.dkt');
    const P = tmPillNew(); let raf = 0, last = 0, page = 'deals', plain = false, auto = true, idle = null, ai = 0;
    const W0 = 600;
    function fit(){ const s = Math.min(1, st.clientWidth / W0); pg.style.setProperty('--s', s.toFixed(4)); st.style.height = (170 * s).toFixed(1) + 'px'; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(() => { fit(); place(true); }).observe(st);
    if (dkIO_) dkIO_.observe(x);
    function draw(){ const W = inn.offsetWidth; pill.style.transform = `translateX(${P.l.toFixed(2)}px)`; pill.style.width = Math.max(10, P.r - P.l).toFixed(2) + 'px'; lit.style.clipPath = `inset(0 ${(W - P.r).toFixed(2)}px 0 ${P.l.toFixed(2)}px round 999px)`; }
    function place(snap){
      const b = inn.querySelector(`[data-go="${page}"]`); P.tl = b.offsetLeft; P.tr = b.offsetLeft + b.offsetWidth;
      dock.querySelectorAll('[data-go]').forEach(e => e.classList.toggle('on', e.dataset.go === page));
      title.textContent = b.textContent.trim();
      if (snap){ P.l = P.tl; P.r = P.tr; P.vl = P.vr = 0; draw(); return; }
      if (plain){ const fl = P.l, fr = P.r, t0 = performance.now(); cancelAnimationFrame(raf); raf = 0; (function f(now){ const u = tmCl((now - t0) / 320), e = 1 - Math.pow(1 - u, 3); P.l = fl + (P.tl - fl) * e; P.r = fr + (P.tr - fr) * e; draw(); if (u < 1) requestAnimationFrame(f); })(t0); return; }
      if (raf) return; last = performance.now();
      raf = requestAnimationFrame(function f(now){ const dt = Math.min(.034, (now - last) / 1000); last = now; const m = tmPillStep(P, dt); draw(); raf = m && x.isConnected ? requestAnimationFrame(f) : 0; });
    }
    function go(id){ if (!id) return; page = id; place(); }
    dock.addEventListener('click', e => { if (thumb) return; const b = e.target.closest('[data-go]'); if (b){ if (e.isTrusted) touch(); go(b.dataset.go); } });
    x.querySelectorAll('[data-dk]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.dk;
      if (k === 'light' || k === 'dark'){ x.classList.toggle('dark', k === 'dark'); b.parentNode.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b)); requestAnimationFrame(() => place(true)); }
      else if (k === 'spring' || k === 'plain'){ plain = k === 'plain'; b.parentNode.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b)); }
      else if (k === 'auto'){ auto = !auto; b.classList.toggle('on', auto); cur.classList.toggle('on', auto); if (auto) tick(); }
    }));
    function touch(){ auto = false; cur.classList.remove('on'); x.querySelector('[data-dk="auto"]').classList.remove('on'); clearTimeout(idle); idle = setTimeout(() => { auto = true; x.querySelector('[data-dk="auto"]').classList.add('on'); tick(); }, 12000); }
    const SEQ = ['dash', 'conv', 'home', 'reports', 'contacts', 'deals', 'calendar', 'deals'];
    let tmo = 0;
    function tick(){
      clearTimeout(tmo); if (!auto || !x.isConnected) return;
      if (x._vis === false){ tmo = setTimeout(tick, 400); return; }
      const id = SEQ[ai++ % SEQ.length], b = inn.querySelector(`[data-go="${id}"]`);
      const s = parseFloat(getComputedStyle(pg).getPropertyValue('--s')) || 1;
      const r = b.getBoundingClientRect(), R = pg.getBoundingClientRect();
      cur.classList.add('on'); cur.style.transform = `translate(${((r.left + r.width / 2 - R.left) / s).toFixed(1)}px,${((r.top + r.height / 2 - R.top) / s).toFixed(1)}px)`;
      tmo = setTimeout(() => { if (!auto) return; cur.classList.add('dn'); go(id); setTimeout(() => cur.classList.remove('dn'), 160); tmo = setTimeout(tick, 1500); }, 620);
    }
    requestAnimationFrame(() => { place(true); tick(); });
  });
}
