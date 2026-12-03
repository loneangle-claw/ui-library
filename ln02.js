/* LN-02：章節式 3D 解說短片。直式畫面分三層——上面是章節標頭（進度點、01 / 04、大標、英文小標），
   中間是浮在空中的白色平台與低多邊形方塊，下面一行字幕。每章一個平台：鏡頭橫移到下一個平台 →
   標頭換字 → 道具長出來或掉下來 → 小方塊角色跳過去 → 標籤彈出 → 字幕跟著換（關鍵字上色）。
   自動循環播放（看得到時才跑）；點進度點跳章，示範頁裡點畫面換下一章。
   示範內容是通用的「泡好一壺茶」四個重點。對外只有 lmHTML()、lmTap()、initLms()；外觀在 style.css 的 .lmx。 */
const LM_U = 14, LM_NS = 'http://www.w3.org/2000/svg', LM_VB = [-76, -30, 184, 136];
const lmP = (x, y, z = 0) => [+((x - y) * LM_U * .866).toFixed(1), +((x + y) * LM_U * .5 - z * LM_U).toFixed(1)];
const lmHsl = (c, d = 0) => `hsl(${c[0]} ${c[1]}% ${c[2] - d}%)`;
/* 面的描邊和填色同色、圓角接合，方塊的角就會是鈍的，不必畫圓角 */
const lmPoly = (p, f, cls) => `<polygon${cls ? ` class="${cls}"` : ''} points="${p.map(q => q.join(',')).join(' ')}" fill="${f}" stroke="${f}"/>`;
/* 方塊三個面：頂面原色，左前暗 9%，右前暗 18%。c 可以是 [h,s,l]，也可以是 CSS class 前綴（角色用，顏色跟著 --h） */
function lmBox(x, y, w, d, h, c, z = 0){
  const k = typeof c === 'string', f = n => k ? 'currentColor' : lmHsl(c, n), cl = n => k ? c + n : '';
  return lmPoly([lmP(x, y + d, z + h), lmP(x + w, y + d, z + h), lmP(x + w, y + d, z), lmP(x, y + d, z)], f(9), cl(2))
    + lmPoly([lmP(x + w, y, z + h), lmP(x + w, y + d, z + h), lmP(x + w, y + d, z), lmP(x + w, y, z)], f(18), cl(3))
    + lmPoly([lmP(x, y, z + h), lmP(x + w, y, z + h), lmP(x + w, y + d, z + h), lmP(x, y + d, z + h)], f(0), cl(1));
}
/* 貼在左前面上的字：沿 x 軸方向斜切 */
const lmFace = (x, y, z, t) => { const p = lmP(x, y, z); return `<text class="lmft" transform="matrix(.866 .5 0 1 ${p[0]} ${p[1]})">${t}</text>`; };
/* 躺在地上的大數字 */
const lmFloor = (x, y, t, cls) => { const p = lmP(x, y); return `<text class="lmgn ${cls || ''}" transform="matrix(.866 .5 -.866 .5 ${p[0]} ${p[1]})">${t}</text>`; };
const LM_C = {blue: [212, 58, 66], green: [152, 34, 50], red: [9, 66, 58], sand: [40, 20, 82], amber: [34, 78, 58], white: [48, 30, 97]};
const LM_SLAB = (ox, oy) => lmBox(ox, oy, 8, 5.4, .3, LM_C.white, -.3);
const LM_NEXT = [5.5, -6.5];                        /* 下一個平台在格線上的位移；鏡頭就是沿這個方向移動 */
const lmEase = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const lmBack = t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const LM_BARS = [[1.2, 1.2, 'blue', '70°'], [3, 2, 'green', '85°'], [4.8, 2.9, 'red', '100°']];
/* dim：不是重點的長條改成沙色（用透明度會透出後面的方塊，看起來像玻璃） */
const lmBar = (b, t, dim) => lmBox(b[0], 1, 1.3, 1.3, Math.max(.05, b[1] * t), LM_C[dim ? 'sand' : b[2]]) + (t > .6 ? lmFace(b[0] + .65, 2.3, .3, b[3]) : '');
const lmPick = (w, k) => w.querySelectorAll('[data-bar]').forEach((g, i) => { g.innerHTML = lmBar(LM_BARS[i], 1, i !== k); g.classList.toggle('dim', i !== k); });
const lmTile = (i, on) => lmBox(.6 + i * 1.2, 1.6, 1, 1, .22, on ? LM_C.green : LM_C.sand);
const LM_CH = [
  {t: '水溫要對', en: 'Water temperature', home: [3.1, 3.5, 0], from: [-.6, 3.5, 0],
    svg: () => LM_BARS.map((b, i) => `<g data-bar="${i}">${lmBar(b, 0)}</g>`).join(''),
    play(el, w, at){
      at(350, () => lmCap(el, '第一，<em>水溫</em>要對'));
      LM_BARS.forEach((b, i) => at(600 + i * 120, () => { const g = w.querySelector(`[data-bar="${i}"]`); lmTw(el, 460, t => { g.innerHTML = lmBar(b, lmBack(t)); }); }));
      at(1300, () => lmHop(el, this.home, 2));
      at(2200, () => { lmPick(w, 1);
        lmTag(el, 'a', [3.65, 1.65, 2.75], '綠茶', 'y'); lmCap(el, '綠茶用 <em>85 度</em>'); });
      at(3700, () => { lmPick(w, 2);
        lmTag(el, 'a', [5.45, 1.65, 3.65], '滾水 → <b>會苦</b>', 'k'); lmCap(el, '滾水沖下去<em>會苦</em>'); });
      return 5300;
    }},
  {t: '茶葉先秤', en: 'Weigh the leaves', home: [2.3, 3.7, 0], from: [-.6, 3.7, 0],
    svg: () => lmBox(2.5, .8, 2.8, 2.1, .35, LM_C.sand) + lmBox(2.75, 1.02, 2.3, 1.66, .16, LM_C.white, .35)
      + [[3, 1.25], [3.85, 1.2], [3.4, 1.85]].map((p, i) => `<g class="lmleaf" data-leaf="${i}">${lmBox(p[0], p[1], .55, .55, .5, LM_C.green, .51)}</g>`).join(''),
    play(el, w, at){
      at(350, () => lmCap(el, '第二，茶葉<em>先秤</em>'));
      at(800, () => lmHop(el, this.home, 2));
      [0, 1, 2].forEach(i => at(1700 + i * 520, () => { w.querySelector(`[data-leaf="${i}"]`).classList.add('on'); lmTag(el, 'a', [3.9, 1.85, 1.9], `<b>${i + 1}</b> 公克`, 'y'); }));
      at(2500, () => lmCap(el, '一壺 <em>3 公克</em>'));
      at(3900, () => { lmTag(el, 'b', [6.6, 3.2, 1.2], '憑手感 → <b>每次不同</b>', 'k'); lmCap(el, '憑手感，每次<em>都不一樣</em>'); });
      return 5400;
    }},
  {t: '時間別猜', en: 'Time it', home: [.55, 1.65, .22], from: [-1.2, 1.65, 0],
    svg: () => [0, 1, 2, 3, 4, 5].map(i => `<g data-tile="${i}">${lmTile(i, 0)}</g>`).join('')
      + (() => { const a = lmP(7.85, 1.3), b = lmP(7.85, 1.3, 1.9), c = lmP(7.85, 1.3, 1.35), d = lmP(7.85, 2.1, 1.62);
        return `<g class="lmflag"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>${lmPoly([b, d, c], lmHsl(LM_C.red))}</g>`; })(),
    play(el, w, at){
      at(350, () => lmCap(el, '第三，時間<em>別猜</em>'));
      [0, 1, 2, 3, 4, 5].forEach(i => at(900 + i * 480, () => lmHop(el, [.55 + i * 1.2, 1.65, .22], 1, () => { w.querySelector(`[data-tile="${i}"]`).innerHTML = lmTile(i, 1); })));
      at(1900, () => { lmTag(el, 'a', [3.5, 2.1, 1.9], '還有 <b>60 秒</b>', 'k'); lmCap(el, '泡滿 <em>2 分鐘</em>'); });
      at(2860, () => lmTag(el, 'a', [3.5, 2.1, 1.9], '還有 <b>30 秒</b>', 'k'));
      at(3900, () => { lmTag(el, 'a', [7.2, 2.1, 2.9], '2:00 到了', 'y'); lmCap(el, '時間到，就<em>倒出來</em>'); });
      return 5500;
    }},
  {t: '倒乾淨', en: 'Pour it all out', home: [3.2, 3.6, 0], from: [-.6, 3.6, 0],
    svg: () => lmBox(1.1, .9, 1.7, 1.7, 1.5, LM_C.blue) + lmBox(1.55, 1.35, .8, .8, .22, LM_C.blue, 1.5)
      + lmBox(5.2, 1.3, 1.25, 1.25, .8, LM_C.sand) + `<g class="lmtea">${lmBox(5.38, 1.48, .89, .89, .02, LM_C.amber, .8)}</g><g class="lmdrops"></g>`,
    play(el, w, at){
      at(350, () => lmCap(el, '第四，<em>倒乾淨</em>'));
      at(800, () => lmHop(el, this.home, 2));
      const box = w.querySelector('.lmdrops'), tea = w.querySelector('.lmtea');
      [0, 1, 2, 3, 4, 5].forEach(i => at(1700 + i * 260, () => {
        const g = document.createElementNS(LM_NS, 'g'); g.innerHTML = lmBox(0, 0, .3, .3, .3, LM_C.amber); box.appendChild(g);
        lmTw(el, 520, t => { const e = lmEase(t), p = lmP(2.9 + 2.75 * e, 1.75 + .1 * e, 1.5 - .6 * e + Math.sin(Math.PI * t) * 1.5);
          g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }, () => { g.remove(); tea.style.opacity = Math.min(1, (i + 1) / 6); });
      }));
      at(1900, () => lmTag(el, 'a', [1.95, 1.75, 2.75], '一滴<b>不留</b>', 'k'));
      at(2700, () => lmCap(el, '留在壺裡會<em>變澀</em>'));
      at(3900, () => { lmTag(el, 'b', [5.8, 1.9, 1.8], '完成', 'y'); lmCap(el, '四步，<em>一壺好茶</em>'); lmHop(el, this.home, 1, null, 16); });
      return 5600;
    }}
];
/* 角色：一顆有天線的小方塊，顏色跟著這一款的色相 */
function lmMascot(){
  const eye = u => lmPoly([lmP(u, .9, .78), lmP(u + .13, .9, .78), lmP(u + .13, .9, .5), lmP(u, .9, .5)], '#1b1b1d');
  const a = lmP(.55, .45, .97), b = lmP(.55, .45, 1.62);
  return `<g class="lmm"><ellipse class="lmsh" cx="${lmP(.55, .45)[0]}" cy="${lmP(.55, .45)[1] + 1}" rx="12" ry="5.6"/><g class="lmb">`
    + lmBox(.12, .6, .26, .26, .14, 'lmc') + lmBox(.72, .6, .26, .26, .14, 'lmc') + lmBox(0, 0, 1.1, .9, .85, 'lmc', .12)
    + eye(.26) + eye(.7) + `<line class="lman" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><circle class="lmab" cx="${b[0]}" cy="${b[1]}" r="2.2"/></g></g>`;
}
function lmWorld(i){
  const n = LM_CH.length, num = k => String((k + n) % n + 1).padStart(2, '0'), [dx, dy] = LM_NEXT;
  return `<g class="lmfar">${LM_SLAB(dx, dy)}${lmFloor(dx + 3.2, dy + 7.5, num(i + 1))}${LM_SLAB(-dx, -dy)}</g>`
    + lmFloor(3.2, 7.5, num(i), 'cur')
    + lmPoly([lmP(0, 0, -1), lmP(8, 0, -1), lmP(8, 5.4, -1), lmP(0, 5.4, -1)], 'rgba(70,60,40,.1)')
    + LM_SLAB(0, 0) + LM_CH[i].svg() + lmMascot();
}
function lmHTML(name){
  const n = LM_CH.length;
  return `<div class="lmx" role="group" aria-label="${name}示範">
    <div class="lmhd"><div class="lmdots" role="tablist" aria-label="章節">${LM_CH.map((c, i) => `<button type="button" class="lmd" role="tab" data-lm="${i}" aria-label="第 ${i + 1} 章：${c.t}"></button>`).join('')}</div>
      <div class="lmtt"><small class="lmno"></small><b class="lmti"></b><i class="lmen"></i></div></div>
    <div class="lmst"><svg viewBox="${LM_VB.join(' ')}" aria-hidden="true"></svg><div class="lmtags"></div></div>
    <p class="lmcap" aria-live="off"><span></span></p>
    <span class="lmof">共 ${n} 章 ・ 自動播放</span>
  </div>`;
}
/* 逐格補間。每個示範用 _run 編號，換章時作廢還沒跑完的動畫 */
function lmTw(el, ms, fn, done){
  const run = el._run, t0 = performance.now();
  const f = now => { if (el._run !== run || !el.isConnected) return; const t = Math.min(1, Math.max(0, (now - t0) / ms)); fn(t); if (t < 1) requestAnimationFrame(f); else if (done) done(); };
  requestAnimationFrame(f);
}
function lmPut(el, pos, lift){
  const m = el._m; if (!m) return; const p = lmP(pos[0], pos[1], pos[2] || 0);
  m.setAttribute('transform', `translate(${p[0]} ${p[1]})`);
  m.querySelector('.lmb').setAttribute('transform', `translate(0 ${-(lift || 0)})`);
  m.querySelector('.lmsh').setAttribute('opacity', (1 - Math.min(.6, (lift || 0) / 22)).toFixed(2));
}
/* 跳過去：位置線性移動、高度走半個正弦；hops 是分幾跳 */
function lmHop(el, to, hops, done, high){
  const from = el._pos.slice(), n = hops || 1;
  lmTw(el, 340 * n, t => {
    const e = lmEase(t), q = from.map((v, k) => v + ((to[k] || 0) - (v || 0)) * e);
    lmPut(el, q, Math.abs(Math.sin(Math.PI * t * n)) * (high || 9));
  }, () => { el._pos = to.slice(); lmPut(el, to, 0); if (done) done(); });
}
function lmCap(el, html){
  const s = el.querySelector('.lmcap span'); s.innerHTML = html; s.classList.remove('in'); void s.offsetWidth; s.classList.add('in');
}
/* 標籤是蓋在場景上的 HTML，位置由等角座標換算成百分比；同一個 key 會原地換字 */
function lmTag(el, key, pos, html, cls){
  const box = el.querySelector('.lmtags'), p = lmP(pos[0], pos[1], pos[2] || 0);
  let t = box.querySelector(`[data-k="${key}"]`);
  if (!t) { t = document.createElement('span'); t.dataset.k = key; box.appendChild(t); }
  t.className = 'lmtg ' + cls; t.innerHTML = html;
  const x = Math.min(84, Math.max(16, (p[0] - LM_VB[0]) / LM_VB[2] * 100));
  t.style.left = x + '%'; t.style.top = ((p[1] - LM_VB[1]) / LM_VB[3] * 100) + '%';
  void t.offsetWidth; t.classList.add('in');
}
function lmGo(el, i, quiet){
  const n = LM_CH.length; i = (i + n) % n;
  const run = el._run = (el._run || 0) + 1, ch = LM_CH[i], svg = el.querySelector('svg'), first = el._i == null;
  const back = !first && !quiet && i < el._i, [vx, vy] = lmP(LM_NEXT[0], LM_NEXT[1]), s = back ? -1 : 1;
  el._i = i; clearTimeout(el._next);
  /* 鏡頭：舊平台往反方向退出，新平台從下一格的位置進來 */
  svg.querySelectorAll('.lmw').forEach(o => { if (first || quiet) return o.remove(); o.classList.remove('in'); o.classList.add('out'); o.style.setProperty('--tx', -s * vx + 'px'); o.style.setProperty('--ty', -s * vy + 'px'); setTimeout(() => o.remove(), 720); });
  const w = document.createElementNS(LM_NS, 'g'); w.setAttribute('class', 'lmw' + (first || quiet ? '' : ' in'));
  w.style.setProperty('--tx', s * vx + 'px'); w.style.setProperty('--ty', s * vy + 'px');
  w.innerHTML = lmWorld(i); svg.appendChild(w);
  el._m = w.querySelector('.lmm'); el._pos = (quiet ? ch.home : ch.from).slice(); lmPut(el, el._pos, 0);
  el.querySelector('.lmtags').innerHTML = '';
  el.querySelectorAll('.lmd').forEach((d, k) => { d.setAttribute('aria-selected', k === i); d.classList.toggle('done', k < i); });
  const hd = el.querySelector('.lmtt');
  hd.querySelector('.lmno').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
  hd.querySelector('.lmti').textContent = ch.t; hd.querySelector('.lmen').textContent = ch.en;
  hd.classList.remove('in'); void hd.offsetWidth; if (!quiet) hd.classList.add('in');
  if (quiet) {                                   /* 靜態（減少動態效果時）：直接擺出這一章做完的樣子 */
    lmCap(el, `第${'一二三四'[i]}，<em>${ch.t}</em>`);
    w.querySelectorAll('[data-bar]').forEach((g, k) => { g.innerHTML = lmBar(LM_BARS[k], 1); });
    return;
  }
  const at = (ms, fn) => setTimeout(() => { if (el._run === run && el.isConnected) fn(); }, ms);
  const dur = ch.play(el, w, at);
  const wait = () => { if (el._run !== run || !el.isConnected) return; if (el._vis === false || document.hidden) { el._next = setTimeout(wait, 600); return; } lmGo(el, i + 1); };
  el._next = setTimeout(wait, dur);
}
/* 回傳 true 表示點到的是示範裡的控制項（不要進示範頁） */
function lmTap(ev){
  const x = ev.target.closest('.lmx'); if (!x) return false;
  const d = ev.target.closest('.lmd');
  if (d) { lmGo(x, +d.dataset.lm); return true; }
  if (x.closest('.pv.big') && ev.target.closest('.lmst')) { lmGo(x, (x._i || 0) + 1); return true; }
  return false;
}
let lmIO = null;
function initLms(){
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!lmIO && 'IntersectionObserver' in window) lmIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .35});
  document.querySelectorAll('.lmx:not([data-on])').forEach(el => {
    el.dataset.on = '1'; if (lmIO) lmIO.observe(el);
    lmGo(el, 0, still);
  });
}
