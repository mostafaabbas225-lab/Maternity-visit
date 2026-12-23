/**
 * مرور أقسام الولادة — استقبال الزيارات في Google Sheet
 * Maternity visit app — receives visits into this Google Sheet.
 *
 * 1) Change SECRET below to any long word of your own (letters and numbers).
 * 2) Run setup once (Run ▶ with "setup" selected) and allow the permissions.
 * 3) Deploy ▸ New deployment ▸ Web app ▸ Execute as: Me ▸ Who has access: Anyone.
 * 4) Send the Web app URL and the SECRET to Claude to put them into the app.
 */
const SECRET = 'CHANGE-ME';

const SHEET_SUMMARY = 'الزيارات';
const SHEET_DASH = 'لوحة المتابعة';
const SHEET_RAW = 'نسخة خام';
const DETAIL_SHEETS = ['المؤشرات', 'روبسون', 'الملفات', 'الفحوص', 'تنظيم الأسرة', 'القسم', 'بطاقة WHO', 'خطة العمل'];
const NAVY = '#14284d', BRASS = '#b8924a', CREAM = '#f5edda';

function doGet() {
  return json_({ ok: true, app: 'maternity-visit', msg: 'جاهز لاستقبال الزيارات' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e.postData.contents);
    if (!body || body.key !== SECRET) return json_({ ok: false, error: 'key' });
    const v = body.visit;
    if (!v || !v.id || !v.summary) return json_({ ok: false, error: 'format' });
    lock.waitLock(25000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Keep only the newest copy if an older edit arrives late.
    const sum = sheet_(ss, SHEET_SUMMARY, v.summary.h);
    const row = findRow_(sum, v.id);
    if (row) {
      const stored = new Date(sum.getRange(row, 2).getValue()).getTime() || 0;
      if (stored > (v.updated || 0)) return json_({ ok: true, id: v.id, skipped: 'older' });
      sum.getRange(row, 1, 1, v.summary.r.length).setValues([v.summary.r]);
    } else {
      sum.appendRow(v.summary.r);
    }

    Object.keys(v.tables || {}).forEach(name => {
      const t = v.tables[name];
      const sh = sheet_(ss, name, t.h);
      deleteRows_(sh, v.id);
      if (t.r && t.r.length) sh.getRange(sh.getLastRow() + 1, 1, t.r.length, t.h.length).setValues(t.r.map(r => pad_(r, t.h.length)));
    });

    const raw = sheet_(ss, SHEET_RAW, ['معرّف الزيارة', 'آخر تحديث', 'الجهاز', 'JSON']);
    deleteRows_(raw, v.id);
    const txt = String(v.raw || '');
    raw.appendRow([v.id, new Date(v.updated || Date.now()), body.device || '', txt.length > 49000 ? txt.slice(0, 49000) : txt]);

    buildDashboard_(ss);
    return json_({ ok: true, id: v.id });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* Run once from the editor: creates the tabs in a tidy order. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try { ss.setSpreadsheetLocale('ar_EG'); } catch (e) {}
  const dash = ss.getSheetByName(SHEET_DASH) || ss.insertSheet(SHEET_DASH, 0);
  dash.setRightToLeft(true);
  [SHEET_SUMMARY].concat(DETAIL_SHEETS, [SHEET_RAW]).forEach(n => { const s = ss.getSheetByName(n) || ss.insertSheet(n); s.setRightToLeft(true); });
  const first = ss.getSheetByName('Sheet1') || ss.getSheetByName('ورقة1');
  if (first && ss.getSheets().length > 1 && first.getLastRow() === 0) ss.deleteSheet(first);
  ss.getSheetByName(SHEET_RAW).hideSheet();
  buildDashboard_(ss);
}

/* ---------- helpers ---------- */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function pad_(r, n) { const a = r.slice(0, n); while (a.length < n) a.push(''); return a; }

function sheet_(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.setRightToLeft(true); }
  if (sh.getLastRow() === 0 && header) {
    sh.getRange(1, 1, 1, header.length).setValues([header])
      .setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setWrap(true).setVerticalAlignment('middle');
    sh.setFrozenRows(1); sh.setRowHeight(1, 42);
  } else if (header && sh.getLastColumn() < header.length) {
    sh.getRange(1, 1, 1, header.length).setValues([header]).setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold');
  }
  return sh;
}
function findRow_(sh, id) {
  const n = sh.getLastRow(); if (n < 2) return 0;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (ids[i][0] === id) return i + 2;
  return 0;
}
function deleteRows_(sh, id) {
  const n = sh.getLastRow(); if (n < 2) return;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  // delete bottom-up, grouping consecutive rows
  let i = ids.length - 1;
  while (i >= 0) {
    if (ids[i][0] !== id) { i--; continue; }
    let j = i; while (j - 1 >= 0 && ids[j - 1][0] === id) j--;
    sh.deleteRows(j + 2, i - j + 1); i = j - 1;
  }
}

/* ---------- dashboard ---------- */
function buildDashboard_(ss) {
  const sum = ss.getSheetByName(SHEET_SUMMARY);
  const dash = ss.getSheetByName(SHEET_DASH) || ss.insertSheet(SHEET_DASH, 0);
  dash.setRightToLeft(true);
  dash.getCharts().forEach(c => dash.removeChart(c));
  dash.clear();
  dash.getRange('A1').setValue('لوحة متابعة مرور أقسام الولادة').setFontSize(18).setFontWeight('bold').setFontColor(NAVY);
  dash.getRange('A2').setValue('تتحدّث تلقائيًا مع كل زيارة تصل · آخر تحديث: ' + Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm')).setFontColor('#6b7280');

  if (!sum || sum.getLastRow() < 2) { dash.getRange('A4').setValue('لا توجد زيارات بعد.'); return; }
  const data = sum.getDataRange().getValues(); const H = data[0]; const rows = data.slice(1).filter(r => r[0]);
  const c = name => H.indexOf(name);
  const C = {
    hosp: c('المستشفى'), sector: c('القطاع'), gov: c('المحافظة'), date: c('تاريخ الزيارة'), rev: c('المراجع'),
    cs: c('نسبة القيصرية % (QM.1)'), g1: c('قيصرية المجموعة 1 %'), g2: c('قيصرية المجموعة 2 %'), g5: c('إسهام المجموعة 5 %'),
    cd: c('غير مبررة أو قابلة للتجنب (ج+د) %'), conc: c('تطابق الإكسيل مع الملفات %'), doc: c('متوسط التوثيق %'),
    part: c('البارتوجرام %'), cons: c('إقرار مستنير %'), fp: c('تنظيم الأسرة بعد الولادة %'), who: c('بطاقة WHO من 40'), crit: c('ملاحظات حرجة')
  };
  const n = x => (x === '' || x == null || isNaN(Number(x))) ? null : Number(x);
  const mean = arr => { const a = arr.map(n).filter(x => x != null); return a.length ? Math.round(10 * a.reduce((s, x) => s + x, 0) / a.length) / 10 : ''; };
  const dstr = x => x instanceof Date ? Utilities.formatDate(x, 'Africa/Cairo', 'yyyy-MM-dd') : String(x || '');
  const uniq = k => new Set(rows.map(r => r[k]).filter(String)).size;

  // KPIs
  const kpi = [['عدد الزيارات', rows.length], ['المستشفيات', uniq(C.hosp)], ['المحافظات', uniq(C.gov)], ['المراجعون', uniq(C.rev)],
    ['متوسط نسبة القيصرية %', mean(rows.map(r => r[C.cs]))], ['متوسط بطاقة WHO من 40', mean(rows.map(r => r[C.who]))], ['ملاحظات حرجة', rows.reduce((s, r) => s + (n(r[C.crit]) || 0), 0)]];
  let r0 = 4;
  dash.getRange(r0, 1, 1, kpi.length).setValues([kpi.map(k => k[0])]).setFontColor('#6b7280').setFontSize(10).setWrap(true);
  dash.getRange(r0 + 1, 1, 1, kpi.length).setValues([kpi.map(k => k[1])]).setFontSize(20).setFontWeight('bold').setFontColor(NAVY).setBackground(CREAM);
  dash.getRange(r0, 1, 2, kpi.length).setHorizontalAlignment('center').setBorder(true, true, true, true, true, false, BRASS, SpreadsheetApp.BorderStyle.SOLID);

  // By governorate
  r0 = 8;
  const govs = {}; rows.forEach(r => { const g = r[C.gov] || 'غير محدد'; (govs[g] = govs[g] || []).push(r); });
  const gh = ['المحافظة', 'الزيارات', 'المستشفيات', 'القيصرية %', 'المجموعة 1 %', 'ج+د %', 'التوثيق %', 'إقرار مستنير %', 'تنظيم الأسرة %', 'WHO من 40'];
  const gt = Object.keys(govs).sort().map(g => { const a = govs[g]; return [g, a.length, new Set(a.map(r => r[C.hosp])).size, mean(a.map(r => r[C.cs])), mean(a.map(r => r[C.g1])), mean(a.map(r => r[C.cd])), mean(a.map(r => r[C.doc])), mean(a.map(r => r[C.cons])), mean(a.map(r => r[C.fp])), mean(a.map(r => r[C.who]))]; });
  const govTop = section_(dash, r0, 'حسب المحافظة', gh, gt);

  // Latest visit per hospital
  r0 = govTop + 2;
  const last = {}; rows.forEach(r => { const k = r[C.hosp] + '|' + r[C.gov]; if (!last[k] || dstr(r[C.date]) >= dstr(last[k][C.date])) last[k] = r; });
  const cnt = {}; rows.forEach(r => { const k = r[C.hosp] + '|' + r[C.gov]; cnt[k] = (cnt[k] || 0) + 1; });
  const hh = ['المستشفى', 'المحافظة', 'القطاع', 'آخر زيارة', 'عدد الزيارات', 'القيصرية %', 'المجموعة 1 %', 'المجموعة 2 %', 'إسهام المجموعة 5 %', 'ج+د %', 'تطابق %', 'التوثيق %', 'البارتوجرام %', 'إقرار مستنير %', 'تنظيم الأسرة %', 'WHO من 40', 'ملاحظات حرجة'];
  const ht = Object.keys(last).map(k => { const r = last[k]; return [r[C.hosp], r[C.gov], r[C.sector], dstr(r[C.date]), cnt[k], r[C.cs], r[C.g1], r[C.g2], r[C.g5], r[C.cd], r[C.conc], r[C.doc], r[C.part], r[C.cons], r[C.fp], r[C.who], r[C.crit]]; })
    .sort((a, b) => (n(b[5]) || 0) - (n(a[5]) || 0));
  const hospTop = section_(dash, r0, 'آخر زيارة لكل مستشفى (الأعلى قيصرية أولًا)', hh, ht);
  if (ht.length) {
    const rule = (col, hi) => SpreadsheetApp.newConditionalFormatRule().setGradientMaxpointWithValue(hi ? '#f4c7c3' : '#c9e7d2', SpreadsheetApp.InterpolationType.PERCENT, '100')
      .setGradientMinpointWithValue(hi ? '#ffffff' : '#ffffff', SpreadsheetApp.InterpolationType.PERCENT, '0').setRanges([dash.getRange(r0 + 2, col, ht.length, 1)]).build();
    dash.setConditionalFormatRules([rule(6, true), rule(7, true), rule(10, true), rule(12, false), rule(14, false), rule(16, false)]);
  }

  // Monthly trend
  r0 = hospTop + 2;
  const mon = {}; rows.forEach(r => { const m = dstr(r[C.date]).slice(0, 7) || 'بدون تاريخ'; (mon[m] = mon[m] || []).push(r); });
  const mt = Object.keys(mon).sort().map(m => [m, mon[m].length, mean(mon[m].map(r => r[C.cs])), mean(mon[m].map(r => r[C.g1])), mean(mon[m].map(r => r[C.who]))]);
  const monTop = section_(dash, r0, 'حسب الشهر', ['الشهر', 'الزيارات', 'القيصرية %', 'المجموعة 1 %', 'WHO من 40'], mt);

  // Charts
  if (gt.length) dash.insertChart(dash.newChart().asColumnChart()
    .addRange(dash.getRange(9, 1, gt.length + 1, 1)).addRange(dash.getRange(9, 4, gt.length + 1, 2))
    .setOption('title', 'نسبة القيصرية حسب المحافظة').setOption('colors', [NAVY, BRASS]).setOption('legend', { position: 'bottom' })
    .setPosition(4, 19, 0, 0).setOption('width', 560).setOption('height', 300).build());
  if (mt.length) dash.insertChart(dash.newChart().asLineChart()
    .addRange(dash.getRange(hospTop + 3, 1, mt.length + 1, 1)).addRange(dash.getRange(hospTop + 3, 3, mt.length + 1, 2))
    .setOption('title', 'الاتجاه الشهري').setOption('colors', [NAVY, BRASS]).setOption('legend', { position: 'bottom' }).setOption('pointSize', 6)
    .setPosition(21, 19, 0, 0).setOption('width', 560).setOption('height', 300).build());

  dash.setColumnWidth(1, 190); dash.setColumnWidths(2, 16, 92);
  dash.setFrozenRows(2);
  return monTop;
}
function section_(sh, r, title, head, body) {
  sh.getRange(r, 1).setValue(title).setFontWeight('bold').setFontSize(13).setFontColor(BRASS);
  sh.getRange(r + 1, 1, 1, head.length).setValues([head]).setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setWrap(true).setHorizontalAlignment('center');
  if (body.length) {
    sh.getRange(r + 2, 1, body.length, head.length).setValues(body).setHorizontalAlignment('center');
    sh.getRange(r + 2, 1, body.length, 1).setHorizontalAlignment('right').setFontWeight('bold');
    sh.getRange(r + 1, 1, body.length + 1, head.length).setBorder(true, true, true, true, true, true, '#d5dae4', SpreadsheetApp.BorderStyle.SOLID);
  }
  return r + 1 + body.length;
}
