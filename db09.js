/* DB-09 合約簽署三欄後台（原片：buildindex.dev〈Sealwren — Contracts, redlines and signature workflows〉）
   深色桌面後台：左側窄欄（組織、藍色「New envelope」、四個分頁＋數字徽章、資料夾）、
   右邊「大標題＋一句狀態摘要」、右上日期時間與 Journal（紀錄數）按鈕；內容依頁面分成三欄。
   四頁都能真的操作，自動示範照原片：
   Envelopes：清單 → 合約本體（白紙、襯線字、手寫簽名）→ 簽署人／細節／活動。點「Sign here」鋼筆寫出簽名，
     最後一個簽名落下金色紋章（guilloche 玫瑰紋，照原片 lib/guilloche.ts 的 rosette 算法），一圈圈金光擴散。
   Redlines：版本時間軸、對照文件（刪除線＋底線插入）、條款底線刻度（Yours / Fallback / Never）、還價。
   Renewals：未來 12 個月的費用與收入、甘特式到期時間軸（綠＝到通知日、灰＝通知期、虛線＝自動續約）、取消續約信。
   Chase：卡住的信封（退信、拒簽、連結過期、沒回應）、改地址重寄，列會閃一下飛出。
   每個動作左下角跳出可「Undo」的提示，Journal 數字 +1。
   畫面以 1110×700 的設計尺寸排版，--s 等比縮放；手機可按「放大」左右拖曳看細節。
   對外：slHTML(name)、initSls()。外觀在 style.css 的 .slx。 */
