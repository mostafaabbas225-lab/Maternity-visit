تطبيق مرور أقسام الولادة — Maternity visit app
================================================

العربية
-------
تطبيق ويب يعمل دون إنترنت على أندرويد وآيفون، ويُثبَّت من رابط.

1) الرفع (مرة واحدة، مجانًا)
   - افتح https://app.netlify.com/drop على الكمبيوتر وسجّل حسابًا مجانيًا.
   - اسحب مجلد التطبيق كاملًا (بعد فك الضغط) وأفلته في الصفحة.
   - ستحصل على رابط مثل https://اسم-عشوائي.netlify.app — هذا رابط التطبيق.
   (بديل: GitHub Pages، أو أي استضافة تدعم HTTPS.)

2) التثبيت على الموبايل (لكل مراجِع)
   - أندرويد: افتح الرابط في Chrome ← القائمة ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
   - آيفون: افتح الرابط في Safari ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية».
   - افتحه مرة واحدة والإنترنت متصل؛ بعدها يعمل دون إنترنت.

3) البيانات
   - تُحفظ على الموبايل فقط، ولا تُرسل إلى أي خادم.
   - من شاشة «التقرير»: تنزيل Excel، أو مشاركته على واتساب/الإيميل، أو طباعة/حفظ PDF.
   - من الشاشة الرئيسية: «نسخة احتياطية» لنقل الزيارات إلى جهاز آخر أو حفظها.
   - لا تُدخل أسماء السيدات أو أرقامهن القومية؛ رموز الملفات فقط.

4) التحديث
   - عند تعديل التطبيق: ارفع المجلد الجديد على نفس الموقع، وغيّر رقم الإصدار في سطر
     const CACHE = 'maternity-visit-v1' داخل sw.js (مثلًا v2) ليتحدث على الموبايلات.

English
-------
1) Host: drag this whole folder onto https://app.netlify.com/drop (free account) or any HTTPS host.
2) Install: Android Chrome → menu → Install app / Add to Home screen. iPhone Safari → Share → Add to Home Screen.
   Open once online; it then works offline.
3) Data stay on the phone. Export Excel / PDF from the Report screen; back up visits from the home screen.
4) Updating: upload the new folder and bump CACHE in sw.js (v1 → v2).

Excel export uses SheetJS Community Edition (Apache 2.0 licence, see xlsx-LICENSE.txt).
