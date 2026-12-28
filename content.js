'use strict';
/* Content of the visit guide. Each text is [Arabic, English]. */

const UI = {
  appName: ['مرور أقسام الولادة', 'Maternity visit'],
  appSub: ['دليل المرور الموحد', 'Standard visit guide'],
  visits: ['الزيارات', 'Visits'],
  newVisit: ['زيارة جديدة', 'New visit'],
  noVisits: ['لا توجد زيارات بعد. ابدأ زيارة جديدة.', 'No visits yet. Start a new visit.'],
  open: ['فتح', 'Open'],
  del: ['حذف', 'Delete'],
  confirmDel: ['حذف هذه الزيارة نهائيًا من هذا الجهاز؟', 'Delete this visit permanently from this device?'],
  backup: ['نسخة احتياطية لكل الزيارات', 'Back up all visits'],
  restore: ['استرجاع من نسخة احتياطية', 'Restore from backup'],
  restored: ['تم الاسترجاع', 'Restored'],
  home: ['الرئيسية', 'Home'],
  untitled: ['زيارة بدون اسم', 'Untitled visit'],
  yes: ['نعم', 'Yes'], no: ['لا', 'No'], na: ['لا ينطبق', 'N/A'],
  notes: ['ملاحظات', 'Notes'],
  add: ['إضافة', 'Add'],
  back: ['رجوع', 'Back'],
  remove: ['حذف', 'Remove'],
  total: ['الإجمالي', 'Total'],
  ok: ['سليم', 'OK'], warn: ['يحتاج سؤال', 'Ask'], err: ['خطأ', 'Error'], missing: ['ناقص', 'Missing'],
  // info
  hospital: ['اسم المستشفى', 'Hospital'],
  sector: ['القطاع', 'Sector'],
  sectorGov: ['حكومي', 'Public'], sectorPriv: ['خاص', 'Private'], sectorOther: ['آخر', 'Other'],
  governorate: ['المحافظة', 'Governorate'],
  date: ['تاريخ الزيارة', 'Visit date'],
  reviewer: ['اسم المراجِع', 'Reviewer'],
  period: ['فترة البيانات', 'Data period'],
  periodPh: ['مثال: سبتمبر–نوفمبر 2026', 'e.g. Sep–Nov 2026'],
  met: ['المقابَلون (بالصفة الوظيفية)', 'People met (job titles)'],
  length: ['مدة الزيارة', 'Visit length'],
  len3: ['3 ساعات', '3 hours'], len2: ['ساعتان', '2 hours'],
  timer: ['مؤقت الزيارة', 'Visit timer'],
  startTimer: ['ابدأ الزيارة الآن', 'Start the visit now'],
  resetTimer: ['إعادة ضبط المؤقت', 'Reset timer'],
  elapsed: ['المنقضي', 'Elapsed'],
  nowStep: ['المفروض الآن', 'Now'],
  left: ['متبقي', 'left'],
  overtime: ['تجاوز الوقت', 'Over time'],
  min: ['د', 'min'],
  timetable: ['الجدول الزمني', 'Timetable'],
  dataList: ['قائمة البيانات المطلوبة', 'Data to request'],
  available: ['متاح', 'Available'], notAvail: ['غير متاح', 'Not available'],
  // step1
  robsonTable: ['جدول روبسون', 'Robson table'],
  group: ['المجموعة', 'Group'],
  women: ['عدد السيدات', 'Women'],
  cs: ['قيصريات', 'CS'],
  size: ['الحجم %', 'Size %'],
  rate: ['نسبة القيصرية %', 'CS rate %'],
  contrib: ['الإسهام %', 'Contribution %'],
  statsTitle: ['أرقام الإحصاء الشهري (مجموع الفترة)', 'Monthly statistics (period total)'],
  deliveries: ['إجمالي الولادات (سيدات)', 'Total deliveries (women)'],
  vd: ['ولادات طبيعية', 'Vaginal births'],
  csStats: ['قيصريات (الإحصاء)', 'Caesareans (statistics)'],
  instr: ['جفت أو شفاط', 'Forceps or vacuum'],
  vbac: ['ولادة طبيعية بعد قيصرية', 'Vaginal birth after caesarean (VBAC)'],
  vdTotal: ['ولادات طبيعية كلية', 'Total vaginal births'],
  vdPrimi: ['ولادات طبيعية أولية', 'Primiparous vaginal births'],
  vdMulti: ['ولادات طبيعية متكررة', 'Multiparous vaginal births'],
  csTotal: ['قيصرية كلية', 'Total caesareans'],
  csPrim: ['قيصرية أولى', 'Primary caesareans'],
  csRep: ['قيصرية متكررة', 'Repeat caesareans'],
  csAfterVd: ['قيصرية بعد ولادة طبيعية', 'Caesarean after a vaginal birth'],
  totalDel: ['إجمالي الولادات', 'Total deliveries'],
  checksHint: ['يحلل التطبيق الأرقام وحده: الإحصاء مع بعضه، ومع جدول روبسون، ومع ملفات العينة. كل فحص أحمر تناقض تسأل عنه.', 'The app analyses the numbers itself: the statistics against each other, against the Robson table and against the sampled files. Each red check is a contradiction to ask about.'],
  checks: ['الفحوص التلقائية', 'Automatic checks'],
  logic: ['التناقضات المنطقية في جدول الإكسيل (العدد)', 'Logical inconsistencies in the spreadsheet (count)'],
  overallRate: ['نسبة القيصرية الكلية', 'Overall CS rate'],
  // step2
  sampleDraw: ['اختيار العينة العشوائية', 'Draw the random sample'],
  sampleN: ['عدد صفوف جدول القيصريات', 'Rows in the CS spreadsheet'],
  sampleK: ['عدد الملفات المطلوبة', 'Files needed'],
  method: ['الطريقة', 'Method'],
  mRand: ['عشوائية بسيطة', 'Simple random'], mSys: ['منتظمة (كل حالة رقم k)', 'Systematic (every k-th)'],
  draw: ['اختيار الأرقام', 'Draw numbers'],
  rowsToPull: ['أرقام الصفوف المطلوبة من الجدول', 'Row numbers to pull from the sheet'],
  criteria: ['معايير قبول أسباب القيصرية الأولية (المجلس الصحي المصري 2026)', 'Acceptance criteria for primary CS (EHC 2026)'],
  nonInd: ['أسباب لا تبرر القيصرية الأولية بمفردها', 'Indications that do not justify primary CS alone'],
  classes: ['فئات التصنيف', 'Classification'],
  // step3
  files: ['الملفات', 'Files'],
  addFile: ['إضافة ملف', 'Add file'],
  fileCode: ['رمز الملف', 'File code'],
  fileType: ['نوع الولادة', 'Mode of birth'],
  tPrim: ['قيصرية أولية', 'Primary CS'], tRep: ['قيصرية بعد قيصرية سابقة', 'Repeat CS'], tVD: ['ولادة طبيعية', 'Vaginal birth'],
  missingFile: ['ملف مفقود من الأرشيف', 'File missing from archive'],
  groupFile: ['مجموعة روبسون حسب الملف', 'Robson group per file'],
  groupSheet: ['مجموعة روبسون في الجدول', 'Robson group in sheet'],
  indFile: ['السبب في الملف', 'Indication in file'],
  indSheet: ['السبب في الجدول', 'Indication in sheet'],
  matchT: ['أ. مطابقة الملف مع الجدول', 'A. File vs spreadsheet'],
  treeT: ['شجرة قرار التصنيف', 'Classification decision tree'],
  docT: ['ب. اكتمال التوثيق', 'B. Documentation completeness'],
  consT: ['ج. الإقرار المستنير', 'C. Informed consent'],
  fpT: ['تنظيم الأسرة', 'Family planning'],
  fpMethod: ['الوسيلة', 'Method'],
  fpNone: ['لا شيء', 'None'], fpPPIUD: ['لولب بعد الولادة الطبيعية', 'Post-placental/48h IUD'], fpCSIUD: ['لولب أثناء القيصرية', 'Intra-caesarean IUD'],
  fpImpl: ['كبسولة', 'Implant'], fpPOP: ['حبوب بروجستين فقط', 'Progestin-only pills'], fpOther: ['أخرى', 'Other'],
  fpCouns: ['مشورة تنظيم الأسرة موثقة', 'FP counselling documented'],
  docPct: ['التوثيق', 'Documentation'],
  rating: ['التقدير', 'Rating'],
  good: ['جيد', 'Good'], accept: ['مقبول', 'Acceptable'], poor: ['ضعيف', 'Poor'],
  informed: ['مستنير', 'Informed'], formal: ['شكلي', 'Formal only'], absent: ['غائب', 'Absent'],
  matchAll: ['متطابق', 'Matches'], mismatch: ['غير متطابق', 'Mismatch'],
  notClassified: ['لم يُصنف بعد', 'Not classified yet'],
  summary: ['الملخص', 'Summary'],
  done: ['تم', 'Done'],
  // step4
  ppfpInputs: ['الأرقام من السجل', 'Figures from the register'],
  fpWomen: ['سيدات غادرن بوسيلة حديثة', 'Women leaving with a modern method'],
  iudVD: ['لولب بعد الولادة الطبيعية', 'IUD after vaginal birth'],
  iudCS: ['لولب أثناء القيصرية', 'IUD at caesarean'],
  otherM: ['كبسولة أو حبوب بروجستين', 'Implant or progestin-only pills'],
  iudStock: ['لوالب منصرفة من المخزون', 'IUDs issued from stock'],
  indicators: ['المؤشرات', 'Indicators'],
  // step5
  stations: ['محطات المسار', 'Pathway stations'],
  liveCase: ['تتبع حالة حية', 'Live case tracing'],
  interviews: ['مقابلات السيدات', 'Interviews with women'],
  woman: ['السيدة', 'Woman'],
  staff: ['مقابلة الفريق', 'Staff interviews'],
  observe: ['يُلاحَظ', 'Observe'], verify: ['يُتحقَّق من', 'Verify'],
  // step6
  triang: ['أ. المطابقة', 'A. Triangulation'],
  findings: ['الملاحظات وخطة العمل', 'Findings and action plan'],
  addFinding: ['إضافة ملاحظة', 'Add finding'],
  finding: ['الملاحظة (ما وُجد + الدليل بالأرقام + المعيار)', 'Finding (what + numbers + standard)'],
  grade: ['الدرجة', 'Grade'],
  gCrit: ['حرجة', 'Critical'], gMaj: ['رئيسية', 'Major'], gMin: ['ثانوية', 'Minor'],
  action: ['الإجراء المتفق عليه', 'Agreed action'],
  owner: ['المسؤول', 'Owner'],
  deadline: ['الموعد', 'Deadline'],
  fuInd: ['مؤشر المتابعة', 'Follow-up indicator'],
  whoT: ['بطاقة درجات مجالات الجودة (منظمة الصحة العالمية)', 'WHO quality-domain scorecard'],
  maxScore: ['القصوى', 'Max'], score: ['الدرجة', 'Score'], evidence: ['الدليل', 'Evidence'],
  strengths: ['نقاط القوة', 'Strengths'],
  qmT: ['مؤشرات الجودة التي تُدخَل يدويًا', 'Quality measures entered manually'],
  num: ['البسط', 'Numerator'], den: ['المقام', 'Denominator'],
  // report
  report: ['التقرير', 'Report'],
  printPdf: ['طباعة / حفظ PDF', 'Print / save PDF'],
  excel: ['تنزيل Excel', 'Download Excel'],
  share: ['مشاركة Excel', 'Share Excel'],
  shareNA: ['المشاركة غير مدعومة على هذا الجهاز؛ تم تنزيل الملف بدلًا منها.', 'Sharing is not supported here; the file was downloaded instead.'],
  rDetails: ['بيانات الزيارة', 'Visit details'],
  rIndicators: ['المؤشرات الأساسية', 'Key indicators'],
  rRobson: ['جدول روبسون', 'Robson table'],
  rChecks: ['ملاحظات جودة البيانات', 'Data-quality findings'],
  rFiles: ['نموذج تسجيل الملفات', 'File recording sheet'],
  rClass: ['تصنيف القيصريات في العينة', 'Classification of sampled caesareans'],
  rWard: ['المرور على القسم', 'Ward walk-through'],
  rNotChecked: ['بنود لم تُفحص', 'Items not checked'],
  indicator: ['المؤشر', 'Indicator'], value: ['القيمة', 'Value'], fraction: ['البسط / المقام', 'Num / den'],
  installHint: ['لتثبيت التطبيق: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية». يعمل بعدها دون إنترنت.', 'To install: choose "Add to Home Screen" from the browser menu. It then works offline.'],
  savedSync: ['البيانات محفوظة على الجهاز وتُرفع تلقائيًا إلى المنسق عند الاتصال بالإنترنت.', 'Data are saved on the device and sent to the coordinator automatically when online.'],
  synced: ['مرفوعة', 'Synced'],
  syncWait: ['في انتظار الرفع', 'Waiting to sync'],
  syncing: ['جارٍ الرفع…', 'Syncing…'],
  syncAll: ['كل الزيارات مرفوعة', 'All visits synced'],
  syncOffline: ['لا يوجد إنترنت الآن؛ ستُرفع الزيارات تلقائيًا عند الاتصال', 'Offline now; visits will sync automatically when online'],
  syncFail: ['تعذّر الرفع، سيُعاد المحاولة تلقائيًا', 'Sync failed; it will retry automatically'],
  save: ['حفظ', 'Save'],
  version: ['الإصدار', 'Version'],
  syncKeyT: ['رمز المزامنة', 'Sync code'],
  syncKeyH: ['أدخل الرمز الذي أرسله لك المنسق مرة واحدة؛ بعدها تُرفع زياراتك تلقائيًا.', 'Enter the code the coordinator sent you, once; your visits then sync automatically.'],
  syncKeyBad: ['رمز المزامنة غير صحيح؛ أدخله مرة أخرى', 'Wrong sync code; enter it again'],
  syncNow: ['ارفع الآن', 'Sync now'],
  savedLocal: ['البيانات محفوظة على هذا الجهاز فقط. صدّر Excel أو نسخة احتياطية لنقلها.', 'Data are stored on this device only. Export Excel or a backup to move them.'],
  privacy: ['لا تُدخل أسماء السيدات أو أرقامهن القومية؛ استخدم رموز الملفات فقط.', 'Never enter women\'s names or national ID numbers; use file codes only.']
};

