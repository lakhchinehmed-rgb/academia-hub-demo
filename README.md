# Academia Hub — النسخة التجريبية التفاعلية 🎓

منصة أكاديمية تجريبية (Frontend فقط) تجمع خدمات البحث العلمي، الباحثين والخبراء، الطلبات، المحادثات، المكتبة، والمدفوعات التجريبية — بواجهة عربية RTL كاملة.

## 🔗 النسخة المنشورة

**جرّب المنصة مباشرة:** https://academia-hub-dz.pages.dev

## ✨ ما يمكنك تجربته

- تبديل نوع الحساب: **طالب / باحث / فريق المنصة / مدير النظام**.
- تصفح الخدمات الأكاديمية والباحثين مع البحث والتصفية.
- إنشاء طلب خدمة مع التخصص والمنهجية واللغة والميزانية والموعد والتفاصيل، ثم تتبعه محلياً.
- التحقق من صحة الميزانية والموعد قبل تسجيل الطلب.
- استعراض جميع بيانات الطلب في شاشة التفاصيل.
- تجربة غرف المحادثة المحلية.
- معاينة وثيقة بعلامة مائية توضيحية.
- محاكاة دفع العربون دون خصم أموال.
- تصدير الطلبات إلى CSV مع حماية حقول النص من صيغ الجداول التنفيذية.
- واجهة مطوّرة بتدرجات لونية وبطاقات ذات عمق بصري وتأثيرات تفاعلية متجاوبة.
- خدمة مستقلة لإعداد استمارات الاستبيان: المجتمع المستهدف، حجم العينة، عدد المحاور والأسئلة، أنواع الأسئلة، لغة الاستمارة وصيغة التسليم.
- نموذج طلب بحث مفصل: نوع الخط وحجمه وعدد الصفحات والفصول، مع حقول منفصلة للإطار النظري (المقدمة، خطة الفصول والمباحث، الإشكالية والتساؤلات/الفرضيات) والإطار التطبيقي (مكان الدراسة، المجتمع، العينة، أدوات الجمع والتحليل وخطة عرض النتائج).
- لوحة إدارة تجريبية مع تحديث حالات الطلبات في البيانات المحلية.
- تصدير الطلبات بصيغة CSV مع تفاصيل النماذج.
- نسخ احتياطي واستعادة بيانات الطلبات والمحادثات بصيغة JSON، مع فحص بنية الملف وحجمه قبل الاستيراد.

## 🚀 التشغيل محلياً

لا تحتاج إلى Node.js ولا قاعدة بيانات ولا مفاتيح API:

1. حمّل هذا المستودع (أو استنسخه).
2. افتح `index.html` مباشرة في متصفح حديث، أو استخدم إضافة Live Server في VS Code.

## 📁 ملفات المشروع

| الملف | الوظيفة |
|---|---|
| `index.html` | هيكل الصفحة والواجهة (RTL عربي) |
| `styles.css` | التصميم والتنسيقات |
| `app.js` | منطق التطبيق كاملاً (الصفحات، الطلبات، المحادثات، المدفوعات، الإدارة، LocalStorage) |
| `README-AR.md` | شرح التشغيل وحدود النسخة |

## 🛠️ سجل تحسينات الواجهة

- معالجة أكثر أماناً لقراءة البيانات المحلية وحفظها.
- تحسين ترشيح الباحثين وإعادة ربط تفاعلات النتائج.
- تحسين التحقق من نموذج الطلب وإظهار بياناته في صفحة التفاصيل.
- تحسين ترميز CSV وتقليل مخاطر حقن صيغ الجداول.
- دعم أوضح للتنقل بلوحة المفاتيح واحترام إعداد تقليل الحركة.
- زر اللغة يوضح أن الترجمة غير مفعلة بدلاً من الإيحاء بتغيير لغة المحتوى.

## 💾 النسخ الاحتياطي

من لوحة الإدارة يمكن تنزيل ملف JSON يتضمن الطلبات والمحادثات المحلية، ثم استيراده لاحقاً. الاستعادة تستبدل البيانات الحالية بعد تأكيد المستخدم، وتعمل على نفس المتصفح فقط؛ لا تُعد بديلاً عن نسخ قاعدة بيانات الخادم.

## ⚠️ حدود النسخة

هذه نسخة **Demo Frontend فقط**:

- البيانات تُحفظ في `LocalStorage` على نفس المتصفح والجهاز، ولا تتم مزامنتها بين المستخدمين.
- لا يوجد خادم أو حسابات حقيقية أو دفع حقيقي أو محادثات مباشرة.
- اختيار الدور في الشريط الجانبي لأغراض المعاينة فقط، وليس نظام صلاحيات.
- نماذج الاستبيان والطلبات تحفظ محلياً على الجهاز في هذه المرحلة، ولا تُرسل إلى خادم أو إلى باحث حقيقي.
- العلامة المائية للمعاينة شكل توضيحي وليست آلية حماية DRM.

للاستخدام التجاري يجب ربطها بخادم وقاعدة بيانات ومصادقة وصلاحيات وتحقق دفع وتخزين خاص ومراجعة أمنية.

---

> تم ربط هذا المستودع بمشروع Cloudflare Pages للنشر التلقائي.


## 🧱 بداية البنية الخلفية (قيد الإعداد)

أُضيفت ملفات تأسيسية لخدمات Cloudflare، لكنها **ليست مفعّلة على الموقع المنشور بعد**:

- `schema.sql`: مخطط أولي لجداول D1.
- `functions/api/health.js`: فحص اتصال قاعدة البيانات ووجود ربط التخزين على `/api/health`.
- `wrangler.example.toml`: مثال ربط D1 وR2 دون أي معرّفات أو أسرار حقيقية.
- `BACKEND-SETUP-AR.md`: خطوات إعداد Cloudflare والتنبيهات الأمنية.

راجع [دليل إعداد الخادم الخلفي](BACKEND-SETUP-AR.md) قبل ربط موارد Cloudflare. لا ترفع `wrangler.toml` الذي يحتوي على معرّفات بيئتك أو أي أسرار إلى المستودع.

## Backend and API status

The feature branch now includes Cloudflare Pages Functions for student registration/login/logout, session lookup, D1-backed academic requests, per-order messages, manual payment requests, and administrator-only user/role management. Passwords are PBKDF2-hashed; session tokens are stored as hashes and issued in secure HttpOnly cookies. Login and registration attempts are rate-limited in D1.

Cloudflare D1 is configured separately for Preview and Production. The frontend request and survey builders, authenticated order list, project chat, and manual payment request form call the API.

Important boundaries: email verification and password recovery are not yet implemented; there is no payment gateway, R2 file upload, email/real-time notifications, or completed administrator dashboard for all management actions. Manual payment entries are records only and do not transfer money. Create the first administrator only after reviewing the instructions in [BACKEND-SETUP-AR.md](BACKEND-SETUP-AR.md). Do not use this branch for confidential student/research data until a separate security review and end-to-end test are complete.
