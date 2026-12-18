/* DB-14 Clinova 診所病患管理（病患列表 → 個人頁＋AI 看診準備一鍵預約）
   淺灰底＋左上薄荷綠光暈；頂列黑色膠囊導覽（白色滑動選中塊）。
   Patients：分頁籤（All／Seen today／Admitted／Follow-up due／Outreach，切換時列逐列模糊淡入）、可搜尋、可依 Next visit／Name 排序（FLIP 換位）、狀態膠囊八色。
   點病患：列表模糊淡出 → 個人頁卡片「骨架→模糊→清晰」交錯浮現；Today's visit 四段進度條依序畫出、三個數字從 0 跳到值；
   Visit prep（AI）三條逐條出現、第三條逐字打出帶游標，按 Book Jan 13 → 變 ✓ Booked、該條轉薄荷底、底部黑色提示、左欄 Upcoming 由 Proposed 變 Booked；
   Reveal contact details 要先選存取理由才揭露（記入稽核）；Latest vitals 長條滑過出現虛線＋圓環＋深色提示；Visit history 四個分頁換表。
   設計尺寸 1280×820，以 --s 等比縮放；手機可按「放大」左右拖曳。對外：mzHTML(name)、initMzs()。外觀在 style.css 的 .mzx。 */
const MZ = {W: 1280, H: 820};
const mzS = (d, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const MZ_I = {
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.5 14.3c1.7.6 2.8 2.2 3 4.7"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 16.8h.01M12 16.8h.01" stroke-width="2"/>',
  flow: '<path d="M7 4v5a5 5 0 0 0 10 0V4"/><path d="M12 14v2.5a3.5 3.5 0 0 0 7 0V15"/><circle cx="19" cy="13.2" r="1.8"/><path d="M5.5 4h3M15.5 4h3"/>',
  bill: '<path d="M6 3.5h12v17l-2.2-1.4-1.9 1.4-1.9-1.4-1.9 1.4-1.9-1.4L6 20.5z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
  rep: '<path d="M4 20h16M6.5 20V10M10.5 20V6M14.5 20v-7M18.5 20V9"/>', more: '<circle cx="5.5" cy="12" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="18.5" cy="12" r=".9"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>', search: '<circle cx="11" cy="11" r="6.3"/><path d="m16 16 4 4"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5zM10 20.5a2.2 2.2 0 0 0 4 0"/>', spark: '<path d="M12 3.5l1.7 5.3 5.3 1.7-5.3 1.7L12 17.5l-1.7-5.3L5 10.5l5.3-1.7zM18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  slid: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', down: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  sort: '<path d="M4 6h9M4 12h6M4 18h3M17 5v14M14 16l3 3 3-3"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>', eye: '<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
  eyeoff: '<path d="M4 4l16 16M10.6 6.1A9.8 9.8 0 0 1 12 6c5.8 0 9.2 6 9.2 6a15.6 15.6 0 0 1-2.6 3.3M6.4 7.6A15 15 0 0 0 2.8 12s3.4 6 9.2 6a9.4 9.4 0 0 0 4-.9M9.9 10a2.6 2.6 0 0 0 3.8 3.6"/>',
  shield: '<path d="M12 3.5 5 6.2v5.3c0 4.4 3 7.8 7 9 4-1.2 7-4.6 7-9V6.2z"/>', cake: '<path d="M4.5 20h15v-6.5a2 2 0 0 0-2-2h-11a2 2 0 0 0-2 2zM4.5 15.5c1.8 1.3 3.6 1.3 5 0 1.4 1.3 3.6 1.3 5 0 1.4 1.3 3.2 1.3 5 0M12 11.5V8M12 5.6c.8-.8.8-1.6 0-2.4-.8.8-.8 1.6 0 2.4z"/>',
  phone: '<path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z"/>', lang: '<path d="M4 6h9M8.5 4v2M6 6c.6 3.2 2.6 5.8 5.5 7.2M11 6c-.7 3.6-3 6.4-6.5 8"/><path d="m12.5 20 3.5-8.5 3.5 8.5M13.7 17.2h4.6"/>',
  steth: '<path d="M6 3.5v5a4.5 4.5 0 0 0 9 0v-5"/><path d="M10.5 13v2.5a4 4 0 0 0 8 0v-2"/><circle cx="18.5" cy="11.5" r="2"/><path d="M4.8 3.5h2.4M13.8 3.5h2.4"/>', cov: '<path d="M12 3.5 5 6.2v5.3c0 4.4 3 7.8 7 9 4-1.2 7-4.6 7-9V6.2z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', dol: '<circle cx="12" cy="12" r="8"/><path d="M14.6 9.3c-.4-.9-1.4-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1 1.6 2.6 2c1.6.4 2.8.9 2.8 2.1s-1.2 2.1-2.8 2.1c-1.3 0-2.4-.6-2.8-1.6M12 6.5v1.4M12 16.1v1.4"/>',
  chk: '<circle cx="12" cy="12" r="8.2"/><path d="m8.4 12.2 2.5 2.5 4.8-5"/>', tick: '<path d="m5.5 12.5 4.2 4.2L18.5 8"/>', drop: '<path d="M12 3.8s-6 6.4-6 10.6a6 6 0 0 0 12 0C18 10.2 12 3.8 12 3.8z"/><path d="M9.2 14.6h1.6l1-2 1.4 3.6.9-1.6h1.6"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/>', lung: '<path d="M12 4v7M12 11c-1.2 1-2 1.3-3 1.3M12 11c1.2 1 2 1.3 3 1.3"/><path d="M8.5 7.5C6 8 4 12.5 4 16.5c0 2 1.2 3 3 2.6 2-.5 2.8-1.4 2.8-3.4V9c0-1-.4-1.6-1.3-1.5zM15.5 7.5C18 8 20 12.5 20 16.5c0 2-1.2 3-3 2.6-2-.5-2.8-1.4-2.8-3.4V9c0-1 .4-1.6 1.3-1.5z"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 9.5a5 5 0 0 1 7 0l-2 2.2a2 2 0 0 0-3 0z"/>', doc: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/>', x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  chevR: '<path d="m10 7 5 5-5 5"/>', chevL: '<path d="m14 7-5 5 5 5"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'
};
const mzI = (k, w) => mzS(MZ_I[k], w);
/* 寫實風頭像：柔光底、膚色、髮型、上衣（醫師為白袍＋聽診器） */
const MZ_F = {
  me: {s: '#c98d6a', h: '#24170f', st: 0, c: '#3b5a7a', bg: ['#f3d8c6', '#d9b6a2']},
  mc: {s: '#f1cdb4', h: '#d9d6d2', st: 3, c: '#7d9bb8', bg: ['#e8eef4', '#cfd9e3']},
  jw: {s: '#e9bf9e', h: '#6b4a2f', st: 0, c: '#556a52', bg: ['#e6ece2', '#cdd8c6']}, rc: {s: '#e8c3a0', h: '#b9b5b1', st: 5, c: '#4d4d57', bg: ['#e9e7ef', '#d0cdd9']},
  sa: {s: '#d9a57f', h: '#3a2418', st: 2, c: '#b5546a', bg: ['#f4e0e3', '#e2c3c9']}, do: {s: '#8a5a3c', h: '#161210', st: 0, c: '#30455c', bg: ['#dfe6ee', '#c4cfdc']},
  ap: {s: '#bd8460', h: '#1c1410', st: 2, c: '#6f5aa8', bg: ['#ebe5f5', '#d5cbea']}, tr: {s: '#c99572', h: '#2a1d16', st: 4, c: '#7a5b3a', bg: ['#efe5da', '#dccdbc']},
  ln: {s: '#f3d2b8', h: '#c79a5b', st: 0, c: '#e08a3c', bg: ['#fbeedd', '#f0d9bd']}, lh: {s: '#efcdb4', h: '#e6e3df', st: 3, c: '#9a6d8f', bg: ['#f2e6ef', '#dfcde0']},
  gk: {s: '#efd0b5', h: '#151215', st: 2, c: '#4f8a83', bg: ['#e0efed', '#c5dfdb']},
  pr: {s: '#a8704f', h: '#120d0b', st: 1, d: 1, bg: ['#e3efe8', '#c8ded2']}, mb: {s: '#6e4430', h: '#141010', st: 0, d: 1, bg: ['#e2e8ef', '#c8d2df']},
  dw: {s: '#efc9ab', h: '#8f8a86', st: 5, d: 1, bg: ['#ebebef', '#d4d4dc']}, er: {s: '#e2b48f', h: '#4a2c1c', st: 2, d: 1, bg: ['#f2e6dc', '#e0cdbd']},
  oh: {s: '#c8946d', h: '#1d1612', st: 4, d: 1, bg: ['#ece7df', '#d8cfc2']}, hk: {s: '#f0d0b4', h: '#141215', st: 1, d: 1, bg: ['#eee4ec', '#dacbd7']},
  jc: {s: '#ecc4a3', h: '#5b3e28', st: 0, d: 1, bg: ['#e4ebf0', '#cbd6de']}, sm: {s: '#f3d3ba', h: '#d6b06c', st: 2, d: 1, bg: ['#f6ecd9', '#e7d6b6']},
  ab: {s: '#d8a47e', h: '#2b1b12', st: 1, c: '#3f7d6a', bg: ['#e1efe9', '#c7ddd3']}, tl: {s: '#efcaa8', h: '#1f1a17', st: 0, c: '#5c6f8a', bg: ['#e4e9f1', '#cad3e1']}
};
let mzUid = 0;
function mzAv(k, cls){
  const f = MZ_F[k] || MZ_F.mc, u = 'mzg' + (++mzUid), dk = '#2b2420';
  const back = f.st === 2 ? `<path d="M10.5 17c-.6 7 .2 14 1.5 19h16c1.3-5 2.1-12 1.5-19-1.5-6-4.6-8.5-9.5-8.5s-8 2.5-9.5 8.5z" fill="${f.h}"/>` : f.st === 1 ? `<circle cx="20" cy="8.2" r="3.6" fill="${f.h}"/>` : f.st === 3 ? `<path d="M11.4 17.6c-.8 4.4-.4 7.6.9 9.6h15.4c1.3-2 1.7-5.2.9-9.6-1-5.2-4-7.8-8.6-7.8s-7.6 2.6-8.6 7.8z" fill="${f.h}"/>` : '';
  const top = [
    `<path d="M13.2 17.2c-.3-5 2.4-7.6 6.8-7.6s7.1 2.6 6.8 7.6c-.8-2-2-3.1-3.6-3.6-2 .8-4.6 1-7.3.6-1.2.7-2.1 1.7-2.7 3z" fill="${f.h}"/>`,
    `<path d="M13.3 18c-.4-5.2 2.5-8.2 6.7-8.2s7.1 3 6.7 8.2c-1.1-2.6-3-4.2-6.7-4.6-3.7.4-5.6 2-6.7 4.6z" fill="${f.h}"/>`,
    `<path d="M13 19.5c-.6-5.8 2.4-9.6 7-9.6s7.6 3.8 7 9.6c-.9-3.4-2.6-5.4-5.2-6-1.9 1.3-4.6 2.1-7.6 2.2-.6 1-1 2.3-1.2 3.8z" fill="${f.h}"/>`,
    `<path d="M12.8 19c-.5-5.6 2.6-9 7.2-9s7.7 3.4 7.2 9c-.6-2.2-1.6-3.8-3-4.6-2.6.6-5.6.6-8.4-.2-1.4.9-2.4 2.6-3 4.8z" fill="${f.h}"/>`,
    `<path d="M13.3 17.4c-.2-4.9 2.5-7.6 6.7-7.6s6.9 2.7 6.7 7.6c-.9-1.8-2.1-2.9-3.7-3.3-2.1.6-4.3.6-6.3 0-1.4.6-2.6 1.7-3.4 3.3z" fill="${f.h}"/><path d="M14.2 21.5c.4 3.8 2.6 6 5.8 6s5.4-2.2 5.8-6c-1.2 1.4-3 1.6-5.8 1.6s-4.6-.2-5.8-1.6z" fill="${f.h}" opacity=".92"/>`,
    `<path d="M13.6 16.4c.4-4 2.9-6.2 6.4-6.2s6 2.2 6.4 6.2c-1.4-1.3-2.4-1.8-3.4-2-1.9.5-4.2.5-6 0-1.2.3-2.3.9-3.4 2z" fill="${f.h}" opacity=".85"/>`
  ][f.st];
  const body = f.d
    ? `<path d="M4 41c1.2-7.4 6.4-11.6 16-11.6S34.8 33.6 36 41z" fill="#f7f8f9"/><path d="M16.4 29.8 20 35l3.6-5.2" fill="none" stroke="#d6dadf" stroke-width="1"/><path d="M15.2 30 20 40l4.8-10" fill="#8fb7c9" opacity=".55"/><path d="M13.6 31.4c-.6 3 .2 5.2 2.4 6.4M26.4 31.4c.6 3-.2 5.2-2.4 6.4" fill="none" stroke="#3b3f46" stroke-width=".9"/><circle cx="16.1" cy="37.9" r=".9" fill="#3b3f46"/>`
    : `<path d="M4 41c1.2-7.4 6.4-11.6 16-11.6S34.8 33.6 36 41z" fill="${f.c}"/><path d="M16.4 29.8c1 1.6 2.2 2.4 3.6 2.4s2.6-.8 3.6-2.4" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="1"/>`;
  return `<i class="mzav ${cls || ''}"><svg viewBox="4 3.5 32 32"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f.bg[0]}"/><stop offset="1" stop-color="${f.bg[1]}"/></linearGradient></defs><rect width="40" height="40" fill="url(#${u})"/>${back}${body}<path d="M17.6 25.5h4.8v4.6c-1.4 1.2-3.4 1.2-4.8 0z" fill="${f.s}" style="filter:brightness(.9)"/><ellipse cx="20" cy="19.4" rx="6.1" ry="7.2" fill="${f.s}"/><ellipse cx="13.9" cy="20" rx="1" ry="1.5" fill="${f.s}"/><ellipse cx="26.1" cy="20" rx="1" ry="1.5" fill="${f.s}"/>${top}<path d="M16.7 18.3q1-.6 2 0M21.3 18.3q1-.6 2 0" stroke="${dk}" stroke-width=".55" fill="none" opacity=".7"/><circle cx="17.7" cy="19.7" r=".62" fill="${dk}"/><circle cx="22.3" cy="19.7" r=".62" fill="${dk}"/><path d="M20 20.2v2.3l-.7.4" stroke="rgba(0,0,0,.18)" stroke-width=".55" fill="none"/><path d="M18.4 24.1q1.6.9 3.2 0" stroke="#8a4b3c" stroke-width=".7" fill="none" stroke-linecap="round"/><ellipse cx="16.4" cy="22.6" rx="1.2" ry=".6" fill="#e58a7a" opacity=".22"/><ellipse cx="23.6" cy="22.6" rx="1.2" ry=".6" fill="#e58a7a" opacity=".22"/></svg></i>`;
}
/* ---------- 資料 ---------- */
const MZ_ST = {vis: ['In visit', 'g'], chk: ['Checked in', 'b'], res: ['Results pending', 'i'], up: ['Upcoming', 'n'], auth: ['Auth pending', 'a'], sch: ['Scheduled', 'n'], adm: ['Admitted', 'k'], due: ['Follow-up due', 'r'], out: ['Outreach', 'p']};
const mzT = c => 't' + c;
const MZ_ROWS = [
  ['mc', 'Margaret Collins', '4821', 68, 'F', 'Cardiology', 'pr', 'Dr Priya Raman', 'Lakeside', 'Today, 2:30 PM', 'Follow-up', 'Medicare', 'vis', 1430, 'today'],
  ['jw', 'James Whitfield', '7730', 54, 'M', 'Orthopedics', 'mb', 'Dr Marcus Bell', 'Northstar MC', 'Today, 3:15 PM', 'Post-op check', 'BCBS IL', 'chk', 1515, 'today'],
  ['rc', 'Robert Chen', '5512', 72, 'M', 'Neurology', 'dw', 'Dr Daniel Weiss', 'Northstar MC', 'Today, 1:45 PM', 'Consult', 'UnitedHealthcare', 'res', 1345, 'today'],
  ['sa', 'Sofia Alvarez', '1094', 41, 'F', 'Internal Medicine', 'er', 'Dr Elena Ruiz', 'Westbrook', 'Today, 4:00 PM', 'Annual physical', 'Aetna', 'up', 1600, 'today'],
  ['do', 'Daniel Okafor', '9021', 59, 'M', 'Gastroenterology', 'oh', 'Dr Omar Haddad', 'Northstar MC', 'Dec 17, 8:00 AM', 'Procedure', 'Medicare', 'auth', 2800, 'due'],
  ['ap', 'Aisha Patel', '3368', 36, 'F', 'Dermatology', 'hk', 'Dr Hannah Kim', 'Lakeside', 'Dec 18, 9:30 AM', 'Procedure', 'Cigna', 'sch', 3930, ''],
  ['tr', 'Thomas Reyes', '4802', 63, 'M', 'General Surgery', 'jc', 'Dr James Carter', 'Northstar MC', 'Bed N-412', 'Inpatient, day 3', 'BCBS IL', 'adm', 100, 'adm'],
  ['ln', 'Liam Novak', '2247', 7, 'M', 'Pediatrics', 'sm', 'Dr Sarah Mitchell', 'Westbrook', 'Dec 19, 10:15 AM', 'Well child', 'IL Medicaid', 'sch', 5015, ''],
  ['lh', 'Linda Harper', '6630', 77, 'F', 'Cardiology', 'pr', 'Dr Priya Raman', 'Lakeside', 'Due since Dec 2', 'Follow-up overdue', 'Medicare', 'due', 50, 'due'],
  ['gk', 'Grace Kim', '7715', 29, 'F', 'OB/GYN', 'hk', 'Dr Hannah Kim', 'Westbrook', 'Not booked', 'Screening reminder', 'Aetna', 'out', 9000, 'out']
];
const MZ_TABS = [['all', 'All patients', '18,500'], ['today', 'Seen today', '62'], ['adm', 'Admitted', '116'], ['due', 'Follow-up due', '214'], ['out', 'Outreach', '38']];
const MZ_NAV = [['grid', 'Overview'], ['users', 'Patients'], ['cal', 'Schedule'], ['flow', 'Patient flow'], ['bill', 'Billing'], ['rep', 'Reports'], ['more', 'More']];
const MZ_HIST = {
  visits: [['Date', 'Visit', 'Location', 'Wait', 'Billing'], [
    ['Dec 16, today', 'Cardiology follow-up', 'Dr Priya Raman', 'Lakeside', '17 min', 'Open', 'a'], ['Dec 2', 'Cardiology follow-up', 'Dr Priya Raman', 'Lakeside', '12 min', 'Paid', 'g'],
    ['Nov 18', 'Echocardiogram', 'Diagnostics', 'Northstar MC', '9 min', 'Paid', 'g'], ['Oct 21', 'Annual physical', 'Dr Elena Ruiz', 'Westbrook', '21 min', 'Paid', 'g'],
    ['Sep 9', 'ECG', 'Diagnostics', 'Northstar MC', '6 min', 'Paid', 'g'], ['Jul 15', 'Cardiology consult', 'Dr Priya Raman', 'Lakeside', '14 min', 'Paid', 'g']]],
  results: [['Date', 'Test', 'Value', 'Ordered by', 'Flag'], [
    ['Dec 2', 'Lipid panel', 'LDL cholesterol', '128 mg/dL', 'Dr Raman', 'High', 'a'], ['Dec 2', 'Basic metabolic panel', '8 markers', 'In range', 'Dr Raman', 'Normal', 'g'],
    ['Nov 18', 'Echocardiogram', 'Ejection fraction', '58%', 'Dr Raman', 'Normal', 'g'], ['Oct 21', 'HbA1c', 'Glucose control', '5.6%', 'Dr Ruiz', 'Normal', 'g'],
    ['Sep 9', 'ECG', '12-lead', 'Sinus rhythm', 'Dr Raman', 'Normal', 'g'], ['Jul 15', 'Troponin I', 'Cardiac marker', '<0.01 ng/mL', 'Dr Raman', 'Normal', 'g']]],
  billing: [['Date', 'Item', 'Claim', 'Patient', 'Status'], [
    ['Dec 16', 'Office visit, est. 99214', 'Medicare', '$40.00', 'Copay $40', 'Open', 'a'], ['Dec 2', 'Office visit, est. 99214', 'Medicare', '$0.00', 'Paid by plan', 'Paid', 'g'],
    ['Nov 18', 'Echocardiogram 93306', 'Medicare', '$85.00', 'Coinsurance', 'Paid', 'g'], ['Oct 21', 'Annual wellness G0439', 'Medicare', '$0.00', 'Preventive', 'Paid', 'g'],
    ['Sep 9', 'ECG 93000', 'Medicare', '$12.40', 'Coinsurance', 'Paid', 'g'], ['Jul 15', 'New patient 99204', 'Medicare', '$172.60', 'Deductible', 'Paid', 'g']]],
  docs: [['Date', 'Document', 'Type', 'Size', 'Status'], [
    ['Dec 16', 'Visit summary draft', 'Clinical note', 'Note', '—', 'Draft', 'a'], ['Dec 12', 'Prior auth, echo', 'Medicare approval', 'Auth', '84 KB', 'Signed', 'g'],
    ['Dec 2', 'Visit summary', 'Clinical note', 'Note', '42 KB', 'Signed', 'g'], ['Nov 18', 'Echo report', 'Diagnostics', 'Report', '1.2 MB', 'Signed', 'g'],
    ['Oct 21', 'HIPAA consent', 'Patient form', 'Form', '210 KB', 'Signed', 'g'], ['Jul 15', 'Intake packet', 'Patient form', 'Form', '640 KB', 'Signed', 'g']]]
};
const MZ_VIT = [['Jul', 138, 'Systolic at check-in'], ['Sep', 135, 'Systolic at check-in'], ['Oct', 134, 'Systolic at check-in'], ['Dec 2', 131, 'Last visit'], ['Today', 132, 'Recorded at 2:12 PM']];
const MZ_PREP = ['Collect the $40 copay at checkout.', 'Echo on Dec 30 has Medicare prior auth, approved Dec 12.', '{dr} asked for a 4 week follow-up. Jan 13, 10:30 AM is open.'];

function mzPill(k, txt){ const s = MZ_ST[k]; return `<span class="mzpl ${mzT(s ? s[1] : k)}"><i></i>${txt || s[0]}</span>`; }
function mzRow(r, i){
  const [fk, nm, mrn, age, sex, dep, dk, dr, loc, nv, nv2, cov, st] = r;
  return `<div class="mzrw" data-a="open" data-i="${i}"><span class="mzcb" data-a="cb"></span><span class="mzpt"><b>${nm}</b><small>MRN ••${mrn}</small></span><span>${age} · ${sex}</span><span>${dep}</span><span class="mzdr">${mzAv(dk)}<b>${dr}</b></span><span>${loc}</span><span class="mznv"><b>${nv}</b><small>${nv2}</small></span><span>${cov}</span><span>${mzPill(st)}</span><span class="mzdots">${mzI('more', 2.4)}</span></div>`;
}
function mzList(){
  return `<div class="mzv mzlist">
<div class="mzph"><div><h2>Patients</h2><p>18,500 active patients across Northstar, Lakeside and Westbrook</p></div>
<label class="mzsr">${mzI('search')}<span class="mzin"><input type="text" placeholder="Search by name or MRN" aria-label="Search patients" enterkeyhint="search"></span><kbd>⌘K</kbd></label>
<button class="mzbt" data-a="toast" data-m="Filters: location, department, coverage">${mzI('slid')}Filters</button><button class="mzbt" data-a="toast" data-m="Exported 18,500 rows to CSV">${mzI('down')}Export</button><button class="mzbt dk" data-a="toast" data-m="New patient intake opened">${mzI('plus', 2)}Add patient</button></div>
<div class="mzpan"><div class="mzpt2"><div class="mzseg">${MZ_TABS.map(([k, n, c], i) => `<button data-a="ltab" data-t="${k}" class="${i ? '' : 'on'}">${n} · ${c}</button>`).join('')}<i class="mzsegi"></i></div>
<small class="mzsby">Sorted by</small><button class="mzsort" data-a="sort">${mzI('sort')}<b>Next visit</b></button></div>
<div class="mzth"><span class="mzcb" data-a="cball"></span><span>Patient</span><span>Age · Sex</span><span>Department</span><span>Care team</span><span>Location</span><span>Next visit</span><span>Coverage</span><span>Status</span><span class="mzgear">${mzI('gear')}</span></div>
<div class="mzrows"></div><div class="mzempty">No patients match. Try a name or the last digits of an MRN.</div>
<div class="mzft"><small class="mzcnt">Showing 1–10 of 18,500</small><span class="mzpgn"><button>${mzI('chevL', 2)}</button><button class="on">1</button><button>2</button><button>3</button><em>…</em><button>1,850</button><button>${mzI('chevR', 2)}</button></span></div></div></div>`;
}
function mzProfile(r){
  const [fk, nm, mrn, age, sex, dep, dk, dr, loc, nv, nv2, cov] = r, sx = sex === 'F' ? 'Female' : 'Male';
  const drL = 'Dr ' + dr.split(' ').pop();
  const rows = [['cake', 'Date of birth', `<span class="mzhid">••/••/${2026 - age - 0}</span><span class="mzrev">03/14/${2026 - age}</span>`], ['phone', 'Phone', `<span class="mzhid">(312) •••-4419</span><span class="mzrev">(312) 555-4419</span>`], ['lang', 'Language', 'English'], ['steth', 'Primary doctor', dr], ['cov', 'Coverage', cov + ', active'], ['cal', 'Last visit', 'Dec 2, 2026']];
    return `<div class="mzv mzprof">
<div class="mzcols">
<div class="mzcol">
<section class="mzcd mzpc"><div class="mzpch">${mzAv(fk, 'lg')}<div><b>${nm}</b><small>${age} · ${sx} · MRN ••${mrn}</small></div></div>
<div class="mzchips"><span class="tg"><i></i>In visit</span><span>${loc}</span><span>${cov.split(' ')[0]}</span></div>
<div class="mzkv">${rows.map(([ic, k, v]) => `<div>${mzI(ic)}<span>${k}</span><b>${v}</b></div>`).join('')}</div>
<button class="mzreveal" data-a="reveal">${mzI('eye')}<span>Reveal contact details</span></button>
<div class="mzreason"><div><small>Why do you need access?</small><span><button data-a="why" data-w="Scheduling">Scheduling</button><button data-a="why" data-w="Care coordination">Care coordination</button><button data-a="why" data-w="Billing">Billing</button></span></div></div>
<p class="mzaud">${mzI('shield')}<span>Needs an access reason. Logged to the audit trail.</span></p></section>
<section class="mzcd mzup"><h4>Upcoming</h4><small>2 appointments booked</small>
<div class="mzap"><span class="mzdt"><small>DEC</small><b>30</b></span><div><b>Echocardiogram</b><small>9:00 AM · Northstar MC</small></div><em class="tg">Auth approved</em></div>
<div class="mzap fu"><span class="mzdt"><small>JAN</small><b>13</b></span><div><b>${dep === 'Cardiology' ? 'Cardiology' : dep} follow-up</b><small>10:30 AM · ${loc}</small></div><em class="tn">Proposed</em></div></section>
<section class="mzcd mzct"><h4>Care team</h4>
<div>${mzAv(dk)}<span><b>${dr}</b><small>${dep} · Primary</small></span></div><div>${mzAv('ab')}<span><b>Ana Brooks, RN</b><small>Care coordinator</small></span></div><div>${mzAv('tl')}<span><b>Tom Lee</b><small>Billing · Patient accounts</small></span></div></section>
</div>
<div class="mzcol">
<section class="mzcd mztv"><div class="mzcdh"><div><h4>Today's visit</h4><small>${dep === 'Cardiology' ? 'Cardiology' : dep} follow-up · ${loc} · Room C-206</small></div><span class="mzpl tg"><i></i>In visit</span></div>
<div class="mzsteps">${[['Checked in', '2:04 PM', 'd'], ['Vitals', '2:12 PM', 'd'], ['With ' + drL, 'Since 2:21 PM', 'c'], ['Checkout', 'Next', '']].map(([a, b, c], i) => `<div class="mzsp ${c}" style="--i:${i}"><i><u></u></i><b>${a}</b><small>${b}</small></div>`).join('')}</div>
<div class="mzst3"><div>${mzI('clock')}<small>Wait before visit</small><b><span data-n="17">0</span> min</b><em>Clinic average 17 min</em></div><div>${mzI('steth')}<small>Time with doctor</small><b><span data-n="24">0</span> min</b><em>Booked for 30 min</em></div><div class="cp">${mzI('dol')}<small>Copay due</small><b>$<span data-n="40">0</span></b><em>Not collected yet</em></div></div></section>
<section class="mzcd mzvh"><div class="mzcdh"><div><h4>Visit history</h4><small>Last 12 months · 9 visits</small></div><span class="mzseg sm">${[['visits', 'Visits'], ['results', 'Results'], ['billing', 'Billing'], ['docs', 'Documents']].map(([k, n], i) => `<button data-a="htab" data-t="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}<i class="mzsegi"></i></span></div>
<div class="mzht">${mzHist('visits')}</div>
<div class="mzhf"><span><small>Billed, 12 months</small><b>$4,860</b></span><span><small>Patient paid</small><b>$310</b></span><span><small>Open balance</small><b>$40</b></span><button data-a="toast" data-m="Opening all 9 visits">View all visits</button></div></section>
</div>
<div class="mzcol">
<section class="mzcd mzprep"><div class="mzcdh"><i class="mzai">${mzI('spark', 1.8)}</i><div><h4>Visit prep</h4><small>Clinova AI · updated 2 min ago</small></div><span class="mzpl tg sq">3 items</span></div>
<ul>${MZ_PREP.map((t, i) => `<li data-i="${i}">${mzI('chk', 1.6)}<span>${i < 2 ? t : ''}</span></li>`).join('')}</ul>
<div class="mzpa"><button class="mzbook" data-a="book">${mzI('cal')}<span>Book Jan 13</span></button><button class="mzdis" data-a="dismiss">Dismiss</button></div>
<p class="mzdisd">Dismissed for this visit. <button data-a="undo">Undo</button></p>
<small class="mzfine">Built from scheduling and billing records. Not clinical advice.</small></section>
<section class="mzcd mzvit"><h4>Latest vitals</h4><small>Recorded today at 2:12 PM</small>
<div class="mzv4"><div>${mzI('drop')}<small>Blood pressure</small><b>132/84<em>mmHg</em></b></div><div>${mzI('heart')}<small>Heart rate</small><b>76<em>bpm</em></b></div><div>${mzI('lung')}<small>Oxygen saturation</small><b>97<em>%</em></b></div><div>${mzI('scale')}<small>Weight</small><b>154<em>lb</em></b></div></div>
<h5>Systolic pressure, last 5 visits</h5>
<div class="mzbars">${MZ_VIT.map(([l, v, s], i) => `<div class="mzb${i === 4 ? ' now' : ''}" data-i="${i}" style="--h:${(28 + (v - 126) * 6.4).toFixed(1)}px"><em>${v}</em><i></i><small>${l}</small></div>`).join('')}
<span class="mzln"></span><span class="mzrg"></span><div class="mztip"><b></b><small></small></div></div>
<p class="mzfine">Clinician entered. Clinova shows readings and does not interpret them.</p></section>
</div></div></div>`;
}
function mzHist(k){
  const [hd, rows] = MZ_HIST[k];
  return `<div class="mzhtb ${k}"><div class="mzhh">${hd.map(h => `<span>${h}</span>`).join('')}</div>${rows.map(r => k === 'visits'
    ? `<div class="mzhr"><span>${r[0]}</span><span><b>${r[1]}</b><small>${r[2]}</small></span><span>${r[3]}</span><span>${r[4]}</span><span>${mzPill(r[6], r[5])}</span></div>`
    : `<div class="mzhr"><span>${r[0]}</span><span><b>${r[1]}</b><small>${r[2]}</small></span><span>${r[3]}</span><span>${r[4]}</span><span>${mzPill(r[6], r[5])}</span></div>`).join('')}</div>`;
}
function mzHTML(name){
  return `<div class="mzx" role="img" aria-label="${name}">
<div class="mzst"><div class="mzpg">
<header class="mztop"><div class="mzme">${mzAv('me')}<div><small>Good afternoon,</small><b>Noah Reid</b></div></div>
<nav class="mznav"><i class="mznavi"></i>${MZ_NAV.map(([ic, n], i) => `<button data-a="nav" data-n="${i}" class="${i === 1 ? 'on' : ''}">${mzI(ic)}${n}</button>`).join('')}</nav>
<button class="mzloc" data-a="toast" data-m="Showing all 3 locations">${mzI('pin')}All locations</button><button class="mzic" data-a="toast" data-m="Search patients, visits and claims">${mzI('search')}</button><button class="mzic" data-a="toast" data-m="6 new alerts">${mzI('bell')}<em>6</em></button>
<button class="mzask" data-a="toast" data-m="Ask Clinova about any patient or schedule">${mzI('spark', 1.8)}Ask Clinova</button></header>
<div class="mzhd2"><button class="mzbk" data-a="back" aria-label="Back">${mzI('back', 2)}</button><div class="mzttl"><h2></h2><small>Patients <span>/</span> Profile <span>·</span> MRN <b></b></small></div>
<div class="mzhb"><button class="mzbt" data-a="toast" data-m="Message sent to the care team thread">${mzI('mail')}Message care team</button><button class="mzbt dk" data-a="book">${mzI('cal')}Book follow-up</button></div></div>
<div class="mzbody"></div>
<div class="mztoast">${mzI('chk', 1.8)}<span></span></div>
<div class="mzcur"><svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.9 6.6 3-1.3-2.8-6.4h6z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><i></i></div>
</div></div>
<div class="mzbar2"><b>Clinova 病患管理</b><button type="button" data-mz="zoom">放大</button><button type="button" data-mz="auto" class="on">自動示範</button></div>
<p class="mzhint">列表：分頁籤篩選、搜尋姓名或 MRN、Sorted by 切換排序、點任一位病患進個人頁｜個人頁：Visit prep 按 Book Jan 13 一鍵預約（右上 Book follow-up 也可）、Reveal contact details 先選理由才顯示、滑過血壓長條看數值、Visit history 四個分頁、左上箭頭回列表</p></div>`;
}

/* ---------- 控制 ---------- */
let mzIO = null;
function initMzs(){
  if (!mzIO && 'IntersectionObserver' in window) mzIO = new IntersectionObserver(es => es.forEach(en => { en.target._vis = en.isIntersecting; }), {threshold: .02});
  document.querySelectorAll('.mzx:not([data-on])').forEach(x => {
    x.dataset.on = '1'; const thumb = !!x.closest('.card'); x.classList.toggle('thumb', thumb); x._vis = true;
    const q = s => x.querySelector(s), qa = s => [...x.querySelectorAll(s)];
    const st = q('.mzst'), pg = q('.mzpg'), body = q('.mzbody'), cur = q('.mzcur'), toastEl = q('.mztoast');
    const S = {view: 'list', tab: 'all', sort: 'next', srch: '', sel: new Set(), row: 0, booked: 0, dism: 0, rev: 0, htab: 'visits', zoom: 0, scale: 1, auto: true, tok: 0, idle: 0, autoWas: 0, timers: []};
    const now = () => performance.now() / 1000;
    const later = (f, ms) => { const id = setTimeout(f, ms); S.timers.push(id); return id; };
    const clearT = () => { S.timers.forEach(clearTimeout); S.timers = []; };
    function fit(){ const w = st.clientWidth, s = S.zoom ? Math.max(.62, w / MZ.W) : w / MZ.W; S.scale = s; pg.style.setProperty('--s', s.toFixed(5)); st.style.height = (MZ.H * s).toFixed(1) + 'px'; st.classList.toggle('zoomed', !!S.zoom && s > w / MZ.W + .001); }
    fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(st);
    if (mzIO) mzIO.observe(x);
    const ease = 'cubic-bezier(.2,.8,.2,1)';
    const blurIn = (el, d, dur, y) => el.animate([{opacity: 0, filter: 'blur(10px)', transform: `translateY(${y == null ? 8 : y}px) scale(.99)`}, {opacity: 1, filter: 'blur(0)', transform: 'none'}], {duration: dur || 560, delay: d || 0, easing: ease, fill: 'backwards'});
    /* 分段選中塊 */
    function segInd(seg, anim){
      const b = seg.querySelector('button.on'), i = seg.querySelector('.mzsegi'); if (!b || !i) return;
      if (!anim) i.style.transition = 'none'; i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft}px)`; if (!anim) { void i.offsetWidth; i.style.transition = ''; }
    }
    function navInd(anim){ const n = q('.mznav'), b = n.querySelector('button.on'), i = q('.mznavi'); if (!anim) i.style.transition = 'none'; i.style.width = b.offsetWidth + 'px'; i.style.transform = `translateX(${b.offsetLeft}px)`; if (!anim) { void i.offsetWidth; i.style.transition = ''; } }
    /* 提示 */
    let tt = 0;
    function toast(m){ toastEl.querySelector('span').textContent = m; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); }
    /* ---- 列表 ---- */
    function rowsFor(){
      let R = MZ_ROWS.map((r, i) => [r, i]);
      if (S.tab !== 'all') R = R.filter(([r]) => r[14] === S.tab || (S.tab === 'due' && r[12] === 'due'));
      if (S.srch) { const s = S.srch.toLowerCase(); R = R.filter(([r]) => r[1].toLowerCase().includes(s) || r[2].includes(s)); }
      R.sort((a, b) => S.sort === 'name' ? a[0][1].localeCompare(b[0][1]) : a[1] - b[1]);
      return R;
    }
    function renderRows(anim, flip){
      const box = q('.mzrows'); if (!box) return;
      const old = {}; if (flip) box.querySelectorAll('.mzrw').forEach(e => { old[e.dataset.i] = e.getBoundingClientRect().top; });
      const R = rowsFor(); box.innerHTML = R.map(([r, i]) => mzRow(r, i)).join('');
      box.querySelectorAll('.mzrw').forEach(e => { if (S.sel.has(+e.dataset.i)) e.classList.add('sel'); });
      q('.mzempty').classList.toggle('on', !R.length);
      const tot = {all: '18,500', today: '62', adm: '116', due: '214', out: '38'}[S.tab];
      q('.mzcnt').textContent = S.srch ? `${R.length} match${R.length === 1 ? '' : 'es'} for “${S.srch}”` : `Showing 1–${R.length} of ${tot}`;
      const rs = [...box.querySelectorAll('.mzrw')];
      if (flip) rs.forEach(e => { const o = old[e.dataset.i]; if (o == null) return; const d = (o - e.getBoundingClientRect().top) / S.scale; if (Math.abs(d) > 1) e.animate([{transform: `translateY(${d}px)`}, {transform: 'none'}], {duration: 520, easing: 'cubic-bezier(.3,.9,.2,1)'}); });
      else if (anim) rs.forEach((e, i) => blurIn(e, i * 38, 440, 6));
    }
    function showList(enter){
      S.view = 'list'; x.classList.remove('prof'); body.innerHTML = mzList(); renderRows(enter);
      const seg = q('.mzlist .mzseg'); seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab)); segInd(seg, false);
      q('.mzsort b').textContent = S.sort === 'name' ? 'Name' : 'Next visit';
      const inp = q('.mzsr input'); inp.value = S.srch;
      inp.addEventListener('input', () => { manual(); S.srch = inp.value.trim(); renderRows(true); });
      inp.addEventListener('focus', manual);
      if (enter) { blurIn(q('.mzph'), 0, 480, 6); blurIn(q('.mzpan'), 60, 560, 10); }
    }
    /* ---- 個人頁 ---- */
    function showProfile(i){
      S.view = 'prof'; S.row = i; S.booked = 0; S.dism = 0; S.rev = 0; S.htab = 'visits'; clearT();
      const r = MZ_ROWS[i]; x.classList.add('prof');
      q('.mzttl h2').textContent = r[1]; q('.mzttl b').textContent = '••' + r[2];
      const old = q('.mzlist');
      const go = () => {
        body.innerHTML = mzProfile(r); body.scrollTop = 0;
        segInd(q('.mzvh .mzseg'), false);
        blurIn(q('.mzhd2'), 0, 420, 4);
        const cards = qa('.mzcd'); const order = [0, 3, 6, 1, 4, 7, 2, 5];
        cards.forEach(c => c.classList.add('sk'));
        order.forEach((ci, k) => { const c = cards[ci]; if (!c) return; blurIn(c, k * 60, 520, 10); later(() => { c.classList.remove('sk'); c.animate([{filter: 'blur(6px)', opacity: .4}, {filter: 'blur(0)', opacity: 1}], {duration: 460, easing: 'ease-out'}); }, 380 + k * 70); });
        later(stepsIn, 760); later(prepIn, 900);
      };
      if (old) { old.animate([{opacity: 1, filter: 'blur(0)'}, {opacity: 0, filter: 'blur(8px)', transform: 'scale(.995)'}], {duration: 300, easing: 'ease-in', fill: 'forwards'}); later(go, 280); } else go();
    }
    function stepsIn(){
      qa('.mzsp').forEach((s, k) => later(() => s.classList.add('in'), k * 260));
      qa('.mzst3 [data-n]').forEach(e => { const n = +e.dataset.n, t0 = performance.now(); const f = () => { if (!e.isConnected) return; const u = Math.min(1, (performance.now() - t0) / 900), v = Math.round(n * (1 - Math.pow(1 - u, 3))); e.textContent = v; if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    }
    function prepIn(){
      const li = qa('.mzprep li'), r = MZ_ROWS[S.row], dr = 'Dr ' + r[7].split(' ').pop();
      li.forEach(l => l.classList.remove('in', 'ok', 'typ')); q('.mzpa').classList.remove('in'); q('.mzprep').classList.remove('bk', 'dm');
      li.forEach((l, k) => later(() => l.classList.add('in'), 120 + k * 280));
      const t = MZ_PREP[2].replace('{dr}', dr), sp = li[2].querySelector('span'); let n = 0;
      later(() => { li[2].classList.add('typ'); const step = () => { if (!sp.isConnected || S.booked) return; n += 2; sp.textContent = t.slice(0, n); if (n < t.length) later(step, 26); else later(() => q('.mzpa').classList.add('in'), 160); }; step(); }, 820);
    }
    function book(){
      if (S.view !== 'prof' || S.booked) return; S.booked = 1; S.dism = 0;
      const r = MZ_ROWS[S.row], dr = 'Dr ' + r[7].split(' ').pop(), li = qa('.mzprep li'), sp = li[2].querySelector('span');
      li[2].classList.remove('typ'); sp.textContent = `Follow-up booked: Jan 13, 10:30 AM with ${dr}.`; li.forEach(l => l.classList.add('in'));
      li[2].classList.add('ok'); li[2].animate([{background: 'rgba(47,168,101,0)'}, {background: 'rgba(47,168,101,.16)'}, {background: 'rgba(47,168,101,.08)'}], {duration: 700, easing: 'ease-out'});
      const p = q('.mzprep'); p.classList.remove('dm'); p.classList.add('bk'); q('.mzpa').classList.add('in');
      const b = q('.mzbook'); b.innerHTML = `${mzI('chk', 1.8)}<span>Booked</span>`; b.animate([{transform: 'scale(.94)'}, {transform: 'scale(1.03)'}, {transform: 'none'}], {duration: 380, easing: ease});
      const ap = q('.mzap.fu'); if (ap) { ap.classList.add('bk'); const em = ap.querySelector('em'); em.className = 'tg'; em.textContent = 'Booked'; em.animate([{transform: 'scale(.6)', opacity: 0}, {transform: 'scale(1.08)'}, {transform: 'none', opacity: 1}], {duration: 420, easing: ease}); }
      toast('Follow-up booked: Tue, Jan 13 at 10:30 AM');
    }
    function reveal(){ const pc = q('.mzpc'); if (!pc) return; if (S.rev) { S.rev = 0; pc.classList.remove('rv', 'ask'); q('.mzreveal span').textContent = 'Reveal contact details'; q('.mzreveal').innerHTML = `${mzI('eye')}<span>Reveal contact details</span>`; q('.mzaud span').textContent = 'Needs an access reason. Logged to the audit trail.'; return; } pc.classList.toggle('ask'); }
    function why(w){ const pc = q('.mzpc'); S.rev = 1; pc.classList.remove('ask'); pc.classList.add('rv'); q('.mzreveal').innerHTML = `${mzI('eyeoff')}<span>Hide contact details</span>`; q('.mzaud span').textContent = `Revealed for ${w} · logged 2:24 PM by Noah Reid.`; qa('.mzrev').forEach(e => e.animate([{filter: 'blur(5px)', opacity: 0}, {filter: 'blur(0)', opacity: 1}], {duration: 420, easing: 'ease-out'})); }
    function htab(b){
      const k = b.dataset.t; if (S.htab === k) return; S.htab = k; const seg = b.parentElement; seg.querySelectorAll('button').forEach(e => e.classList.toggle('on', e === b)); segInd(seg, true);
      const ht = q('.mzht'); ht.innerHTML = mzHist(k); ht.querySelectorAll('.mzhh,.mzhr').forEach((e, i) => blurIn(e, i * 40, 380, 5));
    }
    /* 生命徵象提示 */
    function tip(i){
      const bx = q('.mzbars'); if (!bx) return; if (i == null || i < 0) { bx.classList.remove('hv'); qa('.mzb').forEach(b => b.classList.remove('hv')); return; }
      const b = qa('.mzb')[i], bi = b.querySelector('i'), v = MZ_VIT[i];
      const cx = b.offsetLeft + b.offsetWidth / 2, top = bi.offsetTop;
      bx.classList.add('hv'); qa('.mzb').forEach((e, k) => e.classList.toggle('hv', k === i));
      q('.mzln').style.transform = `translateX(${cx}px)`; q('.mzrg').style.transform = `translate(${cx}px,${top}px)`;
      const tp = q('.mztip'); tp.querySelector('b').textContent = `${v[0]} · ${v[1]} mmHg`; tp.querySelector('small').textContent = v[2];
      tp.style.transform = `translate(${Math.min(bx.offsetWidth - 170, Math.max(0, cx - 70))}px,${top - 66}px)`;
    }
    body.addEventListener('pointerover', e => { const b = e.target.closest('.mzb'); if (b) tip(+b.dataset.i); });
    body.addEventListener('pointerout', e => { if (e.target.closest('.mzbars') && !e.relatedTarget?.closest?.('.mzbars')) tip(-1); });
    /* ---- 動作 ---- */
    function act(a, b){
      if (a === 'open') showProfile(+b.dataset.i);
      else if (a === 'back') { if (S.view === 'prof') { clearT(); const p = q('.mzprof'); p.animate([{opacity: 1}, {opacity: 0, filter: 'blur(8px)'}], {duration: 260, easing: 'ease-in', fill: 'forwards'}); later(() => showList(true), 240); } }
      else if (a === 'ltab') { S.tab = b.dataset.t; const seg = b.parentElement; seg.querySelectorAll('button').forEach(e => e.classList.toggle('on', e === b)); segInd(seg, true); renderRows(true); }
      else if (a === 'sort') { S.sort = S.sort === 'next' ? 'name' : 'next'; b.querySelector('b').textContent = S.sort === 'name' ? 'Name' : 'Next visit'; renderRows(false, true); }
      else if (a === 'cb') { const r = b.closest('.mzrw'), i = +r.dataset.i; S.sel.has(i) ? S.sel.delete(i) : S.sel.add(i); r.classList.toggle('sel', S.sel.has(i)); }
      else if (a === 'cball') { const all = qa('.mzrw'); const on = !all.every(r => S.sel.has(+r.dataset.i)); all.forEach(r => { const i = +r.dataset.i; on ? S.sel.add(i) : S.sel.delete(i); r.classList.toggle('sel', on); }); b.classList.toggle('on', on); }
      else if (a === 'book') book();
      else if (a === 'dismiss') { if (!S.booked) { S.dism = 1; q('.mzprep').classList.add('dm'); } else toast('Already booked. Cancel it from Upcoming.'); }
      else if (a === 'undo') { S.dism = 0; q('.mzprep').classList.remove('dm'); }
      else if (a === 'reveal') reveal();
      else if (a === 'why') why(b.dataset.w);
      else if (a === 'htab') htab(b);
      else if (a === 'toast') toast(b.dataset.m);
      else if (a === 'nav') { const n = +b.dataset.n; if (n === 1) { if (S.view === 'prof') act('back'); return; } qa('.mznav button').forEach(e => e.classList.toggle('on', e === b)); navInd(true); toast(`${MZ_NAV[n][1]} is not part of this demo. Patients only.`); setTimeout(() => { qa('.mznav button').forEach((e, k) => e.classList.toggle('on', k === 1)); navInd(true); }, 1100); }
    }
    x.addEventListener('click', e => {
      if (e.target.closest('input')) return;
      const zb = e.target.closest('[data-mz]');
      if (zb) { const k = zb.dataset.mz; if (k === 'zoom') { S.zoom = !S.zoom; zb.textContent = S.zoom ? '縮回' : '放大'; fit(); } else { S.auto = !S.auto; zb.classList.toggle('on', S.auto); if (S.auto) { S.autoWas = 0; demo(); } else { S.tok++; cur.classList.remove('on'); } } return; }
      const b = e.target.closest('[data-a]'); if (!b || !pg.contains(b)) return;
      if (e.isTrusted) manual();
      const a = b.dataset.a; if (a === 'cb' || a === 'cball') e.stopPropagation();
      act(a, b);
    });
    function manual(){ S.idle = now(); if (S.auto && !thumb) { S.tok++; cur.classList.remove('on'); S.autoWas = 1; } }
    pg.addEventListener('wheel', () => { if (S.tok) manual(); }, {passive: true});
    pg.addEventListener('touchstart', () => manual(), {passive: true});
    /* ---- 自動示範 ---- */
    const sleep = (ms, tk) => new Promise(r => setTimeout(() => r(tk === S.tok), ms));
    function curTo(el, tk){
      const r = el.getBoundingClientRect(), p = pg.getBoundingClientRect();
      const tx = (r.left + r.width / 2 - p.left) / S.scale, ty = (r.top + r.height / 2 - p.top) / S.scale;
      cur.classList.add('on'); cur.style.transform = `translate(${tx}px,${ty}px)`; return sleep(720, tk);
    }
    async function tapAt(sel, tk){
      const el = typeof sel === 'string' ? q(sel) : sel; if (!el || tk !== S.tok) return false;
      if (!(await curTo(el, tk))) return false;
      cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap');
      const a = el.dataset.a; if (a) act(a, el); return sleep(260, tk);
    }
    function scrollTo(y, ms, tk){
      return new Promise(res => { const y0 = body.scrollTop, t0 = performance.now(); const f = () => { if (tk !== S.tok) return res(false); const u = Math.min(1, (performance.now() - t0) / ms), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; body.scrollTop = y0 + (y - y0) * e; if (u < 1) requestAnimationFrame(f); else res(true); }; requestAnimationFrame(f); });
    }
    async function demo(){
      const tk = ++S.tok; if (!S.auto) return;
      const step = async (sel, wait) => (await tapAt(sel, tk)) && sleep(wait, tk);
      while (tk === S.tok) {
        if (S.view !== 'list') { if (!(await step('.mzbk', 1200))) return; }
        if (!(await sleep(900, tk))) return;
        if (!(await step('.mzseg [data-t="today"]', 1400))) return;
        if (!(await step('.mzseg [data-t="all"]', 1000))) return;
        const r0 = q('.mzrw[data-i="0"]'); if (!r0) return;
        if (!(await curTo(q('.mzrw[data-i="2"] .mzpt'), tk))) return; if (!(await sleep(300, tk))) return;
        if (!(await step(q('.mzrw[data-i="0"]'), 3900))) return;
        if (!(await step('.mzbook', 2200))) return;
        if (!(await step('.mzreveal', 900))) return;
        if (!(await step('.mzreason [data-w="Scheduling"]', 1300))) return;
        const vit = q('.mzvit'); if (!vit) return;
        const bb = q('.mzbars').getBoundingClientRect(), br = body.getBoundingClientRect(); if (!(await scrollTo(Math.max(0, Math.min(body.scrollHeight - body.clientHeight, body.scrollTop + (bb.bottom - br.bottom) / S.scale + 70)), 900, tk))) return;
        for (const i of [0, 3, 4]) { const b = qa('.mzb')[i]; if (!b) return; if (!(await curTo(b.querySelector('i'), tk))) return; tip(i); if (!(await sleep(1100, tk))) return; }
        tip(-1);
        if (!(await step('[data-a="htab"][data-t="results"]', 1400))) return;
        if (!(await step('[data-a="htab"][data-t="billing"]', 1300))) return;
        if (!(await step('[data-a="htab"][data-t="visits"]', 900))) return;
        if (!(await scrollTo(0, 800, tk))) return;
        if (!(await step('.mzbk', 1500))) return;
      }
    }
    /* ---- 啟動 ---- */
    navInd(false); showList(true);
    function frame(){ requestAnimationFrame(frame); if (!x.isConnected || x._vis === false || document.hidden) return; if (!thumb && S.autoWas && S.auto && now() - S.idle > 16) { S.autoWas = 0; demo(); } }
    requestAnimationFrame(frame);
    if (thumb) { let k = 0; const cyc = () => { if (x._vis === false) return; k++; if (S.view === 'list') showProfile(0); else if (!S.booked) book(); else showList(true); }; setInterval(cyc, 4200); }
    else setTimeout(() => demo(), 800);
  });
}
