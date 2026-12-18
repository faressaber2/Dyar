/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { act } from '../../legacy/bridge';

export default function SMyads({ active }: { active?: boolean }) {
  return (
<div id="s-myads" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>
    <div className="sec-title">📋 إعلاناتي</div>
    <div className="sec-sub" id="myads-sub">إعلاناتك المرسلة والمنشورة</div>
    <div className="admin-search-bar" style={{marginTop: '10px'}}>
      <input type="text" id="myads-search-input" placeholder="ابحث برقم الإعلان أو باسمه، مثل 105 أو أرض في..." onInput={(e) => act('searchMyAds()')(e)} onFocus={(e) => act('renderMyAdsRecentSearches()')(e)} />
    </div>
    <div id="myads-recent-searches"></div>
    <div id="myads-grid"></div>
  </div>
  );
}
