/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';

export default function SAccount({ active }: { active?: boolean }) {
  const { loadAccountScreen } = useApp();
  useEffect(() => { if (active) loadAccountScreen(); }, [active, loadAccountScreen]);

  return (
<div id="s-account" className={'screen' + (active ? ' active' : '')}>
    <button className="back-btn" onClick={(e) => act('go(\'home\')')(e)}>← رجوع</button>

    
    <div id="acc-user-header" className="profile-header">
      <div className="profile-header-glow2"></div>
      <div style={{textAlign: 'center', position: 'relative'}}>
        <div className="profile-avatar">👤</div>
        <div className="profile-name" id="acc-display-phone">—</div>
        <div className="profile-badge">✓ مستخدم مسجّل</div>
      </div>
    </div>

    <div style={{padding: '0 14px 20px'}}>

      
      <div className="profile-section">
        <div className="profile-section-title"><span className="psn">📋</span>بيانات حسابك</div>

        
        <div className="profile-info-box">
          <div className="profile-info-label">📱 رقم الهاتف المسجّل</div>
          <div className="profile-info-value" style={{direction: 'ltr', textAlign: 'right'}} id="acc-phone-display">—</div>
        </div>

      
        <div className="profile-info-box" style={{marginBottom: '0'}}>
          <div className="profile-info-label">🔒 كلمة المرور</div>
          <div style={{fontSize: '18px', color: '#1e293b', letterSpacing: '3px'}}>••••••</div>
          <div className="profile-info-note">كلمة المرور محفوظة بشكل مشفّر لحماية حسابك</div>
        </div>
      </div>

      
      <div className="profile-section">
        <div className="profile-section-title"><span className="psn">🔑</span>تغيير كلمة المرور</div>

        <div style={{marginBottom: '10px'}}>
          <label className="profile-input-label">كلمة المرور الجديدة</label>
          <input type="password" id="acc-new-pass" className="profile-input" placeholder="أدخل كلمة مرور جديدة" maxLength={20} />
        </div>
        <div style={{marginBottom: '14px'}}>
          <label className="profile-input-label">تأكيد كلمة المرور</label>
          <input type="password" id="acc-confirm-pass" className="profile-input" placeholder="أعد إدخال كلمة المرور" maxLength={20} />
        </div>
        <button className="profile-save-btn" onClick={(e) => act('changeUserPassword()')(e)}>
          💾 حفظ كلمة المرور الجديدة
        </button>
      </div>

      
      <div className="profile-promo-banner" onClick={(e) => act('go(\'register\')')(e)}>
        <div style={{display: 'flex', alignItems: 'center', gap: '14px', position: 'relative'}}>
          <div style={{width: '54px', height: '54px', borderRadius: '14px', background: 'linear-gradient(145deg,#c9a84c,#e8c86a,#a8893c)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', boxShadow: '0 4px 14px rgba(201,168,76,.4)', flexShrink: '0'}}>🏢</div>
          <div style={{flex: '1'}}>
            <div style={{fontSize: '14px', fontWeight: '900', color: 'white', marginBottom: '4px'}}>أنشئ حساب لترويج عقاراتك</div>
            <div style={{fontSize: '11px', color: 'rgba(201,168,76,.9)', fontWeight: '700'}}>سمسار أو مالك — أعلن عقاراتك مجاناً ✨</div>
          </div>
          <div style={{background: 'rgba(201,168,76,.18)', border: '1px solid rgba(201,168,76,.35)', width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#c9a84c', flexShrink: '0'}}>‹</div>
        </div>
      </div>

      
      <div style={{display: 'flex', gap: '10px', margin: '6px 0 12px'}}>
        <a href="privacy.html" target="_blank" rel="noopener" style={{flex: '1', textAlign: 'center', textDecoration: 'none', background: '#fff', border: '1.5px solid #e6ebf5', borderRadius: '14px', padding: '12px 8px', fontSize: '12px', fontWeight: '800', color: '#023e8a'}}>🔒 سياسة الخصوصية</a>
        <a href="terms.html" target="_blank" rel="noopener" style={{flex: '1', textAlign: 'center', textDecoration: 'none', background: '#fff', border: '1.5px solid #e6ebf5', borderRadius: '14px', padding: '12px 8px', fontSize: '12px', fontWeight: '800', color: '#023e8a'}}>📄 شروط الاستخدام</a>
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
