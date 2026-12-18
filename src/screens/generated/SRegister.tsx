/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';

export default function SRegister({ active }: { active?: boolean }) {
  const { loadRegisterForm } = useApp();
  useEffect(() => { if (active) loadRegisterForm(); }, [active, loadRegisterForm]);

  return (
<div id="s-register" className={"screen reg-screen" + (active ? " active" : "")}>
    <button className="back-btn" onClick={(e) => act('go(\'account\')')(e)}>← رجوع</button>

    <div className="reg-hero">
      <div className="reg-hero-icon">🏢</div>
      <div className="sec-title">أنشئ حسابك</div>
      <div className="sec-sub">سجّل بياناتك لترويج عقاراتك بسهولة</div>
    </div>

    
    <div className="reg-card">
      <div className="reg-card-label"><span className="reg-step-num">١</span>نوع الحساب</div>
      <div className="reg-type-grid">
        <button className="reg-type-btn" id="acc-broker" onClick={(e) => act('selectAccountType(\'سمسار\')')(e)}>
          <span className="reg-type-icon">🤝</span>
          <span className="reg-type-name">سمسار</span>
        </button>
        <button className="reg-type-btn" id="acc-owner" onClick={(e) => act('selectAccountType(\'مالك\')')(e)}>
          <span className="reg-type-icon">🏠</span>
          <span className="reg-type-name">مالك</span>
        </button>
      </div>
      <button className="reg-type-btn reg-type-btn-wide" id="acc-company" onClick={(e) => act('selectAccountType(\'شركة تسويق عقاري\')')(e)}>
        <span className="reg-type-icon">🏬</span>
        <span className="reg-type-name">شركة تسويق عقاري</span>
      </button>
    </div>

    
    <div className="reg-card">
      <div className="reg-card-label"><span className="reg-step-num">٢</span>بياناتك الشخصية</div>

      
      <div className="reg-avatar-wrap">
        <div className="reg-avatar-ring">
          <div id="reg-avatar-preview" className="reg-avatar-preview" onClick={(e) => act('document.getElementById(\'reg-photo-input\').click()')(e)}>
            <span id="reg-avatar-icon" className="reg-avatar-icon">📷</span>
            <img id="reg-avatar-img" className="reg-avatar-img" src="" style={{display: 'none'}} />
          </div>
          <div className="reg-avatar-edit" onClick={(e) => act('document.getElementById(\'reg-photo-input\').click()')(e)}>✏️</div>
        </div>
        <input type="file" id="reg-photo-input" accept="image/*" style={{display: 'none'}} onChange={(e) => act('handleRegPhoto(this)')(e)} />
        <div className="reg-avatar-hint">اضغط لإضافة صورتك</div>
      </div>

      <div className="f-group reg-field">
        <label id="reg-name-label">اسمك الكامل</label>
        <input type="text" id="reg-name" className="reg-input" placeholder="مثلاً: أحمد محمد" />
      </div>
      <div className="f-group reg-field">
        <label>رقم الواتساب</label>
        <input type="tel" id="reg-phone" className="reg-input" placeholder="010xxxxxxxx" maxLength={11} />
      </div>

      <button className="reg-save-btn" onClick={(e) => act('saveProfile()')(e)}>
        <span>✅</span>حفظ الحساب والبدء
      </button>
      <button id="reg-logout-btn" className="reg-logout-btn" onClick={(e) => act('showUserMenu()')(e)} style={{display: 'none'}}>
        <span>🚪</span>تسجيل الخروج
      </button>
    </div>
  </div>
  );
}
