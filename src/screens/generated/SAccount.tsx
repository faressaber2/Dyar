/* شاشة حساب المستخدم — إعادة تصميم بطلب فارس (١٩ ديسمبر ٢٠٢٦): «شكلها معفن»
   نفس الهوية (كحلي + ذهبي) ونفس السطح الكريمي، بس هيدر مدمج وصفوف إعدادات بدل الكروت الكبيرة.
   الاتصال بالمنطق زي ما هو: نفس الـids ونفس دوال act. */
import { useEffect, useState } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';

/* صف إعداد: أيقونة في مربع صغير + عنوان + سهم */
const ROW =
  'acct-row flex items-center gap-[12px] w-full text-right bg-transparent border-0 cursor-pointer px-[16px] py-[14px] font-[Cairo,sans-serif] ' +
  'text-[14px] font-extrabold text-[#12233f] transition-colors duration-200 active:bg-[#f7f4ec]';
const ROW_ICON =
  'acct-icon w-[36px] h-[36px] rounded-[11px] flex items-center justify-center text-[17px] shrink-0 ' +
  'bg-[linear-gradient(135deg,#f4efe2,#eae3d2)] border border-[rgba(201,168,76,.28)]';
const ROW_CHEVRON = 'acct-chev text-[18px] text-[#b9a97e] shrink-0 leading-none';
const DIVIDER = 'acct-div h-[1px] bg-[rgba(10,22,40,.06)] mx-[16px]';

const CARD = 'acct-card bg-white rounded-[18px] border border-[rgba(10,22,40,.05)] shadow-[0_6px_22px_rgba(10,22,40,.06)] overflow-hidden mb-[14px]';
const CARD_TITLE = 'acct-title text-[11px] font-black text-[#8a7a52] tracking-[.6px] px-[16px] pt-[14px] pb-[6px]';

const INPUT_LABEL = 'text-[11px] font-extrabold text-[#475569] mb-[6px] block';
const INPUT = 'w-full px-[15px] py-[13px] font-semibold';
const SAVE_BTN =
  'w-full bg-[linear-gradient(135deg,#0a1628,#023e8a_45%,#0077b6)] text-white border border-[rgba(201,168,76,.35)] ' +
  'p-[14px] rounded-[14px] font-extrabold text-[14px] cursor-pointer font-[Cairo,sans-serif] flex items-center justify-center gap-[8px]';