const STEPS = [
  { id: 'info', nav: ['البيانات', 'Data'], title: ['الاجتماع الافتتاحي وطلب البيانات', 'Opening meeting and data request'] },
  { id: 's1', nav: ['1 روبسون', '1 Robson'], title: ['المرحلة 1: الإحصاءات وجدول روبسون', 'Step 1: statistics and Robson table'] },
  { id: 's2', nav: ['2 الأسباب', '2 Indications'], title: ['المرحلة 2: أسباب القيصرية واختيار العينة', 'Step 2: CS indications and sample'] },
  { id: 's3', nav: ['3 الملفات', '3 Files'], title: ['المرحلة 3: مراجعة الملفات', 'Step 3: file review'] },
  { id: 's4', nav: ['4 تنظيم', '4 FP'], title: ['المرحلة 4: تنظيم الأسرة بعد الولادة', 'Step 4: postpartum family planning'] },
  { id: 's5', nav: ['5 القسم', '5 Ward'], title: ['المرحلة 5: المرور على مسار الحالة', 'Step 5: patient pathway walk-through'] },
  { id: 's6', nav: ['6 الختام', '6 Close'], title: ['المرحلة 6: المطابقة والاجتماع الختامي', 'Step 6: triangulation and exit meeting'] },
  { id: 'report', nav: ['التقرير', 'Report'], title: ['التقرير', 'Report'] }
];

