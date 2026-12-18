import type { Ad } from '../types';
import { normalizeAr, levenshtein, escapeHTML, waClean } from '../utils/arabic';

export const PROP_LABEL: Record<string, string> = { apt: 'شقة', house: 'بيت', chalet: 'شاليه', land: 'أرض', shop: 'محل' };
export const PROP_ICON: Record<string, string> = { apt: '🏠', house: '🏡', chalet: '🏖️', land: '🌍', shop: '🏪' };
export const PROP_BG: Record<string, { bg: string; iconBg: string }> = {
  apt: { bg: 'linear-gradient(135deg,#e8f4fd,#c8e8ff)', iconBg: 'linear-gradient(135deg,#3b82f6,#60a5fa)' },
  house: { bg: 'linear-gradient(135deg,#fff4e6,#ffe2c0)', iconBg: 'linear-gradient(135deg,#d97706,#f59e0b)' },
  chalet: { bg: 'linear-gradient(135deg,#e0fbfc,#bdf0f5)', iconBg: 'linear-gradient(135deg,#0891b2,#22d3ee)' },
  land: { bg: 'linear-gradient(135deg,#e6faf5,#b8f0d8)', iconBg: 'linear-gradient(135deg,#059669,#34d399)' },
  shop: { bg: 'linear-gradient(135deg,#faf5ff,#ede9fe)', iconBg: 'linear-gradient(135deg,#7c3aed,#a78bfa)' },
};

export function arDigits(v: unknown): string {
  return String(v == null ? '' : v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.charAt(Number(d)));
}

export function getCatLabel(c?: string): string {
  if (!c || c === 'all') return 'جميع الإعلانات 🏘️';
  return ({
    'يومي': 'إيجار يومي 📅', 'أسبوعي': 'إيجار أسبوعي 🗓️',
    'شهري (صيفي)': 'إيجار شهري صيفي ☀️', 'شهري (شتوي)': 'إيجار شتوي ❄️',
    'سنوي': 'إيجار سنوي 🏡', 'تمليك': 'شقق وبيوت وشاليهات تمليك 🔑',
    'أرض': 'أراضي 🌍', 'محل': 'محلات تجارية 🏪',
  } as Record<string, string>)[c] || c;
}

