/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { act } from '../../legacy/bridge';

export default function STourist({ active }: { active?: boolean }) {
  return (
<div id="s-tourist" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>
    <div className="sec-title">خيارات المصيف ⛱️</div>
    <div className="sec-sub">اختر نوع الإيجار</div>
    <div className="btn-grid">
      <button className="sub-btn" onClick={(e) => act('showListings(\'يومي\',\'tourist\')')(e)}><span className="ico">📅</span>يومي</button>
      <button className="sub-btn" onClick={(e) => act('showListings(\'أسبوعي\',\'tourist\')')(e)}><span className="ico">🗓️</span>أسبوعي</button>
      <button className="sub-btn wide" onClick={(e) => act('showListings(\'شهري (صيفي)\',\'tourist\')')(e)}><span className="ico">☀️</span>شهري — موسم الصيف</button>
    </div>
  </div>
  );
}
