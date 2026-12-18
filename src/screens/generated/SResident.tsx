/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { act } from '../../legacy/bridge';

export default function SResident({ active }: { active?: boolean }) {
  return (
<div id="s-resident" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>
    <div className="sec-title">سكن واستثمار 🏘️</div>
    <div className="sec-sub">إيجارات طويلة الأمد وتمليك وأراضي</div>
    <div className="btn-grid">
      <button className="sub-btn" onClick={(e) => act('showListings(\'شهري (شتوي)\',\'resident\')')(e)}><span className="ico">❄️</span>إيجار شتوي</button>
      <button className="sub-btn" onClick={(e) => act('showListings(\'سنوي\',\'resident\')')(e)}><span className="ico">🏡</span>إيجار سنوي</button>
      <button className="sub-btn" onClick={(e) => act('showListings(\'تمليك\',\'resident\')')(e)}><span className="ico">🔑</span>تمليك</button>
      <button className="sub-btn" onClick={(e) => act('showListings(\'أرض\',\'resident\')')(e)}><span className="ico">🌍</span>أراضي</button>
      <button className="sub-btn wide" onClick={(e) => act('showListings(\'محل\',\'resident\')')(e)}><span className="ico">🏪</span>محلات تجارية</button>
    </div>
  </div>
  );
}
