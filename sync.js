'use strict';
/* Automatic sync: each visit is sent to the coordinator's Google Sheet
   whenever the device is online. Offline edits wait in place and go out later.
   Nothing is ever deleted from the sheet by the app. */

const SYNC = {
  url: () => localStorage.getItem('mv_sync_url') || (window.SYNC_CONFIG && SYNC_CONFIG.url) || '',
  key: () => localStorage.getItem('mv_sync_key') || (window.SYNC_CONFIG && SYNC_CONFIG.key) || '',
  busy: false, timer: null, last: null, error: ''
};
const syncReady = () => /^https:\/\/script\.google\.com\//.test(SYNC.url());
const syncOn = () => syncReady() && !!SYNC.key();
const pendingVisits = () => visits.filter(v => !v.syncedAt || v.syncedAt < (v.updated || 0));

function deviceId() {
  let d = localStorage.getItem('mv_device');
  if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); localStorage.setItem('mv_device', d); }
  return d;
}

/* One visit -> rows for each sheet, always in Arabic so the sheet is uniform. */
function syncRows(v) {
  const keep = lang; lang = 'ar';
  try {
    const I = v.info || {}, R = robsonCalc(v), r1 = x => x == null || x === '' ? '' : Math.round(x * 10) / 10;
    const yn = a => a === 'y' ? 'نعم' : a === 'n' ? 'لا' : a === 'na' ? 'لا ينطبق' : '';
    const sector = I.sector === 'gov' ? U('sectorGov') : I.sector === 'priv' ? U('sectorPriv') : I.sector === 'other' ? U('sectorOther') : '';
    const head = [v.id, I.hospital || '', govText(I), I.date || ''];
    const headH = ['معرّف الزيارة', 'المستشفى', 'المحافظة', 'تاريخ الزيارة'];
    const ind = indicators(v), byLabel = {}; ind.forEach(r => { byLabel[r.label[1]] = r; });
    const P = k => { const r = byLabel[k]; return r ? r1(r.p) : ''; };
    const wt = whoTotal(v), files = v.files || [];
    const summary = {
      h: ['معرّف الزيارة', 'آخر تحديث', 'المستشفى', 'القطاع', 'المحافظة', 'تاريخ الزيارة', 'المراجع', 'فترة البيانات من', 'إلى', 'مدة الزيارة',
        'عدد الولادات', 'عدد القيصريات', 'نسبة القيصرية % (QM.1)', 'قيصرية المجموعة 1 %', 'قيصرية المجموعة 2 %', 'قيصرية المجموعة 3 %', 'إسهام المجموعة 5 %',
        'ملفات العينة', 'غير مبررة أو قابلة للتجنب (ج+د) %', 'تطابق الإكسيل مع الملفات %', 'متوسط التوثيق %', 'البارتوجرام %', 'إقرار مستنير %', 'تنظيم الأسرة بعد الولادة %',
        'بطاقة WHO من 40', 'عدد الملاحظات', 'ملاحظات حرجة', 'الجهاز'],
      r: [v.id, new Date(v.updated || Date.now()).toISOString(), I.hospital || '', sector, govText(I), I.date || '', I.reviewer || '', I.periodFrom || '', I.periodTo || '', I.mode === '2h' ? 'ساعتان' : '3 ساعات',
        num((v.stats || {}).deliveries) ?? (R.anyN ? R.sumN : ''), num((v.stats || {}).cs) ?? (R.anyN ? R.sumCS : ''),
        P('Hospital CS rate (QM.1)'), P('CS rate in group 1'), P('CS rate in group 2'), P('CS rate in group 3'), P('Group 5 share of all CS'),
        files.length, P('Avoidable or unjustified CS in sample (C + D)'), P('Spreadsheet–file concordance'), P('Mean documentation completeness'),
        P('Sample files with a completed partogram'), P('Fully informed consent'), (() => { const x = ppfpData(v).rows[0]; return x ? r1(pct(x.n, x.d)) : ''; })(),
        wt.any ? wt.total : '', (v.findings || []).length, (v.findings || []).filter(f => f.g === 'crit').length, deviceId()]
    };
    const robson = { h: headH.concat(['المجموعة', 'الوصف', 'عدد السيدات', 'القيصريات', 'حجم المجموعة %', 'نسبة القيصرية %', 'الإسهام %']),
      r: R.rows.map((x, i) => head.concat([x.g, L(GROUPS[i][1]), x.n ?? '', x.cs ?? '', r1(x.size), r1(x.rate), r1(x.rel)])) };
    const filesT = { h: headH.concat(['رمز الملف', 'النوع', 'غير موجود', 'المجموعة (الملف)', 'المجموعة (الجدول)', 'السبب (الملف)', 'السبب (الجدول)', 'المطابقة', 'الفئة', 'التوثيق %', 'الإقرار', 'وسيلة تنظيم الأسرة', 'مشورة', 'ملاحظات']),
      r: files.map(f => { const s = fileRowSummary(f); return head.concat([f.code || '', f.type || 'prim', f.missing === 'y' ? 'نعم' : '', f.groupFile || '', f.groupSheet || '', indLabel(f, 'indFile'), indLabel(f, 'indSheet'),
        s.ms ? U(s.ms === 'match' ? 'matchAll' : 'mismatch') : '', s.c ? L(CLASSES[s.c].label) : '', s.p == null ? '' : Math.round(s.p), s.cr ? U(s.cr) : '', f.fp || '', yn(f.fpCouns), f.notes || '']); }) };
    const indT = { h: headH.concat(['المؤشر', 'البسط', 'المقام', '%']), r: ind.map(x => head.concat([L(x.label), x.mean ? '' : (x.n ?? ''), x.d ?? '', r1(x.p)])) };
    const PP = ppfpData(v);
    const fpT = { h: headH.concat(['البند', 'البسط', 'المقام', '%']), r: PP.rows.map(x => head.concat([L(x.label), x.n ?? '', x.d ?? '', r1(pct(x.n, x.d))]))
      .concat(PPFP_CHECKS.map((t, i) => head.concat([L(t), yn((v.ppfpChk || {})[i]), '', '']))) };
    const wardT = { h: headH.concat(['المحطة', 'التقييم', 'الملاحظة']), r: STATIONS.map(([n], i) => head.concat([L(n), yn(((v.ward || {})[i] || {}).s), ((v.ward || {})[i] || {}).n || ''])) };
    const whoT = { h: headH.concat(['المجال', 'الدرجة القصوى', 'الدرجة', 'الدليل']), r: WHO.map(([d, m], i) => head.concat([L(d), m, num(((v.who || {})[i] || {}).s) ?? '', ((v.who || {})[i] || {}).e || ''])) };
    const gl = { crit: 'حرجة', maj: 'رئيسية', min: 'ثانوية' };
    const findT = { h: headH.concat(['الملاحظة', 'الدرجة', 'الإجراء', 'المسؤول', 'الموعد', 'مؤشر المتابعة']),
      r: (v.findings || []).map(f => head.concat([f.t || '', gl[f.g] || '', f.a || '', ownerText(f), f.d || '', f.k || ''])) };
    const chkT = { h: headH.concat(['الفحص', 'النتيجة', 'القيمة']), r: checks(v).map(c => head.concat([L(c.label), c.status === 'na' ? '' : U(c.status), c.detail || ''])) };
    return { id: v.id, updated: v.updated || 0, summary, tables: {
      'روبسون': robson, 'المؤشرات': indT, 'الملفات': filesT, 'الفحوص': chkT, 'تنظيم الأسرة': fpT, 'القسم': wardT, 'بطاقة WHO': whoT, 'خطة العمل': findT },
      raw: JSON.stringify(v) };
  } finally { lang = keep; }
}

