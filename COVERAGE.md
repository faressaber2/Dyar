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
| PORTED | 445 |
| REPLACED | 10 |
| DEAD | 13 |
| **NOT PORTED** | **0** |

الهاندلرات المضمّنة: 156 — ناقص 14.

مستمعو الأحداث: 33 — ناقص 24.

## فجوات حقيقية (NOT PORTED)

لا يوجد.

## هاندلرات مضمّنة بدون مقابل

- `String`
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
| `_closePushAskSheet` | الاسم | src/lib/pushAsk.ts |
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
| `_dummyRand` | الاسم | src/lib/adminDummy.ts |
| `_dummyRandInt` | الاسم | src/lib/adminDummy.ts |
| `_ensureNotifyTab` | الاسم | src/lib/adminNotify.ts |
| `_favsDocRef` | الاسم | src/lib/storage.ts |
| `_finishAdSubmissionInBackground` | نص: [submit-bg] فشل رفع الصور: | src/screens/useAddForm.ts |
| `_finishScreenSwitch` | نص: header-tap | src/components/Header.tsx |
| `_fmtJoinDate` | الاسم | src/lib/adminUsers.ts |
| `_forceUnlockScroll` | الاسم | src/lib/admin.ts |
| `_fuzzyMatchPropType` | الاسم | src/lib/ads.ts |
| `_getAdaptiveConcurrency` | الاسم | src/services/cloudinary.ts |
| `_getAdminToken` | الاسم | src/lib/storage.ts |
| `_getFirstAllowedTab` | نص: brokers_manage | src/lib/admin.ts |
| `_getPushSecret` | الاسم | src/services/onesignal.ts |
| `_go` | الاسم | src/context/AppContext.tsx |
| `_guestBrowseStart` | نص: visitor-choices | src/lib/admin.ts |
| `_injectPushAskCss` | الاسم | src/lib/pushAsk.ts |
| `_injectSubAdminBackBtn` | نص: .admin-tab-content | src/lib/admin.ts |
| `_isImage` | الاسم | src/screens/useAddForm.ts |
| `_legacySha256Hex` | الاسم | src/utils/crypto.ts |
| `_levenshtein` | الاسم | src/utils/arabic.ts |
| `_levenshteinDistance` | الاسم | src/lib/adminAI.ts |
| `_loadImageEl` | الاسم | src/lib/photos.ts |
| `_loadRecentlyViewed` | الاسم | src/lib/storage.ts |
| `_lockScroll` | الاسم | src/lib/dom.ts |
| `_match` | فحص يدوي | src/lib/ads.ts (matchListingSearch) |
| `_matchListingSearch` | الاسم | src/lib/ads.ts |
| `_matchMyAdSearch` | الاسم | src/lib/ads.ts |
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
| `_pushAskCanShow` | الاسم | src/lib/pushAsk.ts |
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
| `_report` | الاسم | src/services/cloudinary.ts |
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
| `_showPushAskSheet` | الاسم | src/lib/pushAsk.ts |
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
| `_worker` | الاسم | src/services/cloudinary.ts |
| `abortActiveUploads` | الاسم | src/services/cloudinary.ts |
| `addDummyProperties` | الاسم | src/lib/adminDummy.ts |
| `adminAIClear` | الاسم | src/lib/adminAI.ts |
| `adminAISend` | الاسم | src/lib/adminAI.ts |
| `adminBaaDeleteAd` | الاسم | src/lib/adminUsers.ts |
| `adminBaaEditAd` | الاسم | src/lib/adminUsers.ts |
| `adminBlockUserFromListing` | الاسم | src/lib/adminUsers.ts |
| `adminDeleteAdFromListing` | نص: listings-grid | src/screens/ListingsScreen.tsx |
| `adminDeleteAllBrokerAds` | الاسم | src/lib/adminUsers.ts |
| `adminDeleteBroker` | الاسم | src/lib/adminUsers.ts |
| `adminGrantFullAdmin` | الاسم | src/lib/adminUsers.ts |
| `adminLogin` | الاسم | src/lib/admin.ts |
| `adminLogout` | الاسم | src/lib/admin.ts |
| `adminResetPass` | الاسم | src/lib/adminUsers.ts |
| `adminSearchAds` | الاسم | src/lib/admin.ts |
| `adminToggleFeaturedFromListing` | نص: ⭐ تم تمييز الإعلان | src/lib/admin.ts |
| `adminTogglePass` | الاسم | src/lib/adminUsers.ts |
| `adminVerifyBroker` | الاسم | src/lib/adminUsers.ts |
| `adminViewBrokerAds` | الاسم | src/lib/adminUsers.ts |
| `adminViewUserAds` | الاسم | src/lib/adminUsers.ts |
| `aiClearChat` | الاسم | src/lib/assistant.ts |
| `aiGenerateDesc` | الاسم | src/screens/useAddForm.ts |
| `aiOnLogin` | الاسم | src/lib/assistant.ts |
| `aiOnLogout` | الاسم | src/lib/assistant.ts |
| `aiQuickAsk` | الاسم | src/lib/assistant.ts |
| `aiSendMessage` | الاسم | src/lib/assistant.ts |
| `applyMyAdsRecentSearch` | نص: myads-search-input | src/screens/MyAdsScreen.tsx |
| `applyPriceFilter` | نص: ⚠️ السعر الأدنى أكبر من الأقصى | src/screens/ListingsScreen.tsx |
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
| `confirmSend` | نص: ✅ تم إرسال إعلانك للمراجعة! | src/screens/useAddForm.ts |
| `contactOwner` | الاسم | src/lib/ads.ts |
| `contactOwnerModal` | نص: مرحبا 👋\nشفت إعلانك على موقع *ديار* 🏠\n | src/lib/ads.ts |
| `copyPhone` | الاسم | src/lib/admin.ts |
| `copyVerifyNum` | الاسم | src/lib/profile.ts |
| `copyWalletNum` | الاسم | src/lib/editAd.ts |
| `createSubAdmin` | نص: ⚠️ كلمة المرور يجب أن تكون 4 أحرف على الأقل | src/lib/adminUsers.ts |
| `deleteAd` | الاسم | src/lib/admin.ts |
| `deleteAdFromSB` | الاسم | src/lib/storage.ts |
| `deleteAllStorageAssets` | الاسم | src/lib/adminDummy.ts |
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
| `maybeAskPushPermission` | الاسم | src/lib/pushAsk.ts |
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
| `pushAskAccept` | الاسم | src/lib/pushAsk.ts |
| `pushAskLater` | الاسم | src/lib/pushAsk.ts |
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
| `retryFailedAd` | نص: 🔄 جاري إعادة إرسال الإعلان... | src/screens/MyAdsScreen.tsx |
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
| `showSmartToast` | الاسم | src/lib/smartToast.ts |
| `showUploadProgress` | نص: cancelAdSubmit() | src/screens/generated/SAdd.tsx |
| `showUserMenu` | نص: هل تريد الخروج من حسابك الحالي؟ | src/context/AppContext.tsx |
| `showVerifyCard` | الاسم | src/lib/profile.ts |
| `sliderApply` | فحص يدوي | src/screens/ListingsScreen.tsx (appliedPrice) |
| `startRealtimeSync` | نص: fares_users_cache | src/context/AppContext.tsx |
| `statCard` | الاسم | src/lib/adminStats.ts |
| `submitAdDirect` | نص: s-myads | src/screens/MyAdsScreen.tsx |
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
| `uploadAllPhotosToStorage` | نص: [upload] فشل الملف  | src/services/cloudinary.ts |
| `uploadFile` | الاسم | src/services/cloudinary.ts |
| `validateForm` | نص: ❌ اختر نوع العقار أولاً (شقة / بيت / شاليه / أرض | src/screens/useAddForm.ts |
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


# تدقيق الأصول

> كل الأرقام دي مولّدة من الملفات بـ `npm run coverage`. مفيش رقم مكتوب بإيد.

| الفئة | الإجمالي | ناقص |
|---|---|---|
| نصوص عربية | 1316 | 186 |
| أصناف CSS | 615 | 23 (+ 148 يتيمة، 1 مُختلقة) |
| معرّفات DOM | 392 | 31 |
| مفاتيح التخزين | 22 | 5 |
| مجموعات Firestore | 7 | 0 |
| مسارات api/ | 6 | 1 مختلف عن main |
| هاندلرات | 156 | 14 |
| مستمعو الأحداث | 33 | 24 |
| Service Worker | 5 | 0 |

## 1) النصوص العربية في الواجهة

الإجمالي: **1316** — موجود في النسخة الجديدة: 1130 — ناقص: **186** (نص واجهة: **102** · قطعة HTML: 73 · استدعاء كود: 0 · سطر تشخيص: 11)

> قطعة HTML معناها إن النص جزء من markup مبني في الأصل، ومقارنته بتتم بالـ classes والـ ids (بند 2 و3). سطر التشخيص رسالة console مش نص للمستخدم.

### نصوص واجهة ناقصة

| النص | مصدره في الأصل |
|---|---|
| ديار مرحبتين في دارك | app.js |
| فلاش | app.js |
| 🕐 شاهدتها مؤخراً | app.js |
| ⭐ إعلانات مميزة وأحدث العروض | app.js |
| انتهت مهلة الاتصال بالسيرفر | app.js |
| تعذّر إرسال الإعلان، تحقق من اتصال الإنترنت وحاول مجدداً | app.js |
| الـعوام | app.js |
| انجراف | app.js |
| ⚠️ يجب تسجيل الدخول أولاً | app.js |
| الكل ( | app.js |
| تمليك ( | app.js |
| العوامم | app.js |
| /* اتفحص قبل كده ومفيش تقييمات — ما نعرضش حاجة */ : | app.js |
| مرحبا 👋 شفت إعلانك على موقع *ديار* 🏠 | app.js |
| سعر التمليك (ج.م) | app.js |
| الإيجار السنوي (ج.م) | app.js |
| ❌ تعذّرت قراءة الملف: | app.js |
| ❌ حدث خطأ أثناء التحقق من البيانات | app.js |
| مُرسل | app.js |
| ✅ تم إرسال إعلانك بنجاح! | app.js |
| حدث خطأ غير معروف | app.js |
| تحقق من اتصال الإنترنت | app.js |
| كود رسمي | app.js |
| انتهت مهلة رفع الصور | app.js |
| بيتولّد... | app.js |
| ⚠️ تم حفظ الإعلان لكن فشل رفع الصور — راجع "إعلاناتي" لإعادة المحاولة | app.js |
| ⚠️ تعذّر إرسال إعلانك ( | app.js |
| 🔢 كود: \# | app.js |
| جاري الرفع... | app.js |
| يرجى الانتظار | app.js |
| — الاتصال ضعيف، جاري إعادة المحاولة | app.js |
| ← رجوع للوحتي | app.js |
| دلاء | app.js |
| إجمالي المستخدمين على مر الوقت | app.js |
| ⏳ جاري مسح البيانات... | app.js |
| ads: تعذّر حذف | app.js |
| إعلان بعد 3 محاولات | app.js |
| users: تعذّر حذف | app.js |
| مستخدم بعد 3 محاولات | app.js |
| settings: تعذّر حذف | app.js |
| مستند بعد 3 محاولات | app.js |
| ⚠️ تم المسح جزئياً — أخطاء: | app.js |
| ✅ تم مسح كل البيانات وتصفير عداد الإعلانات (سيبدأ التالي من 1) | app.js |
| 🎉  تم قبول ونشر إعلانك على موقع *ديار* 🏠  إعلانك متاح الآن للجميع على الموقع. شكراً لثقتك بنا! 🌊 | app.js |
| للأسف لم يتم قبول إعلانك على موقع *ديار* حالياً.  يمكنك التواصل معنا لمعرفة السبب أو إعادة المحاولة بعد التعديل. | app.js |
| إعلان قيد المراجعة | app.js |
| أرض في كذا | app.js |
| ج.م فودافون كاش* رجاء تمييز الإعلان بالإطار الذهبي ⭐🙏 | app.js |
| 🎉 مرحباً بعودتك! | app.js |
| ❌ كلمتا المرور غير متطابقتان | app.js |
| لازم تثبّت التطبيق الأول | app.js |
| إنشاء حساب سمسار/مالك | app.js |
| افتح الموقع من المتصفح عشان تحمل التطبيق | app.js |
| 🎉 جاري تحميل التطبيق! | app.js |
| فشلت، إعادة بعد | app.js |
| 🔄 إعادة رفع... (محاولة | app.js |
| خطأ غير معروف | app.js |
| فشل نهائياً: | app.js |
| فشل رفع جميع الملفات — | app.js |
| ملف (تم رفع | app.js |
| بنجاح) | app.js |
| ⏳ جاري التحقق... | app.js |
| ✅ عاد الاتصال بالإنترنت! | app.js |
| ⚠️ لا يزال لا يوجد اتصال | app.js |
| 12 شخص شافوا إعلانك | app.js |
| إيجار يومي جديد في مطروح | app.js |
| هل تريد الخروج من حساب المكتب؟ | app.js |
| ❌ حدث خطأ أثناء الحذف | app.js |
| ☆ تم إلغاء التمييز | app.js |
| الرعشة | app.js |
| 🔖 كود: # | app.js |
| هل تريد إضافة 100 عقار وهمي بصور شقق حقيقية؟  سيتم إضافتهم كإعلانات منشورة (approved) بصور من مكتبة Unsplash الحقيقية. | app.js |
| هل تريد مسح الإعلانات الوهمية فقط؟  سيتم البحث عن جميع الإعلانات التي تحمل علامة "_isDummy" وحذفها. | app.js |
| نهائياً.  هذا الإجراء لا يمكن التراجع عنه! | app.js |
| جميع صلاحيات لوحة التحكم بما فيها: • إدارة الإعلانات (قبول/رفض/حذف) • إدارة المستخدمين والسماسرة • الإعدادات والإحصائيات  سيدخل للوحة التحكم بنفس رقمه وكلمة مروره الحالية.  هل أنت متأكد؟ | app.js |
| 🗑️ حذف الإعلانات | app.js |
| ⭐ تمييز الإعلانات | app.js |
| 🏢 إدارة السماسرة | app.js |
| 📊 عرض الإحصائيات | app.js |
| ⚙️ تعديل الإعدادات | app.js |
| ⚠️ أدخل رقم هاتف صحيح (01xxxxxxxxx) | app.js |
| ⚠️ اختر صلاحية واحدة على الأقل أو اختر "جميع الصلاحيات" | app.js |
| ⚠️ هذا الرقم لديه حساب فرعي بالفعل | app.js |
| ✅ تم إنشاء الحساب الفرعي بنجاح | app.js |
| حذف الحساب الفرعي | app.js |
| هل تريد حذف الحساب الفرعي: | app.js |
| 🗑️ تم حذف الحساب الفرعي | app.js |
| ✏️ عدّل الصلاحيات ثم اضغط "إنشاء الحساب الفرعي" | app.js |
| ⚠️ خدمة الذكاء الاصطناعي غير متاحة حالياً | app.js |
| الفلاش | index.html |
| منصة ديار العقارية | index.html |
| بطاقة صعود | index.html |
| 🏡 كام دور البيت | index.html |
| أهلاً! أنا مساعد ديار الذكي 🏠  أستطيع مساعدتك في: • البحث عن إعلانات عقارية في مطروح والساحل • مقارنة الأسعار والمناطق • الإجابة عن أي سؤال يخص العقارات  اسألني عن أي شيء! | ai-assistant.js |
| #كود | ai-assistant.js |
| والقافل | ai-assistant.js |
| أنت خبير تسويق عقاري في مطروح والساحل الشمالي بمصر. مهمتك كتابة وصف إعلاني جذاب ومقنع لعقار بناءً على مواصفاته.  شروط الوصف: - اكتب بالعربية الفصحى البسيطة المفهومة - الوصف بين 3 و5 جمل فقط (لا تطول) - ركّز على أبرز مميزات العقار - استخدم كلمات تسويقية جاذبة - لا تذكر السعر في الوصف - لا تستخدم رموز خاصة أو نقاط قائمة - اكتب الوصف فقط بدون مقدمة أو خاتمة | ai-assistant.js |
| 👋 أهلاً فارس!  أنا مساعدك الذكي — ولديّ صلاحيات كاملة على التطبيق. | ai-assistant.js |
| 📊 أو اسألني عن أي بيانات أو إحصائيات.  مرحباً بأوامرك! 🚀 | ai-assistant.js |
| 0 مرة | index.html |
| 📸 صور العقار — اختياري (حتى 5 صور) · 0/5 صور | index.html |
| العقارات التي حفظتها | index.html |

### قطع HTML ناقصة (بتتغطى في بند 2/3)

`<button class="hf-btn">تفاصيل</button>…` · `<div style="text-align:center;padding:40px 20px;color:#8a9ab…` · `<div class="favs-empty"><div class="eico">🤍</div><div style…` · `</span><span style="color:#8a95a8;font-size:11px">اختر</span…` · `<div style="font-weight:700;font-size:16px;color:#1a2744;mar…` · `<div style="font-size:13px;color:#3d4a5c;margin-bottom:16px"…` · `')" style="background:#1a2f5e;color:#fff;border:none;padding…` · `</div><div style="font-size:13px;color:#3d4a5c">كن أول من يض…` · `<span class="nc-badge nc-sale">تمليك</span>…` · `<span class="nc-badge nc-feat">⭐ مميز</span>…` · `" alt="صورة" style="width:100%;height:100%;object-fit:cover"…` · `<span class="verified-badge-card">✓ موثق</span>…` · `<div style="font-size:10px;color:#8a9ab8;font-weight:700;mar…` · `+<span style="font-size:10px;font-weight:700">إضافة</span>…` · `<button onclick="renderVirtualBatch()" style="background:lin…` · `إعلان آخر ↓</button>…` · `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" …` · `<button onclick="cancelAdSubmit()" title="إلغاء الإرسال" sty…` · `<div style="font-size:16px;font-weight:800;color:#0a1628;mar…` · `<div style="font-size:13px;color:#3d4a5c;margin-bottom:16px"…` · `<div style="font-size:16px;font-weight:800;color:#0a1628;mar…` · `<div style="font-size:13px;color:#3d4a5c;margin-bottom:16px"…` · `<div><div class="sa-ai-title">مساعد ديار الذكي</div>…` · `<div class="sa-ai-sub">اسأل عن الإعلانات، الإحصائيات والمستخ…` · `<div style="display:inline-flex;align-items:center;gap:5px;b…` · `')" style="background:#fee2e2;color:#dc2626;border:2px solid…` · `<span style="font-size:11px;color:#8a9ab8;font-weight:700">�…` · `<span onclick="clearMyAdsRecentSearches()" style="font-size:…` · `<div style="font-weight:700;font-size:16px;color:#1a2744;mar…` · `<div style="font-size:13px">جرّب رقم الإعلان أو اسمه بشكل مخ…` · `<div style="font-weight:700;font-size:16px;color:#1a2744;mar…` · `<div style="font-size:13px;margin-bottom:16px">ابدأ بإضافة أ…` · `<button onclick="go('add')" style="background:linear-gradien…` · `<span class="my-ad-status" style="background:#fee2e2;color:#…` · `<span class="my-ad-status" style="background:#e0f0ff;color:#…` · `<span class="my-ad-status status-pending">⏳ قيد المراجعة</sp…` · `<span class="my-ad-status status-featured">⭐ مميز ومنشور</sp…` · `<span class="my-ad-status status-approved">✅ منشور</span>…` · `')"><span class="mico">🔄</span>إعادة الإرسال</button>…` · `','pending')"><span class="mico">🗑️</span>حذف</button>…` · `','pending')"><span class="mico">🗑️</span>حذف الإعلان</butt…` · `','approved')"><span class="mico">✏️</span>تعديل</button>…` · `','approved')"><span class="mico">🗑️</span>حذف</button>…` · `<div class="no-listings"><div class="nl-ico">🔍</div><div st…` · `<div style="text-align:center;padding:40px;color:#8a9ab8"><d…` · `<div class="empty-admin">🏢 لا يوجد سماسرة أو ملاك مسجلون بع…` · `<div class="sec-header"><div class="sec-header-title">🏢 الس…` · `<span class="verified-badge" style="margin-right:4px">موثق</…` · `<span style="font-size:10px;color:#dc2626;margin-right:6px">…` · `')" style="background:linear-gradient(135deg,#023e8a,#0077b6…` · `<button class="modal-nav-arrow modal-nav-prev" onclick="moda…` · `<button class="modal-nav-arrow modal-nav-next" onclick="moda…` · `<span class="prop-modal-badge pmb-sale">🔑 تمليك</span>…` · `<span class="prop-modal-badge pmb-feat">⭐ مميز</span>…` · `<span class="prop-modal-badge pmb-new">✨ جديد</span>…` · `<div class="prop-modal-section-title">المرافق والخدمات</div>…` · `<span class="prop-broker-verified">✓ موثق</span>…` · `<div class="prop-modal-section-title">المعلن</div>…` · `<div style="font-size:10px;color:#92400e;font-weight:700">ال…` · `<div class="prop-modal-section-title">تفاصيل العقار</div>…` · `<div class="prop-modal-section"><div class="prop-modal-secti…` · `<div style="font-size:14px;font-weight:900;color:#e8d08a;mar…` · `<div style="font-size:11px;font-weight:700;color:rgba(255,25…` · `<div style="font-size:11px;font-weight:700;color:rgba(255,25…` · `<div style="font-size:11px;font-weight:700;color:rgba(255,25…` · `<span style="font-size:12px;font-weight:800;color:#e8d08a">�…` · `<button onclick="createSubAdmin()" style="background:linear-…` · `<div class="sec-header"><div class="sec-header-title">🔑 الح…` · `<span style="background:rgba(201,168,76,.2);color:#e8d08a;pa…` · `)" style="background:rgba(2,62,138,.6);color:white;border:no…` · `<div style="font-size:10px;color:rgba(255,255,255,.4);margin…` · `<span style="background:rgba(201,168,76,.15);color:#e8d08a;b…` · `<div style="text-align:center;padding:30px 20px;color:rgba(2…`

## 2) أصناف CSS

أصناف في `style.css`: **615** — مستخدمة في النسخة الجديدة: 444 — ناقصة (مستخدمة في الأصل ومش في النسخة الجديدة): **23** — يتيمة (مش مستخدمة في الأصل ولا في النسخة الجديدة): 148

أصناف في النسخة الجديدة مش موجودة في `style.css` الأصلي (أنماط مُختلقة): **1**

### أصناف ناقصة

`info-box` · `rent-box` · `svc-box` · `finish-box` · `photo-thumb-wrap` · `photo-del` · `admin-fab` · `broker-row` · `broker-avatar` · `broker-info` · `broker-name` · `broker-phone` · `broker-type` · `broker-actions` · `bk-btn` · `bk-verify` · `bk-block` · `bk-del` · `prop-broker-verified` · `sa-ai-card` · `sa-ai-ico` · `sa-ai-title` · `sa-ai-sub`

### أصناف مُختلقة (في النسخة الجديدة بس)

`photo-preview`

## 3) معرّفات DOM

الإجمالي: **392** — موجود في النسخة الجديدة: 361 — ناقص: **31**

> المعرّفات المبنية ديناميكيًا (زي `card-` + id) بتتحسب ناقصة لو النص الحرفي مش ظاهر — راجعها يدويًا لو ظهرت.

`native-splash` (app.js) · `native-splash-2` (app.js) · `otp-step2` (app.js) · `otp-step1` (app.js) · `slider-inner-` (app.js) · `slider-ctr-` (app.js) · `slider-` (app.js) · `vs-load-more` (app.js) · `upload-progress-overlay` (app.js) · `upload-progress-bar` (app.js) · `upload-progress-pct` (app.js) · `upload-progress-sub` (app.js) · `upload-progress-speed` (app.js) · `send-ad-progress-overlay` (app.js) · `_send-ad-progress-style` (app.js) · `send-ad-progress-sub` (app.js) · `send-ad-progress-note` (app.js) · `sa-back-btn` (app.js) · `pwa-stars-bg` (app.js) · `pwa-bubble-kf` (app.js) · `pwa-install-wrap` (app.js) · `offline-overlay` (app.js) · `offline-stars` (app.js) · `sa-all-check` (app.js) · `sa-phone` (app.js) · `sa-pass` (app.js) · `upload-progress-title` (app.js) · `send-ad-progress-icon` (app.js) · `send-ad-progress-title` (app.js) · `send-ad-progress-bar` (app.js) · `sa-perms-list` (app.js)

## 4) مفاتيح التخزين المحلي

الإجمالي: **22** — موجود: 17 — ناقص: **5**

`fares_prev_user` (app.js) · `fares_favs_` (app.js) · `fares_recently_viewed_` (app.js) · `_diyar_listings_cat` (app.js) · `_diyar_listings_source` (app.js)

## 5) مجموعات Firestore

الإجمالي: **7** — مستخدمة في النسخة الجديدة: 7 — ناقصة: **0**

✅ `settings` · ✅ `ad_counter` · ✅ `ad_views` · ✅ `users_data` · ✅ `ads` · ✅ `users` · ✅ `broker_ratings`

## 6) مسارات api/

عدد الملفات: **6** — مختلفة عن `main`: **1**

✅ `api/admin-pass.js` · ✅ `api/admin-users.js` · ✅ `api/admin-verify.js` · ✅ `api/chat.js` · ✅ `api/push.js` · ✅ `api/telegram.js`

> ملفات `api/` مشتركة بين النسختين (السيرفر مش بيتحول لـ React)، فالتطابق معناه إن الملف نفسه متغيّرش عن `main`.

## 7) الهاندلرات والمستمعون

الهاندلرات المضمّنة: **156** — بدون مقابل: **14**

مستمعو الأحداث: **33** — بدون مقابل بالاسم: **24**

> React بيربط الأحداث بـ JSX، فغياب الاسم مش دليل على غياب المستمع.

## 8) الـ Service Worker

مسارات مذكورة في `sw.js`: **5** — موجودة كملفات: 5 — مفقودة: **0**

النسخة الجديدة بتسجّل `/sw.js`: **نعم**
## تدقيق سلوكي: الأصل مقابل المنقول

> كل رقم هنا من تشغيل فعلي: دالة الأصل بتتنفّذ من `app.js` في VM، ونظيرها في `src/` بيتنفّذ على نفس المدخلات المولّدة، والمقارنة على الناتج (أو على الخطأ نفسه).

| التصنيف | العدد |
|---|---|
| إجمالي الدوال في الأصل | 403 |
| **مُثبَتة سلوكيًا (TESTED-MATCHING)** | **14** |
| مختلفة (TESTED-DIFFERENT) | 9 |
| مش قابلة للعزل (UNTESTED) | 380 |

### دوال مختلفة

| الدالة | أول مدخل فاشل | الأصل | المنقول |
|---|---|---|---|
| `_areAreasSimilar` | [0,5] | false | true |
| `_isImage` | [""] | THROW:Cannot read properties of undefined (reading 'startsWith') | false |
| `_levenshtein` | [0,5] | undefined | 1 |
| `_rvTimeLabel` | [""] | "منذ 20805 يوم" | "" |
| `_shopDealOf` | [null] | "rent" | THROW:Cannot read properties of null (reading 'dealType') |
| `_toAr` | [null] | "null" | "" |
| `_toEn` | [null] | "null" | "" |
| `buildAdMsg` | [""] | THROW:Cannot read properties of undefined (reading 'replace') | "🔔 *إعلان جديد ينتظر مراجعتك*\n━━━━━━━━━━━━━━━━━\n👤 *المعلن:* undefined\n📌 *ا |
| `getMyAds` | [] | {"pending":[],"approved":[]} | THROW:Cannot read properties of undefined (reading 'approved') |

### أسباب عدم القدرة على العزل

- DOM/شبكة/مؤقتات: **306**
- مالهاش نظير مُصدَّر بنفس الاسم: **65**
- وسائط أكتر من 3: **9**

### دوال نقية مالهاش نظير مُصدَّر (مرشحة للاستخراج)

`_buildCard` · `_buildDummyAd` · `_buildRatingSummaryHtml` · `_buildReviewsListHtml` · `_calcUploadTimeout` · `_dummyPhotos` · `_dummyRand` · `_dummyRandInt` · `_favsDocRef` · `_getAdaptiveConcurrency` · `_getFirstAllowedTab` · `_levenshteinDistance` · `_match` · `_normalizeArabic` · `_normalizeAreaName` · `_pwB64` · `_pwFromB64` · `_pwHex` · `_pwSafeEqual` · `_pwaStepRow` · `_ratingStats` · `_refreshListingsView` · `_renderTabContent` · `_report` · `_resetSubmitBtnUI` · `_rvDocRef` · `_trackRecentlyViewed` · `_updateSpeedEstimate` · `_upsertUserCache` · `_userDocId` · `abortActiveUploads` · `adminHasPerm` · `adminViewUserAds` · `buildSkeletonCards` · `clearRecentlyViewed` · `clearUploadedMedia` · `deleteAllStorageAssets` · `digitBack` · `digitInput` · `dragMove` · `dragStart` · `fbCol` · `formatAdNumber` · `formatPriceInput` · `getMyPhone` · `getViews` · `groupSimilarAreaNames` · `hasMultiplePhotos` · `isFav` · `modalImgGo` · `modalImgNav` · `removePhoto` · `renderLineChart` · `sbFetch` · `sendOTP` · `setStatsChartMode` · `showIOSInstructions` · `showInstallSuccessScreen` · `showLoginAfterPWA` · `showNextFakeToast` · `showSuccessScreen` · `submitForm` · `totalSlides` · `updateUserBadge` · `verifyOTP`

### الدوال المُثبَتة

`_arDigits` · `_bucketByDay` · `_bucketByMonth` · `_cumulative` · `_fmtJoinDate` · `_fuzzyMatchPropType` · `_matchListingSearch` · `_matchMyAdSearch` · `_myAdsRecentSearchesKey` · `_normPhone` · `_parseAnyDate` · `_waClean` · `getCatLabel` · `isPbkdf2Hash`
## مقارنة DOM: النسخة الجديدة مقابل الأصل الحقيقي

> كل شاشة بتتفتح في نفس المتصفح ونفس المقاس (420×900) على الأصل `https://dyarapp.vercel.app/` وعلى النسخة الجديدة، بنفس المستخدم الوهمي (قراءة فقط)، والـ DOM بيتطبّع (خصائص مرتبة، بدون style/src، نص مضغوط) وبعدين بيتقارن سطر بسطر.

**0 من 5** شاشة متطابقة.

| الشاشة | الحالة | سطور الأصل | سطور النسخة | أول الفروق |
|---|---|---|---|---|
| home | DIFFERENT | 264 | 456 | 6 |
| listings | DIFFERENT | 264 | 65 | 6 |
| add | DIFFERENT | 264 | 473 | 6 |
| myads | DIFFERENT | 264 | 1381 | 6 |
| account | DIFFERENT | 264 | 85 | 6 |

### home

```
الأصل : 2 <div class=choice-card onclick=go('tourist')>
الجديد: 2 <div class=choice-card>

الأصل : 2 <div class=choice-card onclick=go('resident')>
الجديد: 2 <div class=choice-card>

الأصل : 3 <div class=add-card choice-card onclick=go('register')>
الجديد: 3 <div class=add-card choice-card>

الأصل : 3 <button onclick=go('register')>
الجديد: 3 <button>

الأصل : 7 "40"
الجديد: 7 "٤٠"

الأصل : 7 "2"
الجديد: 7 "٢"

```

### listings

```
الأصل : 0 <div class=active screen id=s-home>
الجديد: 0 <div class=active screen id=s-listings>

الأصل : 1 <div id=home-pending-preview>
الجديد: 1 <button class=back-btn>

الأصل : 1 <div id=visitor-choices>
الجديد: 2 "←"

الأصل : 2 <p class=home-label>
الجديد: 2 "الرئيسية 🏠"

الأصل : 3 "ماذا تريد اليوم؟"
الجديد: 1 <div class=sec-title id=listings-title>

الأصل : 2 <div class=choice-card onclick=go('tourist')>
الجديد: 2 "جميع الإعلانات 🏘️"

```

### add

```
الأصل : 0 <div class=active screen id=s-home>
الجديد: 0 <div class=active screen id=s-add>

الأصل : 1 <div id=home-pending-preview>
الجديد: 1 <button class=back-btn>

الأصل : 1 <div id=visitor-choices>
الجديد: 2 "← رجوع"

الأصل : 2 <p class=home-label>
الجديد: 1 <div class=form-card>

الأصل : 3 "ماذا تريد اليوم؟"
الجديد: 2 <div class=form-title>

الأصل : 2 <div class=choice-card onclick=go('tourist')>
الجديد: 3 "📝 أضف إعلانك مجاناً"

```

### myads

```
الأصل : 0 <div class=active screen id=s-home>
الجديد: 0 <div class=active screen id=s-myads>

الأصل : 1 <div id=home-pending-preview>
الجديد: 1 <button class=back-btn>

الأصل : 1 <div id=visitor-choices>
الجديد: 2 "← رجوع"

الأصل : 2 <p class=home-label>
الجديد: 1 <div class=sec-title>

الأصل : 3 "ماذا تريد اليوم؟"
الجديد: 2 "📋 إعلاناتي"

الأصل : 2 <div class=choice-card onclick=go('tourist')>
الجديد: 1 <div class=sec-sub id=myads-sub>

```

### account

```
الأصل : 0 <div class=active screen id=s-home>
الجديد: 0 <div class=active screen id=s-broker-account>

الأصل : 1 <div id=home-pending-preview>
الجديد: 1 <button class=back-btn>

الأصل : 1 <div id=visitor-choices>
الجديد: 2 "← رجوع"

الأصل : 2 <p class=home-label>
الجديد: 1 <div class=profile-header id=bac-header>

الأصل : 3 "ماذا تريد اليوم؟"
الجديد: 2 <div class=profile-header-glow2>

الأصل : 2 <div class=choice-card onclick=go('tourist')>
الجديد: 2 <div>

```
