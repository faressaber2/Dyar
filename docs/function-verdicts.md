# أحكام الدوال: 116 اسمًا مش موجود بالاسم في النسخة

القاعدة: **ميتة** = مش متنادى عليها في الأصل. **مستبدلة** = وظيفتها موجودة في النسخة بدليل. **اتنقلت** = كانت ناقصة فعلًا واتنقلت في هذه الجولة.

| الحكم | العدد |
|---|---|
| مستبدلة بدليل | 82 |
| ميتة في الأصل | 28 |
| اتنقلت (كانت ناقصة) | 6 |
| **الإجمالي** | **116** |

## الـ35 اللي كانوا معلّقين — حكم لكل واحد

### اتنقلت (6)
| الاسم | الدليل |
|---|---|
| `dragStart` / `dragMove` / `dragEnd` | سحب صور المودال بالماوس. اتنقل بنفس الثوابت، ومتحقق: 4 حالات سحب متطابقة مع الأصل لـ5 منازل عشرية. |
| `_aiLoadHistoryFromDB` | مزامنة تاريخ المساعد مع `users_data/{phone}.ai_history`. اتنقلت (قراءة/حفظ/مسح). |
| `_deleteDocsInBatches` / `_deleteCollectionVerified` | حذف مجموعات Firestore بدفعات 500 مع إعادة فحص فعلي — في `src/lib/adminClear.ts`. |

### ميتة في الأصل (5)
| الاسم | الدليل |
|---|---|
| `showOffline` / `hideOffline` | `offline-overlay` مش موجود في أي HTML (`legacy/index.html:1448`: «offline-overlay removed»)، فالدالة بترجع فورًا. |
| `hideUploadProgress` | `showUploadProgress` نفسه مش متنادى عليها. |
| `hideSendAdProgress` | نفس السبب — الأوفرلاي ميت. |
| `updateUserBadge` | جسمها فاضي حرفيًا: `// badge removed`. |

### مستبدلة بدليل (24)
| الاسم | البديل في النسخة |
|---|---|
| `_serverUsersList` | `storage.ts:135` — نفس `fetch('/api/admin-users')` جوه `loadUsersAsync`. |
| `checkSubAdminLogin` | مسار الدخول في `AppContext` + `loadSubAdminsAsync`. |
| `_pushMediaFile` | `services/cloudinary.ts` (`uploadAllPhotos`). |
| `navTabTap` | `BottomNav.tsx` — نفس كلاس `tapped` ونفس أنيميشن `navTabBounce`. |
| `_pwHex` / `_pwB64` / `_pwFromB64` / `_pwSafeEqual` | `utils/crypto.ts` (PBKDF2/SHA-256). |
| `_refreshListingsView` | إعادة رسم React لـ`ListingsScreen`. |
| `hasMultiplePhotos` / `totalSlides` | `photos.length > 1` / `photos.length` في `PropModal`. |
| `modalImgGo` / `modalImgNav` / `_cleanupModalImgSwipe` | `setIdx` + `cleanup()` في `PropModal` (نفس الـids). |
| `clearRecentlyViewed` / `_saveRecentlyViewed` / `_rvDocRef` / `saveViews` | وحدة المشاهدات في `storage.ts`. |
| `submitForm` | `submitAd` في `lib/ads.ts`. |
| `showSuccessScreen` | شاشة `SSuccess`. |
| `getMyPhone` | `user.phone` / `getSavedPhones()`. |
| `sbFetch` | `services/firebase.ts`. |
| `clearUploadedMedia` | حالة `photos` في فورم الإضافة. |
| `_normalizeArabic` | `normalizeAr` في `utils/arabic.ts`. |

## فقاعة تثبيت PWA — مش موجودة في الأصل أصلًا

`pwa-install-wrap` و`pwa-stars-bg` و`pwa-bubble-kf` مذكورين في app.js بس **مفيش أي عنصر بالـids دي في أي HTML** (لا `index.html` ولا `legacy/index.html` ولا `ref2/index.html`).
- `#pwa-install-wrap` مذكور مرة واحدة بس (app.js:6442) — سطر بيخفيه بعد التثبيت.
- `#pwa-stars-bg` في IIFE (app.js:6188) بتبني 6 دوائر و30 نقطة… وبترجع فورًا `if(!bg) return;` لأن العنصر مش موجود.
- `#pwa-bubble-kf` و`@keyframes pwaBubble` مش بيتحقنوا أبدًا لنفس السبب.

يعني «الفقاعة بالنجوم والأنيميشن» كود ميت. اللي بيظهر للمستخدم فعلًا هو `_pwaShellOpen` (app.js:6294) — نفس الأوفرلاي اللي النسخة عندها (`pwa-overlay` + `installPWAFromOverlay`). **مفيش حاجة تتبني، ومش هخترع فقاعة مش موجودة في الأصل.**
