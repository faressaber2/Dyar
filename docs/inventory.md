# جرد كامل: تطبيق ديار الأصلي مقابل نسخة React

**تاريخ الجرد:** 19 ديسمبر 2026 · **الفرع:** `react-vite-tailwind` · **الأصل:** `app.js` (8,965 سطر) + `ai-assistant.js` (1,517) + `sw.js` (121) + `legacy/index.html` (1,918) + `style.css` (3,733) · **النسخة:** 77 ملف في `src/`.

> كل رقم هنا محسوب من الملفات نفسها بأوامر بحث آلية، مش من الذاكرة. الحاجات اللي مقدرتش أتأكد منها مكتوبة صريح كده.


## 1) الشاشات والأوفرلايات

- الشاشات في الأصل (من `index.html`): **11** — home، success، myads، tourist، resident، listings، add، register، broker-account، account، favs
- الشاشات في النسخة: **11** مكوّن (`SHome, SSuccess, SMyAds/MyAdsScreen, STourist, SResident, ListingsScreen, SAdd, SRegister, SBrokerAccount, SAccount, FavsScreen`)
- الأوفرلايات/النوافذ/الأشرطة في الأصل: **29** — **28** منهم موجودين في ماركب النسخة بنفس الـ id، و**`admin-fab`** (زر الأدمن العائم) **مش موجود** في ماركب النسخة: الدالة `adminFab()` بتدوّر عليه فمش بتلاقيه، يعني الزر مش بيظهر خالص.
- التحقق البصري: 10 من 11 شاشة اتقاست عنصر بعنصر مقابل الأصل (صفر فروق مرئية)، والناقص هو لوحة الأدمن (شغّالة وجاري تحويلها لـ Tailwind).


## 2) الدوال

- دوال الأصل (app.js + ai-assistant.js + sw.js): **465**
- موجودة في النسخة بنفس الاسم: **311**
- موجودة بعد شيل الشرطة السفلية (`_foo` → `foo`): **38**
- ليها دليل إنها اتنقلت باسم تاني (نصوص عربية من جسمها موجودة في النسخة): **31**
- **مش لاقي لها أي أثر: 13** — ودي القائمة:
  - `_injectSubAdminBackBtn` — نص مميز: ← رجوع للوحتي
  - `_pushMediaFile` — نص مميز: ❌ تعذّرت قراءة الملف: 
  - `_saveRecentlyViewed` — نص مميز: [ديار] _saveRecentlyViewed Firestore:
  - `adminDeleteAdFromListing` — نص مميز: ❌ حدث خطأ أثناء الحذف
  - `deleteSubAdmin` — نص مميز: 🗑️ تم حذف الحساب الفرعي
  - `editSubAdminPerms` — نص مميز: ✏️ عدّل الصلاحيات ثم اضغط "إنشاء الحساب الفرعي"
  - `initFirebase` — نص مميز: [ديار] Firebase SDK غير محمّل
  - `installPWA` — نص مميز: افتح الموقع من المتصفح عشان تحمل التطبيق
  - `renderPhotos` — نص مميز: +<span style="font-size:10px;font-weight:700">إضافة</span>
  - `retryConnection` — نص مميز: ⚠️ لا يزال لا يوجد اتصال
  - `sbFetch` — نص مميز: [ديار] sbFetch called (should be replaced):
  - `skipLogin` — نص مميز: ⚠️ يجب تسجيل الدخول أولاً
  - `submitAdDirect` — نص مميز: ✅ تم إرسال إعلانك بنجاح!
