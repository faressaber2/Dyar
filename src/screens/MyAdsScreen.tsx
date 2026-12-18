import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { escapeHTML, getMyAds, PROP_ICON, PROP_LABEL } from '../lib/ads';
import { deleteAdFromSB, saveDB, loadDB, saveAdToSB } from '../lib/storage';
import { openEditModal, requestFeaturedFromMyAds } from '../lib/editAd';
import { clearMyAdsRecentSearches, getMyAdsRecentSearches, saveMyAdsRecentSearch } from '../lib/myAdsSearches';

/* شاشة إعلاناتي — نفس markup وأصناف _doRenderMyAds في app.js */
export default function MyAdsScreen({ active }: { active?: boolean }) {
  const { user, db, go, toast, confirm, refreshDB } = useApp();
  const [q, setQ] = useState('');
  /* آخر عمليات البحث — نفس renderMyAdsRecentSearches في الأصل: تظهر بس والخانة فاضية */
  const [recent, setRecent] = useState<string[]>([]);
  const saveTimer = useRef<any>(null);
  useEffect(() => { setRecent(getMyAdsRecentSearches(user?.phone)); }, [user?.phone]);
  useEffect(() => {
    const term = q.trim();
    clearTimeout(saveTimer.current);
    if (!term) return;
    /* الحفظ بعد ما المستخدم يقف عن الكتابة — نفس 900ms في الأصل */
    saveTimer.current = setTimeout(() => { setRecent(saveMyAdsRecentSearch(term, user?.phone)); }, 900);
    return () => clearTimeout(saveTimer.current);
  }, [q, user?.phone]);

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

  async function retry(id: string) {
    const next = loadDB();
    const ad: any = (next.pending || []).find((x) => x.id === id);
    if (!ad) return;
    delete ad._sendFailed;
    ad._sending = true;
    saveDB(next);
    toast('🔄 جاري إعادة إرسال الإعلان...');
    try {
      await saveAdToSB(ad, 'pending');
      delete ad._sending;
      saveDB(next);
      await refreshDB(true);
      toast('✅ تم إرسال الإعلان');
    } catch (e: any) {
      ad._sending = false;
      ad._sendFailed = true;
      saveDB(next);
      toast('❌ ' + (e?.message || 'فشل الإرسال'));
    }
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
      <div id="myads-recent-searches">
        {!q.trim() && recent.length ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '2px 2px 8px' }}>
              <span style={{ fontSize: '11px', color: '#8a9ab8', fontWeight: 700 }}>🕘 عمليات بحث أخيرة</span>
              <span onClick={() => setRecent(clearMyAdsRecentSearches(user?.phone))} style={{ fontSize: '11px', color: '#dc2626', fontWeight: 700, cursor: 'pointer' }}>مسح الكل</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
              {recent.map((term) => (
                <span key={term} onClick={() => setQ(term)}
                  style={{ background: '#f6f9ff', border: '1.5px solid #e4ecf9', color: '#023e8a', padding: '6px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {'🔍 ' + term}
                </span>
              ))}
            </div>
          </>
        ) : null}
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
          const isSending = isPending && !!(a as any)._sending;
          const isFailed = isPending && !!(a as any)._sendFailed;
          const isFeatured = !!a.featured;
          const hasImg = a.photos && a.photos.length;
          return (
            <div className={'my-ad-card' + (isPending ? ' pending-ad' : '') + (isFeatured ? ' featured-ad' : '')} key={a.id}>
              <div className={'mya-media' + (hasImg ? '' : ' mya-noimg')}>
                {hasImg ? <img src={a.photos![0]} alt="" /> : (PROP_ICON[a.propType || ''] || '🏠')}
                {isFailed
                  ? <span className="my-ad-status" style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' }}>⚠️ فشل الإرسال</span>
                  : isSending
                    ? <span className="my-ad-status" style={{ background: '#e0f0ff', color: '#023e8a', border: '1px solid #c8e6ff' }}>📤 جاري الإرسال...</span>
                    : isPending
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
              <div className="my-ad-actions" style={{ gridTemplateColumns: isSending ? '1fr' : isFailed ? '1fr 1fr' : isPending ? '1fr' : '1fr 1fr 1fr' }}>
                {isSending ? null : isFailed ? (
                  <>
                    <button className="mya-btn" style={{ background: '#e0f0ff', color: '#023e8a' }} onClick={() => retry(a.id)}><span className="mico">🔄</span>إعادة الإرسال</button>
                    <button className="mya-btn mya-del" onClick={() => remove(a.id, 'pending')}><span className="mico">🗑️</span>حذف</button>
                  </>
                ) : isPending ? (
                  <button className="mya-btn mya-del" style={{ width: '100%' }} onClick={() => remove(a.id, 'pending')}><span className="mico">🗑️</span>حذف الإعلان</button>
                ) : (
                  <>
                    <button className="mya-btn mya-edit" onClick={() => openEditModal(a.id, 'approved')}><span className="mico">✏️</span>تعديل</button>
                    <button className="mya-btn mya-del" onClick={() => remove(a.id, 'approved')}><span className="mico">🗑️</span>حذف</button>
                    <button className={'mya-btn mya-star' + (isFeatured ? ' active' : '')} onClick={() => requestFeaturedFromMyAds(a.id)}>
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