const SL = {W: 1110, H: 700};
const slCl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SL_I = {
  env: 'M3.5 6.5h17v11h-17zM3.5 7l8.5 6 8.5-6',
  red: 'M14.5 4.5l5 5L9 20H4v-5zM12.5 6.5l5 5',
  ren: 'M5 4.5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1zM4 9h16M8.5 3v3M15.5 3v3M9 14.5l2 2 4-4',
  bell: 'M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6 2 6h-15s2-1 2-6zM10 19.5a2 2 0 0 0 4 0M4 5l2 1.5M20 5l-2 1.5',
  fold: 'M3.5 6.5a1 1 0 0 1 1-1h4.5l2 2h8.5a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
  plus: 'M12 5v14M5 12h14', srch: 'M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6zM16 16l4.5 4.5',
  book: 'M5 4.5h11.5a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2zM5 17.5a2 2 0 0 1 2-2h11.5M9 8.5h6',
  chk: 'M5.5 12.5l4 4 9-9', x: 'M6.5 6.5l11 11M17.5 6.5l-11 11', undo: 'M9 7.5 5 11.5l4 4M5 11.5h9.5a4.5 4.5 0 0 1 0 9H11',
  cert: 'M5 4.5h14v11H5zM8.5 8.5h7M8.5 11.5h4.5M14.5 15.5v5l2-1.3 2 1.3v-5',
  ban: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM6 6l12 12', min: 'M6 12h12',
  pen: 'M14.5 4.5l5 5L9.5 19.5l-6 1.5 1.5-6z', loop: 'M5 12a7 7 0 0 1 12-5l2 2M19 4.5V9h-4.5M19 12a7 7 0 0 1-12 5l-2-2M5 19.5V15h4.5',
  send: 'M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4z', doc: 'M6.5 3.5h7.5l4.5 4.5v12.5h-12zM13.5 3.5v5h5M9 13h6M9 16.5h6',
  lock: 'M6.5 11h11v8.5h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'
};
const slI = (k, sw = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SL_I[k]}"/></svg>`;
const SL_AVC = {AC: '#8a5cf6', OF: '#a058e6', TH: '#ef7b2f', KC: '#3b7cf0', 'L&': '#f08a2c', CC: '#f0782c', NO: '#a4865f', DW: '#3d9a6b', TR: '#8a7a68', TM: '#6f6f72', FH: '#c48b60', ES: '#7d8fa8', MC: '#567aa8'};
const slAv = (t, sz = 28) => `<i class="slav" style="width:${sz}px;height:${sz}px;font-size:${(sz * .34).toFixed(1)}px;background:radial-gradient(circle at 35% 28%,${SL_AVC[t] ? `color-mix(in srgb,${SL_AVC[t]} 70%,#fff)` : '#888'},${SL_AVC[t] || '#555'})">${t}</i>`;
/* ---------- guilloche：照原片 rosette(seed, R) ---------- */
function slHash(s){ let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function slCurve(R0, a1, n1, a2, n2, ph){
  /* 半徑 r(θ) = R0 + a1·cos(n1θ + ph) + a2·cos(n2θ − 2ph)，取 720 點閉合 */
  let d = '';
  for (let i = 0; i <= 720; i++){
    const t = i / 720 * Math.PI * 2, r = R0 + a1 * Math.cos(n1 * t + ph) + a2 * Math.cos(n2 * t - ph * 2);
    d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(2) + ' ' + (r * Math.sin(t)).toFixed(2);
  }
  return d + 'Z';
}
function slRosette(seed, R = 46){
  const h = slHash(seed), TAU = Math.PI * 2;
  const pick = (arr, k) => arr[Math.floor(h / k) % arr.length];
  const p1 = pick([16, 18, 20, 22, 24, 26], 1), p2 = pick([5, 6, 7, 8], 7), p3 = pick([9, 10, 11, 12, 13], 31), c1 = pick([5, 6, 7], 101);
  const out = [];
  for (let j = 0; j < c1; j++) out.push(slCurve(R * .8, R * .11, p1, R * .035, p1 * 2, (j * TAU) / c1 / 2));
  for (let j = 0; j < 3; j++) out.push(slCurve(R * .5, R * .07, p3, R * .02, p2 * 2, (j * TAU) / 3 / p3));
  return out;
}
function slSeal(seed){
  const R = 46; let teeth = '';
  for (let i = 0; i <= 96; i++){ const t = i / 96 * Math.PI * 2, r = i % 2 ? 50 : 53; teeth += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(2) + ' ' + (r * Math.sin(t)).toFixed(2); }
  return `<svg class="slseal" viewBox="-60 -60 120 120"><defs><radialGradient id="slg1" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".55" stop-color="#c9973f"/><stop offset="1" stop-color="#7a5418"/></radialGradient><radialGradient id="slg2" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e2be6a"/><stop offset="1" stop-color="#8f6522"/></radialGradient></defs>
<path d="${teeth}Z" fill="url(#slg1)" stroke="#6e4a12" stroke-width=".6"/><circle r="${R}" fill="url(#slg2)" stroke="#5f3f0e" stroke-width=".8"/><circle r="${R - 5}" fill="#2d3a2b"/><g fill="none" stroke="#e6c477" stroke-width=".45" opacity=".85">${slRosette(seed, R - 6).map(d => `<path d="${d}"/>`).join('')}</g>
<g transform="rotate(-8)"><rect x="-15" y="-10" width="30" height="20" rx="1.5" fill="#f5f1e6" stroke="#cdbf9c" stroke-width=".6"/><path d="M-15 -9.5 0 2 15 -9.5" fill="none" stroke="#cdbf9c" stroke-width=".7"/><circle cy="2.5" r="3.2" fill="#c9973f" stroke="#8f6522" stroke-width=".5"/></g></svg>`;
}
/* 鋼筆 */
const SL_PEN = `<svg class="slpen" viewBox="0 0 40 120"><defs><linearGradient id="slpn" x1="0" x2="1"><stop offset="0" stop-color="#050506"/><stop offset=".45" stop-color="#3a3b40"/><stop offset=".6" stop-color="#121214"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="slnb" x1="0" x2="1"><stop offset="0" stop-color="#9c7a36"/><stop offset=".5" stop-color="#f3d991"/><stop offset="1" stop-color="#8a6526"/></linearGradient></defs><path d="M20 118 14 96h12z" fill="url(#slnb)"/><path d="M20 118v-14" stroke="#5a4214" stroke-width=".8"/><rect x="12" y="10" width="16" height="88" rx="7" fill="url(#slpn)"/><rect x="12" y="70" width="16" height="5" fill="url(#slnb)"/><path d="M27 18v38" stroke="url(#slnb)" stroke-width="2.2" stroke-linecap="round"/></svg>`;

/* ---------- 資料 ---------- */
const SL_FOLD = [['Oakhaven Foods', 2], ['Pellerin Freight', 0], ['Kestrel Cycles', 0, 1], ['Tidemark Hotels', 1, 1], ['Lumen & Vale', 0, 1], ['Ashgrove Clinics', 1, 1], ['Corvo Coffee', 2], ['Halvard Mutual', 2], ['Norrland Outdoor', 0], ['Suppliers', 5]];
const SL_ENV = [
  {id: 'AC', n: 'Ashgrove Clinics', t: '08:55', s: 'Patient newsletter data', tag: ['Your turn', 'b'], r: 'DPA', grp: 'turn'},
  {id: 'OF', n: 'Oakhaven Foods', t: '10:41', s: 'Brand and web services, 2027', tag: ['Your turn', 'b'], r: '$186,000', grp: 'turn'},
  {id: 'TH', n: 'Tidemark Hotels', t: 'Tue 17:05', s: 'Retainer, 2027 season', tag: ['With Priya', 'a'], r: '$96,000', grp: 'cli'},
  {id: 'KC', n: 'Kestrel Cycles', t: 'Mon 08:47', s: 'Spring campaign', tag: ['With Ines', 'a'], r: '$42,500', grp: 'cli'},
  {id: 'L&', n: 'Lumen & Vale', t: '09:47', s: 'Eyewear launch', tag: ['Bounced', 'r'], r: 'NDA', grp: 'cli'},
  {id: 'CC', n: 'Corvo Coffee', t: '17 Nov', s: 'Merchandise run', tag: ['Expired', 'r'], r: '$12,400', grp: 'cli'}
];
const SL_CL = [
  {k: '4.2', h: 'Payment', st: 'past', del: 'thirty (30)', ins: 'sixty (60)', pre: 'Invoices are payable within ', post: ' days of receipt.', sub: 'Payment terms', ask: 'They ask 60 days', ticks: ['30 days', '45 days', '60 days'], why: 'Sixty days doubles the time your cash is out.', counter: '45 days', cins: 'forty-five (45)', acc: 'Accept 60 days', pos: .92, you: .5},
  {k: '7.3', h: 'Ownership of deliverables', st: 'past', del: 'payment in full.', ins: 'their creation.', pre: 'Ownership of the Deliverables passes to the Client upon ', post: '', sub: 'Intellectual property', ask: 'They ask: on creation', ticks: ['On payment', 'On milestone', 'On creation'], why: 'Handing over before payment removes your leverage.', counter: 'on milestone', cins: 'each paid milestone.', acc: 'Accept on creation', pos: .92, you: .5},
  {k: '9.1', h: 'Limitation of liability', st: 'past', del: 'one (1)', ins: 'one (1)', pre: "Each party's total liability under this Agreement shall not exceed ", post: ' times the fees paid in the twelve (12) months before the claim.', sub: 'Liability cap', ask: 'Asked 1×', ticks: ['2×', '1.5×', '1×'], why: "A cap of one year's fees is under the line you never cross.", counter: '1.5×', cins: 'one and a half (1.5)', acc: 'Accept 1×', pos: .92, you: .5},
  {k: '10.4', h: 'Confidentiality', st: 'fall', del: 'three (3)', ins: 'five (5)', pre: 'These obligations last for ', post: ' years after the end of this Agreement.', sub: 'Term of confidentiality', ask: 'They ask 5 years', ticks: ['3 years', '5 years', '10 years'], why: 'Five years is your fallback. You can accept it.', counter: '4 years', cins: 'four (4)', acc: 'Accept 5 years', pos: .5, you: .25},
  {k: '11.2', h: 'Termination for convenience', st: 'past', del: 'ninety (90)', ins: 'thirty (30)', pre: 'Either party may end this Agreement without cause on ', post: " days' written notice.", sub: 'Notice period', ask: 'They ask 30 days', ticks: ['90 days', '60 days', '30 days'], why: 'Thirty days leaves the team unbooked on short notice.', counter: '60 days', cins: 'sixty (60)', acc: 'Accept 30 days', pos: .92, you: .5},
  {k: '15.1', h: 'Governing law', st: 'fine', del: 'Portugal.', ins: 'Belgium.', pre: 'This Agreement is governed by the laws of ', post: '', sub: 'Jurisdiction', ask: 'They ask Belgium', ticks: ['Portugal', 'EU state', 'Elsewhere'], why: 'Any EU jurisdiction is fine for this contract.', counter: 'Portugal', cins: 'Portugal.', acc: 'Accept Belgium', pos: .4, you: .1}
];
const SL_REN = {
  pay: [['Fieldnote Analytics', 'Analytics licence', 18400, 6, 43, 'Analytics licence, Ghent'], ['Loomstock Images', 'Image library seats', 6240, 35, 65], ['Sprocket Print', 'Print framework', 9600, 135, 165], ['Quayside Offices', 'Studio lease', 52800, 179, 269], ['Parcelpoint Couriers', 'Courier account', 3900, 234, 246]],
  get: [['Tidemark Hotels', 'Brand retainer', 84000, 5, 36], ['Ashgrove Clinics', 'Clinic campaigns', 48500, 46, 106], ['Corvo Coffee', 'Social content', 36000, 92, 121], ['Oakhaven Foods', 'Web platform care', 61000, 172, 230], ['Halvard Mutual', 'Annual design', 72000, 257, 300]]
};
const SL_CHASE = [
  {id: 'L&', n: 'Lumen & Vale', no: '№ 2614, Eyewear launch', tag: ['Email bounced', 'r'], sub: 'Bounced 09:49', rem: 'No reminder yet', doc: 'Mutual non-disclosure agreement, Eyewear launch', who: ['Freja Holm', 'Founder', 'freja@lumenvale.exmple', 'signer 1 of 2'], tl: [['Sent to freja@lumenvale.exmple', '09:47', ''], ['Bounced: no mailbox at that address', '09:49', 'r']], fix: 'freja@lumenvale.example'},
  {id: 'NO', n: 'Norrland Outdoor', no: '№ 2597, Winter catalogue', tag: ['Declined', 'r'], sub: 'Elin declined Fri 09:30', rem: 'No reminder yet', doc: 'Order form, Winter catalogue', who: ['Elin Strand', 'Operations director', 'elin.strand@norrland.example', 'signer 1 of 2'], tl: [['Sent to elin.strand@norrland.example', '24 Nov', ''], ['Elin declined', 'Fri 09:30', 'r']], quote: '“The prices are last year\'s. Please send the catalogue with the new rates and we will sign.”'},
  {id: 'CC', n: 'Corvo Coffee', no: '№ 2599, Merchandise run', tag: ['Link expired', 'r'], sub: 'Expired 1 Dec, never opened', rem: 'No reminder yet', doc: 'Purchase order, Merchandise run', who: ['Rui Matos', 'Head of brand', 'rui@corvo.example', 'signer 1 of 1'], tl: [['Sent to rui@corvo.example', '17 Nov', ''], ['Link expired unopened', '1 Dec', 'r']]},
  {id: 'TH', n: 'Tidemark Hotels', no: '№ 2603, Retainer, 2027 season', tag: ['No answer', 'a'], sub: 'Priya has had it 7 days', rem: '<span>Reminded <b>Sun</b></span><b>09:00</b>', doc: 'Retainer agreement, 2027 season', who: ['Priya Nair', 'Marketing lead', 'priya@tidemark.example', 'signer 2 of 2'], tl: [['Sent to priya@tidemark.example', '26 Nov', ''], ['Reminder sent', 'Sun 09:00', '']]},
  {id: 'KC', n: 'Kestrel Cycles', no: '№ 2608, Spring campaign', tag: ['No answer', 'a'], sub: 'Ines has had it 5 days', rem: 'No reminder yet', doc: 'Campaign brief, Spring', who: ['Ines Ferro', 'Founder', 'ines@kestrel.example', 'signer 1 of 1'], tl: [['Sent to ines@kestrel.example', '28 Nov', '']]}
];

function slHTML(name){
  const nav = [['env', 'Envelopes', 'env'], ['red', 'Redlines', 'red'], ['ren', 'Renewals', 'ren'], ['chase', 'Chase', 'bell']];
  return `<div class="slx" role="img" aria-label="${name}">
<div class="slbar"><b>合約簽署後台</b><button type="button" data-sl="zoom">放大</button><button type="button" data-sl="auto" class="on">自動示範</button></div>
<div class="slst"><div class="slpg">
<aside class="slsb"><div class="org"><i class="lg"></i><div><b>Sealwren</b><small>Brightmoor Studio</small></div></div>
<button class="newe" data-a="new">${slI('plus', 2.2)}New envelope</button>
<nav>${nav.map(n => `<button data-p="${n[0]}">${slI(n[2])}<span>${n[1]}</span><i class="nb"></i></button>`).join('')}</nav>
<small class="sfh">Folders</small><div class="folds">${SL_FOLD.map(f => `<div>${slI('fold', 1.6)}<span>${f[0]}</span>${f[2] ? '<i class="od"></i>' : ''}<em>${f[1]}</em></div>`).join('')}</div>
<div class="me">${slAv('TM', 24)}<div><b>Theo Marsh</b><small>Managing director</small></div></div></aside>
<main class="slmain"><header class="slhd"><div><h1></h1><p></p></div><div class="clk"><small>Thursday 3 December</small><b>10:41</b></div><button class="jr">${slI('book', 1.7)}Journal<i>8</i></button></header>
<div class="slview"></div></main>
<div class="sltoast"><i></i><div><b></b><small></small></div><button data-a="undo">${slI('undo', 2)}Undo</button><button class="tx" data-a="tclose">${slI('x', 2)}</button></div>
<div class="slcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg></div>
</div></div>
<p class="slhint">左欄切換四頁｜Sign here 簽名蓋章・Counter 還價・Cancel renewal 取消續約・Send 改地址重寄｜提示框可 Undo</p></div>`;
}

/* ---------- 各頁 ---------- */
function slEnvPage(S){
  const turn = SL_ENV.filter(e => S.env[e.id].grp === 'turn'), cli = SL_ENV.filter(e => S.env[e.id].grp !== 'turn');
  const sealed = S.sealed, cur = SL_ENV.find(e => e.id === S.envSel) || SL_ENV[1];
  const item = e => { const st = S.env[e.id]; return `<button class="ei${e.id === S.envSel ? ' on' : ''}" data-env="${e.id}">${slAv(e.id, 28)}<div><div class="r1"><b>${e.n}</b><time>${st.t || e.t}</time></div><small>${e.s}</small><div class="r3"><span class="tg ${st.tag[1]}">${st.tag[1] === 'rd' ? '<i></i>' : ''}${st.tag[0]}</span><em>${e.r}</em></div></div></button>`; };
  const oak = cur.id === 'OF';
  const sigs = [['Dana Whitfield', 'Signed Wed 16:22', 'DW', 1], ['Tomás Ruiz', 'Signed 10:41', 'TR', 1], ['You', sealed ? 'Signed 10:41' : 'Managing director', 'TM', sealed]];
  const det = [['Fees', '$186,000 a year'], ['Payment', '30 days'], ['Liability cap', "2× a year's fees"], ['Ends on notice', '90 days'], sealed ? ['Seal', 'SW-2611-3E3B36'] : ['Links expire', '16 Dec, 09:14']];
  const act = [[sealed, 'zk', 'Brand and web services, 2027 signed by you and sealed', '10:41'], [1, 'zk', 'Tomás Ruiz signed Brand and web services, 2027', '10:41, Oakhaven Foods'], [1, 'b', 'Tomás Ruiz opened Brand and web services, 2027', '10:38, Oakhaven Foods'], [1, 'zk', 'Dana Whitfield signed Brand and web services, 2027', 'yesterday 16:22, Oakhaven Foods']].filter(a => a[0]);
  return `<div class="slenv">
<section class="slp ls"><div class="lh"><b>All envelopes</b><small>${S.sealed ? 4 : 5} open</small></div><div class="segm"><b class="on">All</b><b>To sign</b><b>Out</b><b>Sealed</b></div><div class="slin">${slI('srch')}<span>Client, title or N°</span></div>
<small class="gh">Your turn <em>${turn.length}</em></small>${turn.map(item).join('')}<small class="gh">With clients <em>${cli.length}</em></small>${cli.map(item).join('')}</section>
<section class="ctr"><div class="ch"><span class="no">№ 2611</span><span class="tg ${sealed && oak ? 'zk' : 'b'} stt">${sealed && oak ? 'Sealed' : 'Your turn'}</span><span class="sp"></span><button class="tb">${sealed && oak ? slI('cert') + 'Certificate' : slI('ban') + 'Void'}</button><span class="zm"><b>${slI('min', 2)}</b>100%<b>${slI('plus', 2)}</b></span></div>
<h2>${cur.n}</h2><p class="cs">${oak ? 'Master services agreement, $186,000 a year' : cur.s + (cur.r.startsWith('$') ? ', ' + cur.r : '')}</p>
<div class="paper"><div class="pt"><span>◆ Brightmoor Studio</span><span class="spn"><b>№ 2611</b><small>Page 9 of 9</small></span></div><em class="it">Master services agreement</em><h3>${oak ? 'Brand and web services, 2027' : cur.s}</h3><small class="bt">between Brightmoor Studio, Lisbon, and ${cur.n}, Porto</small><hr>
<p><b>16.3 Counterparts.</b> This Agreement may be signed in counterparts and by electronic signature. Each counterpart is an original, and together they form one agreement.</p><p><b>16.4 Entire agreement.</b> This Agreement, its statements of work and the data processing addendum are the whole agreement between the parties on its subject.</p><p class="sb"><em>Signed by the parties on the dates below.</em></p>
<div class="ssgs"><div><small>For ${cur.n}</small><span class="sig done">Dana Whitfield</span><b>Dana Whitfield</b><i>Head of legal</i><em class="ok">${slI('chk', 2.4)}Signed 2 Dec 2026, 16:22</em></div>
<div class="me2"><small>For Brightmoor Studio</small><span class="sig mine${sealed ? ' done' : ''}">Theo Marsh</span>${sealed ? '' : `<button class="here" data-a="sign">${slI('pen', 2)}Sign here</button>`}<b>Theo Marsh</b><i>Managing director</i><em class="${sealed ? 'ok' : 'yt'}">${sealed ? slI('chk', 2.4) + 'Signed 3 Dec 2026, 10:41' : 'Your turn to sign'}</em></div>
<div><span class="sig done">Tomás Ruiz</span><b>Tomás Ruiz</b><i>Chief financial officer</i><em class="ok">${slI('chk', 2.4)}Signed 3 Dec 2026, 10:41</em></div>
<div class="sealw">${sealed ? `<div class="sealin">${slSeal('SW-2611-3E3B36')}</div>` : '<span class="ph">Seal set with<br>the last signature</span>'}</div></div>
<div class="pf"><span>Signed electronically through Sealwren</span><span>${sealed ? 'Seal SW-2611-3E3B36' : '2 of 3 signatures'}</span></div>
<div class="penw">${SL_PEN}</div><div class="rings"><i></i><i></i><i></i><i></i></div></div></section>
<section class="rt"><div class="rh"><small>Signers</small><small>sent Wed 09:14</small></div><div class="slp ssgl">${sigs.map(s => `<div>${slAv(s[2], 24)}<span><b>${s[0]}</b><small>${s[1]}</small></span>${s[3] ? `<i class="ck">${slI('chk', 3)}</i>` : '<i class="tg b">Your turn</i>'}</div>`).join('')}</div>
<div class="rh"><small>Details</small></div><div class="slp dtl">${det.map(d => `<div><span>${d[0]}</span><b>${d[1]}</b></div>`).join('')}</div>
<div class="rh"><small>Activity</small></div><div class="slp act">${act.map(a => `<div><i class="${a[1]}"></i><span>${a[2]}<small>${a[3]}</small></span></div>`).join('')}</div></section></div>`;
}
function slScale(c, S){
  const done = S.cl[c.k] === 'countered';
  return `<div class="scl"><div class="bar"><i class="z1"></i><i class="z2"></i><i class="z3"></i></div><span class="tk" style="left:16%"></span><span class="tk" style="left:50%"></span><span class="tk" style="left:84%"></span>
<b class="bub ask" style="left:${(c.pos * 100).toFixed(0)}%">${c.ask}</b>${done ? `<b class="bub you" style="left:${(c.you * 100).toFixed(0)}%">You ${c.counter}</b>` : ''}
<div class="tl"><span style="left:16%"><b>${c.ticks[0]}</b>Yours</span><span style="left:50%"><b>${c.ticks[1]}</b>Fallback</span><span style="left:84%"><b>${c.ticks[2]}</b>Never</span></div></div>`;
}
function slRedPage(S){
  const c = SL_CL.find(x => x.k === S.clSel), st = k => S.cl[k];
  const lab = {past: ['Past your line', 'r'], fall: ['At your fallback', 'a'], fine: ['Fine', 'zk'], countered: ['Countered', 'zk']};
  const open = SL_CL.filter(x => st(x.k) !== 'countered').length;
  const tl = [['You, 6 Nov', 1], ['Pellerin, 13 Nov', 2], ['You, 18 Nov', 3], ['Pellerin, 2 Dec', 4], ['Your answer, today', 5]];
  const clause = x => {
    const s = st(x.k), cd = s === 'countered', L = lab[s] || lab.past;
    return `<div class="cl ${L[1]}${x.k === S.clSel ? ' on' : ''}" data-cl="${x.k}"><i class="lb"></i>${cd ? `<i class="cc">${slI('chk', 3)}</i>` : ''}<div class="ct"><b>${x.k} ${x.h}</b><em class="${L[1]}">${L[0]}</em></div><p>${x.pre}<s>${x.del}</s> <u class="${cd ? 'gr' : ''}">${cd ? `<span class="tw">${x.cins}</span>` : x.ins}</u>${x.post}</p></div>`;
  };
  const doneC = st(c.k) === 'countered';
  return `<div class="slred"><section class="slp lft"><div class="tlh"><small>Negotiation with Pellerin Freight</small><small>27 days, 4 versions</small></div>
<div class="vt"><i class="svl"></i>${tl.map((t, i) => `<span class="${i === 3 ? 'cur' : ''}${i === 4 ? ' nx' : ''}" style="left:${(3 + i * 23.5).toFixed(1)}%"><i>${t[1]}</i><small>${t[0]}</small></span>`).join('')}</div>
<div class="paper pr"><div class="lg2"><span><i></i>Pellerin Freight's edits</span><span><i class="y"></i>Your answers</span><small>SW-2615, version 4<br>received yesterday 17:48</small></div><em class="it">Master services agreement</em><h3>Brand and digital services</h3><small class="bt">The clauses Pellerin Freight changed, in the order of the agreement</small>
${SL_CL.map(clause).join('')}<div class="pf"><span>Unchanged clauses are left out</span><span>6 changes in version 4</span></div></div></section>
<div class="rcol"><section class="slp foc"><div class="fh2"><b>${c.k} ${c.h}</b><span class="tg ${(lab[c.st] || lab.past)[1]}">${(lab[c.st] || lab.past)[0]}</span></div><small>${c.sub}</small>${slScale(c, S)}<p>${c.why}</p>
${doneC ? `<div class="res"><i>${slI('pen', 2)}</i><div><b>Countered with ${c.counter}</b><small>Goes out in the next version</small></div><button data-a="reopen">${slI('undo', 2)}Reopen</button></div>` : `<button class="pri" data-a="counter">${slI('pen', 2)}Counter with ${c.counter}</button><div class="two"><button>${c.acc}</button><button>Reject</button></div>`}</section>
<section class="slp sum"><div class="sh"><span class="no">№ 2615</span><div><b>Mathis Claes, Pellerin Freight</b><small>Sent version 4 yesterday 17:48</small></div></div><div class="sr2"><b>${open} of 6 open</b><small>3 changes past your line</small></div>
<div class="segs">${SL_CL.map(x => `<i class="${st(x.k) === 'countered' ? 'b' : (lab[x.st] || lab.past)[1]}"></i>`).join('')}</div>
${SL_CL.map(x => `<button class="sli${x.k === S.clSel ? ' on' : ''}" data-cl="${x.k}"><i class="${st(x.k) === 'countered' ? 'b' : (lab[x.st] || lab.past)[1]}"></i>${x.k} ${x.h}<em>${st(x.k) === 'countered' ? 'Countered' : 'Open'}</em></button>`).join('')}
<button class="dis">${slI('send', 2)}Answer ${open} more to send version 5</button></section></div></div>`;
}
const SL_MON = ['Dec', 'Jan 2027', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
function slRenPage(S){
  const span = {today: 365, d30: 30, d90: 90, m6: 182}[S.look], px = d => (d / span * 100);
  const row = (r, i, g) => {
    const can = g === 'pay' && i === 0 && S.cancelled, sel = g === 'pay' && i === S.renSel;
    const n = Math.min(r[3], span), e = Math.min(r[4], span);
    let bars;
    if (can) bars = `<i class="stop">${slI('ban', 2.4)}</i><i class="gy cn" style="left:0;width:${px(e)}%"></i><i class="end" style="left:${px(e)}%"></i><em class="lbl" style="left:calc(${px(e)}% + 8px)">Ends 15 Jan, not renewed</em>`;
    else bars = `<i class="gn" style="width:${px(n)}%"></i><i class="fl" style="left:${px(n)}%"></i><i class="gy" style="left:${px(n)}%;width:${px(e - n)}%"></i><i class="ds" style="left:${px(e)}%"></i>${g === 'get' && i === 0 ? '<em class="nt">notice by 8 Dec</em>' : ''}`;
    return `<button class="rr${sel ? ' on' : ''}" data-ren="${g}${i}"><span><b>${r[0]}</b><small>${r[1]}, $${r[2].toLocaleString('en-US')}</small></span><span class="trk">${bars}</span></button>`;
  };
  const months = S.look === 'today' ? SL_MON.map((m, i) => [m, (i === 0 ? 0 : (i * 30.4 - 2)) / 365 * 100]) : S.look === 'm6' ? SL_MON.slice(0, 6).map((m, i) => [m, (i === 0 ? 0 : (i * 30.4 - 2)) / 182 * 100]) : S.look === 'd90' ? [['3 Dec', 0], ['1 Jan', 31], ['1 Feb', 66], ['1 Mar', 97]] : [['3 Dec', 0], ['10 Dec', 23], ['17 Dec', 47], ['24 Dec', 70], ['31 Dec', 93]];
  const can = S.cancelled;
  return `<div class="slren"><section class="slp big"><div class="stt3"><div><small>Costs, next 12 months</small><b>$${(can ? 74685 - 16255 : 74685).toLocaleString('en-US')}</b></div><div><small>Income, next 12 months</small><b>$301,500</b></div><div><small>Notice dates within 30 days</small><b class="am">${can ? 1 : 2}</b></div><div class="la"><small>Look ahead</small><span class="segm2">${[['today', 'Today'], ['d30', '30 days'], ['d90', '90 days'], ['m6', '6 months']].map(l => `<button data-look="${l[0]}" class="${S.look === l[0] ? 'on' : ''}">${l[1]}</button>`).join('')}</span></div></div>
<div class="gnt"><div class="mh"><span></span><span class="mr">${months.map(m => `<i style="left:${m[1].toFixed(1)}%">${m[0]}</i>`).join('')}<b class="today">Today</b></span></div><i class="tline"></i>
<small class="gl">You pay <em>5 agreements</em></small>${SL_REN.pay.map((r, i) => row(r, i, 'pay')).join('')}<small class="gl">Pays you <em>5 agreements</em></small>${SL_REN.get.map((r, i) => row(r, i, 'get')).join('')}</div></section>
<section class="slp rdt"><div class="rdh"><b>Fieldnote Analytics</b><span class="tg n">You pay</span></div><small>Analytics licence, Ghent</small>
<div class="kv"><div><small>A year</small><b>$18,400</b></div><div><small>Term</small><b>12 months</b></div><div><small>This term ends</small><b>15 Jan 2027</b></div><div><small>Notice needed</small><b>37 days</b></div></div>
<div class="inf">${can ? 'Ends on 15 Jan 2027. $16,255 less committed over the next 12 months.' : 'Renews on 15 Jan 2027 for 12 more months unless you give notice by 9 Dec.'}</div>
${can ? `<button class="sec2" data-a="autorenew">${slI('loop', 2)}Back on auto-renew</button>` : `<button class="dng" data-a="cancel">${slI('ban', 2)}Cancel renewal</button>`}
<div class="ltr${can ? ' in' : ''}"><small>Brightmoor Studio to Fieldnote Analytics, Ghent</small><b>Notice of non-renewal</b><p>We give notice that the analytics licence will not renew. It ends at the close of its current term on 15 Jan 2027.</p><span class="sig">Theo Marsh</span><div class="penw">${SL_PEN}</div></div>
<div class="nx"><small>Next notice dates</small>${[['8 Dec', 'Tidemark Hotels', 'in 5 days', 1], ...(can ? [] : [['9 Dec', 'Fieldnote Analytics', 'in 6 days', 1]]), ['7 Jan', 'Loomstock Images', 'in 35 days'], ['17 Jan', 'Ashgrove Clinics', 'in 45 days'], ['3 Mar', 'Corvo Coffee', 'in 90 days']].slice(0, 4).map(n => `<div><i class="${n[3] ? 'a' : ''}">${n[0]}</i><span>${n[1]}</span><em>${n[2]}</em></div>`).join('')}</div></section></div>`;
}
function slChasePage(S){
  const list = SL_CHASE.filter(c => !S.chased[c.id]), c = SL_CHASE.find(x => x.id === S.chSel) || list[0];
  return `<div class="slch"><section class="slp chl"><small class="gh">Needs you <em>${list.length}</em></small>${list.map(x => `<button class="chi${x.id === c.id ? ' on' : ''}" data-ch="${x.id}">${slAv(x.id, 30)}<span class="nm"><b>${x.n}</b><small>${x.no}</small></span><span class="smid"><i class="tg ${x.tag[1]}">${x.tag[0]}</i><small>${x.sub}</small></span><span class="rm">${x.rem}</span></button>`).join('')}
<p class="why">An envelope comes here when its email bounces, a signer declines, its link expires, or someone has held it 2 days without a reminder.</p></section>
<section class="slp chd"><div class="h"><span class="no">${c.no.split(',')[0]}</span><span class="st ${c.tag[1]}">${c.tag[0]}</span></div><h2>${c.n}</h2><small class="ds">${c.doc}</small><hr>
<div class="who"><div><b>${c.who[0]}</b><small>${c.who[1]}</small><em class="${c.tag[0] === 'Email bounced' ? 'bad' : ''}">${c.who[2]}</em></div><small>${c.who[3]}</small></div>
<div class="tlc">${c.tl.map(t => `<div class="${t[2]}"><i></i><span>${t[0]}<small>${t[1]}</small></span></div>`).join('')}</div>${c.quote ? `<blockquote>${c.quote}</blockquote>` : ''}
<div class="ft">${c.fix ? `<small>The right address</small><div class="slin ad">${c.fix}</div><small class="fr">From Freja's card in your signers.</small><button class="pri" data-a="resend">${slI('send', 2)}Send to this address</button>` : `<div class="two2"><button class="pri">${slI('doc', 2)}${c.tag[0] === 'Declined' ? 'Send a new version' : 'Send a reminder'}</button><button>${slI('ban', 2)}Void</button></div>`}</div><i class="plane">${slI('send', 2)}</i></section></div>`;
}
const SL_HEAD = {
  env: S => ['Envelopes', S.sealed ? 'Aoife Byrne signed for Ashgrove Clinics at 08:55. Yours is the last signature.' : 'Tomás Ruiz signed for Oakhaven Foods at 10:41. 2 envelopes wait for your signature.'],
  red: S => ['Redlines', `Pellerin Freight sent version 4 yesterday at 17:48. ${S.cl['9.1'] === 'countered' ? 2 : 3} changes are past your line.`],
  ren: S => ['Renewals', 'The next notice date is 8 Dec, in 5 days: Tidemark Hotels, brand retainer.'],
  chase: S => ['Chase', `${4 - Object.keys(S.chased).length + 0} envelopes will not move on their own.`]
};

let slIO_ = null;
function initSls(){
  if (!slIO_ && 'IntersectionObserver' in window) slIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.slx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.slst'), pg = q('.slpg'), view = q('.slview'), toast = q('.sltoast'), cur = q('.slcur');
    let S;
    const fresh = () => ({page: 'env', sealed: 0, envSel: 'OF', env: Object.fromEntries(SL_ENV.map(e => [e.id, {grp: e.grp, tag: e.tag.slice(), t: e.t}])), cl: Object.fromEntries(SL_CL.map(c => [c.k, c.st])), clSel: '9.1', look: 'today', cancelled: 0, renSel: 0, chased: {}, chSel: 'L&', journal: 8, undo: null, auto: true, tok: 0, zoom: 0, scale: 1});
    S = fresh();
    function fit(){
      const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / SL.W) : w / SL.W; S.scale = s;
      pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (SL.H * s).toFixed(1) + 'px';
      st.classList.toggle('zoomed', !!S.zoom && s > w / SL.W + .001); q('.slsz') && 0;
      pg.style.width = SL.W + 'px'; st.querySelector('.slpg').parentNode.style.setProperty('--pw', (SL.W * s).toFixed(1) + 'px');
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (slIO_) slIO_.observe(x);
    function badges(){
      const nb = {env: SL_ENV.filter(e => S.env[e.id].grp === 'turn').length, red: SL_CL.filter(c => S.cl[c.k] !== 'countered').length - 1, ren: S.cancelled ? 1 : 2, chase: 5 - Object.keys(S.chased).length};
      qa('.slsb nav [data-p]').forEach(b => { const k = b.dataset.p, i = b.querySelector('.nb'); i.textContent = nb[k]; i.classList.toggle('bl', k !== 'red'); b.classList.toggle('on', k === S.page); });
      q('.jr i').textContent = S.journal;
    }
    function render(anim){
      const [h, p] = SL_HEAD[S.page](S); q('.slhd h1').textContent = h; q('.slhd p').textContent = p;
      const html = {env: slEnvPage, red: slRedPage, ren: slRenPage, chase: slChasePage}[S.page](S);
      if (anim){ view.classList.add('out'); clearTimeout(S.rT); S.rT = setTimeout(() => { view.innerHTML = html; view.className = 'slview ' + S.page + ' pre'; void view.offsetWidth; view.classList.remove('pre'); }, 160); }
      else { view.innerHTML = html; view.className = 'slview ' + S.page; }
      badges();
    }
    function showToast(kind, t, s, undo){
      S.undo = undo || null; toast.className = 'sltoast ' + kind; toast.querySelector('i').innerHTML = slI(kind === 'r' ? 'x' : 'chk', 2.8);
      toast.querySelector('b').textContent = t; toast.querySelector('small').textContent = s;
      void toast.offsetWidth; toast.classList.add('in'); clearTimeout(S.tT); S.tT = setTimeout(() => toast.classList.remove('in'), 4200);
    }
    const sleep = (ms, tk) => new Promise((res, rej) => { const t0 = performance.now(); (function w(){ if (tk !== undefined && tk !== S.tok) return rej(0); if (performance.now() - t0 >= ms && x._vis !== false) return res(); setTimeout(w, x._vis === false ? 300 : Math.min(50, ms)); })(); });
    /* ---- 動作 ---- */
    async function sign(tk){
      if (S.sealed || S.busy) return; S.busy = 1;
      const paper = q('.slenv .paper'), sig = q('.sig.mine'), here = q('.here'), pen = q('.slenv .penw');
      try {
        here && here.classList.add('gone');
        const pr = paper.getBoundingClientRect(), sr = sig.getBoundingClientRect(), s = S.scale;
        const sx = (sr.left - pr.left) / s, sy = (sr.top - pr.top) / s, sw = sr.width / s, sh = sr.height / s;
        pen.style.left = sx + 'px'; pen.style.top = (sy + sh * .55 - 112) + 'px'; pen.classList.add('on');
        sig.classList.add('wr');
        const t0 = performance.now(), D = 1500;
        await new Promise(res => { (function f(now){ const u = slCl((now - t0) / D), e = u; sig.style.clipPath = `inset(-20% ${((1 - e) * 100).toFixed(1)}% -30% 0)`; const wob = Math.sin(u * 38) * 5 + Math.sin(u * 13) * 3; pen.style.transform = `translate(${(e * sw).toFixed(1)}px,${wob.toFixed(1)}px) rotate(28deg)`; if (u < 1 && x.isConnected) requestAnimationFrame(f); else res(); })(t0); });
        sig.style.clipPath = ''; sig.classList.add('done'); pen.classList.add('lift');
        await sleep(350);
        const prev = JSON.stringify({sealed: S.sealed, env: S.env, journal: S.journal});
        S.sealed = 1; S.env.OF = {grp: 'cli', tag: ['Sealed', 'zk'], t: '10:41'}; S.journal++;
        render(0);
        const ring = q('.slenv .rings'), seal = q('.slenv .sealin');
        if (seal){ seal.classList.add('drop'); ring.classList.add('go'); }
        showToast('zk', 'Signed and sealed', '№ 2611, Oakhaven Foods', () => { const o = JSON.parse(prev); S.sealed = o.sealed; S.env = o.env; S.journal = o.journal; render(0); });
      } finally { S.busy = 0; }
    }
    async function counter(){
      const k = S.clSel; if (S.cl[k] === 'countered') return; const prevSt = S.cl[k];
      S.cl[k] = 'countered'; S.journal++; render(0);
      const tw = q(`.cl[data-cl="${k}"] .tw`); if (tw){ const full = tw.textContent; tw.textContent = ''; for (let i = 1; i <= full.length; i++){ tw.textContent = full.slice(0, i); await sleep(28); } }
      const c = SL_CL.find(z => z.k === k);
      showToast('b', 'Countered', `${k} ${c.h}, ${c.counter}`, () => { S.cl[k] = prevSt; S.journal--; render(0); });
    }
    async function cancelRen(){
      if (S.cancelled) return; S.cancelled = 1; S.journal++; render(0);
      const ltr = q('.ltr'), sig = ltr.querySelector('.sig'), pen = ltr.querySelector('.penw');
      sig.style.clipPath = 'inset(-20% 100% -30% 0)'; ltr.classList.add('in');
      await sleep(450);
      pen.classList.add('on'); const t0 = performance.now(), D = 1300;
      await new Promise(res => { (function f(now){ const u = slCl((now - t0) / D); sig.style.clipPath = `inset(-20% ${((1 - u) * 100).toFixed(1)}% -30% 0)`; pen.style.transform = `translate(${(u * 92).toFixed(1)}px,${(Math.sin(u * 34) * 4).toFixed(1)}px) rotate(28deg)`; if (u < 1 && x.isConnected) requestAnimationFrame(f); else res(); })(t0); });
      pen.classList.add('lift');
      showToast('r', 'Renewal cancelled', 'Fieldnote Analytics. Notice sent', () => { S.cancelled = 0; S.journal--; render(0); });
    }
    async function resend(){
      const id = S.chSel; if (S.chased[id]) return;
      const row = q(`.chi[data-ch="${id}"]`), pl = q('.slch .plane');
      pl.classList.add('fly'); row && row.classList.add('glitch');
      await sleep(520);
      S.chased[id] = 1; S.journal++; S.chSel = SL_CHASE.find(c => !S.chased[c.id]).id; render(0);
      showToast('b', 'Sent to the new address', 'freja@lumenvale.example', () => { delete S.chased[id]; S.chSel = id; S.journal--; render(0); });
    }
    function go(p){ if (p === S.page) return; S.page = p; render(1); }
    function handle(t, tk){
      const p = t.closest('[data-p]'), a = t.closest('[data-a]'), env = t.closest('[data-env]'), cl = t.closest('[data-cl]'), lk = t.closest('[data-look]'), ren = t.closest('[data-ren]'), ch = t.closest('[data-ch]');
      if (p){ go(p.dataset.p); return; }
      if (a){ const k = a.dataset.a;
        if (k === 'sign') sign(tk); else if (k === 'counter') counter(); else if (k === 'cancel') cancelRen(); else if (k === 'resend') resend();
        else if (k === 'undo'){ if (S.undo){ S.undo(); S.undo = null; } toast.classList.remove('in'); }
        else if (k === 'tclose') toast.classList.remove('in');
        else if (k === 'reopen'){ S.cl[S.clSel] = SL_CL.find(c => c.k === S.clSel).st; render(0); }
        else if (k === 'autorenew'){ S.cancelled = 0; render(0); }
        return; }
      if (env){ S.envSel = env.dataset.env; render(0); return; }
      if (cl){ S.clSel = cl.dataset.cl; render(0); return; }
      if (lk){ S.look = lk.dataset.look; render(0); return; }
      if (ren){ S.renSel = +ren.dataset.ren.slice(3); return; }
      if (ch){ S.chSel = ch.dataset.ch; render(0); return; }
    }
    pg.addEventListener('click', e => { if (thumb) return; if (e.isTrusted) touch(); handle(e.target); });
    q('[data-sl="auto"]').addEventListener('click', e => { if (S.auto){ stop(); } else { e.currentTarget.classList.add('on'); S.auto = true; run(); } });
    q('[data-sl="zoom"]').addEventListener('click', e => { S.zoom = !S.zoom; e.currentTarget.classList.toggle('on', S.zoom); e.currentTarget.textContent = S.zoom ? '縮回' : '放大'; fit(); });
    st.addEventListener('pointerdown', e => { if (e.isTrusted) touch(); }, {passive: true});
    function touch(){ if (S.auto) stop(); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto){ q('[data-sl="auto"]').classList.add('on'); S.auto = true; run(); } }, 16000); }
    function stop(){ S.auto = false; S.tok++; cur.classList.remove('on'); q('[data-sl="auto"]').classList.remove('on'); }
    /* ---- 自動示範 ---- */
    const CP = {x: 640, y: 420};
    function rel(el){ const r = el.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale || 1; return {x: (r.left + r.width / 2 - R.left) / s, y: (r.top + r.height / 2 - R.top) / s}; }
    async function moveTo(sel, tk, dur = 700){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el) return null;
      const p = rel(el), fr = {...CP}, t0 = performance.now(); cur.classList.add('on');
      await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = slCl((now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; CP.x = fr.x + (p.x - fr.x) * e; CP.y = fr.y + (p.y - fr.y) * e - Math.sin(u * Math.PI) * 24; cur.style.transform = `translate(${CP.x.toFixed(1)}px,${CP.y.toFixed(1)}px)`; if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
      return el;
    }
    async function click(sel, tk, dur){ const el = await moveTo(sel, tk, dur); if (!el) return; await sleep(140, tk); cur.classList.add('dn'); const r = document.createElement('i'); r.className = 'slrip'; r.style.left = CP.x + 'px'; r.style.top = CP.y + 'px'; pg.appendChild(r); setTimeout(() => r.remove(), 600); handle(el, tk); await sleep(150, tk); cur.classList.remove('dn'); }
    async function run(){
      const tk = ++S.tok;
      try {
        const keep = {auto: S.auto, zoom: S.zoom, scale: S.scale}; S = Object.assign(fresh(), keep, {tok: tk}); render(0);
        showToast('zk', 'Tomás Ruiz signed', 'Your countersignature is next');
        await sleep(1600, tk);
        await click('.here', tk); await sleep(3600, tk);
        await click('[data-p="red"]', tk); await sleep(1300, tk);
        await moveTo('.foc .scl', tk, 600); await sleep(500, tk);
        await click('.foc .pri', tk); await sleep(2200, tk);
        await click('.sum .sli[data-cl="4.2"]', tk); await sleep(1800, tk);
        await click('[data-p="ren"]', tk); await sleep(1400, tk);
        await moveTo('.rr[data-ren="pay0"]', tk, 600); await sleep(500, tk);
        await click('.rdt .dng', tk); await sleep(3200, tk);
        await click('[data-p="chase"]', tk); await sleep(1300, tk);
        await moveTo('.chd .ad', tk, 600); await sleep(500, tk);
        await click('.chd .pri', tk); await sleep(2600, tk);
        await click('[data-p="env"]', tk); await sleep(1200, tk);
        cur.classList.remove('on'); await sleep(800, tk);
        if (S.auto) run();
      } catch (e){ /* 中斷 */ }
    }
    render(0);
    run();
  });
}
