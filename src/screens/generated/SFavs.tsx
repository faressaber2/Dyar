/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { act } from '../../legacy/bridge';

export default function SFavs({ active }: { active?: boolean }) {
  return (
<div id="s-favs" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>
    <div className="sec-title">❤️ المفضلة</div>
    <div className="sec-sub" id="favs-sub">العقارات التي حفظتها</div>
    <div className="listing-grid" id="favs-grid"></div>
  </div>
  );
}
