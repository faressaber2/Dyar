# تغطية التحويل — تقرير مولّد آليًا

> الملف ده بيتولّد بـ `node scripts/coverage.mjs`. مفيش رقم مكتوب بإيد. أعد تشغيله بعد أي تغيير.

المصادر: `app.js` + `legacy/index.html` + `ai-assistant.js` (الأصل) مقابل كل `src/**/*.ts(x)` (نسخة React).

التصنيف مبني على دليل من الكود، مش تخمين:

- **PORTED بالاسم**: فيه دالة/ثابت في `src/` بنفس الاسم (بعد تجاهل `_` وحالة الحروف).
- **PORTED بالنص**: نص مميّز من جسم الدالة الأصلية (نص عربي أو id/كلاس) موجود حرفيًا في ملف من `src/`.
- **REPLACED**: شغلها بقى في مكوّن/هوك React، وكل هدف في الخريطة لازم يكون ملف موجود فعلًا.
- **DEAD**: معرّفة في الأصل ومفيش أي نداء ليها.
- **NOT PORTED**: مفيش أي دليل — دي الفجوة الحقيقية.

## الأرقام

| التصنيف | العدد |
|---|---|
| إجمالي الدوال في الأصل | 468 |
| PORTED | 433 |
| REPLACED | 10 |
| DEAD | 13 |
| **NOT PORTED** | **12** |

الهاندلرات المضمّنة: 156 — ناقص 16.

مستمعو الأحداث: 33 — ناقص 24.

## فجوات حقيقية (NOT PORTED)

| الدالة | الملف | نداءات في الأصل | ليه اتعتبرت فجوة |
|---|---|---|---|
| `_closePushAskSheet` | app.js | 3 | مفيش اسم ولا نص مطابق في src/ |
| `_dummyRand` | app.js | 14 | مفيش اسم ولا نص مطابق في src/ |
| `_dummyRandInt` | app.js | 16 | مفيش اسم ولا نص مطابق في src/ |
| `_getAdaptiveConcurrency` | app.js | 2 | مفيش اسم ولا نص مطابق في src/ |
| `_injectPushAskCss` | app.js | 2 | مفيش اسم ولا نص مطابق في src/ |
| `_pushAskCanShow` | app.js | 2 | مفيش اسم ولا نص مطابق في src/ |
| `_showPushAskSheet` | app.js | 2 | مفيش اسم ولا نص مطابق في src/ |
| `adminBlockUserFromListing` | app.js | 3 | مفيش اسم ولا نص مطابق في src/ |
| `adminDeleteBroker` | app.js | 3 | مفيش اسم ولا نص مطابق في src/ |
| `adminVerifyBroker` | app.js | 2 | مفيش اسم ولا نص مطابق في src/ |
| `deleteAllStorageAssets` | app.js | 4 | مفيش اسم ولا نص مطابق في src/ |
| `showSmartToast` | app.js | 3 | مفيش اسم ولا نص مطابق في src/ |

## هاندلرات مضمّنة بدون مقابل

- `String`
- `adminDeleteBroker`
- `adminVerifyBroker`
- `click`
- `encodeURIComponent`
- `focus`
- `getElementById`
- `gradient`
- `if`
- `open`
- `querySelector`
- `reload`
- `replace`
- `rgba`
- `stopPropagation`
- `translateY`

## مستمعو أحداث بدون مقابل بالاسم

> React بيربط الأحداث بـ JSX (onClick/useEffect) مش بـ addEventListener، فالاسم ممكن يغيب والمستمع موجود. القائمة دي للمراجعة اليدوية.

- `click → (inline)` (app.js)
- `load → (inline)` (index.html)
- `popstate → (inline)` (app.js)
- `visibilitychange → (inline)` (app.js)
- `beforeinstallprompt → (inline)` (app.js)
- `appinstalled → (inline)` (app.js)
- `progress → (inline)` (app.js)
- `online → (inline)` (app.js)
- `offline → (inline)` (app.js)
- `scroll → (inline)` (app.js)
- `touchmove → (inline)` (app.js)
- `touchend → (inline)` (app.js)
- `touchstart → (inline)` (app.js)
- `DOMContentLoaded → (inline)` (app.js)
- `touchcancel → (inline)` (app.js)
- `mousedown → (inline)` (app.js)
- `mousemove → _docMouseMoveHandler` (app.js)
- `mouseup → _docMouseUpHandler` (app.js)
- `dragstart → (inline)` (app.js)
- `contextmenu → (inline)` (index.html)
- `copy → (inline)` (index.html)
- `cut → (inline)` (index.html)
- `keydown → (inline)` (ai-assistant.js)
- `input → (inline)` (ai-assistant.js)

## الدوال المنقولة (PORTED)

