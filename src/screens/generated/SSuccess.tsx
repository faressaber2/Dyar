/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';
import { PROP_ICON, PROP_LABEL, escapeHTML } from '../../lib/ads';
import { deleteAdFromSB, loadDB, saveDB } from '../../lib/storage';

export default function SSuccess({ active }: { active?: boolean }) {
  const { db, toast, confirm, refreshDB } = useApp();
  const ad: any = (db.pending || [])[0] || null;
  async function removeAd(id: string) {
    const ok = await confirm({ icon: '\u{1F5D1}\u{FE0F}', title: '\u062d\u0630\u0641 \u0627\u0644\u0625\u0639\u0644\u0627\u0646', msg: '\u0647\u0644 \u062a\u0631\u064a\u062f \u062d\u0630\u0641 \u0647\u0630\u0627 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u061f', okText: '\u062d\u0630\u0641', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)' });
    if (!ok) return;
    const next = loadDB();
    next.pending = (next.pending || []).filter((a) => a.id !== id);
    saveDB(next);
    deleteAdFromSB(id).catch(() => {});
    await refreshDB(true);
  }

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

          <div id="success-ad-preview" className="bp-ad-preview">
          {ad ? (
            <div className="bp-ad-mini">
              {ad.photos && ad.photos.length
                ? <img className="bp-ad-mini-img" src={ad.photos[0]} />
                : <div className="bp-ad-mini-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{PROP_ICON[ad.propType] || '\u{1F3E0}'}</div>}
              <div className="bp-ad-mini-body">
                <div className="bp-ad-mini-title">{(PROP_LABEL[ad.propType] || '\u0639\u0642\u0627\u0631') + ' \u0641\u064a ' + escapeHTML(ad.region)}</div>
                <div className="bp-ad-mini-loc">\u{1F4CD} {escapeHTML(ad.region)} · {escapeHTML(ad.submittedAt)}</div>
                <div className="bp-ad-mini-price">{Number(ad.price).toLocaleString('ar-EG')} \u062c.\u0645</div>
              </div>
              <button className="bp-ad-mini-del" onClick={() => removeAd(ad.id)} title="delete">\u{1F5D1}\u{FE0F}</button>
            </div>
          ) : null}
        </div>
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
