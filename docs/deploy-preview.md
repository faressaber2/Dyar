# نشر معاينة على Vercel — جاهز بأمر واحد

**مش اتنفذ أي نشر.** مفيش توكن Vercel لمشروع ديار.

## اللي محتاجه من ماين
1. **توكن Vercel** لمشروع ديار، يتحفظ في الـvault باسم `Vercel token - dyar preview` (kind: login, site: vercel.com)، أو يتقالي اسمه.
2. **قرار قائمة الـorigin لـ`/api/chat`**: الـendpoint بيرفض أي origin مش مسموح (403 «forbidden origin»). لو القائمة فيها `dyarapp.vercel.app` بس، **المساعد مش هيجاوب على دومين المعاينة** لحد ما يتضاف.
3. **قرار Deployment Protection**: لو المشروع عليه Vercel Authentication للمعاينات، اللينك هيفتح على شاشة تسجيل دخول. لازم `Settings → Deployment Protection → Vercel Authentication = Disabled for Preview`.

## الأمر
```sh
VERCEL_TOKEN=xxx sh scripts/deploy-preview.sh
```
السكربت بيعمل: بناء → نشر معاينة → طباعة الرابط → فحص الرابط بدون كوكيز (بيدوّر على حاجز Vercel Authentication) → فحص `/api/chat` على المعاينة.

## حالة معروفة من الفحص الحالي
- الإنتاج `https://dyarapp.vercel.app` شغال (200).
- `/api/chat` على الإنتاج: **403 «forbidden origin»** من غير هيدر Origin، و**200 مع رد من Gemini** لما الهيدر يتبعت → مفاتيح Gemini/Groq/OpenRouter متظبطة على المشروع، والمعاينة هتورثها.
