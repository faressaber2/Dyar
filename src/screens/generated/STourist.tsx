/* شاشة المصيف — محوّلة إلى Tailwind بدل أصناف style.css.
   القيم من computed styles للنسخة الحيّة عند 390px. القبول: كل المقاييس مطابقة،
   وفيها فرق 1px واحد في عرض زر الرجوع (advance width للحرف) — مسجّل في HANDOFF. */
import { act } from '../../legacy/bridge';

const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';

const SUB =
  'bg-white text-[#1a2744] border-2 border-[#e8f0f8] px-[10px] py-[20px] rounded-[18px] font-bold font-[Cairo,sans-serif] cursor-pointer text-[14px] shadow-[0_10px_30px_rgba(0,119,182,.08)] flex flex-col items-center gap-[6px] hover:bg-[linear-gradient(135deg,#023e8a,#0077b6)] hover:text-white hover:-translate-y-[3px]';

const ICO = 'text-[28px] flex items-center justify-center min-w-[28px]';

export default function STourist({ active }: { active?: boolean }) {
  return (
    <div id="s-tourist" className={'screen fullpage' + (active ? ' active' : '')}>
      <button className={BACK} onClick={(e) => act("go('home')")(e)}>
        ← رجوع
      </button>
      <div className="sec-title text-center text-[22px] font-black [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased]">
        خيارات المصيف ⛱️
      </div>
      <div className="text-[13px] text-[#3d4a5c] text-center mt-[5px] mb-[28px]">اختر نوع الإيجار</div>
      <div className="grid grid-cols-2 gap-[14px] xl:grid-cols-3">
        <button className={SUB} onClick={(e) => act("showListings('يومي','tourist')")(e)}>
          <span className={ICO}>📅</span>يومي
        </button>
        <button className={SUB} onClick={(e) => act("showListings('أسبوعي','tourist')")(e)}>
          <span className={ICO}>🗓️</span>أسبوعي
        </button>
        <button className={SUB + ' col-span-2'} onClick={(e) => act("showListings('شهري (صيفي)','tourist')")(e)}>
          <span className={ICO}>☀️</span>شهري — موسم الصيف
        </button>
      </div>
    </div>
  );
}