export default function SAccount({ active }: { active?: boolean }) {
  const { loadAccountScreen } = useApp();
  const [passOpen, setPassOpen] = useState(false);
  useEffect(() => { if (active) loadAccountScreen(); }, [active, loadAccountScreen]);

  return (
    <div id="s-account" className={'screen fullpage' + (active ? ' active' : '')}>
      <div className="pb-[20px]">

        {/* هيدر مدمج: صورة + رقم + حالة */}
        <div id="acc-header" className="acct-head flex items-center gap-[13px] bg-[linear-gradient(135deg,#0a1628_0%,#12294b_60%,#0d3a6e_100%)] rounded-[18px] px-[16px] py-[14px] mb-[14px] relative overflow-hidden">
          <div className="w-[52px] h-[52px] rounded-[50%] bg-[linear-gradient(135deg,#c9a84c,#e8d08a)] flex items-center justify-center text-[24px] shrink-0 border-2 border-[rgba(255,255,255,.14)]">👤</div>
          <div className="flex-1 min-w-0">
            <div className="text-[17px] font-black text-white [direction:ltr] text-right truncate" id="acc-display-phone">—</div>
            <div className="flex items-center gap-[6px] mt-[4px]">
              <span className="inline-flex items-center gap-[4px] bg-[rgba(255,255,255,.09)] border border-[rgba(201,168,76,.38)] rounded-[50px] px-[9px] py-[2px] text-[10.5px] text-[#e8d08a] font-extrabold">✓ مستخدم مسجّل</span>
              <span className="hidden" id="acc-phone-display">—</span>
            </div>
          </div>
          <button
            className="w-[40px] h-[40px] rounded-[12px] bg-[rgba(255,255,255,.08)] border border-[rgba(255,255,255,.14)] text-[17px] text-white cursor-pointer shrink-0"
            onClick={(e) => act("go('home')")(e)}
            aria-label="رجوع"
          >←</button>
        </div>

        {/* حسابي */}
        <div className={CARD}>
          <div className={CARD_TITLE}>حسابي</div>

          <button className={ROW} onClick={() => setPassOpen((v) => !v)} aria-expanded={passOpen}>
            <span className={ROW_ICON}>🔑</span>
            <span className="flex-1">تغيير كلمة المرور</span>
            <span className={ROW_CHEVRON} style={{ transform: passOpen ? 'rotate(-90deg)' : 'none', transition: 'transform var(--dur-2) var(--ease-out)' }}>‹</span>
          </button>

          {passOpen ? (
            <div className="px-[16px] pb-[16px] pt-[2px]">
              <div className="mb-[10px]">
                <label className={INPUT_LABEL}>كلمة المرور الجديدة</label>
                <input type="password" id="acc-new-pass" className={INPUT} placeholder="أدخل كلمة مرور جديدة" maxLength={20} />
              </div>
              <div className="mb-[12px]">
                <label className={INPUT_LABEL}>تأكيد كلمة المرور</label>
                <input type="password" id="acc-confirm-pass" className={INPUT} placeholder="أعد إدخال كلمة المرور" maxLength={20} />
              </div>
              <button className={SAVE_BTN} onClick={(e) => act('changeUserPassword()')(e)}>💾 حفظ كلمة المرور</button>
            </div>
          ) : null}

          <div className={DIVIDER} />

          <button className={ROW} onClick={(e) => act("go('favs')")(e)}>
            <span className={ROW_ICON}>❤️</span>
            <span className="flex-1">مفضلتي</span>
            <span className={ROW_CHEVRON}>‹</span>
          </button>

          <div className={DIVIDER} />

          <button className={ROW} onClick={(e) => act("go('myads')")(e)}>
            <span className={ROW_ICON}>📋</span>
            <span className="flex-1">إعلاناتي</span>
            <span className={ROW_CHEVRON}>‹</span>
          </button>

          <div className={DIVIDER} />

          <button className={ROW} onClick={(e) => act("go('register')")(e)}>
            <span className={ROW_ICON}>🏢</span>
            <span className="flex-1">أنشئ حساب لترويج عقاراتك<span className="block text-[11px] font-bold text-[#8a9ab8] mt-[2px]">سمسار أو مالك — أعلن مجاناً ✨</span></span>
            <span className={ROW_CHEVRON}>‹</span>
          </button>
        </div>

        {/* عن التطبيق */}
        <div className={CARD}>
          <div className={CARD_TITLE}>عن التطبيق</div>
          <a className={ROW + ' no-underline'} href="privacy.html" target="_blank" rel="noopener">
            <span className={ROW_ICON}>🔒</span>
            <span className="flex-1">سياسة الخصوصية</span>
            <span className={ROW_CHEVRON}>‹</span>
          </a>
          <div className={DIVIDER} />
          <a className={ROW + ' no-underline'} href="terms.html" target="_blank" rel="noopener">
            <span className={ROW_ICON}>📄</span>
            <span className="flex-1">شروط الاستخدام</span>
            <span className={ROW_CHEVRON}>‹</span>
          </a>
        </div>

        {/* الخروج والحذف */}
        <div className={CARD}>
          <button className={ROW} onClick={(e) => act('showUserMenu()')(e)}>
            <span className={ROW_ICON}>🚪</span>
            <span className="flex-1">تسجيل الخروج</span>
            <span className={ROW_CHEVRON}>‹</span>
          </button>
          <div className={DIVIDER} />
          <button className={ROW + ' !text-[#dc2626]'} onClick={(e) => act('deleteMyAccount()')(e)}>
            <span className={ROW_ICON}>🗑️</span>
            <span className="flex-1">حذف الحساب نهائياً</span>
            <span className={ROW_CHEVRON}>‹</span>
          </button>
        </div>

      </div>
    </div>
  );
}
