/* ════════ لوحة الأدمن: مسح كل البيانات ════════
   منقول من app.js: _deleteDocsInBatches (4564)، _deleteCollectionVerified (4584)، clearAllData (4573).
   نفس الخطوات بنفس الترتيب ونفس الرسائل — بما فيها إعادة الفحص الفعلي بعد الحذف (مش افتراض النجاح). */
import { db } from '../services/firebase';
import { deleteAllStorageAssets } from './adminDummy';

let deps = {
  toast: (_m: string) => {},
  confirm: (_o: any): Promise<boolean> => Promise.resolve(false),
};
export function configureAdminClear(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

/* helper: يحذف مجموعة من docs على دفعات بحجم 500 (حد Firebase) */
async function deleteDocsInBatches(docs: any[]) {
  const BATCH_SIZE = 500;
  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = db.batch();
    docs.slice(i, i + BATCH_SIZE).forEach((d: any) => batch.delete(d.ref));
    await batch.commit();
  }
}

/* يحذف مجموعة كاملة، ثم يعيد الفحص فعليًا للتأكد إنها فاضية.
   يحاول حتى 3 مرات، ويرجّع العدد الحقيقي المتبقي بعد كل المحاولات. */
async function deleteCollectionVerified(name: string): Promise<number> {
  let remaining = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const snap = await db.collection(name).get();
    if (snap.size === 0) { remaining = 0; break; }
    await deleteDocsInBatches(snap.docs);
    const recheck = await db.collection(name).get();
    remaining = recheck.size;
    if (remaining === 0) break;
  }
  return remaining;
}

export async function clearAllData() {
  const ok = await deps.confirm({
    icon: '⚠️', title: 'مسح كل البيانات',
    msg: 'هتمسح كل الإعلانات والمستخدمين والإعدادات والصور من الخادم والذاكرة نهائياً، وهيرجع عداد ترقيم الإعلانات لـ 1 من جديد\n\nمتعملش كده غير لو متأكد!',
    okText: 'امسح كل حاجة', okColor: 'linear-gradient(135deg,#dc2626,#7f1d1d)', cancelText: 'إلغاء',
  });
  if (!ok) return;

  deps.toast('⏳ جاري مسح البيانات...');
  const errors: string[] = [];
  let allAdsToDelete: any[] = [];

  /* ══ 0+1. جلب الإعلانات (للصور) ثم حذف المجموعة بالكامل مع تأكيد فعلي ══ */
  try {
    const adsSnap = await db.collection('ads').get();
    allAdsToDelete = adsSnap.docs.map((d: any) => {
      const r = d.data() || {};
      return r.data || {};
    });
    const adsRemaining = await deleteCollectionVerified('ads');
    if (adsRemaining > 0) errors.push('ads: تعذّر حذف ' + adsRemaining + ' إعلان بعد 3 محاولات');
  } catch (e: any) {
    errors.push('ads: ' + (e?.message || e));
    try {
      const raw = localStorage.getItem('fares_db_cache');
      const cached = raw ? JSON.parse(raw) : null;
      allAdsToDelete = cached ? (cached.approved || []).concat(cached.pending || []) : [];
    } catch (e2) { /* ignore */ }
  }

  /* ══ 2. مسح كل المستخدمين ══ */
  try {
    const usersRemaining = await deleteCollectionVerified('users');
    if (usersRemaining > 0) errors.push('users: تعذّر حذف ' + usersRemaining + ' مستخدم بعد 3 محاولات');
  } catch (e: any) { errors.push('users: ' + (e?.message || e)); }

  /* ══ 3. مسح الإعدادات ══ */
  try {
    const settRemaining = await deleteCollectionVerified('settings');
    if (settRemaining > 0) errors.push('settings: تعذّر حذف ' + settRemaining + ' مستند بعد 3 محاولات');
  } catch (e: any) { errors.push('settings: ' + (e?.message || e)); }

  /* ══ 3.5. تصفير عداد أرقام الإعلانات بشكل صريح — يبدأ أول إعلان جديد من رقم 1 ══ */
  try {
    await db.collection('settings').doc('ad_counter').set({ key: 'ad_counter', value: '0' }, { merge: false });
  } catch (e: any) { errors.push('ad_counter: ' + (e?.message || e)); }

  /* ══ 4. فحص صور Cloudinary (بدون حذف فعلي — نفس سلوك الأصل) ══ */
  let cloudCount = 0;
  try {
    cloudCount = await deleteAllStorageAssets(allAdsToDelete);
  } catch (e: any) { errors.push('cloudinary-storage: ' + (e?.message || e)); }

  /* ══ 5. مسح localStorage كاملاً (كل المفاتيح) ══ */
  ['fares_ads', 'fares_views', 'fares_favs', 'fares_users', 'fares_ad_counter',
    'fares_current_user', 'fares_broker_profile', 'fares_saved_phones',
    'fares_db_cache', 'fares_users_cache', 'fares_settings_cache',
    'diyar_recently_viewed'].forEach((k) => {
    try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
  });

  /* ══ 7. مسح Service Worker Cache ══ */
  try {
    if ('caches' in window) {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n)));
    }
  } catch (e) { /* ignore */ }

  if (errors.length) {
    deps.toast('⚠️ تم المسح جزئياً — أخطاء: ' + errors.join(', '));
  } else {
    const cloudMsg = cloudCount > 0 ? ' + ' + cloudCount + ' صورة' : '';
    deps.toast('✅ تم مسح كل البيانات وتصفير عداد الإعلانات (سيبدأ التالي من 1)' + cloudMsg);
  }
  setTimeout(() => { location.reload(); }, 2000);
}
