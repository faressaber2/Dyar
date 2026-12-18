/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';
import { renderSuccessAdPreview } from '../../lib/success';

export default function SSuccess({ active }: { active?: boolean }) {
  const { lastAd } = useApp();

  /* معاينة الإعلان في كعب البطاقة — نفس renderSuccessAdPreview في الأصل */
  useEffect(() => {
    if (active && lastAd) renderSuccessAdPreview(lastAd);
  }, [active, lastAd]);

  return (
<div id="s-success" className={'screen' + (active ? ' active' : '')} style={{padding: '0'}}>
    <div className="bp-wrap">

      
      <div className="bp-top">
        <div className="bp-top-icon">🛫</div>
        <div className="bp-top-title">إعلانك في الطريق</div>
        <div className="bp-top-sub">تابع رحلته لحد ما يظهر على المنصة</div>
      </div>

      
      <div className="bp-card" id="bp-card">
        
        <div className="bp-main">
          <div className="bp-row bp-row-route">
            <div className="bp-point">
              <div className="bp-point-label">من</div>
              <div className="bp-point-value">إعلانك</div>
            </div>
            <div className="bp-route-line">
              <span className="bp-plane">✈️</span>
            </div>
            <div className="bp-point bp-point-end">
              <div className="bp-point-label">إلى</div>
              <div className="bp-point-value">منصة ديار</div>
            </div>
          </div>

          <div id="success-ad-preview" className="bp-ad-preview"></div>
        </div>

        
        <div className="bp-perforation">
          <span className="bp-notch bp-notch-r"></span>
          <span className="bp-notch bp-notch-l"></span>
        </div>

        
        <div className="bp-stub">
          <div className="bp-stub-code-label">رقم المتابعة</div>
          <div className="bp-stub-code" id="bp-ad-code">⏳ جاري توليد الكود...</div>
          <div className="bp-stub-barcode"></div>
          <div className="bp-stub-status">
            <span className="bp-stub-dot"></span> قيد المراجعة
          </div>
        </div>
      </div>

      
      <div className="bp-timeline">
        <div className="bp-tl-step bp-tl-done">
          <div className="bp-tl-dot">✓</div>
          <div className="bp-tl-label">تم الاستلام</div>
        </div>
        <div className="bp-tl-connector bp-tl-connector-active"></div>
        <div className="bp-tl-step bp-tl-active">
          <div className="bp-tl-dot"><span className="bp-tl-pulse"></span>2</div>
          <div className="bp-tl-label">قيد المراجعة</div>
        </div>
        <div className="bp-tl-connector"></div>
        <div className="bp-tl-step">
          <div className="bp-tl-dot">3</div>
          <div className="bp-tl-label">منشور فعليًا</div>
        </div>
      </div>

      
      <div className="bp-actions">
        <button onClick={(e) => act('go(\'home\')')(e)} className="bp-btn bp-btn-ghost">
          <span>🏠</span> الرئيسية
        </button>
        <button onClick={(e) => act('go(\'myads\')')(e)} className="bp-btn bp-btn-gold">
          <span>📋</span> متابعة إعلاناتي
        </button>
      </div>

    </div>
  </div>
  );
}
