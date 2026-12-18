/* DB-15 Agenvolt AI 代理指揮台（12 頁深色控制台：能量流、軌道艦隊圖、接線盤、審批鏈、代理牆…）
   近黑底＋頂部強調色暖光；左側可收合分組側欄、頂列（麵包屑、⌘K 搜尋、Ask AI、通知、5 色強調色切換、深淺主題、頭像）。
   頁面：Ops Overview（儀表、Token 流、待審、即時跑動跑馬燈、預算警告）、Energy Flow（Sankey 帶粒子、Work／Tool view、暫停粒子、Rewire）、
   Fleet Map（軌道遙測圖：滑過追蹤光纖、點工具看爆炸半徑）、Patch Bay（頻道×代理插孔矩陣＋發光線纜，點插孔接／拔）、
   Review Desk（佇列、草稿可改、證據、10 秒復原）、Approval Chain（可拖曳節點、從埠拉線，錯誤連線會抖動說明原因）、
   Agent Wall（電源開關、自主等級三段、預算條）、Agent Builder（節點畫布＋沙盒測試，節點依序亮起）、Agent Templates（分類篩選、安裝草稿）、
   Guardrails（規則庫、政策板格子點選循環、規則編輯器）、Workflows（成功漏斗長出、篩選、暫停）、Usage & Budgets（串流圖滑動讀數、燒錢環、燒錢條）。
   數字進頁時亂碼滾動後定格。設計尺寸 1280×820，以 --s 等比縮放；手機可按「放大」左右拖曳。對外：awHTML(name)、initAws()。外觀在 style.css 的 .awx。 */
