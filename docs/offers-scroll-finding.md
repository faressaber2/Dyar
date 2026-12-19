# سكرول «أحدث العروض» — تشخيص

**الشكوى:** السكرول الرأسي للصفحة مش شغال فوق بطاقات العروض، الأفقي بس هو اللي شغال.

**النتيجة: مش عيب في النسخة — الأصل فيه نفس السلوك بالحرف.**

الأدلة (مقاسة، النسخة = الأصل):
| الخاصية | النسخة | الأصل |
|---|---|---|
| `touch-action` | `pan-x pan-y` | `pan-x pan-y` |
| `overscroll-behavior` | `contain` (x و y) | `contain` (x و y) |
| `overflow-x` | `auto` | `auto` |
| `scroll-snap-type` | `x` | `x` |
| `scroll-behavior` | `auto` | `auto` |

- قاعدة `#home-featured-scroll { touch-action: pan-x pan-y !important }` موجودة **في ملف ستايل الأصل نفسه** (`ref2/style.css:2298`)، مش مضافة في النسخة.
- مفيش أي `touchmove` handler في النسخة بيعمل `preventDefault` (بحث كامل في `src/`).
- ملفا الستايل متطابقين في القاعدتين المتعلقتين بالصف (`2288-2300` و`3632-3635`).

**السبب المرجّح:** `overscroll-behavior: contain` على الصف بيمنع تسلسل السحب الرأسي للصفحة لما الإصبع يبدأ فوق الصف (خصوصًا على iOS/Android).

**الإصلاح المقترح (تغيير في الأصل، محتاج موافقة فارس):**
```css
#home-featured-scroll {
  overscroll-behavior-x: contain;   /* يفضل يمسك الأفقي */
  overscroll-behavior-y: auto;      /* يسمح للرأسي يروح للصفحة */
}
```
سطرين CSS، من غير أي تغيير في الشكل.

**حدود القياس:** محاكاة اللمس في المتصفح بلا واجهة (headless) مش بتنقل الصفحة أصلًا (0 حركة حتى فوق جسم الصفحة)، فمقدرتش أعيد إنتاج الإيماءة. الدليل هنا هو تطابق الـcomputed styles والقواعد، مش تسجيل حي.

## التنفيذ (موافقة ماين، جولة لاحقة)
اتطبق الإصلاح المقترح في `src/styles/diyar.css`:
```css
#home-featured-scroll { overscroll-behavior-x: contain; overscroll-behavior-y: auto; }
```
**مقاس بعد التطبيق:** النسخة `overscrollX: contain / overscrollY: auto` — الأصل لسه `contain / contain`. ده **تغيير مقصود عن الأصل**، مسجّل في `HANDOFF.md` مع السبب. الشكل مش اتغير.