async function syncNow(manual) {
  if (!syncOn() || SYNC.busy) return;
  if (!navigator.onLine) { if (manual) { SYNC.error = U('syncOffline'); paintSync(); } return; }
  const list = pendingVisits().filter(v => (v.info || {}).hospital);
  if (!list.length) { if (manual) { SYNC.error = ''; SYNC.last = Date.now(); paintSync(); } return; }
  SYNC.busy = true; SYNC.error = ''; paintSync();
  try {
    for (const v of list) {
      const sentAt = v.updated || 0;
      const body = JSON.stringify({ key: SYNC.key(), app: 'maternity-visit', device: deviceId(), visit: syncRows(v) });
      const res = await fetch(SYNC.url(), { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' });
      const out = await res.json().catch(() => ({}));
      if (out.error === 'key') { localStorage.removeItem('mv_sync_key'); SYNC.error = U('syncKeyBad'); break; }
      if (!out.ok) throw new Error(out.error || ('HTTP ' + res.status));
      v.syncedAt = sentAt; saveNow();
    }
    if (!SYNC.error) SYNC.last = Date.now();
  } catch (e) { SYNC.error = U('syncFail') + ' (' + e.message + ')'; }
  SYNC.busy = false; paintSync();
}
function scheduleSync(ms) { clearTimeout(SYNC.timer); SYNC.timer = setTimeout(() => syncNow(false), ms == null ? 15000 : ms); }

/* Small status line on the home screen and a dot per visit. */
function syncBadge(v) {
  if (!syncOn() || !(v.info || {}).hospital) return '';
  const ok = v.syncedAt && v.syncedAt >= (v.updated || 0);
  return `<span class="sync ${ok ? 'ok' : 'wait'}">${ok ? '☁︎ ' + esc(U('synced')) : '⏳ ' + esc(U('syncWait'))}</span>`;
}
function syncCard() {
  if (syncReady() && !SYNC.key()) return `<div class="syncbar wait keybox"><div><b>${esc(U('syncKeyT'))}</b><small>${esc(SYNC.error || U('syncKeyH'))}</small></div>
    <input id="synckey" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="mv…" dir="ltr"><button class="primary" data-act="savekey">${esc(U('save'))}</button></div>`;
  if (!syncOn()) return '';
  const n = pendingVisits().filter(v => (v.info || {}).hospital).length;
  let st = SYNC.busy ? U('syncing') : SYNC.error ? SYNC.error : n ? `${U('syncWait')}: ${n}` : U('syncAll');
  if (!navigator.onLine && !SYNC.busy) st = U('syncOffline') + (n ? ` · ${U('syncWait')}: ${n}` : '');
  return `<div class="syncbar${SYNC.error ? ' err' : n ? ' wait' : ' ok'}" id="syncbar"><span>${esc(st)}</span><button data-act="syncnow">${esc(U('syncNow'))}</button></div>`;
}
function paintSync() { if (state.screen === 'home') render(); }

/* Setup link: ?sync=<url>&key=<key> stores the address on this device. */
(function readSetupLink() {
  const q = new URLSearchParams(location.search);
  if (q.get('sync')) {
    localStorage.setItem('mv_sync_url', q.get('sync'));
    if (q.get('key')) localStorage.setItem('mv_sync_key', q.get('key'));
    history.replaceState(null, '', location.pathname);
  }
})();

window.addEventListener('online', () => scheduleSync(1500));
window.addEventListener('offline', paintSync);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleSync(2000); });
setInterval(() => { if (pendingVisits().length) syncNow(false); }, 120000);
