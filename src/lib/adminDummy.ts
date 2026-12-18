/* ════════ لوحة الأدمن: الإعلانات الوهمية ════════
   منقول من app.js: _dummyRand/_dummyRandInt/_dummyPhotos/_buildDummyAd (8236)
   addDummyProperties + clearDummyProperties (~8300-8460)
   ⚠️ مسار الكتابة (200 مستند) غير متحقق — الكتابة على Firestore مقفولة بقواعد المشروع. */
import { el } from './dom';
import { db } from '../services/firebase';
import { saveDB, loadDBAsync, invalidateDBCache, saveAdToSB } from './storage';
import { DUMMY_PHOTOS, DUMMY_DATA } from './dummyData';
import { formatAdNumber } from './adcode';
import { requireAdminAuth, renderAdminPanel } from './admin';
import type { Ad } from '../types';

let deps = {
  toast: (_m: string) => {},
  confirm: (_o: any): Promise<boolean> => Promise.resolve(false),
};
export function configureAdminDummy(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

const rand = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function dummyPhotos() {
  const n = randInt(2, 5);
  const shuffled = DUMMY_PHOTOS.slice().sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function buildDummyAd(index: number, adCode: string): any {
  const ts = Date.now() - randInt(0, 60) * 24 * 3600 * 1000;
  const propType = index < 80 ? 'apt' : (index < 110 ? 'house' : (index < 150 ? 'chalet' : (index < 175 ? 'land' : 'shop')));
  let dealType = index < 100 ? 'rent' : 'sale';
  if (propType === 'land') dealType = 'sale';
  let rentType = '';
  if ((propType === 'apt' || propType === 'house' || propType === 'chalet') && dealType === 'rent') {
    rentType = rand(DUMMY_DATA.rentTypes);
  }

  let price: string;
  if (propType === 'land') {
    price = String(randInt(50, 800) * 1000);
  } else if (propType === 'shop') {
    price = dealType === 'sale' ? String(randInt(100, 1500) * 1000) : String(randInt(5, 30) * 1000);
  } else {
    if (dealType === 'sale') price = String(randInt(200, 2000) * 1000);
    else if (rentType === 'يومي') price = String(randInt(150, 800));
    else if (rentType === 'أسبوعي') price = String(randInt(800, 3000));
    else if (rentType === 'شهري (صيفي)') price = String(randInt(2000, 8000));
    else if (rentType === 'شهري (شتوي)') price = String(randInt(1000, 4000));
    else price = String(randInt(8000, 40000));
  }

  const size = (propType === 'apt' || propType === 'house' || propType === 'chalet') ? String(randInt(1, 5)) : String(randInt(80, 500));
  const isFeatured = Math.random() < 0.2;
  const isSaleLike = (propType === 'apt' || propType === 'house' || propType === 'chalet') && dealType === 'sale';

  return {
    id: 'dummy_' + ts + '_' + index,
    adCode,
    _isDummy: true,
    ownerName: rand(DUMMY_DATA.names),
    region: rand(DUMMY_DATA.regions),
    price,
    phone: rand(DUMMY_DATA.phones),
    propType,
    dealType,
    rentType,
    shopPayment: (propType === 'shop' && dealType === 'sale') ? (Math.random() < 0.6 ? 'كاش' : 'أقساط') : '',
    size,
    aptArea: isSaleLike ? String(randInt(60, 250)) : '',
    floor: propType === 'apt' ? rand(DUMMY_DATA.floors) : (propType === 'house' ? rand(DUMMY_DATA.houseFloors) : ''),
    compoundName: propType === 'chalet' ? rand(DUMMY_DATA.compoundNames) : '',
    chaletPool: propType === 'chalet' ? (Math.random() < 0.7 ? 'حمام سباحة' : 'بدون') : '',
    nearSea: propType === 'chalet' ? rand(DUMMY_DATA.chaletRows) : (propType !== 'land' ? rand(DUMMY_DATA.nearSea) : ''),
    finishVal: isSaleLike ? rand(DUMMY_DATA.finishes) : '',
    aptFurnish: isSaleLike ? (Math.random() < 0.5 ? 'مفروشة' : 'غير مفروشة') : '',
    aptPayment: isSaleLike ? (Math.random() < 0.6 ? 'كاش' : 'أقساط') : '',
    services: rand(DUMMY_DATA.services),
    desc: rand(DUMMY_DATA.descs),
    photos: dummyPhotos(),
    brokerPhoto: '',
    brokerType: Math.random() < 0.4 ? 'سمسار' : (Math.random() < 0.5 ? 'مالك' : 'شركة تسويق عقاري'),
    featured: isFeatured,
    submittedAt: new Date(ts).toLocaleString('ar-EG'),
    submitted_ts: new Date(ts).toISOString(),
    updated_at: new Date(ts).toISOString(),
    submitterPhone: rand(DUMMY_DATA.phones),
    views: randInt(0, 500),
  };
}

/* نفس المساعدين في app.js */
export function _dummyRand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
export function _dummyRandInt(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min; }

/* نفس deleteAllStorageAssets في الأصل: الأصل نفسه مابيحذفش — بيعدّ ملفات Cloudinary ويحذّر ويرجع 0
   (الحذف المباشر من المتصفح غير مدعوم بدون سيرفر خلفي موقّع). */
export async function deleteAllStorageAssets(allAds?: any[]): Promise<number> {
  let count = 0;
  const seen: Record<string, true> = {};
  (allAds || []).forEach((ad: any) => {
    if (!ad || !ad.photos || !ad.photos.length) return;
    ad.photos.forEach((url: string) => {
      if (!url || seen[url]) return;
      seen[url] = true;
      if (url.indexOf('res.cloudinary.com') !== -1) count++;
    });
  });
  if (count > 0) {
    console.warn('[deleteAllStorageAssets] ' + count + ' ملف على Cloudinary لن يُحذف تلقائياً — الحذف المباشر من المتصفح غير مدعوم بدون سيرفر خلفي موقّع. الروابط ستبقى فعّالة على Cloudinary حتى تُحذف يدوياً من الـ Dashboard أو عبر سيرفر خلفي.');
  }
  return 0;
}

export async function addDummyProperties() {
  const btn = el('btn-add-dummy');
  const prog = el('dummy-progress');
  const progText = el('dummy-progress-text');
  const progBar = el('dummy-progress-bar');

  const ok = await deps.confirm({
    icon: '🏗️', title: 'إضافة عقارات وهمية',
    msg: 'هل تريد إضافة 100 عقار وهمي بصور شقق حقيقية؟\n\nسيتم إضافتهم كإعلانات منشورة (approved) بصور من مكتبة Unsplash الحقيقية.',
    okText: 'إضافة', okColor: 'linear-gradient(135deg,#1a2f5e,#0f172a)',
  });
  if (!ok) return;

  if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }
  if (prog) prog.style.display = 'block';

  let errors = 0;
  let success = 0;
  const TOTAL = 200;

  try {
    const counterRef = db.collection('settings').doc('ad_counter');
    const startNum = await db.runTransaction(async (t: any) => {
      const doc = await t.get(counterRef);
      const current = doc.exists ? (parseInt(doc.data().value, 10) || 0) : 0;
      const start = current + 1;
      t.set(counterRef, { key: 'ad_counter', value: String(current + TOTAL) }, { merge: true });
      return start;
    });

    for (let i = 0; i < TOTAL; i++) {
      const adCode = formatAdNumber(startNum + i);
      const ad = buildDummyAd(i, adCode);
      try {
        await saveAdToSB(ad as Ad, 'approved');
        success++;
      } catch (e) {
        console.error('dummy ad error:', e);
        errors++;
      }
      const pct = Math.round(((i + 1) / TOTAL) * 100);
      if (progBar) progBar.style.width = pct + '%';
      if (progText) progText.textContent = '✅ تم إضافة ' + (i + 1) + ' من ' + TOTAL + ' (' + pct + '%)';
      if ((i + 1) % 10 === 0) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    invalidateDBCache();
    const freshDb = await loadDBAsync(true);
    saveDB(freshDb);

    if (progText) progText.textContent = '🎉 تم إضافة ' + success + ' إعلان بنجاح!' + (errors > 0 ? ' (فشل ' + errors + ')' : '');
    if (progBar) progBar.style.background = 'linear-gradient(90deg,#c9a84c,#e8d08a)';
    deps.toast('🏘️ تم إضافة ' + success + ' عقار وهمي بنجاح!');

    setTimeout(() => {
      renderAdminPanel();
      if (prog) prog.style.display = 'none';
      if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    }, 2000);
  } catch (e: any) {
    console.error('addDummyProperties error:', e);
    if (progText) progText.textContent = '❌ حدث خطأ: ' + (e?.message || '');
    if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    deps.toast('❌ خطأ: ' + (e?.message || ''));
  }
}

export async function clearDummyProperties() {
  if (!(await requireAdminAuth())) return;
  const ok = await deps.confirm({
    icon: '🗑️', title: 'مسح الإعلانات الوهمية',
    msg: 'هل تريد مسح الإعلانات الوهمية فقط؟\n\nسيتم البحث عن جميع الإعلانات التي تحمل علامة "_isDummy" وحذفها.',
    okText: 'مسح', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
  });
  if (!ok) return;

  const btn = el('btn-clear-dummy');
  const prog = el('dummy-progress');
  const progText = el('dummy-progress-text');
  const progBar = el('dummy-progress-bar');

  if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }
  if (prog) prog.style.display = 'block';
  if (progBar) { progBar.style.width = '0%'; progBar.style.background = 'linear-gradient(90deg,#dc2626,#ef4444)'; }
  if (progText) progText.textContent = '⏳ جاري البحث عن الإعلانات الوهمية...';

  try {
    const snap = await db.collection('ads').get();
    const dummyDocs = snap.docs.filter((d: any) => {
      const data = d.data() || {};
      return (data.data && data.data._isDummy) || (d.id && d.id.startsWith('dummy_'));
    });

    const total = dummyDocs.length;
    if (total === 0) {
      if (progText) progText.textContent = '⚠️ لا توجد إعلانات وهمية للمسح';
      if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
      deps.toast('⚠️ لا توجد إعلانات وهمية');
      return;
    }

    if (progText) progText.textContent = '🗑️ وُجد ' + total + ' إعلان وهمي — جاري الحذف...';

    let deleted = 0;
    const BATCH_SIZE = 20;
    for (let i = 0; i < dummyDocs.length; i += BATCH_SIZE) {
      const batch = db.batch();
      const chunk = dummyDocs.slice(i, i + BATCH_SIZE);
      chunk.forEach((d: any) => batch.delete(d.ref));
      await batch.commit();
      deleted += chunk.length;
      const pct = Math.round((deleted / total) * 100);
      if (progBar) progBar.style.width = pct + '%';
      if (progText) progText.textContent = '🗑️ تم مسح ' + deleted + ' من ' + total + ' (' + pct + '%)';
      await new Promise((r) => setTimeout(r, 200));
    }

    invalidateDBCache();
    const freshDb = await loadDBAsync(true);
    saveDB(freshDb);

    if (progText) progText.textContent = '✅ تم مسح ' + deleted + ' إعلان وهمي بنجاح!';
    if (progBar) progBar.style.background = 'linear-gradient(90deg,#16a34a,#22c55e)';
    deps.toast('🗑️ تم مسح ' + deleted + ' إعلان وهمي بنجاح!');

    setTimeout(() => {
      renderAdminPanel();
      if (prog) prog.style.display = 'none';
      if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    }, 2000);
  } catch (e: any) {
    console.error('clearDummyProperties error:', e);
    if (progText) progText.textContent = '❌ حدث خطأ: ' + (e?.message || '');
    if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    deps.toast('❌ خطأ: ' + (e?.message || ''));
  }
}
