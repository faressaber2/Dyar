/* شاشة حساب المعلن — محوّلة إلى Tailwind. القيم من قواعد style.css (profile-*) بعد الـ cascade.
   أصناف الحالة (tog-btn / on) سايبها زي ما هي لأن JS بيقلّب عليها. */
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
const INFO_LABEL = 'text-[10px] text-[#94a3b8] font-extrabold mb-[5px] flex items-center gap-[4px]';
const INFO_VALUE = 'text-[15px] font-black text-[#1e293b]';
const INFO_NOTE = 'text-[10px] text-[#94a3b8] mt-[5px]';
const INPUT_LABEL = 'text-[11px] font-extrabold text-[#475569] mb-[6px] block';

/* الحقول: في الأصل .profile-input مش !important، فالقاعدة العامة input,select,textarea (!important)
   هي اللي كانت بتغلب — يعني الإطار واللون ونصف القطر وحجم الخط كلهم من القاعدة العامة.
   فبناخد من .profile-input الحشو والعرض بس، ونسيب الباقي للقاعدة العامة زي الأصل بالظبط. */
const INPUT = 'w-full px-[15px] py-[13px] font-semibold';

const SAVE_BTN =
  'relative overflow-hidden bg-transparent bg-[linear-gradient(135deg,#0a1628,#023e8a_45%,#0077b6)] text-white border border-[rgba(201,168,76,.35)] p-[15px] w-full rounded-[15px] font-extrabold text-[14.5px] cursor-pointer font-[Cairo,sans-serif] shadow-[0_8px_22px_rgba(2,62,138,.28)] flex items-center justify-center gap-[8px] hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(2,62,138,.38)]';

const LOGOUT_BTN =
  'bg-[#fff0f0] text-[#dc2626] border-[1.5px] border-[#fecaca] p-[14px] w-full rounded-[15px] font-[Cairo,sans-serif] font-extrabold text-[14px] cursor-pointer flex items-center justify-center gap-[8px] hover:bg-[#fee2e2]';

const DELETE_BTN =
  'bg-[#fff0f0] text-[#dc2626] border-2 border-[#fecaca] p-[12px] w-full rounded-[14px] font-[Cairo,sans-serif] font-extrabold text-[13px] cursor-pointer mt-[12px]';

export default function SBrokerAccount({ active }: { active?: boolean }) {
  const { loadBrokerAccountScreen } = useApp();
  useEffect(() => { if (active) loadBrokerAccountScreen(); }, [active, loadBrokerAccountScreen]);

  return (
    <div id="s-broker-account" className={'screen' + (active ? ' active' : '')}>
      <button className={BACK} onClick={(e) => act("go('home')")(e)}>← رجوع</button>

      <div id="bac-header" className={HEADER}>
        <div className="absolute -bottom-[70px] -left-[40px] w-[180px] h-[180px] bg-[radial-gradient(circle,rgba(0,119,182,.28)_0%,transparent_70%)] pointer-events-none" />
        <div className="text-center relative">
          <div id="bac-avatar" className={AVATAR} onClick={(e) => act("document.getElementById('bac-photo-input').click()")(e)} style={{ cursor: 'pointer' }}>
            <span id="bac-avatar-icon">👤</span>
            <img id="bac-avatar-img" src="" className="w-full h-full object-cover absolute top-0 left-0" style={{ display: 'none' }} />
            <div className="absolute bottom-0 left-0 right-0 bg-[rgba(0,0,0,.45)] text-[11px] text-white text-center py-[3px]">✏️</div>
          </div>
          <input type="file" id="bac-photo-input" accept="image/*" style={{ display: 'none' }} onChange={(e) => act('handleBacPhoto(this)')(e)} />
          <div className="text-[18px] font-black text-white mb-[5px] tracking-[.2px]" id="bac-name-display">—</div>
          <div className="text-[13px] text-[rgba(255,255,255,.65)] mb-[10px]" id="bac-phone-display">—</div>
          <div id="bac-type-badge" className="inline-flex items-center gap-[5px] bg-[rgba(255,255,255,.1)] border border-[rgba(201,168,76,.4)] rounded-[50px] px-[15px] py-[5px] text-[11.5px] text-[#e8d08a] font-extrabold backdrop-blur-[4px]" />
        </div>
      </div>

      <div className="px-[14px] pb-[100px]">

        <div className={SECTION}>
          <div className={SEC_TITLE}><span className={PSN}>1</span>نوع الحساب</div>
          <div className="grid grid-cols-2 gap-[12px] mb-[10px]">
            <button className="tog-btn" id="bac-type-broker" onClick={(e) => act("bacSelectType('سمسار')")(e)}>
              <span className="ticon">🤝</span>سمسار
            </button>
            <button className="tog-btn" id="bac-type-owner" onClick={(e) => act("bacSelectType('مالك')")(e)}>
              <span className="ticon">🏠</span>مالك
            </button>
          </div>
          <div className="grid grid-cols-1">
            <button className="tog-btn" id="bac-type-company" onClick={(e) => act("bacSelectType('شركة تسويق عقاري')")(e)} style={{ maxWidth: '280px', margin: '0 auto', width: '100%' }}>
              <span className="ticon">🏢</span>شركة تسويق عقاري
            </button>
          </div>
        </div>

        <div className={SECTION}>
          <div className={SEC_TITLE}><span className={PSN}>2</span>بياناتك الشخصية</div>

          <div className="mb-[16px]">
            <label id="bac-name-label" className="text-[#080f1e]">اسمك الكامل</label>
            <input type="text" id="bac-name" placeholder="مثلاً: أحمد محمد" />
          </div>
          <div className="mb-[16px]">
            <label className="text-[#080f1e]">رقم الواتساب</label>
            <input type="tel" id="bac-wa-phone" placeholder="010xxxxxxxx" maxLength={11} />
          </div>

          <button className={SAVE_BTN} onClick={(e) => act('bacSaveProfile()')(e)} style={{ marginTop: '8px' }}>
            ✅ حفظ بيانات الملف
          </button>
        </div>

        <div className={SECTION}>
          <div className={SEC_TITLE}><span className={PSN}>3</span>بيانات حساب الدخول</div>

          <div className={INFO_BOX}>
            <div className={INFO_LABEL}>📱 رقم الهاتف المسجّل</div>
            <div className={INFO_VALUE + ' [direction:ltr] text-right'} id="bac-login-phone">—</div>
          </div>
          <div className={INFO_BOX}>
            <div className={INFO_LABEL}>🔒 كلمة المرور</div>
            <div className="text-[18px] text-[#1e293b] tracking-[3px]">••••••</div>
            <div className={INFO_NOTE}>كلمة المرور محفوظة بشكل مشفّر</div>
          </div>

          <div className="mb-[10px]">
            <label className={INPUT_LABEL}>كلمة المرور الجديدة</label>
            <input type="password" id="bac-new-pass" className={INPUT} placeholder="أدخل كلمة مرور جديدة" maxLength={20} />
          </div>
          <div className="mb-[14px]">
            <label className={INPUT_LABEL}>تأكيد كلمة المرور</label>
            <input type="password" id="bac-confirm-pass" className={INPUT} placeholder="أعد إدخال كلمة المرور" maxLength={20} />
          </div>
          <button className={SAVE_BTN} onClick={(e) => act('bacChangePassword()')(e)}>
            💾 حفظ كلمة المرور الجديدة
          </button>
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
