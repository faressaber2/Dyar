/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { act } from '../../legacy/bridge';

export default function SListings({ active }: { active?: boolean }) {
  return (
<div id="s-listings" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>
    <div className="sec-title" id="listings-title">الإعلانات</div>
    <div className="sec-sub" id="listings-count" style={{marginBottom: '16px'}}></div>
    
    <div className="cat-search" id="cat-search">
      <span className="cat-search-ico" aria-hidden="true">🔍</span>
      <input type="search" id="listings-search-input" className="cat-search-input" placeholder="ابحث في الفئة: منطقة، نوع، كود الإعلان..." autoComplete="off" onInput={(e) => act('onListingsSearch(this.value)')(e)} />
      <button type="button" className="cat-search-clear" id="listings-search-clear" onClick={(e) => act('clearListingsSearch()')(e)} aria-label="مسح البحث">✕</button>
    </div>
    
    <button type="button" className="price-filter-toggle" id="price-filter-toggle" aria-expanded="false" onClick={(e) => act('togglePriceFilterBar()')(e)}>💰 فلتر السعر</button>
    <div className="price-filter-bar" id="price-filter-bar" style={{display: 'none'}}>
      <div style={{fontSize: '12px', fontWeight: '700', color: '#3d4a5c', marginBottom: '8px'}}>💰 فلتر السعر (ج.م)</div>
      <div className="price-filter-row">
        <input className="price-filter-input" type="number" id="price-min" placeholder="من" />
        <span className="price-filter-sep">—</span>
        <input className="price-filter-input" type="number" id="price-max" placeholder="إلى" />
        <button className="price-filter-btn" onClick={(e) => act('applyPriceFilter()')(e)}>فلتر</button>
      </div>
      <button className="price-filter-clear" id="price-filter-clear" onClick={(e) => act('clearPriceFilter()')(e)}>✕ مسح الفلتر</button>
    </div>
    
    <button type="button" className="price-filter-toggle" id="shop-type-toggle" aria-expanded="false" onClick={(e) => act('toggleShopTypeBar()')(e)} style={{display: 'none'}}>🏪 نوع المحل</button>
    <div className="price-filter-bar" id="shop-type-bar" style={{display: 'none'}}>
      <div className="shop-type-row" id="shop-type-chips"></div>
    </div>
    <div className="filters" id="listings-type-filters" style={{marginBottom: '8px'}}></div>
    <div className="filters" id="listings-filters"></div>
    <div className="filters" id="listings-subregion-filters" style={{marginTop: '6px'}}></div>
    
    <div style={{display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto', paddingBottom: '2px'}}>
      <button className="sort-btn on" id="sort-default" onClick={(e) => act('setSort(\'default\',this)')(e)}>⭐ افتراضي</button>
      <button className="sort-btn" id="sort-new" onClick={(e) => act('setSort(\'new\',this)')(e)}>🕐 الأحدث</button>
      <button className="sort-btn" id="sort-cheap" onClick={(e) => act('setSort(\'cheap\',this)')(e)}>💰 الأرخص</button>
      <button className="sort-btn" id="sort-expensive" onClick={(e) => act('setSort(\'expensive\',this)')(e)}>💎 الأغلى</button>
    </div>
    <div className="listing-grid" id="listings-grid"></div>
  </div>
  );
}
