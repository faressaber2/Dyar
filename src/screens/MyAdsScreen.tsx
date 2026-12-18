import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { escapeHTML, getMyAds, PROP_ICON, PROP_LABEL } from '../lib/ads';
import { deleteAdFromSB, saveDB, loadDB } from '../lib/storage';

/* شاشة إعلاناتي — نفس markup وأصناف _doRenderMyAds في app.js */
export default function MyAdsScreen({ active }: { active?: boolean }) {
  const { user, db, go, toast, confirm, refreshDB } = useApp();
  const [q, setQ] = useState('');
  const mine = getMyAds(db, user?.phone);
  const all = [
    ...mine.pending.map((a) => Object.assign({}, a, { _status: 'pending' })),
    ...mine.approved.map((a) => Object.assign({}, a, { _status: 'approved' })),
  ];
  const filtered = q
    ? all.filter((a) => {
        const hay = [a.adCode, a.id, a.region, a.subRegion, a.compoundName, PROP_LABEL[a.propType || ''], a.price].join(' ').toLowerCase();
        return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.indexOf(w) !== -1);
      })
    : all;

  async function remove(id: string, source: 'pending' | 'approved') {
    const ok = await confirm({
      icon: '🗑️', title: 'حذف الإعلان', msg: 'هل تريد حذف هذا الإعلان؟',
      okText: 'حذف', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
    });
    if (!ok) return;
    const next = loadDB();
    if (source === 'pending') next.pending = (next.pending || []).filter((a) => a.id !== id);
    else next.approved = (next.approved || []).filter((a) => a.id !== id);
    saveDB(next);
    deleteAdFromSB(id).catch(() => {});
    await refreshDB(true);
    toast('🗑️ تم حذف الإعلان');
  }

  const subText = !all.length
    ? ''
    : q
      ? filtered.length + ' نتيجة من أصل ' + all.length
      : all.length + ' إعلان (' + mine.approved.length + ' منشور · ' + mine.pending.length + ' في الانتظار)';

  return (
    <div id="s-myads" className={'screen' + (active ? ' active' : '')}>
      <button className="back-btn" onClick={() => go('home')}>← رجوع</button>
      <div className="sec-title">📋 إعلاناتي</div>
      <div className="sec-sub" id="myads-sub">{subText || 'إعلاناتك المرسلة والمنشورة'}</div>
      <div className="admin-search-bar" style={{ marginTop: '10px' }}>
        <input type="text" id="myads-search-input" placeholder="ابحث برقم الإعلان أو باسمه، مثل 105 أو أرض في..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div id="myads-grid">
        {!filtered.length ? (
          q ? (
            <div className="empty-myads">
              <div className="eico">🔍</div>
              <div style={{ fontWeight: 700, fontSize: '16px', color: '#1a2744', marginBottom: '8px' }}>لا توجد نتائج مطابقة</div>
              <div style={{ fontSize: '13px' }}>جرّب رقم الإعلان أو اسمه بشكل مختلف</div>
            </div>
          ) : (
            <div className="empty-myads">
              <div className="eico">📭</div>
              <div style={{ fontWeight: 700, fontSize: '16px', color: '#1a2744', marginBottom: '8px' }}>لا توجد إعلانات بعد</div>
              <div style={{ fontSize: '13px', marginBottom: '16px' }}>ابدأ بإضافة أول إعلان لك!</div>
              <button onClick={() => go('add')} style={{ background: 'linear-gradient(135deg,#023e8a,#0077b6)', color: 'white', border: 'none', padding: '13px 28px', borderRadius: '14px', fontFamily: 'Cairo,sans-serif', fontWeight: 700, cursor: 'pointer', fontSize: '15px' }}>➕ أضف إعلان</button>
            </div>
          )
        ) : filtered.map((a) => {
          const isPending = a._status === 'pending';
          const isFeatured = !!a.featured;
          const hasImg = a.photos && a.photos.length;
          return (
            <div className={'my-ad-card' + (isPending ? ' pending-ad' : '') + (isFeatured ? ' featured-ad' : '')} key={a.id}>
              <div className={'mya-media' + (hasImg ? '' : ' mya-noimg')}>
                {hasImg ? <img src={a.photos![0]} alt="" /> : (PROP_ICON[a.propType || ''] || '🏠')}
                {isPending
                  ? <span className="my-ad-status status-pending">⏳ قيد المراجعة</span>
                  : isFeatured
                    ? <span className="my-ad-status status-featured">⭐ مميز ومنشور</span>
                    : <span className="my-ad-status status-approved">✅ منشور</span>}
                <span className="mya-loc-chip">📍 {escapeHTML(a.region)}</span>
                <span className="mya-price-chip">{Number(a.price).toLocaleString('ar-EG')}<span>ج.م</span></span>
              </div>
              <div className="listing-body">
                <div className="listing-title">{(PROP_LABEL[a.propType || ''] || 'عقار') + (a.compoundName ? ' — ' + escapeHTML(a.compoundName) : '') + ' في ' + a.region}</div>
                <div className="listing-loc">📍 {escapeHTML(a.region)} · 🕐 {escapeHTML((a as any).submittedAt)}</div>
              </div>
              <div className="my-ad-actions" style={{ gridTemplateColumns: isPending ? '1fr' : '1fr 1fr' }}>
                {isPending ? (
                  <button className="mya-btn mya-del" style={{ width: '100%' }} onClick={() => remove(a.id, 'pending')}><span className="mico">🗑️</span>حذف الإعلان</button>
                ) : (
                  <>
                    <button className="mya-btn mya-del" onClick={() => remove(a.id, 'approved')}><span className="mico">🗑️</span>حذف</button>
                    <button className={'mya-btn mya-star' + (isFeatured ? ' active' : '')} onClick={() => toast('⭐ التمييز بيتظبط من لوحة الأدمن')}>
                      <span className="mico">{isFeatured ? '⭐' : '☆'}</span>{isFeatured ? 'مميز' : 'مَيِّز'}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
