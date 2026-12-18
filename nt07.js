/* NT-07 代理人通知中心＋深色吐司堆疊（優先順序通知）
   淺色加密自動化後台（Kite）：鈴鐺打開通知面板，第一區「Needs you」放等你決定的事（等待時間、金額門檻），
   第二區「Alerts」每則有 High／Medium／Low 嚴重度標籤；分頁 All／Needs you／Alerts／Updates 篩選、Mark all read 一鍵已讀、
   底部 Open Activity 進活動紀錄頁。右下角深色吐司堆疊確認每個動作：交易所沒回應時倒數重試（Retry now → Reconnecting → is back），
   匯出完成給 Download，規則啟用給 Undo／Open rule，會自動消失、懸停暫停。首頁的 Approve／Decline 也會發吐司並同步通知面板。
   設計尺寸 1280×660，以 --s 等比縮放；手機可按「放大」左右拖曳看細節。對外：nqHTML(name)、initNqs()。外觀在 style.css 的 .nqx。 */

const NQ = {W: 1280, H: 660, EX: 'Vaultex'};
function nqCl(v, a, b){ if (a === undefined){ a = 0; b = 1; } return v < a ? a : v > b ? b : v; }
const nqSvg = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const NQ_I = {
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
  clip: '<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5h6v2.5H9zM8.5 12l2.2 2.2 4.6-4.6"/>',
  bolt: '<path d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12z"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
  agent: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="4.8" cy="17.5" r="1"/>',
  shield: '<path d="M12 3.5l7 2.8v5.4c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V6.3z"/>',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11v3"/><rect x="4" y="8" width="16" height="11" rx="2.5"/><circle cx="15.8" cy="13.5" r="1.2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  spark: '<path d="M10 3.5l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6zM17.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8l1.6 2.3 2.7-.7.7 2.7 2.3 1.6-1 2.6 1 2.6-2.3 1.6-.7 2.7-2.7-.7L12 21.2l-1.6-2.3-2.7.7-.7-2.7-2.3-1.6 1-2.6-1-2.6 2.3-1.6.7-2.7 2.7.7z"/>',
  chevR: '<path d="M9.5 6l6 6-6 6"/>', x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', ok: '<path d="M5.5 12.5l4.2 4.2L18.5 8"/>',
  warn: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10v4M12 17v.2"/>', down: '<path d="M12 5v10M7.5 11l4.5 4.5 4.5-4.5M6 19h12"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', filt: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  exp: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>', arr: '<path d="M5 12h13M13 7l5 5-5 5"/>',
  pause: '<path d="M9 6v12M15 6v12"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', logo: '<path d="M12 5l7.5 13h-15z" fill="currentColor" stroke="none"/>'
};
const nqI = (k, w) => nqSvg(NQ_I[k], w);
/* 代理人頭像：3D 漸層小球＋白色符號 */
const NQ_AG = {
  reb: {n: 'Rebalancer', g: '<path d="M12 5.5a6.5 6.5 0 1 1-6 4M12 9a3 3 0 1 1-2.6 1.5"/>'},
  risk: {n: 'Risk Sentinel', g: '<path d="M12 4.5l6 2.4v4.6c0 3.7-2.5 6.4-6 7.5-3.5-1.1-6-3.8-6-7.5V6.9z" fill="rgba(255,255,255,.35)"/>'},
  dca: {n: 'DCA Agent', g: '<ellipse cx="12" cy="7.5" rx="5" ry="2"/><path d="M7 7.5v3c0 1.1 2.2 2 5 2s5-.9 5-2v-3M7 10.5v3c0 1.1 2.2 2 5 2s5-.9 5-2v-3M7 13.5v3c0 1.1 2.2 2 5 2s5-.9 5-2v-3"/>'},
  mkt: {n: 'Market Watch', g: '<circle cx="12" cy="12" r="6"/><path d="M6 12h12M12 6c2 2 2 10 0 12M12 6c-2 2-2 10 0 12"/>'},
  yld: {n: 'Yield Harvester', g: '<path d="M12 20v-8M12 12c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6zM12 14c0-3-2-5-5-5 0 3 2 5 5 5z"/>'},
  you: {n: 'You', g: '<circle cx="12" cy="9" r="3.2"/><path d="M6 19c.7-3.3 3-5 6-5s5.3 1.7 6 5"/>'}
};
const nqAg = (k, sz) => `<i class="nqag nqa-${k}"${sz ? ` style="width:${sz}px;height:${sz}px"` : ''}>${nqSvg(NQ_AG[k].g, 1.6)}</i>`;
const NQ_N = [
  {id: 'n1', s: 'need', ag: 'reb', t: 'Rebalance to 50/25/15/10', d: 'Rebalancer drafted 4 orders, $8,311.83', w: 'Waiting 4h 20m', x: 'Over $5,000', tm: '04:10', wid: 'w1'},
  {id: 'n2', s: 'need', ag: 'risk', t: 'Raise BTC stop to $91,400', d: 'Risk Sentinel, stop $88k to $91.4k on 0.8420 BTC', w: 'Waiting 2h 32m', tm: '05:58', wid: 'w2'},
  {id: 'n3', s: 'need', ag: 'dca', t: 'Weekly SOL buy on hold', d: 'DCA Agent held $250, SOL is $186.40 vs your $180', w: 'Waiting 1h', tm: '07:30', wid: 'w3'},
  {id: 'a1', s: 'alert', ag: 'mkt', t: '18,400 ETH moved to exchanges', d: 'Market Watch, biggest inflow in 30 days', sev: 'High', tm: '08:18'},
  {id: 'a2', s: 'alert', ag: 'yld', t: 'Gas is down to 6 gwei', d: 'Yield Harvester, a cheap moment to claim rewards', sev: 'Low', tm: '07:55'},
  {id: 'a3', s: 'alert', ag: 'mkt', t: 'ETH down 4.1% in 24 hours', d: 'Market Watch, now $3,410 after a dip to $3,244', sev: 'Medium', tm: '06:00'},
  {id: 'a4', s: 'alert', ag: 'risk', t: 'USDC reserve close to your 10% floor', d: 'Risk Sentinel, 11.7% now', sev: 'Medium', tm: '04:12'},
  {id: 'a5', s: 'alert', ag: 'yld', t: 'SOL staking rate fell to 6.8%', d: 'Yield Harvester, still above your 6% floor', sev: 'Low', tm: 'Yesterday'}
];
const NQ_UPD = [
  {ag: 'dca', t: 'Bought 0.856 ETH at $3,244', d: 'DCA Agent, the ETH dip rule ran on its own', tm: '03:20'},
  {ag: 'yld', t: 'Restaked 1.84 SOL of rewards', d: 'Yield Harvester, gas was cheap', tm: '07:42'},
  {ag: 'reb', t: 'Weekly report is ready', d: 'Rebalancer, drift stayed under 6 pts all week', tm: 'Mon'}
];
const NQ_W = [
  {id: 'w1', n: 'n1', ag: 'reb', t: 'Rebalance to 50/25/15/10', d: 'Rebalancer · $8,311.83, fee ~$6.20', ch: '4h 20m', ln: 'ETH 19.7% → 25%', b: ['Review', 'Approve'], ok: 'Rebalance to 50/25/15/10 is sending 4 orders'},
  {id: 'w2', n: 'n2', ag: 'risk', t: 'Raise BTC stop to $91,400', d: 'Risk Sentinel · protects 0.8420 BTC', ch: '2h 32m', ln: 'Stop $88k → $91.4k', b: ['Decline', 'Approve'], ok: 'BTC stop moved to $91,400'},
  {id: 'w3', n: 'n3', ag: 'dca', t: 'Weekly SOL buy on hold', d: 'DCA Agent · $250 due today', ch: '1h', ln: 'SOL $186.40 vs $180', b: ['Skip week', 'Buy anyway'], ok: 'Bought 1.34 SOL at $186.40'}
];
const NQ_FEED = [
  ['08:18', 'mkt', 'flagged 18,400 ETH to exchanges', 'hi', 'High alert'], ['07:42', 'yld', 'restaked 1.84 SOL of rewards', 'dn', 'Done'],
  ['07:30', 'dca', 'held the SOL buy, price above $180', 'wt', 'Waiting'], ['06:58', 'risk', 'proposed a BTC stop at $91,400', 'wt', 'Waiting'],
  ['04:10', 'reb', 'drafted a rebalance for ETH', 'wt', 'Waiting'], ['03:20', 'dca', 'bought 0.856 ETH in your buy zone', 'dn', 'Done']
];
const NQ_LOG = [
  ['Today, Wednesday Nov 18', [
    ['08:18', 'mkt', 'Flagged 18,400 ETH moved to exchanges', 'Biggest inflow in 30 days, from 3 wallets', '', 'hi', 'High alert'],
    ['07:42', 'yld', 'Restaked 1.84 SOL of rewards', 'Daily restake rule, gas was cheap', '$343.00', 'dn', 'Done'],
    ['07:30', 'dca', 'Held the weekly SOL buy', 'SOL at $186.40 is above your $180 limit', '$250.00', 'wt', 'Waiting'],
    ['06:58', 'risk', 'Proposed raising the BTC stop to $91,400', 'BTC is 6% above it, locks in more gains', '', 'wt', 'Waiting'],
    ['04:10', 'reb', 'Drafted a rebalance to 50/25/15/10', 'ETH is 5.3 pts under target', '$8,311.83', 'wt', 'Waiting'],
    ['03:20', 'dca', 'Bought 0.856 ETH at $3,244', 'ETH dip buy rule, ran on its own', '$2,777.00', 'dn', 'Done']]],
  ['Tuesday, Nov 17', [
    ['21:40', 'you', 'Approved: stake 12 SOL for rewards', 'Decided in 4 minutes', '$2,236.80', 'ap', 'Approved'],
    ['18:05', 'you', 'Declined: rebalance BTC back to 50%', 'Reason: wait for the weekly close', '$2,950.00', 'de', 'Declined'],
    ['16:30', 'yld', 'Claimed 0.012 ETH of staking rewards', 'Daily claim, gas under 8 gwei', '$40.92', 'dn', 'Done'],
    ['12:10', 'dca', 'Bought 9.2 SOL at $185.90', 'Weekly SOL buy, inside your zone', '$1,710.00', 'dn', 'Done'],
    ['09:45', 'reb', 'Sold 0.012 BTC to rebalance', 'BTC drifted 2.1 pts over target', '$1,004.40', 'dn', 'Done'],
    ['08:20', 'yld', 'Restaked 1.8 SOL', 'Daily restake rule', '$338.30', 'dn', 'Done'],
    ['06:30', 'risk', 'Lowered the ETH stop to $3,050', 'Volatility rose overnight', '', 'dn', 'Done'],
    ['03:05', 'dca', 'Bought 0.42 ETH at $3,310', 'ETH dip buy rule, ran on its own', '$1,390.20', 'dn', 'Done']]]
];
const NQ_NAV = [['home', 'Home', 'grid'], ['approvals', 'Approvals', 'clip', 1], ['automations', 'Automations', 'bolt'], ['alerts', 'Alerts', 'bell', 1], ['agents', 'Agents', 'agent'], ['activity', 'Activity', 'list'], ['guardrails', 'Guardrails', 'shield'], ['accounts', 'Accounts', 'wallet']];
const nqP = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;${h !== undefined ? `height:${h}px` : ''}`;
const nqPill = (k, t) => `<em class="nqpl ${k}">${t}</em>`;

/* ---------- 首頁 ---------- */
function nqClock(){
  const cx = 92, cy = 92, P = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const deg = h => h / 12 * 360, now = deg(8.5);
  const [hx, hy] = P(86, now), [w1x, w1y] = P(86, 360);
  let ticks = ''; for (let i = 0; i < 48; i++){ const a = i * 7.5, [x1, y1] = P(i % 4 ? 80 : 78, a), [x2, y2] = P(83, a); ticks += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${i % 4 ? '#c9dff0' : '#8fbde3'}" stroke-width="${i % 4 ? 1 : 1.6}"/>`; }
  const ev = [[8.3, 70, '#2f8ff0'], [7.7, 70, '#58b42a'], [7.5, 54, '#12a36b'], [6.97, 54, '#e8590c'], [4.17, 38, '#6d4ee8'], [3.33, 70, '#12a36b'], [1.2, 54, '#6d4ee8'], [2.4, 38, '#e8590c'], [5.6, 70, '#2f8ff0'], [6.3, 38, '#58b42a']];
  const sch = [[9.4, 54], [10.5, 70], [11.6, 38]];
  return `<svg class="nqclk" viewBox="0 0 184 184" width="184" height="184">
<path d="M${cx} ${cy}L${hx.toFixed(1)} ${hy.toFixed(1)}A86 86 0 0 1 ${w1x.toFixed(1)} ${w1y.toFixed(1)}Z" fill="#eceef2"/>
<circle cx="${cx}" cy="${cy}" r="76" fill="none" stroke="#b5d8f3" stroke-width="3.2"/>${ticks}
<circle cx="${cx}" cy="${cy}" r="54" fill="none" stroke="#f3c08f" stroke-width="1.4" stroke-dasharray="2 3"/>
<circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="#d9dce2" stroke-width="1.2"/>
${ev.map((e, i) => { const [x, y] = P(e[1], deg(e[0])); return `<circle class="nqcev" style="--d:${i * 60}ms" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${e[2]}" stroke="#fff" stroke-width="1.4"/>`; }).join('')}
${sch.map(e => { const [x, y] = P(e[1], deg(e[0])); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#fff" stroke="#e6a23c" stroke-width="1.4"/>`; }).join('')}
<path class="nqhand" d="M${cx} ${cy}L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="#16181d" stroke-width="1.8" stroke-linecap="round"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="2.6" fill="#16181d"/>
<circle cx="${cx}" cy="${cy}" r="22" fill="#fff" stroke="#e9ebef"/>
<text x="${cx}" y="${cy + 1}" text-anchor="middle" font-size="11" font-weight="700" fill="#16181d">08:30</text><text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="7" fill="#8a8f98">Now</text>
<text x="${cx}" y="7" text-anchor="middle" font-size="6.5" fill="#9aa0a8">12:00</text><text x="${cx}" y="182" text-anchor="middle" font-size="6.5" fill="#9aa0a8">06:00</text>
</svg>`;
}
function nqHome(S){
  const card = (x, y, w, h, inner, c) => `<section class="nqcard nqin${c ? ' ' + c : ''}" style="${nqP(x, y, w, h)}">${inner}</section>`;
  const bars = [10, 16, 9, 22, 14, 26, 18, 30, 21].map((h, i) => `<i style="height:${h}px;--d:${i * 40}ms"${i === 7 ? ' class="y"' : ''}></i>`).join('');
  const w = NQ_W.filter(z => !S.done[z.id]);
  return `<div class="nqpage">
${card(88, 74, 284, 92, `<i class="nqsi pu">${nqI('bolt', 2)}</i><span class="nqsl">Agent actions today</span><b class="nqbig" data-cnt="14">14</b><small class="nqss">9 auto, 5 for you</small><div class="nqspk">${bars}</div>`)}
${card(384, 74, 284, 92, `<i class="nqsi or">${nqI('clip', 2)}</i><span class="nqsl">Waiting for you</span><b class="nqbig">${w.length}</b><small class="nqss">${w.length ? 'Oldest waiting ' + w[0].ch : 'Nothing waiting'}</small><div class="nqwb">${NQ_W.map((z, i) => `<i class="${S.done[z.id] ? 'off' : ''}"><b style="width:${[78, 56, 34][i]}%;--d:${i * 80}ms" class="c${i}"></b></i>`).join('')}</div>`)}
${card(680, 74, 284, 92, `<i class="nqsi rd">${nqI('warn', 2)}</i><span class="nqsl">Live alerts</span><b class="nqbig">5</b><small class="nqss">1 high priority</small><div class="nqsev"><i class="h"></i><i class="m"></i><i class="l"></i><small>1 high · 2 med · 2 low</small></div>`)}
${card(976, 74, 288, 92, `<i class="nqsi gr">${nqI('wallet', 2)}</i><span class="nqsl">Agent spend today</span><b class="nqbig" data-cnt="3120" data-fmt="$">$3,120</b><small class="nqss">of $10,000 a day</small><div class="nqspd"><i><b></b><em></em></i><small><u class="nqug"></u>DCA $2,777 <u class="nquy"></u>Yield $343</small></div>`)}
${card(88, 178, 640, 240, `<b class="nqct">Agents today</b><small class="nqcs">Your morning on one clock. Each ring is one agent.</small><em class="nqtag" style="right:14px;top:14px">Today</em>
<div style="position:absolute;left:18px;top:50px">${nqClock()}</div>
<div class="nqleg"><span><i class="k"></i>Ran on its own</span><span><i class="o"></i>Waiting for you</span><span><i class="r"></i>Alert</span><span><i class="s"></i>Scheduled</span></div>
${NQ_FEED.map((f, i) => `<div class="nqfd nqin" style="top:${78 + i * 26}px"><time>${f[0]}</time>${nqAg(f[1], 16)}<p><b>${NQ_AG[f[1]].n}</b> ${f[2]}</p>${nqPill(f[3], f[4])}</div>`).join('')}`)}
${card(740, 178, 524, 240, `<b class="nqct">Waiting for you</b><small class="nqcs" style="left:auto;right:14px;top:16px">${w.length} open</small>
${NQ_W.map((z, i) => `<div class="nqwt${S.done[z.id] ? ' gone' : ''}" data-w="${z.id}" style="top:${44 + i * 64}px">${nqAg(z.ag, 26)}<b>${z.t}</b><small>${z.d}</small><em class="nqch">${nqI('clock', 2)}${z.ch}</em><span class="nqln">${z.ln}</span>
<button class="nqb2" data-a="wsec" data-w="${z.id}">${z.b[0]}</button><button class="nqb1" data-a="wok" data-w="${z.id}">${i < 2 ? nqI('ok', 2.4) : ''}${z.b[1]}</button></div>`).join('')}
<p class="nqempty${w.length ? '' : ' on'}">${nqI('ok', 2.2)}You're all caught up</p>`)}
${card(88, 430, 300, 218, `<b class="nqct">Drift from target</b><small class="nqcs">How far each coin sits from its target share</small><em class="nqtag" style="right:14px;top:14px">Now</em>
<div class="nqdsc"><span>-10</span><span>-5</span><b>Target</b><span>+5</span><span>+10</span></div><i class="nqdbd"></i>
${[['btc', 'BTC', '51.8% → 50%', 59, '+1.8 pts', ''], ['eth', 'ETH', '19.7% → 25%', 24, '-5.3 pts', 'neg'], ['sol', 'SOL', '16.6% → 15%', 58, '+1.6 pts', '']].map((r, i) => `<div class="nqdr" style="top:${92 + i * 40}px"><i class="nqcoin ${r[0]}">${r[1][0]}</i><b>${r[1]}</b><small>${r[2]}</small><span class="nqdtr"><i style="left:${r[3]}%"></i></span><em class="${r[5]}">${r[4]}</em></div>`).join('')}`)}
${card(400, 430, 328, 218, `<b class="nqct">Next to fire</b><small class="nqcs">Rules closest to triggering. Fuller bar means closer</small><em class="nqtag" style="right:14px;top:14px">Live</em>
${[['dca', 'SOL buy zone, $180', '3.4% below', 82], ['dca', 'ETH buy zone, $3,250', '4.7% below', 70], ['risk', 'BTC stop $91,400, proposed', '6.0% below', 55], ['yld', 'Claim when gas < 5 gwei', '9.5% below', 34]].map((r, i) => `<div class="nqnf" style="top:${60 + i * 38}px">${nqAg(r[0], 18)}<b>${r[1]}</b><small>${r[2]}</small><i class="nqtk"><b style="width:${r[3]}%;--d:${i * 70}ms"></b></i></div>`).join('')}`)}
${card(740, 430, 524, 218, `<b class="nqct">Automation impact</b><small class="nqcs">What your agents added, after costs</small><em class="nqtag" style="right:14px;top:14px">30 days</em>
<b class="nqimp" data-cnt="1851.9" data-fmt="$2">+$1,851.90</b><small class="nqimps">net in 30 days, after $141.30 in costs</small>
${[['Dip buys', '+$1,045.20', 100, ''], ['Stops that saved you', '+$537.60', 51, ''], ['Restakes and claims', '+$410.40', 39, ''], ['Fees and gas', '−$141.30', 14, 'neg']].map((r, i) => `<div class="nqib" style="top:${108 + i * 25}px"><span>${r[0]}</span><i><b class="${r[3]}" style="width:${r[2]}%;--d:${i * 70}ms"></b></i><em class="${r[3]}">${r[1]}</em></div>`).join('')}`)}
</div>`;
}
/* ---------- 活動紀錄頁 ---------- */
function nqActivity(S){
  const tabs = [['all', 'All', 142], ['trades', 'Trades', 38], ['drafts', 'Drafts', 24], ['alerts', 'Alerts', 41], ['you', 'Your actions', 19]];
  const keep = r => S.atab === 'all' || (S.atab === 'trades' && /^\$/.test(r[4]) && r[1] !== 'you') || (S.atab === 'drafts' && r[5] === 'wt') || (S.atab === 'alerts' && r[5] === 'hi') || (S.atab === 'you' && r[1] === 'you');
  let n = 0;
  const groups = NQ_LOG.map(([day, rows]) => { const rs = rows.filter(keep); n += rs.length; return rs.length ? `<div class="nqday">${day}</div>${rs.map(r => `<button class="nqrow${S.sel === r[0] + r[2] ? ' sel' : ''}" data-a="row" data-k="${r[0] + r[2]}"><time>${r[0]}</time><span class="nqwho">${nqAg(r[1], 20)}${NQ_AG[r[1]].n}</span><span class="nqwh"><b>${r[2]}</b><small>${r[3]}</small></span><span class="nqamt">${r[4]}</span>${nqPill(r[5], r[6])}<i class="nqrc">${nqI('chevR', 2)}</i></button>`).join('')}` : ''; }).join('');
  return `<div class="nqpage">
<div class="nqtabs2 nqin" style="left:88px;top:74px">${tabs.map(t => `<button data-a="atab" data-t="${t[0]}" class="${S.atab === t[0] ? 'on' : ''}">${t[1]}<em>${t[2]}</em></button>`).join('')}</div>
<div class="nqlsr nqin">${nqI('search')}<span>Search the log</span></div>
<button class="nqfb nqin" style="left:1010px" data-a="noop">${nqI('filt', 2)}All agents</button><button class="nqfb nqin" style="left:1100px" data-a="noop">${nqI('cal')}Last 7 days</button><button class="nqfb nqin" style="left:1190px;width:74px" data-a="export">${nqI('exp')}Export</button>
<section class="nqcard nqtbl nqin" style="${nqP(88, 116, 1176, 532)}">
<div class="nqth"><span style="left:18px">Time</span><span style="left:80px">Who</span><span style="left:250px">What happened</span><span style="right:190px">Amount</span><span style="right:56px">Result</span></div>
<div class="nqtb">${groups}<p class="nqcnt">${n} entries</p></div></section></div>`;
}
const NQ_GEN = {
  approvals: ['Approvals', 'Everything your agents want you to decide', [['3', 'Waiting'], ['4m', 'Median decision'], ['92%', 'Approved this month']]],
  automations: ['Automations', '12 rules across 5 agents', [['12', 'Rules on'], ['2', 'Paused'], ['1', 'Close to firing']]],
  alerts: ['Alerts', 'Signals your agents watch for you', [['5', 'Live alerts'], ['1', 'High priority'], ['41', 'This week']]],
  agents: ['Agents', 'Five agents, one job each', [['5', 'Agents'], ['14', 'Actions today'], ['0', 'Errors']]],
  guardrails: ['Guardrails', 'Limits no agent can cross', [['$10k', 'Daily cap'], ['$5k', 'Needs you above'], ['10%', 'USDC floor']]],
  accounts: ['Accounts', 'Connected exchanges and wallets', [['3', 'Exchanges'], ['2', 'Wallets'], ['$184k', 'Total balance']]]
};
function nqGeneric(S){
  const g = NQ_GEN[S.page];
  return `<div class="nqpage">${g[2].map((s, i) => `<section class="nqcard nqin" style="${nqP(88 + i * 396, 74, 384, 110)}"><i class="nqsi ${['pu', 'or', 'gr'][i]}">${nqI(['bolt', 'clip', 'shield'][i], 2)}</i><span class="nqsl">${s[1]}</span><b class="nqbig" style="top:50px">${s[0]}</b></section>`).join('')}
<section class="nqcard nqin" style="${nqP(88, 196, 1176, 452)}"><b class="nqct">Recent</b>${NQ_LOG[0][1].map((r, i) => `<div class="nqfd" style="top:${54 + i * 42}px;left:18px;right:18px"><time>${r[0]}</time>${nqAg(r[1], 18)}<p><b>${NQ_AG[r[1]].n}</b> ${r[2].charAt(0).toLowerCase() + r[2].slice(1)}</p>${nqPill(r[5], r[6])}</div>`).join('')}</section></div>`;
}
/* ---------- 通知面板 ---------- */
function nqItem(n, S, i){
  const un = !S.read[n.id];
  const chips = n.s === 'need' ? `<span class="nqchips"><em class="nqsv md">${n.w}</em>${n.x ? `<b>${n.x}</b>` : ''}</span>` : `<span class="nqchips"><em class="nqsv ${n.sev === 'High' ? 'hi' : n.sev === 'Medium' ? 'md' : 'lo'}">${n.sev}</em></span>`;
  return `<button class="nqit${un ? ' un' : ''}" data-a="item" data-id="${n.id}" style="--d:${i * 38}ms">${nqAg(n.ag, 30)}<b>${n.t}</b><small>${n.d}</small>${chips}<time>${n.tm}</time><i class="nqdot"></i></button>`;
}
function nqPanelList(S){
  const need = NQ_N.filter(n => n.s === 'need' && !S.done[n.wid]), al = NQ_N.filter(n => n.s === 'alert');
  let i = 0, h = '';
  const sec = (t, r, items) => `<div class="nqsec"><div class="nqsh"><b>${t}</b><small>${r}</small></div><div class="nqgrp">${items}</div></div>`;
  if ((S.tab === 'all' || S.tab === 'need')) h += need.length ? sec('Needs you', `${need.length} waiting`, need.map(n => nqItem(n, S, i++)).join('')) : (S.tab === 'need' ? `<p class="nqnone">${nqI('ok', 2.2)}Nothing needs you right now</p>` : '');
  if (S.tab === 'all' || S.tab === 'alert'){ const u = al.filter(n => !S.read[n.id]).length; h += sec('Alerts', u ? `${u} new` : '5 today', al.map(n => nqItem(n, S, i++)).join('')); }
  if (S.tab === 'upd') h += sec('Updates', 'This week', NQ_UPD.map(n => `<div class="nqit rd" style="--d:${(i++) * 38}ms">${nqAg(n.ag, 30)}<b>${n.t}</b><small>${n.d}</small><time>${n.tm}</time></div>`).join(''));
  return h;
}

/* ---------- 外框 ---------- */
function nqHTML(name){
  return `<div class="nqx" role="img" aria-label="${name}">
<div class="nqst"><div class="nqpg">
  <aside class="nqside"><i class="nqlogo">${nqI('logo')}</i>
    ${NQ_NAV.map((n, i) => `<button class="nqnv" data-a="nav" data-p="${n[0]}" style="top:${62 + i * 46}px"><i>${nqI(n[2])}</i><span>${n[1]}</span>${n[3] ? '<em></em>' : ''}</button>`).join('')}
    <div class="nqavs">${['reb', 'risk', 'dca', 'yld', 'mkt'].map(k => nqAg(k, 20)).join('')}<small>5 live</small></div>
    <button class="nqnv nqcol" data-a="noop" style="top:612px"><i>${nqI('grid')}</i></button>
  </aside>
  <header class="nqtop"><div class="nqttl"></div>
    <div class="nqsrch">${nqI('search')}<span>Search rules, alerts, assets</span><kbd>/</kbd></div>
    <button class="nqbell" data-a="bell">${nqI('bell')}<em></em></button>
    <button class="nqask" data-a="ask">${nqI('spark')}Ask Kite</button>
    <button class="nqnew" data-a="newauto">${nqI('plus', 2.2)}New automation</button>
  </header>
  <main class="nqmain"></main>
  <i class="nqdim" data-a="close"></i>
  <div class="nqpn">
    <div class="nqph"><b>Notifications</b><span class="nqnb"><em class="n"></em><em class="r">All read</em></span><button class="nqmr" data-a="readall">Mark all read</button><button class="nqgear" data-a="gear">${nqI('gear')}</button></div>
    <div class="nqseg"><i class="nqind"></i><button data-a="tab" data-t="all">All<em class="c"></em></button><button data-a="tab" data-t="need">Needs you<em>3</em></button><button data-a="tab" data-t="alert">Alerts<em>5</em></button><button data-a="tab" data-t="upd">Updates</button></div>
    <div class="nqpb"></div>
    <div class="nqpf"><span>Snoozed: SOL price alerts</span><button data-a="openact">Open Activity${nqI('chevR', 2.2)}</button></div>
  </div>
  <div class="nqts"></div>
  <div class="nqcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
</div></div>
<div class="nqbar"><b>代理人通知中心</b><button type="button" data-nq="zoom">放大</button><button type="button" data-nq="auto" class="on">自動示範</button></div>
<p class="nqhint">鈴鐺開關通知面板｜分頁篩選、點一則標已讀、Mark all read｜Open Activity 進紀錄頁｜首頁 Approve／Decline 會發吐司並同步面板｜吐司：Retry now、Details、Download、Undo、×，懸停暫停自動消失</p></div>`;
}

let nqIO_ = null;
function nqFmt(v, f){ if (f === '$') return '$' + Math.round(v).toLocaleString('en-US'); if (f === '$2') return '+$' + v.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}); return String(Math.round(v)); }
function initNqs(){
  if (!nqIO_ && 'IntersectionObserver' in window) nqIO_ = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.nqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.nqst'), pg = q('.nqpg'), main = q('.nqmain'), cur = q('.nqcur'), pn = q('.nqpn'), pb = q('.nqpb'), ts = q('.nqts');
    const fresh = () => ({page: 'home', open: false, tab: 'all', read: {}, done: {}, atab: 'all', sel: '03:20Bought 0.856 ETH at $3,244'});
    let S = Object.assign(fresh(), {auto: true, tok: 0, zoom: 0, scale: 1});
    function fit(){
      const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / NQ.W) : w / NQ.W; S.scale = s;
      pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (NQ.H * s).toFixed(1) + 'px';
      st.classList.toggle('zoomed', !!S.zoom && s > w / NQ.W + .001);
    }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (nqIO_) nqIO_.observe(x);

    /* ---- 頁面 ---- */
    function countUp(root, d0){
      root.querySelectorAll('[data-cnt]').forEach(el => {
        const v = +el.dataset.cnt, f = el.dataset.fmt, t0 = performance.now() + (d0 || 0), D = 900;
        el.textContent = nqFmt(0, f);
        (function g(now){ const u = nqCl((now - t0) / D), e = 1 - Math.pow(1 - u, 3); el.textContent = nqFmt(v * e, f); if (u < 1 && el.isConnected) requestAnimationFrame(g); })(performance.now());
      });
    }
    function title(){
      const t = q('.nqttl');
      t.innerHTML = S.page === 'home' ? `<h1>Good morning, Noor</h1><p>Wednesday, Nov 18 · your agents took 14 actions since midnight</p>` : S.page === 'activity' ? `<h1>Activity</h1><p>Every action your agents and you took, with the reason. Nothing is ever deleted</p>` : `<h1>${NQ_GEN[S.page][0]}</h1><p>${NQ_GEN[S.page][1]}</p>`;
      t.classList.remove('sw'); void t.offsetWidth; t.classList.add('sw');
    }
    function pageHTML(){ return S.page === 'home' ? nqHome(S) : S.page === 'activity' ? nqActivity(S) : nqGeneric(S); }
    function render(mode){
      const html = pageHTML();
      if (mode === 'enter'){
        const old = main.firstElementChild; if (old) old.classList.add('out');
        clearTimeout(S.rT); S.rT = setTimeout(() => { main.innerHTML = html; const p = main.firstElementChild; p.classList.add('pre');
          p.querySelectorAll('.nqin').forEach((el, i) => el.style.setProperty('--d', (i * 40) + 'ms'));
          void p.offsetWidth; p.classList.remove('pre'); countUp(p, 120); }, old ? 160 : 0);
        title();
      } else {
        const tb = main.querySelector('.nqtb'), top = tb ? tb.scrollTop : 0;
        main.innerHTML = html; const tb2 = main.querySelector('.nqtb'); if (tb2) tb2.scrollTop = top;
      }
      qa('.nqnv[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === S.page));
    }
    function go(p){ if (S.page === p) return; S.page = p; render('enter'); }

    /* ---- 通知面板 ---- */
    function unread(){ return NQ_N.filter(n => !S.read[n.id] && !(n.wid && S.done[n.wid])).length; }
    function badges(){
      const u = unread(), nb = q('.nqnb');
      nb.querySelector('.n').textContent = u + ' new'; nb.classList.toggle('rd', !u);
      const be = q('.nqbell em'); be.textContent = u; q('.nqbell').classList.toggle('has', !!u);
      q('.nqseg .c').textContent = NQ_N.filter(n => !(n.wid && S.done[n.wid])).length;
      q('.nqseg [data-t="need"] em').textContent = NQ_W.filter(z => !S.done[z.id]).length;
      qa('.nqnv em').forEach((e, i) => e.classList.toggle('off', i === 0 ? !NQ_W.some(z => !S.done[z.id]) : !NQ_N.some(n => n.s === 'alert' && !S.read[n.id])));
    }
    function seg(){
      const bs = qa('.nqseg button'), on = bs.find(b => b.dataset.t === S.tab), ind = q('.nqind');
      bs.forEach(b => b.classList.toggle('on', b === on));
      ind.style.transform = `translateX(${on.offsetLeft - 4}px)`; ind.style.width = on.offsetWidth + 'px';
    }
    function list(anim){
      pb.innerHTML = nqPanelList(S); if (anim){ pb.classList.remove('pre'); pb.classList.add('pre'); void pb.offsetWidth; pb.classList.remove('pre'); }
      badges();
    }
    function openPanel(v){
      if (v === S.open) return; S.open = v;
      x.classList.toggle('pop', v); q('.nqbell').classList.toggle('on', v); if (!v){ clearTimeout(S.pT); pn.classList.remove('ready'); }
      if (v){ pb.scrollTop = 0; pn.classList.remove('ready'); list(false); seg(); pb.classList.add('pre'); clearTimeout(S.pT); S.pT = setTimeout(() => { pn.classList.add('ready'); pb.classList.remove('pre'); }, 170); }
    }
    function readAll(){
      const its = qa('.nqit.un'); its.forEach((el, i) => { el.style.setProperty('--rd', (i * 45) + 'ms'); el.classList.remove('un'); });
      NQ_N.forEach(n => { S.read[n.id] = 1; }); setTimeout(badges, 60);
      setTimeout(() => { if (S.open) { const t = pb.scrollTop; pb.innerHTML = nqPanelList(S); pb.scrollTop = t; } }, its.length * 45 + 400);
    }

    /* ---- 吐司堆疊 ---- */
    const TS = [];
    let tid = 0;
    const EX = NQ.EX;
    const TK = {
      fail: t => ({ic: 'rd', icon: nqI('warn', 2.2), h: `${EX} did not answer`, p: `Retrying in ${t.n} seconds. Nothing was sent, your agents are waiting safely.` + (t.det ? `<span class="nqdet">Last reply 08:29:41 · ${t.tries} retries left · orders are paused, not cancelled</span>` : ''), a: [['retry', 'Retry now'], ['det', t.det ? 'Hide details' : 'Details']]}),
      retry: t => ({ic: 'sp', icon: '<i class="nqspin"></i>', h: `Reconnecting to ${EX}`, p: 'Checking the connection, this takes a second.', a: [['', 'Retry now'], ['', 'Details']], dim: 1}),
      back: () => ({ic: 'gr', icon: nqI('ok', 2.6), h: `${EX} is back`, p: 'Reconnected at 08:31. Nothing was missed, your agents carry on.', a: [], glow: 1}),
      log: t => ({ic: 'bl', icon: nqI('down', 2.4), h: 'Activity log is ready', p: t.dl ? 'activity-nov-11-18.csv is in your downloads.' : '142 events from the last 7 days, CSV, 38 KB', a: t.dl ? [['', nqI('ok', 2.6) + 'Downloaded']] : [['dl', 'Download']]}),
      rule: () => ({ic: 'gr', icon: nqI('ok', 2.6), h: 'Rule turned on', p: 'Buy the ETH dip now runs as DCA Agent, up to 2 buys a week', a: [['undo', 'Undo'], ['openrule', 'Open rule']]}),
      ruleoff: () => ({ic: 'gy', icon: nqI('pause', 2.6), h: 'Rule turned off', p: 'Buy the ETH dip is paused again. Nothing will run.', a: []}),
      ok: t => ({ic: 'gr', icon: nqI('ok', 2.6), h: t.h, p: t.p, a: [['undo', 'Undo']]}),
      undone: t => ({ic: 'gy', icon: nqI('arr', 2.4), h: 'Undone', p: t.p, a: []}),
      info: t => ({ic: 'gy', icon: nqI('ok', 2.6), h: t.h, p: t.p, a: []})
    };
    function tHTML(t){ const c = TK[t.k](t); return `<div class="nqtin"><i class="nqtic ${c.ic}">${c.icon}</i><b>${c.h}</b><p>${c.p}</p>${c.a.length ? `<div class="nqta${c.dim ? ' dim' : ''}">${c.a.map(a => `<button data-a="t-${a[0] || 'none'}" data-id="${t.id}">${a[1]}</button>`).join('')}</div>` : ''}</div><button class="nqtx" data-a="t-x" data-id="${t.id}">${nqI('x', 2)}</button>`; }
    function tLayout(){
      let y = 0;
      for (let i = TS.length - 1; i >= 0; i--){ const t = TS[i]; if (t.out) continue; const h = t.el.firstElementChild.offsetHeight; t.el.style.height = h + 'px'; t.el.style.transform = `translateY(${-y}px)`; y += h + 10; }
    }
    function tAdd(o){
      const t = Object.assign({id: ++tid}, o); const el = document.createElement('div'); el.className = 'nqt pre'; t.el = el;
      el.innerHTML = tHTML(t); ts.appendChild(el); TS.push(t); tLayout(); void el.offsetWidth; el.classList.remove('pre');
      if (t.life) tLife(t, t.life);
      return t;
    }
    function tSet(t, k, extra){
      Object.assign(t, extra || {}); t.k = k; const c = TK[k](t);
      t.el.innerHTML = tHTML(t); t.el.classList.toggle('glow', !!c.glow); const inn = t.el.firstElementChild; inn.classList.add('sw'); tLayout();
    }
    function tLife(t, ms){ clearTimeout(t.lt); t.left = ms; t.t0 = performance.now(); t.lt = setTimeout(() => tKill(t), ms); }
    function tPause(v){ TS.forEach(t => { if (!t.lt && !t.left) return; if (v){ if (t.lt){ clearTimeout(t.lt); t.lt = 0; t.left = Math.max(800, t.left - (performance.now() - t.t0)); } } else if (!t.lt && t.left && !t.out) tLife(t, t.left); }); }
    function tKill(t){ if (!t || t.out) return; t.out = 1; clearTimeout(t.lt); clearInterval(t.iv); clearTimeout(t.rt); t.el.classList.add('out'); tLayout(); setTimeout(() => { t.el.remove(); const i = TS.indexOf(t); if (i >= 0) TS.splice(i, 1); }, 420); }
    function tClear(){ TS.slice().forEach(t => { clearTimeout(t.lt); clearInterval(t.iv); clearTimeout(t.rt); t.el.remove(); }); TS.length = 0; }
    const tFind = id => TS.find(t => t.id === +id);
    function failToast(){
      const t = tAdd({k: 'fail', n: 30, tries: 3});
      t.iv = setInterval(() => { if (t.k !== 'fail') return; t.n--; if (t.n <= 0) return retry(t); const p = t.el.querySelector('p'); if (p && p.firstChild) p.firstChild.nodeValue = `Retrying in ${t.n} seconds. Nothing was sent, your agents are waiting safely.`; }, 1000);
      return t;
    }
    function retry(t){ if (t.k !== 'fail') return; clearInterval(t.iv); tSet(t, 'retry'); t.rt = setTimeout(() => { tSet(t, 'back'); tLife(t, 6500); }, 1300); }
    ts.addEventListener('pointerenter', e => { if (e.isTrusted) tPause(true); });
    ts.addEventListener('pointerleave', e => { if (e.isTrusted) tPause(false); });

    /* ---- 互動 ---- */
    function handle(el){
      const a = el.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'bell') openPanel(!S.open);
      else if (k === 'close') openPanel(false);
      else if (k === 'tab'){ if (S.tab !== a.dataset.t){ S.tab = a.dataset.t; seg(); pb.scrollTop = 0; list(true); } }
      else if (k === 'item'){ const id = a.dataset.id; if (!S.read[id]){ S.read[id] = 1; a.classList.remove('un'); badges(); } a.classList.remove('tap'); void a.offsetWidth; a.classList.add('tap'); }
      else if (k === 'readall') readAll();
      else if (k === 'openact'){ openPanel(false); S.atab = 'all'; go('activity'); }
      else if (k === 'nav'){ openPanel(false); const p = a.dataset.p; if (p === 'alerts' || p === 'approvals'){ S.tab = p === 'alerts' ? 'alert' : 'need'; openPanel(true); } else go(p); }
      else if (k === 'atab'){ S.atab = a.dataset.t; render('soft'); const tb = main.querySelector('.nqtb'); if (tb) tb.scrollTop = 0; }
      else if (k === 'row'){ S.sel = a.dataset.k; qa('.nqrow').forEach(r => r.classList.toggle('sel', r === a)); }
      else if (k === 'export') tAdd({k: 'log', life: 9000});
      else if (k === 'newauto') tAdd({k: 'rule', life: 7000});
      else if (k === 'ask') tAdd({k: 'info', h: 'Ask Kite', p: 'Try “why is the SOL buy on hold?”', life: 3500});
      else if (k === 'gear') tAdd({k: 'info', h: 'Notification settings', p: 'Alerts below Medium are bundled into a daily digest.', life: 3500});
      else if (k === 'wok' || k === 'wsec'){
        const z = NQ_W.find(v => v.id === a.dataset.w); if (S.done[z.id]) return;
        const row = a.closest('.nqwt'); row.classList.add('gone'); S.done[z.id] = k === 'wok' ? 'ok' : 'no'; badges();
        if (S.open) list(false);
        setTimeout(() => { if (S.page === 'home') render('soft'); }, 380);
        const sec = z.b[0] === 'Review' ? ['Sent back for review', 'Rebalancer will redraft with your notes.'] : z.b[0] === 'Decline' ? ['Declined', 'The BTC stop stays at $88,000.'] : ['Skipped this week', 'Next SOL buy is Wednesday, Nov 25.'];
        tAdd(k === 'wok' ? {k: 'ok', h: 'Approved', p: z.ok, w: z.id, life: 6000} : {k: 'ok', h: sec[0], p: sec[1], w: z.id, life: 6000});
      }
      else if (k.startsWith('t-')){
        const t = tFind(a.dataset.id); if (!t) return; const c = k.slice(2);
        if (c === 'x') tKill(t);
        else if (c === 'retry') retry(t);
        else if (c === 'det'){ t.det = !t.det; tSet(t, 'fail'); }
        else if (c === 'dl'){ tSet(t, 'log', {dl: 1}); tLife(t, 3800); }
        else if (c === 'undo'){
          if (t.k === 'rule'){ tSet(t, 'ruleoff'); tLife(t, 3200); }
          else if (t.w){ delete S.done[t.w]; badges(); if (S.page === 'home') render('soft'); if (S.open) list(false); tSet(t, 'undone', {p: 'It is back in Waiting for you.'}); tLife(t, 2600); }
        }
        else if (c === 'openrule'){ tKill(t); openPanel(false); go('automations'); }
      }
    }
    pg.addEventListener('click', e => { if (thumb) return; if (e.isTrusted) touch(); handle(e.target); });
    st.addEventListener('pointerdown', e => { if (e.isTrusted) touch(); }, {passive: true});
    pb.addEventListener('wheel', e => { if (e.isTrusted) touch(); }, {passive: true});
    q('[data-nq="auto"]').addEventListener('click', e => { if (S.auto) stop(); else { e.currentTarget.classList.add('on'); S.auto = true; run(); } });
    q('[data-nq="zoom"]').addEventListener('click', e => { S.zoom = !S.zoom; e.currentTarget.classList.toggle('on', S.zoom); e.currentTarget.textContent = S.zoom ? '縮回' : '放大'; fit(); });
    function touch(){ if (S.auto) stop(); clearTimeout(S.idle); S.idle = setTimeout(() => { if (!S.auto && x.isConnected){ q('[data-nq="auto"]').classList.add('on'); S.auto = true; run(); } }, 16000); }
    function stop(){ S.auto = false; S.tok++; cur.classList.remove('on'); hov(null); q('[data-nq="auto"]').classList.remove('on'); }

    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise((res, rej) => { const t0 = performance.now(); (function w(){ if (tk !== undefined && tk !== S.tok) return rej(0); if (performance.now() - t0 >= ms && x._vis !== false) return res(); setTimeout(w, x._vis === false ? 300 : Math.min(50, ms)); })(); });
    const CP = {x: 700, y: 360};
    function rel(el, fx, fy){ const r = el.getBoundingClientRect(), R = pg.getBoundingClientRect(), s = S.scale || 1; return {x: (r.left + r.width * (fx === undefined ? .45 : fx) - R.left) / s, y: (r.top + r.height * (fy === undefined ? .55 : fy) - R.top) / s}; }
    let hv = null; function hov(el){ if (hv) hv.classList.remove('hv'); hv = el; if (el) el.classList.add('hv'); }
    async function moveTo(sel, tk, dur = 650, fx, fy){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el) return null;
      const p = rel(el, fx, fy), fr = {...CP}, t0 = performance.now(); cur.classList.add('on');
      await new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = nqCl((now - t0) / dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; CP.x = fr.x + (p.x - fr.x) * e; CP.y = fr.y + (p.y - fr.y) * e - Math.sin(u * Math.PI) * 14; cur.style.transform = `translate(${CP.x.toFixed(1)}px,${CP.y.toFixed(1)}px)`; if (u < 1) requestAnimationFrame(f); else res(); })(t0); });
      hov(el.closest('.nqit,.nqwt,.nqrow,.nqt') || null);
      return el;
    }
    async function click(sel, tk, dur, fx, fy){ const el = await moveTo(sel, tk, dur, fx, fy); if (!el) return; await sleep(110, tk); cur.classList.add('dn'); const r = document.createElement('i'); r.className = 'nqrip'; r.style.left = CP.x + 'px'; r.style.top = CP.y + 'px'; pg.appendChild(r); setTimeout(() => r.remove(), 650); handle(el); await sleep(130, tk); cur.classList.remove('dn'); }
    function scrollEl(el, to, dur, tk){ const fr = el.scrollTop, t0 = performance.now(); return new Promise((res, rej) => { (function f(now){ if (tk !== S.tok) return rej(0); const u = nqCl((now - t0) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; el.scrollTop = fr + (to - fr) * e; if (u < 1) requestAnimationFrame(f); else res(); })(t0); }); }
    async function run(){
      const tk = ++S.tok;
      try {
        const keep = {auto: S.auto, zoom: S.zoom, scale: S.scale, tok: tk}; S = Object.assign(fresh(), keep);
        tClear(); hov(null); render('enter'); S.open = false; openPanel(true); cur.classList.remove('on');
        await sleep(2600, tk);
        await click('.nqdim', tk, 700, .3, .3); await sleep(900, tk);
        await click('.nqbell', tk, 900); await sleep(1100, tk);
        await moveTo('.nqit[data-id="n1"]', tk, 600, .3); await sleep(700, tk);
        await moveTo('.nqit[data-id="n2"]', tk, 380, .3); await sleep(500, tk);
        await moveTo('.nqit[data-id="n3"]', tk, 380, .3); await sleep(500, tk);
        hov(null); await scrollEl(pb, 230, 900, tk); await sleep(500, tk);
        await moveTo('.nqit[data-id="a1"]', tk, 500, .4); await sleep(500, tk);
        await moveTo('.nqit[data-id="a3"]', tk, 450, .4); await sleep(500, tk);
        hov(null); await scrollEl(pb, 0, 800, tk); await sleep(300, tk);
        await click('.nqmr', tk, 800); await sleep(1500, tk);
        await click('.nqseg [data-t="alert"]', tk, 650); await sleep(1300, tk);
        await click('.nqseg [data-t="need"]', tk, 450); await sleep(1100, tk);
        await click('.nqseg [data-t="all"]', tk, 500); await sleep(700, tk);
        await scrollEl(pb, pb.scrollHeight, 1100, tk); await sleep(500, tk);
        await click('.nqpf button', tk, 750); await sleep(1500, tk);
        const tb = q('.nqtb'); if (tb){ await scrollEl(tb, 150, 1000, tk); await sleep(300, tk); await click('.nqrow.sel', tk, 600, .5); await sleep(400, tk); await scrollEl(tb, 280, 900, tk); }
        cur.classList.remove('on'); hov(null);
        const f = failToast(); await sleep(700, tk);
        tAdd({k: 'log'}); await sleep(700, tk);
        tAdd({k: 'rule', life: 6200}); await sleep(2600, tk);
        await moveTo(f.el.querySelector('[data-a="t-retry"]'), tk, 800); await sleep(300, tk);
        await click(f.el.querySelector('[data-a="t-retry"]'), tk, 150); await sleep(3400, tk);
        const lg = TS.find(t => t.k === 'log'); if (lg){ await click(lg.el.querySelector('[data-a="t-dl"]'), tk, 700); await sleep(2600, tk); }
        cur.classList.remove('on'); await sleep(2400, tk);
        TS.slice().forEach((t, i) => setTimeout(() => tKill(t), i * 120)); await sleep(700, tk);
        await click('.nqnv[data-p="home"]', tk, 900); await sleep(1500, tk);
        await click('.nqwt[data-w="w1"] .nqb1', tk, 900); await sleep(2400, tk);
        await click('.nqbell', tk, 800); await sleep(2200, tk);
        cur.classList.remove('on'); await sleep(800, tk);
        if (S.auto) run();
      } catch (e){ if (e !== 0) throw e; }
    }
    run();
  });
}
