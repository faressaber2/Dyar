import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { arDigits, contactOwner, PROP_ICON, PROP_LABEL } from '../lib/ads';
import { getViews, incrementViews, pushRecentlyViewed } from '../lib/storage';
import { act } from '../legacy/bridge';

import { SERVICE_LABELS } from '../lib/pure/labels';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

/* مودال تفاصيل العقار — نفس markup وأصناف renderPropModal في app.js */
export default function PropModal() {
  const { propModalId, closePropModal, db, toast, user } = useApp();
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  /* سحب بالماوس (ديسكتوب) — نفس dragStart/dragMove/dragEnd في الأصل */
  const trackRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ active: false, dragging: false, startX: 0, startY: 0, dx: 0 });
  const justDragged = useRef(false);
  const idxRef = useRef(0);
  idxRef.current = idx;
  const ad = propModalId ? (db.approved || []).find((a) => a.id === propModalId) : null;

  useEffect(() => {
    if (!ad) { setOpen(false); return; }
    setIdx(0);
    incrementViews(ad.id);
    pushRecentlyViewed(ad.id, user?.phone);
    document.body.classList.add('prop-modal-open');
    const t = setTimeout(() => setOpen(true), 10);
    return () => { clearTimeout(t); document.body.classList.remove('prop-modal-open'); };
  }, [ad?.id]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!ad) return;
      const photos = ad.photos || [];
      if (e.key === 'ArrowLeft') setIdx((i) => Math.min(i + 1, photos.length - 1));
      else if (e.key === 'ArrowRight') setIdx((i) => Math.max(i - 1, 0));
      else if (e.key === 'Escape') closePropModal();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ad, closePropModal]);

  if (!ad) return <div className="prop-modal-overlay" id="prop-modal-overlay" style={{ display: 'none' }} />;

  const photos = ad.photos || [];
  const viewCount = getViews(ad.id);
  const pLabel = PROP_LABEL[ad.propType || ''] || 'عقار';
  const isNew = (() => {
    try {
      const t = new Date((ad as any).submitted_ts || (ad as any).submittedAt);
      return Date.now() - t.getTime() < 48 * 3600 * 1000 && !isNaN(t.getTime());
    } catch (e) { return false; }
  })();

  /* ══ سحب بالماوس — منقول من dragStart/dragMove/dragEnd في app.js ══
     مقاومة مطاطية عند الحافة (0.3)، عتبة تنقل 45px، حركة أفقية فقط، ومنع النقر اللي بعد السحب 300ms */
  function onMouseDown(e: React.MouseEvent) {
    if (photos.length < 2 || e.button !== 0) return;
    drag.current = { active: true, dragging: false, startX: e.clientX, startY: e.clientY, dx: 0 };
    document.addEventListener('mousemove', onDocMouseMove);
    document.addEventListener('mouseup', onDocMouseUp);
  }

  function onDocMouseMove(ev: MouseEvent) {
    const d = drag.current;
    if (!d.active) return;
    const rawDx = ev.clientX - d.startX;
    const dy = ev.clientY - d.startY;
    if (!d.dragging) {
      if (Math.abs(rawDx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(rawDx)) { d.active = false; cleanup(); return; }
      d.dragging = true;
      if (wrapRef.current) wrapRef.current.classList.add('modal-imgs-dragging');
    }
    if (ev.cancelable) ev.preventDefault();
    const i = idxRef.current || 0;
    const total = photos.length;
    const atEdge = (i === 0 && rawDx < 0) || (i === total - 1 && rawDx > 0);
    const visualDx = atEdge ? rawDx * 0.3 : rawDx;
    d.dx = atEdge ? 0 : rawDx;
    const track = trackRef.current;
    if (track) {
      const wrapWidth = (wrapRef.current && wrapRef.current.offsetWidth) || 1;
      track.style.transition = 'none';
      track.style.transform = 'translateX(' + (i * 100 + (visualDx / wrapWidth) * 100) + '%)';
    }
  }

  function onDocMouseUp() {
    const d = drag.current;
    if (!d.active) { cleanup(); return; }
    d.active = false;
    const track = trackRef.current;
    if (track) track.style.transition = '';
    if (wrapRef.current) wrapRef.current.classList.remove('modal-imgs-dragging');
    if (!d.dragging) { d.dx = 0; cleanup(); return; }
    d.dragging = false;
    const THRESHOLD = 45;
    const dx = d.dx;
    d.dx = 0;
    justDragged.current = true;
    setTimeout(() => { justDragged.current = false; }, 300);
    if (Math.abs(dx) > THRESHOLD) {
      if (dx > 0) setIdx((i) => Math.min(i + 1, photos.length - 1));
      else setIdx((i) => Math.max(i - 1, 0));
    } else if (track) {
      track.style.transform = 'translateX(' + (idxRef.current || 0) * 100 + '%)';
    }
    cleanup();
  }

  function cleanup() {
    document.removeEventListener('mousemove', onDocMouseMove);
    document.removeEventListener('mouseup', onDocMouseUp);
  }

  const details: { l: string; v: string }[] = [];
  if (ad.propType) details.push({ l: 'النوع', v: pLabel });
  if (ad.region) details.push({ l: 'المنطقة', v: '📍 ' + ad.region });
  if (ad.subRegion) details.push({ l: 'الحي', v: '📍 ' + ad.subRegion });
  if (ad.compoundName) details.push({ l: 'الكومباوند', v: '🏘️ ' + ad.compoundName });
  if (ad.size) details.push({ l: ['apt', 'house', 'chalet'].includes(ad.propType || '') ? 'الغرف' : 'المساحة', v: ['apt', 'house', 'chalet'].includes(ad.propType || '') ? '🛏 ' + ad.size + ' غرف' : '📐 ' + ad.size + ' م²' });
  if (ad.aptArea) details.push({ l: 'المساحة', v: '📐 ' + ad.aptArea + ' م²' });
  if ((ad as any).floor) details.push({ l: 'الدور', v: '🏢 ' + (ad as any).floor });
  if (ad.nearSea) details.push({ l: 'قرب البحر', v: '🌊 ' + ad.nearSea });
  if (ad.chaletPool) details.push({ l: 'حمام سباحة', v: '🏊 ' + ad.chaletPool });
  if (ad.finishVal) details.push({ l: 'التشطيب', v: '🎨 ' + ad.finishVal });
  if (ad.aptFurnish) details.push({ l: 'الفرش', v: '🛋 ' + ad.aptFurnish });
  if (ad.aptPayment) details.push({ l: 'الدفع', v: '💳 ' + ad.aptPayment });
  if (ad.shopPayment) details.push({ l: 'دفع المحل', v: '💳 ' + ad.shopPayment });
  if (ad.adCode) details.push({ l: 'كود الإعلان', v: '#' + ad.adCode });
  if (viewCount > 0) details.push({ l: 'المشاهدات', v: '👁️ ' + arDigits(viewCount) });
  if ((ad as any).submittedAt) details.push({ l: 'تاريخ النشر', v: '📅 ' + (ad as any).submittedAt });

  const bName = ad.ownerName || '—';
  const bType = (ad as any).brokerType || '';
  const bPhone = ad.phone || '';
  const bPhoto = (ad as any).brokerPhoto || '';

  return (
    <div
      className={'prop-modal-overlay' + (open ? ' open' : '')}
      id="prop-modal-overlay"
      style={{ display: 'flex' }}
      onClick={(e) => { if (e.target === e.currentTarget) closePropModal(); }}
    >
      <div className="prop-modal" id="prop-modal-content">
        {photos.length ? (
          <div
            className="prop-modal-imgs" id="modal-imgs-wrap"
            ref={wrapRef}
            onMouseDown={onMouseDown}
            onDragStart={(e) => e.preventDefault()}
            onClickCapture={(e) => { if (justDragged.current) { e.preventDefault(); e.stopPropagation(); } }}
            onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={(e) => {
              if (!touch.current) return;
              const dx = e.changedTouches[0].clientX - touch.current.x;
              const dy = e.changedTouches[0].clientY - touch.current.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                setIdx((i) => Math.max(0, Math.min(i + (dx < 0 ? 1 : -1), photos.length - 1)));
              }
              touch.current = null;
            }}
          >
            <div
              className="modal-slides-track" id="modal-slides-track"
              ref={trackRef}
              style={{ transform: `translateX(${idx * 100}%)` }}
            >
              {photos.map((url, i) => (
                <div className="modal-slide" data-idx={i} key={i}>
                  {/* سكيلتون بنفس مقاس الصورة لحد ما تتحمّل — مفيش وميض أبيض */}
                  <img
                    src={url}
                    alt={'صورة العقار ' + (i + 1)}
                    loading={i <= 1 ? 'eager' : 'lazy'}
                    className="pm-img"
                    onLoad={(e) => e.currentTarget.classList.add('pm-img-loaded')}
                    onError={(e) => e.currentTarget.classList.add('pm-img-loaded')}
                  />
                </div>
              ))}
            </div>
            {photos.length > 1 && (
              <>
                <button className="modal-nav-arrow modal-nav-prev" onClick={() => { if (justDragged.current) return; setIdx((i) => Math.min(i + 1, photos.length - 1)); }} aria-label="التالي">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                </button>
                <button className="modal-nav-arrow modal-nav-next" onClick={() => { if (justDragged.current) return; setIdx((i) => Math.max(i - 1, 0)); }} aria-label="السابق">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                </button>
              </>
            )}
            <button className="prop-modal-close" onClick={closePropModal}>✕</button>
            {photos.length > 1 && (
              <>
                <div className="prop-modal-imgs-count" id="modal-img-count">📷 {idx + 1} / {photos.length}</div>
                <div className="prop-modal-imgs-dots" id="modal-imgs-dots">
                  {photos.map((_, i) => <span key={i} className={'modal-imgs-dot' + (i === idx ? ' active' : '')} />)}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="prop-modal-imgs" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '72px', background: 'linear-gradient(135deg,#e8e2d4,#f5f2ea)' }}>
            <button className="prop-modal-close" onClick={closePropModal}>✕</button>
            {PROP_ICON[ad.propType || ''] || '🏠'}
          </div>
        )}

        {photos.length > 1 && (
          <div className="modal-thumbs-strip" id="modal-thumbs-strip">
            {photos.map((url, i) => (
              <div key={i} className={'modal-thumb-item' + (i === idx ? ' active' : '')} onClick={() => setIdx(i)}>
                <img src={url} loading="lazy" />
              </div>
            ))}
          </div>
        )}

        <div className="prop-modal-body">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
            <div style={{ flex: 1 }}>
              <div className="prop-modal-title">{pLabel + ' · ' + (ad.region || '')}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '6px' }}>
                {ad.dealType === 'sale'
                  ? <span className="prop-modal-badge pmb-sale">🔑 تمليك</span>
                  : <span className="prop-modal-badge pmb-rent">🗓️ {ad.rentType || 'إيجار'}</span>}
                {ad.featured ? <span className="prop-modal-badge pmb-feat">⭐ مميز</span> : null}
                {isNew ? <span className="prop-modal-badge pmb-new">✨ جديد</span> : null}
              </div>
            </div>
            <div style={{ textAlign: 'left', flexShrink: 0, background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: '12px', padding: '8px 12px' }}>
              <div style={{ fontSize: '10px', color: '#92400e', fontWeight: 700 }}>السعر</div>
              <div className="prop-modal-price" style={{ fontSize: '19px' }}>{Number(ad.price).toLocaleString('ar-EG')}</div>
              <div style={{ fontSize: '10px', color: '#8a9ab8', fontWeight: 600 }}>ج.م</div>
            </div>
          </div>

          <div className="prop-modal-actions">
            <button className="prop-action-wa" onClick={() => contactOwner(ad, toast)}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="18" height="18"><path d={WA_PATH} /></svg> واتساب
            </button>
            <button className="prop-action-call" onClick={() => { if (bPhone) window.open('tel:' + bPhone); }}>📞 اتصال</button>
          </div>

          <div className="prop-modal-section">
            <div className="prop-modal-section-title">المعلن</div>
            <div className="prop-broker-card" onClick={(e) => act(`openBrokerAds('${bPhone}','${encodeURIComponent(bName)}')`)(e)}>
              <div className="prop-broker-avatar">
                {bPhoto ? <img src={bPhoto} /> : (bType === 'سمسار' ? '🤝' : '🏠')}
              </div>
              <div className="prop-broker-info">
                <div className="prop-broker-name">{bName}</div>
                {bType ? <div className="prop-broker-type">{bType}</div> : null}
                {bPhone ? <div className="prop-broker-phone">📞 {bPhone}</div> : null}
              </div>
              <div style={{ color: 'rgba(255,255,255,.4)', fontSize: '20px' }}>‹</div>
            </div>
            <button className="prop-action-broker-ads" onClick={(e) => act(`openBrokerAds('${bPhone}','${encodeURIComponent(bName)}')`)(e)}>
              🏘️ عرض جميع عقارات {bName}
            </button>
          </div>

          <div className="prop-modal-section">
            <div className="prop-modal-section-title">تفاصيل العقار</div>
            <div className="prop-modal-grid">
              {details.map((d, i) => (
                <div className="prop-modal-item" key={i}>
                  <div className="prop-modal-item-label">{d.l}</div>
                  <div className="prop-modal-item-value">{d.v}</div>
                </div>
              ))}
            </div>
          </div>

          {ad.desc ? (
            <div className="prop-modal-section">
              <div className="prop-modal-section-title">الوصف</div>
              <div className="prop-modal-desc">{ad.desc}</div>
            </div>
          ) : null}

          {(ad as any).services && (ad as any).services.length ? (
            <div className="prop-modal-section">
              <div className="prop-modal-section-title">المرافق والخدمات</div>
              <div className="prop-modal-services">
                {(ad as any).services.map((s: string, i: number) => (
                  <span className="prop-modal-service" key={i}>{SERVICE_LABELS[s] || s}</span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
