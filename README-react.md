# ديار — نسخة React + Vite + Tailwind

الفرع: `react-vite`. فرع `main` زي ما هو (التطبيق القديم شغال زي ما هو).

## إيه اللي اتحوّل

- **Vite + React 18 + TypeScript + Tailwind v4** (بدون preflight عشان التصميم القديم يفضل زي ما هو بالظبط).
- **التصميم**: `src/styles/diyar.css` هو نفسه `style.css` الأصلي بالحرف — كل الكلاسات القديمة زي ما هي.
- **الـ markup**: شاشات `index.html` الأصلي (١١ شاشة + المودالات) اتحوّلت لـ JSX بمحوّل آلي، موجودة في `src/screens/generated/`. الأصل محفوظ في `legacy/index.html` للمراجعة.
- **الخدمات**: Firebase (compat + offline persistence)، Cloudinary (رفع بالـ unsigned preset مع retry)، OneSignal، تيليجرام (`/api/telegram`)، الباسورد PBKDF2 — كلها منقولة من `app.js`.
- **الحالة والتنقل**: `src/context/AppContext.tsx` (الدخول/الخروج، المفضلة، الإعلانات، المودالات، التنقل).
- **الشاشات المكتوبة بـ React كاملة**: الإعلانات (`ListingsScreen`)، إعلاناتي (`MyAdsScreen`)، المفضلة (`FavsScreen`)، الهيدر، الشريط السفلي، التوست، مودال التأكيد.
- `api/` و `sw.js` زي ما هما — مش متغيرين.

## إيه اللي لسه

- مودال تفاصيل العقار (المحتوى بيتبني بالـ JS في `openPropModal`).
- شاشة إضافة عقار: الفورم موجود markup بس المنطق (الشيتس، الصور، العدّاد، الإرسال) لسه.
- شاشات الحساب/السمسار/التسجيل: الـ markup موجود، الربط بالبيانات لسه.
- لوحة الأدمن بالكامل.
- المساعد الذكي (`ai-assistant.js` — ١٥١٧ سطر).
- فلتر حالة البحر في الهيدر، والإشعارات الداخلية (OneSignal prompt).

## الجسر المؤقت

`src/legacy/bridge.ts` بيربط أي `onclick` في الـ markup المولّد بدوال مسجّلة. أي دالة لسه مش متنقلة بتظهر كتنبيه «قيد التحويل» وبتتسجل في الكونسول — دي خريطة الشغل الباقي.

## التشغيل

```bash
npm install
npm run dev      # تطوير
npm run build    # يطلع dist/
```