const DURATIONS = { '3h': [15, 30, 20, 45, 10, 35, 25], '2h': [10, 20, 15, 35, 5, 25, 10] };

const DATA_LIST = [
  ['إجمالي الولادات شهريًا: طبيعية (تلقائية، تحريض، جفت/شفاط) وقيصرية (مخططة، طارئة أثناء الطلق، طارئة قبل الطلق)', 'Monthly deliveries: vaginal (spontaneous, induced, forceps/vacuum) and CS (planned, emergency in labour, emergency before labour)'],
  ['جدول روبسون بالمجموعات العشر، مع 2a/2b و4a/4b', 'Ten-group Robson table, with 2a/2b and 4a/4b'],
  ['جدول إكسيل بجميع القيصريات (رقم الملف، التاريخ، الولادات والقيصريات السابقة، عمر الحمل، المجيء، عدد الأجنة، بداية الطلق، مجموعة روبسون، السبب، الطبيب)', 'Excel sheet of all CS (file no., date, parity, previous CS, gestation, presentation, fetuses, onset of labour, Robson group, indication, doctor)'],
  ['سجل الولادة ودفتر العمليات', 'Delivery register and theatre book'],
  ['أعداد وسائل تنظيم الأسرة بعد الولادة وسجل المخزون', 'Postpartum family planning by method, and stock records'],
  ['نتائج المواليد: الوفيات حول الولادة، الحضانات، أبجار أقل من 7', 'Newborn outcomes: perinatal deaths, NICU, Apgar below 7'],
  ['مضاعفات الأمهات: النزيف، الاستئصال، الرعاية المركزة، الوفيات', 'Maternal complications: PPH, hysterectomy, ICU, deaths'],
  ['القوى العاملة في كل نوبة، وأجهزة مراقبة الجنين والدوبلر', 'Staffing per shift, CTG machines and Dopplers'],
  ['البروتوكولات المعتمدة ونموذج الإقرار', 'Unit protocols and consent form'],
  ['تقرير المرور السابق وخطة العمل', 'Previous visit report and action plan']
];

