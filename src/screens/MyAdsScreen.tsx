import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import SkeletonCards from '../components/SkeletonCards';
import { escapeHTML, getMyAds, matchMyAdSearch, PROP_ICON, PROP_LABEL } from '../lib/ads';
import { deleteAdFromSB, saveDB, loadDB, saveAdToSB } from '../lib/storage';
import { openEditModal, requestFeaturedFromMyAds } from '../lib/editAd';
import { clearMyAdsRecentSearches, getMyAdsRecentSearches, saveMyAdsRecentSearch } from '../lib/myAdsSearches';

/* شاشة إعلاناتي — الهيكل محوّل إلى Tailwind. كروت الإعلانات لسه بأصنافها (محتاجة بيانات لاختبارها). */
const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';

const SEARCH_BAR = 'flex gap-[8px] mt-[10px] mb-[16px]';
/* الحقول: القاعدة العامة input,select,textarea بـ !important في style.css، فالأدوات لازم تكون ! */
/* في الأصل .admin-search-bar input مش !important، فالقاعدة العامة input,select,textarea (!important) هي اللي
   كانت بتغلب على الإطار والخلفية ونصف القطر وحجم الخط. فبناخد الحشو والعرض بس ونسيب الباقي للقاعدة العامة. */
const SEARCH_INPUT = 'flex-1 px-[16px] py-[13px] text-right font-semibold';
const EMPTY = 'text-center px-[20px] py-[50px] text-[#3d4a5c]';
const EICO = 'text-[60px] mb-[16px] opacity-60';
const RECENT_HEAD = 'flex items-center justify-between mx-[2px] mt-[2px] mb-[8px]';
const RECENT_TITLE = 'text-[11px] text-[#8a9ab8] font-bold';
const RECENT_CLEAR = 'text-[11px] text-[#dc2626] font-bold cursor-pointer';
const CHIPS = 'flex flex-wrap gap-[6px] mb-[12px]';
const CHIP =
  'bg-[#f6f9ff] border-[1.5px] border-[#e4ecf9] text-[#023e8a] px-[12px] py-[6px] rounded-[50px] text-[12px] font-bold cursor-pointer whitespace-nowrap';
const EMPTY_TITLE = 'font-bold text-[16px] text-[#1a2744] mb-[8px]';
const EMPTY_TEXT = 'text-[13px]';
const ADD_BTN =
  'bg-transparent bg-[linear-gradient(135deg,#023e8a,#0077b6)] text-white border-0 border-white px-[28px] py-[13px] rounded-[14px] font-[Cairo,sans-serif] font-bold cursor-pointer text-[15px]';


export default function MyAdsScreen({ active }: { active?: boolean }) {
  const { user, db, dbLoading, dbError, go, toast, confirm, refreshDB } = useApp();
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
  /* نفس _matchMyAdSearch في الأصل: تطابق مطبّع + مرادفات نوع العقار بأخطائها الإملائية */
  const filtered = q ? all.filter((a) => matchMyAdSearch(a, q)) : all;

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
    <div id="s-myads" className={'screen fullpage' + (active ? ' active' : '')}>
      <button className={BACK} onClick={() => go('home')}>← رجوع</button>
      <div className="sec-title text-center text-[22px] font-black mb-[4px] [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased]">📋 إعلاناتي</div>
      <div className="inline-flex items-center gap-[6px] bg-[rgba(201,168,76,.10)] text-center text-[#7a5c00] border border-[rgba(201,168,76,.25)] px-[14px] py-[6px] rounded-[50px] text-[12px] font-extrabold mt-[5px] mb-[20px]" id="myads-sub">{subText || 'إعلاناتك المرسلة والمنشورة'}</div>
      <div className={SEARCH_BAR}>
        <input type="text" id="myads-search-input" className={SEARCH_INPUT} placeholder="ابحث برقم الإعلان أو باسمه، مثل 105 أو أرض في..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div id="myads-recent-searches">
        {!q.trim() && recent.length ? (
          <>
            <div className={RECENT_HEAD}>
              <span className={RECENT_TITLE}>🕘 عمليات بحث أخيرة</span>
              <span onClick={() => setRecent(clearMyAdsRecentSearches(user?.phone))} className={RECENT_CLEAR}>مسح الكل</span>
            </div>
            <div className={CHIPS}>
              {recent.map((term) => (
                <span key={term} onClick={() => setQ(term)} className={CHIP}>
                  {'🔍 ' + term}
                </span>
              ))}
            </div>
          </>
        ) : null}
      </div>
      <div id="myads-grid">
        {dbLoading && !filtered.length ? (
          <SkeletonCards count={4} />
        ) : dbError && !filtered.length ? (
          <div className={EMPTY}>
            <div className={EICO}>📡</div>
            <div className={EMPTY_TITLE}>تعذّر تحميل إعلاناتك</div>
            <div className={EMPTY_TEXT + ' mb-[16px]'}>اتأكد من اتصال الإنترنت وجرّب تاني</div>
            <button onClick={() => refreshDB(true)} className={ADD_BTN}>🔄 حاول تاني</button>
          </div>
        ) : !filtered.length ? (
          q ? (
            <div className={EMPTY}>
              <div className={EICO}>🔍</div>
              <div className={EMPTY_TITLE}>لا توجد نتائج مطابقة</div>
              <div className={EMPTY_TEXT}>جرّب رقم الإعلان أو اسمه بشكل مختلف</div>
            </div>
          ) : (
            <div className={EMPTY}>
              <div className={EICO}>📭</div>
              <div className={EMPTY_TITLE}>لا توجد إعلانات بعد</div>
              <div className={EMPTY_TEXT + ' mb-[16px]'}>ابدأ بإضافة أول إعلان لك!</div>
              <button onClick={() => go('add')} className={ADD_BTN}>➕ أضف إعلان</button>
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
