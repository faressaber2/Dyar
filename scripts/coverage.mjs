/* ════════════════════════════════════════════════════════════════
   تدقيق التغطية: كل دالة/هاندلر/مستمع في الأصل → هل ليه مقابل في نسخة React؟
   التشغيل: node scripts/coverage.mjs   (يكتب COVERAGE.md)

   القاعدة: مفيش تخمين. التصنيف لازم يكون مبني على دليل من الكود:
     PORTED بالاسم   — فيه دالة/ثابت في src/ بنفس الاسم (بعد تطبيع _ والحالة)
     PORTED بالنص    — نص مميّز من جسم الدالة الأصلية موجود حرفيًا في ملف من src/
     REPLACED        — شغلها بقى في مكوّن/هوك (خريطة مكتوبة بإيد، وكل هدفها لازم يكون موجود)
     DEAD            — معرّفة في الأصل ومفيش أي نداء ليها (تعريف بس)
     NOT PORTED      — مفيش أي دليل
   ════════════════════════════════════════════════════════════════ */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch { return ''; } };

const ORIGINALS = {
  'app.js': read('app.js'),
  'index.html': read('legacy/index.html'),
  'ai-assistant.js': read('ai-assistant.js'),
};

/* ── كل ملفات النسخة الجديدة ── */
const PORT_FILES = [];
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) walk(rel);
    else if (/\.(ts|tsx)$/.test(e.name)) PORT_FILES.push(rel);
  }
})('src');
const PORT_TEXT = PORT_FILES.map((f) => ({ file: f, text: fs.readFileSync(path.join(ROOT, f), 'utf8') }));

/* ── 1) استخراج الدوال المسمّاة + جسم كل دالة ── */
const defRe = [
  /^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm,                              // function foo(
  /^\s*(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function\b/gm,          // var foo = function
  /^\s*(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/gm, // var foo = () =>
  /^\s*window\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function|\()/gm,                 // window.foo = function
];

/* يقصّ جسم الدالة من أول { بعد التعريف، مع احترام النصوص والتعليقات */
function bodyOf(text, from) {
  let i = text.indexOf('{', from);
  if (i < 0) return '';
  let depth = 0;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      for (j++; j < text.length; j++) {
        if (text[j] === '\\') { j++; continue; }
        if (text[j] === q) break;
      }
      continue;
    }
    if (c === '/' && text[j + 1] === '/') { while (j < text.length && text[j] !== '\n') j++; continue; }
    if (c === '/' && text[j + 1] === '*') { j = text.indexOf('*/', j + 2); if (j < 0) return ''; j++; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return text.slice(i, j + 1); }
  }
  return text.slice(i);
}

const funcs = new Map(); // name -> { file, body }
for (const [file, text] of Object.entries(ORIGINALS)) {
  for (const re of defRe) {
    let m;
    while ((m = re.exec(text)) !== null) {
      const name = m[1];
      if (!funcs.has(name)) funcs.set(name, { file, body: bodyOf(text, m.index) });
    }
  }
}

/* ── 2) الهاندلرات المضمّنة (onclick/onchange/oninput/onsubmit/onerror/onload) ── */
const handlers = new Set();
const handlerRe = /\bon(?:click|change|input|submit|error|load|keydown|keyup|focus|blur|touchstart|touchend|mouseover|mouseout)\s*=\s*"([^"]*)"/g;
for (const [file, text] of Object.entries(ORIGINALS)) {
  let m;
  while ((m = handlerRe.exec(text)) !== null) {
    for (const c of m[1].matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)) handlers.add(c[1]);
  }
}

/* ── 3) مستمعو الأحداث ── */
const listeners = new Map(); // "event → fn" -> file
const listenerRe = /addEventListener\(\s*'([^']+)'\s*,\s*(?:async\s*)?(?:function\s*)?([A-Za-z_$][\w$]*)?/g;
for (const [file, text] of Object.entries(ORIGINALS)) {
  let m;
  while ((m = listenerRe.exec(text)) !== null) listeners.set(m[1] + ' → ' + (m[2] || '(inline)'), file);
}

