/* eslint-disable */
/* Generated from legacy/index.html — markup parity. */
import { useEffect, useState } from 'react';
import { act } from '../../legacy/bridge';
import { getSavedPhones } from '../../lib/storage';

/* النجوم المتحركة في خلفية شاشة الدخول — نفس عددها وتوزيعها العشوائي في التطبيق الأصلي (60 نجمة) */
const STARS = Array.from({ length: 60 }, () => ({
  left: Math.random() * 100 + '%',
  top: Math.random() * 100 + '%',
  opacity: Math.random() * 0.5 + 0.1,
  dur: 2 + Math.random() * 4 + 's',
  delay: Math.random() * 4 + 's',
}));

export default function OtpOverlay({ visible }: { visible?: boolean }) {
  /* الأرقام السابقة — نفس loadSavedPhones في الأصل: آخر 3 أرقام، وإخفاء الحاوية لو مفيش */
  const [savedPhones, setSavedPhones] = useState<string[]>([]);
  useEffect(() => { if (visible) setSavedPhones(getSavedPhones()); }, [visible]);

  /* نفس selectSavedPhone في الأصل */
  const selectSavedPhone = (phone: string) => {
    const ph = document.getElementById('otp-phone') as HTMLInputElement | null;
    if (ph) ph.value = phone;
    const pw = document.getElementById('otp-password') as HTMLInputElement | null;
    if (pw) { pw.focus(); pw.value = ''; }
  };

  return (
<div className="otp-overlay" id="otp-overlay" style={{display: visible ? 'flex' : 'none'}}>
  
  <div className="otp-stars" id="otp-stars-bg">
      {STARS.map((st, i) => <div key={i} className="otp-star" style={{left: st.left, top: st.top, opacity: st.opacity, animationDuration: st.dur, animationDelay: st.delay} as any} />)}
    </div>

  <div className="otp-box">
    <div className="otp-card">
      
      <div className="otp-brand">
        <div className="otp-brand-icon"><img src="icon-192.png" style={{width: '44px', height: '44px', objectFit: 'cover'}} /></div>
        <div>
          <div className="otp-brand-name diyar-brand" style={{letterSpacing: '4px'}}>✦ ديار ✦</div>
          <div className="otp-brand-sub">Matrouh Real Estate</div>
        </div>
      </div>

      
      <div className="otp-welcome" id="otp-welcome"><span>أهلاً بك</span><span>👋</span></div>
      <div className="otp-welcome-sub" id="otp-welcome-sub">سجّل دخولك برقم هاتفك<br />للوصول إلى أفضل عقارات مطروح</div>

      
      <div id="saved-phones-wrap" style={{display: savedPhones.length ? 'block' : 'none', marginBottom: '16px'}}>
        <div className="otp-divider"><span>أرقام سابقة</span></div>
        <div id="saved-phones-list">
          {savedPhones.map((p) => (
            <button className="saved-phone-btn" key={p} onClick={() => selectSavedPhone(p)}>
              <span>{p === '01040986955' ? p + ' 👑' : p}</span>
              <span style={{color: '#8a95a8', fontSize: '11px'}}>اختر</span>
            </button>
          ))}
        </div>
        <div className="otp-divider"><span>أو أدخل رقماً جديداً</span></div>
      </div>

      
      <div className="otp-input-wrap">
        <label className="otp-input-label">📱 رقم الهاتف</label>
        <input className="otp-input" type="tel" id="otp-phone" placeholder="01xxxxxxxxx" maxLength={11} onInput={(e) => act('this.value=this.value.replace(/[^0-9]/g,\'\')')(e)} onKeyDown={(e) => act('if(event.key===\'Enter\') document.getElementById(\'otp-password\').focus()')(e)} />
      </div>

      
      <div className="otp-input-wrap" style={{marginTop: '14px'}}>
        <label className="otp-input-label">🔒 كلمة المرور</label>
        <input className="otp-input" type="password" id="otp-password" placeholder="••••••••" onKeyDown={(e) => act('if(event.key===\'Enter\') loginWithPhone()')(e)} style={{letterSpacing: '2px'}} />
        <span className="otp-input-icon" onClick={(e) => act('togglePasswordVisible()')(e)} style={{cursor: 'pointer', pointerEvents: 'auto'}}>👁️</span>
      </div>
      <div id="otp-new-user-hint" style={{display: 'none', fontSize: '11px', color: '#0077b6', marginTop: '8px', textAlign: 'center', background: '#eff6ff', borderRadius: '10px', padding: '7px 10px', fontWeight: '700'}}>🆕 مستخدم جديد — كلمة المرور دي هتبقى بتاعتك</div>

      
      <div style={{textAlign: 'left', marginTop: '10px', marginBottom: '14px'}}>
        <button onClick={(e) => act('forgotPasswordWhatsApp()')(e)} style={{background: 'none', border: 'none', color: '#25d366', fontFamily: '\'Cairo\',sans-serif', fontSize: '12px', fontWeight: '800', cursor: 'pointer', padding: '4px 0', display: 'inline-flex', alignItems: 'center', gap: '4px'}}>🔑 نسيت كلمة المرور؟</button>
      </div>

      
      <button className="otp-btn" onClick={(e) => act('loginWithPhone()')(e)}>
        <span>دخول</span>
        <span>←</span>
      </button>

      <div className="otp-footer-note">🔒 بياناتك محمية ولن تُشارك مع أي جهة</div>

      
      <div style={{textAlign: 'center', marginTop: '14px', fontSize: '12px', fontWeight: '700'}}>
        <a href="privacy.html" target="_blank" rel="noopener" style={{color: '#0077b6', textDecoration: 'none'}}>سياسة الخصوصية</a>
        <span style={{color: '#c9d3e3', margin: '0 6px'}}>·</span>
        <a href="terms.html" target="_blank" rel="noopener" style={{color: '#0077b6', textDecoration: 'none'}}>شروط الاستخدام</a>
      </div>
      <button onClick={(e) => act('_guestBrowseStart()')(e)} style={{width: '100%', marginTop: '12px', background: 'none', border: '1.5px solid #dbe4f0', color: '#5a6a8a', fontFamily: '\'Cairo\',sans-serif', fontWeight: '800', fontSize: '13px', padding: '11px', borderRadius: '14px', cursor: 'pointer'}}>تصفح من غير حساب ←</button>
    </div>
  </div>
</div>
  );
}