const GROUPS = [
  ['1', ['بكرية، جنين مفرد رأسي، 37 أسبوعًا فأكثر، طلق تلقائي', 'Nullipara, single cephalic, 37w+, spontaneous labour']],
  ['2a', ['بكرية، تحريض', 'Nullipara, induced']],
  ['2b', ['بكرية، قيصرية قبل الطلق', 'Nullipara, CS before labour']],
  ['3', ['متعددة الولادة بلا قيصرية سابقة، طلق تلقائي', 'Multipara, no previous CS, spontaneous labour']],
  ['4a', ['متعددة بلا قيصرية سابقة، تحريض', 'Multipara, no previous CS, induced']],
  ['4b', ['متعددة بلا قيصرية سابقة، قيصرية قبل الطلق', 'Multipara, no previous CS, CS before labour']],
  ['5a', ['قيصرية سابقة واحدة، مفرد رأسي، 37 أسبوعًا فأكثر', 'One previous CS, single cephalic, 37w+']],
  ['5b', ['قيصريتان سابقتان أو أكثر، مفرد رأسي، 37 أسبوعًا فأكثر', 'Two or more previous CS, single cephalic, 37w+']],
  ['6', ['بكرية، مجيء مقعدي', 'Nullipara, breech']],
  ['7', ['متعددة، مجيء مقعدي', 'Multipara, breech']],
  ['8', ['حمل متعدد', 'Multiple pregnancy']],
  ['9', ['مجيء مستعرض أو مائل', 'Transverse or oblique lie']],
  ['10', ['مفرد رأسي أقل من 37 أسبوعًا', 'Single cephalic below 37w']]
];

const LOGIC = [
  ['حالات في المجموعات 1–4 سببها «قيصرية سابقة»', 'Groups 1–4 with indication "previous CS"'],
  ['«مقعدي» خارج 6/7/10، أو «توائم» خارج 8', '"Breech" outside 6/7/10, or "twins" outside 8'],
  ['«تعثر» أو «ضائقة أثناء الطلق» في 2b أو 4b', '"Arrest" or "distress in labour" in 2b or 4b'],
  ['مصنفة طلقًا تلقائيًا لكنها قيصرية مجدولة دون اتساع', 'Classed spontaneous labour but scheduled CS without dilatation'],
  ['أقل من 37 أسبوعًا مفرد رأسي وليست في 10', 'Below 37w single cephalic not in group 10'],
  ['قيصرية مخططة قبل 39 أسبوعًا دون سبب موثق', 'Planned CS before 39w without documented reason'],
  ['شهور دون أي ولادة بالجفت أو الشفاط', 'Months with no forceps/vacuum births'],
  ['تركّز القيصريات في ساعات العمل وقلتها ليلًا وفي العطلات', 'CS clustered in working hours, few at night/holidays'],
  ['أرقام متطابقة أو مقربة شهرًا بعد شهر', 'Identical or rounded figures month after month']
];

