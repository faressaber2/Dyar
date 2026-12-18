# Handoff — تحويل ديار لـ React

آخر تحديث: 2026-12-18. الفرع `react-vite` (محلي، مش مدفوع). `main` ما اتلمسش.

## الحالة

`npx vite build` أخضر. كل الكوميتات محلية — أي إعادة تشغيل للساندبوكس بتمسحها، فاللي يكمّل يبدأ بـ `git log` على الفرع، ولو الفرع مش موجود يرجع يعمل الشغل من الكوميتات دي.

الكوميتات:
1. سكافولد Vite/React/TS/Tailwind + الجسر + الـ markup المولّد.
2. شاشات الإعلانات/إعلاناتي/المفضلة بـ React + أقسام الهوم الديناميكية + إصلاح حقل `photos`.
3. مودال تفاصيل العقار.

## المعمارية

- `index.html` (الجذر) = مدخل Vite. الـ markup الأصلي محفوظ في `legacy/index.html` (مرجع فقط).
- `src/styles/diyar.css` = نفس `style.css` الأصلي بالحرف. Tailwind شغال بدون preflight (`src/index.css`) عشان التصميم ما يتغيّرش.
- `src/screens/generated/*.tsx` = markup الشاشات الأصلي محوّل لـ JSX بمحوّل آلي (`/tmp/conv/convert.mjs` وقت الشغل). الشاشات اللي منطقها اتكتب بـ React بقت ملفات مستقلة (`ListingsScreen`, `MyAdsScreen`, `FavsScreen`) والنسخ المولّدة بتتشال.
- `src/legacy/bridge.ts` = `act('call(...)')`. بيحل الاستدعاء من سجل صريح أو من `registerGlobals` لو الوسائط حرفية بسيطة. أي دالة لسه مش متنقلة بتطلع toast «قيد التحويل» + `console.warn('[diyar] handler not ported yet:', ...)`. قائمة الناقص = `missingHandlers()`.
- `src/context/AppContext.tsx` = التنقل، الدخول/الخروج، المفضلة، الإعلانات، التوست، مودال التأكيد، مودال العقار، لوحة الأدمن (flag بس).
- `src/lib/storage.ts` = Firestore + localStorage fallback (نفس أسماء ودلالات دوال app.js).
- `src/services/*` = firebase (compat + persistence)، cloudinary (رفع + retry)، onesignal، telegram.
- `src/utils/*` = crypto (PBKDF2)، arabic (تطبيع/ليفنشتاين/تواريخ).

## اللي خلص فعلاً

- الهيدر، الشريط السفلي (٣ أشكاله: زائر/سمسار/أدمن)، التوست، مودال التأكيد، شاشة الدخول (نجوم + أرقام محفوظة + hint).
- الهوم: اختيارات الزائر، كارت السمسار (إحصاءات)، كارت إعلاناتي، كارت المفضلة، شريط «أحدث الإعلانات / شاهدتها مؤخراً»، معاينة الإعلانات قيد المراجعة.
- الإعلانات: بحث، فلتر منطقة/حي/نوع عقار/سعر، نوع المحل، ٤ ترتيبات، بطاقات، واتساب/مشاركة/مفضلة.
- إعلاناتي: منشور/قيد المراجعة، بحث، حذف.
- المفضلة.
- مودال العقار: جاليري بالسحب والأسهم والنقاط والمصغّرات، شارات، سعر، واتساب/اتصال، كارت المعلن، التفاصيل، الوصف، الخدمات.
- شاشتا المصيف والمقيم شغالتين بالكامل (بيوصلوا لشاشة الإعلانات بالفلتر الصح).

## اللي لسه (بالترتيب)

1. **شاشة إضافة عقار** — `src/screens/generated/SAdd.tsx` (markup كامل). المنطق في `app.js`:
   - اختيار النوع/البيع/الإيجار وإظهار الأقسام: `selectPropType`/`selectDeal`/`onRentTypeChange` (حوالي 2538–2790).
   - الشيتس المخصصة (اختيار من قائمة): سكربت inline في آخر `legacy/index.html` (`_SHEET_DATA`, `_openSheet`, `_pickOption`, `_closeSheet`) + `src/screens/generated/SheetMarkup.tsx`.
   - الصور: `handlePhotos` / `compressImageFile` / `uploadAllPhotosToStorage` (2792–2990، 6456–6700).
   - المعاينة والإرسال: `preview`/`submitAdDirect`/عدّاد الإرسال (3017–3530).
   - توليد الوصف بالـ AI: `aiGenerateDesc` (في `ai-assistant.js`).
2. **شاشات الحساب** — `SAccount` + `SBrokerAccount` + `SRegister` (markup موجود). المنطق: `loadAccountScreen` (5937)، `loadBrokerAccountScreen`/`updateBrokerHomeCard` (5641–6180)، `loadRegisterForm` (890–954 markup).
3. **لوحة الأدمن** — `admin-overlay` مش متولّد في `src/screens/generated` (لسه). المنطق `app.js` 3535–4480 و 4199+ (تبويبات الإعلانات/المستخدمين/الأدمن الفرعي/الإشعارات/الإعدادات).
4. **المساعد الذكي** — `ai-assistant.js` (1517 سطر) + `api/chat.js`.
5. **تفاصيل صغيرة**: حالة البحر في الهيدر (`#sea-condition-pill`)، دعوة تفعيل الإشعارات، تسجيل `sw.js` (PWA)، `openBrokerAds` (عرض عقارات سمسار)، مودال التعديل (`openEditModal`)، طلب التمييز (`requestFeaturedFromSendAd`)، التقييمات، ديب لينك `?ad=`.

## إزاي تشوف النتيجة

```bash
npm install && npx vite build
npx vite preview --port 4180 &
google-chrome --headless=new --no-sandbox --hide-scrollbars --window-size=430,1500 \
  --screenshot=/tmp/shot.png --virtual-time-budget=6000 http://localhost:4180/
```

مهم: الهيدلس بيصوّر قبل ما fetch الإعلانات من Firestore يخلص، فالشاشات الفاضية في السكرين شوت مش معناها إن فيه مشكلة. للتحقق البصري: اكتب نفس `{pending:[], approved:[...]}` في `localStorage['fares_db_cache']` قبل الـ render (مؤقتًا من `main.tsx`) وشيله بعد التصوير.
