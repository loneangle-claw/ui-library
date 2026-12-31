/* DR-05 批次改狀態（20 次點擊變 3 次）＋ DR-06 列明細開側面板（保留頁碼、只捲明細）
   原片：reui_io〈How to change 10 statuses in your table with 3 clicks〉〈Never open a new page for a table row〉 */
const CQ_D = [
  ['Alex Johnson', 'arcline.com', 'db19/ben_s.jpg', 5143.03, 5.2, 'Active', 'Enterprise', 'Arcline', '#18181b', 'United States', 'PST (UTC-8)'],
  ['Aron Thompson', 'basewell.com', 'db19/leo_s.jpg', 6214.22, 1.2, 'Pending', 'Pro', 'Basewell', '#22c55e', 'Malaysia', 'MYT (UTC+8)'],
  ['David Kim', 'paylane.com', 'db19/noah_s.jpg', 9876.54, 12.7, 'Active', 'Enterprise', 'Paylane', '#4f46e5', 'Germany', 'CET (UTC+1)'],
  ['Elijah Morgan', 'chatter.com', 'dr05/eli.jpg', 1245.9, -10.3, 'Inactive', 'Starter', 'Chatter', '#6366f1', 'Canada', 'EST (UTC-5)'],
  ['Emma Wilson', 'vexon.dev', 'db19/emma_s.jpg', 3456.45, 0.8, 'Inactive', 'Pro', 'Vexon', '#ea580c', 'Australia', 'AEDT (UTC+11)'],
  ['Hana Kowalski', 'cachely.io', '', 640, null, 'Pending', 'Starter', 'Cachely', '#dc2626', 'Poland', 'CET (UTC+1)'],
  ['James Brown', 'docsmith.com', 'dr05/jim.jpg', 5321.77, -0.4, 'Inactive', 'Starter', 'Docsmith', '#10b981', 'Spain', 'CET (UTC+1)', 1],
  ['Kenji Tan', 'loopa.com', 'dr05/ken.jpg', 980, null, 'Pending', 'Starter', 'Loopa', '#7c3aed', 'Japan', 'JST (UTC+9)'],
  ['Leo Grant', 'shipfast.com', 'db19/omar_s.jpg', 18240.75, 3.6, 'Active', 'Enterprise', 'Shipfast', '#000000', 'United States', 'PST (UTC-8)'],
  ['Liam Thompson', 'quickapi.dev', '', 5214.88, 2.2, 'Inactive', 'Starter', 'Quickapi', '#0d9488', 'Italy', 'CET (UTC+1)'],
  ['Lucas Meyer', 'honeo.dev', '', 2875.45, 10.2, 'Active', 'Starter', 'Honeo', '#f97316', 'Germany', 'CET (UTC+1)'],
  ['Maria Garcia', 'papyr.design', 'db19/sara_s.jpg', 8452.39, -6, 'Blocked', 'Pro', 'Papyr', '#3b82f6', 'Japan', 'JST (UTC+9)'],
  ['Michael Rodriguez', 'mixrun.run', 'db19/leo_s.jpg', 7654.98, -18.4, 'Blocked', 'Pro', 'Mixrun', '#18181b', 'Canada', 'EST (UTC-5)', 1],
  ['Mira Stone', 'linea.app', 'db19/ivy_s.jpg', 12480, 10.2, 'Active', 'Enterprise', 'Linea', '#6366f1', 'Ireland', 'GMT (UTC+0)'],
  ['Nick Johnson', 'nodeflow.io', 'dr05/jim.jpg', 7345.1, 3.9, 'Pending', 'Enterprise', 'Nodeflow', '#ec4899', 'France', 'CET (UTC+1)'],
  ['Nina Santos', 'tunely.com', 'db19/mia_s.jpg', 5530.6, 2.4, 'Active', 'Pro', 'Tunely', '#22c55e', 'Brazil', 'BRT (UTC-3)'],
  ['Nora Vale', 'figura.com', 'db19/emma_s.jpg', 2310.4, null, 'Pending', 'Pro', 'Figura', '#f43f5e', 'Norway', 'CET (UTC+1)'],
  ['Oliver Park', 'prismo.io', 'dr05/ken.jpg', 4521.67, 4.4, 'Active', 'Pro', 'Prismo', '#0f172a', 'India', 'IST (UTC+5:30)', 1],
  ['Omar Haddad', 'dockyard.com', 'db19/omar_s.jpg', 410.25, -10, 'Inactive', 'Starter', 'Dockyard', '#0ea5e9', 'Portugal', 'WET (UTC+0)'],
  ['Priya Patel', 'cloudgate.com', '', 3120, -37.4, 'Blocked', 'Enterprise', 'Cloudgate', '#f59e0b', 'India', 'IST (UTC+5:30)', 1],
  ['Quinn Baker', 'northpier.com', 'db19/ben_s.jpg', 9120.4, 6.1, 'Active', 'Pro', 'Northpier', '#0891b2', 'Ireland', 'GMT (UTC+0)'],
  ['Rosa Lin', 'tidewell.io', 'db19/ivy_s.jpg', 7410.12, -2.2, 'Pending', 'Starter', 'Tidewell', '#be185d', 'Japan', 'JST (UTC+9)'],
  ['Sam Ortiz', 'gridline.dev', 'dr05/eli.jpg', 6268.25, 1.9, 'Active', 'Enterprise', 'Gridline', '#65a30d', 'Spain', 'CET (UTC+1)'],
  ['Tara Singh', 'lumenly.com', 'db19/sara_s.jpg', 5600, null, 'Inactive', 'Starter', 'Lumenly', '#9333ea', 'India', 'IST (UTC+5:30)']
];
const CQ_FL = {'United States': 'linear-gradient(#3c3b6e 0 34%,#fff 34% 67%,#b22234 67%)', Malaysia: 'linear-gradient(#cc0001 0 34%,#fff 34% 67%,#010066 67%)', Germany: 'linear-gradient(#111 0 34%,#dd0000 34% 67%,#ffce00 67%)', Canada: 'linear-gradient(90deg,#d52b1e 0 28%,#fff 28% 72%,#d52b1e 72%)', Australia: 'radial-gradient(circle at 70% 60%,#fff 0 12%,transparent 13%),#00247d', Poland: 'linear-gradient(#fff 0 50%,#dc143c 50%)', Spain: 'linear-gradient(#aa151b 0 28%,#f1bf00 28% 72%,#aa151b 72%)', Japan: 'radial-gradient(circle,#bc002d 0 34%,#fff 36%)', Italy: 'linear-gradient(90deg,#009246 0 34%,#fff 34% 67%,#ce2b37 67%)', Ireland: 'linear-gradient(90deg,#169b62 0 34%,#fff 34% 67%,#ff883e 67%)', France: 'linear-gradient(90deg,#0055a4 0 34%,#fff 34% 67%,#ef4135 67%)', Brazil: 'radial-gradient(circle,#002776 0 22%,#ffdf00 24% 46%,#009b3a 48%)', Norway: 'linear-gradient(90deg,transparent 0 30%,#00205b 30% 44%,transparent 44%),linear-gradient(transparent 0 40%,#00205b 40% 60%,transparent 60%),#ba0c2f', India: 'linear-gradient(#ff9933 0 34%,#fff 34% 67%,#138808 67%)', Portugal: 'linear-gradient(90deg,#006600 0 40%,#ff0000 40%)'};
const CQ_ST = ['Pending', 'Active', 'Inactive', 'Blocked'];
const CQ_STEPS = {
  bulk: [['一列一列改', '一次改一列', '表格只能一列一列改狀態。每列要點 2 次（打開、選擇），十列就是 20 次。點任一列的狀態標籤試試。'],
    ['加勾選框', '每列加勾選框', '第一步：每列前面加勾選框，表頭再放一個「全選這一頁」。全選只要 1 次點擊。但表格一長，使用者看不到自己到底勾了幾列，也還沒有地方一次改。'],
    ['選取列', '選取列＋設定狀態', '第二步：有勾選時，表格上方換成一條選取列，顯示勾了幾列和合計金額，右邊放「Set Status」。全選、按鈕、選狀態，一共 3 次點擊，十列一起變。'],
    ['驗收', '取消兩列再改', '第三步是驗收：全選後取消其中兩列，選取列要變成 8 列、金額跟著變；設定狀態後只有那 8 列改變，沒勾的兩列維持原樣。']],
  panel: [['開新頁', '點一列就換頁', '點一列就跳到明細頁，表格整個不見。按返回會回到第 1 頁，原本在第 2 頁還要再點一次頁碼：每看一列要多點 2 次，十列就是 20 次。'],
    ['側面板', '改開側面板', '明細改在表格右邊的側面板打開，表格留在原位、頁碼不變。關掉面板只要 1 次點擊。但有個新問題：整個面板一起捲，往下看時名字、分頁和關閉鈕都捲走了。'],
    ['只捲明細', '標題固定，只捲明細', '把名字、分頁標籤、關閉鈕固定在面板上方，底部的動作列也固定，只有中間的明細會捲。捲到哪裡都關得掉、都能切分頁。'],
    ['驗收', '還在第 2 頁', '驗收：在第 2 頁開一列、關掉，表格必須還停在第 2 頁。每列只要 1 次點擊就回到原位，十列從 20 次降到 10 次。']]
};
const cqMoney = v => '$' + v.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const cqIni = n => n.split(' ').map(w => w[0]).join('');
const cqAv = (r, c) => r[2] ? `<img class="cqav ${c || ''}" src="${r[2]}" alt="" loading="lazy">` : `<span class="cqav cqavi ${c || ''}">${cqIni(r[0])}</span>`;
const cqBadge = s => `<span class="cqbd cqs${s[0]}"><i></i>${s}</span>`;
const CQ_I = {
  exp: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19h14"/></svg>', add: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.500"/><path d="M3.500 19c.800-3.200 3.300-5 6.500-5s5.700 1.800 6.500 5M18 7v6M15 10h6"/></svg>',
  sr: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/></svg>', fl: '<svg viewBox="0 0 24 24"><path d="M4 5h16l-6 7.500V19l-4-2v-4.500z"/></svg>', col: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M9.500 5v14M14.500 5v14"/></svg>',
  set: '<svg viewBox="0 0 24 24"><path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/></svg>', del: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.500h4V7M7 7l.800 12h8.400L17 7M10.500 11v5M13.500 11v5"/></svg>',
  lst: '<svg viewBox="0 0 24 24"><path d="M10 7h10M10 12h10M10 17h10M4 7l1.200 1.200L7.500 6M4 12l1.200 1.200L7.500 11M4 17l1.200 1.200L7.500 16"/></svg>', warn: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M12 8v4.500M12 15.500v.500"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3.500" y="6" width="17" height="12" rx="2"/><path d="M4 7.500l8 6 8-6"/></svg>', pen: '<svg viewBox="0 0 24 24"><path d="M5 19l1-4L16 5l3 3L9 18z"/></svg>', chk: '<svg viewBox="0 0 24 24"><path d="M5.500 12.500l4.200 4L18.500 7.500"/></svg>'
};
function cqHTML(name, mode){
  const st = CQ_STEPS[mode];
  return `<div class="cqx" data-mode="${mode}"><div class="cqst"><div class="cqpg">
<div class="cqcap"><p class="cqct"></p><div class="cqcn"><b>0</b><span></span><em></em></div></div>
<div class="cqcard"></div></div></div>
<div class="cqchips">${st.map((s, i) => `<button data-n="${i}">${i + 1} ${s[0]}</button>`).join('')}</div>
<p class="cqzh"></p>
<div class="cqbar"><b>${mode === 'bulk' ? '批次改狀態' : '列明細側面板'}</b><button data-cq="reset">重來</button><button data-cq="auto" class="cqon">自動示範</button></div>
<p class="cqhint">${mode === 'bulk' ? '表格可以直接操作：點狀態標籤改單列、勾選框選多列、Set Status 一次改。右上角會數你點了幾次。表格可以左右滑看其他欄。' : '點任一列看明細，再關掉或返回；右上角會數你花了幾次點擊才回到原本的位置。下方頁碼可以換頁。'}</p></div>`;
}
function initCqs(){
  document.querySelectorAll('.cqx:not([data-on])').forEach(x => {
    x.dataset.on = 1; const thumb = !!x.closest('.card'); if (thumb) x.classList.add('thumb');
    const mode = x.dataset.mode, STEPS = CQ_STEPS[mode], q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], stg = q('.cqst'), pg = q('.cqpg'), card = q('.cqcard');
    const S = {step: 0, page: 0, st: [], sel: new Set(), menu: null, det: null, open: false, tab: 0, clicks: 0, cnt: false, from: 0, done: false, flash: [], auto: true, autoWas: 0, idle: 0, tok: 0}, now = () => Date.now() / 1000;
    new IntersectionObserver(es => es.forEach(e => { x._vis = e.isIntersecting; })).observe(x);
    new ResizeObserver(() => { const k = Math.min(1.4, stg.clientWidth / 480); pg.style.setProperty('--s', k); stg.style.height = k * 640 + 'px'; }).observe(stg);
    const rowsOf = () => CQ_D.map((r, i) => i).slice(S.page * 10, S.page * 10 + 10), selSum = () => [...S.sel].reduce((a, i) => a + CQ_D[i][3], 0);
    const stMenu = (cls) => `<div class="cqmenu ${cls}"><small>Status</small>${CQ_ST.map(s => `<button data-a="opt" data-v="${s}">${cqBadge(s)}</button>`).join('')}</div>`;
    function detailBody(i, wide){ const r = CQ_D[i], kv = (k, v) => `<div class="cqkv"><span>${k}</span><b>${v}</b></div>`, sec = (t, s, b) => `<section class="cqsec"><h6>${t}<small>${s}</small></h6><div>${b}</div></section>`;
      const contact = sec('Contact', 'Who they are and where they work', kv('Email', `${r[0].split(' ')[0].toLowerCase()}@${r[1]}`) + kv('Company', `<i class="cqlg" style="background:${r[8]}">${r[7][0]}</i>${r[7]}`) + kv('Role', 'Designer') + kv('Department', 'Brand') + kv('Location', `<i class="cqflag" style="background:${CQ_FL[r[9]]}"></i>${r[9]}`) + kv('Time zone', r[10]) + kv('Last seen', '1h ago'));
      const account = sec('Account', 'Plan and time as a customer', kv('Plan', `<em class="cqchip">${r[6]}</em>`) + kv('Customer since', 'Jun 9, 2022') + kv('Tenure', '4 yr 4 mo') + kv('Customer ID', 'cus_9Xb4tRk2 ⧉'));
      const activity = sec('Activity', 'What happened recently', kv('Last invoice', 'Dec 1, 2026') + kv('Last login', 'Dec 30, 2026') + kv('Open tickets', '2') + kv('Owner', 'Success team') + kv('Notes', 'Prefers email'));
      const prior = r[4] == null ? null : r[3] / (1 + r[4] / 100);
      const balance = sec('Balance', 'Against the prior statement', kv('Balance', cqMoney(r[3])) + kv('Prior statement', prior ? cqMoney(prior) : 'None') + kv('Change', r[4] == null ? 'No statement yet' : `<u class="${r[4] < 0 ? 'cqdn' : 'cqup'}">${r[4] < 0 ? '↓' : '↑'} ${Math.abs(r[4]).toFixed(1)}%</u>`) + kv('Pending settlement', 'None'));
      const rev = sec('Reversals', 'Already netted into the balance', kv('Amount', '<u class="cqdn">$2,100.00</u>') + kv('Reason', 'Chargeback cluster under risk review') + kv('Settled', 'Sep 18, 2026'));
      return wide ? `<div class="cqcols"><div>${contact}${account}</div><div>${balance}${rev}</div></div>` : (S.tab ? balance + rev : contact + account + activity); }
    const detHead = i => { const r = CQ_D[i]; return `${cqAv(r, 'cqavl')}<div class="cqhn"><b>${r[0]} ${cqBadge(S.st[i])}</b><small>${r[0].split(' ')[0].toLowerCase()}@${r[1]} · ${r[7]}</small></div>`; };
    function render(){ const sc = card.querySelector('.cqscroll'), sl = sc ? sc.scrollLeft : 0, L = mode === 'bulk' ? S.step : 0, has = S.sel.size > 0 && L >= 2, ids = rowsOf(), all = ids.every(i => S.sel.has(i));
      q('.cqcn b').textContent = S.clicks; q('.cqcn span').textContent = mode === 'bulk' ? '次點擊' : '次點擊才回到原位'; q('.cqcn').classList.toggle('cqok', S.done); q('.cqcn em').textContent = S.done ? '✓' : '';
      if (mode === 'panel' && S.step === 0 && S.det != null) { card.innerHTML = `<div class="cqfull"><button class="cqback" data-a="back">← Customers</button><div class="cqdh">${detHead(S.det)}</div>${detailBody(S.det, true)}</div>`; return; }
      card.innerHTML = `<div class="cqmain${S.open ? ' cqdim' : ''}"><div class="cqhd"><div><b>Customers</b><small>24 customers · $139,433.15 in balances</small></div><span class="cqbtn">${CQ_I.exp}Export</span><span class="cqbtn cqblk">${CQ_I.add}Add Customer</span></div>
${has ? `<div class="cqtb cqselbar"><b>${S.sel.size} selected</b><small>· ${cqMoney(selSum())} in balances</small><i></i><button class="cqbtn cqgh" data-a="clear">Clear</button><span class="cqbtn cqred">${CQ_I.del}Delete</span><button class="cqbtn cqblk" data-a="set">${CQ_I.lst}Set Status</button>${S.menu === 'bulk' ? stMenu('cqmbulk') : ''}</div>`
    : `<div class="cqtb"><span class="cqsr">${CQ_I.sr}Search customers…<kbd>/</kbd></span><span class="cqbtn">${CQ_I.fl}Status</span><i></i>${L === 1 && S.sel.size ? `<small class="cqwarn">勾了幾列？看不出來</small>` : `<span class="cqbtn">${CQ_I.col}Columns</span><span class="cqbtn cqsq">${CQ_I.set}</span>`}</div>`}
<div class="cqscroll"><table class="cqtbl${L >= 1 ? ' cqhaschk' : ''}"><thead><tr>${L >= 1 ? `<th class="cqc0"><button class="cqchk${all ? ' cqy' : ''}" data-a="all">${CQ_I.chk}</button></th>` : ''}<th>Customer ↑</th><th class="cqr">Balance ⇅</th><th>Status ⇅</th><th>Plan ⇅</th><th>Company ⇅</th><th>Location ⇅</th><th></th></tr></thead><tbody>
${ids.map(i => { const r = CQ_D[i], s = S.st[i]; return `<tr data-a="row" data-i="${i}" class="${S.sel.has(i) && L >= 1 ? 'cqsel' : ''}${S.flash.includes(i) ? ' cqflash' : ''}${S.det === i && S.open ? ' cqcur' : ''}">${L >= 1 ? `<td class="cqc0"><button class="cqchk${S.sel.has(i) ? ' cqy' : ''}" data-a="chk" data-i="${i}">${CQ_I.chk}</button></td>` : ''}
<td><div class="cqcu">${cqAv(r)}<div><b>${r[0]}</b><small>${r[0].split(' ')[0].toLowerCase()}@${r[1]}</small></div></div></td>
<td class="cqr"><b>${r[11] ? `<i class="cqwi">${CQ_I.warn}</i>` : ''}${cqMoney(r[3])}</b><small class="${r[4] == null ? '' : r[4] < 0 ? 'cqdn' : 'cqup'}">${r[4] == null ? 'No statement yet' : (r[4] < 0 ? '↓ ' : '↑ ') + Math.abs(r[4]).toFixed(1) + '%'}</small></td>
<td class="cqstc">${mode === 'bulk' ? `<button data-a="st" data-i="${i}">${cqBadge(s)}</button>${S.menu === i ? stMenu('') : ''}` : cqBadge(s)}</td>
<td><em class="cqchip">${r[6]}</em></td><td><span class="cqco"><i class="cqlg" style="background:${r[8]}">${r[7][0]}</i>${r[7]}</span></td>
<td><span class="cqloc"><i class="cqflag" style="background:${CQ_FL[r[9]]}"></i><span><b>${r[9]}</b><small>${r[10]}</small></span></span></td><td class="cqmore">···</td></tr>`; }).join('')}</tbody></table></div>
<div class="cqft"><span>Rows per page <em class="cqchip">10 ⌄</em></span><i></i><span>${S.page * 10 + 1} - ${Math.min(24, S.page * 10 + 10)} of 24 customers</span><button data-a="pg" data-p="${Math.max(0, S.page - 1)}" class="cqpgb">‹</button>${[0, 1, 2].map(p => `<button data-a="pg" data-p="${p}" class="cqpgb${p === S.page ? ' cqy' : ''}">${p + 1}</button>`).join('')}<button data-a="pg" data-p="${Math.min(2, S.page + 1)}" class="cqpgb">›</button></div></div>
<button class="cqveil${S.open ? ' cqy' : ''}" data-a="close" aria-label="關閉"></button><aside class="cqpanel${S.open ? ' cqy' : ''}${S.step >= 2 ? ' cqfix' : ''}"></aside>`;
      const s2 = card.querySelector('.cqscroll'); if (s2) s2.scrollLeft = sl; if (S.det != null && mode === 'panel') fillPanel(); S.flash = []; }
    function fillPanel(keep){ const p = card.querySelector('.cqpanel'); if (!p) return; const b0 = p.querySelector('.cqpb'), top = keep ? (S.step >= 2 && b0 ? b0.scrollTop : p.scrollTop) : 0, i = S.det;
      p.innerHTML = `<div class="cqph">${detHead(i)}<span class="cqdots">···</span><button class="cqcl" data-a="close" aria-label="關閉">✕</button></div><div class="cqpt"><button data-a="tab" data-v="0" class="${S.tab ? '' : 'cqy'}">Overview</button><button data-a="tab" data-v="1" class="${S.tab ? 'cqy' : ''}">Billing</button></div>
<div class="cqpb">${detailBody(i)}</div><div class="cqpf">${cqBadge(S.st[i])}<span class="cqcar">⌄</span><i></i><span class="cqbtn">${CQ_I.mail}Email</span><span class="cqbtn cqblk">${CQ_I.pen}Edit</span></div>`;
      if (keep) { const b = p.querySelector('.cqpb'); if (S.step >= 2) b.scrollTop = top; else p.scrollTop = top; } }
    function reset(){ S.st = CQ_D.map(r => r[5]); S.sel = new Set(); S.menu = null; S.det = null; S.open = false; S.tab = 0; S.clicks = 0; S.cnt = false; S.done = false; S.page = mode === 'panel' ? 1 : 0; render(); }
    function act(d){ const a = d.a, i = d.i != null ? +d.i : null;
      if (a === 'st') { S.menu = S.menu === i ? null : i; S.clicks++; }
      else if (a === 'opt') { if (S.menu === 'bulk') { S.flash = [...S.sel]; S.sel.forEach(k => { S.st[k] = d.v; }); S.sel = new Set(); S.done = true; } else if (S.menu != null) { S.st[S.menu] = d.v; S.flash = [S.menu]; } S.menu = null; S.clicks++; }
      else if (a === 'chk') { S.sel.has(i) ? S.sel.delete(i) : S.sel.add(i); S.clicks++; S.menu = null; }
      else if (a === 'all') { const ids = rowsOf(), all = ids.every(k => S.sel.has(k)); ids.forEach(k => all ? S.sel.delete(k) : S.sel.add(k)); S.clicks++; S.menu = null; }
      else if (a === 'set') { S.menu = S.menu === 'bulk' ? null : 'bulk'; S.clicks++; }
      else if (a === 'clear') { S.sel = new Set(); S.menu = null; }
      else if (a === 'pg') { S.page = +d.p; if (S.cnt && !S.done) { S.clicks++; if (S.page === S.from) S.done = true; } }
      else if (a === 'row') { if (mode !== 'panel') return; S.det = i; S.tab = 0; S.from = S.page; S.clicks = 0; S.cnt = true; S.done = false; if (S.step > 0) { if (S.open) { render(); return; } render(); requestAnimationFrame(() => requestAnimationFrame(() => { S.open = true; const p = card.querySelector('.cqpanel'), v = card.querySelector('.cqveil'), m = card.querySelector('.cqmain'); if (p) { p.classList.add('cqy'); v.classList.add('cqy'); m.classList.add('cqdim'); } })); return; } }
      else if (a === 'back') { S.det = null; S.page = 0; S.clicks++; if (S.page === S.from) S.done = true; }
      else if (a === 'close') { if (!S.open) return; S.open = false; S.clicks++; S.done = S.page === S.from; const p = card.querySelector('.cqpanel'), v = card.querySelector('.cqveil'), m = card.querySelector('.cqmain'); p.classList.remove('cqy'); v.classList.remove('cqy'); m.classList.remove('cqdim'); q('.cqcn b').textContent = S.clicks; q('.cqcn').classList.toggle('cqok', S.done); q('.cqcn em').textContent = S.done ? '✓' : ''; card.querySelectorAll('.cqcur').forEach(e => e.classList.remove('cqcur')); return; }
      else if (a === 'tab') { S.tab = +d.v; fillPanel(); return; }
      render(); }
    function go(n){ S.step = n; reset(); q('.cqct').textContent = STEPS[n][1]; q('.cqzh').textContent = STEPS[n][2]; qa('.cqchips button').forEach(b => b.classList.toggle('cqon', +b.dataset.n === n)); }
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; S.autoWas = 1; } }
    card.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || !card.contains(t)) { if (S.menu != null) { S.menu = null; render(); } return; } manual(); act(t.dataset); });
    x.addEventListener('click', e => { const t = e.target.closest('button'); if (!t || card.contains(t)) return; const d = t.dataset;
      if (d.cq === 'auto') { S.auto = !S.auto; t.classList.toggle('cqon', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else S.tok++; return; }
      manual(); if (d.cq === 'reset') go(S.step); else if (d.n != null) go(+d.n); });
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    async function demo(){ const tk = ++S.tok, w = async ms => { do { if (!(await sleep(ms, tk))) return false; } while (x._vis === false || document.hidden); return true; };
      const tap = async (sel, ms) => { const el = card.querySelector(sel); if (!el) return true; el.classList.add('cqtap'); if (!(await w(ms || 420))) return false; act(el.dataset); return w(ms ? ms : 520); };
      const scr = async (to) => { const p = card.querySelector('.cqpanel'); if (!p) return true; const el = S.step >= 2 ? p.querySelector('.cqpb') : p; el.scrollTo({top: to, behavior: 'smooth'}); return w(1100); };
      let n = thumb ? (mode === 'bulk' ? 2 : 2) : S.step;
      while (tk === S.tok) { go(n); if (!(await w(900))) return;
        if (mode === 'bulk') {
          if (n === 0) { for (let i = 0; i < 10; i++) { const f = i < 3 ? 0 : 150; if (!(await tap(`[data-a="st"][data-i="${i}"]`, f))) return; if (!(await tap('.cqmenu [data-v="Blocked"]', f))) return; } }
          if (n === 1) { if (!(await tap('[data-a="all"]'))) return; if (!(await w(1600))) return; }
          if (n === 2) { if (!(await tap('[data-a="all"]'))) return; if (!(await w(500))) return; if (!(await tap('[data-a="set"]'))) return; if (!(await tap('.cqmenu [data-v="Blocked"]'))) return; }
          if (n === 3) { if (!(await tap('[data-a="all"]'))) return; if (!(await tap('[data-a="chk"][data-i="2"]'))) return; if (!(await tap('[data-a="chk"][data-i="5"]'))) return; if (!(await w(700))) return; if (!(await tap('[data-a="set"]'))) return; if (!(await tap('.cqmenu [data-v="Blocked"]'))) return; }
        } else {
          if (n === 0) { if (!(await tap('tr[data-i="12"]'))) return; if (!(await w(1300))) return; if (!(await tap('[data-a="back"]'))) return; if (!(await w(600))) return; if (!(await tap('.cqpgb[data-p="1"]'))) return; }
          if (n === 1) { if (!(await tap('tr[data-i="12"]'))) return; if (!(await w(900))) return; if (!(await scr(260))) return; if (!(await w(700))) return; if (!(await scr(0))) return; if (!(await tap('.cqcl'))) return; }
          if (n === 2) { if (!(await tap('tr[data-i="12"]'))) return; if (!(await w(900))) return; if (!(await scr(260))) return; if (!(await tap('.cqpt [data-v="1"]'))) return; if (!(await w(700))) return; if (!(await tap('.cqcl'))) return; }
          if (n === 3) { if (!(await tap('tr[data-i="13"]'))) return; if (!(await w(1100))) return; if (!(await tap('.cqcl'))) return; if (!(await w(500))) return; if (!(await tap('tr[data-i="17"]'))) return; if (!(await w(900))) return; if (!(await tap('.cqcl'))) return; }
        }
        if (!(await w(2200))) return; n = thumb ? n : (n + 1) % 4; } }
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    go(0); demo();
  });
}
