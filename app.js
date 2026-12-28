'use strict';
/* Maternity visit app: offline, bilingual, data stored on the device only. */

let lang = localStorage.getItem('mv_lang') || 'ar';
const L = x => Array.isArray(x) ? x[lang === 'ar' ? 0 : 1] : (x == null ? '' : x);
const U = k => L(UI[k]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);

/* ---------- storage ---------- */
let visits = [];
function loadVisits() {
  try { visits = JSON.parse(localStorage.getItem('mv_visits') || '[]'); } catch (e) { visits = []; }
  if (!Array.isArray(visits)) visits = [];
  // Group 5 is now split into 5a (one previous CS) and 5b (two or more): older visits move to 5a.
  visits.forEach(v => {
    const r = v.robson || {};
    if (r['5'] && !r['5a'] && !r['5b']) { r['5a'] = r['5']; delete r['5']; }
    (v.files || []).forEach(f => { ['groupFile', 'groupSheet'].forEach(k => { if (f[k] === '5') f[k] = '5a'; }); });
  });
}
let saveTimer = null;
function saveNow() {
  try { localStorage.setItem('mv_visits', JSON.stringify(visits)); }
  catch (e) { alert('Storage error: ' + e.message); }
}
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
window.addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(); });

const today = () => new Date().toISOString().slice(0, 10);
function newVisit() {
  const v = {
    id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), created: Date.now(), updated: Date.now(),
    info: { date: today(), mode: '3h', reviewer: (visits[0] && visits[0].info && visits[0].info.reviewer) || '' }, timer: {}, avail: {}, robson: {}, stats: {}, logic: {},
    sample: { method: 'rand' }, files: [], ppfp: {}, ppfpChk: {}, ward: {}, live: '', interviews: [{}, {}],
    staff: '', triang: {}, qm: {}, who: {}, findings: [], strengths: ''
  };
  visits.unshift(v); saveNow(); return v;
}

/* ---------- state ---------- */
const state = { screen: 'home', vid: null, step: 'info', fileIdx: null };
const V = () => visits.find(v => v.id === state.vid);

function getP(o, p) { return p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o); }
function setP(o, p, val) {
  const ks = p.split('.'); let a = o;
  for (let i = 0; i < ks.length - 1; i++) {
    const k = ks[i];
    if (a[k] == null || typeof a[k] !== 'object') a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[k];
  }
  a[ks[ks.length - 1]] = val;
}

/* ---------- numbers ---------- */
const num = x => (x === '' || x == null || !isFinite(Number(x))) ? null : Number(x);
const pct = (a, b) => (a == null || b == null || !b) ? null : 100 * a / b;
const fmt = (p, d = 1) => p == null ? '–' : String(Math.round(p * Math.pow(10, d)) / Math.pow(10, d));