const CRITERIA = [
  [['تعثر المرحلة الأولى', 'First-stage arrest'], ['اتساع 6 سم فأكثر، أغشية متمزقة، وعدم تغير أو تغير محدود 4 ساعات مع انقباضات كافية؛ بارتوجرام بخط إجراء 4 ساعات', '6 cm or more, ruptured membranes, no or limited change for 4 h of adequate contractions; partogram with 4-hour action line'], '2.3.8, 2.3.9, 2.3.2'],
  [['بطء الطور النشط', 'Protracted active phase'], ['أقل من 2 سم في 4 ساعات ← بزل الأغشية، أوكسيتوسين عند القصور، إعادة الفحص بعد ساعتين؛ القيصرية تُدرس فقط إذا زاد الاتساع أقل من 2 سم بعد 4 ساعات أوكسيتوسين', '<2 cm in 4 h → amniotomy, oxytocin for inertia, re-examine after 2 h; CS considered only if <2 cm gain after 4 h of oxytocin'], '2.3.3–2.3.6'],
  [['أي تدخل قبل 5 سم', 'Any intervention before 5 cm'], ['غير مقبول مع حالة مطمئنة؛ طول الطور الكامن (أكثر من 20/14 ساعة) ليس سببًا', 'Not accepted if reassuring; prolonged latent phase (>20/14 h) is not an indication'], '2.2.2, 2.3.7'],
  [['تعثر المرحلة الثانية', 'Second-stage arrest'], ['دفع ساعتين على الأقل للبكرية وساعة لمتعددة الولادة (أطول مع التخدير النصفي)، والنظر في الشفاط/الجفت', 'At least 2 h pushing (nullipara) / 1 h (multipara), longer with epidural; operative vaginal birth considered'], '2.5.3, 2.5.4, 2.5.6'],
  [['ضائقة الجنين', 'Fetal distress'], ['سماع متقطع وفق البروتوكول (كل 15–30 د في الطور النشط، كل 5 د في المرحلة الثانية) أو تخطيط مرفق، ووصف النمط غير الطبيعي', 'Intermittent auscultation per protocol (15–30 min active, 5 min second stage) or attached CTG, with abnormal pattern described'], '2.4.1, 2.4.2'],
  [['فشل التحريض', 'Failed induction'], ['سبب طبي أو 41 أسبوعًا فأكثر، وتهيئة عنق الرحم غير المهيأ؛ طول الطور الكامن وحده ليس فشلًا (مرجع مساعد: ACOG 12–18 ساعة)', 'Medical reason or 41w+, ripening for unfavourable cervix; long latent phase alone is not failure (supplementary: ACOG 12–18 h)'], '2.1.1, 2.1.2'],
  [['مجيء مقعدي', 'Breech'], ['عرض التدوير الخارجي بعد 36 أسبوعًا ما لم يوجد مانع، وسونار يؤكد قبل القيصرية', 'ECV offered after 36w unless contraindicated; ultrasound confirms before CS'], '1.1.2, 1.2.1, 1.2.2'],
  [['توائم', 'Twins'], ['الأول غير رأسي؛ إذا كان رأسيًا تُنصح السيدة بمحاولة الولادة الطبيعية', 'First twin non-cephalic; if cephalic, counsel to attempt vaginal birth'], '1.4.1'],
  [['جنين كبير مشتبه', 'Suspected macrosomia'], ['4500 جم فأكثر دون سكري، أو 4000 جم فأكثر مع السكري', '4500 g+ without diabetes, 4000 g+ with diabetes'], '1.3.1'],
  [['عدم تناسب رأسي حوضي', 'Cephalopelvic disproportion'], ['بعد تجربة طلق فعلية؛ لا يُقبل بقياس الحوض أو الطول أو مقاس الحذاء أو الوزن المتوقع', 'After a trial of labour; not by pelvimetry, height, shoe size or estimated weight'], '1.5.1, 1.5.2'],
  [['طلب السيدة', 'Maternal request'], ['مناقشة موثقة للأسباب والمخاوف والمخاطر، وإقرار مكتوب بأنها بناءً على الطلب دون سبب طبي', 'Documented discussion of reasons, concerns and risks, and written consent stating CS on request without indication'], '1.8.1, 1.8.2']
];

const NON_IND = [
  ['التهاب الكبد بي أو سي (1.6)', 'Hepatitis B or C (1.6)'],
  ['مؤشر كتلة الجسم أكثر من 50 (1.7.1)', 'BMI over 50 (1.7.1)'],
  ['عدم دخول الرأس لدى البكرية (1.9.1)', 'Non-engaged head in primigravida (1.9.1)'],
  ['قياس الحوض أو الطول أو مقاس الحذاء أو الوزن المتوقع (1.5)', 'Pelvimetry, height, shoe size or estimated weight (1.5)'],
  ['طول الطور الكامن، أو بطء أقل من 1 سم/ساعة وحده، أو تدخل قبل 5 سم (2.2.2، 2.3.3، 2.3.7)', 'Prolonged latent phase, <1 cm/h alone, or intervention before 5 cm (2.2.2, 2.3.3, 2.3.7)'],
  ['توائم والأول رأسي (1.4.1)', 'Twins with cephalic first twin (1.4.1)'],
  ['بلوغ 41 أسبوعًا؛ البديل التحريض (2.1.1)', 'Reaching 41w; induce instead (2.1.1)'],
  ['دوليًا: البكرية المتقدمة في السن، «الحمل الثمين»، التفاف الحبل السري، قلة السائل وحدها، سكري الحمل دون جنين كبير', 'International: elderly primigravida, "precious pregnancy", nuchal cord, oligohydramnios alone, GDM without macrosomia']
];

const CLASSES = {
  A: { label: ['أ. مبررة وموثقة', 'A. Justified and documented'], color: 'good' },
  B: { label: ['ب. يتعذر التحقق', 'B. Unverifiable'], color: 'warn' },
  C: { label: ['ج. قابلة للتجنب', 'C. Avoidable'], color: 'warn' },
  D: { label: ['د. غير مبررة', 'D. Not justified'], color: 'bad' },
  R: { label: ['طلب السيدة', 'Maternal request'], color: 'neutral' }
};

