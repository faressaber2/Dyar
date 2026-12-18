import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import ListingCard from '../components/ListingCard';
import SkeletonCards from '../components/SkeletonCards';
import { areAreasSimilar, arDigits, contactOwner, getCatLabel, matchListingSearch, shareAd } from '../lib/ads';
import { loadDB } from '../lib/storage';

/* شاشة الإعلانات — نفس markup وأصناف index.html الأصلي، والفلترة منقولة من renderListings/renderCards */
export default function ListingsScreen({ active }: { active?: boolean }) {
  const { listingsCat, listingsSource, db, dbLoading, favs, toggleFav, openPropModal, go, toast } = useApp();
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

  /* نفس renderSubregionFilters في الأصل: تظهر لمدينة مطروح بس، الاسم الكانوني هو الأطول،
     والأول "كل الأحياء"، وكل حي جنبه عدّاد إعلاناته، والترتيب أبجدي عربي ثابت. */
  const subregions = useMemo(() => {
    if (region !== 'مدينة مطروح') return [] as { name: string; count: number }[];
    const inRegion = catFiltered.filter((a) => a.region === 'مدينة مطروح' && a.subRegion);
    if (!inRegion.length) return [] as { name: string; count: number }[];
    const groups: string[] = [];
    inRegion.forEach((a) => {
      const n = String(a.subRegion);
      const found = groups.find((g) => areAreasSimilar(g, n));
      if (found) { if (n.length > found.length) { groups[groups.indexOf(found)] = n; } }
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
    return Object.keys(counts)
      .sort((a, b) => String(a).localeCompare(String(b), 'ar'))
      .map((name) => ({ name, count: counts[name] }));
  }, [catFiltered, region]);

  const presentTypes = useMemo(() => ['apt', 'house', 'chalet']
    .filter((t) => catFiltered.some((a) => a.propType === t)), [catFiltered]);

  const isMixedCat = !cat || cat === 'all' || cat === 'تمليك'
    || ['يومي', 'أسبوعي', 'شهري (صيفي)', 'شهري (شتوي)', 'سنوي'].indexOf(cat) !== -1;

  const shown = useMemo(() => {
    let list = catFiltered;
    if (propType !== 'الكل') list = list.filter((a) => a.propType === propType);
    if (cat === 'محل' && shopType !== 'الكل') {
      list = list.filter((a) => (a.dealType === 'sale' ? 'sale' : 'rent') === shopType);
    }
    if (region !== 'الكل') list = list.filter((a) => a.region === region);
    if (subregion !== 'الكل') list = list.filter((a) => a.subRegion && areAreasSimilar(a.subRegion, subregion));
    if (debouncedQuery) list = list.filter((a) => matchListingSearch(a, debouncedQuery));
    if (appliedPrice) {
      list = list.filter((a) => {
        const p = Number(a.price) || 0;
        return (!appliedPrice.min || p >= appliedPrice.min) && (!appliedPrice.max || p <= appliedPrice.max);
      });
    }
    const out = list.slice();
    if (sort === 'default') out.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    else if (sort === 'new') out.sort((a, b) => new Date((b as any).submitted_ts || 0).getTime() - new Date((a as any).submitted_ts || 0).getTime());
    else if (sort === 'cheap') out.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === 'expensive') out.sort((a, b) => Number(b.price) - Number(a.price));
    return out;
  }, [catFiltered, propType, shopType, cat, region, subregion, debouncedQuery, appliedPrice, sort]);

  const srcLabels: Record<string, string> = { tourist: 'المصيف ⛱️', resident: 'الإقامة 🏡', home: 'الرئيسية 🏠' };

  return (
    <div id="s-listings" className={'screen' + (active ? ' active' : '')}>
      <button className="back-btn" onClick={() => go(listingsSource || 'home')}>← {(srcLabels[listingsSource] || 'رجوع')}</button>
      <div className="sec-title" id="listings-title">{getCatLabel(cat)}</div>
      <div className="sec-sub" id="listings-count" style={{ marginBottom: '16px' }}>{shown.length ? shown.length + ' إعلان متاح' : ''}</div>

      <div className="cat-search" id="cat-search">
        <span className="cat-search-ico" aria-hidden="true">🔍</span>
        <input
          type="search" id="listings-search-input" className="cat-search-input"
          placeholder="ابحث في الفئة: منطقة، نوع، كود الإعلان..." autoComplete="off"
          value={query} onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className="cat-search-clear" id="listings-search-clear"
          onClick={() => setQuery('')} aria-label="مسح البحث"
          style={{ display: query ? 'flex' : 'none' }}>✕</button>
      </div>

      <button type="button" className="price-filter-toggle" id="price-filter-toggle"
        aria-expanded={priceOpen ? 'true' : 'false'} onClick={() => setPriceOpen((v) => !v)}>💰 فلتر السعر</button>
      <div className="price-filter-bar" id="price-filter-bar" style={{ display: priceOpen ? 'block' : 'none' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#3d4a5c', marginBottom: '8px' }}>💰 فلتر السعر (ج.م)</div>
        <div className="price-filter-row">
          <input className="price-filter-input" type="number" id="price-min" placeholder="من" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} />
          <span className="price-filter-sep">—</span>
          <input className="price-filter-input" type="number" id="price-max" placeholder="إلى" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} />
          <button className="price-filter-btn" onClick={() => {
            const mn = parseFloat(priceMin) || 0;
            const mx = parseFloat(priceMax) || 0;
            if (mx && mn > mx) { toast('⚠️ السعر الأدنى أكبر من الأقصى'); return; }
            setAppliedPrice({ min: mn, max: mx });
          }}>فلتر</button>
        </div>
        <button className="price-filter-clear" id="price-filter-clear" style={{ display: appliedPrice ? 'block' : 'none' }}
          onClick={() => { setAppliedPrice(null); setPriceMin(''); setPriceMax(''); }}>✕ مسح الفلتر</button>
      </div>

      {cat === 'محل' && (
        <>
          <button type="button" className="price-filter-toggle" id="shop-type-toggle"
            aria-expanded={shopOpen ? 'true' : 'false'} onClick={() => setShopOpen((v) => !v)}>🏪 نوع المحل</button>
          <div className="price-filter-bar" id="shop-type-bar" style={{ display: shopOpen ? 'block' : 'none' }}>
            <div className="shop-type-row" id="shop-type-chips">
              {[{ v: 'الكل', l: 'الكل' }, { v: 'sale', l: 'تمليك' }, { v: 'rent', l: 'إيجار سنوي' }].map((o) => (
                <button key={o.v} className={'filter-btn' + (shopType === o.v ? ' on' : '')} onClick={() => setShopType(o.v)}>{o.l}</button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="filters" id="listings-type-filters" style={{ marginBottom: '8px' }}>
        {isMixedCat && presentTypes.length > 1 && (
          [{ val: 'الكل', label: 'الكل' }, { val: 'apt', label: '🏠 شقة' }, { val: 'house', label: '🏡 بيت' }, { val: 'chalet', label: '🏖️ شاليه' }]
            .filter((t) => t.val === 'الكل' || presentTypes.includes(t.val))
            .map((t) => (
              <button key={t.val} className={'filter-btn type-filter-btn' + (propType === t.val ? ' on' : '')}
                onClick={() => setPropType(t.val)}>{t.label}</button>
            ))
        )}
      </div>

      <div className="filters" id="listings-filters">
        {regions.map((r) => (
          <button key={r} className={'filter-btn' + (region === r ? ' on' : '')}
            onClick={() => { setRegion(r); setSubregion('الكل'); }}>{r}</button>
        ))}
      </div>

      <div className="filters" id="listings-subregion-filters" style={{ marginTop: '6px' }}>
        {subregions.length ? (
          <button className={'filter-btn' + (subregion === 'الكل' ? ' on' : '')} onClick={() => setSubregion('الكل')}>كل الأحياء</button>
        ) : null}
        {subregions.map((s) => (
          <button key={s.name} className={'filter-btn' + (subregion === s.name ? ' on' : '')}
            onClick={() => setSubregion(s.name)}>{'📍 ' + s.name + ' (' + s.count + ')'}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto', paddingBottom: '2px' }}>
        <button className={'sort-btn' + (sort === 'default' ? ' on' : '')} id="sort-default" onClick={() => setSort('default')}>⭐ افتراضي</button>
        <button className={'sort-btn' + (sort === 'new' ? ' on' : '')} id="sort-new" onClick={() => setSort('new')}>🕐 الأحدث</button>
        <button className={'sort-btn' + (sort === 'cheap' ? ' on' : '')} id="sort-cheap" onClick={() => setSort('cheap')}>💰 الأرخص</button>
        <button className={'sort-btn' + (sort === 'expensive' ? ' on' : '')} id="sort-expensive" onClick={() => setSort('expensive')}>💎 الأغلى</button>
      </div>

      <div className="listing-grid" id="listings-grid">
        {dbLoading && !shown.length ? (
          <SkeletonCards count={5} />
        ) : !shown.length ? (
          <div className="no-listings">
            <div className="nl-ico">🔍</div>
            <div style={{ fontWeight: 700, fontSize: '16px', color: '#1a2744', marginBottom: '8px' }}>
              {debouncedQuery ? 'لا توجد نتائج مطابقة لبحثك' : 'لا توجد إعلانات في هذه الفئة حالياً'}
            </div>
            <div style={{ fontSize: '13px', color: '#3d4a5c' }}>كن أول من يضيف إعلان!</div>
          </div>
        ) : shown.map((ad) => (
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
      </div>
    </div>
  );
}