/* ---------- form helpers ---------- */
function inp(path, o = {}) {
  const v = getP(V(), path);
  const isNum = o.type === 'number';
  return `<input class="${o.cls || ''}" type="${isNum ? 'number' : (o.type || 'text')}" ${isNum ? 'inputmode="numeric" min="0" step="1"' : ''}
    data-path="${path}" data-type="${isNum ? 'num' : 'str'}" value="${esc(v == null ? '' : v)}" placeholder="${esc(o.ph || '')}"${o.max != null ? ` max="${o.max}"` : ''}>`;
}
function area(path, ph = '') {
  const v = getP(V(), path);
  return `<textarea data-path="${path}" data-type="str" rows="3" placeholder="${esc(ph)}">${esc(v || '')}</textarea>`;
}
function sel(path, options) {
  const v = getP(V(), path);
  return `<select data-path="${path}" data-type="str"><option value=""></option>${options.map(([val, lab]) => `<option value="${esc(val)}"${v === val ? ' selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
}
/* dropdown from a [key, [ar, en]] list */
function selL(path, list, o = {}) {
  const v = getP(V(), path);
  return `<select data-path="${path}" data-type="str"${o.rerender ? ' data-rerender="1"' : ''}><option value="">${esc(o.ph || (lang === 'ar' ? 'اختر…' : 'Choose…'))}</option>${list.map(([k, t]) => `<option value="${esc(k)}"${v === k ? ' selected' : ''}>${esc(L(t))}</option>`).join('')}</select>`;
}
/* dropdown of whole numbers 0..max */
function selNum(path, max) {
  const v = getP(V(), path);
  const cur = v === '' || v == null ? '' : String(v);
  let opts = `<option value="">–</option>`;
  for (let i = 0; i <= max; i++) opts += `<option value="${i}"${cur === String(i) ? ' selected' : ''}>${i}</option>`;
  return `<select class="ns" data-path="${path}" data-type="num">${opts}</select>`;
}
/* multi-select chips stored as an array */
function multi(path, list) {
  const arr = getP(V(), path) || [];
  return `<div class="mchips">${list.map(([k, t]) => `<button type="button" class="chip mc${arr.includes(k) ? ' on' : ''}" data-act="toggle" data-path="${path}" data-v="${esc(k)}">${esc(L(t))}</button>`).join('')}</div>`;
}
const labOf = (list, key) => { const f = list.find(([k]) => k === key); return f ? L(f[1]) : (key || ''); };
/* indication dropdown with "other" free text */
function indSel(path) {
  const v = getP(V(), path);
  const known = !v || INDICATIONS.some(([k]) => k === v);
  const sel = selL(path, INDICATIONS, { rerender: true });
  const other = v === 'other' ? inp(path + 'Other', { ph: lang === 'ar' ? 'اكتب السبب' : 'Type the indication' }) : '';
  const legacy = !known ? `<small class="gd">${esc(v)}</small>` : '';
  return sel + other + legacy;
}
const indLabel = (f, k) => { const v = f[k]; if (!v) return ''; if (v === 'other') return f[k + 'Other'] || labOf(INDICATIONS, 'other'); return labOf(INDICATIONS, v); };
const periodText = I => (I.periodFrom || I.periodTo) ? `${I.periodFrom || '…'} → ${I.periodTo || '…'}` : (I.period || '');
const metText = I => [...(I.metList || []).map(k => labOf(ROLES, k)), I.met || ''].filter(Boolean).join('، ');
const govText = I => labOf(GOVS, I.gov);
const ownerText = f => f.o === 'other' ? (f.oOther || '') : labOf(ROLES, f.o);

function tri(path, o = {}) {
  const v = getP(V(), path);
  const vals = o.vals || (o.noNA ? ['y', 'n'] : ['y', 'n', 'na']);
  const labs = o.labels || { y: U('yes'), n: U('no'), na: U('na') };
  return `<span class="tri">${vals.map(val => `<button type="button" class="chip c-${val}${v === val ? ' on' : ''}" data-act="set" data-path="${path}" data-v="${val}">${esc(labs[val])}</button>`).join('')}</span>`;
}
const field = (label, html) => `<label class="field"><span>${esc(label)}</span>${html}</label>`;
const checkRow = (path, label, o) => `<div class="crow"><div class="clabel">${esc(label)}</div>${tri(path, o)}</div>`;
const badge = (txt, cls) => `<span class="badge b-${cls}">${esc(txt)}</span>`;
const card = (title, body, o = {}) => `<section class="card${o.cls ? ' ' + o.cls : ''}">${title ? `<h3>${o.raw ? title : esc(title)}</h3>` : ''}${body}</section>`;
const tw = html => `<div class="tw">${html}</div>`;

/* ---------- calculations ---------- */
function robsonCalc(v) {
  const rows = GROUPS.map(([g]) => { const r = (v.robson || {})[g] || {}; return { g, n: num(r.n), cs: num(r.cs) }; });
  const sumN = rows.reduce((s, r) => s + (r.n || 0), 0);
  const sumCS = rows.reduce((s, r) => s + (r.cs || 0), 0);
  const anyN = rows.some(r => r.n != null);
  rows.forEach(r => { r.size = pct(r.n, sumN); r.rate = pct(r.cs, r.n); r.rel = pct(r.cs, sumCS); });
  const by = Object.fromEntries(rows.map(r => [r.g, r]));
  // Combined group 5 (5a + 5b) for the checks and indicators.
  const a = by['5a'], b = by['5b'], add2 = (x, y) => x == null && y == null ? null : (x || 0) + (y || 0);
  by['5'] = { g: '5', n: add2(a.n, b.n), cs: add2(a.cs, b.cs) };
  return { rows, by, sumN, sumCS, anyN };
}

/* Delivery totals: the statistics first, then the Robson table. */
function totals(v) {
  const s = v.stats || {}, R = robsonCalc(v);
  const VD = num(s.vd), CS = num(s.cs);
  const D = (VD != null && CS != null) ? VD + CS : (num(s.deliveries) ?? (R.anyN ? R.sumN : null));
  return { D, VD, CS: CS ?? (R.anyN ? R.sumCS : null) };
}

/* Contradictions inside the statistics, and between them and the Robson table. */
function statChecks(v, R, add) {
  const s = v.stats || {}, g = k => num(s[k]);
  const VD = g('vd'), VP = g('vdPrimi'), VM = g('vdMulti'), VB = g('vbac'), IN = g('instr'), CS = g('cs'), CP = g('csPrim'), CR = g('csRep'), CA = g('csAfterVd');
  const both = (a, b) => a != null && b != null;
  if (both(VP, VM) && VD != null) add(['الطبيعية الأولية + المتكررة = الطبيعية الكلية', 'Primiparous + multiparous vaginal = total vaginal'], VP + VM === VD ? 'ok' : 'err', `${VP} + ${VM} / ${VD}`);
  if (both(CP, CR) && CS != null) add(['القيصرية الأولى + المتكررة = القيصرية الكلية', 'Primary + repeat CS = total CS'], CP + CR === CS ? 'ok' : 'err', `${CP} + ${CR} / ${CS}`);
  if (both(CA, CP)) add(['القيصرية بعد طبيعي لا تزيد عن القيصرية الأولى', 'CS after vaginal birth not above primary CS'], CA <= CP ? 'ok' : 'err', `${CA} / ${CP}`);
  if (both(VB, VM)) add(['الطبيعية بعد القيصرية لا تزيد عن الطبيعية المتكررة', 'VBAC not above multiparous vaginal births'], VB <= VM ? 'ok' : 'err', `${VB} / ${VM}`);
  else if (both(VB, VD)) add(['الطبيعية بعد القيصرية لا تزيد عن الطبيعية الكلية', 'VBAC not above total vaginal births'], VB <= VD ? 'ok' : 'err', `${VB} / ${VD}`);
  if (both(IN, VD)) add(['الجفت والشفاط لا يزيدان عن الطبيعية الكلية', 'Forceps/vacuum not above total vaginal'], IN <= VD ? 'ok' : 'err', `${IN} / ${VD}`);
  if (IN === 0 && VD) add(['لا توجد ولادات بالجفت أو الشفاط في الفترة', 'No forceps or vacuum births in the period'], 'warn', '0');
  if (!R.anyN) return;
  const N = k => R.by[k].n || 0, C = k => R.by[k].cs || 0, V = k => Math.max(0, N(k) - C(k));
  if (both(VD, CS)) add(['إجمالي الإحصاء (طبيعي + قيصري) = مجموع جدول روبسون', 'Statistics total (vaginal + CS) = Robson total'], VD + CS === R.sumN ? 'ok' : 'err', `${VD + CS} / ${R.sumN}`);
  if (CS != null) add(['القيصرية الكلية = قيصريات جدول روبسون', 'Total CS = Robson CS'], CS === R.sumCS ? 'ok' : 'err', `${CS} / ${R.sumCS}`);
  if (VD != null) add(['الطبيعية الكلية = الطبيعي في جدول روبسون', 'Total vaginal = vaginal in Robson'], VD === R.sumN - R.sumCS ? 'ok' : 'err', `${VD} / ${R.sumN - R.sumCS}`);
  // Expected range from Robson: some groups (6–10) mix first and later births or scarred and unscarred uteri.
  const range = (label, x, lo, extra) => {
    if (x == null) return; const hi = lo + extra;
    const ok = x >= lo && x <= hi;
    add(label, ok ? 'ok' : 'err', `${x} · ${lang === 'ar' ? 'المتوقع من روبسون' : 'expected from Robson'} ${extra ? lo + '–' + hi : lo}`);
  };
  range(['الطبيعية الأولية تتفق مع المجموعات 1 و2 (± 6 و8 و10)', 'Primiparous vaginal fits groups 1 and 2 (± 6, 8, 10)'], VP, V('1') + V('2a') + V('2b'), V('6') + V('8') + V('10'));
  range(['الطبيعية المتكررة تتفق مع المجموعات 3 و4 و5 (± 7 و8 و10)', 'Multiparous vaginal fits groups 3, 4, 5 (± 7, 8, 10)'], VM, V('3') + V('4a') + V('4b') + V('5'), V('7') + V('8') + V('10'));
  range(['الطبيعية بعد القيصرية تتفق مع المجموعتين 5a و5b (± 7 و8 و10)', 'VBAC fits groups 5a and 5b (± 7, 8, 10)'], VB, V('5a') + V('5b'), V('7') + V('8') + V('10'));
  range(['القيصرية المتكررة تتفق مع المجموعة 5 (± 7 و8 و9 و10)', 'Repeat CS fits group 5 (± 7, 8, 9, 10)'], CR, C('5'), C('7') + C('8') + C('9') + C('10'));
  range(['القيصرية الأولى تتفق مع المجموعات 1–4 (± 6–10)', 'Primary CS fits groups 1–4 (± 6–10)'], CP, C('1') + C('2a') + C('2b') + C('3') + C('4a') + C('4b'), C('6') + C('7') + C('8') + C('9') + C('10'));
  range(['القيصرية بعد طبيعي تتفق مع المجموعتين 3 و4 (± 7–10)', 'CS after vaginal birth fits groups 3 and 4 (± 7–10)'], CA, C('3') + C('4a') + C('4b'), C('7') + C('8') + C('9') + C('10'));
}

/* Contradictions found in the sampled files: the group does not fit the indication. */
function fileLogicChecks(v, add) {
  const files = (v.files || []).filter(f => !f.missing && isCS(f) && (f.groupFile || f.groupSheet));
  if (!files.length) return;
  const grp = f => f.groupFile || f.groupSheet, ind = f => [f.indFile, f.indSheet].filter(Boolean);
  const has = (f, keys) => ind(f).some(k => keys.includes(k));
  const list = fs => fs.map(f => f.code || '').join('، ');
  const test = (label, bad) => add(label, bad.length ? 'err' : 'ok', bad.length ? list(bad) : `0 / ${files.length}`);
  test(['ملفات في المجموعات 1–4 وسببها «قيصرية سابقة»', 'Files in groups 1–4 with indication "previous CS"'], files.filter(f => ['1', '2a', '2b', '3', '4a', '4b'].includes(grp(f)) && has(f, ['prevcs1', 'prevcs2'])));
  test(['«مقعدي» خارج المجموعات 6 و7 و10', '"Breech" outside groups 6, 7, 10'], files.filter(f => has(f, ['breech']) && !['6', '7', '10'].includes(grp(f))));
  test(['«توائم» خارج المجموعة 8', '"Twins" outside group 8'], files.filter(f => has(f, ['twins']) && grp(f) !== '8'));
  test(['«مستعرض أو مائل» خارج المجموعة 9', '"Transverse or oblique" outside group 9'], files.filter(f => has(f, ['transverse']) && grp(f) !== '9'));
  test(['«تعثر» أو «فشل تحريض» في 2b أو 4b (قيصرية قبل الطلق)', '"Arrest" or "failed induction" in 2b or 4b (CS before labour)'], files.filter(f => ['2b', '4b'].includes(grp(f)) && has(f, ['arrest1', 'arrest2', 'protracted', 'before5', 'failedind'])));
  test(['«قيصرية سابقة واحدة» في غير 5a (أو 7–10)', '"One previous CS" outside 5a (or 7–10)'], files.filter(f => has(f, ['prevcs1']) && !['5a', '7', '8', '9', '10'].includes(grp(f)) && !['1', '2a', '2b', '3', '4a', '4b'].includes(grp(f))));
  test(['«قيصريتان سابقتان أو أكثر» في غير 5b (أو 7–10)', '"Two or more previous CS" outside 5b (or 7–10)'], files.filter(f => has(f, ['prevcs2']) && !['5b', '7', '8', '9', '10'].includes(grp(f)) && !['1', '2a', '2b', '3', '4a', '4b'].includes(grp(f))));
  test(['«فشل تحريض» خارج 2a و4a', '"Failed induction" outside 2a and 4a'], files.filter(f => has(f, ['failedind']) && !['2a', '4a', '5a', '5b', '10'].includes(grp(f))));
}

function checks(v) {
  const R = robsonCalc(v), s = v.stats || {}, out = [];
  const add = (label, status, detail = '') => out.push({ label, status, detail });
  if (!R.anyN) { statChecks(v, R, add); fileLogicChecks(v, add); if (!out.length) add(['أدخل الإحصاء وجدول روبسون لتظهر الفحوص', 'Enter the statistics and the Robson table to run the checks'], 'na'); return out; }
  const N = g => R.by[g].n || 0, C = g => R.by[g].cs || 0, T = R.sumN;
  statChecks(v, R, add);
  const over = R.rows.filter(r => r.n != null && r.cs != null && r.cs > r.n).map(r => r.g);
  add(['لا توجد مجموعة قيصرياتها أكثر من سيداتها', 'No group has more CS than women'], over.length ? 'err' : 'ok', over.join('، '));
  ['2b', '4b'].forEach(g => { if (N(g) > 0) add([`المجموعة ${g}: القيصرية 100% بالتعريف`, `Group ${g}: CS 100% by definition`], C(g) === N(g) ? 'ok' : 'err', `${C(g)} / ${N(g)}`); });
  if (N('9') > 0) add(['المجموعة 9: القيصرية 100%', 'Group 9: CS 100%'], C('9') === N('9') ? 'ok' : 'warn', `${C('9')} / ${N('9')}`);
  if (T > 0) {
    const sz = g => 100 * N(g) / T;
    add(['حجم المجموعة 9 أقل من 1%', 'Group 9 size below 1%'], sz('9') < 1 ? 'ok' : 'warn', fmt(sz('9')) + '%');
    const s67 = 100 * (N('6') + N('7')) / T;
    add(['حجم المجموعتين 6 و7 نحو 3–4%', 'Groups 6 + 7 about 3–4%'], (s67 >= 2 && s67 <= 5) ? 'ok' : 'warn', fmt(s67) + '%');
    if (N('6') + N('7') > 0) add(['المجموعة 6 أكبر من المجموعة 7', 'Group 6 larger than group 7'], N('6') >= N('7') ? 'ok' : 'warn', `${N('6')} / ${N('7')}`);
    const s8 = sz('8');
    add(['حجم المجموعة 8 نحو 1.5–2%', 'Group 8 about 1.5–2%'], (s8 >= 1 && s8 <= 3) ? 'ok' : 'warn', fmt(s8) + '%');
    const n2 = N('2a') + N('2b'), n4 = N('4a') + N('4b');
    const r12 = n2 ? N('1') / n2 : null, r34 = n4 ? N('3') / n4 : null;
    if (r12 != null) add(['نسبة المجموعة 1 إلى 2 أكبر من 2', 'Ratio group 1 : 2 above 2'], r12 > 2 ? 'ok' : 'warn', fmt(r12, 2));
    if (r12 != null && r34 != null) add(['نسبة 3 إلى 4 أعلى من نسبة 1 إلى 2', 'Ratio 3 : 4 above ratio 1 : 2'], r34 > r12 ? 'ok' : 'warn', `${fmt(r34, 2)} / ${fmt(r12, 2)}`);
    add(['حجم المجموعة 10 أقل من 5%', 'Group 10 below 5%'], sz('10') < 5 ? 'ok' : 'warn', fmt(sz('10')) + '%');
    const rate = (gl, lim, n, c) => { if (n > 0) { const r = 100 * c / n; add([`نسبة القيصرية في المجموعة ${gl}: المرجع ${lim}% أو أقل`, `CS rate group ${gl}: reference ${lim}% or less`], r <= lim ? 'ok' : 'warn', fmt(r) + '%'); } };
    rate('1', 10, N('1'), C('1')); rate('2', 35, n2, C('2a') + C('2b')); rate('3', 3, N('3'), C('3'));
    rate('4', 20, n4, C('4a') + C('4b')); rate('5', 60, N('5'), C('5')); rate('8', 60, N('8'), C('8'));
  }
  fileLogicChecks(v, add);
  const rank = { err: 0, warn: 1, ok: 2, na: 3 };
  return out.sort((a, b) => rank[a.status] - rank[b.status]);
}

function classify(tree) {
  let q = 'q1'; const path = [];
  while (q && q[0] === 'q') {
    path.push(q);
    const a = tree && tree[q];
    if (a !== 'y' && a !== 'n') return { cls: null, path };
    q = TREE[q][a];
  }
  return { cls: q, path };
}
const isCS = f => f.type !== 'vd';
function docPct(f) {
  const d = f.doc || {}; let y = 0, app = 0;
  DOC.forEach((_, i) => { if (d[i] === 'y') { y++; app++; } else if (d[i] === 'n') app++; });
  return app ? 100 * y / app : null;
}
const docRating = p => p == null ? null : p >= 90 ? 'good' : p >= 70 ? 'accept' : 'poor';
function consentRating(f) {
  const c = f.cons || {};
  if (c[0] === 'n') return 'absent';
  const core = Array.from({ length: CONSENT_CORE }, (_, i) => i);
  if (!core.some(i => c[i] === 'y' || c[i] === 'n' || c[i] === 'na')) return null;
  if (core.some(i => c[i] === 'n')) return 'formal';
  if (core.every(i => c[i] === 'y' || c[i] === 'na')) return 'informed';
  return null;
}
function matchStatus(f) {
  const m = f.match || {};
  if (MATCH.some((_, i) => m[i] === 'n')) return 'mismatch';
  if (MATCH.every((_, i) => m[i] === 'y' || m[i] === 'na')) return 'match';
  return null;
}

function ppfpData(v) {
  const p = v.ppfp || {}, t = totals(v);
  const D = num(p.deliveries) ?? t.D;
  const VD = num(p.vd) ?? t.VD;
  const CS = num(p.cs) ?? t.CS;
  const files = (v.files || []).filter(f => !f.missing);
  const fc = files.map(f => f.fpCouns).filter(a => a === 'y' || a === 'n');
  return {
    D, VD, CS,
    rows: [
      { label: ['قبول وسائل تنظيم الأسرة بعد الولادة', 'Postpartum FP uptake'], n: num(p.fpWomen), d: D },
      { label: ['لولب بعد الولادة الطبيعية', 'IUD after vaginal birth'], n: num(p.iudVD), d: VD },
      { label: ['لولب أثناء القيصرية', 'IUD at caesarean'], n: num(p.iudCS), d: CS },
      { label: ['وسائل أخرى (كبسولة/حبوب)', 'Other methods (implant/pills)'], n: num(p.other), d: D },
      { label: ['تغطية المشورة في ملفات العينة', 'Counselling coverage in sample files'], n: fc.filter(a => a === 'y').length, d: fc.length }
    ],
    stockCheck: (num(p.iudStock) != null && (num(p.iudVD) != null || num(p.iudCS) != null))
      ? { recorded: (num(p.iudVD) || 0) + (num(p.iudCS) || 0), stock: num(p.iudStock) } : null
  };
}

function indicators(v) {
  const R = robsonCalc(v), s = v.stats || {}, out = [];
  const files = (v.files || []).filter(f => !f.missing);
  const { D, CS } = totals(v);
  const row = (label, n, d) => out.push({ label, n, d, p: pct(n, d) });
  row(['نسبة القيصرية في المستشفى (QM.1)', 'Hospital CS rate (QM.1)'], CS, D);
  { const st = v.stats || {}, vb = num(st.vbac), cr = num(st.csRep);
    if (vb != null && cr != null) row(['نسبة الولادة الطبيعية بعد القيصرية (من ذوات القيصرية السابقة)', 'VBAC rate (among women with a previous CS)'], vb, vb + cr); }
  if (R.anyN) {
    const b = R.by;
    row(['نسبة القيصرية في المجموعة 1', 'CS rate in group 1'], b['1'].cs, b['1'].n);
    row(['نسبة القيصرية في المجموعة 2', 'CS rate in group 2'], (b['2a'].cs || 0) + (b['2b'].cs || 0), (b['2a'].n || 0) + (b['2b'].n || 0));
    row(['نسبة القيصرية في المجموعة 3', 'CS rate in group 3'], b['3'].cs, b['3'].n);
    row(['إسهام المجموعة 5 في القيصريات', 'Group 5 share of all CS'], b['5'].cs, R.sumCS);
  }
  const csF = files.filter(isCS);
  const cl = csF.map(f => classify(f.tree).cls).filter(Boolean);
  row(['قيصريات غير مبررة أو قابلة للتجنب في العينة (ج + د)', 'Avoidable or unjustified CS in sample (C + D)'], cl.filter(c => c === 'C' || c === 'D').length, cl.length);
  const ms = files.map(matchStatus).filter(Boolean);
  row(['تطابق جدول الإكسيل مع الملفات', 'Spreadsheet–file concordance'], ms.filter(m => m === 'match').length, ms.length);
  const dp = files.map(docPct).filter(x => x != null);
  out.push({ label: ['متوسط اكتمال التوثيق', 'Mean documentation completeness'], n: null, d: dp.length, p: dp.length ? dp.reduce((a, b) => a + b, 0) / dp.length : null, mean: true });
  const pg = files.map(f => (f.doc || {})[DOC_PARTOGRAM]).filter(a => a === 'y' || a === 'n');
  row(['ملفات العينة ببارتوجرام مكتمل', 'Sample files with a completed partogram'], pg.filter(a => a === 'y').length, pg.length);
  const cr = csF.map(consentRating).filter(Boolean);
  row(['إقرار مستنير مستوفٍ', 'Fully informed consent'], cr.filter(c => c === 'informed').length, cr.length);
  const pp = ppfpData(v).rows[0];
  row(pp.label, pp.n, pp.d);
  QM_MANUAL.forEach(([k, label]) => { const q = (v.qm || {})[k] || {}; row(label, num(q.n), num(q.d)); });
  const w = whoTotal(v);
  out.push({ label: ['بطاقة WHO: الدرجة الإجمالية', 'WHO scorecard: total score'], n: w.any ? w.total : null, d: 40, p: w.any ? pct(w.total, 40) : null });
  return out;
}

function whoTotal(v) {
  let total = 0, any = false;
  WHO.forEach((_, i) => { const s = num(((v.who || {})[i] || {}).s); if (s != null) { total += s; any = true; } });
  return { total, any };
}

function timerInfo(v) {
  if (!v || !v.timer || !v.timer.start) return null;
  const el = (Date.now() - v.timer.start) / 60000;
  const d = DURATIONS[v.info.mode || '3h']; let acc = 0;
  for (let i = 0; i < d.length; i++) { if (el < acc + d[i]) return { el, i, left: acc + d[i] - el }; acc += d[i]; }
  return { el, i: -1, over: el - acc };
}
const mmss = m => { const t = Math.max(0, Math.floor(m * 60)); return `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };

/* ---------- live calculated regions ---------- */
const CALC = {
  rcell(arg) {
    const [g, k] = arg.split('|'); const R = robsonCalc(V());
    if (g === 'tot') return k === 'n' ? (R.anyN ? R.sumN : '–') : k === 'cs' ? (R.anyN ? R.sumCS : '–') : k === 'rate' ? fmt(pct(R.sumCS, R.sumN)) : '–';
    const r = R.by[g]; return fmt(r[k]);
  },
  checks() {
    return checks(V()).map(c => `<div class="chk s-${c.status}"><span class="dot"></span><span class="ct">${esc(L(c.label))}</span><span class="cd">${esc(c.detail)}</span>${c.status !== 'na' ? badge(U(c.status), c.status) : ''}</div>`).join('');
  },
  overall() {
    const { D, CS } = totals(V());
    return `${esc(U('totalDel'))}: <b>${D ?? '–'}</b> · ${esc(U('overallRate'))}: <b>${fmt(pct(CS, D))}%</b>`;
  },
  docpct() { const f = V().files[state.fileIdx]; const p = docPct(f); const r = docRating(p); return `${esc(U('docPct'))}: <b>${fmt(p, 0)}%</b> ${r ? badge(U(r), r === 'good' ? 'ok' : r === 'accept' ? 'warn' : 'err') : ''}`; },
  ppfp() {
    const P = ppfpData(V());
    let h = P.rows.map(r => `<tr><td>${esc(L(r.label))}</td><td class="n">${r.n == null ? '–' : r.n} / ${r.d == null ? '–' : r.d}</td><td class="n"><b>${fmt(pct(r.n, r.d))}%</b></td></tr>`).join('');
    if (P.stockCheck) h += `<tr><td>${esc(lang === 'ar' ? 'اللوالب المسجلة مقابل المنصرفة' : 'IUDs recorded vs issued')}</td><td class="n">${P.stockCheck.recorded} / ${P.stockCheck.stock}</td><td>${badge(P.stockCheck.recorded === P.stockCheck.stock ? U('ok') : U('warn'), P.stockCheck.recorded === P.stockCheck.stock ? 'ok' : 'warn')}</td></tr>`;
    return `<table class="tbl"><tbody>${h}</tbody></table>`;
  },
  whototal() { const w = whoTotal(V()); return `${esc(U('total'))}: <b>${w.any ? w.total : '–'} / 40</b>`; }
};
function refreshCalc() { document.querySelectorAll('[data-calc]').forEach(el => { const f = CALC[el.dataset.calc]; if (f) el.innerHTML = f(el.dataset.arg || ''); }); }

/* ---------- screens ---------- */
function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = U('appName');
  const app = $('#app');
  if (state.screen === 'home' || !V()) { state.screen = 'home'; app.innerHTML = renderHome(); return; }
  app.innerHTML = renderVisit();
  refreshCalc(); updateTimerBar();
}

function header(inner, o = {}) {
  return `<header class="top${o.cls ? ' ' + o.cls : ''}"><div class="hrow">${inner}<button class="lang" data-act="lang" aria-label="language">${lang === 'ar' ? 'EN' : 'ع'}</button></div>${o.extra || ''}</header>`;
}
const ICONS = {
  info: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3.5h6v3H9zM8.5 11h7M8.5 15h4.5"/>',
  s1: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  s2: '<path d="M4 6.5l1.8 1.8L9 5M4 13.5l1.8 1.8L9 12M12.5 7h7.5M12.5 14h7.5M4 20h16"/>',
  s3: '<path d="M3 7.5A2 2 0 015 5.5h4l2 2h8a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  s4: '<path d="M12 20s-7-4.4-7-9.8A4 4 0 0112 7.6a4 4 0 017 2.6C19 15.6 12 20 12 20z"/>',
  s5: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6"/>',
  s6: '<path d="M5.5 21V4M5.5 4.5h11l-2.2 4 2.2 4h-11"/>',
  report: '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>'
};
const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] || ''}</svg>`;
function progress(v) {
  const R = robsonCalc(v);
  const done = [!!v.info.hospital, R.anyN, (v.sample || {}).list && v.sample.list.length > 0, (v.files || []).length > 0,
    num((v.ppfp || {}).fpWomen) != null, Object.values(v.ward || {}).some(w => w && (w.s || w.n)), whoTotal(v).any];
  return done.filter(Boolean).length;
}

function renderHome() {
  const list = visits.length ? visits.map(v => { const pr = progress(v); return `
    <div class="vitem">
      <button class="vopen" data-act="open" data-id="${v.id}">
        <span class="vtop"><b>${esc(v.info.hospital || U('untitled'))}</b><span class="vdate">${esc(v.info.date || '')}</span></span>
        <small>${esc([govText(v.info), v.info.sector === 'gov' ? U('sectorGov') : v.info.sector === 'priv' ? U('sectorPriv') : ''].filter(Boolean).join(' · '))}${(v.files || []).length ? ` · ${(v.files || []).length} ${esc(U('files'))}` : ''}</small>
        <span class="bar"><i style="width:${Math.round(pr / 7 * 100)}%"></i></span>${syncBadge(v)}
      </button>
      <button class="iconbtn danger" data-act="delvisit" data-id="${v.id}" aria-label="${esc(U('del'))}"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg></button>
    </div>`; }).join('') : `<div class="empty">${icon('s3')}<p>${esc(U('noVisits'))}</p></div>`;
  return header(`<div class="brand">${icon('info')}</div><div class="htitle"><b>${esc(U('appName'))}</b><small>${esc(U('appSub'))}</small></div>`, { cls: 'hero',
    extra: `<div class="herobody"><p>${esc(lang === 'ar' ? 'زيارة واحدة من ساعتين إلى ثلاث ساعات: الأرقام، ثم الملفات، ثم القسم.' : 'One visit of two to three hours: the numbers, then the files, then the ward.')}</p>
      <button class="cta" data-act="newvisit">+ ${esc(U('newVisit'))}</button></div>` }) + `
  <main class="wrap">
    ${syncCard()}
    ${card(`${U('visits')} <span class="count">${visits.length}</span>`, list, { raw: true })}
    ${card('', `<p class="muted">${esc(U(syncOn() ? 'savedSync' : 'savedLocal'))}</p><p class="muted">${esc(U('privacy'))}</p><p class="muted small">${esc(U('version'))} 14 · 2026-12-28</p>
      <div class="btns"><button data-act="backup">${esc(U('backup'))}</button>
      <label class="btnlike">${esc(U('restore'))}<input type="file" accept="application/json,.json" data-act-change="restore" hidden></label></div>
      <p class="muted small">${esc(U('installHint'))}</p>`)}
  </main>`;
}

function renderVisit() {
  const v = V();
  const nav = STEPS.map(s => `<button class="${state.step === s.id ? 'on' : ''}" data-act="step" data-step="${s.id}">${icon(s.id)}<span>${esc(L(s.nav))}</span></button>`).join('');
  const si = STEPS.findIndex(s => s.id === state.step), dur = DURATIONS[v.info.mode || '3h'][si];
  const step = STEPS.find(s => s.id === state.step);
  let body = '';
  if (state.step === 's3' && state.fileIdx != null && v.files[state.fileIdx]) body = renderFile();
  else body = ({ info: renderInfo, s1: renderS1, s2: renderS2, s3: renderS3, s4: renderS4, s5: renderS5, s6: renderS6, report: renderReport })[state.step]();
  return header(`<button class="ghost" data-act="home">‹ ${esc(U('home'))}</button><div class="htitle"><b>${esc(v.info.hospital || U('untitled'))}</b><small id="timerbar"></small></div>`) +
    `<main class="wrap"><div class="stephead"><span class="sicon">${icon(step.id)}</span><div><small>${si > 0 && si < 7 ? (lang === 'ar' ? 'المرحلة ' : 'Step ') + si : ''}</small><h2>${esc(L(step.title).replace(/^(المرحلة|Step) \d+:\s*/, ''))}</h2></div>${dur ? `<span class="dur">${dur} ${esc(U('min'))}</span>` : ''}</div>${body}</main><nav class="steps">${nav}</nav>`;
}

function renderInfo() {
  const v = V(), d = DURATIONS[v.info.mode || '3h'];
  let acc = 0;
  const tt = STEPS.slice(0, 7).map((s, i) => { const r = `<tr><td>${esc(L(s.title))}</td><td class="n">${d[i]} ${esc(U('min'))}</td><td class="n">${Math.floor(acc / 60)}:${String(acc % 60).padStart(2, '0')}</td></tr>`; acc += d[i]; return r; }).join('');
  return card('', `
    ${field(U('hospital'), inp('info.hospital'))}
    <div class="g2">${field(U('sector'), sel('info.sector', [['gov', U('sectorGov')], ['priv', U('sectorPriv')], ['other', U('sectorOther')]]))}
    ${field(U('governorate'), selL('info.gov', GOVS))}</div>
    <div class="g2">${field(U('date'), inp('info.date', { type: 'date' }))}
    ${field(U('reviewer'), inp('info.reviewer'))}</div>
    <div class="fieldset"><span class="flabel">${esc(U('period'))}</span><div class="g2">
      ${field(lang === 'ar' ? 'من' : 'From', inp('info.periodFrom', { type: 'date' }))}
      ${field(lang === 'ar' ? 'إلى' : 'To', inp('info.periodTo', { type: 'date' }))}</div></div>
    <div class="fieldset"><span class="flabel">${esc(U('met'))}</span>${multi('info.metList', ROLES)}
      ${inp('info.met', { ph: lang === 'ar' ? 'آخرون (اختياري)' : 'Others (optional)' })}</div>`) +
    card(U('timer'), `
      <div class="crow"><div class="clabel">${esc(U('length'))}</div>${tri('info.mode', { vals: ['3h', '2h'], labels: { '3h': U('len3'), '2h': U('len2') } })}</div>
      <div class="btns">${v.timer.start ? `<button data-act="timerreset">${esc(U('resetTimer'))}</button>` : `<button class="primary" data-act="timerstart">${esc(U('startTimer'))}</button>`}</div>
      ${tw(`<table class="tbl"><thead><tr><th>${esc(U('timetable'))}</th><th>${esc(U('min'))}</th><th>⏱</th></tr></thead><tbody>${tt}</tbody></table>`)}`) +
    card(U('dataList'), DATA_LIST.map((t, i) => checkRow(`avail.${i}`, L(t), { vals: ['y', 'n'], labels: { y: U('available'), n: U('notAvail') } })).join(''));
}

function renderS1() {
  const s = 'stats';
  const rows = GROUPS.map(([g, desc]) => `<tr><td><b>${g}</b><small class="gd">${esc(L(desc))}</small></td>
    <td>${inp(`robson.${g}.n`, { type: 'number', cls: 'ni' })}</td><td>${inp(`robson.${g}.cs`, { type: 'number', cls: 'ni' })}</td>
    <td class="n" data-calc="rcell" data-arg="${g}|size"></td><td class="n" data-calc="rcell" data-arg="${g}|rate"></td><td class="n" data-calc="rcell" data-arg="${g}|rel"></td></tr>`).join('');
  return card(U('statsTitle'), `<div class="g2">
      ${[['vdTotal', 'vd'], ['vdPrimi', 'vdPrimi'], ['vdMulti', 'vdMulti'], ['vbac', 'vbac'], ['instr', 'instr'], ['csTotal', 'cs'], ['csPrim', 'csPrim'], ['csRep', 'csRep'], ['csAfterVd', 'csAfterVd']]
        .map(([l, k]) => field(U(l), inp(`${s}.${k}`, { type: 'number' }))).join('')}</div>
      <p class="big-num" data-calc="overall"></p>`) +
    card(U('robsonTable'), tw(`<table class="tbl robson"><thead><tr><th>${esc(U('group'))}</th><th>${esc(U('women'))}</th><th>${esc(U('cs'))}</th><th>${esc(U('size'))}</th><th>${esc(U('rate'))}</th><th>${esc(U('contrib'))}</th></tr></thead>
      <tbody>${rows}<tr class="tot"><td>${esc(U('total'))}</td><td class="n" data-calc="rcell" data-arg="tot|n"></td><td class="n" data-calc="rcell" data-arg="tot|cs"></td><td class="n">100</td><td class="n" data-calc="rcell" data-arg="tot|rate"></td><td class="n">100</td></tr></tbody></table>`)) +
    card(U('checks'), `<p class="muted small">${esc(U('checksHint'))}</p><div data-calc="checks"></div>`);
}

function renderS2() {
  const v = V(), sm = v.sample || {};
  const list = (sm.list || []).length ? `<p>${esc(U('rowsToPull'))}:</p><div class="pills">${sm.list.map(n => `<span>${n}</span>`).join('')}</div>` : '';
  const crit = `<table class="tbl"><tbody>${CRITERIA.map(([a, b, c]) => `<tr><td><b>${esc(L(a))}</b></td><td>${esc(L(b))}</td><td class="n small">${esc(c)}</td></tr>`).join('')}</tbody></table>`;
  return card(U('sampleDraw'), `<div class="g2">${field(U('sampleN'), inp('sample.N', { type: 'number' }))}${field(U('sampleK'), inp('sample.K', { type: 'number', ph: v.info.mode === '2h' ? '6' : '8–10' }))}</div>
      <div class="crow"><div class="clabel">${esc(U('method'))}</div>${tri('sample.method', { vals: ['rand', 'sys'], labels: { rand: U('mRand'), sys: U('mSys') } })}</div>
      <div class="btns"><button class="primary" data-act="draw">${esc(U('draw'))}</button></div>${list}`) +
    card(U('classes'), Object.keys(CLASSES).map(k => badge(L(CLASSES[k].label), CLASSES[k].color)).join(' ') + `<p class="muted small">${esc(lang === 'ar' ? 'يُستكمل التصنيف لكل ملف في المرحلة 3 عبر شجرة القرار.' : 'Each file is classified in Step 3 using the decision tree.')}</p>`) +
    `<details class="card"><summary><h3>${esc(U('criteria'))}</h3></summary>${tw(crit)}</details>` +
    `<details class="card"><summary><h3>${esc(U('nonInd'))}</h3></summary><ul>${NON_IND.map(t => `<li>${esc(L(t))}</li>`).join('')}</ul></details>`;
}

function fileRowSummary(f) {
  const c = isCS(f) ? classify(f.tree).cls : null;
  const p = docPct(f), cr = isCS(f) ? consentRating(f) : null, ms = matchStatus(f);
  return { c, p, cr, ms };
}

function renderS3() {
  const v = V();
  const rows = v.files.map((f, i) => {
    const s = fileRowSummary(f);
    const type = f.type === 'vd' ? U('tVD') : f.type === 'rep' ? U('tRep') : U('tPrim');
    return `<tr class="click" data-act="openfile" data-i="${i}"><td><b>${esc(f.code || '')}</b><small class="gd">${esc(type)}${f.missing ? ' · ' + esc(U('missingFile')) : ''}</small></td>
      <td>${esc(f.groupFile || '')}</td>
      <td>${s.c ? badge(L(CLASSES[s.c].label).split(' ')[0], CLASSES[s.c].color) : (isCS(f) && !f.missing ? '–' : '')}</td>
      <td class="n">${fmt(s.p, 0)}${s.p != null ? '%' : ''}</td>
      <td>${s.cr ? badge(U(s.cr), s.cr === 'informed' ? 'ok' : s.cr === 'formal' ? 'warn' : 'err') : ''}</td>
      <td>${s.ms ? badge(U(s.ms === 'match' ? 'matchAll' : 'mismatch'), s.ms === 'match' ? 'ok' : 'err') : ''}</td></tr>`;
  }).join('');
  const target = v.info.mode === '2h' ? 6 : 10;
  return `<div class="btns"><button class="primary" data-act="addfile">+ ${esc(U('addFile'))}</button><span class="muted">${v.files.length} / ${target}</span></div>` +
    (v.files.length ? card('', tw(`<table class="tbl"><thead><tr><th>${esc(U('fileCode'))}</th><th>${esc(U('group'))}</th><th>${esc(lang === 'ar' ? 'الفئة' : 'Class')}</th><th>${esc(U('docPct'))}</th><th>${esc(lang === 'ar' ? 'الإقرار' : 'Consent')}</th><th>${esc(lang === 'ar' ? 'المطابقة' : 'Match')}</th></tr></thead><tbody>${rows}</tbody></table>`)) : '') +
    card('', `<p class="muted small">${esc(U('privacy'))}</p>`);
}

function renderFile() {
  const v = V(), i = state.fileIdx, f = v.files[i], P = `files.${i}`;
  const gopts = GROUPS.map(([g]) => [g, g]);
  let h = `<div class="btns"><button data-act="closefile">‹ ${esc(U('files'))}</button></div>`;
  h += card('', `<div class="g2">${field(U('fileCode'), inp(`${P}.code`))}
      ${field(U('fileType'), sel(`${P}.type`, [['prim', U('tPrim')], ['rep', U('tRep')], ['vd', U('tVD')]]))}</div>
      <div class="crow"><div class="clabel">${esc(U('missingFile'))}</div>${tri(`${P}.missing`, { vals: ['y'], labels: { y: U('yes') } })}</div>`);
  if (f.missing) return h + `<div class="btns"><button class="ghost danger" data-act="delfile">${esc(U('remove'))}</button></div>`;
  h += card(U('matchT'), `<div class="g2">${field(U('groupFile'), sel(`${P}.groupFile`, gopts))}${field(U('groupSheet'), sel(`${P}.groupSheet`, gopts))}</div>
      ${isCS(f) ? `<div class="g2">${field(U('indFile'), indSel(`${P}.indFile`))}${field(U('indSheet'), indSel(`${P}.indSheet`))}</div>` : ''}
      ${MATCH.map((t, k) => checkRow(`${P}.match.${k}`, L(t))).join('')}`);
  if (isCS(f)) {
    const r = classify(f.tree);
    const qs = r.path.map(q => `<div class="tq"><div>${esc(L(TREE[q].text))}</div><span class="tri">
      <button class="chip c-y${(f.tree || {})[q] === 'y' ? ' on' : ''}" data-act="tree" data-q="${q}" data-v="y">${esc(U('yes'))}</button>
      <button class="chip c-n${(f.tree || {})[q] === 'n' ? ' on' : ''}" data-act="tree" data-q="${q}" data-v="n">${esc(U('no'))}</button></span></div>`).join('');
    h += card(U('treeT'), qs + `<div class="tres">${r.cls ? badge(L(CLASSES[r.cls].label), CLASSES[r.cls].color) : `<span class="muted">${esc(U('notClassified'))}</span>`}</div>
      <details><summary class="small">${esc(U('criteria'))}</summary>${tw(`<table class="tbl"><tbody>${CRITERIA.map(([a, b, c]) => `<tr><td><b>${esc(L(a))}</b></td><td>${esc(L(b))}</td><td class="small">${esc(c)}</td></tr>`).join('')}</tbody></table>`)}</details>`);
  }
  h += card(U('docT'), DOC.map((t, k) => checkRow(`${P}.doc.${k}`, L(t))).join('') + `<p class="big-num" data-calc="docpct"></p>`);
  if (isCS(f)) {
    const cr = consentRating(f);
    h += card(U('consT'), CONSENT.map((t, k) => checkRow(`${P}.cons.${k}`, L(t))).join('') +
      `<p>${esc(U('rating'))}: ${cr ? badge(U(cr), cr === 'informed' ? 'ok' : cr === 'formal' ? 'warn' : 'err') : '–'}</p>`);
  }
  const fpOpts = [['none', U('fpNone')], ['ppiud', U('fpPPIUD')], ['csiud', U('fpCSIUD')], ['impl', U('fpImpl')], ['pop', U('fpPOP')], ['other', U('fpOther')]];
  h += card(U('fpT'), field(U('fpMethod'), sel(`${P}.fp`, fpOpts)) + checkRow(`${P}.fpCouns`, U('fpCouns'), { noNA: true }));
  h += card(U('notes'), area(`${P}.notes`));
  h += `<div class="btns"><button class="primary" data-act="closefile">${esc(U('done'))}</button><button class="ghost danger" data-act="delfile">${esc(U('remove'))}</button></div>`;
  return h;
}

function renderS4() {
  const v = V(), t = totals(v);
  const ph = x => x == null ? '' : String(x);
  return card(U('ppfpInputs'), `<div class="g2">
      ${field(U('deliveries'), inp('ppfp.deliveries', { type: 'number', ph: ph(t.D) }))}
      ${field(U('vd'), inp('ppfp.vd', { type: 'number', ph: ph(t.VD) }))}
      ${field(U('cs'), inp('ppfp.cs', { type: 'number', ph: ph(t.CS) }))}
      ${field(U('fpWomen'), inp('ppfp.fpWomen', { type: 'number' }))}
      ${field(U('iudVD'), inp('ppfp.iudVD', { type: 'number' }))}
      ${field(U('iudCS'), inp('ppfp.iudCS', { type: 'number' }))}
      ${field(U('otherM'), inp('ppfp.other', { type: 'number' }))}
      ${field(U('iudStock'), inp('ppfp.iudStock', { type: 'number' }))}</div>`) +
    card(U('indicators'), `<div data-calc="ppfp"></div>`) +
    card(U('checks'), PPFP_CHECKS.map((t, i) => checkRow(`ppfpChk.${i}`, L(t))).join(''));
}

function renderS5() {
  const v = V();
  const st = STATIONS.map(([name, ver], i) => `<div class="station"><div class="crow"><div class="clabel"><b>${esc(L(name))}</b><small class="gd">${esc(U('verify'))}: ${esc(L(ver))}</small></div>${tri(`ward.${i}.s`)}</div>${inp(`ward.${i}.n`, { ph: U('notes') })}</div>`).join('');
  const iv = [0, 1].map(w => `<div class="station"><b>${esc(U('woman'))} ${w + 1}</b>${INTERVIEW_Q.map((q, k) => checkRow(`interviews.${w}.${k}`, L(q), { noNA: true })).join('')}${inp(`interviews.${w}.n`, { ph: U('notes') })}</div>`).join('');
  return card(U('stations'), st) + card(U('liveCase'), area('live')) + card(U('interviews'), iv) + card(U('staff'), area('staff'));
}

function renderS6() {
  const v = V();
  const who = WHO.map(([d, max], i) => `<div class="whorow"><div class="whohead"><span>${i + 1}. ${esc(L(d))}</span><span class="whosel">${selNum(`who.${i}.s`, max)}<small>/ ${max}</small></span></div>${inp(`who.${i}.e`, { ph: U('evidence') })}</div>`).join('');
  const qm = QM_MANUAL.map(([k, label]) => `<div class="crow"><div class="clabel">${esc(L(label))}</div><span class="nd">${inp(`qm.${k}.n`, { type: 'number', cls: 'ni', ph: U('num') })} / ${inp(`qm.${k}.d`, { type: 'number', cls: 'ni', ph: U('den') })}</span></div>`).join('');
  const fd = (v.findings || []).map((f, i) => `<div class="station">
      ${field(U('finding'), area(`findings.${i}.t`))}
      <div class="crow"><div class="clabel">${esc(U('grade'))}</div>${tri(`findings.${i}.g`, { vals: ['crit', 'maj', 'min'], labels: { crit: U('gCrit'), maj: U('gMaj'), min: U('gMin') } })}</div>
      ${field(U('action'), inp(`findings.${i}.a`))}
      <div class="g2">${field(U('owner'), selL(`findings.${i}.o`, ROLES.concat([['other', [lang === 'ar' ? 'أخرى' : 'Other', 'Other']]]), { rerender: true }) + ((v.findings[i] || {}).o === 'other' ? inp(`findings.${i}.oOther`, { ph: U('owner') }) : ''))}
      ${field(U('deadline'), inp(`findings.${i}.d`, { type: 'date' }))}</div>
      ${field(U('fuInd'), inp(`findings.${i}.k`))}
      <button class="ghost danger" data-act="delfinding" data-i="${i}">${esc(U('remove'))}</button></div>`).join('');
  return card(U('triang'), TRIANG.map((t, i) => checkRow(`triang.${i}`, L(t), { noNA: true })).join('')) +
    card(U('whoT'), who + `<p class="big-num" data-calc="whototal"></p>`) +
    card(U('qmT'), qm) +
    card(U('findings'), fd + `<div class="btns"><button data-act="addfinding">+ ${esc(U('addFinding'))}</button></div>`) +
    card(U('strengths'), area('strengths'));
}

/* ---------- report ---------- */
function reportHTML(v) {
  const I = v.info, R = robsonCalc(v);
  const sector = I.sector === 'gov' ? U('sectorGov') : I.sector === 'priv' ? U('sectorPriv') : I.sector === 'other' ? U('sectorOther') : '';
  const det = [[U('hospital'), I.hospital], [U('sector'), sector], [U('governorate'), govText(I)], [U('date'), I.date], [U('reviewer'), I.reviewer], [U('period'), periodText(I)], [U('met'), metText(I)], [U('length'), I.mode === '2h' ? U('len2') : U('len3')]]
    .map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b || '–')}</td></tr>`).join('');
  const ind = indicators(v).map(r => `<tr><td>${esc(L(r.label))}</td><td class="n">${r.mean ? `n = ${r.d}` : `${r.n == null ? '–' : r.n} / ${r.d == null ? '–' : r.d}`}</td><td class="n"><b>${fmt(r.p)}${r.p != null ? '%' : ''}</b></td></tr>`).join('');
  const who = WHO.map(([d, max], i) => { const w = (v.who || {})[i] || {}; return `<tr><td>${i + 1}. ${esc(L(d))}</td><td class="n">${max}</td><td class="n">${w.s == null || w.s === '' ? '–' : esc(w.s)}</td><td>${esc(w.e || '')}</td></tr>`; }).join('');
  const wt = whoTotal(v);
  const rob = R.anyN ? R.rows.map(r => `<tr><td>${r.g}</td><td class="n">${r.n == null ? '–' : r.n}</td><td class="n">${r.cs == null ? '–' : r.cs}</td><td class="n">${fmt(r.size)}</td><td class="n">${fmt(r.rate)}</td><td class="n">${fmt(r.rel)}</td></tr>`).join('') +
    `<tr class="tot"><td>${esc(U('total'))}</td><td class="n">${R.sumN}</td><td class="n">${R.sumCS}</td><td class="n">100</td><td class="n">${fmt(pct(R.sumCS, R.sumN))}</td><td class="n">100</td></tr>` : '';
  const dq = checks(v).filter(c => c.status === 'err' || c.status === 'warn').map(c => `<li>${badge(U(c.status), c.status)} ${esc(L(c.label))} <span class="muted">(${esc(c.detail)})</span></li>`).join('') +
    DATA_LIST.map((t, i) => (v.avail || {})[i] === 'n' ? `<li>${badge(U('notAvail'), 'err')} ${esc(L(t))}</li>` : '').join('');
  // classification by Robson group
  const files = (v.files || []);
  const csF = files.filter(f => !f.missing && isCS(f));
  const groupsUsed = [...new Set(csF.map(f => f.groupFile || '?'))];
  const clsKeys = ['A', 'B', 'C', 'D', 'R'];
  const clsTable = csF.length ? `<table class="tbl"><thead><tr><th>${esc(U('group'))}</th>${clsKeys.map(k => `<th>${esc(L(CLASSES[k].label).split(' ')[0])}</th>`).join('')}<th>${esc(U('total'))}</th></tr></thead><tbody>` +
    groupsUsed.map(g => { const fs = csF.filter(f => (f.groupFile || '?') === g); return `<tr><td>${esc(g)}</td>${clsKeys.map(k => `<td class="n">${fs.filter(f => classify(f.tree).cls === k).length}</td>`).join('')}<td class="n">${fs.length}</td></tr>`; }).join('') +
    `<tr class="tot"><td>${esc(U('total'))}</td>${clsKeys.map(k => `<td class="n">${csF.filter(f => classify(f.tree).cls === k).length}</td>`).join('')}<td class="n">${csF.length}</td></tr></tbody></table>` : '';
  const fileRows = files.map(f => {
    const s = fileRowSummary(f);
    const type = f.type === 'vd' ? U('tVD') : f.type === 'rep' ? U('tRep') : U('tPrim');
    return `<tr><td>${esc(f.code || '')}</td><td>${esc(type)}${f.missing ? ' (' + esc(U('missingFile')) + ')' : ''}</td><td>${esc(f.groupFile || '')} / ${esc(f.groupSheet || '')}</td><td>${esc(indLabel(f, 'indFile'))} / ${esc(indLabel(f, 'indSheet'))}</td>
      <td>${s.ms ? esc(U(s.ms === 'match' ? 'matchAll' : 'mismatch')) : ''}</td><td>${s.c ? esc(L(CLASSES[s.c].label)) : ''}</td><td class="n">${s.p == null ? '' : fmt(s.p, 0) + '%'}</td><td>${s.cr ? esc(U(s.cr)) : ''}</td><td>${esc(f.notes || '')}</td></tr>`;
  }).join('');
  const P = ppfpData(v);
  const pp = P.rows.map(r => `<tr><td>${esc(L(r.label))}</td><td class="n">${r.n == null ? '–' : r.n} / ${r.d == null ? '–' : r.d}</td><td class="n">${fmt(pct(r.n, r.d))}%</td></tr>`).join('');
  const ward = STATIONS.map(([name], i) => { const w = (v.ward || {})[i] || {}; return `<tr><td>${esc(L(name))}</td><td>${w.s ? esc(U(w.s === 'y' ? 'yes' : w.s === 'n' ? 'no' : 'na')) : '–'}</td><td>${esc(w.n || '')}</td></tr>`; }).join('');
  const ivs = INTERVIEW_Q.map((q, k) => { const ans = [0, 1].map(w => ((v.interviews || [])[w] || {})[k]).filter(Boolean); return `<tr><td>${esc(L(q))}</td><td class="n">${ans.filter(a => a === 'y').length} / ${ans.length}</td></tr>`; }).join('');
  const gl = { crit: U('gCrit'), maj: U('gMaj'), min: U('gMin') };
  const fd = (v.findings || []).map(f => `<tr><td>${esc(f.t || '')}</td><td>${esc(gl[f.g] || '')}</td><td>${esc(f.a || '')}</td><td>${esc(ownerText(f))}</td><td>${esc(f.d || '')}</td><td>${esc(f.k || '')}</td></tr>`).join('');
  const sec = (t, b) => b ? `<h3>${esc(t)}</h3>${b}` : '';
  return `<div class="report">
    <h1>${esc(lang === 'ar' ? 'تقرير زيارة إشرافية لقسم الولادة' : 'Maternity unit supervisory visit report')}</h1>
    ${sec(U('rDetails'), `<table class="tbl kv">${det}</table>`)}
    ${sec(U('rIndicators'), `<table class="tbl"><thead><tr><th>${esc(U('indicator'))}</th><th>${esc(U('fraction'))}</th><th>%</th></tr></thead><tbody>${ind}</tbody></table>`)}
    ${sec(U('whoT'), `<table class="tbl"><thead><tr><th></th><th>${esc(U('maxScore'))}</th><th>${esc(U('score'))}</th><th>${esc(U('evidence'))}</th></tr></thead><tbody>${who}<tr class="tot"><td>${esc(U('total'))}</td><td class="n">40</td><td class="n">${wt.any ? wt.total : '–'}</td><td></td></tr></tbody></table>`)}
    ${sec(U('rRobson'), rob ? `<table class="tbl"><thead><tr><th>${esc(U('group'))}</th><th>${esc(U('women'))}</th><th>${esc(U('cs'))}</th><th>${esc(U('size'))}</th><th>${esc(U('rate'))}</th><th>${esc(U('contrib'))}</th></tr></thead><tbody>${rob}</tbody></table>` : '')}
    ${sec(U('rChecks'), dq ? `<ul class="plain">${dq}</ul>` : '')}
    ${sec(U('rClass'), clsTable)}
    ${sec(U('rFiles'), fileRows ? `<table class="tbl small"><thead><tr><th>${esc(U('fileCode'))}</th><th>${esc(U('fileType'))}</th><th>${esc(U('group'))}</th><th>${esc(lang === 'ar' ? 'السبب' : 'Indication')}</th><th>${esc(lang === 'ar' ? 'المطابقة' : 'Match')}</th><th>${esc(lang === 'ar' ? 'الفئة' : 'Class')}</th><th>${esc(U('docPct'))}</th><th>${esc(lang === 'ar' ? 'الإقرار' : 'Consent')}</th><th>${esc(U('notes'))}</th></tr></thead><tbody>${fileRows}</tbody></table>` : '')}
    ${sec(U('fpT'), `<table class="tbl"><tbody>${pp}</tbody></table>`)}
    ${sec(U('rWard'), `<table class="tbl"><tbody>${ward}</tbody></table>` + (v.live ? `<p><b>${esc(U('liveCase'))}:</b> ${esc(v.live)}</p>` : '') + `<table class="tbl"><thead><tr><th>${esc(U('interviews'))}</th><th>${esc(U('yes'))}</th></tr></thead><tbody>${ivs}</tbody></table>` + (v.staff ? `<p><b>${esc(U('staff'))}:</b> ${esc(v.staff)}</p>` : ''))}
    ${sec(U('findings'), fd ? `<table class="tbl small"><thead><tr><th>${esc(U('finding'))}</th><th>${esc(U('grade'))}</th><th>${esc(U('action'))}</th><th>${esc(U('owner'))}</th><th>${esc(U('deadline'))}</th><th>${esc(U('fuInd'))}</th></tr></thead><tbody>${fd}</tbody></table>` : '')}
    ${sec(U('strengths'), v.strengths ? `<p class="pre">${esc(v.strengths)}</p>` : '')}
  </div>`;
}

function renderReport() {
  return `<div class="btns noprint"><button class="primary" data-act="print">${esc(U('printPdf'))}</button><button data-act="excel">${esc(U('excel'))}</button><button data-act="share">${esc(U('share'))}</button></div>` + tw(reportHTML(V()));
}

/* ---------- Excel ---------- */
function workbook(v) {
  const XL = window.XLSX, wb = XL.utils.book_new();
  const add = (name, aoa, widths) => { const ws = XL.utils.aoa_to_sheet(aoa); if (widths) ws['!cols'] = widths.map(w => ({ wch: w })); XL.utils.book_append_sheet(wb, ws, name); };
  const I = v.info, R = robsonCalc(v), yn = a => a === 'y' ? U('yes') : a === 'n' ? U('no') : a === 'na' ? U('na') : '';
  add(lang === 'ar' ? 'الزيارة' : 'Visit', [[U('hospital'), I.hospital || ''], [U('sector'), I.sector === 'gov' ? U('sectorGov') : I.sector === 'priv' ? U('sectorPriv') : I.sector === 'other' ? U('sectorOther') : ''], [U('governorate'), govText(I)], [U('date'), I.date || ''], [U('reviewer'), I.reviewer || ''], [U('period'), periodText(I)], [U('met'), metText(I)], [U('length'), I.mode === '2h' ? U('len2') : U('len3')]], [30, 50]);
  add(lang === 'ar' ? 'المؤشرات' : 'Indicators', [[U('indicator'), U('num'), U('den'), '%']].concat(indicators(v).map(r => [L(r.label), r.mean ? '' : r.n, r.d, r.p == null ? '' : Math.round(r.p * 10) / 10])), [55, 10, 10, 8]);
  add(lang === 'ar' ? 'روبسون' : 'Robson', [[U('group'), '', U('women'), U('cs'), U('size'), U('rate'), U('contrib')]].concat(R.rows.map((r, i) => [r.g, L(GROUPS[i][1]), r.n, r.cs, r.size == null ? '' : Math.round(r.size * 10) / 10, r.rate == null ? '' : Math.round(r.rate * 10) / 10, r.rel == null ? '' : Math.round(r.rel * 10) / 10]))
    .concat([[U('total'), '', R.sumN, R.sumCS, 100, R.sumN ? Math.round(1000 * R.sumCS / R.sumN) / 10 : '', 100]]), [6, 40, 10, 10, 10, 10, 10]);
  add(lang === 'ar' ? 'الفحوص' : 'Checks', [[U('checks'), U('rating'), U('value')]].concat(checks(v).map(c => [L(c.label), c.status === 'na' ? '' : U(c.status), c.detail]))
    .concat([[], [U('dataList'), '', '']]).concat(DATA_LIST.map((t, i) => [L(t), (v.avail || {})[i] === 'y' ? U('available') : (v.avail || {})[i] === 'n' ? U('notAvail') : '', ''])), [60, 12, 14]);
  const fh = [U('fileCode'), U('fileType'), U('missingFile'), U('groupFile'), U('groupSheet'), U('indFile'), U('indSheet'), lang === 'ar' ? 'المطابقة' : 'Match', lang === 'ar' ? 'الفئة' : 'Class', U('docPct') + ' %', lang === 'ar' ? 'الإقرار' : 'Consent', U('fpMethod'), U('fpCouns'), U('notes')]
    .concat(MATCH.map((_, k) => 'M' + (k + 1)), DOC.map((_, k) => 'D' + (k + 1)), CONSENT.map((_, k) => 'C' + (k + 1)), ['Q1', 'Q2', 'Q3', 'Q4', 'Q5']);
  const fr = (v.files || []).map(f => { const s = fileRowSummary(f); return [f.code || '', f.type || 'prim', f.missing === 'y' ? U('yes') : '', f.groupFile || '', f.groupSheet || '', indLabel(f, 'indFile'), indLabel(f, 'indSheet'), s.ms ? U(s.ms === 'match' ? 'matchAll' : 'mismatch') : '', s.c ? L(CLASSES[s.c].label) : '', s.p == null ? '' : Math.round(s.p), s.cr ? U(s.cr) : '', f.fp || '', yn(f.fpCouns), f.notes || '']
    .concat(MATCH.map((_, k) => yn((f.match || {})[k])), DOC.map((_, k) => yn((f.doc || {})[k])), CONSENT.map((_, k) => yn((f.cons || {})[k])), ['q1', 'q2', 'q3', 'q4', 'q5'].map(q => yn((f.tree || {})[q]))); });
  add(lang === 'ar' ? 'الملفات' : 'Files', [fh].concat(fr));
  add(lang === 'ar' ? 'المفتاح' : 'Key', [['M', U('matchT')]].concat(MATCH.map((t, k) => ['M' + (k + 1), L(t)]), [['D', U('docT')]], DOC.map((t, k) => ['D' + (k + 1), L(t)]), [['C', U('consT')]], CONSENT.map((t, k) => ['C' + (k + 1), L(t)]), Object.keys(TREE).map(q => [q.toUpperCase(), L(TREE[q].text)])), [6, 70]);
  const P = ppfpData(v);
  add(lang === 'ar' ? 'تنظيم الأسرة' : 'FP', [[U('indicator'), U('num'), U('den'), '%']].concat(P.rows.map(r => [L(r.label), r.n ?? '', r.d ?? '', pct(r.n, r.d) == null ? '' : Math.round(pct(r.n, r.d) * 10) / 10]), [[]], PPFP_CHECKS.map((t, i) => [L(t), yn((v.ppfpChk || {})[i])])), [55, 10, 10, 8]);
  add(lang === 'ar' ? 'القسم' : 'Ward', [[U('stations'), U('rating'), U('notes')]].concat(STATIONS.map(([n], i) => [L(n), yn(((v.ward || {})[i] || {}).s), ((v.ward || {})[i] || {}).n || '']), [[], [U('liveCase'), v.live || ''], [U('staff'), v.staff || ''], [], [U('interviews'), U('woman') + ' 1', U('woman') + ' 2']], INTERVIEW_Q.map((q, k) => [L(q), yn(((v.interviews || [])[0] || {})[k]), yn(((v.interviews || [])[1] || {})[k])])), [45, 14, 50]);
  const wt = whoTotal(v);
  add('WHO', [['Domain', U('maxScore'), U('score'), U('evidence')]].concat(WHO.map(([d, m], i) => [L(d), m, num(((v.who || {})[i] || {}).s) ?? '', ((v.who || {})[i] || {}).e || '']), [[U('total'), 40, wt.any ? wt.total : '', '']]), [45, 8, 8, 50]);
  const gl = { crit: U('gCrit'), maj: U('gMaj'), min: U('gMin') };
  add(lang === 'ar' ? 'خطة العمل' : 'Action plan', [[U('finding'), U('grade'), U('action'), U('owner'), U('deadline'), U('fuInd')]].concat((v.findings || []).map(f => [f.t || '', gl[f.g] || '', f.a || '', ownerText(f), f.d || '', f.k || '']), [[], [U('strengths'), v.strengths || '']]), [50, 10, 40, 20, 14, 30]);
  wb.Workbook = { Views: [{ RTL: lang === 'ar' }] };
  return wb;
}
function fileBase(v) {
  const name = `${lang === 'ar' ? 'زيارة' : 'Visit'} ${v.info.hospital || ''} ${v.info.date || ''}`.replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim();
  return name || 'Visit';
}
function downloadBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
function excelBlob(v) { return new Blob([XLSX.write(workbook(v), { bookType: 'xlsx', type: 'array' })], { type: XLSX_MIME }); }

/* ---------- actions ---------- */
const ACT = {
  lang() { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('mv_lang', lang); render(); },
  newvisit() { const v = newVisit(); state.vid = v.id; state.screen = 'visit'; state.step = 'info'; state.fileIdx = null; render(); window.scrollTo(0, 0); },
  open(b) { state.vid = b.dataset.id; state.screen = 'visit'; state.step = 'info'; state.fileIdx = null; render(); window.scrollTo(0, 0); },
  delvisit(b) { if (confirm(U('confirmDel'))) { visits = visits.filter(v => v.id !== b.dataset.id); saveNow(); render(); } },
  syncnow() { syncNow(true); },
  home() { saveNow(); scheduleSync(1000); state.screen = 'home'; state.vid = null; render(); window.scrollTo(0, 0); },
  step(b) { state.step = b.dataset.step; state.fileIdx = null; render(); window.scrollTo(0, 0); },
  set(b) {
    const v = V(), p = b.dataset.path; const cur = getP(v, p);
    setP(v, p, cur === b.dataset.v ? '' : b.dataset.v); touch(); render();
  },
  toggle(b) { const v = V(), p = b.dataset.path; const arr = (getP(v, p) || []).slice(); const i = arr.indexOf(b.dataset.v); if (i >= 0) arr.splice(i, 1); else arr.push(b.dataset.v); setP(v, p, arr); touch(); render(); },
  tree(b) { const f = V().files[state.fileIdx]; f.tree = f.tree || {}; f.tree[b.dataset.q] = f.tree[b.dataset.q] === b.dataset.v ? '' : b.dataset.v; touch(); render(); },
  timerstart() { const v = V(); v.timer.start = Date.now(); touch(); render(); },
  timerreset() { const v = V(); if (confirm(U('resetTimer') + '?')) { v.timer = {}; touch(); render(); } },
  draw() {
    const v = V(), sm = v.sample || (v.sample = {}); const N = num(sm.N), K = num(sm.K);
    if (!N || !K) return; const k = Math.min(K, N); let list = [];
    const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
    if (sm.method === 'sys') { const step = Math.floor(N / k); const start = 1 + rnd(step); for (let i = 0; i < k; i++) list.push(start + i * step); }
    else { const set = new Set(); while (set.size < k) set.add(1 + rnd(N)); list = [...set]; }
    sm.list = list.sort((a, b) => a - b); touch(); render();
  },
  addfile() {
    const v = V(); const n = v.files.length + 1;
    v.files.push({ code: `F-${String(n).padStart(2, '0')}`, type: 'prim', match: {}, tree: {}, doc: {}, cons: {} });
    state.fileIdx = v.files.length - 1; touch(); render(); window.scrollTo(0, 0);
  },
  openfile(b) { state.fileIdx = Number(b.dataset.i); render(); window.scrollTo(0, 0); },
  closefile() { state.fileIdx = null; render(); window.scrollTo(0, 0); },
  delfile() { const v = V(); if (confirm(U('remove') + '?')) { v.files.splice(state.fileIdx, 1); state.fileIdx = null; touch(); render(); } },
  addfinding() { const v = V(); (v.findings = v.findings || []).push({}); touch(); render(); },
  delfinding(b) { const v = V(); v.findings.splice(Number(b.dataset.i), 1); touch(); render(); },
  print() { window.print(); },
  excel() { const v = V(); downloadBlob(excelBlob(v), fileBase(v) + '.xlsx'); },
  async share() {
    const v = V(), file = new File([excelBlob(v)], fileBase(v) + '.xlsx', { type: XLSX_MIME });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: fileBase(v) }); } catch (e) { /* cancelled */ }
    } else { downloadBlob(file, file.name); alert(U('shareNA')); }
  },
  backup() { saveNow(); downloadBlob(new Blob([JSON.stringify({ app: 'maternity-visit', version: 1, exported: new Date().toISOString(), visits }, null, 1)], { type: 'application/json' }), `maternity-visits-backup-${today()}.json`); }
};
function touch() { const v = V(); if (v) v.updated = Date.now(); save(); scheduleSync(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const f = ACT[b.dataset.act]; if (f) { e.preventDefault(); f(b, e); }
});
function onField(e) {
  const el = e.target; if (!el.dataset || !el.dataset.path || el.tagName === 'BUTTON') return;
  let val = el.value;
  if (el.dataset.type === 'num') { val = val === '' ? '' : Number(val); if (el.max && val !== '' && val > Number(el.max)) { val = Number(el.max); el.value = val; } }
  setP(V(), el.dataset.path, val); touch(); refreshCalc();
  if (el.tagName === 'SELECT' && (/\.type$/.test(el.dataset.path) || el.dataset.rerender)) render();
  if (el.dataset.path === 'info.hospital') { const h = document.querySelector('.htitle b'); if (h) h.textContent = val || U('untitled'); }
}
document.addEventListener('input', onField);
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.actChange === 'restore') { restore(e.target); return; }
  if (e.target.tagName === 'SELECT') onField(e);
});
function restore(input) {
  const file = input.files && input.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result); const list = Array.isArray(data) ? data : data.visits;
      if (!Array.isArray(list)) throw new Error('format');
      list.forEach(v => { if (v && v.id) { const i = visits.findIndex(x => x.id === v.id); if (i >= 0) visits[i] = v; else visits.push(v); } });
      saveNow(); alert(U('restored') + ': ' + list.length); render();
    } catch (e) { alert('Invalid backup file'); }
  };
  r.readAsText(file);
}

/* ---------- timer bar ---------- */
function updateTimerBar() {
  const el = document.getElementById('timerbar'); if (!el) return;
  const v = V(); const t = timerInfo(v);
  if (!t) { el.textContent = ''; return; }
  if (t.i >= 0) el.innerHTML = `⏱ ${mmss(t.el)} · ${esc(U('nowStep'))}: ${esc(L(STEPS[t.i].nav))} · ${Math.ceil(t.left)} ${esc(U('min'))} ${esc(U('left'))}`;
  else el.innerHTML = `⏱ ${mmss(t.el)} · <span class="over">${esc(U('overtime'))} ${Math.ceil(t.over)} ${esc(U('min'))}</span>`;
}
setInterval(updateTimerBar, 10000);

/* ---------- start ---------- */
loadVisits();
render();
scheduleSync(3000);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {}));
  // When a new version takes over, reload once so the new screens show straight away.
  let hadController = !!navigator.serviceWorker.controller, reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded && !document.querySelector('input:focus, textarea:focus')) { reloaded = true; saveNow(); location.reload(); }
    hadController = true;
  });
}
