/* فلترة وترتيب الإعلانات — منطق نقي بدون DOM أو شبكة، منقول من renderCards/renderListings في app.js.
   كل دالة هنا قابلة للاختبار لوحدها (بيستخدمها ListingsScreen والتدقيق السلوكي). */
import type { Ad } from '../../types';
import { areAreasSimilar, matchListingSearch } from '../ads';

export type SortMode = 'default' | 'new' | 'cheap' | 'expensive';

export type ListingFilters = {
  cat?: string;
  propType?: string;
  shopType?: string;
  region?: string;
  subregion?: string;
  query?: string;
  price?: { min: number; max: number } | null;
  sort?: SortMode;
};

/* تصفية الفئة — نفس شروط renderListings */
export function filterByCategory(ads: Ad[], cat?: string): Ad[] {
  if (!cat || cat === 'all') return ads.slice();
  if (cat === 'تمليك') return ads.filter((a) => a.dealType === 'sale' && ['apt', 'house', 'chalet'].includes(a.propType || ''));
  if (cat === 'أرض') return ads.filter((a) => a.propType === 'land');
  if (cat === 'محل') return ads.filter((a) => a.propType === 'shop');
  return ads.filter((a) => a.rentType === cat);
}

/* نوع المحل (تمليك / إيجار سنوي) — نفس _shopDealOf */
export function shopDealOf(a: Ad): string {
  if (a.dealType === 'sale') return 'sale';
  return 'rent';
}

/* كل الفلاتر مع بعض — نفس ترتيب الشروط في renderCards */
export function applyListingFilters(ads: Ad[], f: ListingFilters): Ad[] {
  let list = filterByCategory(ads, f.cat);
  if (f.propType && f.propType !== 'الكل') list = list.filter((a) => a.propType === f.propType);
  if (f.cat === 'محل' && f.shopType && f.shopType !== 'الكل') list = list.filter((a) => shopDealOf(a) === f.shopType);
  if (f.region && f.region !== 'الكل') list = list.filter((a) => a.region === f.region);
  if (f.subregion && f.subregion !== 'الكل') list = list.filter((a) => a.subRegion && areAreasSimilar(a.subRegion, f.subregion));
  if (f.query) list = list.filter((a) => matchListingSearch(a, f.query as string));
  if (f.price) {
    list = list.filter((a) => {
      const p = Number(a.price) || 0;
      return (!f.price!.min || p >= f.price!.min) && (!f.price!.max || p <= f.price!.max);
    });
  }
  return sortListings(list, f.sort || 'default');
}

/* الترتيب — نفس ترتيب renderCards (افتراضي = المميز الأول) */
export function sortListings(ads: Ad[], sort: SortMode): Ad[] {
  const out = ads.slice();
  if (sort === 'default') out.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  else if (sort === 'new') out.sort((a, b) => new Date((b as any).submitted_ts || 0).getTime() - new Date((a as any).submitted_ts || 0).getTime());
  else if (sort === 'cheap') out.sort((a, b) => Number(a.price) - Number(b.price));
  else if (sort === 'expensive') out.sort((a, b) => Number(b.price) - Number(a.price));
  return out;
}

/* تجميع الأحياء المتشابهة + عدّاد كل حي — نفس groupSimilarAreaNames + renderSubregionFilters */
export function groupSubregions(ads: Ad[], region: string): { name: string; count: number }[] {
  if (region !== 'مدينة مطروح') return [];
  const inRegion = ads.filter((a) => a.region === 'مدينة مطروح' && a.subRegion);
  if (!inRegion.length) return [];
  const groups: string[] = [];
  inRegion.forEach((a) => {
    const n = String(a.subRegion);
    const found = groups.find((g) => areAreasSimilar(g, n));
    if (found) { if (n.length > found.length) groups[groups.indexOf(found)] = n; }
    else groups.push(n);
  });
  const canonical: Record<string, string> = {};
  inRegion.forEach((a) => {
    const n = String(a.subRegion);
    const g = groups.find((x) => areAreasSimilar(x, n));
    if (g) canonical[n] = g;
  });
  const counts: Record<string, number> = {};
  inRegion.forEach((a) => {
    const canon = canonical[String(a.subRegion)] || String(a.subRegion);
    counts[canon] = (counts[canon] || 0) + 1;
  });
  return Object.keys(counts).sort((a, b) => String(a).localeCompare(String(b), 'ar')).map((name) => ({ name, count: counts[name] }));
}
