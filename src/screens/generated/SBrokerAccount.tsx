/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';

export default function SBrokerAccount({ active }: { active?: boolean }) {
  const { loadBrokerAccountScreen } = useApp();
  useEffect(() => { if (active) loadBrokerAccountScreen(); }, [active, loadBrokerAccountScreen]);

  return (
<div id="s-broker-account" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>

    
    <div id="bac-header" className="profile-header">
      <div className="profile-header-glow2"></div>
      <div style={{textAlign: 'center', position: 'relative'}}>
        <div id="bac-avatar" className="profile-avatar" onClick={(e) => act('document.getElementById(\'bac-photo-input\').click()')(e)} style={{cursor: 'pointer'}}>
          <span id="bac-avatar-icon">👤</span>
          <img id="bac-avatar-img" src="" style={{display: 'none', width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: '0', left: '0'}} />
          <div style={{position: 'absolute', bottom: '0', left: '0', right: '0', background: 'rgba(0,0,0,.45)', fontSize: '11px', color: 'white', textAlign: 'center', padding: '3px 0'}}>✏️</div>
        </div>
        <input type="file" id="bac-photo-input" accept="image/*" style={{display: 'none'}} onChange={(e) => act('handleBacPhoto(this)')(e)} />
        <div className="profile-name" id="bac-name-display">—</div>
        <div style={{fontSize: '13px', color: 'rgba(255,255,255,.65)', marginBottom: '10px'}} id="bac-phone-display">—</div>
        <div id="bac-type-badge" className="profile-badge"></div>
      </div>
    </div>

    <div style={{padding: '0 14px 100px'}}>

      
      <div className="profile-section">
        <div className="profile-section-title"><span className="psn">1</span>نوع الحساب</div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px'}}>
          <button className="tog-btn" id="bac-type-broker" onClick={(e) => act('bacSelectType(\'سمسار\')')(e)}>
            <span className="ticon">🤝</span>سمسار
          </button>
          <button className="tog-btn" id="bac-type-owner" onClick={(e) => act('bacSelectType(\'مالك\')')(e)}>
            <span className="ticon">🏠</span>مالك
          </button>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr'}}>
          <button className="tog-btn" id="bac-type-company" onClick={(e) => act('bacSelectType(\'شركة تسويق عقاري\')')(e)} style={{maxWidth: '280px', margin: '0 auto', width: '100%'}}>
            <span className="ticon">🏢</span>شركة تسويق عقاري
          </button>
        </div>
      </div>

      
      <div className="profile-section">
        <div className="profile-section-title"><span className="psn">2</span>بياناتك الشخصية</div>

        <div className="f-group">
          <label id="bac-name-label">اسمك الكامل</label>
          <input type="text" id="bac-name" placeholder="مثلاً: أحمد محمد" />
        </div>
        <div className="f-group">
          <label>رقم الواتساب</label>
          <input type="tel" id="bac-wa-phone" placeholder="010xxxxxxxx" maxLength={11} />
        </div>

        <button className="profile-save-btn" onClick={(e) => act('bacSaveProfile()')(e)} style={{marginTop: '8px'}}>
          ✅ حفظ بيانات الملف
        </button>
      </div>

      
      <div className="profile-section">
        <div className="profile-section-title"><span className="psn">3</span>بيانات حساب الدخول</div>

        <div className="profile-info-box">
          <div className="profile-info-label">📱 رقم الهاتف المسجّل</div>
          <div className="profile-info-value" style={{direction: 'ltr', textAlign: 'right'}} id="bac-login-phone">—</div>
        </div>
        <div className="profile-info-box">
          <div className="profile-info-label">🔒 كلمة المرور</div>
          <div style={{fontSize: '18px', color: '#1e293b', letterSpacing: '3px'}}>••••••</div>
          <div className="profile-info-note">كلمة المرور محفوظة بشكل مشفّر</div>
        </div>

        <div style={{marginBottom: '10px'}}>
          <label className="profile-input-label">كلمة المرور الجديدة</label>
          <input type="password" id="bac-new-pass" className="profile-input" placeholder="أدخل كلمة مرور جديدة" maxLength={20} />
        </div>
        <div style={{marginBottom: '14px'}}>
          <label className="profile-input-label">تأكيد كلمة المرور</label>
          <input type="password" id="bac-confirm-pass" className="profile-input" placeholder="أعد إدخال كلمة المرور" maxLength={20} />
        </div>
        <button className="profile-save-btn" onClick={(e) => act('bacChangePassword()')(e)}>
          💾 حفظ كلمة المرور الجديدة
        </button>
      </div>

      
      <button className="profile-logout-btn" onClick={(e) => act('showUserMenu()')(e)}>
        🚪 تسجيل الخروج
      </button>

      
      <button className="delete-account-btn" onClick={(e) => act('deleteMyAccount()')(e)}>
        🗑️ حذف الحساب نهائياً
      </button>
    </div>
  </div>
  );
}