const TREE = {
  q1: { text: ['هل السبب معترف به في الإرشادات؟', 'Is the indication recognised in the guidelines?'], y: 'q2', n: 'q4' },
  q2: { text: ['هل وُجد بديل متاح في الإرشادات ولم يُعرض؟', 'Was a guideline alternative available and not offered?'], y: 'C', n: 'q3' },
  q3: { text: ['هل معايير السبب مدونة في الملف؟', 'Are the criteria documented in the file?'], y: 'A', n: 'B' },
  q4: { text: ['هل هي بناءً على طلب السيدة؟', 'Is it a maternal request?'], y: 'q5', n: 'D' },
  q5: { text: ['مشورة موثقة وإقرار مكتوب بالطلب؟', 'Documented counselling and written request consent?'], y: 'R', n: 'D' }
};

const MATCH = [
  ['الملف موجود في الأرشيف', 'File found in archive'],
  ['التاريخ ونوع الولادة متطابقان', 'Date and mode of birth match'],
  ['الولادات والقيصريات السابقة متطابقة', 'Parity and previous CS match'],
  ['عمر الحمل والمجيء وعدد الأجنة متطابقة', 'Gestation, presentation, fetuses match'],
  ['بداية الطلق متطابقة', 'Onset of labour matches'],
  ['مجموعة روبسون صحيحة', 'Robson group correct'],
  ['السبب في الملف هو السبب في الجدول', 'Indication matches the sheet']
];

const DOC = [
  ['ملاحظة دخول بالتاريخ والساعة', 'Admission note with date and time'],
  ['التاريخ المرضي والولادي (وتفاصيل القيصرية السابقة)', 'Medical and obstetric history (previous CS details)'],
  ['فحص مكتمل: علامات حيوية، بطن، فحص مهبلي (وبيشوب في التحريض)', 'Full exam: vitals, abdomen, vaginal exam (Bishop for induction)'],
  ['التحاليل والموجات، وتسجيل المجيء من 36 أسبوعًا (1.1.2)', 'Investigations, ultrasound, presentation from 36w (1.1.2)'],
  ['بارتوجرام بخط إجراء 4 ساعات من 5 سم (2.3.2)', 'Partogram with 4-hour action line from 5 cm (2.3.2)'],
  ['مراقبة نبض الجنين: تخطيط أو سماع متقطع وفق البروتوكول (2.4.2)', 'FHR: CTG or intermittent auscultation per protocol (2.4.2)'],
  ['ملاحظة قرار القيصرية: السبب، المعايير، الطبيب ودرجته، الساعة', 'CS decision note: indication, criteria, decision-maker, time'],
  ['تقرير التخدير', 'Anaesthesia record'],
  ['تقرير العملية ومشاهدات تدعم السبب', 'Operative note with findings supporting indication'],
  ['ساعة الولادة (المدة من القرار)', 'Time of birth (decision-to-delivery)'],
  ['بيانات المولود: أبجار، الوزن، ملامسة الجلد، الرضاعة في الساعة الأولى', 'Newborn: Apgar, weight, skin-to-skin, breastfeeding 1st hour'],
  ['ما بعد الولادة: حيوية، أوكسيتوسين، مضاد حيوي قبل الشق، تقييم الجلطات', 'Postpartum: vitals, oxytocin, antibiotic before incision, VTE'],
  ['مشورة تنظيم الأسرة والوسيلة', 'FP counselling and method'],
  ['ملخص خروج ونصائح الحمل القادم', 'Discharge summary and next-pregnancy advice']
];
const DOC_PARTOGRAM = 4;

const CONSENT = [
  ['إقرار خاص بالقيصرية (لا إقرار الدخول العام)؛ وفي قيصرية الطلب ينص على ذلك (1.8.2)', 'CS-specific consent (not general admission); for request CS it says so (1.8.2)'],
  ['السبب مدوَّن في الإقرار', 'Indication written on the consent'],
  ['المخاطر مذكورة، ومنها مخاطر الحمل القادم', 'Risks stated, including future pregnancy'],
  ['البدائل مذكورة، ومنها الولادة الطبيعية', 'Alternatives stated, including vaginal birth'],
  ['موقّع من السيدة نفسها (أو سبب توقيع القريب)', 'Signed by the woman (or reason a relative signed)'],
  ['التاريخ والساعة قبل الشق الجراحي', 'Date and time before incision'],
  ['اسم وتوقيع الطبيب وشاهد', 'Doctor name and signature, witness'],
  ['القيصرية المخططة: الإقرار قبل يوم العملية', 'Planned CS: consent before day of surgery'],
  ['الطوارئ القصوى: موافقة شفهية موثقة', 'Category-1 emergency: documented verbal consent']
];
const CONSENT_CORE = 7; // items 0..6 are core

const PPFP_CHECKS = [
  ['اللوالب المسجلة = المنصرفة من المخزون', 'IUDs recorded = IUDs issued from stock'],
  ['سيدات سجل التنظيم موجودات في سجل الولادة بالتاريخ نفسه', 'FP register women appear in delivery register same date'],
  ['ملفات العينة ذات الوسيلة بها مشورة وموافقة موثقة', 'Sample files with a method show documented counselling/consent'],
  ['نسبة لولب القيصرية منطقية مقارنة بالمشورة', 'Intra-CS IUD rate plausible against counselling'],
  ['اللوالب وجفت كيلي متاحة في الولادة والعمليات', 'IUDs and Kelly forceps in labour ward and theatre'],
  ['مقدم خدمة مدرب في كل نوبة', 'Trained provider on every shift'],
  ['المشورة تبدأ في متابعة الحمل', 'Counselling starts in antenatal care'],
  ['سجل متابعة بعد 6 أسابيع', '6-week follow-up register'],
  ['السيدات أكدن أن الاختيار بإرادتهن', 'Women confirm free choice']
];

