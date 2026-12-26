/* DB-20 Wayline 專案管理（原作 renderloop.ui〈Fairlead — Project management template V6〉） */
const KQ = {W: 1240, H: 900, TODAY: 9, DAYS: 42};
const KQ_I = {
  tl: '<path d="M5 6h9M9 12h10M5 18h7"/>', folder: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>', tasks: '<path d="M4 5h3v3H4zM4 11h3v3H4zM4 17h3v3H4zM11 6.5h9M11 12.5h9M11 18.5h9"/>',
  team: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.6-5.5 6-5.5s6 2 6 5.5M16 5.2a3 3 0 010 5.6M18 14.8c2 .7 3.2 2.4 3.2 5.2"/>', act: '<path d="M3 13h4l2.5-8 4 15 2.5-7H21"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5h4"/>', sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', play: '<path d="M7 5l12 7-12 7z"/>', back: '<path d="M4 9h10a5 5 0 010 10h-3M4 9l4-4M4 9l4 4"/>', warn: '<path d="M12 4l9 16H3zM12 10v4.5M12 17.4v.2"/>',
  chk: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', cd: '<path d="M6 9l6 6 6-6"/>', l: '<path d="M14 6l-6 6 6 6"/>', r: '<path d="M10 6l6 6-6 6"/>', addp: '<circle cx="10" cy="8" r="3.2"/><path d="M4 20c0-3.5 2.6-5.5 6-5.5 1.6 0 3 .4 4 1.2M18 13v6M15 16h6"/>',
  share: '<circle cx="6" cy="12" r="2.2"/><circle cx="17" cy="6" r="2.2"/><circle cx="17" cy="18" r="2.2"/><path d="M8 11l7-4M8 13l7 4"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', steps: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6.5h9M11 12.5h9M11 18.5h9"/>', msg: '<path d="M4 5h16v11H9l-5 4z"/>', al: '<path d="M11 6l-6 6 6 6M5 12h15"/>', hi: '<path d="M7 12l5-5 5 5M7 17l5-5 5 5"/>', lo: '<path d="M7 7l5 5 5-5M7 12l5 5 5-5"/>'
};
const kqI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${KQ_I[k]}</svg>`;
const KQ_PP = {pr: ['Priya', 'Priya Raman', 'Studio lead', '#9fd8b4'], jb: ['Jonas', 'Jonas Berg', 'Designer', '#a9b6f2'], mo: ['Maya', 'Maya Okafor', 'Illustrator', '#f0d27a'], tr: ['Tomás', 'Tomás Rey', 'Developer', '#d7dc6a'], as: ['Aiko', 'Aiko Sato', 'Producer', '#c4b0f5'], dm: ['Dev', 'Dev Malhotra', 'Photographer', '#cfcfcf']};
const KQ_PO = ['pr', 'jb', 'mo', 'tr', 'as', 'dm'];
const KQ_PJ = [{k: 'pod', n: 'Podcast launch', c: 'Nightbus Radio', due: 25, v: 'c1', job: 'A six-episode launch for a late-night radio show, with cover art, theme music and launch posts.'}, {k: 'bak', n: 'Bakery rebrand', c: 'Morrow Bread', due: 32, v: 'c2', job: 'A new mark, bags and shop signs for three bakeries, ready before the spring opening.'}, {k: 'lod', n: 'Lodge website', c: 'Fjellro Lodge', due: 37, v: 'c3', job: 'A booking site for a mountain lodge: room photos, booking flow, calendar sync and payments.'}, {k: 'mus', n: 'Museum guide', c: 'Kelder Museum', due: 39, v: 'c4', job: 'An audio guide app for the museum: interviews, a story map, screens and the player.'}];
const KQ_T0 = [
  ['theme', 'Theme music', 'pod', 'as', 0, 6, 16, 'done', 3, 3, '', null], ['episode', 'Episode edits', 'pod', 'as', 10, 21, 40, 'todo', 0, 4, 'High', 'theme'], ['cover', 'Cover art', 'pod', 'mo', 8, 11, 12, 'prog', 1, 3, '', null], ['launch', 'Launch posts', 'pod', 'as', 18, 23, 12, 'todo', 0, 3, 'Low', 'cover'],
  ['logo', 'Logo routes', 'bak', 'jb', 3, 11, 35, 'prog', 3, 4, 'High', null], ['pack', 'Packaging', 'bak', 'jb', 14, 21, 30, 'todo', 0, 3, '', 'logo'], ['signs', 'Shop signs', 'bak', 'mo', 22, 29, 24, 'todo', 0, 3, '', 'pack'],
  ['room', 'Room photos', 'lod', 'dm', 2, 8, 20, 'prog', 3, 4, 'High', null], ['book', 'Booking flow', 'lod', 'pr', 7, 15, 35, 'prog', 1, 3, '', 'room'], ['cal', 'Calendar sync', 'lod', 'pr', 14, 21, 24, 'todo', 0, 3, 'Low', null], ['pay', 'Payments', 'lod', 'tr', 23, 30, 28, 'todo', 0, 3, 'High', 'cal'],
  ['inter', 'Interviews', 'mus', 'mo', 1, 7, 20, 'done', 3, 3, '', null], ['story', 'Story map', 'mus', 'mo', 8, 14, 25, 'prog', 2, 5, '', 'inter'], ['screen', 'Screen design', 'mus', 'jb', 15, 23, 35, 'todo', 0, 3, '', 'story'], ['player', 'Player build', 'mus', 'tr', 24, 31, 28, 'todo', 0, 3, '', 'screen']
];
const KQ_AC = ['#ffd84a', '#45d49a', '#a08bff', '#ff9a47'];
const KQ_STEPS = ['Draw the chosen one', 'Bread bag', 'Cake box', 'Print test on brown paper', 'Window lettering', 'Hanging sign', 'Hand over the files'];
const kqD = i => i < 28 ? 'Jan ' + (4 + i) : 'Feb ' + (i - 27);
const kqDn = i => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][((i % 7) + 7) % 7];
const kqLong = i => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][((i % 7) + 7) % 7] + ', ' + (i < 28 ? 'January ' + (4 + i) : 'February ' + (i - 27));
const kqWk = i => ((i % 7) + 7) % 7 < 5;
const kqAv = (p, cls) => `<i class="kqav ${cls || ''}" style="background:${KQ_PP[p][3]}">${p.toUpperCase()}</i>`;
function kqHTML(name){
  return `<div class="kqx" aria-label="${name}"><div class="kqst0"><div class="kqpg" data-mode="dark"><div class="kqglow"></div>
