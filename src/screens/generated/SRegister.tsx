/* شاشة التسجيل — محوّلة إلى Tailwind. القيم من style.css (قواعد reg-*) بعد ترتيب الـ cascade.
   أصناف الحالة (reg-type-btn / on) سايبها زي ما هي لأن JS بيقلّب عليها. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';

const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';

const TITLE =
  'sec-title text-center text-[22px] font-black [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased]';
const SUB = 'text-[13px] text-[#3d4a5c] text-center mt-[5px] mb-[28px]';
const SUB_HERO = 'text-[13px] text-[#3d4a5c] text-center mt-[5px] mb-0';

const CARD = 'bg-[#fffefb] rounded-[22px] p-[22px_20px] shadow-[0_10px_34px_rgba(10,22,40,.08)] border border-[#ece5d3] mb-[18px] min-[480px]:p-[26px_24px]';
const CARD_LABEL = 'flex items-center gap-[10px] text-[14px] font-extrabold text-[#080f1e] mb-[16px] text-right';
const STEP_NUM =
  'w-[24px] h-[24px] rounded-[50%] shrink-0 bg-[linear-gradient(135deg,#c9a84c,#8a6a1a)] text-[#080f1e] flex items-center justify-center text-[12.5px] font-black';

const TYPE_BTN =
  'reg-type-btn px-[10px] py-[20px] rounded-[16px] border-2 border-[#eef1f6] bg-[#fbfcfe] cursor-pointer font-[Cairo,sans-serif] flex flex-col items-center gap-[8px]';
const TYPE_ICON = 'text-[28px] leading-none';
/* الصنف reg-type-name سايب لأن .reg-type-btn.on .reg-type-name بيغيّر اللون لما النوع يتحدد */
const TYPE_NAME = 'reg-type-name text-[13.5px] font-extrabold';

/* الحقول: style.css فيه قاعدة input,select,textarea بـ !important، فالأدوات لازم تكون !important كمان
   (نفس اللي كان .reg-input بيعمله) */
const INPUT =
  'border-2! border-[#eef1f6]! bg-[#fbfcfe]! focus:border-[#c9a84c]! focus:shadow-[0_0_0_4px_rgba(201,168,76,.15)]! focus:bg-[#fffefb]!';

export default function SRegister({ active }: { active?: boolean }) {
  const { loadRegisterForm } = useApp();
  useEffect(() => { if (active) loadRegisterForm(); }, [active, loadRegisterForm]);

  return (
    <div id="s-register" className={'screen pb-[40px]' + (active ? ' active' : '')}>
      <button className={BACK} onClick={(e) => act("go('account')")(e)}>← رجوع</button>

      <div className="text-center mb-[26px]">
        <div className="text-[46px] w-[88px] h-[88px] mx-auto mb-[14px] flex items-center justify-center rounded-[26px] bg-[radial-gradient(circle_at_35%_30%,#1a3a6e_0%,#080f1e_70%)] shadow-[0_14px_34px_rgba(10,22,40,.28),inset_0_0_0_1px_rgba(201,168,76,.35)]">🏢</div>
        <div className={TITLE + ' text-[#080f1e]'}>أنشئ حسابك</div>
        <div className={SUB_HERO}>سجّل بياناتك لترويج عقاراتك بسهولة</div>
      </div>

      <div className={CARD}>
        <div className={CARD_LABEL}><span className={STEP_NUM}>١</span>نوع الحساب</div>
        <div className="grid grid-cols-2 gap-[12px] mb-[12px]">
          <button className={TYPE_BTN} id="acc-broker" onClick={(e) => act("selectAccountType('سمسار')")(e)}>
            <span className={TYPE_ICON}>🤝</span>
            <span className={TYPE_NAME}>سمسار</span>
          </button>
          <button className={TYPE_BTN} id="acc-owner" onClick={(e) => act("selectAccountType('مالك')")(e)}>
            <span className={TYPE_ICON}>🏠</span>
            <span className={TYPE_NAME}>مالك</span>
          </button>
        </div>
        <button className={TYPE_BTN + ' w-full'} id="acc-company" onClick={(e) => act("selectAccountType('شركة تسويق عقاري')")(e)}>
          <span className={TYPE_ICON}>🏬</span>
          <span className={TYPE_NAME}>شركة تسويق عقاري</span>
        </button>
      </div>

      <div className={CARD}>
        <div className={CARD_LABEL}><span className={STEP_NUM}>٢</span>بياناتك الشخصية</div>

        <div className="text-center mb-[22px]">
          <div className="relative inline-block">
            <div id="reg-avatar-preview" className="w-[104px] h-[104px] rounded-[50%] bg-[linear-gradient(150deg,#1a3a6e_0%,#080f1e_100%)] flex items-center justify-center cursor-pointer overflow-hidden mx-auto shadow-[0_0_0_4px_#fff,0_0_0_6px_#c9a84c,0_12px_26px_rgba(10,22,40,.18)]" onClick={(e) => act("document.getElementById('reg-photo-input').click()")(e)}>
              <span id="reg-avatar-icon" className="text-[38px] opacity-90">📷</span>
              <img id="reg-avatar-img" className="w-full h-full object-cover" src="" style={{ display: 'none' }} />
            </div>
            <div className="absolute bottom-0 left-0 bg-[linear-gradient(135deg,#c9a84c,#8a6a1a)] text-[#080f1e] w-[30px] h-[30px] rounded-[50%] flex items-center justify-center text-[13px] cursor-pointer shadow-[0_3px_10px_rgba(0,0,0,.25)] border-2 border-white" onClick={(e) => act("document.getElementById('reg-photo-input').click()")(e)}>✏️</div>
          </div>
          <input type="file" id="reg-photo-input" accept="image/*" style={{ display: 'none' }} onChange={(e) => act('handleRegPhoto(this)')(e)} />
          <div className="text-[12px] text-[#5a6a8a] mt-[10px] font-semibold">اضغط لإضافة صورتك</div>
        </div>

        <div className="mb-[16px]">
          <label id="reg-name-label" className="text-[#080f1e]">اسمك الكامل</label>
          <input type="text" id="reg-name" className={INPUT} placeholder="مثلاً: أحمد محمد" />
        </div>
        <div className="mb-[16px]">
          <label className="text-[#080f1e]">رقم الواتساب</label>
          <input type="tel" id="reg-phone" className={INPUT} placeholder="010xxxxxxxx" maxLength={11} />
        </div>

        <button className="w-full mt-[10px] p-[18px] border-none rounded-[16px] bg-transparent bg-[linear-gradient(135deg,#1a3a6e,#080f1e)] border-0 border-white text-white font-[Cairo,sans-serif] font-extrabold text-[16px] cursor-pointer flex items-center justify-center gap-[10px] shadow-[0_14px_30px_rgba(10,22,40,.28),inset_0_0_0_1px_rgba(201,168,76,.4)]" onClick={(e) => act('saveProfile()')(e)}>
          <span>✅</span>حفظ الحساب والبدء
        </button>
        <button id="reg-logout-btn" className="w-full mt-[12px] p-[14px] rounded-[16px] bg-[#fff3f2] text-[#c0392b] border-[1.5px] border-[#f6c9c4] font-[Cairo,sans-serif] font-extrabold text-[14.5px] cursor-pointer flex items-center justify-center gap-[8px]" onClick={(e) => act('showUserMenu()')(e)} style={{ display: 'none' }}>
          <span>🚪</span>تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