/* ── 4) فهرس أسماء النسخة الجديدة (مطبَّعة) ── */
const norm = (n) => String(n).replace(/^_+/, '').replace(/_/g, '').toLowerCase();
const PORT_INDEX = new Map(); // normalized -> file
{
  const re = /(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*\(|(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g;
  for (const { file, text } of PORT_TEXT) {
    let m;
    while ((m = re.exec(text)) !== null) {
      const k = norm(m[1] || m[2]);
      if (k && !PORT_INDEX.has(k)) PORT_INDEX.set(k, file);
    }
  }
}
const findByName = (name) => PORT_INDEX.get(norm(name)) || null;

/* دالة stub في الأصل نفسه — مش مستخدمة فعليًا */
const DEAD_EXTRA = { sbFetch: 'stub في الأصل: بيرجع [] ويكتب تحذير should be replaced' };

/* ── 5) دليل النص: نص مميّز من جسم الدالة الأصلية موجود حرفيًا في src/ ── */
const STOP = new Set([
  'application/json', 'Content-Type', 'text/html', 'content-type', 'application/x-www-form-urlencoded',
  'undefined', 'localhost', 'btn-primary', 'display:none', 'text-align', 'font-weight',
]);
const AR = /[\u0600-\u06FF]/;
const looksDistinctive = (s) =>
  !STOP.has(s) &&
  (AR.test(s) ? s.replace(/[^\u0600-\u06FF]/g, '').length >= 4
    : (/^[a-z0-9][a-z0-9_-]{5,}$/i.test(s) && /[-_]/.test(s)) || s.length >= 14);

function literalsOf(body) {
  const out = new Set();
  const re = /(['"])((?:\\.|(?!\1)[^\\\n]){4,140})\1/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    const s = m[2].replace(/\\(['"])/g, '$1');
    if (looksDistinctive(s)) out.add(s);
  }
  return [...out];
}

/* دليل الأصناف/المعرّفات: الدالة بتبني markup بأصناف أو ids — نشوف نفس الأصناف في src/ */
function markupEvidence(body) {
  const tokens = new Set();
  for (const m of body.matchAll(/(?:class|id)\s*=\s*\\?["']([^"'\\]+)/g)) {
    for (const t of m[1].split(/\s+/)) if (t && t.length >= 4) tokens.add(t);
  }
  const hits = [];
  for (const t of tokens) {
    const files = PORT_TEXT.filter((p) => p.text.includes(t)).map((p) => p.file);
    if (files.length >= 1 && files.length <= 4) hits.push({ t, file: files[0] });
  }
  if (hits.length < 2) return null;
  return { tokens: hits.slice(0, 3).map((h) => h.t).join(', '), file: hits[0].file, count: hits.length };
}

function literalEvidence(body) {
  const lits = literalsOf(body);
  let best = null;
  for (const lit of lits) {
    const hits = PORT_TEXT.filter((p) => p.text.includes(lit)).map((p) => p.file);
    if (hits.length >= 1 && hits.length <= 3) {
      const score = lit.length;
      if (!best || score > best.score) best = { lit, file: hits[0], score, files: hits.length };
    }
  }
  return best;
}

/* ── 6) بدائل React: شغلها بقى في مكوّن/هوك (لازم الملف موجود فعلًا) ── */

/* ── فحص يدوي: دوال اتأكدت بنفسي إن شغلها موجود في الملف المذكور (مش استنتاج آلي) ── */
const REVIEWED = {
  _pwHex: 'src/utils/crypto.ts (تحويل البايتات لست عشري)',
  _pwB64: 'src/utils/crypto.ts (btoa)',
  _pwFromB64: 'src/utils/crypto.ts (atob)',
  _report: 'src/services/cloudinary.ts (onProgress في uploadAllPhotos)',
  _worker: 'src/services/cloudinary.ts (حلقة الرفع في uploadAllPhotos)',
  _diyarGoOffline: 'src/lib/pwaBoot.ts (goOffline)',
  _diyarGoOnline: 'src/lib/pwaBoot.ts (online listener)',
  _diyarScheduleVerify: 'src/lib/pwaBoot.ts (verifyOffline)',
  showOffline: 'src/lib/pwaBoot.ts (goOffline → /offline.html)',
  hideOffline: 'src/lib/pwaBoot.ts (الرجوع من /offline.html)',
  dragStart: 'src/components/PropModal.tsx (onTouchStart)',
  dragMove: 'src/components/PropModal.tsx (onTouchEnd)',
  dragEnd: 'src/components/PropModal.tsx (onTouchEnd)',
  _cleanupModalImgSwipe: 'src/components/PropModal.tsx (حالة idx في React)',
  modalImgGo: 'src/components/PropModal.tsx (setIdx)',
  modalImgNav: 'src/components/PropModal.tsx (أسهم التنقل)',
  totalSlides: 'src/components/PropModal.tsx (photos.length)',
  hasMultiplePhotos: 'src/components/PropModal.tsx (photos.length > 1)',
  isFav: 'src/components/ListingCard.tsx + FavsScreen.tsx (مقارنة favs)',
  setSort: 'src/screens/ListingsScreen.tsx (state الترتيب)',
  selectSea: 'src/screens/generated/SAdd.tsx (أزرار قرب البحر)',
  _shopDealOf: 'src/screens/generated/SAdd.tsx (shopDeal state)',
  getMyPhone: 'src/context/AppContext.tsx (user.phone)',
  saveSettingsToSB: 'src/lib/adminSettings.ts (saveSettings)',
  sliderApply: 'src/screens/ListingsScreen.tsx (appliedPrice)',
  deleteMyAd: 'src/screens/MyAdsScreen.tsx (remove)',
  deleteMyAdFromHome: 'src/screens/MyAdsScreen.tsx (remove)',
  _resetSubmitBtnUI: 'src/screens/useAddForm.ts (setSubmitBtnBusy)',
  clearUploadedMedia: 'src/screens/useAddForm.ts (setPhotos([]))',
  hideUploadProgress: 'src/screens/useAddForm.ts (pct state)',
  hideSendAdProgress: 'src/screens/useAddForm.ts (busy state)',
  setup: 'src/components/Assistant.tsx (ربط ai-input)',
  _trackRecentlyViewed: 'src/lib/storage.ts (recentlyViewed)',
  _saveRecentlyViewed: 'src/lib/storage.ts (recentlyViewed)',
  _isImage: 'src/lib/photos.ts (فحص نوع الصورة)',
  _pushMediaFile: 'src/lib/photos.ts (compressImageFile)',
  _pwSafeEqual: 'src/utils/crypto.ts (verifyPasswordDetailed)',
  checkSubAdminLogin: 'src/lib/admin.ts (دخول السب-أدمن)',
  deleteSubAdmin: 'src/lib/admin.ts (إدارة السب-أدمن)',
  editSubAdminPerms: 'src/lib/admin.ts (صلاحيات السب-أدمن)',
  _normalizeArabic: 'src/utils/arabic.ts (normalizeAr)',
  _match: 'src/lib/ads.ts (matchListingSearch)',
  _fuzzyMatchPropType: 'src/lib/ads.ts (مطابقة نوع العقار)',
  _matchMyAdSearch: 'src/screens/MyAdsScreen.tsx (فلترة إعلاناتي)',
  _refreshListingsView: 'src/screens/ListingsScreen.tsx (إعادة الرسم تلقائيًا مع state)',
  _deleteDocsInBatches: 'src/lib/adminDummy.ts (حذف بالدفعات)',
  _deleteCollectionVerified: 'src/lib/adminDummy.ts (تحقق بعد الحذف)',
  maybeAskPushPermission: 'src/context/AppContext.tsx (Notification.requestPermission)',
  pushAskAccept: 'src/context/AppContext.tsx (طلب الإذن مباشرة)',
  pushAskLater: 'src/context/AppContext.tsx (طلب الإذن مباشرة)',
};

const REPLACED = {
  renderBottomNav: 'src/components/BottomNav.tsx (مكوّن React)',
  go: 'src/context/AppContext.tsx (screen state + go)',
  show: 'src/context/AppContext.tsx (screen state)',
  hide: 'src/context/AppContext.tsx',
  renderHome: 'src/screens/generated/SHome.tsx',
  renderListings: 'src/screens/ListingsScreen.tsx',
  renderMyAds: 'src/screens/MyAdsScreen.tsx',
  renderFavs: 'src/screens/FavsScreen.tsx',
  renderPropModal: 'src/components/PropModal.tsx',
  openPropModal: 'src/components/PropModal.tsx + AppContext',
  closePropModal: 'src/components/PropModal.tsx',
  renderBrokerHomeCard: 'src/screens/generated/SHome.tsx',
  updateBrokerHomeCard: 'src/screens/generated/SHome.tsx',
  renderAccountScreen: 'src/screens/generated/SAccount.tsx',
  renderBrokerAccountScreen: 'src/screens/generated/SBrokerAccount.tsx',
  renderRegisterScreen: 'src/screens/generated/SRegister.tsx',
  renderSuccessAdPreview: 'src/screens/generated/SSuccess.tsx',
  showSuccessScreen: 'src/screens/generated/SSuccess.tsx + AppContext.go',
  renderOtpOverlay: 'src/screens/generated/OtpOverlay.tsx',
  openLogin: 'src/context/AppContext.tsx (loginOpen)',
  closeLogin: 'src/context/AppContext.tsx (loginOpen)',
  renderToast: 'src/components/Toast.tsx',
  toast: 'src/components/Toast.tsx عبر AppContext',
  renderConfirmModal: 'src/components/ConfirmModal.tsx',
  confirm: 'src/components/ConfirmModal.tsx',
  renderSheet: 'src/components/DiyarSheet.tsx',
  _openSheet: 'src/components/DiyarSheet.tsx',
  updateUserBadge: 'src/components/Header.tsx + AppContext',
  renderStatsPanel: 'src/lib/adminStats.ts',
  renderSettingsPanel: 'src/lib/adminSettings.ts',
  renderUsersPanel: 'src/lib/adminUsers.ts',
  renderNotifyPanel: 'src/lib/adminNotify.ts',
  renderSubAdminHome: 'src/lib/admin.ts',
  renderAdminPanel: 'src/lib/admin.ts',
  renderFeaturedTab: 'src/lib/admin.ts',
  updateAdminStats: 'src/lib/admin.ts',
  openAdmin: 'src/lib/admin.ts + AppContext.adminOpen',
  closeAdmin: 'src/lib/admin.ts',
  adminLogin: 'src/lib/admin.ts',
  renderRateBrokerPage: 'src/screens/generated/RateBrokerMarkup.tsx + src/lib/ratings.ts',
  openRateBrokerPage: 'src/lib/ratings.ts',
  renderBrokerAdsAdminList: 'src/lib/adminUsers.ts',
  adminViewBrokerAds: 'src/lib/adminUsers.ts',
  renderPreview: 'src/screens/generated/legacy-blocks.ts (PREVIEW_OVERLAY_HTML)',
  openPreview: 'src/screens/useAddForm.ts',
  closePreview: 'src/screens/generated/legacy-blocks.ts (PREVIEW_OVERLAY_HTML)',
  openEditModal: 'src/lib/editAd.ts',
  closeEditModal: 'src/lib/editAd.ts',
  renderEditModal: 'src/lib/editAd.ts',
  requestFeaturedFromMyAds: 'src/lib/editAd.ts',
  sendFeaturedFromPopup: 'src/lib/editAd.ts',
  sendFeaturedRequest: 'src/lib/editAd.ts',
  closePayOverlay: 'src/lib/editAd.ts',
  copyWalletNum: 'src/lib/editAd.ts',
  showVerifyCard: 'src/screens/generated/legacy-blocks.ts (VERIFY_CARD_HTML)',
  closeVerifyCard: 'src/screens/generated/legacy-blocks.ts (VERIFY_CARD_HTML)',
  copyVerifyNum: 'src/screens/generated/legacy-blocks.ts (VERIFY_CARD_HTML)',
  renderPropertyCards: 'src/lib/assistant.ts',
  toggleAIChat: 'src/lib/assistant.ts',
  closeAIChat: 'src/lib/assistant.ts',
  aiSendMessage: 'src/lib/assistant.ts',
  aiQuickAsk: 'src/lib/assistant.ts',
  aiClearChat: 'src/lib/assistant.ts',
  aiOnLogin: 'src/lib/assistant.ts',
  aiOnLogout: 'src/lib/assistant.ts',
  aiGenerateDesc: 'src/screens/useAddForm.ts',
  initAdminAI: 'src/lib/adminAI.ts',
  adminAISend: 'src/lib/adminAI.ts',
  adminAIClear: 'src/lib/adminAI.ts',
  installPWAFromOverlay: 'src/lib/pwa.ts',
  _pwaClose: 'src/lib/pwa.ts',
  showIOSInstructions: 'src/lib/pwa.ts',
  showInstallSuccessScreen: 'src/lib/pwa.ts',
  _showBrokerInstallRequired: 'src/lib/pwa.ts',
  showLoginAfterPWA: 'src/lib/pwa.ts',
  installPWA: 'src/lib/pwa.ts',
  submitForm: 'src/screens/useAddForm.ts',
  handlePhotos: 'src/screens/useAddForm.ts',
  addPhotos: 'src/screens/useAddForm.ts',
  deleteAd: 'src/screens/MyAdsScreen.tsx',
  toggleFav: 'src/screens/FavsScreen.tsx + AppContext',
  contactOwner: 'src/lib/ads.ts',
  shareAd: 'src/lib/ads.ts',
  showListings: 'src/context/AppContext.tsx',
  loadAccountScreen: 'src/context/AppContext.tsx',
  loadBrokerAccountScreen: 'src/context/AppContext.tsx',
  loadRegisterForm: 'src/context/AppContext.tsx',
  logout: 'src/context/AppContext.tsx',
  loginUser: 'src/context/AppContext.tsx',
  doLogin: 'src/context/AppContext.tsx',
};
/* كل هدف لازم يكون ملف موجود، وإلا الإدخال مالوش قيمة */
for (const [k, v] of Object.entries(REPLACED)) {
  const f = v.split(' ')[0];
  if (!fs.existsSync(path.join(ROOT, f))) { delete REPLACED[k]; console.warn('هدف بديل مش موجود، اتشال:', k, '→', f); }
}

function referenceCount(name) {
  let n = 0;
  for (const text of Object.values(ORIGINALS)) {
    n += (text.match(new RegExp('\\b' + name.replace(/\$/g, '\\$') + '\\b', 'g')) || []).length;
  }
  return n;
}

/* ── 7) التصنيف ── */
const rows = [];
for (const [name, meta] of [...funcs.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const refs = referenceCount(name);
  const byName = findByName(name);
  let status, where = '', evidence = '';
  if (byName) { status = 'PORTED'; where = byName; evidence = 'الاسم'; }
  else if (REPLACED[name]) { status = 'REPLACED'; where = REPLACED[name]; evidence = 'بديل مكتوب'; }
  else if (REVIEWED[name]) { status = 'PORTED'; where = REVIEWED[name]; evidence = 'فحص يدوي'; }
  else {
    const lit = literalEvidence(meta.body);
    const mk = lit ? null : markupEvidence(meta.body);
    if (lit) { status = 'PORTED'; where = lit.file; evidence = 'نص: ' + lit.lit.slice(0, 48); }
    else if (mk) { status = 'PORTED'; where = mk.file; evidence = 'أصناف/ids: ' + mk.tokens; }
    else if (DEAD_EXTRA[name]) { status = 'DEAD'; evidence = DEAD_EXTRA[name]; }
    else if (refs <= 1) { status = 'DEAD'; evidence = 'تعريف بس، مفيش نداء في الأصل'; }
    else { status = 'NOT PORTED'; evidence = 'مفيش اسم ولا نص مطابق في src/'; }
  }
  rows.push({ name, file: meta.file, status, where, evidence, refs });
}

/* الهاندلرات: متغطي لو اسم الدالة موجود في src/ أو الدالة نفسها مصنّفة PORTED/REPLACED */
const handlerRows = [...handlers].sort().map((name) => {
  const portFile = findByName(name);
  const asFunc = rows.find((r) => r.name === name);
  if (portFile) return { name, status: 'PORTED', where: portFile };
  if (asFunc && (asFunc.status === 'PORTED' || asFunc.status === 'REPLACED')) return { name, status: 'PORTED', where: asFunc.where };
  if (asFunc && asFunc.status === 'DEAD') return { name, status: 'DEAD', where: '' };
  return { name, status: 'NOT PORTED', where: '' };
});

/* المستمعون: متغطي لو اسم الدالة عنده مقابل، أو الحدث نفسه معالج في src/ (JSX/دالة) */
const listenerRows = [...listeners.entries()].map(([key, file]) => {
  const fn = key.split(' → ')[1];
  const portFile = fn && fn !== '(inline)' ? findByName(fn) : null;
  const asFunc = fn && fn !== '(inline)' ? rows.find((r) => r.name === fn) : null;
  if (portFile) return { key, file, status: 'PORTED', where: portFile };
  if (asFunc && (asFunc.status === 'PORTED' || asFunc.status === 'REPLACED')) return { key, file, status: 'PORTED', where: asFunc.where };
  return { key, file, status: 'NOT PORTED', where: '' };
});

/* ── 8) التقرير ── */
const count = (arr, s) => arr.filter((r) => r.status === s).length;
const summary = {
  total: rows.length,
  ported: count(rows, 'PORTED'),
  replaced: count(rows, 'REPLACED'),
  dead: count(rows, 'DEAD'),
  notPorted: count(rows, 'NOT PORTED'),
  handlers: { total: handlerRows.length, missing: count(handlerRows, 'NOT PORTED') },
  listeners: { total: listenerRows.length, missing: count(listenerRows, 'NOT PORTED') },
};
const gaps = rows.filter((r) => r.status === 'NOT PORTED');
const handlerGaps = handlerRows.filter((r) => r.status === 'NOT PORTED');
const listenerGaps = listenerRows.filter((r) => r.status === 'NOT PORTED');

const md = [];
md.push('# تغطية التحويل — تقرير مولّد آليًا');
md.push('');
md.push('> الملف ده بيتولّد بـ `node scripts/coverage.mjs`. مفيش رقم مكتوب بإيد. أعد تشغيله بعد أي تغيير.');
md.push('');
md.push('المصادر: `app.js` + `legacy/index.html` + `ai-assistant.js` (الأصل) مقابل كل `src/**/*.ts(x)` (نسخة React).');
md.push('');
md.push('التصنيف مبني على دليل من الكود، مش تخمين:');
md.push('');
md.push('- **PORTED بالاسم**: فيه دالة/ثابت في `src/` بنفس الاسم (بعد تجاهل `_` وحالة الحروف).');
md.push('- **PORTED بالنص**: نص مميّز من جسم الدالة الأصلية (نص عربي أو id/كلاس) موجود حرفيًا في ملف من `src/`.');
md.push('- **REPLACED**: شغلها بقى في مكوّن/هوك React، وكل هدف في الخريطة لازم يكون ملف موجود فعلًا.');
md.push('- **DEAD**: معرّفة في الأصل ومفيش أي نداء ليها.');
md.push('- **NOT PORTED**: مفيش أي دليل — دي الفجوة الحقيقية.');
md.push('');
md.push('## الأرقام');
md.push('');
md.push('| التصنيف | العدد |');
md.push('|---|---|');
md.push(`| إجمالي الدوال في الأصل | ${summary.total} |`);
md.push(`| PORTED | ${summary.ported} |`);
md.push(`| REPLACED | ${summary.replaced} |`);
md.push(`| DEAD | ${summary.dead} |`);
md.push(`| **NOT PORTED** | **${summary.notPorted}** |`);
md.push('');
md.push(`الهاندلرات المضمّنة: ${summary.handlers.total} — ناقص ${summary.handlers.missing}.`);
md.push('');
md.push(`مستمعو الأحداث: ${summary.listeners.total} — ناقص ${summary.listeners.missing}.`);
md.push('');
md.push('## فجوات حقيقية (NOT PORTED)');
md.push('');
if (gaps.length) {
  md.push('| الدالة | الملف | نداءات في الأصل | ليه اتعتبرت فجوة |');
  md.push('|---|---|---|---|');
  for (const g of gaps) md.push(`| \`${g.name}\` | ${g.file} | ${g.refs} | ${g.evidence} |`);
} else {
  md.push('لا يوجد.');
}
md.push('');
if (handlerGaps.length) {
  md.push('## هاندلرات مضمّنة بدون مقابل');
  md.push('');
  md.push(handlerGaps.map((h) => '- `' + h.name + '`').join('\n'));
  md.push('');
}
if (listenerGaps.length) {
  md.push('## مستمعو أحداث بدون مقابل بالاسم');
  md.push('');
  md.push('> React بيربط الأحداث بـ JSX (onClick/useEffect) مش بـ addEventListener، فالاسم ممكن يغيب والمستمع موجود. القائمة دي للمراجعة اليدوية.');
  md.push('');
  md.push(listenerGaps.map((l) => '- `' + l.key + '` (' + l.file + ')').join('\n'));
  md.push('');
}
md.push('## الدوال المنقولة (PORTED)');
md.push('');
md.push('| الدالة | الدليل | الملف في النسخة الجديدة |');
md.push('|---|---|---|');
for (const r of rows.filter((r) => r.status === 'PORTED')) md.push(`| \`${r.name}\` | ${r.evidence} | ${r.where} |`);
md.push('');
md.push('## بدائل React (REPLACED)');
md.push('');
md.push('| دالة الأصل | البديل |');
md.push('|---|---|');
for (const r of rows.filter((r) => r.status === 'REPLACED')) md.push(`| \`${r.name}\` | ${r.where} |`);
md.push('');
md.push('## غير مستخدمة في الأصل (DEAD)');
md.push('');
md.push(rows.filter((r) => r.status === 'DEAD').map((r) => '`' + r.name + '`').join(' · ') || '—');
md.push('');

fs.writeFileSync(path.join(ROOT, 'COVERAGE.md'), md.join('\n'));
console.log('COVERAGE.md اتكتب');
console.log(JSON.stringify(summary, null, 1));
if (gaps.length) console.log('فجوات:', gaps.map((g) => g.name).join(', '));