- **محتاجة مراجعة يدوية (مفيش نصوص عربية أختبرها): 72** — دُوَل زي: `_aiHideFabForAdmin`، `_aiInit`، `_aiLoadHistoryFromDB`، `_aiLoginGuard`، `_aiRestoreModel`، `_aiShowFabForNonAdmin`، `_cleanupModalImgSwipe`، `_deleteCollectionVerified`، `_deleteDocsInBatches`، `_finishScreenSwitch`، `_getFirstAllowedTab`، `_modalGoTo`، `_normalizeArabic`، `_pwB64`، `_pwFromB64`، `_pwHex`، `_pwSafeEqual`، `_refreshListingsView`، `_resetListingsSearch`، `_rvDocRef`، `_saToggleAll`، `_saTogglePerm`، `_serverUsersList`، `_setActiveSvcChips`، `_setupRateLinkForegroundListener`، `_verifySavedAdminSession`، `adminHasPerm`، `applyMyAdsRecentSearch`، `attachModalImgSwipe`، `backToPhone` …
- الأكتر نداءً في الأصل ومش لاقيها بالاسم: `showConfirmModal`، `_doRenderMyAds`، `updateFavsCard`، `startRealtimeSync`، `renderMyAds`، `modalImgNav`، `renderSubAdminsPanel`، `_setActiveSvcChips`، `_normalizeArabic`، `_doRenderSubAdmins`
- ملاحظة أمانة: الأسماء اللي مش لاقيها **مش دليل قاطع إنها مش موجودة**، لأن النسخة بتعيد تسمية وتضمّن كتير. اللي أقدر أثبته إني دورت على الاسم وعلى أي نص عربي من جسم الدالة.


## 3) المستمعون والمؤقتات

| النوع | الأصل | النسخة |
|---|---|---|
| `addEventListener` | 42 | 20 |
| `onclick_assign` | 11 | 1 |
| `onX_assign` | 19 | 7 |
| `setInterval` | 4 | 1 |
| `setTimeout` | 55 | 46 |
| `IntersectionObserver` | 0 | 0 |
| `MutationObserver` | 0 | 0 |
| `requestAnimationFrame` | 10 | 4 |
| `onclick_attr_html` | 196 | 196 |

- `IntersectionObserver` و`MutationObserver`: صفر في الاتنين.
- فرق العدّاد في `addEventListener` (42 مقابل 20) مش دليل نقص: جزء كبير منه في الأصل على عناصر ثابتة، وفي React بيتغطى بـ props (onClick/onInput). محتاج مراجعة فردية للـ 42 عشان نتأكد — لسه ما اتعملتش.
- فرق `setInterval` (4 مقابل 1) و`requestAnimationFrame` (10 مقابل 4) **يستحق مراجعة** — دي مؤقتات سلوك مش ماركب.


## 4) ids وأصناف بيتعامل معاها الـ JS

- ids بيقراها/يكتبها الأصل: **312** · مش موجودة في النسخة: **27**
- منها **22** id حقيقي ناقص (الباقي أسماء مركّبة بسلاسل زي `slider-` و`sa-perm-`):
  - `_send-ad-progress-style`
  - `native-splash`
  - `native-splash-2`
  - `offline-overlay`
  - `offline-stars`
  - `otp-step1`
  - `otp-step2`
  - `pwa-bubble-kf`
  - `pwa-install-wrap`
  - `pwa-stars-bg`
  - `sa-all-check`
  - `sa-back-btn`
  - `sa-pass`
  - `sa-phone`
  - `send-ad-progress-note`
  - `send-ad-progress-overlay`
  - `send-ad-progress-sub`
  - `upload-progress-bar`
  - `upload-progress-overlay`
  - `upload-progress-pct`
  - `upload-progress-speed`
  - `upload-progress-sub`
- أصناف بيستخدمها JS: **38** · ناقص: **1** — `shop-type-btn`
- الـ 20 id الناقصة دي كلها عناصر واجهة كاملة مش موجودة في النسخة: شاشة «لا يوجد اتصال»، أوفرلاي تقدّم الرفع، أوفرلاي تقدّم إرسال الإعلان، خطوتَي OTP، فقاعة تثبيت PWA، وحقول نموذج الحساب الفرعي.


## 5) التخزين المحلي

- مفاتيح الأصل: **14** — `diyar_ai_model`، `diyar_sub_admins`، `fares_ad_counter`، `fares_broker_profile`، `fares_current_user`، `fares_db_cache`، `fares_favs`، `fares_favs_`، `fares_recently_viewed_`، `fares_saved_phones`، `fares_settings_cache`، `fares_users_cache`، `fares_views`، `pwa_prompt_shown`
- النسخة: نفس المفاتيح عبر ثوابت `LS` في `src/constants.ts` (11 مفتاح حرفي + 7 ثوابت).
- المفتاحان `fares_favs_<phone>` و`fares_recently_viewed_<phone>` في الأصل **بيتمسحوا بس** (سطر 1644-1645) ومش بيتكتبوا ولا بيتقروا — تنظيف بيانات الحساب القديم وقت تسجيل الدخول بحساب تاني، ومعاهم `sessionStorage.fares_prev_user`.
  - **الفرق الحقيقي:** النسخة مفيهاش التنظيف ده خالص (لا `fares_prev_user` ولا مسح مفضلة الحساب السابق). يعني على جهاز مشترك، مفضلة حساب قديم تفضل ظاهرة لحساب جديد. ده فرق سلوك (وخصوصية) مش فرق تخزين.