const AW = {W: 1280, H: 820};
const awS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const AW_I = {
  logo: '<circle cx="12" cy="12" r="8.2"/><path d="M13 6.8 9.2 12.6h3.4l-1.3 4.6 3.9-5.9h-3.4z" fill="currentColor" stroke="none"/>', side: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M9.5 5v14"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  flow: '<path d="M4 7h4c4 0 4 10 8 10h4M4 17h4c1.6 0 2.5-1.6 3.2-3.5M12.8 9.5C13.5 7.6 14.4 7 16 7h4"/>', rev: '<path d="M4 13.5 6.5 6h11l2.5 7.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><path d="M4 13.5h4.5l1 2h5l1-2H20"/>',
  bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5M9.5 13h.01M14.5 13h.01M9.5 16.2h5"/><circle cx="12" cy="4.3" r="1"/>', wf: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h3a3 3 0 0 1 3 3v0a3 3 0 0 0 3 3M8 18h3a3 3 0 0 0 3-3v0a3 3 0 0 1 3-3"/>',
  use: '<path d="M4.5 16a7.5 7.5 0 1 1 15 0"/><path d="m12 16 3.5-4.5"/><path d="M4.5 19.5h15"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
  search: '<circle cx="11" cy="11" r="6.3"/><path d="m16 16 4 4"/>', spark: '<path d="M12 3.5l1.7 5.3 5.3 1.7-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7zM18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>', sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>', chevD: '<path d="m7 10 5 5 5-5"/>', chevU: '<path d="m7 14 5-5 5 5"/>', chevR: '<path d="m10 7 5 5-5 5"/>',
  check: '<path d="m5.5 12.5 4.2 4.2L18.5 8"/>', x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', plus: '<path d="M12 5v14M5 12h14"/>', undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9a5 5 0 0 1 0 10h-2"/>',
  redo: '<path d="m15 7 4.5 4.5L15 16"/><path d="M19 11.5h-9a5 5 0 0 0 0 10h2"/>', save: '<path d="M5 4.5h11l3.5 3.5v11.5h-14.5z"/><path d="M8 4.5v5h7v-5M8 19.5v-5h8v5"/>', send: '<path d="M20 4 9.5 14.5M20 4l-6.5 16-4-5.5-5.5-4z"/>',
  pause: '<rect x="7" y="5.5" width="3.2" height="13" rx="1"/><rect x="13.8" y="5.5" width="3.2" height="13" rx="1"/>', play: '<path d="M8 5.5v13l10-6.5z"/>', shuf: '<path d="M4 7h3.5c4.5 0 4.5 10 9 10H20M17 14l3 3-3 3M4 17h3.5c1.5 0 2.5-1 3.3-2.5M13.2 9.5C14 8 15 7 16.5 7H20M17 4l3 3-3 3"/>',
  ext: '<path d="M13.5 5H19v5.5M19 5l-8 8M17 14v4.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1h4.5"/>', pow: '<path d="M12 4v7"/><path d="M7.5 7a7 7 0 1 0 9 0"/>', reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4M4.5 4.5v4h4"/>',
  layout: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M13 16.5h7"/>', warn: '<path d="M12 4.5 20.5 19h-17z"/><path d="M12 10v4M12 16.6h.01"/>',
  bolt: '<path d="M13 3.5 6 13.5h5l-1 7 7-10h-5z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>', dot3: '<circle cx="6" cy="12" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="18" cy="12" r=".9"/>'
};
const awI = (k, w) => awS(AW_I[k], w);
/* 八個代理：鍵、名、職務、色、跑動、tokens、健康、花費、上限、自主（0 Suggest／1 Draft & wait／2 Auto） */
const AW_AG = [
  ['atlas', 'Atlas', 'Dispatch orchestrator', '#3aa6ff', 1842, '3.4M', 97.8, 342, 450, 1], ['nova', 'Nova', 'Customer support', '#8f6dff', 1586, '3.1M', 95.8, 340, 400, 1],
  ['piper', 'Piper', 'Shipment tracking', '#2fd38a', 1284, '2.6M', 97.1, 267, 350, 2], ['ledger', 'Ledger', 'Billing & invoices', '#f2be3d', 1102, '2.1M', 98.2, 198, 300, 1],
  ['scout', 'Scout', 'Carrier sourcing', '#ff5fa2', 846, '1.6M', 96.4, 151, 250, 0], ['echo', 'Echo', 'Voice & calls', '#22c7d6', 702, '1.2M', 95.1, 132, 200, 1],
  ['sage', 'Sage', 'Knowledge & SOPs', '#9be15d', 268, '0.8M', 99.0, 96, 180, 2], ['warden', 'Warden', 'Compliance watch', '#ff6b81', 149, '0.5M', 99.3, 82, 170, 0]
];
const AW_CH = [['Email', 3128], ['Chat', 2418], ['WhatsApp', 1402], ['Voice', 831]];
const AW_OUT = [['Auto-sent', 2288, 'ac'], ['Escalated', 347, 'pk'], ['Completed (no send)', 5144, 'gr']];
/* 頻道×代理 30 天跑動（Patch Bay 與 Sankey 共用；0＝空插孔） */
const AW_MX = [
  [780, 620, 460, 640, 300, 0, 200, 128], [600, 760, 520, 260, 178, 70, 30, 0], [320, 120, 304, 162, 251, 194, 31, 20], [141, 86, 0, 0, 97, 505, 0, 2]
];
function awBot(i, sz){
  const a = AW_AG[i], v = i % 4;
  const eye = [`<circle cx="9.3" cy="12.6" r="1.35" fill="currentColor"/><circle cx="14.7" cy="12.6" r="1.35" fill="currentColor"/>`, `<rect x="7.8" y="11.6" width="8.4" height="2.2" rx="1.1" fill="currentColor"/>`, `<path d="M8.3 13q1-1.6 2 0M13.7 13q1-1.6 2 0" stroke="currentColor" stroke-width="1.4" fill="none"/>`, `<rect x="8.4" y="11.4" width="2.4" height="2.6" rx=".6" fill="currentColor"/><rect x="13.2" y="11.4" width="2.4" height="2.6" rx=".6" fill="currentColor"/>`][v];
  const ant = [`<path d="M12 7.2V5" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="4.4" r="1.1" fill="currentColor"/>`, `<path d="M9 7.4 8 5.2M15 7.4l1-2.2" stroke="currentColor" stroke-width="1.4"/>`, ``, `<path d="M10 7.2h4" stroke="currentColor" stroke-width="1.6"/>`][(i + 1) % 4];
  return `<i class="awbot${sz ? ' ' + sz : ''}" style="--c:${a[3]}"><svg viewBox="0 0 24 24">${ant}<rect x="6" y="7.4" width="12" height="10.6" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.5"/>${eye}<path d="M10.4 15.6h3.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M4.6 11.4v3M19.4 11.4v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></i>`;
}
const awF = n => n.toLocaleString('en-US');
const awEy = s => `<div class="aweye">${s}</div>`;
function awHead(eye, title, sub, right){ return `<header class="awph"><div>${awEy(eye)}<h1>${title}</h1><p>${sub}</p></div>${right || ''}</header>`; }
const awSc = (v, cls) => `<b class="awsc${cls ? ' ' + cls : ''}" data-sc>${v}</b>`;
function awKpis(first){
  const k = [[first || 'Awaiting approval', '23', 'am'], ['Inbox unread', '47', ''], ['Tokens', '15.3M', ''], ['Spend / $2,000 · 80.4%', '$1,608', 'ac'], ['Success', '97.1%', ''], ['Runs', '7,779', '']];
  return `<div class="awkp">${k.map(([l, v, c]) => `<div><small>${l}</small>${awSc(v, c)}</div>`).join('')}</div>`;
}
/* 面積線圖（SVG，跟著強調色） */
function awArea(pts, w, h, id, opt = {}){
  const n = pts.length, mx = opt.max || Math.max(...pts) * 1.15, X = i => (i / (n - 1)) * w, Y = v => h - (v / mx) * h;
  let d = `M0 ${Y(pts[0]).toFixed(1)}`; for (let i = 1; i < n; i++) { const x0 = X(i - 1), x1 = X(i), y0 = Y(pts[i - 1]), y1 = Y(pts[i]), cx = (x0 + x1) / 2; d += ` C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
  const d2 = pts.map((p, i) => [X(i), Y(p * (opt.inner || .62))]); let e = `M0 ${d2[0][1].toFixed(1)}`; for (let i = 1; i < n; i++) { const cx = (d2[i - 1][0] + d2[i][0]) / 2; e += ` C${cx.toFixed(1)} ${d2[i - 1][1].toFixed(1)} ${cx.toFixed(1)} ${d2[i][1].toFixed(1)} ${d2[i][0].toFixed(1)} ${d2[i][1].toFixed(1)}`; }
  return `<svg class="awarea" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ac);stop-opacity:.42"/><stop offset="1" style="stop-color:var(--ac);stop-opacity:0"/></linearGradient><filter id="${id}g" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#${id})"/><path d="${e} L${w} ${h} L0 ${h}Z" style="fill:var(--ac)" opacity=".16"/><path d="${d}" fill="none" style="stroke:var(--ac)" stroke-width="5" opacity=".45" filter="url(#${id}g)"/><path class="awline" d="${d}" fill="none" style="stroke:var(--ac)" stroke-width="1.8" pathLength="1"/>
<circle cx="${w}" cy="${Y(pts[n - 1]).toFixed(1)}" r="3" style="fill:var(--ac)"/></svg>`;
}
const AW_T7 = [420, 470, 520, 600, 560, 640, 690, 660, 600, 540, 500, 470, 430, 410, 395, 400, 410];
const AW_T30 = [420, 480, 500, 430, 520, 520, 530, 505, 560, 470, 500, 530, 610, 500, 520, 520, 600, 540, 530, 500, 560, 690, 520, 515, 510, 640, 480, 420, 380, 300];
/* ---------- 頁面 ---------- */
const AW_Q = [['Q-001', 1, 'R2', 'Awaiting review', 'Re: Where is my pallet? Delivery moved to Thu', 'Hi Dana, your pallet NL-4821 missed the 2 PM linehaul out of Joliet. It is now on the 6 AM truck and will arrive Thursday before noon. I have added a $40 credit to your account for the delay.'],
  ['Q-002', 1, 'R2', 'Awaiting review', 'Re: Damaged carton on PO 7713', 'Thanks for the photos, Marco. I opened claim CL-2290 for the two damaged cartons and asked the carrier for a reweigh. You will get a replacement ship date within 24 hours.'],
  ['Q-003', 3, 'R1', 'Billing $640', 'Invoice INV-30418 adjustment', 'Adjusting INV-30418 by $640 for the detention charge disputed on Dec 9. Customer has 2 prior adjustments this quarter, both approved.'],
  ['Q-004', 0, 'R3', 'Dispatch delay 2h 40m', 'Reassign load L-5520 to Carrier 14', 'Driver for L-5520 reported a breakdown near Gary, IN. Carrier 14 can pick up at 4:30 PM with no rate change. Customer ETA slips 2h 40m.'],
  ['Q-005', 4, 'R4', 'Outside guardrails', 'Spot quote Chicago → Dallas $2,310', 'Quote is 6% above the 30-day lane median ($2,180). Two carriers declined at median. Recommend accepting to protect Friday pickup.'],
  ['Q-006', 7, 'R5', 'Compliance flag', 'Hazmat docs missing on shipment HZ-118', 'Shipment HZ-118 lists UN1993 but no shipper declaration is attached. Holding release until the declaration is uploaded.']];
const AW_TPL = [['Customs Broker AI', 'Compliance', 'Cross-border clearance', 'Pre-validates commercial invoices, HS codes, and consignee tax IDs before port arrival.', ['SNOWFLAKE', 'CONFLUENCE', 'GMAIL'], 'Draft & wait', 7],
  ['Cargo Claims Triage', 'Support', 'Damage & POD claims', 'Collects POD photos, matches carrier liability limits, and drafts settlement offers under $250.', ['ZENDESK', 'STRIPE', 'GOOGLE DRIVE'], 'Draft & wait', 1],
  ['Spot Rate Negotiator', 'Operations', 'Lane procurement', 'Benchmarks 30-day lane rates and drafts carrier quotes within historical margin guardrails.', ['SHIPSTATION', 'SALESFORCE', 'SLACK'], 'Suggest only', 0],
  ['Reefer Temp Watchdog', 'Operations', 'Cold-chain telemetry', 'Monitors IoT reefer excursions and auto-opens a hold when product leaves the 2–8 °C band.', ['SAMSARA', 'TWILIO', 'SLACK'], 'Auto', 2],
  ['Freight AR Collector', 'Finance', 'Net-30 receivables', 'Reconciles signed PODs against open Stripe invoices and sends a polite chase on day 31.', ['STRIPE', 'QUICKBOOKS', 'GMAIL'], 'Draft & wait', 3],
  ['Warehouse SOP Coach', 'Operations', 'Floor Q&A assistant', 'Answers dock and packing SOP questions with the exact page and revision it came from.', ['CONFLUENCE', 'NOTION', 'SLACK'], 'Suggest only', 6]];
const AW_WF = [['wf-01', 'New shipment intake', [0, 2, 5], 'Event', '(shipment.created)', 214, 93.9, 1], ['wf-02', 'Customer reply triage', [1, 6], 'Event', '(email.received)', 186, 93.5, 1], ['wf-03', 'Invoice chase', [3, 1], 'Scheduled', '', 158, 94.3, 1],
  ['wf-04', 'Driver delay handler', [5, 0, 2], 'Event', '(driver.delay)', 132, 93.9, 1], ['wf-05', 'Warehouse exception', [4, 0], 'Event', '(warehouse.exception)', 118, 94.1, 1], ['wf-06', 'Knowledge refresh', [6], 'Scheduled', '', 96, 93.8, 1],
  ['wf-07', 'Carrier onboarding', [4, 7], 'Manual', '', 32, 90.6, 0], ['wf-08', 'Customs pre-check', [7, 3], 'Event', '(customs.filed)', 54, 92.6, 1], ['wf-09', 'Weekly ops digest', [6, 0], 'Scheduled', '', 16, 100, 0]];
const AW_RULES = [['Spend limits', 6], ['Content & tone', 6], ['Data access', 5], ['Escalation triggers', 4], ['Compliance', 3]];
const AW_RN = {'Spend limits': ['Per-run cost > $0.40', 'Daily agent cap 80%', 'Refund over $250', 'Spot quote > median +5%', 'Model upgrade request', 'Batch > 200 sends'],
  'Content & tone': ['No legal promises', 'Apology must offer next step', 'No competitor names', 'Max 120 words to customers', 'No ETA without carrier ping', 'Plain language score ≥ 60'],
  'Data access': ['PII masked in drafts', 'No raw card data', 'Customer notes read-only', 'Rate sheets internal only', 'Driver phone hidden'],
  'Escalation triggers': ['Negative sentiment ≥ 0.7', 'Delay > 2 h', 'VIP account', 'Third reply in thread'], 'Compliance': ['Hazmat docs present', 'Customs HS code verified', 'Sanctions screening']};
function awPg(){
  const ch = AW_CH, ag = AW_AG;
  return {
    overview: {crumb: ['Command', 'Overview'], h: S => `${awHead('Command · Northloop Logistics · 30-day window', 'Ops overview', 'Good morning, Khanh. 8 agents on the floor, one shared pool, one queue.', '<span class="awlive"><i></i>LIVE</span>')}${awKpis()}
<div class="awg ov1"><section class="awcd awchg" data-a="go" data-p="usage">${awEy('Shared pool')}<h4>Charge</h4>
<svg class="awgauge" viewBox="0 0 200 170"><defs><filter id="awgg"><feGaussianBlur stdDeviation="3.5"/></filter></defs><path d="M37 140A75 75 0 1 1 163 140" class="tr"/><path d="M37 140A75 75 0 1 1 163 140" class="gl" pathLength="100" filter="url(#awgg)"/><path d="M37 140A75 75 0 1 1 163 140" class="vl" pathLength="100"/>
<g class="wl"><path d="M163.5 58.5l10-6"/></g><text x="33" y="160">0%</text><text x="153" y="160">100%</text></svg>
<div class="awgv"><small>Pool used</small><b data-sc>80.4%</b><span>$1,608 / $2,000</span><em>Past 80% warn line</em></div><p class="awnote">Click the gauge to open Usage &amp; Budgets</p></section>
<section class="awcd awts">${awEy('Tokens · Last 7 days (D24–D30)')}<h4>Token stream</h4><div class="awmc">${awEy('Month cost')}<b data-sc>$1,608</b><small>of $2,000 pool · 80.4%</small></div>
<div class="awch" data-ch="t7"><div class="awyl"><span>800K</span><span>400K</span><span>0</span></div>${awArea(AW_T7, 600, 150, 'awa1', {max: 820})}<div class="awx2">${['D24', 'D25', 'D26', 'D27', 'D28', 'D29', 'D30'].map(d => `<span>${d}</span>`).join('')}</div><i class="awxh"></i><i class="awxd"></i><div class="awxt"><b></b><small></small></div></div>
<p class="awnote l">30-day total <b>15.3M tokens</b><span>Median latency <b>1.6s</b></span></p></section></div>
<div class="awg ov2"><section class="awcd awap">${awEy('<span class="awqn">23</span> awaiting')}<h4>Approve next</h4><button class="awlk" data-a="go" data-p="review">Open desk →</button>
<div class="awql">${AW_Q.slice(0, 4).map((q, i) => `<div class="awqi" data-q="${i}"><i class="awdt"></i><div><b>${q[0]}</b><small>${ag[q[1]][1]} · ${q[2]} · ${q[3]}</small></div><button class="awok" data-a="qok" aria-label="Approve">${awI('check', 2.4)}</button><button class="awno" data-a="qno" aria-label="Reject">${awI('x', 2)}</button></div>`).join('')}</div></section>
<section class="awcd awlr">${awEy('Fleet')}<h4>Live runs</h4><span class="awtag">Simulated</span><div class="awlrl"></div></section>
<section class="awcd awbw" data-a="go" data-p="usage"><div class="awbwh">${awBot(1)}<div>${awEy('Budget warning')}<h4>Nova at 85.0%</h4></div></div><b class="awbig">$340 <span>/</span> $400</b><div class="awbar"><i style="width:85%"></i><u style="left:80%"></u></div><p>Only agent past the 80% line. Opens Usage &amp; Budgets.</p></section></div>`},
    flow: {crumb: ['Command', 'Flow'], h: S => `${awHead('Command · Flow · Signature', 'Energy flow', 'Channels → agents → outcomes, sized by real 30-day run counts. Orange is work that reached a customer; grey completed without a send.')}
<div class="awtb"><span class="awchip lv"><i></i>LIVE</span><span class="awchip">LAST 30 DAYS</span><button class="awchip bt" data-a="fpause">${awI('pause')}<span>Pause particles</span></button><button class="awchip bt" data-a="frew">${awI('shuf')}<span>Rewire</span></button></div>
<div class="awtb2"><span class="awseg"><button data-a="fview" data-v="work" class="on">${awI('check', 2.2)}Work view</button><button data-a="fview" data-v="tool">Tool view</button></span><span class="awrt"><small>Runs total</small><b data-sc>7,779</b><small>Strip (ports on)</small><b class="ac" data-sc>7,779</b></span></div>
<section class="awcd awsk"><canvas></canvas><div class="awskt"><b></b><small></small></div></section>`},
    fleet: {crumb: ['Command', 'Fleet Map'], h: S => `${awHead('Command · Fleet map · New', 'Fleet map', 'Every agent, knowledge source, tool and workflow as an orbital telemetry map — hover any node to trace fiber streams, click a tool for blast radius.')}
<div class="awst"><div><small>Nodes</small>${awSc('62')}<span>8 agents · 24 sources · 18 tools · 12 workflows</span></div><div><small>Edges</small>${awSc('96')}<span>47 agent-tool · 24 agent-source · 25 workflow-agent</span></div></div>
<div class="awtb2"><span class="awfl">${['Agents', 'Tools', 'Sources', 'Workflows'].map(k => `<button class="awchip bt on" data-a="fmf" data-k="${k}">${awI('check', 2.4)}${k}</button>`).join('')}</span><label class="awfind">${awI('search')}<span class="awin"><input type="text" placeholder="Find a node" aria-label="Find a node"></span></label></div>
<div class="awg fm"><section class="awcd awfm"><canvas></canvas></section><div class="awfmr"><section class="awcd">${awEy('Inspector')}<h4 class="awin1">Hover or click a node</h4><p class="awin2">Hover dims unrelated streams. Click any tool module to simulate an outage and compute its exact blast radius.</p></section>
<section class="awcd">${awEy('Connections')}<h4>Edge list</h4><div class="awel"><p>Select a node.</p></div></section></div></div>`},
    patch: {crumb: ['Command', 'Routing Patch Bay'], h: S => `${awHead('Command · Routing patch bay · New', 'Patch bay', 'Channel → agent → tool wiring as a physical hardware matrix. Hover any row, agent, or socket to trace its live cable path across both banks; click to patch or unpatch.', '<span class="awdemo">DEMO</span><button class="awbtn ac" data-a="toast" data-m="Preview: routing changes apply to new runs only">≡ Preview</button>')}
<div class="awst"><div><small>Runs (locked)</small>${awSc('7,779')}</div><div><small>Bank A jacks</small><b class="awsc ac"><span class="awja">27</span> / 32</b></div><div><small>Bank B jacks</small><b class="awsc ac"><span class="awjb">47</span> / 144</b></div></div>
<section class="awcd awpb"><div class="awpbh"><div><h4>Bank A · Channels × agents</h4><p>Top 5 primary cables glow at rest — hover any channel or agent to isolate its patch cords</p></div><small class="awpbs"><span class="awja">27</span> / 32 locked · session 27</small></div>
<div class="awmx"><svg class="awcab"></svg><div class="awmh"><span></span>${ag.map((a, j) => `<span data-j="${j}">${awBot(j, 'sm')}<b>${a[1]}</b></span>`).join('')}</div>
${ch.map((c, i) => `<div class="awmr" data-i="${i}"><span class="awml"><b>${c[0]}</b><i class="awport"></i></span>${ag.map((a, j) => `<button class="awjk${AW_MX[i][j] ? ' on' : ''}" data-a="jack" data-i="${i}" data-j="${j}"><small>${AW_MX[i][j] || '—'}</small><i></i></button>`).join('')}</div>`).join('')}</div></section>
<section class="awcd awpb2"><div class="awpbh"><div><h4>Bank B · Agents × tools</h4><p>47 of 144 jacks patched. Each lit socket is a tool an agent may call.</p></div></div><div class="awbb">${ag.map((a, i) => `<div><b style="color:${a[3]}">${a[1]}</b>${Array.from({length: 18}, (_, j) => `<i class="${((i * 7 + j * 5) % 18) < 6 - (i > 5 ? 1 : 0) ? 'on' : ''}" style="--c:${a[3]}"></i>`).join('')}</div>`).join('')}</div></section>`},
    review: {crumb: ['Command', 'Review Desk'], h: S => `${awHead('Command · Review desk', 'Review desk', 'Approve, edit in place, or reject with a reason. Every action has a 10-second undo.')}${awKpis('Awaiting review')}
<div class="awst four"><div class="am"><small>Awaiting</small><b class="awsc awrq" data-sc>23</b></div><div class="gr"><small>Approved</small><b class="awsc awra" data-sc>148</b></div><div class="rd"><small>Rejected</small><b class="awsc awrr" data-sc>17</b></div><div class="ac"><small>Escalations</small><b class="awsc" data-sc>227</b></div></div>
<section class="awcd awtt">${awEy('Tokens · Last 7 days (D24–D30)')}<h4>Token trend</h4><div class="awmc">${awEy('Month cost')}<b data-sc>$1,608</b><small>80.4% of $2,000</small></div><div class="awch sm">${awArea(AW_T7, 600, 80, 'awa2', {max: 900})}</div></section>
<div class="awg rv"><section class="awcd awrqc"><div class="awrqh"><h4>Queue · <span class="awrq">23</span></h4><button class="awlk" data-a="rok">${awI('check', 2)}Approve</button></div><div class="awrql">${AW_Q.map((q, i) => `<button class="awrqi${i ? '' : ' on'}" data-a="rsel" data-q="${i}"><i class="awcbx"></i>${awBot(q[1], 'xs')}<span><b>${q[0]}</b><small>${ag[q[1]][1]} · ${q[2]}</small></span><em>${q[3]}</em></button>`).join('')}</div></section>
<section class="awcd awdr">${awEy('Draft · <span class="awdq">Q-001</span>')}<h4>Open draft</h4><div class="awdch"></div><div class="awdsub"></div><span class="awtaw"><textarea class="awdta" aria-label="Draft reply" spellcheck="false"></textarea></span><div class="awdbt"><button class="awbtn ac" data-a="rok">${awI('check', 2.2)}Approve &amp; send</button><button class="awbtn" data-a="redit">Edit tone</button><button class="awbtn" data-a="rno">${awI('x', 2)}Reject</button></div></section>
<section class="awcd awev">${awEy('Why the agent wrote this')}<h4>Evidence</h4>${awEy('Agent reasoning')}<ul class="awevl"></ul>${awEy('Sources')}<div class="awevs"></div><div class="awcf"><small>Confidence</small><span><i></i></span><b></b></div></section></div>`},
    chain: {crumb: ['Command', 'Approval Chain'], h: S => `${awHead('Command · Approval chain · New', 'Approval chain', 'Who approves what: source agent → rule → reviewer → timeout → outcome. Drag nodes; drag from a port to connect — invalid connections shake and say why.')}
<div class="awst"><div class="awrs">${[['R1', 39], ['R2', 64], ['R3', 45], ['R4', 25], ['R5', 15]].map(([r, n], i) => `<span><small>${r}</small><b class="awsc${i ? '' : ' ac'}" data-sc>${n}</b></span>`).join('')}</div><div><small>Submitted</small>${awSc('188')}<span>39 + 64 + 45 + 25 + 15</span></div></div>
<div class="awg ch"><section class="awcd awcg"><svg class="awcgs"></svg><div class="awcgn"></div><div class="awcge"></div></section>
<section class="awcd awcr">${awEy('Rule R1')}<h4>Billing &gt; $500</h4>${awEy('Source agents')}<span class="awsa">${awBot(3, 'xs')}Ledger</span><div class="awkv"><span>Items · 30 days</span><b>39</b></div>${awEy('Billing amount over ($)')}
<label class="awinp"><span class="awin"><input type="text" inputmode="numeric" value="500" aria-label="Billing threshold"></span></label><p class="awmono">session-local threshold · locked 39 total · <span class="awthn">39</span> items</p><button class="awbtn ac wide" data-a="thr">Save threshold</button>
<div class="awkv"><span>Reviewer</span><b>Ops Lead</b></div><div class="awkv"><span>SLA</span><b class="awmono">after 4h → escalate</b></div>${awEy('Approved / rejected / awaiting')}<div class="awtri"><i style="flex:31"></i><i style="flex:4"></i><i style="flex:4"></i></div><p class="awmono">31 · 4 · 4</p></section></div>`},
    agents: {crumb: ['Team', 'Agents'], h: S => `${awHead('Team · Agents', 'Agent wall', 'The whole fleet on one wall: who is healthy, who is close to cap. Power switch = deployed / paused.', `<button class="awbtn ac" data-a="toast" data-m="New agent opens in Agent Builder">${awI('plus', 2.2)}New agent</button>`)}
<div class="awst"><div><small>Agents</small>${awSc('8')}</div><div><small>Spend</small>${awSc('$1,608', 'ac')}</div><div><small>Caps total</small>${awSc('$2,300')}<span>Above the $2,000 pool on purpose</span></div><div><small>Past warn line</small>${awSc('1 · Nova', 'am')}</div></div>
<div class="awwall">${ag.map((a, i) => { const p = a[7] / a[8] * 100, on = S.pow[i]; return `<section class="awcd awac${on ? '' : ' off'}" data-i="${i}" style="--c:${a[3]}"><div class="awach">${awBot(i, 'lg')}<span class="awduty">${on ? 'ON DUTY' : 'PAUSED'}</span><button class="awpw" data-a="pow" data-i="${i}" aria-label="Power"><i></i></button></div>
<h3>${a[1]}</h3><p>${a[2]}</p><div class="awac3"><span><b>${awF(a[4])}</b><small>Runs</small></span><span><b>${a[5]}</b><small>Tokens</small></span><span class="h"><b>${a[6].toFixed(1)}%</b><small>Health</small></span></div>
${awEy('Autonomy')}<span class="awseg sm">${['Suggest', 'Draft & wait', 'Auto'].map((t, k) => `<button data-a="auto" data-i="${i}" data-k="${k}" class="${S.aut[i] === k ? 'on' : ''}">${S.aut[i] === k ? awI('check', 2.4) : ''}${t.replace('&', '&amp;')}</button>`).join('')}</span>
<div class="awacb"><span>$${a[7]} <em>/</em> $${a[8]}</span><b>${p.toFixed(1)}%</b></div><div class="awbar${p >= 80 ? ' hot' : ''}"><i style="width:${p.toFixed(1)}%"></i><u style="left:80%"></u></div></section>`; }).join('')}</div>`},
    builder: {crumb: ['Team', 'Agent Builder'], h: S => `${awHead('Team · Agent builder', 'Agent builder', 'Wire nodes on the canvas and test immediately in the sandbox — no save needed to test.', `<span class="awdemo">DRAFT</span><button class="awib" data-a="toast" data-m="Undo">${awI('undo')}</button><button class="awib" data-a="toast" data-m="Redo">${awI('redo')}</button><button class="awbtn" data-a="toast" data-m="Draft saved · v3">${awI('save')}Save draft</button><button class="awbtn ac" data-a="toast" data-m="Sent to Review Desk as Q-024">${awI('send')}Send for review</button>`)}
<div class="awg bd"><section class="awcd awbc"><div class="awbtl"><button class="awchip bt" data-a="badd" data-k="Context">+ CONTEXT</button><button class="awchip bt" data-a="badd" data-k="Condition">+ CONDITION</button><button class="awchip bt" data-a="badd" data-k="Tool">+ TOOL (18) ${awI('chevD')}</button><button class="awchip bt" data-a="badd" data-k="Guardrail">+ GUARDRAIL (24) ${awI('chevD')}</button><button class="awchip bt" data-a="badd" data-k="Approval">+ APPROVAL RULE ${awI('chevD')}</button><button class="awchip bt" data-a="blay">${awI('layout')}AUTO-LAYOUT</button></div><svg class="awbs"></svg></section>
<section class="awcd awsb">${awEy('Sandbox · runs the current graph')}<span class="awsbs">idle</span><h4>Test it</h4><div class="awsbl"><p class="awsbh">Edit a node, then send a test message. The node that is running lights up on the canvas.</p></div>
<div class="awsbi"><span class="awin"><input type="text" value="Where is shipment NL-4821? It was due today." aria-label="Test message"></span><button class="awbtn ac" data-a="brun">${awI('send')}</button></div></section></div>`},
    templates: {crumb: ['Ops & Budgets', 'Agent Templates'], h: S => `${awHead('Agents · Agent templates', 'Agent templates', 'Install a ready-made logistics unit: it lands as a Draft and opens in Agent Builder with tools and guardrails prefilled. Fleet 30-day KPIs stay locked at 8 active agents.')}
<div class="awtb2"><span class="awfl"><small class="awmono">CATEGORY</small>${['All', 'Operations', 'Support', 'Finance', 'Compliance'].map((c, i) => `<button class="awchip bt${i ? '' : ' on'}" data-a="tcat" data-c="${c}">${i ? '' : awI('check', 2.4)}${c}</button>`).join('')}</span><small class="awmono">Active fleet · 8</small></div>
<div class="awtpl">${AW_TPL.map((t, i) => `<section class="awcd awtp" data-c="${t[1]}" style="--c:${ag[t[6]][3]}"><div class="awtph">${awBot(t[6])}<span class="awtag">${t[1]}</span></div><h3>${t[0]}</h3><small>${t[2]}</small><p>${t[3]}</p><div class="awtpt">${t[4].map(x => `<span>${x}</span>`).join('')}</div><div class="awtpf"><small class="awmono">${t[5]}</small><button class="awbtn ac sm" data-a="tins" data-i="${i}">${awI('bolt')}<span>Install draft</span></button></div></section>`).join('')}</div>`},
    guard: {crumb: ['Team', 'Guardrails & Policies'], h: S => `${awHead('Agents · Guardrails &amp; policies · New', 'Guardrails', 'The rules that decide when an agent must stop, ask, or hand off.')}
<div class="awst"><div><small>Rules</small>${awSc('24')}</div><div><small>Hits (30d)</small>${awSc('415', 'ac')}<span>227 escalated + 188 sent to review</span></div></div>
<div class="awg gd"><section class="awcd awlib">${awEy('Library · 24 rules')}<h4>Rule groups</h4>${AW_RULES.map(([g, n], i) => `<div class="awrg${i ? '' : ' open'}" data-g="${i}"><button data-a="rgrp" data-g="${i}"><b>${g}</b><em>${n}</em></button><div class="awrgl">${AW_RN[g].map((r, k) => `<button data-a="rule" data-g="${i}" data-r="${k}" class="${!i && !k ? 'on' : ''}">Rule ${k + 1} · ${r}</button>`).join('')}</div></div>`).join('')}</section>
<section class="awcd awpol"><h4>Policy board</h4><div class="awpgr"><span></span>${ag.map((a, j) => `<span class="awpgh">${awBot(j, 'xs')}<small>${a[1]}</small><em class="${S.pow[j] ? '' : 'off'}">${['', '', 'AUTO', '', 'AUTO', 'AUTO', '', ''][j]}</em></span>`).join('')}
${AW_RULES.map(([g], i) => `<span class="awpgl">${g}</span>${ag.map((a, j) => `<button class="awpc" data-a="pcell" data-i="${i}" data-j="${j}" data-v="0">—</button>`).join('')}`).join('')}</div>
<p class="awnote">Cells start unset (“—”) and toggle locally for this session: — → Warn → Block. Locked 30-day group hits remain fixed at 415.</p></section>
<section class="awcd awre">${awEy('<span class="awreg">Spend limits</span>')}<h4 class="awren">Rule 1 editor</h4><div class="awref"><small>Condition</small><b class="awrec">Per-run cost &gt; $0.40</b></div><div class="awref">${awEy('Action')}<span class="awsel">${['Warn', 'Ask', 'Block'].map((t, k) => `<button data-a="ract" data-k="${k}" class="${k === 1 ? 'on' : ''}">${t}</button>`).join('')}</span></div>
<div class="awref">${awEy('Severity')}<span class="awsel">${['Low', 'Med', 'High'].map((t, k) => `<button data-a="rsev" data-k="${k}" class="${k === 1 ? 'on' : ''}">${t}</button>`).join('')}</span></div><div class="awblast">${awEy('Blast preview · estimate')}<p class="awmono">would have caught <b class="awbn">42</b> more runs</p></div><div class="awkv"><span>Group hits (30d)</span><b class="awgh">96</b></div></section></div>`},
    workflows: {crumb: ['Team', 'Workflows'], h: S => `${awHead('Team · Workflows', 'Workflows', 'Multi-agent chains: which agents each workflow links, and how it runs.', `<button class="awbtn ac" data-a="toast" data-m="New workflow opens in Workflow Builder">${awI('plus', 2.2)}New workflow</button>`)}
<div class="awst"><div><small>Running workflows</small>${awSc('12')}</div><div><small>Runs</small>${awSc('1,204')}</div><div><small>Success</small>${awSc('93.7%', 'gr')}<span>1,128 of 1,204</span></div></div>
<section class="awcd awfn">${awEy('Success funnel')}<h4>Runs</h4>${[['Started', 100, 'gy', '1,204'], ['Completed', 93.7, 'ac', '1,128'], ['Failed', 6.3, 'pk', '76']].map(([l, w, c, n]) => `<div class="awfr"><small>${l}</small><span><i class="${c}" style="--w:${w}%"></i></span><b>${n}</b></div>`).join('')}</section>
<div class="awtb2"><span class="awfl">${['All', 'Active', 'Paused'].map((c, i) => `<button class="awchip bt${i ? '' : ' on'}" data-a="wcat" data-c="${c}">${i ? '' : awI('check', 2.4)}${c}</button>`).join('')}<small class="awmono">EVENT 5 · 714 RUNS · SCHEDULED 5 · 442 RUNS · MANUAL 2 · 48 RUNS</small></span></div>
<div class="awwf">${AW_WF.map((w, i) => `<section class="awcd awwc${w[7] ? '' : ' off'}" data-i="${i}"><small class="awmono">${w[0]}</small><button class="awpw sm" data-a="wpow" data-i="${i}" aria-label="Toggle workflow"><i></i></button><h3>${w[1]}</h3>
<div class="awwch">${w[2].map((k, j) => `${j ? '<i></i>' : ''}<span style="--c:${ag[k][3]}">${ag[k][1][0]}</span>`).join('')}</div><small class="awwcn">${w[2].map(k => ag[k][1]).join(' → ')}</small>
<div class="awwcf"><span>${w[3]}${w[4] ? `<br>${w[4]}` : ''}</span><span>${w[5]} runs</span><span>${w[6]}% of ${w[5]}</span></div></section>`).join('')}</div>`},
    usage: {crumb: ['Ops & Budgets', 'Usage & Budgets'], h: S => `${awHead('Ops &amp; budgets · Usage &amp; budgets · Signature', 'Usage &amp; budgets', 'The money screen: the shared pool, every agent’s burn, and when the money runs out.', `<button class="awbtn gh" data-a="ureset">${awI('reset')}Reset</button><button class="awbtn" data-a="toast" data-m="Budget rules: pool $2,000 · warn 80% · hard stop 100%">Budget rules</button>`)}
<div class="awnt"><i></i>Total of per-agent caps <b>$2,300</b> is HIGHER than the <b>$2,000</b> pool on purpose — caps are per-agent ceilings, the pool is the hard team limit.</div>
<section class="awcd awsg">${awEy('Tokens · Last 30 days')}<h4>Token streamgraph</h4><div class="awmc">${awEy('Shared pool')}<b><span data-sc>$1,608</span> <em>/ $2,000</em></b><small>80.4% · 15.3M tok · $53.60/day</small></div>
<div class="awch lg" data-ch="t30"><div class="awyl"><span>680K</span><span>340K</span><span>0K</span></div>${awArea(AW_T30, 900, 170, 'awa3', {max: 720, inner: .55})}<div class="awx2">${['d1', 'd5', 'd10', 'd15', 'd20', 'd25', 'd30'].map(d => `<span>${d}</span>`).join('')}</div><i class="awxh"></i><i class="awxd"></i><div class="awxt"><b></b><small></small></div></div>
<p class="awnote l awmono">Total tokens/day, thousands · 30 days sum to 15,300K = 15.3M · peak 690K (hover wave to scrub daily readout).</p></section>
<div class="awg us"><section class="awcd awrn">${awEy('Radial burn · pool + 8 agents')}<h4>Burn rings</h4><svg class="awrings" viewBox="0 0 240 240"></svg><div class="awrnc"><b data-sc>80.4%</b><small>Pool</small></div>
<div class="awrnl"><span class="pool"><i></i>Pool<b>80.4%</b></span>${ag.map((a, i) => `<span data-i="${i}"><i style="background:${a[3]}"></i>${a[1]}<b>${(a[7] / a[8] * 100).toFixed(1)}%</b></span>`).join('')}</div></section>
<section class="awcd awbb2">${awEy('Spend vs cap · click a row')}<h4>Burn bars</h4>${ag.map((a, i) => { const p = a[7] / a[8] * 100; return `<button class="awbr${i === 1 ? ' on' : ''}" data-a="ubar" data-i="${i}">${awBot(i, 'xs')}<b>${a[1]}</b><span><i style="--w:${p.toFixed(1)}%;--c:${p >= 80 ? 'var(--am)' : 'var(--ac)'}"></i><u></u></span><small>$${a[7]} / $${a[8]} · ${p.toFixed(1)}%</small></button>`; }).join('')}
<div class="awcw"><i></i><span class="awcwt">Nova cap warning · $340 / $400 · 85.0% (warn ≥ 80%)</span><button data-a="uring">Show ring →</button></div></section></div>
<div class="awg us2"><section class="awcd">${awEy('Burn-rate forecast · $53.60/day')}<h4>Pool reached in ~7 days</h4><div class="awfc"><i style="width:80.4%"></i><u style="left:80%"></u><em style="left:100%"></em></div><p class="awmono">$392 left · hits $2,000 on Dec 26 at the current burn</p></section>
<section class="awcd">${awEy('Spend share · $1,608 total')}<h4>By agent &amp; model</h4><div class="awss">${ag.map(a => `<i style="flex:${a[7]};background:${a[3]}" title="${a[1]}"></i>`).join('')}</div><div class="awssl"><span><b>62%</b> large model</span><span><b>31%</b> small model</span><span><b>7%</b> embeddings</span></div></section></div>`}
  };
}
/* ---------- 外殼 ---------- */
const AW_NAV = [['overview', 'grid', 'Overview'],
  [0, 'flow', 'Flow', [['flow', 'Flow'], ['fleet', 'Fleet Map', 'NEW'], ['patch', 'Routing Patch Bay', 'NEW'], ['', 'Handoff Network', 'NEW'], ['', 'Live Runs']]],
  [0, 'rev', 'Review', [['review', 'Review Desk', '23'], ['', 'Approval Queue', '23'], ['chain', 'Approval Chain', 'NEW'], ['', 'Inbox', '47', 1], ['', 'Escalations'], ['', 'AI Chat']], '23'],
  [0, 'bot', 'Agents', [['agents', 'Agents'], ['builder', 'Agent Builder'], ['templates', 'Agent Templates'], ['guard', 'Guardrails & Policies', 'NEW'], ['', 'Prompt Library'], ['', 'Evals'], ['', 'Models & Providers'], ['', 'Tools & Integrations'], ['', 'Knowledge Sources'], ['', 'Lineage Graph', 'NEW']]],
  [0, 'wf', 'Workflows', [['workflows', 'Workflows'], ['', 'Workflow Builder'], ['', 'Schedules & Triggers', 'NEW']]],
  [0, 'use', 'Usage', [['usage', 'Usage & Budgets']]], ['settings', 'gear', 'Settings']];
const AW_ACC = ['#ff5a1f', '#f0384a', '#8b5cf6', '#1fc1c9', '#3b82f6'];
function awHTML(name){
  const side = AW_NAV.map((n, gi) => {
    if (n[0] !== 0) return `<button class="awni top${n[0] === 'overview' ? ' on' : ''}" data-a="${n[0] === 'settings' ? 'nx' : 'go'}" data-p="${n[0]}" data-n="${n[2]}">${awI(n[1])}<span>${n[2]}</span></button>`;
    return `<div class="awgrp" data-g="${gi}"><button class="awni top" data-a="grp" data-g="${gi}">${awI(n[1])}<span>${n[2]}</span>${n[4] ? `<em>${n[4]}</em>` : ''}<i class="awcv">${awI('chevD', 2)}</i></button><div class="awsub"><div>${n[3].map(s => `<button class="awni" data-a="${s[0] ? 'go' : 'nx'}" data-p="${s[0]}" data-n="${s[1]}">${awI('check', 2.4)}<span>${s[1].replace('&', '&amp;')}</span>${s[2] ? `<em class="${s[2] === 'NEW' ? 'nw' : s[3] ? 'hot' : ''}">${s[2]}</em>` : ''}</button>`).join('')}</div></div></div>`;
  }).join('');
  return `<div class="awx" role="img" aria-label="${name}">
<div class="awst0"><div class="awpg" style="--ac:${AW_ACC[0]}">
<aside class="awside"><div class="awbrand"><i class="awlogo">${awI('logo', 1.8)}</i><div><b>Agenvolt</b><small>Northloop Logistics</small></div><button class="awib sm" data-a="toast" data-m="Sidebar pinned">${awI('side')}</button></div>
<nav class="awnav">${side}<div class="awtoday">${awEy('Today · Northloop logistics')}<div><span>Awaiting approval</span><b>23</b></div><div><span>Inbox unread</span><b>47</b></div><div><span>Pool used</span><b>80.4%</b></div><div><span>Success</span><b>97.1%</b></div></div></nav>
<button class="awportal" data-a="toast" data-m="Client Portal opens read-only in a new tab">Client Portal (read-only)${awI('ext')}</button></aside>
<header class="awtop"><div class="awcrumb"><span></span>/<b></b></div><label class="awsr">${awI('search')}<span class="awin"><input type="text" placeholder="Search agents, workflows, pages..." aria-label="Search"></span><kbd>⌘K</kbd><div class="awsrr"></div></label>
<button class="awask" data-a="toast" data-m="Ask AI: “Why is Nova at 85%?”">${awI('spark', 1.8)}Ask AI<kbd>⌘J</kbd></button><button class="awib bell" data-a="toast" data-m="3 new escalations · 1 budget warning">${awI('bell')}<em>4</em></button>
<span class="awacc">${AW_ACC.map((c, i) => `<button data-a="acc" data-i="${i}" class="${i ? '' : 'on'}" style="--c:${c}" aria-label="Accent ${i + 1}"></button>`).join('')}</span><button class="awib" data-a="theme" aria-label="Theme">${awI('sun')}</button><span class="awme">KN</span></header>
<main class="awmain"><div class="awglow"></div><div class="awview"></div></main>
<div class="awtoast"><span></span><button data-a="undo">Undo</button><i></i></div>
<div class="awcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="awbar2"><b>Agenvolt 代理指揮台</b><button type="button" data-aw="zoom">放大</button><button type="button" data-aw="auto" class="on">自動示範</button></div>
<p class="awhint">左側選單切 12 頁｜頂列 5 個色點換強調色、太陽切深淺主題、搜尋可跳頁｜Flow：暫停粒子、Rewire、Work／Tool view｜Fleet Map：滑過節點追線、點工具看爆炸半徑｜Patch Bay：滑過列或代理、點插孔接拔｜Review Desk：選佇列、可改草稿、核准有 10 秒復原｜Approval Chain：拖節點、從右側埠拉線｜Agent Wall：電源與自主等級｜Builder：送出測試訊息｜Guardrails：點格子循環｜Usage：滑過波形、點燒錢條</p></div>`;
}

/* ---------- 控制 ---------- */
let awIO = null;
function initAws(){
  if (!awIO && 'IntersectionObserver' in window) awIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.awx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.awst0'), pg = q('.awpg'), main = q('.awmain'), view = q('.awview'), cur = q('.awcur'), side = q('.awnav');
    const P = awPg();
    const S = {page: 'overview', acc: 0, lt: 0, pow: [0, 1, 1, 1, 1, 1, 1, 1], aut: AW_AG.map(a => a[9]), zoom: 0, scale: 1, auto: true, tok: 0, idle: 0, autoWas: 0, timers: [], ticks: [], undo: null, open: new Set()};
    const now = () => performance.now() / 1000;
    const later = (f, ms) => { const id = setTimeout(f, ms); S.timers.push(id); return id; };
    function fit(){ const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / AW.W) : w / AW.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (AW.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / AW.W + .001); S.resized = 1; }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (awIO) awIO.observe(x);
    const ease = 'cubic-bezier(.2,.8,.2,1)';
    const acc = () => getComputedStyle(pg).getPropertyValue('--ac').trim() || AW_ACC[0];
    const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
    /* 提示（可復原） */
    const toastEl = q('.awtoast'); let tt = 0;
    function toast(m, undo, sec){
      S.undo = undo || null; toastEl.querySelector('span').textContent = m; toastEl.classList.toggle('u', !!undo);
      const bar = toastEl.querySelector('i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = undo ? `awCd ${sec || 10}s linear forwards` : 'none';
      toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => { toastEl.classList.remove('on'); S.undo = null; }, (undo ? (sec || 10) : 2.6) * 1000);
    }
    /* 亂碼數字 */
    function scramble(root){
      (root || view).querySelectorAll('[data-sc]').forEach((el, k) => {
        const tg = el.textContent, t0 = performance.now() + k * 40, D = 650;
        const f = () => { if (!el.isConnected) return; const u = (performance.now() - t0) / D; if (u >= 1) { el.textContent = tg; return; }
          el.textContent = tg.replace(/\d/g, (c, i) => (u > i / tg.length * .9 ? c : Math.floor(Math.random() * 10))); requestAnimationFrame(f); };
        requestAnimationFrame(f);
      });
    }
    /* 側欄 */
    function grp(gi, open){ const g = q(`.awgrp[data-g="${gi}"]`); if (!g) return; const o = open == null ? !g.classList.contains('open') : open; g.classList.toggle('open', o); }
    function markNav(){ qa('.awni').forEach(b => b.classList.toggle('on', b.dataset.p === S.page && b.dataset.a === 'go')); const b = q(`.awni[data-p="${S.page}"]`); const g = b && b.closest('.awgrp'); if (g) grp(+g.dataset.g, true); }
    /* ---- 切頁 ---- */
    function go(p, instant){
      if (!P[p]) return; clearPage(); S.page = p; markNav();
      q('.awcrumb span').textContent = P[p].crumb[0]; q('.awcrumb b').textContent = P[p].crumb[1];
      const put = () => {
        view.innerHTML = P[p].h(S); main.scrollTop = 0; scramble();
        if (!instant) view.querySelectorAll('.awph,.awkp,.awst,.awtb,.awtb2,.awnt,.awcd,.awwall>section,.awwf>section,.awtpl>section').forEach((e, i) => e.animate([{opacity: 0, transform: 'translateY(10px)', filter: 'blur(6px)'}, {opacity: 1, transform: 'none', filter: 'blur(0)'}], {duration: 480, delay: Math.min(i, 14) * 40, easing: ease, fill: 'backwards'}));
        (M[p] || (() => {}))();
        view.querySelectorAll('.awch[data-ch]').forEach(chartHover);
      };
      if (instant || !view.firstChild) put(); else { view.animate([{opacity: 1}, {opacity: 0, transform: 'translateY(-4px)'}], {duration: 140, easing: 'ease-in', fill: 'forwards'}).onfinish = () => { view.getAnimations().forEach(a => a.cancel()); put(); }; }
    }
    function clearPage(){ S.timers.forEach(clearTimeout); S.timers = []; S.ticks = []; S.fm = S.sk = null; }
    /* 線圖滑動讀數 */
    function chartHover(ch){
      const key = ch.dataset.ch, D = key === 't30' ? AW_T30 : AW_T7, svg = ch.querySelector('svg'), mx = key === 't30' ? 720 : 820;
      const lab = i => key === 't30' ? [`d${i + 1} · ${D[i]}K tokens`, `$${(D[i] * 0.0035).toFixed(2)} · ${i === 21 ? 'peak day' : 'daily readout'}`] : [`D${24 + Math.round(i / (D.length - 1) * 6)} · ${D[i]}K tokens`, `${(D[i] / 410).toFixed(1)}s median · ${Math.round(D[i] * .9)} runs`];
      ch._show = u => { if (u == null) { ch.classList.remove('hv'); return; } const i = Math.round(Math.max(0, Math.min(1, u)) * (D.length - 1)), L = svg.offsetLeft, T = svg.offsetTop, W = svg.clientWidth, H = svg.clientHeight, xx = L + i / (D.length - 1) * W, yy = T + H - D[i] / mx * H;
        ch.classList.add('hv'); ch.querySelector('.awxh').style.cssText = `left:${xx}px;top:${T}px;height:${H}px`; ch.querySelector('.awxd').style.cssText = `left:${xx}px;top:${yy}px`;
        const t = ch.querySelector('.awxt'), l = lab(i); t.querySelector('b').textContent = l[0]; t.querySelector('small').textContent = l[1]; t.style.left = Math.min(L + W - 150, Math.max(L, xx - 70)) + 'px'; t.style.top = Math.max(0, yy - 58) + 'px'; };
      ch.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); ch._show((e.clientX - r.left) / r.width); });
      ch.addEventListener('pointerleave', () => ch._show(null));
    }
    /* 畫布尺寸 */
    function cv(c){ const w = c.clientWidth, h = c.clientHeight, k = Math.min(2.5, S.scale * (window.devicePixelRatio || 1)); if (c._k !== k || c._w !== w || c._h !== h) { c.width = Math.round(w * k); c.height = Math.round(h * k); c._k = k; c._w = w; c._h = h; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return [g, w, h]; }
    const ptIn = (e, el) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / S.scale, (e.clientY - r.top) / S.scale]; };
    /* ---------- 各頁掛載 ---------- */
    const M = {};
    M.overview = () => {
      const vl = q('.awgauge .vl'), gl = q('.awgauge .gl'); [vl, gl].forEach(p => p.animate([{strokeDashoffset: 100}, {strokeDashoffset: 19.6}], {duration: 1300, easing: 'cubic-bezier(.3,.8,.2,1)', fill: 'forwards'}));
      const box = q('.awlrl'), acts = ['Drafting reply', 'Rerouting L-5520', 'Matching POD', 'Chasing INV-30418', 'Quoting CHI→DAL', 'Answering call', 'Updating SOP index', 'Screening HZ-118'];
      const row = (i, s) => `<div class="awlri">${awBot(i, 'xs')}<div><b>${AW_AG[i][1]}</b><small>${acts[i]} · ${(.6 + Math.random() * 2.4).toFixed(1)}k tokens · $0.0${1 + Math.floor(Math.random() * 8)}</small></div><em class="${s}">${{run: 'RUNNING', ok: 'DONE', ps: 'PAUSED', dt: 'ON DUTY'}[s]}</em></div>`;
      box.innerHTML = [row(0, 'ok'), row(1, 'ps'), row(2, 'dt')].join('');
      const tick = () => { if (!box.isConnected) return; const i = Math.floor(Math.random() * 8); const st2 = S.pow[i] ? (Math.random() < .55 ? 'run' : Math.random() < .5 ? 'ok' : 'dt') : 'ps';
        box.insertAdjacentHTML('afterbegin', row(i, st2)); const f = box.firstElementChild; f.animate([{opacity: 0, transform: 'translateY(-14px)', filter: 'blur(4px)'}, {opacity: 1, transform: 'none', filter: 'blur(0)'}], {duration: 420, easing: ease}); while (box.children.length > 4) box.lastElementChild.remove(); later(tick, 1700); };
      later(tick, 1200);
    };
    function qDone(btn, ok){
      const it = btn.closest('.awqi'); if (!it || it.classList.contains('gone')) return; it.classList.add('gone', ok ? 'ok' : 'no');
      it.animate([{opacity: 1, transform: 'none', height: it.offsetHeight + 'px'}, {opacity: 0, transform: `translateX(${ok ? 30 : -30}px)`, height: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px'}], {duration: 420, easing: ease, fill: 'forwards'});
      qa('.awqn').forEach(e => e.textContent = +e.textContent - 1); const k = q('.awkp .awsc.am'); if (k) k.textContent = +k.textContent - 1;
      toast(`${ok ? 'Approved' : 'Rejected'} ${it.querySelector('b').textContent}`, () => { it.getAnimations().forEach(a => a.cancel()); it.classList.remove('gone', 'ok', 'no'); qa('.awqn').forEach(e => e.textContent = +e.textContent + 1); if (k) k.textContent = +k.textContent + 1; });
    }
    /* Energy flow（Sankey） */
    const AW_TOOLS = [['Gmail', '#e8e8ea'], ['Zendesk', '#c9c9ce'], ['Slack', '#b0b0b8'], ['Twilio', '#9a9aa3'], ['ShipStation', '#d6d6da'], ['Stripe', '#bcbcc3']];
    M.flow = () => {
      const c = q('.awsk canvas'), tip = q('.awskt');
      const K = {view: 'work', pause: 0, ord: [0, 1, 2, 3, 4, 5, 6, 7], ps: [], hov: null, fade: 1, t0: now()};
      S.sk = K;
      const AUTO = [.36, .33, .2, .32, .3, .38, .1, .06], ESC = [.04, .06, .03, .05, .07, .05, .01, .09];
      function model(){
        const mid = K.view === 'work' ? AW_AG.map((a, j) => [a[1], a[3], AW_MX.map(r => r[j])]) : AW_TOOLS.map((t, j) => [t[0], t[1], AW_CH.map((ch, i) => Math.round(AW_MX[i].reduce((s, v) => s + v, 0) * [.34, .18, .14, .12, .12, .1][j] * (1 + ((i + j) % 3 - 1) * .2)))]);
        const order = K.view === 'work' ? K.ord : mid.map((_, j) => j);
        return {mid, order};
      }
      function layout(w, h){
        const {mid, order} = model(), top = 26, avail = h - 52, k = (avail - 70) / 7779, bw = 9, X0 = 118, X1 = Math.round(w * .5), X2 = w - 210;
        const col = (vals, gap) => { const tot = vals.reduce((s, v) => s + v, 0) * k + gap * (vals.length - 1); let y = top + (avail - tot) / 2; return vals.map(v => { const r = [y, v * k]; y += v * k + gap; return r; }); };
        const chV = AW_CH.map((ch, i) => mid.reduce((s, m) => s + m[2][i], 0));
        const L = col(chV, 18), midV = mid.map(m => m[2].reduce((s, v) => s + v, 0));
        const Mo = col(order.map(j => midV[j]), 10), Mpos = {}; order.forEach((j, n) => { Mpos[j] = Mo[n]; });
        const outV = [0, 0, 0], split = mid.map((m, j) => { const a = Math.round(midV[j] * (K.view === 'work' ? AUTO[j] : .3)), e = Math.round(midV[j] * (K.view === 'work' ? ESC[j] : .045)); outV[0] += a; outV[1] += e; outV[2] += midV[j] - a - e; return [a, e, midV[j] - a - e]; });
        const R = col(outV, 22), rib = [];
        const lo = L.map(l => l[0]), mi = {}, mo = {}, ro = R.map(r => r[0]); Object.keys(Mpos).forEach(j => { mi[j] = Mpos[j][0]; mo[j] = Mpos[j][0]; });
        AW_CH.forEach((ch, i) => order.forEach(j => { const v = mid[j][2][i]; if (!v) return; const t = v * k; rib.push({a: [X0 + bw, lo[i]], b: [X1, mi[j]], t, v, from: 'c' + i, to: 'm' + j, col: 'ac'}); lo[i] += t; mi[j] += t; }));
        order.forEach(j => split[j].forEach((v, o) => { if (!v) return; const t = v * k; rib.push({a: [X1 + bw, mo[j]], b: [X2, ro[o]], t, v, from: 'm' + j, to: 'o' + o, col: ['ac', 'pk', 'gr'][o]}); mo[j] += t; ro[o] += t; }));
        const nodes = [];
        AW_CH.forEach((ch, i) => nodes.push({id: 'c' + i, x: X0, y: L[i][0], h: L[i][1], n: ch[0], v: chV[i], col: '#d9d9de', side: 'l'}));
        mid.forEach((m, j) => nodes.push({id: 'm' + j, x: X1, y: Mpos[j][0], h: Mpos[j][1], n: m[0], v: midV[j], col: m[1], side: 'l', unit: K.view === 'work' ? ' runs' : ' calls'}));
        AW_OUT.forEach((o, i) => nodes.push({id: 'o' + i, x: X2, y: R[i][0], h: R[i][1], n: o[0], v: outV[i], col: ['ac', '#ff6fa8', '#8a8a93'][i], side: 'r'}));
        return {nodes, rib, bw};
      }
      K.cur = null;
      const lerp = (a, b, u) => a + (b - a) * u;
      function bez(r, u, off){ const x0 = r.a[0], x1 = r.b[0], y0 = r.a[1] + off * r.t, y1 = r.b[1] + off * r.t, mx = (x0 + x1) / 2, it = 1 - u; return [it * it * it * x0 + 3 * it * it * u * mx + 3 * it * u * u * mx + u * u * u * x1, it * it * it * y0 + 3 * it * it * u * y0 + 3 * it * u * u * y1 + u * u * u * y1]; }
      c.addEventListener('pointermove', e => { const [px, py] = ptIn(e, c); K.hov = null; if (!K.L) return; for (const n of K.L.nodes) if (px > n.x - 6 && px < n.x + K.L.bw + 6 && py > n.y - 3 && py < n.y + n.h + 3) { K.hov = n.id; tip.style.transform = `translate(${n.x + (n.side === 'r' ? -170 : 18)}px,${n.y + n.h / 2 - 20}px)`; tip.querySelector('b').textContent = n.n; tip.querySelector('small').textContent = awF(n.v) + (n.unit || ' runs') + ' · 30 days'; } tip.classList.toggle('on', !!K.hov); });
      c.addEventListener('pointerleave', () => { K.hov = null; tip.classList.remove('on'); });
      S.ticks.push(t => {
        const [g, w, h] = cv(c), A = acc(), tgt = layout(w, h);
        if (!K.L || K.L.rib.length !== tgt.rib.length) K.L = JSON.parse(JSON.stringify(tgt));
        else { const u = .12; K.L.nodes.forEach((n, i) => { const m = tgt.nodes[i]; n.y = lerp(n.y, m.y, u); n.h = lerp(n.h, m.h, u); n.n = m.n; n.v = m.v; n.col = m.col; }); K.L.rib.forEach((r, i) => { const m = tgt.rib[i]; r.a[1] = lerp(r.a[1], m.a[1], u); r.b[1] = lerp(r.b[1], m.b[1], u); r.t = lerp(r.t, m.t, u); r.from = m.from; r.to = m.to; r.col = m.col; r.v = m.v; }); }
        const L = K.L; g.clearRect(0, 0, w, h); K.fade = Math.min(1, K.fade + .05); g.globalAlpha = K.fade;
        const lit = r => !K.hov || r.from === K.hov || r.to === K.hov;
        L.rib.forEach(r => { const x0 = r.a[0], x1 = r.b[0], mx = (x0 + x1) / 2, on = lit(r);
          g.beginPath(); g.moveTo(x0, r.a[1]); g.bezierCurveTo(mx, r.a[1], mx, r.b[1], x1, r.b[1]); g.lineTo(x1, r.b[1] + r.t); g.bezierCurveTo(mx, r.b[1] + r.t, mx, r.a[1] + r.t, x0, r.a[1] + r.t); g.closePath();
          const base = r.col === 'ac' ? A : r.col === 'pk' ? '#ff6fa8' : '#9a9aa6', al = r.col === 'gr' ? .16 : r.col === 'pk' ? .3 : .5;
          if (r.col === 'ac') { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, hexA(A, al * (on ? 1 : .2))); gr.addColorStop(1, hexA(A, al * .7 * (on ? 1 : .2))); g.fillStyle = gr; } else g.fillStyle = hexA(base.length === 7 ? base : A, al * (on ? 1 : .25));
          g.fill(); if (r.col === 'pk') { g.setLineDash([3, 4]); g.strokeStyle = hexA('#ff6fa8', on ? .8 : .2); g.lineWidth = 1; g.stroke(); g.setLineDash([]); } });
        /* 粒子 */
        if (!K.pause) { L.rib.forEach((r, ri) => { if (Math.random() < r.t / 260) K.ps.push({r: ri, u: 0, o: .15 + Math.random() * .7, sp: .0035 + Math.random() * .004}); }); K.ps.forEach(p => p.u += p.sp); K.ps = K.ps.filter(p => p.u < 1).slice(-420); }
        K.ps.forEach(p => { const r = L.rib[p.r]; if (!r) return; const [px, py] = bez(r, p.u, p.o); g.fillStyle = r.col === 'gr' ? 'rgba(255,255,255,.35)' : lit(r) ? 'rgba(255,240,230,.9)' : 'rgba(255,255,255,.15)'; g.beginPath(); g.arc(px, py, r.col === 'gr' ? .9 : 1.3, 0, 6.3); g.fill(); });
        /* 節點 */
        g.font = '600 11px Inter, -apple-system, sans-serif'; g.textBaseline = 'middle';
        L.nodes.forEach(n => { const col = n.col === 'ac' ? A : n.col, on = !K.hov || K.hov === n.id || L.rib.some(r => (r.from === K.hov && r.to === n.id) || (r.to === K.hov && r.from === n.id));
          g.globalAlpha = K.fade * (on ? 1 : .35); g.shadowColor = col; g.shadowBlur = 10; g.fillStyle = col; g.fillRect(n.x, n.y, L.bw, Math.max(1, n.h)); g.shadowBlur = 0;
          const tx = n.side === 'r' ? n.x + L.bw + 10 : n.x - 10; g.textAlign = n.side === 'r' ? 'left' : 'right'; g.fillStyle = x.classList.contains('lt') ? '#1b1b1f' : '#ececf0'; g.font = '600 11px Inter, -apple-system, sans-serif'; const one = n.h < 18; g.fillText(n.n, tx, n.y + n.h / 2 - (one ? 0 : 6));
          g.fillStyle = x.classList.contains('lt') ? '#76767e' : '#8b8b94'; g.font = '500 9.5px "JetBrains Mono", ui-monospace, monospace'; const vs = awF(Math.round(n.v)) + (n.side === 'r' ? '' : n.unit || ''); if (one) { g.textAlign = 'left'; g.fillText(vs, n.x + L.bw + 8, n.y + n.h / 2); } else g.fillText(vs, tx, n.y + n.h / 2 + 7); });
        g.globalAlpha = 1;
      });
    };
    /* Fleet map（軌道遙測） */
    const AW_TL = ['Gmail', 'Zendesk', 'Slack', 'Twilio', 'ShipStation', 'Salesforce', 'Stripe', 'QuickBooks', 'Samsara', 'Drive', 'Snowflake', 'Notion', 'Confluence', 'HubSpot', 'Jira', 'Outlook', 'WhatsApp API', 'Maps API'];
    const AW_SRC = ['SOP binder', 'Rate sheets', 'Carrier contracts', 'POD archive', 'Customer notes', 'Lane history', 'Claims policy', 'Hazmat guide', 'HS code table', 'Dock schedule', 'Driver roster', 'Tariff book', 'FAQ', 'Escalation map', 'Invoice ledger', 'Reefer logs', 'Yard map', 'Weather feed', 'Port status', 'Fuel index', 'SLA matrix', 'Holiday calendar', 'Vendor list', 'Training deck'];
    M.fleet = () => {
      const c = q('.awfm canvas'), F = {hov: null, sel: null, blast: null, hide: new Set(), rot: 0, ps: []};
      S.fm = F;
      const N = [{id: 'hub', k: 'hub', n: 'Fleet runs'}];
      AW_AG.forEach((a, i) => N.push({id: 'a' + i, k: 'Agents', n: a[1], col: a[3], ring: 1, ang: i / 8 * 6.283 + .3, i}));
      Array.from({length: 12}, (_, i) => N.push({id: 'w' + i, k: 'Workflows', n: (AW_WF[i] ? AW_WF[i][1] : ['Rate refresh', 'Claims sweep', 'Port watch'][i - 9]), ring: 0, ang: i / 12 * 6.283}));
      AW_TL.forEach((n, i) => N.push({id: 't' + i, k: 'Tools', n, ring: 2, ang: i / 18 * 6.283 + .12}));
      AW_SRC.forEach((n, i) => N.push({id: 's' + i, k: 'Sources', n, ring: 3, ang: i / 24 * 6.283 + .05}));
      const E = [];
      AW_AG.forEach((a, i) => { const nt = [7, 7, 6, 6, 6, 6, 5, 4][i]; for (let k = 0; k < nt; k++) E.push(['a' + i, 't' + ((i * 5 + k * 3) % 18), a[3]]); for (let k = 0; k < 3; k++) E.push(['a' + i, 's' + ((i * 3 + k) % 24), a[3]]); });
      for (let i = 0; i < 12; i++) { const ag2 = i < 9 && AW_WF[i] ? AW_WF[i][2] : [i % 8, (i + 3) % 8]; ag2.forEach(k => E.push(['w' + i, 'a' + k, AW_AG[k][3]])); }
      while (E.length > 96) E.pop(); while (E.length < 96) E.push(['w' + (E.length % 12), 'a' + (E.length % 8), AW_AG[E.length % 8][3]]);
      const byId = {}; N.forEach(n => { byId[n.id] = n; });
      const RS = [.17, .36, .62, .9], SP = [.05, -.03, .02, -.012];
      function pos(w, h){ const cx = w / 2, cy = h / 2 + 6, R = Math.min(w * .5, h * .62); N.forEach(n => { if (n.k === 'hub') { n.x = cx; n.y = cy; return; } const a = n.ang + F.rot * SP[n.ring] * 10; n.x = cx + Math.cos(a) * R * RS[n.ring] * 1.25; n.y = cy + Math.sin(a) * R * RS[n.ring] * .78; }); return [cx, cy, R]; }
      const vis = n => n.k === 'hub' || !F.hide.has(n.k);
      const nb = id => new Set(E.filter(e => e[0] === id || e[1] === id).flatMap(e => [e[0], e[1]]));
      function inspect(n){
        const i1 = q('.awin1'), i2 = q('.awin2'), el = q('.awel');
        if (!n) { i1.textContent = 'Hover or click a node'; i2.textContent = 'Hover dims unrelated streams. Click any tool module to simulate an outage and compute its exact blast radius.'; el.innerHTML = '<p>Select a node.</p>'; return; }
        const es = E.filter(e => e[0] === n.id || e[1] === n.id);
        i1.textContent = n.n; i2.textContent = n.k === 'Agents' ? `${AW_AG[n.i][2]} · ${awF(AW_AG[n.i][4])} runs · ${AW_AG[n.i][6]}% health` : n.k === 'Tools' ? (F.blast && F.blast.id === n.id ? F.blast.txt : `Tool module · ${es.length} agents call it. Click to simulate an outage.`) : n.k === 'hub' ? '7,779 runs across 8 agents in the last 30 days.' : `${n.k.slice(0, -1)} · ${es.length} connections`;
        el.innerHTML = es.slice(0, 7).map(e => { const o = byId[e[0] === n.id ? e[1] : e[0]]; return `<div><i style="background:${e[2]}"></i><span>${n.n}</span><em>→</em><b>${o.n}</b><small>${o.k.slice(0, -1).toLowerCase()}</small></div>`; }).join('') + (es.length > 7 ? `<p>+${es.length - 7} more</p>` : '');
      }
      F.inspect = inspect;
      function blast(n){ const ags = E.filter(e => e[1] === n.id).map(e => e[0]); const wfs = new Set(E.filter(e => ags.includes(e[1]) && e[0][0] === 'w').map(e => e[0])); const runs = ags.reduce((s, a) => s + Math.round(AW_AG[+a.slice(1)][4] * .35), 0);
        F.blast = {id: n.id, set: new Set([n.id, ...ags, ...wfs]), t0: now(), txt: `Outage on ${n.n}: ${ags.length} agents and ${wfs.size} workflows lose it · ~${awF(runs)} runs/30d at risk.`}; F.sel = n.id; inspect(n); toast(`Blast radius · ${n.n}: ${ags.length} agents · ${wfs.size} workflows`); }
      F.click = n => { if (!n) { F.sel = null; F.blast = null; inspect(null); return; } if (n.k === 'Tools') blast(n); else { F.blast = null; F.sel = n.id; inspect(n); } };
      F.hit = (px, py) => { let b = null, bd = 14; N.forEach(n => { if (!vis(n) || n.x == null) return; const d = Math.hypot(n.x - px, n.y - py); if (d < bd) { bd = d; b = n; } }); return b; };
      c.addEventListener('pointermove', e => { const [px, py] = ptIn(e, c); const n = F.hit(px, py); F.hov = n ? n.id : null; c.style.cursor = n ? 'pointer' : ''; if (!F.sel) inspect(n); });
      c.addEventListener('pointerleave', () => { F.hov = null; if (!F.sel) inspect(null); });
      c.addEventListener('click', e => { const [px, py] = ptIn(e, c); F.click(F.hit(px, py)); });
      const fi = q('.awfind input'); fi.addEventListener('input', () => { const s = fi.value.trim().toLowerCase(); if (!s) { F.click(null); return; } const n = N.find(n => n.n.toLowerCase().includes(s)); if (n) { F.sel = n.id; F.blast = null; inspect(n); } });
      F.byId = byId; F.N = N;
      S.ticks.push(t => {
        const [g, w, h] = cv(c), A = acc(), lt = x.classList.contains('lt'); F.rot += .0016; const [cx, cy, R] = pos(w, h); g.clearRect(0, 0, w, h);
        const focus = F.hov || F.sel, set = F.blast ? F.blast.set : focus ? nb(focus) : null;
        RS.forEach((r, i) => { g.beginPath(); g.ellipse(cx, cy, R * r * 1.25, R * r * .78, 0, 0, 6.283); g.strokeStyle = lt ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.07)'; g.setLineDash(i % 2 ? [2, 5] : []); g.lineWidth = 1; g.stroke(); }); g.setLineDash([]);
        E.forEach(e => { const a = byId[e[0]], b = byId[e[1]]; if (!vis(a) || !vis(b)) return; const on = !set || (set.has(e[0]) && set.has(e[1]) && (!focus || F.blast || e[0] === focus || e[1] === focus));
          const mx = (a.x + b.x) / 2 + (cx - (a.x + b.x) / 2) * .35, my = (a.y + b.y) / 2 + (cy - (a.y + b.y) / 2) * .35;
          g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.strokeStyle = F.blast && on ? hexA(A, .85) : hexA(e[2], on ? (set ? .85 : .22) : .04); g.lineWidth = on && set ? 1.5 : 1; if (on && set) { g.shadowColor = F.blast ? A : e[2]; g.shadowBlur = 6; } g.stroke(); g.shadowBlur = 0;
          e.mx = mx; e.my = my; });
        if (Math.random() < .5) { const e = E[Math.floor(Math.random() * E.length)]; F.ps.push({e, u: 0}); }
        F.ps.forEach(p => p.u += .012); F.ps = F.ps.filter(p => p.u < 1).slice(-90);
        F.ps.forEach(p => { const a = byId[p.e[0]], b = byId[p.e[1]]; if (!vis(a) || !vis(b) || p.e.mx == null) return; const on = !set || (set.has(p.e[0]) && set.has(p.e[1])); const u = p.u, it = 1 - u, px = it * it * a.x + 2 * it * u * p.e.mx + u * u * b.x, py = it * it * a.y + 2 * it * u * p.e.my + u * u * b.y; g.fillStyle = hexA(p.e[2], on ? .95 : .15); g.beginPath(); g.arc(px, py, 1.6, 0, 6.3); g.fill(); });
        g.textAlign = 'center'; g.textBaseline = 'middle';
        N.forEach(n => { if (!vis(n)) return; const on = !set || set.has(n.id), al = on ? 1 : .22; g.globalAlpha = al;
          if (n.k === 'hub') { g.beginPath(); g.arc(n.x, n.y, 26, 0, 6.3); g.fillStyle = lt ? '#fff' : '#15151a'; g.fill(); g.strokeStyle = hexA(A, .5); g.lineWidth = 1.2; g.stroke(); g.fillStyle = lt ? '#111' : '#fff'; g.font = '700 11px "JetBrains Mono", monospace'; g.fillText('7,779', n.x, n.y - 3); g.fillStyle = '#8b8b94'; g.font = '600 6px "JetBrains Mono", monospace'; g.fillText('FLEET RUNS', n.x, n.y + 8); }
          else if (n.k === 'Agents') { const pul = F.blast && F.blast.set.has(n.id) ? 4 + 3 * Math.sin((now() - F.blast.t0) * 6) : 0; g.beginPath(); g.arc(n.x, n.y, 12 + pul * .3, 0, 6.3); g.fillStyle = hexA(n.col, .18); g.fill(); g.shadowColor = n.col; g.shadowBlur = 12; g.strokeStyle = n.col; g.lineWidth = 1.6; g.stroke(); g.shadowBlur = 0; g.beginPath(); g.arc(n.x, n.y, 4.2, 0, 6.3); g.fillStyle = n.col; g.fill();
            if (pul) { g.beginPath(); g.arc(n.x, n.y, 16 + pul, 0, 6.3); g.strokeStyle = hexA(A, .6); g.lineWidth = 1; g.stroke(); }
            g.fillStyle = lt ? '#222' : '#e6e6ea'; g.font = '600 9px Inter, sans-serif'; g.fillText(n.n, n.x, n.y + 21); }
          else { const tool = n.k === 'Tools', sz = tool ? 4 : 2.6, hl = n.id === focus || (F.blast && F.blast.id === n.id);
            g.fillStyle = hl ? A : n.k === 'Workflows' ? (lt ? '#555' : '#9a9aa6') : (lt ? '#888' : '#c9c9d0'); if (tool) { g.fillRect(n.x - sz, n.y - sz, sz * 2, sz * 2); } else { g.beginPath(); g.arc(n.x, n.y, sz, 0, 6.3); g.fill(); }
            if (hl) { g.beginPath(); g.arc(n.x, n.y, 9, 0, 6.3); g.strokeStyle = A; g.lineWidth = 1.2; g.stroke(); }
            if (tool || hl || (set && on)) { g.fillStyle = lt ? 'rgba(20,20,24,.6)' : 'rgba(230,230,236,.55)'; g.font = '500 7px Inter, sans-serif'; g.fillText(n.n, n.x, n.y - 9); } }
          g.globalAlpha = 1; });
      });
    };
    /* Patch bay 線纜 */
    M.patch = () => {
      const mx = q('.awmx'), svg = q('.awcab');
      const on = (i, j) => q(`.awjk[data-i="${i}"][data-j="${j}"]`).classList.contains('on');
      const val = (i, j) => AW_MX[i][j] || [0, 0, 0, 0, 0, 120, 0, 40][j] + 30;
      function top5(){ const c = []; AW_CH.forEach((_, i) => AW_AG.forEach((_, j) => { if (on(i, j)) c.push([val(i, j), i, j]); })); return c.sort((a, b) => b[0] - a[0]).slice(0, 5).map(x2 => [x2[1], x2[2]]); }
      function draw(list, hot){
        const W = mx.offsetWidth, H = mx.offsetHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const R0 = mx.getBoundingClientRect(), rel = el => { const r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - R0.left) / S.scale, (r.top + r.height / 2 - R0.top) / S.scale]; };
        const P0 = i => rel(q(`.awmr[data-i="${i}"] .awport`)), J = (i, j) => rel(q(`.awjk[data-i="${i}"][data-j="${j}"] i`));
        svg.innerHTML = `<defs><filter id="awcbg" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>` + list.map(([i, j]) => { const a = P0(i), b = J(i, j), dx = b[0] - a[0], sag = 10 + dx * .035;
          const d = `M${a[0]} ${a[1]} C${a[0] + dx * .35} ${a[1] + sag} ${b[0] - dx * .35} ${b[1] + sag} ${b[0]} ${b[1]}`; return `<path d="${d}" class="g" filter="url(#awcbg)"/><path d="${d}" class="c${hot ? ' hot' : ''}" pathLength="1"/>`; }).join('');
      }
      S.pb = {draw, top5, on};
      const rest = () => draw(top5());
      later(rest, 60);
      mx.addEventListener('pointerover', e => { const r = e.target.closest('.awmr'), hj = e.target.closest('.awjk'), col = e.target.closest('.awmh [data-j]');
        qa('.awmr,.awmh span,.awjk').forEach(k => k.classList.remove('hl'));
        if (hj) { const i = +hj.dataset.i, j = +hj.dataset.j; hj.classList.add('hl'); draw(on(i, j) ? [[i, j]] : [], 1); }
        else if (r) { const i = +r.dataset.i; r.classList.add('hl'); draw(AW_AG.map((_, j) => [i, j]).filter(([a, b]) => on(a, b)), 1); }
        else if (col) { const j = +col.dataset.j; col.classList.add('hl'); draw(AW_CH.map((_, i) => [i, j]).filter(([a, b]) => on(a, b)), 1); } });
      mx.addEventListener('pointerleave', () => { qa('.awmr,.awmh span,.awjk').forEach(k => k.classList.remove('hl')); rest(); });
    };
    function jack(b){ const i = +b.dataset.i, j = +b.dataset.j, o = !b.classList.contains('on'); b.classList.toggle('on', o); b.querySelector('small').textContent = o ? awF(AW_MX[i][j] || [0, 0, 0, 0, 0, 120, 0, 40][j] + 30) : '—';
      b.animate([{transform: 'scale(.8)'}, {transform: 'scale(1.12)'}, {transform: 'none'}], {duration: 360, easing: ease});
      const n = qa('.awjk.on').length; qa('.awja').forEach(e => e.textContent = n);
      if (S.pb) S.pb.draw(o ? [[i, j]] : S.pb.top5(), 1); toast(`${o ? 'Patched' : 'Unpatched'} ${AW_CH[i][0]} → ${AW_AG[j][1]}`); }
    /* Review desk */
    M.review = () => { S.rq = AW_Q.map((_, i) => i); S.rsel = 0; rFill(0); };
    function rFill(i){
      const d = AW_Q[i]; if (!d) return; S.rsel = i; qa('.awrqi').forEach(b => b.classList.toggle('on', +b.dataset.q === i));
      q('.awdq').textContent = d[0]; q('.awdch').innerHTML = [`AGENT: ${AW_AG[d[1]][1].toUpperCase()}`, `RULE: ${d[2]}`, `CHANNEL: ${['EMAIL', 'EMAIL', 'BILLING', 'DISPATCH', 'SPOT', 'COMPLIANCE'][i]}`].map(t => `<span>${t}</span>`).join('');
      q('.awdsub').textContent = d[4]; const ta = q('.awdta'); ta.value = d[5]; ta.animate([{opacity: 0, filter: 'blur(4px)'}, {opacity: 1, filter: 'blur(0)'}], {duration: 360});
      const why = [['Customer asked for an ETA; TMS shows missed 2 PM linehaul.', 'Policy R2: replies with credits need review.', 'Credit amount matches the late-delivery table ($40).'], ['Two photos show crushed corners; carrier liability $0.50/lb.', 'Claim value under the $250 auto-settle line.', 'Tone rule: apology must offer a next step.'], ['Detention disputed with signed BOL timestamps.', 'R1: billing changes over $500 need a human.', 'Customer has 2 approved adjustments this quarter.'], ['Breakdown reported 1:12 PM via driver app.', 'Carrier 14 has capacity at the same rate.', 'R3: delays over 2h escalate to dispatch lead.'], ['Lane median $2,180 over 30 days.', 'Two carriers declined at median.', 'R4: quotes over median +5% sit outside guardrails.'], ['UN1993 flammable liquid listed on BOL.', 'No shipper declaration attached.', 'R5: compliance holds block release.']][i];
      q('.awevl').innerHTML = why.map(w => `<li>${w}</li>`).join(''); q('.awevs').innerHTML = [['TMS', 'NL-4821 timeline'], ['Policy', d[2] + ' · review rules'], ['CRM', 'Account history']].map(s => `<span><b>${s[0]}</b>${s[1]}</span>`).join('');
      const cf = [92, 88, 81, 86, 74, 97][i]; q('.awcf i').style.width = cf + '%'; q('.awcf b').textContent = cf + '%';
    }
    function rAct(ok){
      const i = S.rsel, b = q(`.awrqi[data-q="${i}"]`); if (!b || b.classList.contains('gone')) return; b.classList.add('gone');
      b.animate([{opacity: 1, height: b.offsetHeight + 'px'}, {opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '0px'}], {duration: 380, easing: ease, fill: 'forwards'});
      const cn = qa('.awrq'), ap = q(ok ? '.awra' : '.awrr'); cn.forEach(e => e.textContent = +e.textContent - 1); ap.textContent = +ap.textContent + 1;
      const nx = qa('.awrqi:not(.gone)')[0]; if (nx) rFill(+nx.dataset.q);
      toast(`${ok ? 'Approved & sent' : 'Rejected'} ${AW_Q[i][0]} · 10-second undo`, () => { b.getAnimations().forEach(a => a.cancel()); b.classList.remove('gone'); cn.forEach(e => e.textContent = +e.textContent + 1); ap.textContent = +ap.textContent - 1; rFill(i); }, 10);
    }
    /* Approval chain */
    M.chain = () => {
      const box = q('.awcg'), nl = q('.awcgn'), svg = q('.awcgs'), err = q('.awcge');
      const ND = [];
      AW_AG.forEach((a, i) => ND.push({id: 'a' + i, c: 0, x: 12, y: 12 + i * 38, w: 96, k: 'Agent', t: a[1], bot: i}));
      [['R1 · 39 items', 'Billing > $500'], ['R2 · 64 items', 'Negative-sentiment reply'], ['R3 · 45 items', 'Dispatch delay > 2h'], ['R4 · 25 items', 'Outside guardrails'], ['R5 · 15 items', 'Compliance & knowledge flag']].forEach((r, i) => ND.push({id: 'r' + i, c: 1, x: 150, y: 16 + i * 60, w: 138, k: 'Rule ' + r[0], t: r[1]}));
      [['Ops Lead', 'Owner fallback'], ['Support Lead', 'Owner fallback'], ['Dispatch Lead', 'Owner fallback'], ['Ops Lead', 'Owner fallback'], ['Compliance', 'Owner fallback']].forEach((r, i) => ND.push({id: 'v' + i, c: 2, x: 330, y: 16 + i * 60, w: 118, k: 'Reviewer', t: r[0] + ' / ' + r[1].split(' ')[0]}));
      ND.push({id: 'to', c: 3, x: 482, y: 146, w: 126, k: 'Timeout', t: 'after 4h → escalate to Owner'});
      [['Approved', 'gr'], ['Awaiting', 'am'], ['Rejected', 'rd']].forEach((o, i) => ND.push({id: 'o' + i, c: 4, x: 640, y: 78 + i * 72, w: 84, k: 'Outcome', t: o[0], cls: o[1]}));
      const WI = [['a3', 'r0'], ['a1', 'r1'], ['a5', 'r1'], ['a0', 'r2'], ['a2', 'r2'], ['a4', 'r3'], ['a6', 'r4'], ['a7', 'r4']];
      for (let i = 0; i < 5; i++) WI.push(['r' + i, 'v' + i], ['v' + i, 'to']);
      WI.push(['to', 'o0'], ['to', 'o1'], ['to', 'o2'], ['v0', 'o0'], ['v2', 'o2']);
      const by = {}, BW = box.clientWidth || 700, FX = [0, .24, .49, .72, 1]; ND.forEach(n => { by[n.id] = n; if (n.id === 'to') n.w = 150; n.x = Math.round(12 + FX[n.c] * (BW - 24 - n.w)); if (n.c === 0) n.y = 14 + (n.y - 12) / 38 * 50; else if (n.c === 1 || n.c === 2) n.y = 26 + (n.y - 16) / 60 * 78; else if (n.c === 3) n.y = 188; else n.y = 96 + (n.y - 78) / 72 * 96; });
      nl.innerHTML = ND.map(n => `<div class="awnd c${n.c}${n.cls ? ' ' + n.cls : ''}${n.id === 'r0' ? ' sel' : ''}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${n.w}px">${n.bot != null ? awBot(n.bot, 'xs') : ''}<span><small>${n.k}</small><b>${n.t}</b></span>${n.c ? '<i class="pi"></i>' : ''}${n.c < 4 ? '<i class="po"></i>' : ''}</div>`).join('');
      function draw(tmp){
        const W = box.clientWidth, H = box.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const port = (id, out) => { const e = nl.querySelector(`[data-id="${id}"]`), n = by[id]; return [n.x + (out ? e.offsetWidth : 0), n.y + e.offsetHeight / 2]; };
        const path = (a, b) => { const dx = Math.max(30, (b[0] - a[0]) * .5); return `M${a[0]} ${a[1]} C${a[0] + dx} ${a[1]} ${b[0] - dx} ${b[1]} ${b[0]} ${b[1]}`; };
        svg.innerHTML = WI.map(([a, b]) => `<path d="${path(port(a, 1), port(b, 0))}" class="${by[a].c === 0 && a !== 'a3' ? 'dim' : ''}${a === 'a3' || b === 'r0' || a === 'r0' ? ' hot' : ''}"/>`).join('') + (tmp ? `<path d="${path(tmp[0], tmp[1])}" class="tmp"/>` : '');
      }
      S.ch = {draw, by, ND, WI};
      later(() => draw(), 40);
      let drag = null;
      nl.addEventListener('pointerdown', e => {
        const nd = e.target.closest('.awnd'); if (!nd) return; e.preventDefault(); manual(); const n = by[nd.dataset.id];
        if (e.target.classList.contains('po')) { drag = {port: n, sx: e.clientX, sy: e.clientY}; } else { drag = {n, nd, sx: e.clientX, sy: e.clientY, x: n.x, y: n.y}; nd.classList.add('drag'); selRule(n); }
        nl.setPointerCapture(e.pointerId);
      });
      nl.addEventListener('pointermove', e => { if (!drag) return; const dx = (e.clientX - drag.sx) / S.scale, dy = (e.clientY - drag.sy) / S.scale;
        if (drag.n) { drag.n.x = Math.max(0, Math.min(box.clientWidth - drag.nd.offsetWidth, drag.x + dx)); drag.n.y = Math.max(0, Math.min(box.clientHeight - drag.nd.offsetHeight, drag.y + dy)); drag.nd.style.left = drag.n.x + 'px'; drag.nd.style.top = drag.n.y + 'px'; draw(); }
        else { const pe = nl.querySelector(`[data-id="${drag.port.id}"]`), a = [drag.port.x + pe.offsetWidth, drag.port.y + pe.offsetHeight / 2], [px, py] = ptIn(e, box); draw([a, [px, py]]); } });
      nl.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (d.nd) { d.nd.classList.remove('drag'); return; }
        const [px, py] = ptIn(e, box); const tg = ND.find(n => { const el = nl.querySelector(`[data-id="${n.id}"]`); return px >= n.x - 10 && px <= n.x + el.offsetWidth && py >= n.y - 6 && py <= n.y + el.offsetHeight + 6 && n.id !== d.port.id; });
        if (tg) connect(d.port, tg); draw(); });
      function connect(a, b){
        const ok = b.c === a.c + 1 || (a.c === 2 && b.c === 4), why = b.c <= a.c ? 'Wires only flow left to right' : a.c === 0 ? 'Agents must pass through a rule first' : a.c === 1 ? 'A rule needs a reviewer before an outcome' : 'Timeout must sit between reviewer and outcome';
        const el = nl.querySelector(`[data-id="${b.id}"]`);
        if (!ok) { el.animate([{transform: 'translateX(0)'}, {transform: 'translateX(-6px)'}, {transform: 'translateX(6px)'}, {transform: 'translateX(-4px)'}, {transform: 'translateX(3px)'}, {transform: 'none'}], {duration: 420}); err.textContent = why; err.style.left = b.x + 'px'; err.style.top = (b.y - 26) + 'px'; err.classList.remove('on'); void err.offsetWidth; err.classList.add('on'); later(() => err.classList.remove('on'), 1800); return false; }
        if (!WI.some(w => w[0] === a.id && w[1] === b.id)) WI.push([a.id, b.id]); toast(`Connected ${a.t} → ${b.t}`); return true;
      }
      S.ch.connect = connect;
      function selRule(n){ if (n.c !== 1) return; const i = +n.id.slice(1); qa('.awnd').forEach(e => e.classList.toggle('sel', e.dataset.id === n.id));
        const cr = q('.awcr'); cr.querySelector('.aweye').textContent = 'Rule R' + (i + 1); cr.querySelector('h4').textContent = n.t; const srcs = WI.filter(w => w[1] === n.id).map(w => +w[0].slice(1));
        cr.querySelector('.awsa').innerHTML = srcs.map(k => awBot(k, 'xs') + AW_AG[k][1]).join(' '); cr.querySelector('.awkv b').textContent = [39, 64, 45, 25, 15][i]; }
      const inp = q('.awcr input'); inp.addEventListener('input', () => { const v = Math.max(1, +inp.value.replace(/\D/g, '') || 0); q('.awthn').textContent = Math.max(0, Math.round(39 * Math.pow(500 / v, .8))); });
    };
    /* Agent builder */
    M.builder = () => {
      S.bn = [{k: 'Trigger', t: 'New message', c: 0, r: 0}, {k: 'Context', t: 'Knowledge sources', c: 1, r: 0}, {k: 'Tool', t: 'Search A · TMS', c: 2, r: -1}, {k: 'Tool', t: 'Search B · Carrier API', c: 2, r: 1}, {k: 'Guardrail', t: 'Tone + PII mask', c: 3, r: 0}, {k: 'Approval', t: 'Human approval', c: 4, r: 0}, {k: 'Action', t: 'Send reply', c: 5, r: 0}];
      bDraw(); };
    function bDraw(lit){
      const svg = q('.awbs'); if (!svg) return; const W = svg.clientWidth, H = svg.clientHeight, cols = Math.max(...S.bn.map(n => n.c)) + 1, gx = (W - 40) / cols, nw = Math.min(96, gx - 14), nh = 40;
      S.bn.forEach(n => { n.x = 20 + n.c * gx + (gx - nw) / 2; n.y = H / 2 - nh / 2 + n.r * 64; });
      const edges = []; S.bn.forEach(a => S.bn.forEach(b => { if (b.c === a.c + 1 && (a.r === 0 || b.r === 0 || a.r === b.r)) edges.push([a, b]); }));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = `<defs><pattern id="awdots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" class="dt"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#awdots)"/>` +
        edges.map(([a, b]) => { const x0 = a.x + nw, y0 = a.y + nh / 2, x1 = b.x, y1 = b.y + nh / 2, m = (x0 + x1) / 2, on = lit && lit.has(a) && lit.has(b); return `<path d="M${x0} ${y0} C${m} ${y0} ${m} ${y1} ${x1} ${y1}" class="w${on ? ' on' : ''}"/>${a.r !== b.r && a.r === 0 ? `<text x="${m}" y="${(y0 + y1) / 2 - 4}" class="bl">${b.r < 0 ? 'if order' : 'if carrier'}</text>` : ''}`; }).join('') +
        S.bn.map(n => `<g class="nd${lit && lit.has(n) ? ' on' : ''}${n.nw ? ' nw' : ''}" transform="translate(${n.x},${n.y})"><rect width="${nw}" height="${nh}" rx="8"/><text x="9" y="15" class="k">${n.k.toUpperCase()}</text><text x="9" y="29" class="t">${n.t.length > 17 ? n.t.slice(0, 16) + '…' : n.t}</text><circle cx="0" cy="${nh / 2}" r="2.6" class="p"/><circle cx="${nw}" cy="${nh / 2}" r="2.6" class="p"/></g>`).join('');
    }
    function bRun(){
      if (S.brun) return; S.brun = 1; const log = q('.awsbl'), sts = q('.awsbs'), lit = new Set(); log.innerHTML = ''; sts.textContent = 'running'; sts.className = 'awsbs run';
      const msg = q('.awsbi input').value || 'Test';
      log.insertAdjacentHTML('beforeend', `<div class="awmsg u">${msg.replace(/</g, '&lt;')}</div>`);
      const L = [['▶', 'New message received · channel Email'], ['↳', 'Knowledge sources · 3 docs matched (SOP-12, Lane history)'], ['↳', 'Search A · TMS · NL-4821 missed the 2 PM linehaul'], ['↳', 'Search B · Carrier API · new ETA Thu 11:40'], ['✓', 'Guardrail passed · tone ok · PII masked'], ['⏸', 'Human approval · routed to Review Desk as Q-024'], ['✓', 'Send reply · drafted, waiting for approval']];
      const order = S.bn.slice().sort((a, b) => a.c - b.c);
      order.forEach((n, k) => later(() => { lit.add(n); bDraw(lit); const l = L[Math.min(k, L.length - 1)] || ['↳', n.k + ' · ' + n.t]; log.insertAdjacentHTML('beforeend', `<div class="awlog"><b>${n.nw ? '↳' : l[0]}</b>${n.nw ? `${n.k} · ${n.t} · ok` : l[1]}<small>${(k * .34 + .12).toFixed(2)}s</small></div>`); log.scrollTop = log.scrollHeight; }, 300 + k * 520));
      later(() => { log.insertAdjacentHTML('beforeend', `<div class="awmsg a"><small>DRAFT · NOVA</small>Hi! NL-4821 missed the 2 PM linehaul out of Joliet. It’s on the 6 AM truck and should arrive Thursday by 11:40. I’ve added a $40 credit for the delay.</div>`); log.scrollTop = log.scrollHeight; sts.textContent = `passed · ${(order.length * .34).toFixed(1)}s · $0.03`; sts.className = 'awsbs ok'; S.brun = 0; }, 300 + order.length * 520 + 200);
    }
    function bAdd(k){
      if (!S.bn) return; const gi = S.bn.find(n => n.k === 'Guardrail'), c = gi ? gi.c : 3; S.bn.forEach(n => { if (n.c >= c) n.c++; });
      const t = {Context: 'Customer history', Condition: 'VIP account?', Tool: 'Slack · notify ops', Guardrail: 'Refund over $250', Approval: 'Finance sign-off'}[k];
      S.bn.push({k, t, c, r: 0, nw: 1}); bDraw(); const g = q('.awbs .nd.nw:last-of-type'); toast(`Added ${k} node · ${t}`);
    }
    /* Templates / Guardrails / Workflows / Usage */
    M.workflows = () => { later(() => qa('.awfr i').forEach((e, k) => { e.style.transitionDelay = k * 120 + 'ms'; e.classList.add('in'); }), 120); };
    M.usage = () => { uRings(); later(() => qa('.awbr i').forEach((e, k) => { e.style.transitionDelay = k * 60 + 'ms'; e.classList.add('in'); }), 120); };
    function uRings(hl){
      const svg = q('.awrings'); if (!svg) return; const A = acc();
      const arc = (r, p) => { const a0 = -Math.PI / 2, a1 = a0 + p * 2 * Math.PI, x0 = 120 + r * Math.cos(a0), y0 = 120 + r * Math.sin(a0), x1 = 120 + r * Math.cos(a1), y1 = 120 + r * Math.sin(a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${p > .5 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
      const rs = [[108, .804, A, 'pool', 7]].concat(AW_AG.map((a, i) => [95 - i * 8, a[7] / a[8], a[3], i, 4]));
      svg.innerHTML = `<defs><filter id="awrg"><feGaussianBlur stdDeviation="2.4"/></filter></defs>` + rs.map(([r, p, c, k, w]) => { const dim = hl != null && hl !== k; return `<g class="${dim ? 'dim' : ''}"><circle cx="120" cy="120" r="${r}" class="tr" stroke-width="${w}"/><path d="${arc(r, p)}" stroke="${c}" stroke-width="${w + 3}" opacity=".35" filter="url(#awrg)" fill="none" stroke-linecap="round"/><path d="${arc(r, p)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" pathLength="1" class="v"/></g>`; }).join('') + `<path d="M120 4v14" class="tk"/>`;
      if (hl == null) svg.querySelectorAll('.v').forEach((p, i) => p.animate([{strokeDasharray: '0 1'}, {strokeDasharray: '1 0'}], {duration: 1100, delay: i * 70, easing: 'cubic-bezier(.3,.8,.2,1)', fill: 'backwards'}));
      qa('.awrnl span').forEach(s => s.classList.toggle('dim', hl != null && String(hl) !== (s.dataset.i || 'pool')));
      const c = q('.awrnc'); if (c) { c.querySelector('b').textContent = hl == null || hl === 'pool' ? '80.4%' : (AW_AG[hl][7] / AW_AG[hl][8] * 100).toFixed(1) + '%'; c.querySelector('small').textContent = hl == null || hl === 'pool' ? 'Pool' : AW_AG[hl][1]; }
    }
    /* ---- 動作 ---- */
    function act(a, b){
      if (a === 'go') { const p = b.dataset.p; if (P[p]) go(p); else toast(`${b.dataset.n} is not part of this demo`); }
      else if (a === 'nx') toast(`${b.dataset.n} is not part of this demo`);
      else if (a === 'grp') grp(+b.dataset.g);
      else if (a === 'toast') toast(b.dataset.m);
      else if (a === 'undo') { if (S.undo) { const f = S.undo; S.undo = null; f(); toastEl.classList.remove('on'); } }
      else if (a === 'acc') { S.acc = +b.dataset.i; pg.style.setProperty('--ac', AW_ACC[S.acc]); qa('.awacc button').forEach(e => e.classList.toggle('on', e === b)); if (S.page === 'usage') uRings(); }
      else if (a === 'theme') { S.lt = !S.lt; x.classList.toggle('lt', S.lt); b.innerHTML = awI(S.lt ? 'moon' : 'sun'); }
      else if (a === 'qok' || a === 'qno') qDone(b, a === 'qok');
      else if (a === 'fpause') { S.sk.pause = !S.sk.pause; b.querySelector('span').textContent = S.sk.pause ? 'Resume particles' : 'Pause particles'; b.querySelector('svg').outerHTML = awI(S.sk.pause ? 'play' : 'pause'); b.classList.toggle('on', S.sk.pause); }
      else if (a === 'frew') { const o = S.sk.ord; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } S.sk.ps = []; toast('Rewired: agents re-sorted, flows recomputed'); }
      else if (a === 'fview') { S.sk.view = b.dataset.v; S.sk.L = null; S.sk.ps = []; S.sk.fade = 0; qa('[data-a="fview"]').forEach(e => { e.classList.toggle('on', e === b); e.innerHTML = (e === b ? awI('check', 2.2) : '') + (e.dataset.v === 'work' ? 'Work view' : 'Tool view'); }); }
      else if (a === 'fmf') { const k = b.dataset.k, f = S.fm; f.hide.has(k) ? f.hide.delete(k) : f.hide.add(k); b.classList.toggle('on', !f.hide.has(k)); b.innerHTML = (f.hide.has(k) ? '' : awI('check', 2.4)) + k; }
      else if (a === 'jack') jack(b);
      else if (a === 'rsel') { if (!b.classList.contains('gone')) rFill(+b.dataset.q); }
      else if (a === 'rok' || a === 'rno') rAct(a === 'rok');
      else if (a === 'redit') { const ta = q('.awdta'); ta.value = ta.value.replace(/^Hi [^,]+,/, 'Hello,').replace('I have added', 'We have added'); ta.animate([{background: 'rgba(255,255,255,.08)'}, {background: 'transparent'}], {duration: 600}); toast('Tone adjusted · more formal'); }
      else if (a === 'thr') toast(`Threshold saved for this session · ${q('.awcr input').value}`);
      else if (a === 'pow') { const i = +b.dataset.i; S.pow[i] = !S.pow[i]; const c = b.closest('.awac'); c.classList.toggle('off', !S.pow[i]); c.querySelector('.awduty').textContent = S.pow[i] ? 'ON DUTY' : 'PAUSED'; toast(`${AW_AG[i][1]} ${S.pow[i] ? 'deployed' : 'paused'}`); }
      else if (a === 'auto') { const i = +b.dataset.i, k = +b.dataset.k; S.aut[i] = k; b.parentElement.querySelectorAll('button').forEach((e, n) => { e.classList.toggle('on', n === k); e.innerHTML = (n === k ? awI('check', 2.4) : '') + ['Suggest', 'Draft &amp; wait', 'Auto'][n]; }); }
      else if (a === 'brun') bRun();
      else if (a === 'badd') bAdd(b.dataset.k);
      else if (a === 'blay') { S.bn.forEach(n => { if (n.r && n.k !== 'Tool') n.r = 0; }); bDraw(); toast('Auto-layout applied'); }
      else if (a === 'tcat') { const c = b.dataset.c; qa('[data-a="tcat"]').forEach(e => { e.classList.toggle('on', e === b); e.innerHTML = (e === b ? awI('check', 2.4) : '') + e.dataset.c; }); qa('.awtp').forEach((t, i) => { const sh = c === 'All' || t.dataset.c === c; if (sh && t.hidden) { t.hidden = false; t.animate([{opacity: 0, transform: 'scale(.97)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: ease}); } else t.hidden = !sh; }); }
      else if (a === 'tins') { if (b.classList.contains('done')) return; b.classList.add('done'); b.innerHTML = `${awI('check', 2.4)}<span>Installed · Draft</span>`; toast(`${AW_TPL[+b.dataset.i][0]} installed as Draft · opens in Agent Builder`); }
      else if (a === 'rgrp') { const g = b.parentElement; g.classList.toggle('open'); }
      else if (a === 'rule') { qa('[data-a="rule"]').forEach(e => e.classList.toggle('on', e === b)); const g = AW_RULES[+b.dataset.g][0], r = +b.dataset.r; q('.awreg').textContent = g; q('.awren').textContent = `Rule ${r + 1} editor`; q('.awrec').textContent = AW_RN[g][r]; q('.awbn').textContent = 12 + ((r * 17 + +b.dataset.g * 9) % 60); q('.awgh').textContent = [96, 88, 71, 104, 56][+b.dataset.g]; }
      else if (a === 'pcell') { const v = (+b.dataset.v + 1) % 3; b.dataset.v = v; b.textContent = ['—', 'WARN', 'BLOCK'][v]; b.className = 'awpc' + ['', ' w', ' b'][v]; b.animate([{transform: 'scale(.8)'}, {transform: 'none'}], {duration: 260, easing: ease}); }
      else if (a === 'ract' || a === 'rsev') { b.parentElement.querySelectorAll('button').forEach(e => e.classList.toggle('on', e === b)); q('.awbn').textContent = 20 + +b.dataset.k * 22; }
      else if (a === 'wcat') { const c = b.dataset.c; qa('[data-a="wcat"]').forEach(e => { e.classList.toggle('on', e === b); e.innerHTML = (e === b ? awI('check', 2.4) : '') + e.dataset.c; }); qa('.awwc').forEach(w => { w.hidden = !(c === 'All' || (c === 'Active') === !w.classList.contains('off')); }); }
      else if (a === 'wpow') { const w = b.closest('.awwc'); w.classList.toggle('off'); toast(`${w.querySelector('h3').textContent} ${w.classList.contains('off') ? 'paused' : 'resumed'}`); }
      else if (a === 'ubar') { qa('.awbr').forEach(e => e.classList.toggle('on', e === b)); const i = +b.dataset.i, p = AW_AG[i][7] / AW_AG[i][8] * 100; uRings(i); q('.awcwt').textContent = `${AW_AG[i][1]} · $${AW_AG[i][7]} / $${AW_AG[i][8]} · ${p.toFixed(1)}%${p >= 80 ? ' (warn ≥ 80%)' : ' · under the warn line'}`; q('.awcw').classList.toggle('ok', p < 80); }
      else if (a === 'uring') { const on = q('.awbr.on'); uRings(on ? +on.dataset.i : 1); q('.awrn').animate([{boxShadow: '0 0 0 0 transparent'}, {boxShadow: `0 0 0 2px ${acc()}`}, {boxShadow: '0 0 0 0 transparent'}], {duration: 900}); }
      else if (a === 'ureset') { qa('.awbr').forEach((e, k) => e.classList.toggle('on', k === 1)); q('.awcw').classList.remove('ok'); q('.awcwt').textContent = 'Nova cap warning · $340 / $400 · 85.0% (warn ≥ 80%)'; uRings(); scramble(); }
    }
    x.addEventListener('click', e => {
      if (e.target.closest('input,textarea')) return;
      const zb = e.target.closest('[data-aw]');
      if (zb) { const k = zb.dataset.aw; if (k === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const r = e.target.closest('.awsrr button'); if (r) { if (e.isTrusted) manual(); go(r.dataset.p); q('.awsr input').value = ''; q('.awsrr').classList.remove('on'); return; }
      const b = e.target.closest('[data-a]'); if (!b || !pg.contains(b)) return;
      if (e.isTrusted) manual(); act(b.dataset.a, b);
    });
    /* 搜尋跳頁 */
    const sri = q('.awsr input'), srr = q('.awsrr'), PN = {overview: 'Ops overview', flow: 'Energy flow', fleet: 'Fleet map', patch: 'Patch bay', review: 'Review desk', chain: 'Approval chain', agents: 'Agent wall', builder: 'Agent builder', templates: 'Agent templates', guard: 'Guardrails', workflows: 'Workflows', usage: 'Usage & budgets'};
    sri.addEventListener('input', () => { manual(); const s = sri.value.trim().toLowerCase(); const hits = Object.entries(PN).filter(([k, n]) => s && (n.toLowerCase().includes(s) || k.includes(s))).concat(s ? AW_AG.filter(a => a[1].toLowerCase().includes(s)).map(a => ['agents', a[1] + ' · agent']) : []);
      srr.innerHTML = hits.slice(0, 6).map(([k, n]) => `<button data-p="${k}">${n.replace('&', '&amp;')}<small>${P[k].crumb.join(' / ')}</small></button>`).join('') || (s ? '<p>No match</p>' : ''); srr.classList.toggle('on', !!s); });
    sri.addEventListener('keydown', e => { if (e.key === 'Enter') { const f = srr.querySelector('button'); if (f) f.click(); } });
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on'); S.autoWas = 1; } }
    main.addEventListener('wheel', () => { if (S.tok) manual(); }, {passive: true});
    pg.addEventListener('touchstart', () => manual(), {passive: true});
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    function curXY(px, py, tk){ cur.classList.add('on'); cur.style.transform = `translate(${px}px,${py}px)`; return sleep(720, tk); }
    function curTo(el, tk){
      if (el.closest && el.closest('.awnav')) { const r0 = el.getBoundingClientRect(), s0 = side.getBoundingClientRect(); if (r0.top < s0.top + 4 || r0.bottom > s0.bottom - 4) side.scrollTop += (r0.top - s0.top - s0.height / 2) / S.scale; }
      if (el.closest && el.closest('.awmain')) { const r0 = el.getBoundingClientRect(), s0 = main.getBoundingClientRect(); if (r0.top < s0.top + 10 || r0.bottom > s0.bottom - 10) main.scrollTop += (r0.top - s0.top - s0.height / 2) / S.scale; }
      const r = el.getBoundingClientRect(), p = pg.getBoundingClientRect(); return curXY((r.left + r.width / 2 - p.left) / S.scale, (r.top + r.height / 2 - p.top) / S.scale, tk);
    }
    async function tapAt(sel, tk){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false;
      if (!(await curTo(el, tk))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap');
      if (el.dataset.a) act(el.dataset.a, el); return sleep(260, tk);
    }
    const nodeXY = (c, n) => { const r = c.getBoundingClientRect(), p = pg.getBoundingClientRect(); return [(r.left - p.left) / S.scale + n.x, (r.top - p.top) / S.scale + n.y]; };
    function scrollMain(y, ms, tk){ return new Promise(res => { const y0 = main.scrollTop, t0 = performance.now(); const f = () => { if (tk !== S.tok) return res(false); const u = Math.min(1, (performance.now() - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; main.scrollTop = y0 + (y - y0) * e; if (u < 1) requestAnimationFrame(f); else res(true); }; requestAnimationFrame(f); }); }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return;
      const step = async (sel, wait) => (await tapAt(sel, tk)) && sleep(wait, tk);
      const nav = p => `.awni[data-p="${p}"]`;
      const W = ms => sleep(ms, tk);
      while (tk === S.tok) {
        if (S.page !== 'overview') { if (!(await step(nav('overview'), 1200))) return; }
        if (!(await W(1400))) return;
        const ch = q('.awts .awch'); if (ch) { if (!(await curTo(ch, tk))) return; for (const u of [.35, .55, .8]) { ch._show(u); if (!(await W(450))) return; } ch._show(null); }
        if (!(await step('.awqi .awok', 1100))) return;
        if (!(await step('.awgrp[data-g="1"] > .awni', 500))) return;
        if (!(await step(nav('flow'), 2600))) return;
        if (!(await step('[data-a="frew"]', 1900))) return;
        if (!(await step('[data-a="fview"][data-v="tool"]', 1700))) return;
        if (!(await step('[data-a="fview"][data-v="work"]', 900))) return;
        if (!(await step(nav('fleet'), 1500))) return;
        { const c = q('.awfm canvas'), F = S.fm; if (!F) return; const nv = F.byId.a1; let [px, py] = nodeXY(c, nv); if (!(await curXY(px, py, tk))) return; F.hov = 'a1'; F.inspect(nv); if (!(await W(1500))) return; F.hov = null;
          const tl = F.byId.t2; [px, py] = nodeXY(c, tl); if (!(await curXY(px, py, tk))) return; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); F.click(tl); if (!(await W(2000))) return; F.click(null); }
        if (!(await step(nav('patch'), 1300))) return;
        { const r = q('.awmr[data-i="1"] .awml'); if (!(await curTo(r, tk))) return; r.dispatchEvent(new PointerEvent('pointerover', {bubbles: true})); if (!(await W(1300))) return; q('.awmx').dispatchEvent(new PointerEvent('pointerleave')); }
        if (!(await step('.awjk[data-i="3"][data-j="2"]', 1300))) return;
        if (!(await step('.awjk[data-i="3"][data-j="2"]', 900))) return;
        if (!(await step('.awgrp[data-g="2"] > .awni', 400))) return;
        if (!(await step(nav('review'), 1500))) return;
        if (!(await step('.awrqi[data-q="1"]', 1300))) return;
        if (!(await step('.awdbt [data-a="rok"]', 1800))) return;
        if (!(await step(nav('chain'), 1400))) return;
        { const C = S.ch; if (!C) return; const nd = q('.awnd[data-id="to"]'); if (!(await curTo(nd, tk))) return; const n = C.by.to, x0 = n.x, y0 = n.y; const t0 = performance.now();
          await new Promise(res => { const f = () => { const u = Math.min(1, (performance.now() - t0) / 900), e = 1 - Math.pow(1 - u, 3); n.x = x0 - 12 * e; n.y = y0 + 40 * e; nd.style.left = n.x + 'px'; nd.style.top = n.y + 'px'; C.draw(); const r = nd.getBoundingClientRect(), p = pg.getBoundingClientRect(); cur.style.transition = 'none'; cur.style.transform = `translate(${(r.left + r.width / 2 - p.left) / S.scale}px,${(r.top + r.height / 2 - p.top) / S.scale}px)`; if (u < 1 && tk === S.tok) requestAnimationFrame(f); else { cur.style.transition = ''; res(); } }; requestAnimationFrame(f); });
          if (!(await W(500))) return; C.connect(C.by.a0, C.by.o0); if (!(await W(1600))) return; }
        if (!(await step('.awgrp[data-g="3"] > .awni', 400))) return;
        if (!(await step(nav('agents'), 1300))) return;
        if (!(await step('.awpw[data-i="0"]', 1200))) return;
        if (!(await step('.awpw[data-i="1"]', 1400))) return;
        if (!(await step('.awpw[data-i="1"]', 700))) return;
        if (!(await step('[data-a="auto"][data-i="2"][data-k="1"]', 700))) return;
        if (!(await step('[data-a="auto"][data-i="2"][data-k="2"]', 600))) return;
        if (!(await step(nav('builder'), 1000))) return;
        if (!(await step('[data-a="brun"]', 4600))) return;
        if (!(await step(nav('templates'), 1000))) return;
        if (!(await step('[data-a="tcat"][data-c="Operations"]', 1100))) return;
        if (!(await step('[data-a="tcat"][data-c="All"]', 600))) return;
        if (!(await step('[data-a="tins"][data-i="0"]', 1300))) return;
        if (!(await step(nav('guard'), 1000))) return;
        for (const s of ['[data-i="0"][data-j="1"]', '[data-i="0"][data-j="1"]', '[data-i="3"][data-j="4"]', '[data-i="2"][data-j="0"]']) { if (!(await step('.awpc' + s, 350))) return; }
        if (!(await step('[data-a="rule"][data-g="0"][data-r="2"]', 1200))) return;
        if (!(await step('.awgrp[data-g="4"] > .awni', 400))) return;
        if (!(await step(nav('workflows'), 2000))) return;
        if (!(await scrollMain(300, 1100, tk))) return; if (!(await W(700))) return;
        if (!(await step('.awwc[data-i="2"] .awpw', 900))) return;
        if (!(await step('.awwc[data-i="2"] .awpw', 600))) return;
        if (!(await step('.awgrp[data-g="5"] > .awni', 400))) return;
        if (!(await step(nav('usage'), 1600))) return;
        { const c2 = q('.awsg .awch'); if (!(await curTo(c2, tk))) return; for (const u of [.3, .55, .72, .9]) { c2._show(u); if (!(await W(420))) return; } c2._show(null); }
        if (!(await scrollMain(330, 1000, tk))) return;
        if (!(await step('.awbr[data-i="0"]', 1100))) return;
        if (!(await step('[data-a="uring"]', 1200))) return;
        if (!(await scrollMain(0, 700, tk))) return;
        if (!(await step('.awacc [data-i="2"]', 1300))) return;
        if (!(await step('.awacc [data-i="3"]', 1100))) return;
        if (!(await step('[data-a="theme"]', 1700))) return;
        if (!(await step('[data-a="theme"]', 800))) return;
        if (!(await step('.awacc [data-i="0"]', 700))) return;
      }
    }
    /* ---- 主迴圈 ---- */
    function frame(){ requestAnimationFrame(frame); if (!x.isConnected || x._vis === false || document.hidden) return; const t = now(); S.ticks.forEach(f => f(t)); if (!thumb && S.autoWas && S.auto && t - S.idle > 16) { S.autoWas = 0; demo(); } }
    go('overview', true); markNav();
    requestAnimationFrame(frame);
    if (thumb) { const seq = ['overview', 'flow', 'fleet', 'patch', 'agents', 'usage']; let k = 0; setInterval(() => { if (x._vis === false) return; k = (k + 1) % seq.length; go(seq[k]); }, 3800); }
    else setTimeout(() => demo(), 900);
  });
}