const STATIONS = [
  [['الطوارئ والفرز', 'Emergency and triage'], ['تسجيل ساعة الوصول، الفحص قبل القرار، الدخول في الطور النشط فقط', 'Arrival time, exam before decision, admit in active phase only']],
  [['غرفة الطلق', 'Labour room'], ['غرفة منفصلة عن العمليات، خصوصية، مرافقة، حركة، سوائل؛ بارتوجرام محدَّث؛ بروتوكول الأوكسيتوسين', 'Separate from theatre, privacy, companion, mobility, fluids; partogram up to date; oxytocin protocol']],
  [['غرفة الولادة', 'Delivery room'], ['وضعية حرة، لا ضغط على قاع الرحم، لا شق روتيني؛ أوكسيتوسين للمرحلة الثالثة؛ حقيبة النزيف؛ شفاط/جفت', 'Free position, no fundal pressure, no routine episiotomy; third-stage oxytocin; PPH kit; vacuum/forceps']],
  [['غرفة العمليات', 'Operating theatre'], ['ولادات طبيعية داخل العمليات؟ من يقرر؟ قائمة الجراحة الآمنة، مضاد حيوي قبل الشق، ملامسة الجلد', 'Vaginal births in theatre? Who decides? Safety checklist, antibiotic before incision, skin-to-skin']],
  [['الإفاقة وما بعد الولادة', 'Recovery and postnatal'], ['عدم فصل الأم عن المولود، دعم الرضاعة، المراقبة الحيوية، تقييم الجلطات، تنظيم الأسرة', 'Mother and baby together, breastfeeding support, vitals, VTE, FP']],
  [['المولود', 'Newborn'], ['تجهيزات إنعاش صالحة، شخص مدرب في كل ولادة', 'Working resuscitation kit, trained person at every birth']],
  [['الخروج', 'Discharge'], ['ملخص خروج، علامات الخطر، موعد المتابعة، نصائح الحمل القادم', 'Discharge summary, danger signs, follow-up, next-pregnancy advice']]
];

const INTERVIEW_Q = [
  ['عُرضت عليها الولادة الطبيعية', 'Was offered vaginal birth'],
  ['شُرح لها سبب القيصرية وتستطيع ذكره', 'Was told the CS reason and can state it'],
  ['شُرح لها الإقرار قبل التوقيع', 'Consent explained before signing'],
  ['سُمح بمرافق وحركة وشرب أثناء الطلق', 'Companion, mobility, fluids allowed'],
  ['ملامسة الجلد والرضاعة في الساعة الأولى', 'Skin-to-skin and breastfeeding in first hour'],
  ['اختارت وسيلة التنظيم بإرادتها', 'Chose FP method freely'],
  ['شعرت بالاحترام والخصوصية', 'Felt respected, privacy kept']
];

const TRIANG = [
  ['لكل ملاحظة مصدران على الأقل', 'Every finding has at least two sources'],
  ['حُسبت نسبة تطابق الجدول مع الملفات', 'Spreadsheet–file concordance calculated'],
  ['حُسبت نسب فئات الضرورة حسب روبسون', 'Necessity classes calculated by Robson group'],
  ['حُسب متوسط التوثيق ونسبة الإقرار المستنير', 'Mean documentation and informed consent calculated'],
  ['صُنفت الملاحظات حسب الخطورة', 'Findings graded by severity'],
  ['حُددت 3–5 أولويات فقط', 'Only 3–5 priorities selected']
];

const WHO = [
  [['الرعاية السريرية المبنية على الأدلة', 'Evidence-Based Clinical Care'], 10],
  [['المعلومات الصحية والتدقيق السريري', 'Health Information & Clinical Audit'], 2],
  [['نظام الإحالة', 'Referral System'], 3],
  [['التواصل مع النساء والعائلات', 'Communication with Women & Families'], 2],
  [['الرعاية المحترمة للأمومة', 'Respectful Maternity Care'], 3],
  [['الدعم العاطفي ومرافق الولادة', 'Emotional Support & Birth Companion'], 2],
  [['القوى العاملة الكفء والمتحفزة', 'Competent & Motivated Workforce'], 3],
  [['البيئة الفيزيائية، الأجهزة والمستلزمات', 'Physical Environment, Equipment & Supplies'], 15]
];

const QM_MANUAL = [
  ['qm2', ['نسبة القيصرية لكل طبيب (QM.2) — أعلى طبيب', 'CS rate per physician (QM.2) — highest physician']],
  ['qm3', ['قيصرية الطلب بمناقشة موثقة وإقرار مكتوب (QM.3)', 'CS on request with documented discussion and written consent (QM.3)']],
  ['qm4', ['التحريض عند 41 أسبوعًا فأكثر دون سبب مباشر للقيصرية (QM.4)', 'Induction at 41w+ without direct CS indication (QM.4)']],
  ['qm5', ['استخدام البارتوجرام في الطلق التلقائي (QM.5) من السجل', 'Partogram use in spontaneous labour (QM.5) from register']]
];