## 6) فايربيس

- مجموعات الأصل: **`ad_views`، `ads`، `broker_ratings`، `settings`، `users`** (5)
- النسخة: نفس الخمسة + `users_data` (وهي موجودة في الأصل كمان، اتأكدت).
- الحقول على مستوى المستند: **ما اتعملتش مراجعة حقل بحقل** — الجرد الحالي على مستوى المجموعة/المسار. ده بند ناقص في الجرد.

## 7) الشبكة و/api

- مسارات `/api` في الاتنين: `'/api/admin-pass'`، `'/api/admin-users'`، `'/api/admin-verify'`، `'/api/telegram'` (6، متطابقة).
- **فرق:** النسخة بتنادي `/api/chat` كمان؛ الأصل بينادي OpenRouter مباشرة (`OPENROUTER_URL`).
- عدد نداءات `fetch`: الأصل **16**، النسخة **17**.

## 8) الـ Service Worker و PWA

- `sw.js` في النسخة **مطابق للأصل حرفيًا**: `diff` بين الملفين = **0 سطر فرق** (4,832 بايت، نفس المستمعين `install/activate/fetch/message` ونفس قائمة الـ precache).
- `manifest.json` مربوط في `index.html` في الاتنين.
- ملاحظة: `offline.html` موجود في قائمة الكاش — لازم التأكد إن الملف نفسه موجود في النسخة (مش اتأكدت).

## 9) النصوص العربية

