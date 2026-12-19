/* شاشة حساب المستخدم — محوّلة إلى Tailwind. القيم من قواعد style.css (profile-*) بعد الـ cascade. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';

const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';

const HEADER =
  'relative overflow-hidden bg-[linear-gradient(160deg,#060e1c_0%,#0d1e40_45%,#0d3a6e_100%)] rounded-b-[30px] px-[20px] pt-[30px] pb-[26px] mb-[20px] ' +
  "before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-[linear-gradient(90deg,transparent,#c9a84c,#e8d08a,#c9a84c,transparent)] before:[animation:otpShimmerLine_4s_linear_infinite] " +
  "after:content-[''] after:absolute after:-top-[60px] after:-right-[40px] after:w-[180px] after:h-[180px] after:bg-[radial-gradient(circle,rgba(201,168,76,.18)_0%,transparent_70%)] after:pointer-events-none";

const AVATAR =
  'w-[84px] h-[84px] rounded-[50%] bg-[linear-gradient(135deg,#c9a84c,#e8d08a)] border-[3px] border-[rgba(201,168,76,.5)] shadow-[0_0_0_5px_rgba(255,255,255,.08),0_10px_26px_rgba(0,0,0,.35)] flex items-center justify-center text-[38px] mx-auto mb-[14px] relative overflow-hidden';

const SECTION = 'bg-white rounded-[20px] p-[18px] shadow-[0_8px_28px_rgba(10,22,40,.08)] border border-[rgba(10,22,40,.04)] mb-[14px]';
const SEC_TITLE = 'text-[12.5px] font-black text-[#023e8a] mb-[15px] flex items-center gap-[8px]';
const PSN = 'w-[22px] h-[22px] rounded-[7px] bg-[linear-gradient(135deg,#0077b6,#00b4d8)] text-white text-[11px] flex items-center justify-center shrink-0 font-black';
const INFO_BOX = 'bg-[linear-gradient(135deg,#f8fafc,#eef2f9)] border-[1.5px] border-[#e4ecf6] rounded-[13px] px-[15px] py-[13px] mb-[10px]';
const INFO_BOX_LAST = 'bg-[linear-gradient(135deg,#f8fafc,#eef2f9)] border-[1.5px] border-[#e4ecf6] rounded-[13px] px-[15px] py-[13px] mb-0';
const INFO_LABEL = 'text-[10px] text-[#94a3b8] font-extrabold mb-[5px] flex items-center gap-[4px]';
const INFO_VALUE = 'text-[15px] font-black text-[#1e293b]';
const INFO_NOTE = 'text-[10px] text-[#94a3b8] mt-[5px]';
const INPUT_LABEL = 'text-[11px] font-extrabold text-[#475569] mb-[6px] block';
const INPUT = 'w-full px-[15px] py-[13px] font-semibold';

const SAVE_BTN =
  'relative overflow-hidden bg-transparent bg-[linear-gradient(135deg,#0a1628,#023e8a_45%,#0077b6)] text-white border border-[rgba(201,168,76,.35)] p-[15px] w-full rounded-[15px] font-extrabold text-[14.5px] cursor-pointer font-[Cairo,sans-serif] shadow-[0_8px_22px_rgba(2,62,138,.28)] flex items-center justify-center gap-[8px] hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(2,62,138,.38)]';

const LOGOUT_BTN =
  'bg-[#fff0f0] text-[#dc2626] border-[1.5px] border-[#fecaca] p-[14px] w-full rounded-[15px] font-[Cairo,sans-serif] font-extrabold text-[14px] cursor-pointer flex items-center justify-center gap-[8px] hover:bg-[#fee2e2]';

const DELETE_BTN =
  'bg-[#fff0f0] text-[#dc2626] border-2 border-[#fecaca] p-[12px] w-full rounded-[14px] font-[Cairo,sans-serif] font-extrabold text-[13px] cursor-pointer mt-[12px]';

const PROMO =
  'relative overflow-hidden bg-[linear-gradient(135deg,#0a1628_0%,#14243f_55%,#1a3a6e_100%)] rounded-[18px] px-[16px] py-[18px] cursor-pointer shadow-[0_8px_28px_rgba(10,22,40,.32),0_0_0_1px_rgba(201,168,76,.28)] mb-[14px] hover:-translate-y-[2px] hover:shadow-[0_12px_34px_rgba(10,22,40,.42),0_0_0_1px_rgba(201,168,76,.45)] ' +
  "before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[2px] before:bg-[linear-gradient(90deg,transparent,#c9a84c,#e8d08a,#c9a84c,transparent)] " +
  "after:content-[''] after:absolute after:-bottom-[20px] after:-left-[20px] after:w-[100px] after:h-[100px] after:bg-[radial-gradient(circle,rgba(201,168,76,.14)_0%,transparent_70%)] after:pointer-events-none";

const LINK_BTN =
  'flex-1 text-center no-underline bg-white border-[1.5px] border-[#e6ebf5] rounded-[14px] px-[8px] py-[12px] text-[12px] font-extrabold text-[#023e8a]';

export default function SAccount({ active }: { active?: boolean }) {
  const { loadAccountScreen } = useApp();
  useEffect(() => { if (active) loadAccountScreen(); }, [active, loadAccountScreen]);

  return (
    <div id="s-account" className={'screen fullpage' + (active ? ' active' : '')}>
      <button className={BACK} onClick={(e) => act("go('home')")(e)}>← رجوع</button>

      <div id="acc-user-header" className={HEADER}>
        <div className="absolute -bottom-[70px] -left-[40px] w-[180px] h-[180px] bg-[radial-gradient(circle,rgba(0,119,182,.28)_0%,transparent_70%)] pointer-events-none" />
        <div className="text-center relative">
          <div className={AVATAR}>👤</div>
          <div className="text-[18px] font-black text-white mb-[5px] tracking-[.2px]" id="acc-display-phone">—</div>
          <div className="inline-flex items-center gap-[5px] bg-[rgba(255,255,255,.1)] border border-[rgba(201,168,76,.4)] rounded-[50px] px-[15px] py-[5px] text-[11.5px] text-[#e8d08a] font-extrabold backdrop-blur-[4px]">✓ مستخدم مسجّل</div>
        </div>
      </div>

      <div className="px-[14px] pb-[20px]">

        <div className={SECTION}>
          <div className={SEC_TITLE}><span className={PSN}>📋</span>بيانات حسابك</div>

          <div className={INFO_BOX}>
            <div className={INFO_LABEL}>📱 رقم الهاتف المسجّل</div>
            <div className={INFO_VALUE + ' [direction:ltr] text-right'} id="acc-phone-display">—</div>
          </div>

          <div className={INFO_BOX_LAST}>
            <div className={INFO_LABEL}>🔒 كلمة المرور</div>
            <div className="text-[18px] text-[#1e293b] tracking-[3px]">••••••</div>
            <div className={INFO_NOTE}>كلمة المرور محفوظة بشكل مشفّر لحماية حسابك</div>
          </div>
        </div>

        <div className={SECTION}>
          <div className={SEC_TITLE}><span className={PSN}>🔑</span>تغيير كلمة المرور</div>

          <div className="mb-[10px]">
            <label className={INPUT_LABEL}>كلمة المرور الجديدة</label>
            <input type="password" id="acc-new-pass" className={INPUT} placeholder="أدخل كلمة مرور جديدة" maxLength={20} />
          </div>
          <div className="mb-[14px]">
            <label className={INPUT_LABEL}>تأكيد كلمة المرور</label>
            <input type="password" id="acc-confirm-pass" className={INPUT} placeholder="أعد إدخال كلمة المرور" maxLength={20} />
          </div>
          <button className={SAVE_BTN} onClick={(e) => act('changeUserPassword()')(e)}>
            💾 حفظ كلمة المرور الجديدة
          </button>
        </div>

        <div className={PROMO} onClick={(e) => act("go('register')")(e)}>
          <div className="flex items-center gap-[14px] relative">
            <div className="w-[54px] h-[54px] rounded-[14px] bg-[linear-gradient(145deg,#c9a84c,#e8c86a,#a8893c)] flex items-center justify-center text-[26px] shadow-[0_4px_14px_rgba(201,168,76,.4)] shrink-0">🏢</div>
            <div className="flex-1">
              <div className="text-[14px] font-black text-white mb-[4px]">أنشئ حساب لترويج عقاراتك</div>
              <div className="text-[11px] text-[rgba(201,168,76,.9)] font-bold">سمسار أو مالك — أعلن عقاراتك مجاناً ✨</div>
            </div>
            <div className="bg-[rgba(201,168,76,.18)] border border-[rgba(201,168,76,.35)] w-[34px] h-[34px] rounded-[10px] flex items-center justify-center text-[18px] text-[#c9a84c] shrink-0">‹</div>
          </div>
        </div>

        <div className="flex gap-[10px] mx-0 my-[6px] mb-[12px]">
          <a href="privacy.html" target="_blank" rel="noopener" className={LINK_BTN}>🔒 سياسة الخصوصية</a>
          <a href="terms.html" target="_blank" rel="noopener" className={LINK_BTN}>📄 شروط الاستخدام</a>
        </div>

        <button className={LOGOUT_BTN} onClick={(e) => act('showUserMenu()')(e)}>
          🚪 تسجيل الخروج
        </button>

        <button className={DELETE_BTN} onClick={(e) => act('deleteMyAccount()')(e)}>
          🗑️ حذف الحساب نهائياً
        </button>
      </div>
    </div>
  );
}
