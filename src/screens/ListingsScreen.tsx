import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import ListingCard from '../components/ListingCard';
import SkeletonCards from '../components/SkeletonCards';
import { areAreasSimilar, arDigits, contactOwner, getCatLabel, matchListingSearch, shareAd } from '../lib/ads';
import { applyListingFilters, groupSubregions, sortListings } from '../lib/pure/listing';
import { loadDB } from '../lib/storage';

/* شاشة الإعلانات — الهيكل محوّل إلى Tailwind. القيم من قواعد style.css بعد ترتيب الـ cascade.
   أصناف الحالة (filter-btn / sort-btn / on) سايبها زي ما هي لأن JS بيقلّب عليها. */

const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';
const TITLE = 'sec-title text-center text-[22px] font-black [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased]';
const SUB = 'text-[13px] text-[#3d4a5c] text-center mt-[5px]';

const CAT_SEARCH = 'relative flex items-center mb-[12px]';
const CAT_ICO = 'absolute right-[14px] text-[16px] leading-none pointer-events-none';
/* الحقول: القاعدة العامة input,select,textarea بـ !important في style.css، فبناخد الحشو والعرض بس */
const CAT_INPUT = 'w-full px-[44px] py-[12px] pl-[40px] font-semibold placeholder:text-[#94a3b8] placeholder:font-semibold';
const CAT_CLEAR =
  'absolute left-[10px] w-[26px] h-[26px] border-none border-[#3d4a5c] rounded-[50%] bg-[#eef1f6] text-[#3d4a5c] items-center justify-center text-[12px] cursor-pointer p-0';

const PF_TOGGLE =
  'w-full flex items-center justify-center gap-[6px] bg-white border-[1.5px] border-[#e2dccb] text-[#0a1628] font-[Cairo,sans-serif] font-extrabold text-[13px] px-[14px] py-[11px] rounded-[14px] cursor-pointer mb-[10px]';
const PF_BAR =
  'bg-white rounded-[16px]! px-[16px] py-[14px] mb-[16px] shadow-[0_1px_4px_rgba(10,22,40,.06)]! border border-[rgba(10,22,40,.08)]!';
const PF_ROW = 'grid grid-cols-[1fr_auto_1fr_auto] gap-[8px] items-center';
const PF_INPUT = 'px-[12px] py-[10px] text-center w-full';
const PF_SEP = 'text-[16px] text-[#3d4a5c] font-bold px-[2px]';
const PF_BTN =
  'bg-transparent bg-[linear-gradient(135deg,#0a2455,#0077b6)] text-white border-0 border-white px-[16px] py-[10px] rounded-[10px]! font-[Cairo,sans-serif] font-bold text-[13px] cursor-pointer whitespace-nowrap';
const PF_CLEAR =
  'bg-[#f0f7ff] text-[#0077b6] border-2 border-[#e8f0f8] px-[12px] py-[10px] rounded-[12px] font-[Cairo,sans-serif] font-bold text-[12px] cursor-pointer';

/* الأزرار: القواعد القديمة بـ !important، فالأدوات لازم تكون ! كمان — والصنف سايب للحالة .on */
const FILTER_BTN =
  'rounded-[50px]! border-[1.5px]! border-[rgba(10,22,40,.10)]! bg-white! text-[12px]! font-bold! text-[#445570]! px-[15px]! py-[7px]! shadow-[0_1px_4px_rgba(10,22,40,.06)]! cursor-pointer whitespace-nowrap shrink-0';
const SORT_BTN =
  'border-[1.5px]! border-[rgba(10,22,40,.10)]! bg-white! text-[12px]! font-bold! text-[#445570]! shadow-[0_1px_4px_rgba(10,22,40,.06)]! rounded-[50px] px-[14px] py-[7px] cursor-pointer whitespace-nowrap shrink-0';
/* الكروت اللي برّه الشاشة: الأصل بيأجّل رسمها بـ content-visibility (قاعدة .listing-grid > *) — بنفس القيم */
const GRID =
  'flex flex-col gap-[12px] min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-[18px] min-[1280px]:grid-cols-3 [&>*]:[content-visibility:auto] [&>*]:[contain-intrinsic-size:auto_300px]';
const NO_LISTINGS =
  'text-center px-[20px] py-[48px]! text-[#3d4a5c] bg-white! rounded-[22px]! border border-dashed border-[rgba(10,22,40,.12)]!';