- نصوص عربية "واجهة" في الأصل (بعد استبعاد اللوجات والأكواد): **856**
- مش موجودة حرفيًا في النسخة: **110**
- القائمة:
  - « إعلان بعد 3 محاولات»
  - « بنجاح)»
  - « فشل نهائياً:»
  - « فشلت، إعادة بعد »
  - « مستخدم بعد 3 محاولات»
  - « مستند بعد 3 محاولات»
  - « ملف (تم رفع »
  - « والقافل »
  - « — الاتصال ضعيف، جاري إعادة المحاولة»
  - «" alt="صورة العقار »
  - «#كود»
  - «12 شخص شافوا إعلانك»
  - «ads: تعذّر حذف »
  - «selectAptPayment('أقساط')»
  - «selectAptPayment('كاش')»
  - «selectChaletPool('بدون')»
  - «selectChaletPool('حمام سباحة')»
  - «selectFinish('سوبر لوكس')»
  - «selectFinish('عظم')»
  - «selectFinish('لوكس')»
  - «selectFinish('نص تشطيب')»
  - «selectFurnish('غير مفروشة')»
  - «selectFurnish('مفروشة')»
  - «selectSea(this,'500م - 1كم')»
  - «selectSea(this,'أقل من 500م')»
  - «selectSea(this,'أكثر من 1كم')»
  - «selectSea(this,'أكثر من 500 متر')»
  - «selectSea(this,'صف أول')»
  - «selectSea(this,'صف تالت')»
  - «selectSea(this,'صف تاني')»
  - «selectSea(this,'صف رابع')»
  - «selectSea(this,'على البحر مباشرة')»
  - «selectShopPayment('أقساط')»
  - «selectShopPayment('كاش')»
  - «settings: تعذّر حذف »
  - «users: تعذّر حذف »
  - «أرض في كذا»
  - «إجمالي المستخدمين على مر الوقت»
  - «إنشاء الحساب الفرعي»
  - «إنشاء حساب سمسار/مالك»

## 10) الإيموجي والأيقونات

- إيموجي في الأصل: **128** · في النسخة: **123** · ناقص: **5** · زيادة في النسخة: **0**
- الناقص وموضعه في الأصل:
  - ⛔ — جوه تعليق كود (مش واجهة)
  - 🌴 — إشعار وهمي (fake notification)
  - 📡 — أيقونة «لا توجد إعلانات»
  - 📨 — أيقونة أوفرلاي إرسال الإعلان
  - 🛡 — عنوان قسم «الصلاحيات» في نموذج الحساب الفرعي
- SVG مضمّن: الأصل **26** · النسخة **22** — محتاج مراجعة فردية (جزء منها في سلاسل مركّبة).

## خلاصة صريحة

| البند | الحالة |
|---|---|
| 11 شاشة | موجودة كلها · 10 مقيسة بصريًا صفر فروق · لوحة الأدمن قيد التحويل |
| 29 أوفرلاي | 28 موجودين بنفس الـ id · `admin-fab` ناقص من الماركب |
| 465 دالة | 311 بنفس الاسم + 38 باسم منزوع الشرطة + 31 بدليل نصي · 13 بلا أثر · 72 محتاجة مراجعة |
| المؤقتات | `setInterval` 4→1 و`rAF` 10→4 · يستحق مراجعة |
| ids | 22 عنصر واجهة ناقص (offline / upload progress / send progress / OTP / PWA / sub-admin form) |
| التخزين | نفس المفاتيح · ناقص مسح مفضلة الحساب السابق وقت تسجيل الدخول بحساب تاني |
| فايربيس | نفس المجموعات · الحقول لم تُراجع |
| API | نفس الستة · النسخة بتضيف `/api/chat` |
| PWA | `sw.js` مطابق حرفيًا (diff = 0) |
| نصوص عربية | 856 نص واجهة · 110 مش موجود حرفيًا |
| إيموجي | 128 مقابل 123 · 5 ناقص (واحد منهم جوه تعليق) |
---

## تصحيح ومراجعة بند الـ 20 عنصرًا (بعد فحص كل واحد في كود الأصل)

| العنصر | الحكم الحقيقي | الدليل |
|---|---|---|
| `offline-overlay` + `offline-stars` + `retryConnection` | **ميت في الأصل** | الأصل شال الأوفرلاي بنفسه: تعليق في `legacy/index.html` سطر 1448 «offline-overlay removed: handled dynamically by setupOfflineGuard»، والدوال بترجع فورًا لأن العنصر مش موجود. السلوك الحقيقي = تحويل لصفحة `offline.html` بحارس 60 ثانية — **وموجود في النسخة** (`src/lib/pwaBoot.ts` سطر 37-57). |
| `otp-step1` + `otp-step2` | **ميت في الأصل** | تعليق في app.js نفسه: «otp-step1/otp-step2 removed — single-step login UI». الكود بيحاول يقلّب كلاس لو العنصر موجود، ومش موجود. |
| `native-splash` + `native-splash-2` | **ناقص فعليًا** | موجودين في `legacy/index.html` كشاشة بداية، والنسخة مفيهاش أي شاشة بداية (`native-splash.png` موجود في `public/` بس مش مستخدم). |
| `pwa-install-wrap` + `pwa-stars-bg` + `pwa-bubble-kf` | **مستبدل** | الأصل بيرسم فقاعة تثبيت PWA، والنسخة عندها أوفرلاي تثبيت مختلف (`pwa-overlay` + `installPWAFromOverlay` في `src/lib/pwa.ts`). الشكل مختلف — محتاج قرار: نسيب تصميم النسخة ولا نطابق الأصل. |
| `upload-progress-overlay` + `upload-progress-bar` + `-pct` + `-speed` + `-sub` | **ناقص فعليًا** | الأصل بيعرض شريط تقدّم وسرعة أثناء رفع الصور؛ النسخة مفيهاش أي شريط تقدّم. المستخدم مش هيشوف حاجة أثناء الرفع. |
| `send-ad-progress-overlay` + `-sub` + `-note` + `_send-ad-progress-style` | **ناقص فعليًا** | نفس الحكاية وقت إرسال الإعلان (خطوات + عدد المحاولات). |
| `sa-phone` + `sa-pass` + `sa-back-btn` + `sa-all-check` | **ناقص فعليًا** | دي حقول نموذج الحسابات الفرعية، والريندرر نفسه (`renderSubAdminsPanel`) لسه مش متنقل. |
| `admin-fab` | **ناقص فعليًا** | زر الأدمن العائم؛ `adminFab()` في النسخة بتدوّر على العنصر فمش بتلاقيه. |

**الخلاصة المعدّلة:** من الـ 20 عنصر، **6 ميتة أو مستبدلة** (offline ×3، otp ×2، PWA bubble ×3 = 8 بالتفصيل)،
و**الباقي 12 عنصر حقيقي ناقص**: شاشتا البداية، شريط رفع الصور (5)، شريط إرسال الإعلان (4)، حقول الحسابات الفرعية (4)، زر الأدمن العائم (1).

---

## أحكام الدوال: 116 اسمًا لم يوجد بالاسم في النسخة

**القاعدة:** ميتة = مش متنادى عليها في الأصل خالص. مستبدلة = موجودة بوظيفة تانية في النسخة بدليل (اسم أو عنصر أو مكوّن). ناقصة = مش لاقي لها مقابل.

| الحكم | العدد |
|---|---|
| مستبدلة بدليل | 58 |
| ميتة في الأصل | 23 |
| ناقصة (اتأكدت فرديًا) | 5 |
| باقي محتاج تأكيد فردي | 30 |

**الناقص فعلًا (اتأكدت من غيابه بالبحث عن وظيفته مش اسمه):**
1. `dragStart` / `dragMove` / `dragEnd` — ترتيب صور الإعلان بالسحب. النسخة مفيهاش أي drag handler.
2. `_normalizeArabic` — تطبيع الحروف العربية في البحث (أ/إ/آ/ى). مفيش أي تطبيع في النسخة.
3. `_aiLoadHistoryFromDB` — تحميل تاريخ محادثة المساعد من Firestore. `adminAI.ts` مفيهوش تحميل تاريخ.
4. `updateUserBadge` — شارة المستخدم في الهيدر. مش موجودة.
5. `_deleteCollectionVerified` / `_deleteDocsInBatches` — حذف مجموعات Firestore على دفعات (تنظيف البيانات الوهمية). مش موجودين.

**المستبدلة بأمثلة:** `modalImgNav`/`modalImgGo`/`totalSlides` → `PropModal.tsx` (نفس الـ ids: `modal-imgs-wrap`، `modal-img-count`) · `_pwHex`/`_pwB64`/`_pwFromB64`/`_pwSafeEqual` → `src/utils/crypto.ts` (PBKDF2/SHA-256) · `_saveRecentlyViewed`/`_rvDocRef`/`saveViews`/`clearRecentlyViewed` → وحدة المشاهدات في `storage.ts` · `checkSubAdminLogin` → داخل مسار الدخول في `AppContext` · `showSuccessScreen` → شاشة `SSuccess` · `sbFetch` → `services/firebase.ts` · `hideOffline`/`showOffline`/`hideUploadProgress`/`hideSendAdProgress` → ميتة في الأصل نفسه.

**ميتة في الأصل (23):** دوال معرّفة ومش متنادى عليها ولا مرة، زي دوال الـ splash القديمة وأوفرلاي الأوفلاين وعدّاد الرفع.

## 9-أ) تصنيف النصوص العربية (40 من 110 — اللي الجرد سردها)

| التصنيف | العدد |
|---|---|
| أجزاء كود (`selectSea(this,'صف أول')` … إلخ) — مش نصوص واجهة | 27 |
| نصوص في كود ميت في الأصل (`showSendAdProgress`، `_fakeToasts`) | 5 |
| تعليقات في الكود («على مر الوقت»، «إنشاء حساب سمسار/مالك») | 3 |
| نصوص موجودة فعلًا بلفظ مطابق | 5 |

**النتيجة: صفر فراغ حقيقي في الـ40.** «إجمالي المستخدمين (تراكمي)» مطابق للأصل حرفيًا، و«إنشاء حساب فرعي جديد» مطابق، و«12 شخص شافوا إعلانك» جوه `_fakeToasts` وهي دالة مش متنادى عليها (تعليق الأصل نفسه: «تم إلغاء التنبيهات الوهمية»)، و«محاولة N من M — الاتصال ضعيف» جوه `showSendAdProgress` وهي أوفرلاي ميت.

**الـ70 الباقيين** لسه محتاجين يتولّدوا من الأصل كامل (الجرد سرد 40 بس) — ده جزء من إعادة الجرد النهائية.