<aside class="kqsd"><div class="kqbr"><i>${kqI('tl')}</i><div><b class="kqws">Harbor Studio</b><small>6 people</small></div></div>
<nav class="kqnav">${[['timeline', 'tl', 'Timeline'], ['projects', 'folder', 'Projects'], ['tasks', 'tasks', 'Tasks'], ['team', 'team', 'Team'], ['activity', 'act', 'Activity'], ['settings', 'set', 'Settings']].map(n => `<button type="button" data-p="${n[0]}">${kqI(n[1])}<span>${n[2]}</span></button>`).join('')}</nav>
<small class="kqsl">Projects</small><div class="kqpjs">${KQ_PJ.map(p => `<button type="button" data-pj="${p.k}"><i style="background:var(--${p.v})"></i>${p.n}</button>`).join('')}</div></aside>
<div class="kqmn"><div class="kqtop"><label class="kqsr">${kqI('search')}<input type="text" placeholder="Search or do something" aria-label="Search"><kbd>Ctrl K</kbd></label><span class="kqsp"></span><button type="button" class="kqib" data-a="bell" aria-label="Alerts">${kqI('bell')}<u></u></button><button type="button" class="kqib" data-a="mode" aria-label="Light or dark">${kqI('sun')}</button><button type="button" class="kqnew" data-a="new">${kqI('plus')}New task</button></div>
<div class="kqbody"></div></div>
<div class="kqtoast"></div><div class="kqcur"><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="kqcode"><div class="kqct"><button type="button" data-ct="tokens" class="on">tokens.css</button><button type="button" data-ct="seed">seed.ts</button><button type="button" data-ct="store">store.ts</button></div><div class="kqcb"></div></div>
<div class="kqbar2"><b>Wayline · 專案管理</b><button type="button" data-kq="zoom">放大</button><button type="button" data-kq="auto" class="on">自動示範</button></div>
<p class="kqhint">Timeline：拖「Today」那條線看任何一天的計畫；拖任務可改日期，拖任務兩端可拉長縮短，後面接續的任務會自動往後等｜Tasks：List／Board 切換，可依人、專案、狀態、優先度分組｜Team：白色格子是當天工時太滿，按 Even it out 一鍵排開｜左側 Projects 點專案看專案頁，可拖截止日｜下方程式碼區：點色塊換主色，seed.ts 可直接改工作室名稱</p></div>`;
}
let kqIO = null;
function initKqs(){
  if (!kqIO && 'IntersectionObserver' in window) kqIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.kqx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)], st = q('.kqst0'), pg = q('.kqpg'), cur = q('.kqcur'), body = q('.kqbody');
    const mk = () => KQ_T0.map(t => ({id: t[0], n: t[1], pj: t[2], who: t[3], s: t[4], e: t[5], h: t[6], st: t[7], sd: t[8], sn: t[9], pr: t[10], dep: t[11]}));
    const S = {page: 'timeline', pj: 'bak', D: KQ.TODAY, T: mk(), zoom: false, wks: 6, auto: true, autoWas: 0, tok: 0, idle: 0, scale: 1, ac: 0, mode: 'dark', ws: 'Harbor Studio', view: 'list', grp: 'person', fwho: '', fpj: '', late: false, find: '', pf: {}, even: false, wkoff: 0, ct: 'tokens', steps: {}, due: {}, extra: [], drag: null, client: false};
    const now = () => performance.now() / 1000, PJ = k => KQ_PJ.find(p => p.k === k), T = id => S.T.find(t => t.id === id);
    function fit(){ const w = st.clientWidth || 360, s = S.zoom ? Math.max(.62, w / KQ.W) : w / KQ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (KQ.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / KQ.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st); if (kqIO) kqIO.observe(x);
    const pgXY = (cx, cy) => { const r = pg.getBoundingClientRect(); return [(cx - r.left) / S.scale, (cy - r.top) / S.scale]; };
    let toastT = 0; function toast(m){ const t = q('.kqtoast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }
    /* ---- 計算 ---- */
    const wd = (a, b) => { let n = 0; for (let i = a; i <= b; i++) if (kqWk(i)) n++; return Math.max(1, n); };
    const perDay = t => Math.round(t.h / wd(t.s, t.e));
    function prog(t, D){ const p0 = t.st === 'done' ? 1 : t.sn ? t.sd / t.sn : 0; if (D === KQ.TODAY || t.st === 'done') return p0; if (D < t.s) return 0; if (D > t.e) return D > KQ.TODAY ? 1 : p0; const r = wd(t.s, D) / wd(t.s, t.e); return D > KQ.TODAY ? Math.max(p0, r) : Math.min(p0, r); }
    const stAt = (t, D) => { const p = prog(t, D); if (D === KQ.TODAY) return t.st; return p >= 1 ? 'done' : (D >= t.s ? 'prog' : 'todo'); };
    const lateBy = t => t.st !== 'done' && t.e < KQ.TODAY ? KQ.TODAY - t.e : 0;
    function hrs(who, d){ if (!kqWk(d)) return 0; let n = 0; S.T.forEach(t => { if (t.who === who && d >= t.s && d <= t.e) n += perDay(t); }); return n; }
    function over(){ const o = []; KQ_PO.forEach(p => { let ex = 0, first = -1; for (let d = KQ.TODAY; d < KQ.DAYS; d++) { const h = hrs(p, d); if (h > 8) { ex += h - 8; if (first < 0) first = d; } } if (ex) o.push({p, ex, first, max: Math.max(...Array.from({length: KQ.DAYS}, (_, d) => hrs(p, d))) - 8}); }); return o; }
    function cascade(){ let ch = true, g = 0; while (ch && g++ < 20) { ch = false; S.T.forEach(t => { if (!t.dep) return; const d = T(t.dep); if (d && t.s <= d.e) { const sh = d.e + 1 - t.s; t.s += sh; t.e += sh; ch = true; } }); } S.T.forEach(t => { if (t.e > KQ.DAYS - 1) { const sh = t.e - (KQ.DAYS - 1); t.e -= sh; t.s = Math.min(t.s, t.e); } }); }
    /* ---- 共用片段 ---- */
    const pri = t => t.pr ? `<em class="kqpri">${kqI(t.pr === 'High' ? 'hi' : 'lo')}${t.pr}</em>` : '';
    const mini = (t, c) => { const a = t.s / KQ.DAYS * 100, w = (t.e - t.s + 1) / KQ.DAYS * 100, p = prog(t, KQ.TODAY); return `<span class="kqmini"><i class="tk" style="left:${(KQ.TODAY + .5) / KQ.DAYS * 100}%"></i><i class="b" style="left:${a}%;width:${w}%;--c:var(--${c})"><u style="width:${p * 100}%"></u></i></span>`; };
    function alertPill(){ const o = over(); if (!o.length) return `<div class="kqal ok"><i class="kqokc">${kqI('chk')}</i><span>Everyone's work fits now</span></div>`; const first = Math.min(...o.map(z => z.first)); const txt = o.length === 1 ? `${KQ_PP[o[0].p][0]} is ${o[0].ex} h over` : `${o.length} people have too much work from ${kqD(first)}`; return `<div class="kqal"><span class="kqstk">${o.map(z => kqAv(z.p)).join('')}</span><span>${txt}</span><button type="button" data-a="even">Even it out</button></div>`; }
    function hero(lab, num, list, segs, foot, v){ return `<section class="kqhero" style="--hc:var(--${v})"><div class="kqhl"><small>${lab}</small><b>${num}</b></div><div class="kqhr">${list.map(t => `<p><i></i><span>${t.n}</span>${lateBy(t) && S.D === KQ.TODAY ? `<em>${kqI('warn')}${lateBy(t)} day late</em>` : `<u>${kqD(t.e)}</u>`}</p>`).join('') || '<p class="none"><span>Nothing open. All done.</span></p>'}</div><div class="kqseg">${segs.map((n, i) => `<i class="s${i}" style="flex:${Math.max(n, .0001)}"></i>`).join('')}</div><div class="kqhf"><span><i class="d0"></i>${segs[0]} done</span><span><i class="d1"></i>${segs[1]} in progress</span><span><i class="d2"></i>${segs[2]} to do</span><b>${foot}</b></div></section>`; }
    /* ---- 時間軸 ---- */
    function tlGeom(w){ const lab = 124, days = S.wks === 6 ? 42 : 21, dw = (w - lab) / days; return {lab, days, dw}; }
    function timeline(tasks, opt){
      const W = opt.w, g = tlGeom(W), full = g.lab + g.dw * KQ.DAYS, rows = []; let y = 44; const groups = opt.single ? [PJ(opt.single)] : KQ_PJ; let lbl = '';
      groups.forEach(p => { const ts = tasks.filter(t => t.pj === p.k); if (!ts.length) return; const y0 = y; ts.forEach(t => { rows.push({t, y, p}); y += 43; }); if (!opt.single) lbl += `<div class="kqgl" style="top:${y0 - 2}px"><i style="background:var(--${p.v})"></i><b>${p.n}</b><small>${p.c}<br>Due ${kqD(p.due)}</small></div>`; y += opt.single ? 0 : 14; });
      const H = y + 6; let heads = '', wk = '';
      for (let i = 0; i < KQ.DAYS; i++) { heads += `<span class="${kqWk(i) ? '' : 'we'}${i === S.D ? ' cur' : ''}" style="left:${g.lab + i * g.dw}px;width:${g.dw}px">${i < 28 ? 4 + i : i - 27}</span>`; if (i % 7 === 0) wk += `<b style="left:${g.lab + i * g.dw}px">${kqD(i)}</b>`; if (!kqWk(i)) wk += `<i class="kqwe" style="left:${g.lab + i * g.dw}px;width:${g.dw}px;height:${H}px"></i>`; }
      const X = d => g.lab + d * g.dw; let bars = '', links = '';
      rows.forEach(r => { const t = r.t, p = prog(t, S.D), x1 = X(t.s) + 2, w = (t.e - t.s + 1) * g.dw - 4, lt = lateBy(t), warn = !S.even && t.st === 'todo' && over().some(o => o.p === t.who) && [...Array(t.e - t.s + 1)].some((_, k) => hrs(t.who, t.s + k) > 8);
        const sm = w < 96, fw = p >= 1 ? w : p <= 0 ? 0 : Math.max(p * w, 34); bars += `<div class="kqbarw${sm ? ' sm' : ''}${p >= 1 ? ' full' : ''}" data-id="${t.id}" style="left:${x1}px;top:${r.y}px;width:${w}px;--c:var(--${r.p.v});--fx:${Math.max(0, fw - 33)}px;--lw:${lt * g.dw}px"><i class="fill" style="width:${fw}px"></i>${kqAv(t.who)}<span>${t.n}</span>${p >= 1 ? `<em class="dn">${kqI('chk')}</em>` : warn ? `<em class="wr">${kqI('warn')}</em>` : ''}<u class="hl"></u><u class="hr"></u>${lt && S.D === KQ.TODAY ? `<s style="width:${lt * g.dw}px"></s><b class="late">${kqI('warn')}${lt} day late</b>` : ''}</div>`;
        if (t.dep) { const d = rows.find(z => z.t.id === t.dep); if (d) { const ax = X(d.t.e + 1) - 2, ay = d.y + 16, bx = X(t.s) + 2, by = r.y + 16, mx = Math.max(ax + 10, bx - 12); links += `<path d="M${ax} ${ay}H${mx}V${by}H${bx}"/>`; } } });
      let ms = ''; if (!opt.single) groups.forEach(p => { const r0 = rows.find(r => r.p === p); if (r0) ms += `<i class="kqms" style="left:${X(p.due) + g.dw / 2}px;top:${r0.y + 2}px;--c:var(--${p.v});height:${rows.filter(r => r.p === p).length * 43 - 10}px"></i>`; });
      else { const p = groups[0], due = S.due[p.k] != null ? S.due[p.k] : p.due; ms = `<div class="kqdue" style="left:${X(due) + g.dw}px;height:${H - 30}px;--c:var(--${p.v})"><b>Due ${kqD(due)}</b></div>`; }
      return `<div class="kqtl${S.drag ? ' dragging' : ''}" data-w="${W}" style="height:${H}px"><div class="kqtli" style="width:${full}px;height:${H}px">${wk}<div class="kqdh">${heads}</div><svg class="kqln" width="${full}" height="${H}">${links}</svg>${lbl}${ms}${bars}<div class="kqnow${S.D !== KQ.TODAY ? ' moved' : ''}" style="left:${X(S.D) + g.dw / 2}px;height:${H - 22}px"><b>${S.D === KQ.TODAY ? 'Today' : kqD(S.D)}</b></div><div class="kqtip"></div></div></div>`;
    }
    /* ---- 頁面 ---- */
    function pTimeline(){
      const D = S.D, ts = S.T, f = Object.keys(S.pf).filter(k => S.pf[k]), vis = f.length ? ts.filter(t => f.includes(t.who)) : ts;
      const cnt = {done: 0, prog: 0, todo: 0}; ts.forEach(t => cnt[stAt(t, D)]++); const open = ts.filter(t => stAt(t, D) !== 'done').sort((a, b) => (lateBy(b) - lateBy(a)) || a.e - b.e).slice(0, 3);
      const nxt = KQ_PJ.slice().sort((a, b) => a.due - b.due).find(p => p.due >= D) || KQ_PJ[0];
      const w0 = D - (((D % 7) + 7) % 7); let booked = 0; const dayH = [0, 1, 2, 3, 4].map(k => { let n = 0; KQ_PO.forEach(p => n += hrs(p, w0 + k)); booked += n; return n; });
      const pjs = KQ_PJ.map(p => { const a = ts.filter(t => t.pj === p.k); const tot = a.reduce((s, t) => s + t.h, 0), dn = a.reduce((s, t) => s + t.h * prog(t, D), 0); return {p, pct: Math.round(dn / tot * 100)}; });
      const who = KQ_PO.map(p => { let n = 0; for (let k = 0; k < 5; k++) n += hrs(p, w0 + k); return {p, n}; });
      const head = D === KQ.TODAY ? `<div class="kqtt"><h2>Good morning, Priya</h2><p>${kqLong(D)}</p></div>${alertPill()}` : `<div class="kqtt"><h2>${kqLong(D)}</h2><p>Where the plan is by then</p></div><div class="kqal ok"><i class="kqokc">${kqI('chk')}</i><span>${cnt.done} of ${ts.length} tasks done</span></div>`;
      return `<div class="kqhd">${head}</div>${hero('Open tasks', cnt.prog + cnt.todo, open, [cnt.done, cnt.prog, cnt.todo], `Next to ship: ${nxt.n}, ${kqD(nxt.due)}`, 'c1')}
<div class="kq2"><section class="kqcd kqhrs"><h5>${D === KQ.TODAY ? 'Hours this week' : 'Hours from ' + kqD(w0)}</h5><b class="kqbig">${booked}<i>/</i>225</b><div class="kqdays">${dayH.map((n, k) => `<span class="${w0 + k === D ? 'on' : ''}"><i><u style="height:${Math.min(100, n / 45 * 100)}%"></u></i>${kqDn(k)}</span>`).join('')}</div></section>
<section class="kqcd kqpp"><h5>Projects</h5>${pjs.map(z => `<button type="button" data-pj="${z.p.k}"><span>${z.p.n}</span><i><u style="width:${z.pct}%;background:var(--${z.p.v})"></u></i><b>${z.pct}%</b></button>`).join('')}</section></div>
<section class="kqcd kqtlc"><div class="kqtlh"><h4>Timeline</h4><small>Drag a task, its ends, or the line</small><span class="kqsp"></span><span class="kqpf">${KQ_PO.map(p => `<button type="button" data-a="pf" data-k="${p}" class="${S.pf[p] ? 'on' : ''}">${kqAv(p)}</button>`).join('')}</span>${D === KQ.TODAY ? `<button type="button" class="kqgb" data-a="playplan">${kqI('play')}Play the plan</button>` : `<button type="button" class="kqgb" data-a="today">${kqI('back')}Back to today</button>`}<span class="kqzm"><button type="button" data-a="wk" data-k="3" class="${S.wks === 3 ? 'on' : ''}">3 weeks</button><button type="button" data-a="wk" data-k="6" class="${S.wks === 6 ? 'on' : ''}">6 weeks</button></span></div><div class="kqtls">${timeline(vis, {w: 968})}</div></section>
<section class="kqcd kqwho"><h5>Who does what ${D === KQ.TODAY ? 'this week' : 'from ' + kqD(w0)}</h5><div class="kqwg">${who.map(z => `<div class="${z.n > 40 ? 'ov' : ''}">${kqAv(z.p, 'lg')}<span><b>${KQ_PP[z.p][1]}</b><small>${KQ_PP[z.p][2]}</small></span><em>${z.n}/40 h</em><i><u style="width:${Math.min(100, z.n / 40 * 100)}%"></u></i></div>`).join('')}</div></section>`;
    }
    function pProject(){
      const p = PJ(S.pj), ts = S.T.filter(t => t.pj === p.k), due = S.due[p.k] != null ? S.due[p.k] : p.due, last = Math.max(...ts.map(t => t.e)), spare = due - last;
      const cnt = {done: 0, prog: 0, todo: 0}; ts.forEach(t => cnt[t.st]++); const open = ts.filter(t => t.st !== 'done');
      const left = {}; open.forEach(t => { left[t.who] = (left[t.who] || 0) + Math.round(t.h * (1 - prog(t, KQ.TODAY))); }); const tot = Object.values(left).reduce((a, b) => a + b, 0), mx = Math.max(1, ...Object.values(left));
      const steps = KQ_STEPS.map((s, i) => ({s, i, t: ts[Math.min(ts.length - 1, Math.floor(i / 2.4))]})), sl = steps.filter(z => !S.steps[p.k + z.i]).length;
      return `<button type="button" class="kqbk" data-p="timeline">${kqI('al')}Projects</button><div class="kqhd"><div class="kqtt"><h2>${p.n}</h2><p>${p.c}</p></div><button type="button" class="kqgb${S.client ? ' on' : ''}" data-a="client">${kqI('share')}Client view</button><button type="button" class="kqgb" data-a="editjob">${kqI('pen')}Edit</button></div>
${hero(spare >= 0 ? 'Days to spare' : 'Days short', Math.abs(spare), open.slice(0, 3), [cnt.done, cnt.prog, cnt.todo], 'Due ' + kqLong(due), p.v).replace('kqhero"', 'kqhero' + (spare < 0 ? ' short' : '') + '"')}
<div class="kq2">${S.client ? '' : `<section class="kqcd kqhl2"><h5>Hours left</h5><b class="kqbig">${tot}</b>${Object.keys(left).map(k => `<p>${kqAv(k)}<span>${KQ_PP[k][0]}</span><i><u style="width:${left[k] / mx * 100}%;background:var(--${p.v})"></u></i><b>${left[k]}</b></p>`).join('')}</section>`}<section class="kqcd kqjob"><h5>The job</h5><p class="kqjt" data-k="${p.k}">${S['job' + p.k] || p.job}</p></section></div>
<section class="kqcd kqtlc"><div class="kqtlh"><h4>Timeline</h4><small>Drag the due date to see what fits</small></div><div class="kqtls">${timeline(ts, {w: 968, single: p.k})}</div></section>
<section class="kqcd kqpt"><h5>Tasks</h5>${ts.map(t => `<div class="kqrow${t.st === 'done' ? ' dn' : ''}"><button type="button" class="kqck" data-a="tog" data-id="${t.id}">${kqI('chk')}</button><span class="n"><b>${t.n}</b>${pri(t)}</span><span class="w">${kqAv(t.who)}${KQ_PP[t.who][0]}</span>${mini(t, p.v)}<span class="dt">${t.st === 'prog' ? 'Until ' + kqD(t.e) : kqD(t.s) + ' to ' + kqD(t.e)}</span></div>`).join('')}</section>
<section class="kqcd kqlat"><h5>Lately</h5>${ts.filter(t => t.st !== 'todo').slice(0, 2).map((t, i) => `<p>${kqAv(t.who, 'lg')}<span><b>${KQ_PP[t.who][0]}</b> ${i ? 'started ' + t.n : (t.st === 'done' ? 'finished ' : 'shared progress on ') + t.n + ' with ' + p.c}<small>${i ? 'Jan 7, 9:20 AM' : 'Today, 9:05 AM'}</small></span></p>`).join('') || '<p><span>Nothing yet.</span></p>'}</section>
<section class="kqcd kqstp"><h5>Steps left <i>${sl}</i></h5>${steps.map(z => `<button type="button" data-a="step" data-k="${p.k + z.i}" class="${S.steps[p.k + z.i] ? 'dn' : ''}"><i>${kqI('chk')}</i><span>${z.s}</span><small>${z.t.n}</small></button>`).join('')}</section>`;
    }
    function tFilter(){ const f = S.find.trim().toLowerCase(); return S.T.filter(t => (!S.fwho || t.who === S.fwho) && (!S.fpj || t.pj === S.fpj) && (!S.late || lateBy(t)) && (!f || t.n.toLowerCase().includes(f))); }
    function tasksBody(){
      const ts = tFilter();
      if (S.view === 'board') { const cols = [['todo', 'To do'], ['prog', 'In progress'], ['done', 'Done']]; return `<div class="kqboard">${cols.map(c => { const a = ts.filter(t => t.st === c[0]); return `<div class="kqcol"><h5>${c[1]} <i>${a.length}</i></h5>${a.map(t => { const p = PJ(t.pj); return `<article class="kqcard" style="--c:var(--${p.v})"><div class="h"><b>${t.n}</b>${pri(t)}</div><small><i></i>${p.n}</small><div class="m">${kqAv(t.who)}<span>${KQ_PP[t.who][0]}</span>${lateBy(t) ? `<em class="late">${kqI('warn')}${lateBy(t)} day late</em>` : `<u>${kqD(t.s)} to ${kqD(t.e)}</u>`}</div>${t.st === 'prog' ? `<div class="pb"><i style="width:${t.sd / t.sn * 100}%"></i></div>` : ''}<div class="f"><span>${kqI('steps')}${t.sd} of ${t.sn}</span>${t.st === 'prog' && t.sd % 2 ? `<span>${kqI('msg')}1</span>` : ''}${t.st === 'todo' ? `<button type="button" data-a="start" data-id="${t.id}">Start</button>` : t.st === 'prog' ? `<button type="button" data-a="done" data-id="${t.id}">Done</button>` : `<button type="button" data-a="reopen" data-id="${t.id}">Reopen</button>`}</div></article>`; }).join('') || '<p class="kqemp">Nothing here</p>'}</div>`; }).join('')}</div>`; }
      const G = {person: [KQ_PO, t => t.who, k => `${kqAv(k)}<b>${KQ_PP[k][0]}</b>`], project: [KQ_PJ.map(p => p.k), t => t.pj, k => `<i class="sq" style="background:var(--${PJ(k).v})"></i><b>${PJ(k).n}</b>`], status: [['prog', 'todo', 'done'], t => t.st, k => `<b>${{prog: 'In progress', todo: 'To do', done: 'Done'}[k]}</b>`], priority: [['High', '', 'Low'], t => t.pr, k => `<b>${k || 'Normal'}</b>`]}[S.grp];
      return `<div class="kqlh"><span>Task</span><span>Person</span><span>First day</span><span>Hours</span></div>` + (G[0].map(k => { const a = ts.filter(t => G[1](t) === k && (S.grp === 'status' || t.st !== 'done' || S.find)); if (!a.length) return ''; return `<section class="kqcd kqgrp"><h5>${G[2](k)}<i>${a.length}</i></h5>${a.map(t => { const p = PJ(t.pj); return `<div class="kqrow${t.st === 'done' ? ' dn' : ''}"><button type="button" class="kqck" data-a="tog" data-id="${t.id}">${kqI('chk')}</button><span class="n"><b>${t.n}</b>${pri(t)}<small><i style="background:var(--${p.v})"></i>${p.n}</small></span><span class="w">${kqAv(t.who)}${KQ_PP[t.who][0]}</span>${mini(t, p.v)}<span class="dt">${t.h} h</span></div>`; }).join('')}</section>`; }).join('') || '<p class="kqemp">No tasks match</p>');
    }
    function pTasks(){
      const op = S.T.filter(t => t.st !== 'done').length, lt = S.T.filter(t => lateBy(t)), l0 = lt[0];
      return `<div class="kqhd"><div class="kqtt"><h2>Tasks</h2><p>${op} open, ${S.T.length - op} done</p></div>${l0 ? `<div class="kqal">${kqAv(l0.who)}<span>${l0.n} is ${lateBy(l0)} day late</span><button type="button" data-a="nudge">Nudge</button></div>` : ''}</div>
<div class="kqtb"><span class="kqzm"><button type="button" data-a="view" data-k="list" class="${S.view === 'list' ? 'on' : ''}">List</button><button type="button" data-a="view" data-k="board" class="${S.view === 'board' ? 'on' : ''}">Board</button></span><button type="button" class="kqdd" data-a="fwho">${S.fwho ? KQ_PP[S.fwho][0] : 'Everyone'}${kqI('cd')}</button><button type="button" class="kqdd" data-a="fpj">${S.fpj ? PJ(S.fpj).n : 'All projects'}${kqI('cd')}</button>${S.view === 'list' ? `<button type="button" class="kqdd" data-a="grp">By ${S.grp}${kqI('cd')}</button>` : ''}<button type="button" class="kqdd${S.late ? ' on' : ''}" data-a="late">Late only <i>${lt.length}</i></button><label class="kqfind">${kqI('search')}<input type="text" placeholder="Find a task" value="${S.find.replace(/"/g, '&quot;')}" aria-label="Find a task"></label></div><div class="kqtbody">${tasksBody()}</div>`;
    }
    function pTeam(){
      const d0 = 7 + S.wkoff * 7, days = []; for (let i = d0; i < d0 + 14; i++) if (kqWk(i)) days.push(i); const ppl = KQ_PO.concat(S.extra);
      const free = KQ_PO.map(p => { let n = 0; days.forEach(d => n += Math.max(0, 8 - hrs(p, d))); return {p, n}; }).sort((a, b) => b.n - a.n).slice(0, 3);
      return `<div class="kqhd"><div class="kqtt"><h2>Team</h2><p>${ppl.length} people, and everyone's work fits ${over().length ? 'almost' : 'now'}</p></div>${alertPill()}</div>
<section class="kqcd kqgrid"><div class="kqgh"><h5>This week and next</h5><span class="kqsp"></span><button type="button" class="kqib sm" data-a="wkp" aria-label="Earlier">${kqI('l')}</button><button type="button" class="kqib sm" data-a="wkn" aria-label="Later">${kqI('r')}</button><button type="button" class="kqgb" data-a="addp">${kqI('addp')}Add a person</button></div>
<div class="kqgt"><div class="kqgr hd"><span></span>${days.map(d => `<b class="${d === KQ.TODAY ? 'on' : ''}">${kqDn(d)}<i>${d < 28 ? 4 + d : d - 27}</i></b>`).join('')}</div>${ppl.map((p, pi) => { const ex = pi >= 6; let wkh = 0; for (let k = 0; k < 5; k++) wkh += ex ? 0 : hrs(p, 7 + k); return `<div class="kqgr"><span>${ex ? `<i class="kqav lg" style="background:#8fd0e8">NP</i>` : kqAv(p, 'lg')}<span><b>${ex ? 'New person' : KQ_PP[p][1]}</b><small>${ex ? '0/40 h this week' : wkh + '/40 h this week'}</small></span></span>${days.map(d => { if (ex) return '<i class="c"></i>'; if (p === 'dm' && d === 18) return '<i class="c off">Off</i>'; const h = hrs(p, d), cs = [...new Set(S.T.filter(t => t.who === p && d >= t.s && d <= t.e).map(t => PJ(t.pj).v))]; return `<i class="c${h ? ' has' : ''}${h > 8 ? ' full' : ''}${d < KQ.TODAY ? ' past' : ''}">${h || ''}<u>${cs.map(c => `<s style="background:var(--${c})"></s>`).join('')}</u></i>`; }).join('')}</div>`; }).join('')}</div>
<div class="kqlg"><span><i class="a"></i>Amount of work</span><span><i class="b"></i>Too much work</span><span><i></i>Free</span></div></section>
<section class="kqcd kqfree"><h5>Good for more <small>this week and next</small></h5><div>${free.map(z => `<p>${kqAv(z.p, 'xl')}<span><b>${KQ_PP[z.p][0]}</b><small>${z.n} h free</small></span><button type="button" data-a="give" data-k="${z.p}">Give work</button></p>`).join('')}</div></section>
<section class="kqcd kqhas"><h5>Who has what</h5><div>${KQ_PO.map(p => { const a = S.T.filter(t => t.who === p && t.st !== 'done'); return `<article><header>${kqAv(p, 'xl')}<span><b>${KQ_PP[p][1]}</b><small>${KQ_PP[p][2]}</small></span></header>${a.map(t => `<p><i style="background:var(--${PJ(t.pj).v})"></i><span>${t.n}</span>${pri(t)}<small>${t.st === 'prog' ? 'Until ' + kqD(t.e) : 'From ' + kqD(t.s)}</small></p>`).join('') || '<p><span>Nothing open</span></p>'}</article>`; }).join('')}</div></section>`;
    }
    function pActivity(){ const a = [['jb', 'showed three logo routes to Morrow Bread', 'Today, 9:05 AM'], ['dm', 'uploaded 42 room photos for Fjellro Lodge', 'Today, 8:40 AM'], ['mo', 'finished the first cover art sketch', 'Yesterday, 4:15 PM'], ['pr', 'started Booking flow', 'Jan 11, 10:00 AM'], ['mo', 'finished Interviews', 'Jan 11, 9:30 AM'], ['as', 'finished Theme music', 'Jan 10, 5:20 PM'], ['jb', 'started Logo routes', 'Jan 7, 9:20 AM'], ['dm', 'started Room photos', 'Jan 6, 11:00 AM']];
      return `<div class="kqhd"><div class="kqtt"><h2>Activity</h2><p>What the studio did lately</p></div></div><section class="kqcd kqlat big">${a.map(z => `<p>${kqAv(z[0], 'lg')}<span><b>${KQ_PP[z[0]][0]}</b> ${z[1]}<small>${z[2]}</small></span></p>`).join('')}</section>`; }
    function pSettings(){ return `<div class="kqhd"><div class="kqtt"><h2>Settings</h2><p>One file, a few lines</p></div></div><section class="kqcd kqset"><label><span>Workspace name</span><input type="text" class="kqwsi" value="${S.ws.replace(/"/g, '&quot;')}" maxlength="22" aria-label="Workspace name"></label><div><span>Color</span><p>${KQ_AC.map((c, i) => `<button type="button" data-a="ac" data-k="${i}" class="${S.ac === i ? 'on' : ''}" style="background:${c}" aria-label="Color ${i + 1}"></button>`).join('')}</p></div><div><span>Theme</span><p class="kqzm"><button type="button" data-a="setmode" data-k="dark" class="${S.mode === 'dark' ? 'on' : ''}">Dark</button><button type="button" data-a="setmode" data-k="light" class="${S.mode === 'light' ? 'on' : ''}">Light</button></p></div><div><span>Motion</span><p><button type="button" class="kqsw on" data-a="sw"></button></p></div><div><span>Keyboard shortcuts</span><p><button type="button" class="kqsw on" data-a="sw"></button></p></div></section>`; }
    /* ---- 程式碼區 ---- */
    function code(typed){
      const cb = q('.kqcb'), L = (n, h) => `<p><i>${n}</i>${h}</p>`; qa('.kqct button').forEach(b => b.classList.toggle('on', b.dataset.ct === S.ct));
      if (S.ct === 'tokens') { const ac = typed != null ? typed : KQ_AC[S.ac]; cb.innerHTML = L(1, `:root[data-mode="${S.mode}"] {`) + L(2, `  --c1: <b class="v">${ac}</b>${typed != null ? '<u class="ct"></u>' : ''};<span class="sw">${KQ_AC.map((c, i) => `<button type="button" data-a="ac" data-k="${i}" class="${S.ac === i ? 'on' : ''}" style="background:${c}" aria-label="主色 ${i + 1}"></button>`).join('')}</span>`) + L(3, '  --c2: #ff9a47;') + L(4, '  --c3: #76c2ff;') + L(5, '  --c4: #9f8bff;') + L(6, '  --c5: #ffd95a;') + L(7, '  --c6: #c9cdd3;') + L(8, '}'); }
      else if (S.ct === 'seed') cb.innerHTML = L(1, '<em>export const</em> defaults: Settings = {') + L(2, `  theme: <b class="v">"${S.mode === 'dark' ? 'system' : 'light'}"</b>,`) + L(3, '  color: <b class="v">"next"</b>,') + L(4, '  motion: <em>true</em>,') + L(5, '  keys: <em>true</em>,') + L(6, `  workspace: "<input type="text" class="kqwsi" value="${S.ws.replace(/"/g, '&quot;')}" maxlength="22" size="${Math.max(6, S.ws.length + 1)}" aria-label="workspace">",`) + L(7, '  me: <b class="v">"priya"</b>,') + L(8, '  alerts: { over: <em>true</em>, late: <em>true</em>, due: <em>true</em> },') + L(9, '};');
      else cb.innerHTML = L(1, '<em>export const</em> useStore = create&lt;Store&gt;()((set, get) =&gt; ({') + L(2, '  tasks: seed.tasks,') + L(3, `  day: <b class="v">${S.D}</b>, <u class="cm">// ${kqD(S.D)}</u>`) + L(4, '  moveTask: (id, by) =&gt; set(shift(get().tasks, id, by)),') + L(5, '  stretch: (id, by) =&gt; set(pushNext(get().tasks, id, by)),') + L(6, `  evenOut: () =&gt; set(spread(get().tasks)), <u class="cm">// ${over().reduce((s, o) => s + o.ex, 0)} h over</u>`) + L(7, '}));');
    }
    function applyTheme(){ pg.dataset.mode = S.mode; pg.style.setProperty('--c1', KQ_AC[S.ac]); const o = [1, 2, 3, 0].map(i => ['#ff9a47', '#76c2ff', '#9f8bff', '#ffd84a'][i]); pg.style.setProperty('--c2', S.ac === 3 ? '#ffd84a' : '#ff9a47'); pg.style.setProperty('--c4', S.ac === 2 ? '#ff7fb0' : '#9f8bff'); }
    function setWs(v, from){ S.ws = v; q('.kqws').textContent = v || 'Your Studio'; qa('.kqwsi').forEach(i => { if (i !== from) { i.value = v; } if (i.size) i.size = Math.max(6, v.length + 1); }); }
    /* ---- render ---- */
    function render(keep){
      const sc = body.scrollTop, tls = q('.kqtls'), sx = tls ? tls.scrollLeft : 0; x.dataset.page = S.page;
      qa('.kqnav button').forEach(b => b.classList.toggle('on', b.dataset.p === S.page)); qa('.kqpjs button').forEach(b => b.classList.toggle('on', S.page === 'projects' && b.dataset.pj === S.pj));
      body.innerHTML = ({timeline: pTimeline, projects: pProject, tasks: pTasks, team: pTeam, activity: pActivity, settings: pSettings})[S.page]();
      if (keep) { body.scrollTop = sc; const t2 = q('.kqtls'); if (t2) t2.scrollLeft = sx; } else { body.scrollTop = 0; body.classList.remove('in'); void body.offsetWidth; body.classList.add('in'); }
      if (S.ct === 'store') code();
    }
    function go(p, pj){ S.page = p; if (pj) S.pj = pj; S.drag = null; S.D = KQ.TODAY; render(); }
    /* ---- 一鍵排開 ---- */
    function evenOut(){ let before = over().reduce((s, o) => s + o.ex, 0), g = 0; if (!before) return toast('Nothing to fix: everyone fits');
      while (over().length && g++ < 30) { const o = over().sort((a, b) => b.ex - a.ex)[0]; let d = o.first; const cl = S.T.filter(t => t.who === o.p && t.st === 'todo' && d >= t.s && d <= t.e).sort((a, b) => b.s - a.s)[0] || S.T.filter(t => t.who === o.p && d >= t.s && d <= t.e).sort((a, b) => b.s - a.s)[0]; if (!cl) break;
        const cand = KQ_PO.filter(p => p !== o.p).map(p => { let mx = 0; for (let k = cl.s; k <= cl.e; k++) mx = Math.max(mx, hrs(p, k) + (kqWk(k) ? perDay(cl) : 0)); return {p, mx}; }).sort((a, b) => a.mx - b.mx)[0];
        if (cand && cand.mx <= 8) cl.who = cand.p; else { cl.s += 1; cl.e += 1; cascade(); } }
      S.even = true; render(true); toast(`${before} extra hours, gone`); }
    function act(a, el){ const k = el.dataset.k, id = el.dataset.id, t = id && T(id);
      if (a === 'mode' || a === 'setmode') { S.mode = a === 'setmode' ? k : (S.mode === 'dark' ? 'light' : 'dark'); applyTheme(); code(); if (S.page === 'settings') render(true); }
      else if (a === 'ac') { S.ac = +k; applyTheme(); code(); if (S.page === 'settings') render(true); }
      else if (a === 'bell') { const o = over(); toast(o.length ? `${o.length} people have too much work` : 'No alerts'); }
      else if (a === 'new') { const n = S.T.filter(z => z.id.startsWith('new')).length; S.T.push({id: 'new' + n, n: 'New task' + (n ? ' ' + (n + 1) : ''), pj: S.page === 'projects' ? S.pj : 'lod', who: 'dm', s: 14, e: 17, h: 12, st: 'todo', sd: 0, sn: 3, pr: '', dep: null}); render(true); toast('New task added for Dev, Jan 18 to Jan 21'); }
      else if (a === 'even') evenOut();
      else if (a === 'pf') { S.pf[k] = !S.pf[k]; render(true); }
      else if (a === 'wk') { S.wks = +k; render(true); }
      else if (a === 'today') { S.D = KQ.TODAY; render(true); }
      else if (a === 'playplan') playPlan();
      else if (a === 'tog') { t.st = t.st === 'done' ? (t.sd ? 'prog' : 'todo') : 'done'; if (t.st === 'done') t.sd = t.sn; else if (t.sd >= t.sn) { t.sd = 0; t.st = 'todo'; } render(true); }
      else if (a === 'start') { t.st = 'prog'; t.sd = Math.max(1, t.sd); render(true); } else if (a === 'done') { t.st = 'done'; t.sd = t.sn; render(true); } else if (a === 'reopen') { t.st = 'prog'; t.sd = Math.max(1, t.sn - 1); render(true); }
      else if (a === 'view') { S.view = k; render(true); }
      else if (a === 'fwho') { const o = [''].concat(KQ_PO); S.fwho = o[(o.indexOf(S.fwho) + 1) % o.length]; render(true); } else if (a === 'fpj') { const o = [''].concat(KQ_PJ.map(p => p.k)); S.fpj = o[(o.indexOf(S.fpj) + 1) % o.length]; render(true); }
      else if (a === 'grp') { const o = ['person', 'project', 'status', 'priority']; S.grp = o[(o.indexOf(S.grp) + 1) % 4]; render(true); } else if (a === 'late') { S.late = !S.late; render(true); }
      else if (a === 'nudge') toast('Nudge sent');
      else if (a === 'wkp' || a === 'wkn') { S.wkoff = Math.max(-1, Math.min(3, S.wkoff + (a === 'wkn' ? 1 : -1))); render(true); }
      else if (a === 'addp') { if (S.extra.length < 2) S.extra.push('np' + S.extra.length); render(true); toast('New person added: 40 h free'); }
      else if (a === 'give') { const o = over().sort((a2, b) => b.ex - a2.ex)[0]; const src = o ? S.T.filter(z => z.who === o.p && z.st === 'todo').sort((a2, b) => b.s - a2.s)[0] : S.T.filter(z => z.st === 'todo' && z.who !== k)[0]; if (src) { const fr = KQ_PP[src.who][0]; src.who = k; render(true); toast(`${src.n} moved from ${fr} to ${KQ_PP[k][0]}`); } }
      else if (a === 'client') { S.client = !S.client; render(true); toast(S.client ? 'Client view: hours are hidden' : 'Studio view'); }
      else if (a === 'editjob') { const j = q('.kqjt'); j.contentEditable = 'true'; j.classList.add('ed'); j.focus(); toast('Type to edit the job, tap outside to save'); }
      else if (a === 'step') { S.steps[k] = !S.steps[k]; render(true); }
      else if (a === 'sw') el.classList.toggle('on');
    }
    x.addEventListener('click', e => {
      if (e.isTrusted) manual(); if (S.noClick && now() - S.noClick < .35) return;
      const ct = e.target.closest('[data-ct]'); if (ct) { S.ct = ct.dataset.ct; code(); return; }
      const zb = e.target.closest('[data-kq]'); if (zb) { if (zb.dataset.kq === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const a = e.target.closest('[data-a]'); if (a) { act(a.dataset.a, a); return; }
      const pj = e.target.closest('[data-pj]'); if (pj) { go('projects', pj.dataset.pj); return; }
      const nb = e.target.closest('[data-p]'); if (nb) go(nb.dataset.p);
    });
    x.addEventListener('input', e => { const i = e.target; if (i.classList.contains('kqwsi')) setWs(i.value, i); else if (i.closest('.kqfind')) { S.find = i.value; q('.kqtbody').innerHTML = tasksBody(); } });
    x.addEventListener('focusout', e => { const j = e.target.closest && e.target.closest('.kqjt'); if (j && j.isContentEditable) { S['job' + j.dataset.k] = j.textContent; j.contentEditable = 'false'; j.classList.remove('ed'); } });
    x.addEventListener('keydown', e => { if (e.target.matches && e.target.matches('.kqsr input') && e.key === 'Enter') { const v = e.target.value.trim().toLowerCase(); const p = KQ_PJ.find(z => v && z.n.toLowerCase().includes(v)); if (p) go('projects', p.k); else if (v) { S.find = v; S.page = 'tasks'; render(); } } });
    /* ---- 拖曳 ---- */
    function dayAt(clientX, tl){ const inner = tl.querySelector('.kqtli'), r = inner.getBoundingClientRect(), g = tlGeom(+tl.dataset.w); return ((clientX - r.left) / S.scale - g.lab) / g.dw; }
    function tip(t, el){ const tp = q('.kqtip'); if (!tp) return; tp.textContent = `${KQ_PP[t.who][0]}, ${kqD(t.s)} to ${kqD(t.e)}, ${Math.round(prog(t, KQ.TODAY) * 100)}% done`; tp.style.left = el.style.left; tp.style.top = (parseFloat(el.style.top) - 30) + 'px'; tp.classList.add('on'); }
    function dStart(e, PDm){ const tl = e.target.closest('.kqtl'); if (!tl) return; const nowH = e.target.closest('.kqnow b'), due = e.target.closest('.kqdue b'), bar = e.target.closest('.kqbarw');
      if (!nowH && !due && !bar) return; if (PDm) manual(); const d0 = dayAt(e.clientX, tl);
      if (nowH) S.drag = {k: 'now', d0, v0: S.D}; else if (due) S.drag = {k: 'due', d0, v0: S.due[S.pj] != null ? S.due[S.pj] : PJ(S.pj).due};
      else { const t = T(bar.dataset.id), r = bar.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, edge = Math.min(.3, 14 * S.scale / r.width); S.drag = {k: fx > 1 - edge ? 'r' : fx < edge ? 'l' : 'mv', id: t.id, d0, s0: t.s, e0: t.e, snap: S.T.map(z => [z.s, z.e])}; }
      S.drag.moved = false; if (e.pointerId != null) try { tl.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); }
    function dMove(e){ const g = S.drag; if (!g) return; const tl = q('.kqtl'); if (!tl) return; const by = Math.round(dayAt(e.clientX, tl) - g.d0); if (by === g.by) return; g.by = by; g.moved = g.moved || by !== 0;
      if (g.k === 'now') S.D = Math.max(0, Math.min(KQ.DAYS - 1, g.v0 + by)); else if (g.k === 'due') S.due[S.pj] = Math.max(8, Math.min(KQ.DAYS - 1, g.v0 + by));
      else { S.T.forEach((z, i) => { z.s = g.snap[i][0]; z.e = g.snap[i][1]; }); const t = T(g.id); if (g.k === 'mv') { const len = g.e0 - g.s0, s = Math.max(0, Math.min(KQ.DAYS - 1 - len, g.s0 + by)); t.s = s; t.e = s + len; } else if (g.k === 'r') t.e = Math.max(t.s, Math.min(KQ.DAYS - 1, g.e0 + by)); else t.s = Math.max(0, Math.min(t.e, g.s0 + by)); cascade(); }
      render(true); const b = g.id && q(`.kqbarw[data-id="${g.id}"]`); if (b) { b.classList.add('grab'); tip(T(g.id), b); } }
    function dEnd(){ const g = S.drag; if (!g) return; S.drag = null; if (g.moved) S.noClick = now(); render(true); if (g.moved && g.id) { const t = T(g.id), n = S.T.filter((z, i) => z.id !== g.id && (z.s !== g.snap[i][0] || z.e !== g.snap[i][1])); toast(`${t.n}: ${kqD(t.s)} to ${kqD(t.e)}` + (n.length ? `, ${n.map(z => z.n).join(' and ')} wait${n.length > 1 ? '' : 's'}` : '')); } }
    pg.addEventListener('pointerdown', e => { if (e.button) return; dStart(e, true); }); pg.addEventListener('pointermove', dMove); pg.addEventListener('pointerup', dEnd); pg.addEventListener('pointercancel', dEnd);
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on', 'down'); S.autoWas = 1; } }
    pg.addEventListener('touchstart', () => manual(), {passive: true}); pg.addEventListener('wheel', () => manual(), {passive: true});
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    function curXY(px, py, tk, ms){ cur.classList.add('on'); cur.style.transitionDuration = (ms || 650) + 'ms'; cur.style.transform = `translate(${px}px,${py}px)`; return sleep(ms || 650, tk); }
    function curTo(el, tk, fx, fy){ const r = el.getBoundingClientRect(); const [a, c] = pgXY(r.left + r.width * (fx || .5), r.top + r.height * (fy || .55)); return curXY(a, c, tk); }
    async function tap(sel, tk, fx){ const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false; if (pg.contains(el)) { if (!(await curTo(el, tk, fx))) return false; cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); } el.click(); return sleep(280, tk); }
    async function playPlan(){ const tk = S.tok; for (let d = KQ.TODAY; d <= 30; d++) { S.D = d; render(true); if (!(await sleep(170, tk))) return; } await sleep(900, tk); if (tk === S.tok) { S.D = KQ.TODAY; render(true); } }
    async function fakeDrag(sel, fx, days, tk, kind){ const el = q(sel); if (!el) return false; const g = tlGeom(968); if (!(await curTo(el, tk, fx, .5))) return false; cur.classList.add('down'); const r = el.getBoundingClientRect(), cx = r.left + r.width * fx, tl = q('.kqtl'); const t = el.dataset.id && T(el.dataset.id);
      S.drag = kind === 'now' ? {k: 'now', d0: dayAt(cx, tl), v0: S.D} : {k: kind, id: t.id, d0: dayAt(cx, tl), s0: t.s, e0: t.e, snap: S.T.map(z => [z.s, z.e])};
      const st0 = Math.abs(days); for (let i = 1; i <= st0; i++) { const nx = cx + Math.sign(days) * i * g.dw * S.scale; const [a, c] = pgXY(nx, r.top + r.height / 2); cur.style.transitionDuration = '150ms'; cur.style.transform = `translate(${a}px,${c}px)`; dMove({clientX: nx}); if (!(await sleep(170, tk))) { S.drag = null; return false; } }
      cur.classList.remove('down'); dEnd(); S.noClick = 0; return sleep(500, tk); }
    async function typeTo(setter, from, to, tk){ for (let i = from.length; i >= 0; i--) { setter(from.slice(0, i)); if (!(await sleep(28, tk))) return false; } for (let i = 1; i <= to.length; i++) { setter(to.slice(0, i)); if (!(await sleep(60, tk))) return false; } return true; }
    async function demo(){
      const tk = ++S.tok; const ok = async ms => (await sleep(ms, tk)) && x._vis !== false && !document.hidden;
      while (tk === S.tok) {
        if (x._vis === false || document.hidden) { if (!(await sleep(600, tk))) return; continue; }
        S.T = mk(); S.D = KQ.TODAY; S.even = false; S.pf = {}; S.view = 'list'; S.grp = 'person'; S.wks = 6; S.due = {}; S.ct = 'tokens'; go('timeline'); code(); if (!(await ok(1500))) continue;
        for (const i of [1, 2, 0]) { if (!(await typeTo(v => code(v), KQ_AC[S.ac], KQ_AC[i], tk))) return; S.ac = i; applyTheme(); code(); if (!(await ok(1100))) break; }
        S.ct = 'seed'; code(); if (!(await ok(700))) continue; if (!(await typeTo(v => setWs(v), S.ws, S.ws === 'Your Studio' ? 'Harbor Studio' : 'Your Studio', tk))) return; if (!(await ok(1200))) continue;
        S.ct = 'store'; code(); body.scrollTo({top: 250, behavior: 'smooth'}); if (!(await ok(900))) continue;
        if (!(await fakeDrag('.kqnow b', .5, 5, tk, 'now'))) return; if (!(await ok(1800))) continue; if (!(await tap('[data-a="today"]', tk))) return; if (!(await ok(900))) continue;
        if (!(await fakeDrag('.kqbarw[data-id="pack"]', .97, 3, tk, 'r'))) return; if (!(await ok(2000))) continue;
        if (!(await tap('.kqnav [data-p="tasks"]', tk))) return; if (!(await ok(1500))) continue; if (!(await tap('[data-a="grp"]', tk))) return; if (!(await ok(1400))) continue;
        if (!(await tap('[data-a="view"][data-k="board"]', tk))) return; if (!(await ok(1700))) continue; if (!(await tap('.kqcard [data-a="start"]', tk))) return; if (!(await ok(1300))) continue;
        if (!(await tap('.kqnav [data-p="team"]', tk))) return; if (!(await ok(2000))) continue; if (!(await tap('[data-a="even"]', tk))) return; if (!(await ok(2600))) continue;
        if (!(await tap('.kqpjs [data-pj="bak"]', tk))) return; if (!(await ok(2600))) continue; body.scrollTo({top: 330, behavior: 'smooth'}); if (!(await ok(2200))) continue;
      }
    }
    applyTheme(); render(); code();
    setInterval(() => { if (!thumb && S.autoWas && S.auto && now() - S.idle > 14) { S.autoWas = 0; demo(); } }, 1000);
    if (thumb) { let k = 0; const seq = [() => { S.ac = 0; S.page = 'timeline'; }, () => { S.ac = 1; }, () => { S.ac = 2; }, () => { S.ac = 0; S.page = 'tasks'; S.view = 'board'; }, () => { S.page = 'team'; }, () => { S.page = 'projects'; }]; setInterval(() => { if (x._vis === false || document.hidden) return; k = (k + 1) % seq.length; seq[k](); applyTheme(); render(); }, 2600); }
    else setTimeout(() => { if (S.auto) demo(); }, 700);
  });
}