export function areAreasSimilar(a?: string, b?: string): boolean {
  const na = normalizeAr(a), nb = normalizeAr(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const maxLen = Math.max(na.length, nb.length);
  const dist = levenshtein(na, nb);
  if (maxLen <= 8) return dist <= 1;
  return dist <= 2;
}


/* ── قاموس مرادفات/أخطاء إملائية شائعة لأنواع العقارات — نفس _MYADS_TYPE_SYNONYMS في app.js ──
   المفتاح: propType الفعلي. القيمة: كل الصيغ التي قد يكتبها المستخدم. */
export const MYADS_TYPE_SYNONYMS: Record<string, string[]> = {
  apt: ['شقه', 'شقق', 'شقة', 'apartment', 'شقتين'],
  house: ['بيت', 'بيوت', 'منزل', 'فيلا', 'فله', 'فيله', 'house', 'دوبلكس'],
  chalet: ['شاليه', 'شاليهات', 'شاله', 'شالية', 'شليه', 'chalet'],
  land: ['ارض', 'اراضي', 'ارضي', 'قطعه ارض', 'قطعة ارض', 'land'],
  shop: ['محل', 'محلات', 'دكان', 'مول', 'shop'],
};

/* نفس _fuzzyMatchPropType: أقرب نوع عقار للكلمة (مسافة تحرير ≤1 للكلمات القصيرة، ≤2 للطويلة) */
export function fuzzyMatchPropType(normalizedWord: string): string | null {
  if (!normalizedWord || normalizedWord.length < 2) return null;
  let bestType: string | null = null;
  let bestDist = Infinity;
  Object.keys(MYADS_TYPE_SYNONYMS).forEach((type) => {
    MYADS_TYPE_SYNONYMS[type].forEach((syn) => {
      const normSyn = normalizeAr(syn);
      const maxAllowed = normSyn.length <= 3 ? 1 : 2;
      const dist = levenshtein(normalizedWord, normSyn);
      if (dist <= maxAllowed && dist < bestDist) { bestDist = dist; bestType = type; }
    });
  });
  return bestType;
}

/* نفس _matchMyAdSearch في app.js */
export function matchMyAdSearch(a: Ad, q: string): boolean {
  if (!q) return true;
  const pl: Record<string, string> = { apt: 'شقة', house: 'بيت', chalet: 'شاليه', land: 'أرض', shop: 'محل' };
  const typeLabel = pl[a.propType || ''] || 'عقار';
  const normQ = normalizeAr(q);

  /* تطابق مباشر (مطبّع) على الكود والنوع والمنطقة والكومباوند */
  const haystack = normalizeAr([
    a.adCode || '',
    typeLabel,
    a.region || '',
    a.compoundName || '',
    typeLabel + ' في ' + (a.region || ''),
  ].join(' '));
  if (haystack.indexOf(normQ) !== -1) return true;

  /* تطابق متسامح مع الأخطاء الإملائية: كل كلمة في البحث تُقارن بمرادفات نوع العقار */
  const queryWords = normQ.split(' ').filter(Boolean);
  for (const w of queryWords) {
    const matchedType = fuzzyMatchPropType(w);
    if (matchedType && matchedType === a.propType) return true;
  }
  return false;
}

export function matchListingSearch(a: Ad, q: string): boolean {
  if (!q) return true;
  /* نفس الأصل: الأول بحث إعلاناتي المتسامح، وبعده البحث بالكلمات في كل الحقول */
  if (matchMyAdSearch(a, q)) return true;
  const nq = normalizeAr(q);
  const hay = normalizeAr([
    a.subRegion || '', a.region || '', a.compoundName || '', a.desc || '', a.finishVal || '',
    a.nearSea || '', a.aptFurnish || '', a.rentType || '', a.floor ? 'دور ' + a.floor : '',
    a.price || '', a.adCode || '', a.id || '', PROP_LABEL[a.propType || ''] || '',
  ].join(' '));
  return nq.split(' ').filter(Boolean).every((w) => hay.indexOf(w) !== -1);
}

export function priceUnit(a: Ad): string {
  if (a.dealType !== 'rent') return 'ج.م';
  const rt = String(a.rentType || '');
  if (rt.indexOf('يومي') !== -1) return 'ج.م / يوم';
  if (rt.indexOf('أسبوعي') !== -1) return 'ج.م / أسبوع';
  if (rt.indexOf('شهري') !== -1) return 'ج.م / شهر';
  if (rt.indexOf('سنوي') !== -1) return 'ج.م / سنة';
  return 'ج.م';
}

export function rvTimeLabel(ts: number): string {
  if (!ts) return '';
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  /* نفس صيغ _rvTimeLabel في الأصل (قصيرة: د / س / يوم) */
  if (mins < 1) return 'الآن';
  if (mins < 60) return 'منذ ' + mins + ' د';
  const hours = Math.floor(mins / 60);
  if (hours < 24) return 'منذ ' + hours + ' س';
  const days = Math.floor(hours / 24);
  return 'منذ ' + days + ' يوم';
}

export function contactOwner(ad: Ad | undefined, toast: (m: string) => void) {
  if (!ad) { toast('⚠️ إعلان غير موجود'); return; }
  const clean = String(ad.phone || '').replace(/\s/g, '').replace(/^0/, '20');
  if (!clean) { toast('⚠️ رقم التواصل غير متاح'); return; }
  let msg = 'مرحبا 👋\nشفت إعلانك على موقع *ديار* 🏠\n';
  msg += '📌 ' + (PROP_LABEL[ad.propType || ''] || 'عقار') + ' في ' + ad.region + '\n';
  msg += '💰 ' + Number(ad.price).toLocaleString('ar-EG') + ' ج.م\n';
  if (ad.rentType) msg += '🗓️ ' + ad.rentType + '\n';
  if (ad.adCode) msg += '🔖 كود الإعلان: #' + ad.adCode + '\n';
  msg += 'هل هو متاح؟';
  window.open('https://wa.me/' + clean + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
}

export function shareAd(ad: Ad | undefined, toast: (m: string) => void) {
  if (!ad) { toast('⚠️ إعلان غير موجود'); return; }
  let txt = '🏠 *ديار*\n';
  txt += (PROP_LABEL[ad.propType || ''] || 'عقار') + ' في ' + ad.region + '\n';
  txt += '💰 ' + Number(ad.price).toLocaleString('ar-EG') + ' ج.م\n';
  if (ad.rentType) txt += '🗓️ ' + ad.rentType + '\n';
  if (ad.adCode) txt += '🔖 #' + ad.adCode + '\n';
  txt += '\nتواصل مع المعلن: 📞 ' + ad.phone;
  const shareUrl = window.location.origin + window.location.pathname + '?ad=' + ad.id;
  if ((navigator as any).share) {
    (navigator as any).share({
      title: 'ديار — ' + (PROP_LABEL[ad.propType || ''] || 'عقار') + ' في ' + ad.region,
      text: waClean(txt), url: shareUrl,
    }).catch(() => {});
  } else {
    navigator.clipboard.writeText(txt + '\n🔗 ' + shareUrl)
      .then(() => toast('✅ تم نسخ تفاصيل الإعلان'))
      .catch(() => window.open('https://wa.me/?text=' + encodeURIComponent(waClean(txt)), '_blank'));
  }
}

/* إعلانات المستخدم الحالي (منشورة + قيد المراجعة) */
export function getMyAds(db: { pending: Ad[]; approved: Ad[] }, phone?: string) {
  const mine = (a: Ad) => phone && (a.phone === phone || a.submitterPhone === phone);
  return {
    approved: (db.approved || []).filter(mine),
    pending: (db.pending || []).filter(mine),
  };
}

export { escapeHTML };