| الدالة | الدليل | الملف في النسخة الجديدة |
|---|---|---|
| `_adminAI_approveAd` | الاسم | src/lib/adminAI.ts |
| `_adminAI_blockUser` | الاسم | src/lib/adminAI.ts |
| `_adminAI_deleteAd` | الاسم | src/lib/adminAI.ts |
| `_adminAI_deleteUser` | الاسم | src/lib/adminAI.ts |
| `_adminAI_editAd` | الاسم | src/lib/adminAI.ts |
| `_adminAI_featureAd` | الاسم | src/lib/adminAI.ts |
| `_adminAI_rejectAd` | الاسم | src/lib/adminAI.ts |
| `_adminAI_verifyBroker` | الاسم | src/lib/adminAI.ts |
| `_adminAIAppend` | الاسم | src/lib/adminAI.ts |
| `_adminAIAppendExecuting` | الاسم | src/lib/adminAI.ts |
| `_adminAIExecuteActions` | الاسم | src/lib/adminAI.ts |
| `_adminAIGetContext` | الاسم | src/lib/adminAI.ts |
| `_adminAIHideTyping` | الاسم | src/lib/adminAI.ts |
| `_adminAIShowTyping` | الاسم | src/lib/adminAI.ts |
| `_adminAIWelcome` | الاسم | src/lib/adminAI.ts |
| `_adminTokenVerify` | الاسم | src/lib/storage.ts |
| `_aiAppendMessage` | الاسم | src/lib/assistant.ts |
| `_aiBuildMessages` | الاسم | src/lib/assistant.ts |
| `_aiClearHistoryForUser` | الاسم | src/lib/assistant.ts |
| `_aiEscapeHtml` | الاسم | src/lib/assistant.ts |
| `_aiEscHtmlPlain` | الاسم | src/lib/assistant.ts |
| `_aiFormatAds` | الاسم | src/lib/assistant.ts |
| `_aiFormatText` | الاسم | src/lib/assistant.ts |
| `_aiGetAds` | الاسم | src/lib/assistant.ts |
| `_aiHandleKey` | الاسم | src/lib/assistant.ts |
| `_aiHideFabForAdmin` | نص: ai-chat-panel | src/lib/admin.ts |
| `_aiHideTyping` | الاسم | src/lib/assistant.ts |
| `_aiHideWelcomeBubble` | الاسم | src/lib/assistant.ts |
| `_aiLoadHistory` | الاسم | src/lib/assistant.ts |
| `_aiLoadHistoryFromDB` | نص: users_data | src/lib/storage.ts |
| `_aiLoginGuard` | نص: ai-chat-panel | src/lib/admin.ts |
| `_aiOpenPropFromCard` | الاسم | src/lib/assistant.ts |
| `_aiPropertyCardHtml` | الاسم | src/lib/assistant.ts |
| `_aiRenderPropertyCards` | الاسم | src/lib/assistant.ts |
| `_aiResizeInput` | الاسم | src/lib/assistant.ts |
| `_aiSaveHistory` | الاسم | src/lib/assistant.ts |
| `_aiSetModelLabel` | الاسم | src/lib/assistant.ts |
| `_aiShowFab` | الاسم | src/lib/assistant.ts |
| `_aiShowFabForNonAdmin` | نص: ai-chat-panel | src/lib/admin.ts |
| `_aiShowModel` | الاسم | src/lib/assistant.ts |
| `_aiShowTyping` | الاسم | src/lib/assistant.ts |
| `_aiShowWelcome` | الاسم | src/lib/assistant.ts |
| `_aiShowWelcomeBubble` | الاسم | src/lib/assistant.ts |
| `_aiStorageKey` | الاسم | src/lib/assistant.ts |
| `_applySubAdminTabVisibility` | الاسم | src/lib/admin.ts |
| `_arDigits` | الاسم | src/lib/ads.ts |
| `_areAreasSimilar` | الاسم | src/lib/adminAI.ts |
| `_bucketByDay` | الاسم | src/lib/adminStats.ts |
| `_bucketByMonth` | الاسم | src/lib/adminStats.ts |
| `_buildCard` | نص: ج.م / أسبوع | src/lib/ads.ts |
| `_buildDummyAd` | الاسم | src/lib/adminDummy.ts |
| `_buildRatingSummaryHtml` | الاسم | src/lib/ratings.ts |
| `_buildReviewsListHtml` | الاسم | src/lib/ratings.ts |
| `_calcUploadTimeout` | الاسم | src/services/cloudinary.ts |
| `_canvasToBlob` | الاسم | src/lib/photos.ts |
| `_cleanupModalImgSwipe` | فحص يدوي | src/components/PropModal.tsx (حالة idx في React) |
| `_closeAllModals` | الاسم | src/lib/admin.ts |
| `_closeBrokerAdsAdmin` | الاسم | src/lib/adminUsers.ts |
| `_closeBrokerAdsAdminBtn` | الاسم | src/lib/adminUsers.ts |
| `_closeSheet` | نص: diyar-sheet-overlay | src/components/DiyarSheet.tsx |
| `_confirmOverlayClick` | نص: confirm-modal-overlay | src/components/ConfirmModal.tsx |
| `_confirmResolve` | نص: confirm-modal-overlay | src/components/ConfirmModal.tsx |
| `_confirmSubmitRating` | الاسم | src/lib/ratings.ts |
| `_cumulative` | الاسم | src/lib/adminStats.ts |
| `_deleteCollectionVerified` | فحص يدوي | src/lib/adminDummy.ts (تحقق بعد الحذف) |
| `_deleteDocsInBatches` | فحص يدوي | src/lib/adminDummy.ts (حذف بالدفعات) |
| `_diyarCanRedirect` | نص: diyar_offline_ts | src/lib/pwaBoot.ts |
| `_diyarGoOffline` | فحص يدوي | src/lib/pwaBoot.ts (goOffline) |
| `_diyarGoOnline` | فحص يدوي | src/lib/pwaBoot.ts (online listener) |
| `_diyarScheduleVerify` | فحص يدوي | src/lib/pwaBoot.ts (verifyOffline) |
| `_diyarVerifyOffline` | نص: /manifest.json | src/lib/pwaBoot.ts |
| `_doAdminEnter` | الاسم | src/lib/admin.ts |
| `_doInstall` | الاسم | src/lib/pwa.ts |
| `_doRenderMyAds` | نص: myads-search-input | src/screens/MyAdsScreen.tsx |
| `_doRenderSubAdmins` | نص: <div style="display:flex;gap:6px"> | src/lib/admin.ts |
| `_dummyPhotos` | الاسم | src/lib/adminDummy.ts |
| `_ensureNotifyTab` | الاسم | src/lib/adminNotify.ts |
| `_favsDocRef` | الاسم | src/lib/storage.ts |
| `_finishAdSubmissionInBackground` | نص: [submit-bg] فشل رفع الصور: | src/screens/useAddForm.ts |
| `_finishScreenSwitch` | نص: header-tap | src/components/Header.tsx |
| `_fmtJoinDate` | الاسم | src/lib/adminUsers.ts |
| `_forceUnlockScroll` | الاسم | src/lib/admin.ts |
| `_fuzzyMatchPropType` | فحص يدوي | src/lib/ads.ts (مطابقة نوع العقار) |
| `_getAdminToken` | الاسم | src/lib/storage.ts |
| `_getFirstAllowedTab` | نص: brokers_manage | src/lib/admin.ts |
| `_getPushSecret` | الاسم | src/services/onesignal.ts |
| `_go` | الاسم | src/context/AppContext.tsx |
| `_guestBrowseStart` | نص: visitor-choices | src/lib/admin.ts |
| `_injectSubAdminBackBtn` | نص: .admin-tab-content | src/lib/admin.ts |
| `_isImage` | فحص يدوي | src/lib/photos.ts (فحص نوع الصورة) |
| `_legacySha256Hex` | الاسم | src/utils/crypto.ts |
| `_levenshtein` | الاسم | src/utils/arabic.ts |
| `_levenshteinDistance` | الاسم | src/lib/adminAI.ts |
| `_loadImageEl` | الاسم | src/lib/photos.ts |
| `_loadRecentlyViewed` | الاسم | src/lib/storage.ts |
| `_lockScroll` | الاسم | src/lib/dom.ts |
| `_match` | فحص يدوي | src/lib/ads.ts (matchListingSearch) |
| `_matchListingSearch` | الاسم | src/lib/ads.ts |
| `_matchMyAdSearch` | فحص يدوي | src/screens/MyAdsScreen.tsx (فلترة إعلاناتي) |
| `_mintSubAdminToken` | الاسم | src/lib/admin.ts |
| `_modalGoTo` | نص: modal-slides-track | src/components/PropModal.tsx |
| `_modalKeyNavHandler` | نص: التالي | src/components/PropModal.tsx |
| `_myAdsRecentSearchesKey` | نص: diyar_myads_recent_searches_ | src/lib/myAdsSearches.ts |
| `_normalizeArabic` | فحص يدوي | src/utils/arabic.ts (normalizeAr) |
| `_normalizeAreaName` | الاسم | src/lib/adminAI.ts |
| `_normPhone` | الاسم | src/lib/storage.ts |
| `_notifyAdminNewAd` | الاسم | src/services/telegram.ts |
| `_ntShowResult` | الاسم | src/lib/adminNotify.ts |
| `_openSheet` | الاسم | src/components/DiyarSheet.tsx |
| `_parseAnyDate` | الاسم | src/lib/adminStats.ts |
| `_pbkdf2Hex` | الاسم | src/utils/crypto.ts |
| `_pickOption` | نص: diyar-select-chosen | src/components/DiyarSheet.tsx |
| `_pushMediaFile` | فحص يدوي | src/lib/photos.ts (compressImageFile) |
| `_pushPost` | الاسم | src/lib/adminNotify.ts |
| `_pwaClose` | الاسم | src/lib/pwa.ts |
| `_pwaShellOpen` | الاسم | src/lib/pwa.ts |
| `_pwaStepRow` | الاسم | src/lib/pwa.ts |
| `_pwB64` | فحص يدوي | src/utils/crypto.ts (btoa) |
| `_pwFromB64` | فحص يدوي | src/utils/crypto.ts (atob) |
| `_pwHex` | فحص يدوي | src/utils/crypto.ts (تحويل البايتات لست عشري) |
| `_pwSafeEqual` | فحص يدوي | src/utils/crypto.ts (verifyPasswordDetailed) |
| `_ratingStats` | الاسم | src/lib/ratings.ts |
| `_refreshCardRatingBadges` | نص: data-rating-phone | src/components/ListingCard.tsx |
| `_refreshListingsView` | فحص يدوي | src/screens/ListingsScreen.tsx (إعادة الرسم تلقائيًا مع state) |
| `_renderBrokerAdsAdminList` | الاسم | src/lib/adminUsers.ts |
| `_renderShopTypeChips` | نص: shop-type-chips | src/screens/ListingsScreen.tsx |
| `_renderTabContent` | الاسم | src/lib/admin.ts |
| `_report` | فحص يدوي | src/services/cloudinary.ts (onProgress في uploadAllPhotos) |
| `_resetListingsSearch` | نص: listings-search-input | src/screens/ListingsScreen.tsx |
| `_resetSubmitBtnUI` | فحص يدوي | src/screens/useAddForm.ts (setSubmitBtnBusy) |
| `_rvDocRef` | نص: users_data | src/lib/storage.ts |
| `_rvTimeLabel` | الاسم | src/lib/ads.ts |
| `_saOpenTab` | الاسم | src/lib/admin.ts |
| `_saToggleAll` | نص: sa-perm- | src/lib/admin.ts |
| `_saTogglePerm` | نص: sa-perm- | src/lib/admin.ts |
| `_saveBrokerProfileLocal` | الاسم | src/lib/storage.ts |
| `_saveRecentlyViewed` | فحص يدوي | src/lib/storage.ts (recentlyViewed) |
| `_saveSettingsCore` | الاسم | src/lib/adminSettings.ts |
| `_serverAdminCheck` | الاسم | src/lib/storage.ts |
| `_serverUsersList` | نص: /api/admin-users | src/lib/storage.ts |
| `_setActiveSvcChips` | نص: svc-chips-chalet | src/screens/generated/SAdd.tsx |
| `_setAdminToken` | الاسم | src/lib/storage.ts |
| `_setPushSecret` | الاسم | src/services/onesignal.ts |
| `_setRateStars` | الاسم | src/lib/ratings.ts |
| `_setSubmitBtnBusy` | الاسم | src/screens/useAddForm.ts |
| `_shopDealOf` | فحص يدوي | src/screens/generated/SAdd.tsx (shopDeal state) |
| `_showBrokerInstallRequired` | الاسم | src/lib/pwa.ts |
| `_toAr` | الاسم | src/lib/pure/price.ts |
| `_toEn` | الاسم | src/lib/pure/price.ts |
| `_trackRecentlyViewed` | فحص يدوي | src/lib/storage.ts (recentlyViewed) |
| `_unlockScroll` | الاسم | src/lib/dom.ts |
| `_updatePhotoCounterLabel` | نص: 📸 صور العقار — اختياري (حتى  | src/screens/generated/SAdd.tsx |
| `_updateSpeedEstimate` | الاسم | src/services/cloudinary.ts |
| `_updateThemeColorMeta` | نص: meta[name="theme-color"] | src/context/AppContext.tsx |
| `_uploadFileOnce` | الاسم | src/services/cloudinary.ts |
| `_upsertAdSB` | الاسم | src/lib/storage.ts |
| `_upsertUserCache` | الاسم | src/lib/storage.ts |
| `_userDocId` | الاسم | src/lib/storage.ts |
| `_verifySavedAdminSession` | نص: fares_current_user | src/constants.ts |
| `_waClean` | الاسم | src/utils/arabic.ts |
| `_withTimeout` | الاسم | src/lib/adcode.ts |
| `_worker` | فحص يدوي | src/services/cloudinary.ts (حلقة الرفع في uploadAllPhotos) |
| `abortActiveUploads` | الاسم | src/services/cloudinary.ts |
| `addDummyProperties` | الاسم | src/lib/adminDummy.ts |
| `adminAIClear` | الاسم | src/lib/adminAI.ts |
| `adminAISend` | الاسم | src/lib/adminAI.ts |
| `adminBaaDeleteAd` | الاسم | src/lib/adminUsers.ts |
| `adminBaaEditAd` | الاسم | src/lib/adminUsers.ts |
| `adminDeleteAdFromListing` | نص: listings-grid | src/screens/ListingsScreen.tsx |
| `adminDeleteAllBrokerAds` | الاسم | src/lib/adminUsers.ts |
| `adminGrantFullAdmin` | الاسم | src/lib/adminUsers.ts |
| `adminLogin` | الاسم | src/lib/admin.ts |
| `adminLogout` | الاسم | src/lib/admin.ts |
| `adminResetPass` | الاسم | src/lib/adminUsers.ts |
| `adminSearchAds` | الاسم | src/lib/admin.ts |
| `adminToggleFeaturedFromListing` | نص: ⭐ تم تمييز الإعلان | src/lib/admin.ts |
| `adminTogglePass` | الاسم | src/lib/adminUsers.ts |
| `adminViewBrokerAds` | الاسم | src/lib/adminUsers.ts |
| `adminViewUserAds` | الاسم | src/lib/adminUsers.ts |
| `aiClearChat` | الاسم | src/lib/assistant.ts |
| `aiGenerateDesc` | الاسم | src/screens/useAddForm.ts |
| `aiOnLogin` | الاسم | src/lib/assistant.ts |
| `aiOnLogout` | الاسم | src/lib/assistant.ts |
| `aiQuickAsk` | الاسم | src/lib/assistant.ts |
| `aiSendMessage` | الاسم | src/lib/assistant.ts |
| `applyMyAdsRecentSearch` | نص: myads-search-input | src/screens/MyAdsScreen.tsx |
| `applyPriceFilter` | نص: price-filter-clear | src/screens/ListingsScreen.tsx |
| `approveAd` | الاسم | src/lib/admin.ts |
| `attachModalImgSwipe` | نص: modal-slides-track | src/components/PropModal.tsx |
| `bacChangePassword` | الاسم | src/lib/profile.ts |
| `backToPhone` | نص: otp-password | src/context/AppContext.tsx |
| `bacSaveProfile` | الاسم | src/lib/profile.ts |
| `bacSelectType` | الاسم | src/lib/profile.ts |
| `buildAdCards` | نص: " style="width:100%;height:100%;object-fit:cover | src/lib/profile.ts |
| `buildAdMsg` | الاسم | src/lib/pure/adMsg.ts |
| `buildSkeletonCards` | أصناف/ids: shimmer-wrap, sk-card, sk-img | src/components/SkeletonCards.tsx |
| `cancelAdSubmit` | الاسم | src/screens/useAddForm.ts |
| `changeUserPassword` | الاسم | src/lib/profile.ts |
| `chartCard` | الاسم | src/lib/adminStats.ts |
| `checkRateLinkOnLoad` | الاسم | src/lib/ratings.ts |
| `checkSubAdminLogin` | فحص يدوي | src/lib/admin.ts (دخول السب-أدمن) |
| `clearAllData` | نص: diyar_recently_viewed | src/constants.ts |
| `clearDummyProperties` | الاسم | src/lib/adminDummy.ts |
| `clearListingsSearch` | نص: listings-search-input | src/screens/ListingsScreen.tsx |
| `clearMyAdsRecentSearches` | الاسم | src/lib/myAdsSearches.ts |
| `clearPriceFilter` | نص: price-filter-clear | src/screens/ListingsScreen.tsx |
| `clearRecentlyViewed` | نص: أحدث الإعلانات | src/screens/generated/SHome.tsx |
| `clearUploadedMedia` | فحص يدوي | src/screens/useAddForm.ts (setPhotos([])) |
| `closeAdmin` | الاسم | src/lib/admin.ts |
| `closeAIChat` | الاسم | src/lib/assistant.ts |
| `closeBrokerAds` | الاسم | src/lib/ratings.ts |
| `closeBrokerAdsBtn` | الاسم | src/lib/ratings.ts |
| `closeEditModal` | الاسم | src/lib/editAd.ts |
| `closePayOverlay` | الاسم | src/lib/editAd.ts |
| `closePreview` | الاسم | src/screens/useAddForm.ts |
| `closePropModal` | الاسم | src/context/AppContext.tsx |
| `closePropModalBtn` | نص: prop-modal-open | src/components/PropModal.tsx |
| `closeRateBrokerModal` | الاسم | src/lib/ratings.ts |
| `closeRateBrokerModalBtn` | الاسم | src/lib/ratings.ts |
| `closeVerifyCard` | الاسم | src/lib/profile.ts |
| `compressImageFile` | الاسم | src/lib/photos.ts |
| `confirmSend` | نص: preview-overlay | src/screens/generated/legacy-blocks.ts |
| `contactOwner` | الاسم | src/lib/ads.ts |
| `contactOwnerModal` | نص: مرحبا 👋\nشفت إعلانك على موقع *ديار* 🏠\n | src/lib/ads.ts |
| `copyPhone` | الاسم | src/lib/admin.ts |
| `copyVerifyNum` | الاسم | src/lib/profile.ts |
| `copyWalletNum` | الاسم | src/lib/editAd.ts |
| `createSubAdmin` | نص: ⚠️ كلمة المرور يجب أن تكون 4 أحرف على الأقل | src/lib/adminUsers.ts |
| `deleteAd` | الاسم | src/lib/admin.ts |
| `deleteAdFromSB` | الاسم | src/lib/storage.ts |
| `deleteMyAccount` | الاسم | src/lib/profile.ts |
| `deleteMyAd` | فحص يدوي | src/screens/MyAdsScreen.tsx (remove) |
| `deleteMyAdFromHome` | فحص يدوي | src/screens/MyAdsScreen.tsx (remove) |
| `deletePendingFromSuccess` | الاسم | src/lib/success.ts |
| `deleteSubAdmin` | فحص يدوي | src/lib/admin.ts (إدارة السب-أدمن) |
| `dragEnd` | فحص يدوي | src/components/PropModal.tsx (onTouchEnd) |
| `dragMove` | فحص يدوي | src/components/PropModal.tsx (onTouchEnd) |
| `dragStart` | فحص يدوي | src/components/PropModal.tsx (onTouchStart) |
| `editSubAdminPerms` | فحص يدوي | src/lib/admin.ts (صلاحيات السب-أدمن) |
| `escapeHTML` | الاسم | src/utils/arabic.ts |
| `fbCol` | الاسم | src/services/firebase.ts |
| `fbDelete` | الاسم | src/services/firebase.ts |
| `fbGetAll` | الاسم | src/services/firebase.ts |
| `fbGetBrokerRatings` | الاسم | src/lib/ratings.ts |
| `fbGetDoc` | الاسم | src/services/firebase.ts |
| `fbSet` | الاسم | src/services/firebase.ts |
| `fetchSeaCondition` | نص: ⚠️ البحر متلاطم — يُنصح بالابتعاد | src/components/Header.tsx |
| `fetchUserByPhone` | الاسم | src/lib/storage.ts |
| `fillAddFormFromProfile` | الاسم | src/lib/profile.ts |
| `financeCard` | الاسم | src/lib/adminStats.ts |
| `fmt` | الاسم | src/lib/assistant.ts |
| `forgotPasswordWhatsApp` | نص: مرحباً، نسيت كلمة المرور الخاصة بحسابي على منصة  | src/context/AppContext.tsx |
| `formatAdNumber` | الاسم | src/lib/adcode.ts |
| `formatPriceInput` | الاسم | src/screens/generated/SAdd.tsx |
| `getCatLabel` | الاسم | src/lib/ads.ts |
| `getMyAds` | الاسم | src/lib/ads.ts |
| `getMyAdsRecentSearches` | الاسم | src/lib/myAdsSearches.ts |
| `getMyPhone` | فحص يدوي | src/context/AppContext.tsx (user.phone) |
| `getNextAdCode` | الاسم | src/lib/adcode.ts |
| `getSavedPhones` | الاسم | src/lib/storage.ts |
| `getTrack` | نص: modal-slides-track | src/components/PropModal.tsx |
| `getViews` | الاسم | src/lib/storage.ts |
| `go` | الاسم | src/context/AppContext.tsx |
| `groupSimilarAreaNames` | الاسم | src/lib/adminAI.ts |
| `handleBacPhoto` | الاسم | src/lib/profile.ts |
| `handleRegPhoto` | الاسم | src/lib/profile.ts |
| `hashPassword` | الاسم | src/utils/crypto.ts |
| `hasMultiplePhotos` | فحص يدوي | src/components/PropModal.tsx (photos.length > 1) |
| `hide` | الاسم | src/lib/admin.ts |
| `hideOffline` | فحص يدوي | src/lib/pwaBoot.ts (الرجوع من /offline.html) |
| `hideSendAdProgress` | فحص يدوي | src/screens/useAddForm.ts (busy state) |
| `hideUploadProgress` | فحص يدوي | src/screens/useAddForm.ts (pct state) |
| `incrementViews` | الاسم | src/lib/storage.ts |
| `initAdminAI` | الاسم | src/lib/adminAI.ts |
| `installPWAFromOverlay` | الاسم | src/lib/pwa.ts |
| `isFav` | فحص يدوي | src/components/ListingCard.tsx + FavsScreen.tsx (مقارنة favs) |
| `isPbkdf2Hash` | الاسم | src/utils/crypto.ts |
| `loadAccountScreen` | الاسم | src/lib/profile.ts |
| `loadBrokerAccountScreen` | الاسم | src/lib/profile.ts |
| `loadBrokerProfile` | الاسم | src/lib/storage.ts |
| `loadDB` | الاسم | src/lib/storage.ts |
| `loadDBAsync` | الاسم | src/lib/storage.ts |
| `loadFavs` | الاسم | src/lib/storage.ts |
| `loadFavsFromDB` | الاسم | src/lib/storage.ts |
| `loadRecentlyViewedFromDB` | الاسم | src/lib/storage.ts |
| `loadRegisterForm` | الاسم | src/lib/profile.ts |
| `loadSavedPhones` | نص: saved-phones-wrap | src/screens/generated/OtpOverlay.tsx |
| `loadSettings` | الاسم | src/lib/storage.ts |
| `loadSettingsAsync` | الاسم | src/lib/storage.ts |
| `loadSubAdmins` | الاسم | src/lib/storage.ts |
| `loadSubAdminsAsync` | الاسم | src/lib/storage.ts |
| `loadUsers` | الاسم | src/lib/storage.ts |
| `loadUsersAsync` | الاسم | src/lib/storage.ts |
| `loadViews` | الاسم | src/lib/storage.ts |
| `loginWithPhone` | نص: ⚠️ رقم غير صحيح: لازم يبدأ بـ 010 أو 011 أو 012  | src/context/AppContext.tsx |
| `logoutBroker` | نص: 👋 تم تسجيل الخروج بأمان | src/context/AppContext.tsx |
| `maybeAskPushPermission` | فحص يدوي | src/context/AppContext.tsx (Notification.requestPermission) |
| `modalImgGo` | فحص يدوي | src/components/PropModal.tsx (setIdx) |
| `modalImgNav` | فحص يدوي | src/components/PropModal.tsx (أسهم التنقل) |
| `navTabTap` | نص: admin-panel | src/components/BottomNav.tsx |
| `notifyUserAdApproved` | الاسم | src/lib/admin.ts |
| `onListingsSearch` | نص: listings-search-clear | src/screens/ListingsScreen.tsx |
| `onRegionChange` | الاسم | src/screens/generated/SAdd.tsx |
| `onRentTypeChange` | الاسم | src/screens/generated/SAdd.tsx |
| `openAdmin` | الاسم | src/lib/admin.ts |
| `openBrokerAds` | الاسم | src/lib/ratings.ts |
| `openBrowseHome` | نص: home-pending-preview | src/lib/profile.ts |
| `openEditModal` | الاسم | src/lib/editAd.ts |
| `openPreview` | الاسم | src/screens/useAddForm.ts |
| `openPropModal` | الاسم | src/context/AppContext.tsx |
| `openRateBrokerPage` | الاسم | src/lib/ratings.ts |
| `osIdentifyUser` | الاسم | src/services/onesignal.ts |
| `osLogoutUser` | الاسم | src/services/onesignal.ts |
| `osMarkAdminDevice` | الاسم | src/services/onesignal.ts |
| `pushAskAccept` | فحص يدوي | src/context/AppContext.tsx (طلب الإذن مباشرة) |
| `pushAskLater` | فحص يدوي | src/context/AppContext.tsx (طلب الإذن مباشرة) |
| `recordView` | نص:  مشاهدة | src/components/ListingCard.tsx |
| `refreshBrokerRatingSummary` | الاسم | src/lib/ratings.ts |
| `rejectAd` | الاسم | src/lib/admin.ts |
| `removePhoto` | الاسم | src/screens/useAddForm.ts |
| `renderAdminPanel` | الاسم | src/lib/admin.ts |
| `renderBrokersPanel` | نص: " style="width:100%;height:100%;object-fit:cover | src/lib/profile.ts |
| `renderCards` | نص: لا توجد إعلانات في هذه الفئة حالياً | src/screens/ListingsScreen.tsx |
| `renderFeaturedAds` | نص: linear-gradient(135deg,#e8f4fd,#c8e8ff) | src/lib/ads.ts |
| `renderFeaturedTab` | الاسم | src/lib/admin.ts |
| `renderHomePendingPreview` | نص: home-pending-preview | src/lib/profile.ts |
| `renderLineChart` | الاسم | src/lib/adminStats.ts |
| `renderMyAdsRecentSearches` | نص: <div style="text-align:center;font-size:11px;let | src/lib/pwa.ts |
| `renderNotifyPanel` | الاسم | src/lib/adminNotify.ts |
| `renderPhotos` | نص: photo-placeholder | src/screens/generated/SAdd.tsx |
| `renderSettingsPanel` | الاسم | src/lib/adminSettings.ts |
| `renderStatsPanel` | الاسم | src/lib/adminStats.ts |
| `renderSubAdminHome` | الاسم | src/lib/admin.ts |
| `renderSubAdminsPanel` | نص: subadmins-content | src/lib/admin.ts |
| `renderSubregionFilters` | نص: listings-subregion-filters | src/screens/ListingsScreen.tsx |
| `renderSuccessAdPreview` | الاسم | src/lib/success.ts |
| `renderUsersPanel` | الاسم | src/lib/adminUsers.ts |
| `renderVirtualBatch` | نص: listings-grid | src/screens/ListingsScreen.tsx |
| `reportProblem` | الاسم | src/lib/profile.ts |
| `requestFeaturedFromMyAds` | الاسم | src/lib/editAd.ts |
| `requireAdminAuth` | الاسم | src/lib/admin.ts |
| `resetForm` | نص: .chip,.sea-btn,.finish-btn | src/screens/generated/SAdd.tsx |
| `restoreUserProfile` | نص: 👋 مرحباً  | src/context/AppContext.tsx |
| `restoreUserSession` | نص: s-myads | src/screens/MyAdsScreen.tsx |
| `retryFailedAd` | نص: s-myads | src/screens/MyAdsScreen.tsx |
| `saveAdToSB` | الاسم | src/lib/storage.ts |
| `saveBrokerProfile` | الاسم | src/context/AppContext.tsx |
| `saveDB` | الاسم | src/lib/storage.ts |
| `saveEditAd` | الاسم | src/lib/editAd.ts |
| `saveFavs` | الاسم | src/lib/storage.ts |
| `saveMyAdsRecentSearch` | الاسم | src/lib/myAdsSearches.ts |
| `savePhone` | الاسم | src/lib/storage.ts |
| `saveProfile` | الاسم | src/lib/profile.ts |
| `saveSettings` | الاسم | src/lib/adminSettings.ts |
| `saveSettings_direct` | الاسم | src/lib/adminAI.ts |
| `saveSettingsToSB` | فحص يدوي | src/lib/adminSettings.ts (saveSettings) |
| `saveSubAdmins` | الاسم | src/lib/storage.ts |
| `saveUserProfileToSB` | الاسم | src/lib/profile.ts |
| `saveUsers` | الاسم | src/lib/storage.ts |
| `saveUserToSB` | الاسم | src/lib/storage.ts |
| `saveViews` | نص: fares_views | src/constants.ts |
| `searchMyAds` | نص: myads-search-input | src/screens/MyAdsScreen.tsx |
| `selectAccountType` | الاسم | src/lib/profile.ts |
| `selectAptPayment` | نص: btn-apt-install | src/screens/generated/SAdd.tsx |
| `selectChaletPool` | نص: btn-pool-yes | src/screens/generated/SAdd.tsx |
| `selectDeal` | الاسم | src/screens/generated/SAdd.tsx |
| `selectFinish` | نص: finish-summary | src/screens/generated/SAdd.tsx |
| `selectFurnish` | نص: btn-furn-yes | src/screens/generated/SAdd.tsx |
| `selectProp` | الاسم | src/screens/generated/SAdd.tsx |
| `selectSavedPhone` | الاسم | src/screens/generated/OtpOverlay.tsx |
| `selectSea` | فحص يدوي | src/screens/generated/SAdd.tsx (أزرار قرب البحر) |
| `selectShopDeal` | الاسم | src/screens/generated/SAdd.tsx |
| `selectShopPayment` | نص: btn-pay-install | src/screens/generated/SAdd.tsx |
| `send` | الاسم | src/lib/adminNotify.ts |
| `sendAdminNotification` | الاسم | src/lib/adminNotify.ts |
| `sendFeaturedFromPopup` | الاسم | src/lib/editAd.ts |
| `sendFeaturedRequest` | الاسم | src/lib/editAd.ts |
| `sendPushToSegmentTag` | الاسم | src/services/onesignal.ts |
| `sendPushToUser` | الاسم | src/services/onesignal.ts |
| `sendVerificationWA` | الاسم | src/lib/profile.ts |
| `setPushSecretPrompt` | الاسم | src/lib/adminNotify.ts |
| `setSort` | فحص يدوي | src/screens/ListingsScreen.tsx (state الترتيب) |
| `setStatsChartMode` | الاسم | src/lib/adminStats.ts |
| `setup` | فحص يدوي | src/components/Assistant.tsx (ربط ai-input) |
| `shareAd` | الاسم | src/lib/ads.ts |
| `shareMyProfile` | الاسم | src/lib/profile.ts |
| `shareRatingLink` | الاسم | src/lib/ratings.ts |
| `show` | الاسم | src/lib/admin.ts |
| `showConfirmModal` | نص: 0 4px 18px rgba(220,38,38,.35) | src/components/ConfirmModal.tsx |
| `showInstallSuccessScreen` | الاسم | src/lib/pwa.ts |
| `showIOSInstructions` | الاسم | src/lib/pwa.ts |
| `showListings` | الاسم | src/context/AppContext.tsx |
| `showLoginAfterPWA` | الاسم | src/lib/pwa.ts |
| `showOffline` | فحص يدوي | src/lib/pwaBoot.ts (goOffline → /offline.html) |
| `showRest` | نص: sea-options-normal | src/screens/generated/SAdd.tsx |
| `showSendAdProgress` | نص: محاولة  | src/lib/admin.ts |
| `showUploadProgress` | نص: cancelAdSubmit() | src/screens/generated/SAdd.tsx |
| `showUserMenu` | نص: هل تريد الخروج من حسابك الحالي؟ | src/context/AppContext.tsx |
| `showVerifyCard` | الاسم | src/lib/profile.ts |
| `sliderApply` | فحص يدوي | src/screens/ListingsScreen.tsx (appliedPrice) |
| `startRealtimeSync` | نص: fares_users_cache | src/context/AppContext.tsx |
| `statCard` | الاسم | src/lib/adminStats.ts |
| `submitAdDirect` | نص: ✅ تم إرسال إعلانك بنجاح! | src/screens/useAddForm.ts |
| `submitBrokerRating` | الاسم | src/lib/ratings.ts |
| `switchAdminTab` | الاسم | src/lib/admin.ts |
| `syncActive` | نص: admin-overlay | src/lib/admin.ts |
| `testDBConnection` | الاسم | src/lib/adminSettings.ts |
| `toast` | الاسم | src/components/Toast.tsx |
| `toggleAIChat` | الاسم | src/lib/assistant.ts |
| `toggleBlockUser` | الاسم | src/lib/adminUsers.ts |
| `toggleChip` | الاسم | src/screens/generated/SAdd.tsx |
| `toggleFav` | الاسم | src/context/AppContext.tsx |
| `toggleFeaturedAd` | الاسم | src/lib/admin.ts |
| `toggleFeaturedOption` | نص: featured-payment-box | src/screens/generated/SAdd.tsx |
| `togglePasswordVisible` | نص: otp-password | src/context/AppContext.tsx |
| `togglePriceFilterBar` | نص: price-filter-toggle | src/screens/ListingsScreen.tsx |
| `toggleShopTypeBar` | نص: shop-type-toggle | src/screens/ListingsScreen.tsx |
| `totalSlides` | فحص يدوي | src/components/PropModal.tsx (photos.length) |
| `typeBar` | الاسم | src/lib/adminStats.ts |
| `updateAdminStats` | الاسم | src/lib/admin.ts |
| `updateBrokerHomeCard` | الاسم | src/lib/profile.ts |
| `updateFavsCard` | نص: favs-card-sub | src/screens/generated/SHome.tsx |
| `updateFormFeaturedPrices` | نص: form-feat-price-hint | src/screens/generated/SAdd.tsx |
| `updateMyAdsCard` | نص: home-pending-preview | src/lib/profile.ts |
| `updateNotifDot` | الاسم | src/lib/admin.ts |
| `updatePriceHint` | الاسم | src/screens/generated/SAdd.tsx |
| `updateStepNumbers` | نص:  الخدمات والمرافق المتاحة | src/screens/generated/SAdd.tsx |
| `uploadAllPhotosToStorage` | نص: ⚠️ تعذّر رفع  | src/lib/profile.ts |
| `uploadFile` | الاسم | src/services/cloudinary.ts |
| `validateForm` | نص: ❌ اختر المنطقة من القائمة | src/lib/editAd.ts |
| `valueBar` | الاسم | src/lib/adminStats.ts |
| `verifyPassword` | الاسم | src/utils/crypto.ts |
| `verifyPasswordDetailed` | الاسم | src/utils/crypto.ts |

## بدائل React (REPLACED)

| دالة الأصل | البديل |
|---|---|
| `handlePhotos` | src/screens/useAddForm.ts |
| `installPWA` | src/lib/pwa.ts |
| `renderBottomNav` | src/components/BottomNav.tsx (مكوّن React) |
| `renderFavs` | src/screens/FavsScreen.tsx |
| `renderListings` | src/screens/ListingsScreen.tsx |
| `renderMyAds` | src/screens/MyAdsScreen.tsx |
| `renderPropModal` | src/components/PropModal.tsx |
| `showSuccessScreen` | src/screens/generated/SSuccess.tsx + AppContext.go |
| `submitForm` | src/screens/useAddForm.ts |
| `updateUserBadge` | src/components/Header.tsx + AppContext |

## غير مستخدمة في الأصل (DEAD)

`adminHasPerm` · `callOwner` · `digitBack` · `digitInput` · `hardLogout` · `retryConnection` · `sbFetch` · `sendOTP` · `showNextFakeToast` · `skipLogin` · `sliderGo` · `sliderMove` · `verifyOTP`
