/* آخر عمليات بحث في "إعلاناتي" — منقول من _myAdsRecentSearchesKey/get/save/clear في app.js.
   محفوظة محليًا لكل مستخدم، بحد أقصى 8 مصطلحات، والأحدث في المقدمة. */
const MAX = 8;

const key = (phone?: string | null) => 'diyar_myads_recent_searches_' + (phone || 'guest');

export function getMyAdsRecentSearches(phone?: string | null): string[] {
  try {
    const raw = localStorage.getItem(key(phone));
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}

export function saveMyAdsRecentSearch(term: string, phone?: string | null): string[] {
  const t = (term || '').trim();
  if (!t) return getMyAdsRecentSearches(phone);
  try {
    let list = getMyAdsRecentSearches(phone);
    /* امسح أي تكرار سابق لنفس المصطلح (بدون حساسية لحالة الحروف) ثم ضعه في المقدمة */
    list = list.filter((x) => String(x).toLowerCase() !== t.toLowerCase());
    list.unshift(t);
    list = list.slice(0, MAX);
    localStorage.setItem(key(phone), JSON.stringify(list));
    return list;
  } catch (e) { return getMyAdsRecentSearches(phone); }
}

export function clearMyAdsRecentSearches(phone?: string | null): string[] {
  try { localStorage.removeItem(key(phone)); } catch (e) {}
  return [];
}