/* ---------- dropdown lists ---------- */
const GOVS = [
  ['cairo', ['القاهرة', 'Cairo']], ['giza', ['الجيزة', 'Giza']], ['alex', ['الإسكندرية', 'Alexandria']],
  ['qalyubia', ['القليوبية', 'Qalyubia']], ['sharqia', ['الشرقية', 'Sharqia']], ['dakahlia', ['الدقهلية', 'Dakahlia']],
  ['gharbia', ['الغربية', 'Gharbia']], ['monufia', ['المنوفية', 'Monufia']], ['beheira', ['البحيرة', 'Beheira']],
  ['kafrelsheikh', ['كفر الشيخ', 'Kafr El Sheikh']], ['damietta', ['دمياط', 'Damietta']], ['portsaid', ['بورسعيد', 'Port Said']],
  ['ismailia', ['الإسماعيلية', 'Ismailia']], ['suez', ['السويس', 'Suez']], ['faiyum', ['الفيوم', 'Faiyum']],
  ['benisuef', ['بني سويف', 'Beni Suef']], ['minya', ['المنيا', 'Minya']], ['asyut', ['أسيوط', 'Asyut']],
  ['sohag', ['سوهاج', 'Sohag']], ['qena', ['قنا', 'Qena']], ['luxor', ['الأقصر', 'Luxor']], ['aswan', ['أسوان', 'Aswan']],
  ['redsea', ['البحر الأحمر', 'Red Sea']], ['newvalley', ['الوادي الجديد', 'New Valley']], ['matrouh', ['مطروح', 'Matrouh']],
  ['northsinai', ['شمال سيناء', 'North Sinai']], ['southsinai', ['جنوب سيناء', 'South Sinai']]
];

const INDICATIONS = [
  ['arrest1', ['تعثر المرحلة الأولى', 'First-stage arrest']],
  ['protracted', ['بطء تقدم الطور النشط', 'Protracted active phase']],
  ['before5', ['«عدم تقدم» قبل 5 سم / طول الطور الكامن', '"No progress" before 5 cm / prolonged latent phase']],
  ['arrest2', ['تعثر المرحلة الثانية', 'Second-stage arrest']],
  ['distress', ['ضائقة الجنين', 'Fetal distress']],
  ['failedind', ['فشل التحريض', 'Failed induction']],
  ['breech', ['مجيء مقعدي', 'Breech']],
  ['transverse', ['مجيء مستعرض أو مائل', 'Transverse or oblique lie']],
  ['twins', ['توائم', 'Twins']],
  ['macrosomia', ['جنين كبير مشتبه', 'Suspected macrosomia']],
  ['cpd', ['عدم تناسب رأسي حوضي', 'Cephalopelvic disproportion']],
  ['request', ['طلب السيدة', 'Maternal request']],
  ['prevcs1', ['قيصرية سابقة واحدة', 'One previous CS']],
  ['prevcs2', ['قيصريتان سابقتان أو أكثر', 'Two or more previous CS']],
  ['praevia', ['مشيمة متقدمة', 'Placenta praevia']],
  ['abruption', ['انفصال المشيمة', 'Placental abruption']],
  ['fgr', ['تأخر نمو الجنين', 'Fetal growth restriction']],
  ['htn', ['ارتفاع الضغط / تسمم الحمل', 'Hypertension / pre-eclampsia']],
  ['infection', ['فيروس نقص المناعة أو هربس', 'HIV or herpes']],
  ['hepatitis', ['التهاب الكبد بي أو سي', 'Hepatitis B or C']],
  ['elderly', ['بكرية متقدمة في السن', 'Elderly primigravida']],
  ['precious', ['حمل ثمين / حقن مجهري', 'Precious pregnancy / IVF']],
  ['cord', ['التفاف الحبل السري', 'Cord around the neck']],
  ['oligo', ['قلة السائل الأمنيوسي', 'Oligohydramnios']],
  ['prom', ['تمزق الأغشية المبكر', 'Prelabour rupture of membranes']],
  ['postterm', ['تجاوز موعد الولادة', 'Post-term']],
  ['gdm', ['سكري الحمل', 'Gestational diabetes']],
  ['notengaged', ['عدم دخول الرأس في الحوض', 'Non-engaged head']],
  ['obesity', ['سمنة مفرطة', 'Severe obesity']],
  ['none', ['لا يوجد سبب مدوَّن', 'No indication recorded']],
  ['other', ['أخرى (اكتب)', 'Other (type)']]
];

const ROLES = [
  ['director', ['مدير المستشفى', 'Hospital director']],
  ['meddir', ['مدير الشؤون الطبية', 'Medical director']],
  ['head', ['رئيس قسم النساء والتوليد', 'Head of OB/GYN']],
  ['oncall', ['طبيب النوبة', 'Doctor on duty']],
  ['nursedir', ['مديرة التمريض', 'Nursing director']],
  ['nursesup', ['مشرفة تمريض القسم', 'Ward nursing supervisor']],
  ['midwife', ['قابلة', 'Midwife']],
  ['quality', ['مسؤول الجودة', 'Quality officer']],
  ['stats', ['مسؤول الإحصاء', 'Statistics officer']],
  ['fp', ['مسؤول تنظيم الأسرة', 'Family planning officer']],
  ['records', ['مسؤول الأرشيف', 'Records officer']]
];