const NL_ICO = 'text-[52px]! mb-[16px] opacity-60';
/* نفس زرار "عرض N إعلان آخر" المضمّن في renderVirtualBatch */
const LOAD_MORE_WRAP = 'text-center py-[16px]';
const LOAD_MORE_BTN =
  'bg-transparent bg-[linear-gradient(135deg,#c9a84c,#e8d08a)] text-[#0a1628] border-0 border-[#0a1628] px-[32px] py-[12px] rounded-[50px] font-[Cairo,sans-serif] font-extrabold text-[14px] cursor-pointer shadow-[0_4px_16px_rgba(201,168,76,.3)]';
const PAGE_SIZE = 25; /* _vsPageSize في الأصل */

/* شاشة الإعلانات — نفس markup وأصناف index.html الأصلي، والفلترة منقولة من renderListings/renderCards */
export default function ListingsScreen({ active }: { active?: boolean }) {
  const { listingsCat, listingsSource, db, dbLoading, dbError, refreshDB, favs, toggleFav, openPropModal, go, toast } = useApp();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('الكل');
  const [subregion, setSubregion] = useState('الكل');
  const [propType, setPropType] = useState('الكل');
  const [shopType, setShopType] = useState('الكل');
  const [sort, setSort] = useState<'default' | 'new' | 'cheap' | 'expensive'>('default');
  const [priceOpen, setPriceOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [appliedPrice, setAppliedPrice] = useState<{ min: number; max: number } | null>(null);
  const debounce = useRef<any>(null);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  /* نفس التحميل التدريجي في الأصل: 25 كارت في الصفحة وزرار "عرض المزيد" */
  const [page, setPage] = useState(1);

  /* أي فئة جديدة تفتح الشاشة → إعادة ضبط الفلاتر (نفس renderListings) */
  useEffect(() => {
    setRegion('الكل'); setSubregion('الكل'); setPropType('الكل');
    setShopType('الكل'); setSort('default'); setQuery(''); setDebouncedQuery('');
    setPriceMin(''); setPriceMax(''); setAppliedPrice(null); setPriceOpen(false); setShopOpen(false);
  }, [listingsCat, listingsSource]);

  useEffect(() => {
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => setDebouncedQuery(query.trim()), 180);
    return () => clearTimeout(debounce.current);
  }, [query]);

  const cat = listingsCat;
  const all = db.approved || [];

  const catFiltered = useMemo(() => all.filter((a) => {
    if (!cat || cat === 'all') return true;
    if (cat === 'تمليك') return a.dealType === 'sale' && ['apt', 'house', 'chalet'].includes(a.propType || '');
    if (cat === 'أرض') return a.propType === 'land';
    if (cat === 'محل') return a.propType === 'shop';
    return a.rentType === cat;
  }), [all, cat]);

  const regions = useMemo(() => ['الكل', ...Array.from(new Set(catFiltered.map((a) => a.region).filter(Boolean) as string[]))], [catFiltered]);

  /* نفس renderSubregionFilters: أحياء مدينة مطروح بس، بالاسم الكانوني وعدّاد كل حي */
  const subregions = useMemo(() => groupSubregions(catFiltered, region), [catFiltered, region]);

  const presentTypes = useMemo(() => ['apt', 'house', 'chalet']
    .filter((t) => catFiltered.some((a) => a.propType === t)), [catFiltered]);

  const isMixedCat = !cat || cat === 'all' || cat === 'تمليك'
    || ['يومي', 'أسبوعي', 'شهري (صيفي)', 'شهري (شتوي)', 'سنوي'].indexOf(cat) !== -1;

  /* نفس renderCards: كل الفلاتر والترتيب في دالة نقية قابلة للاختبار */
  const shown = useMemo(() => applyListingFilters(catFiltered, {
    cat, propType, shopType, region, subregion, query: debouncedQuery, price: appliedPrice, sort,
  }), [catFiltered, cat, propType, shopType, region, subregion, debouncedQuery, appliedPrice, sort]);

  /* أي تغيير في الفلاتر يرجّعنا للصفحة الأولى — نفس _vsPage = 1 */
  useEffect(() => { setPage(1); }, [cat, propType, shopType, region, subregion, debouncedQuery, appliedPrice, sort]);
  const visible = shown.slice(0, page * PAGE_SIZE);
  const remaining = shown.length - visible.length;

  const srcLabels: Record<string, string> = { tourist: 'المصيف ⛱️', resident: 'الإقامة 🏡', home: 'الرئيسية 🏠' };

    /* نفس _renderShopTypeChips في الأصل: أعداد شرائح نوع المحل */
  const shopAll = (db.approved || []).filter((a) => a.propType === 'shop');
  const shopSaleN = shopAll.filter((a) => a.dealType === 'sale').length;
  const shopChips = [
    { v: 'الكل', l: 'الكل (' + shopAll.length + ')' },
    { v: 'sale', l: 'تمليك (' + shopSaleN + ')' },
    { v: 'rent', l: 'إيجار سنوي (' + (shopAll.length - shopSaleN) + ')' },
  ];

return (
    <div id="s-listings" className={'screen' + (active ? ' active' : '')}>
      <button className={BACK} onClick={() => go(listingsSource || 'home')}>← {(srcLabels[listingsSource] || 'رجوع')}</button>
      <div className={TITLE} id="listings-title">{getCatLabel(cat)}</div>
      <div className={SUB + ' mb-[16px]'} id="listings-count">{shown.length ? shown.length + ' إعلان متاح' : ''}</div>

      <div className={CAT_SEARCH} id="cat-search">
        <span className={CAT_ICO} aria-hidden="true">🔍</span>
        <input
          type="search" id="listings-search-input" className={CAT_INPUT}
          placeholder="ابحث في الفئة: منطقة، نوع، كود الإعلان..." autoComplete="off"
          value={query} onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className={CAT_CLEAR} id="listings-search-clear"
          onClick={() => setQuery('')} aria-label="مسح البحث"
          style={{ display: query ? 'flex' : 'none' }}>✕</button>
      </div>

      <button type="button" className={PF_TOGGLE + (priceOpen ? ' open' : '')} id="price-filter-toggle"
        aria-expanded={priceOpen ? 'true' : 'false'} onClick={() => setPriceOpen((v) => !v)}>💰 فلتر السعر</button>
      <div className={PF_BAR} id="price-filter-bar" style={{ display: priceOpen ? 'block' : 'none' }}>
        <div className="text-[12px] font-bold text-[#3d4a5c] mb-[8px]">💰 فلتر السعر (ج.م)</div>
        <div className={PF_ROW}>
          <input className={PF_INPUT} type="number" id="price-min" placeholder="من" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} />
          <span className={PF_SEP}>—</span>
          <input className={PF_INPUT} type="number" id="price-max" placeholder="إلى" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} />
          <button className={PF_BTN} onClick={() => {
            const mn = parseFloat(priceMin) || 0;
            const mx = parseFloat(priceMax) || 0;
            if (mx && mn > mx) { toast('⚠️ السعر الأدنى أكبر من الأقصى'); return; }
            setAppliedPrice({ min: mn, max: mx });
          }}>فلتر</button>
        </div>
        <button className={PF_CLEAR} id="price-filter-clear" style={{ display: appliedPrice ? 'block' : 'none' }}
          onClick={() => { setAppliedPrice(null); setPriceMin(''); setPriceMax(''); }}>✕ مسح الفلتر</button>
      </div>

      {/* في الأصل العنصرين دول موجودين في الـ DOM دايمًا، وبيتخفوا لغير فئة المحل — فبنعمل نفس الشيء
          بدل ما نشيلهم خالص، عشان ترتيب العناصر يطابق الأصل */}
      <button type="button" className={PF_TOGGLE + (shopOpen ? ' open' : '')} id="shop-type-toggle"
        aria-expanded={shopOpen ? 'true' : 'false'} onClick={() => setShopOpen((v) => !v)}
        style={{ display: cat === 'محل' ? '' : 'none' }}>🏪 نوع المحل</button>
      <div className={PF_BAR} id="shop-type-bar" style={{ display: cat === 'محل' && shopOpen ? 'block' : 'none' }}>
        <div className="flex gap-[8px] flex-wrap justify-center py-[2px]" id="shop-type-chips">
          {cat === 'محل' && shopChips.map((o) => (
            <button key={o.v} className={'filter-btn ' + FILTER_BTN + (shopType === o.v ? ' on' : '')} onClick={() => setShopType(o.v)}>{o.l}</button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-[8px] mb-[8px] pb-[4px] overflow-x-auto" id="listings-type-filters">
        {isMixedCat && presentTypes.length > 1 && (
          [{ val: 'الكل', label: 'الكل' }, { val: 'apt', label: '🏠 شقة' }, { val: 'house', label: '🏡 بيت' }, { val: 'chalet', label: '🏖️ شاليه' }]
            .filter((t) => t.val === 'الكل' || presentTypes.includes(t.val))
            .map((t) => (
              <button key={t.val} className={'filter-btn type-filter-btn ' + FILTER_BTN + (propType === t.val ? ' on' : '')}
                onClick={() => setPropType(t.val)}>{t.label}</button>
            ))
        )}
      </div>

      <div className="flex flex-wrap gap-[8px] mb-[20px] pb-[4px] overflow-x-auto" id="listings-filters">
        {regions.map((r) => (
          <button key={r} className={'filter-btn ' + FILTER_BTN + (region === r ? ' on' : '')}
            onClick={() => { setRegion(r); setSubregion('الكل'); }}>{r}</button>
        ))}
      </div>

      <div className="flex flex-wrap gap-[8px] mt-[6px] mb-[20px] pb-[4px] overflow-x-auto" id="listings-subregion-filters">
        {subregions.length ? (
          <button className={'filter-btn ' + FILTER_BTN + (subregion === 'الكل' ? ' on' : '')} onClick={() => setSubregion('الكل')}>كل الأحياء</button>
        ) : null}
        {subregions.map((s) => (
          <button key={s.name} className={'filter-btn ' + FILTER_BTN + (subregion === s.name ? ' on' : '')}
            onClick={() => setSubregion(s.name)}>{'📍 ' + s.name + ' (' + s.count + ')'}</button>
        ))}
      </div>

      <div className="flex gap-[8px] mb-[14px] overflow-x-auto pb-[2px]">
        <button className={'sort-btn ' + SORT_BTN + (sort === 'default' ? ' on' : '')} id="sort-default" onClick={() => setSort('default')}>⭐ افتراضي</button>
        <button className={'sort-btn ' + SORT_BTN + (sort === 'new' ? ' on' : '')} id="sort-new" onClick={() => setSort('new')}>🕐 الأحدث</button>
        <button className={'sort-btn ' + SORT_BTN + (sort === 'cheap' ? ' on' : '')} id="sort-cheap" onClick={() => setSort('cheap')}>💰 الأرخص</button>
        <button className={'sort-btn ' + SORT_BTN + (sort === 'expensive' ? ' on' : '')} id="sort-expensive" onClick={() => setSort('expensive')}>💎 الأغلى</button>
      </div>

      <div className={GRID} id="listings-grid">
        {dbLoading && !shown.length ? (
          <SkeletonCards count={5} />
        ) : dbError && !shown.length && !(db.approved || []).length && !(db.pending || []).length ? (
          /* نفس showListings في الأصل: فشل التحميل ومفيش أي بيانات محلية */
          <div className={NO_LISTINGS}>
            <div className={NL_ICO}>📡</div>
            <div className="font-bold text-[16px] text-[#1a2744] mb-[8px]">تعذّر تحميل الإعلانات</div>
            <div className="text-[13px] text-[#3d4a5c] mb-[16px]">تحقق من الاتصال وحاول مرة أخرى</div>
            <button onClick={() => refreshDB(true)}
              style={{ background: '#1a2f5e', color: '#fff', border: 'none', padding: '10px 28px', borderRadius: '50px', fontFamily: 'Cairo,sans-serif', fontSize: '14px', cursor: 'pointer' }}>🔄 إعادة المحاولة</button>
          </div>
        ) : !shown.length ? (
          appliedPrice ? (
            /* نفس applyPriceFilter في الأصل: رسالة مخصصة للنطاق السعري + زر مسح الفلتر */
            <div className={NO_LISTINGS}>
              <div className={NL_ICO}>🔍</div>
              <div className="font-bold text-[16px] text-[#1a2744] mb-[8px]">لا توجد إعلانات بهذا النطاق السعري</div>
              <button onClick={() => { setAppliedPrice(null); setPriceMin(''); setPriceMax(''); }}
                style={{ background: 'linear-gradient(135deg,#023e8a,#0077b6)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontFamily: 'Cairo,sans-serif', fontWeight: 700, cursor: 'pointer', fontSize: '14px', marginTop: '10px' }}>✕ مسح الفلتر</button>
            </div>
          ) : (
          <div className={NO_LISTINGS}>
            <div className={NL_ICO}>🔍</div>
            <div className="font-bold text-[16px] text-[#1a2744] mb-[8px]">
              {debouncedQuery ? 'لا توجد نتائج مطابقة لبحثك' : 'لا توجد إعلانات في هذه الفئة حالياً'}
            </div>
            <div className="text-[13px] text-[#3d4a5c]">كن أول من يضيف إعلان!</div>
          </div>
          )
        ) : visible.map((ad) => (
          <ListingCard
            key={ad.id}
            ad={ad}
            isFav={favs.indexOf(ad.id) !== -1}
            onOpen={() => openPropModal(ad.id)}
            onFav={(e) => { e.stopPropagation(); toggleFav(ad.id); }}
            onContact={(e) => { e.stopPropagation(); contactOwner(ad, toast); }}
            onShare={(e) => { e.stopPropagation(); shareAd(ad, toast); }}
          />
        ))}
        {remaining > 0 && (
          <div id="vs-load-more" className={LOAD_MORE_WRAP}>
            <button onClick={() => setPage((p) => p + 1)} className={LOAD_MORE_BTN}>عرض {remaining} إعلان آخر ↓</button>
          </div>
        )}
      </div>
    </div>
  );
}
