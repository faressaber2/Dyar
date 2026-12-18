/* شاشة سكن واستثمار — محوّلة إلى Tailwind بدل أصناف style.css.
   القيم من computed styles للنسخة الحيّة عند 390px. */
import { act } from '../../legacy/bridge';

const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';

const SUB =
  'bg-white text-[#1a2744] border-2 border-[#e8f0f8] px-[10px] py-[20px] rounded-[18px] font-bold font-[Cairo,sans-serif] cursor-pointer text-[14px] shadow-[0_10px_30px_rgba(0,119,182,.08)] flex flex-col items-center gap-[6px] hover:bg-[linear-gradient(135deg,#023e8a,#0077b6)] hover:text-white hover:-translate-y-[3px]';

const ICO = 'text-[28px] flex items-center justify-center min-w-[28px]';

export default function SResident({ active }: { active?: boolean }) {
  return (
    <div id="s-resident" className={'screen' + (active ? ' active' : '')}>
      <button className={BACK} onClick={(e) => act("go('home')")(e)}>
        ← رجوع
      </button>
      <div className="sec-title text-center text-[22px] font-black [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased]">
        سكن واستثمار 🏘️
      </div>
      <div className="text-[13px] text-[#3d4a5c] text-center mt-[5px] mb-[28px]">إيجارات طويلة الأمد وتمليك وأراضي</div>
      <div className="grid grid-cols-2 gap-[14px] xl:grid-cols-3">
        <button className={SUB} onClick={(e) => act("showListings('شهري (شتوي)','resident')")(e)}>
          <span className={ICO}>❄️</span>إيجار شتوي
        </button>
        <button className={SUB} onClick={(e) => act("showListings('سنوي','resident')")(e)}>
          <span className={ICO}>🏡</span>إيجار سنوي
        </button>
        <button className={SUB} onClick={(e) => act("showListings('تمليك','resident')")(e)}>
          <span className={ICO}>🔑</span>تمليك
        </button>
        <button className={SUB} onClick={(e) => act("showListings('أرض','resident')")(e)}>
          <span className={ICO}>🌍</span>أراضي
        </button>
        <button className={SUB + ' col-span-2'} onClick={(e) => act("showListings('محل','resident')")(e)}>
          <span className={ICO}>🏪</span>محلات تجارية
        </button>
      </div>
    </div>
  );
}
