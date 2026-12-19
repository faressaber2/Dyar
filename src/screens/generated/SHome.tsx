/* eslint-disable */
/* Generated from legacy/index.html — markup parity with the original app. */
import { useEffect } from 'react';
import { act } from '../../legacy/bridge';
import { useApp } from '../../context/AppContext';
import { arDigits, getMyAds, PROP_BG, PROP_ICON, PROP_LABEL, priceUnit, rvTimeLabel } from '../../lib/ads';
import { loadRecentlyViewed } from '../../lib/storage';

/* أيقونات شريط "أحدث الإعلانات" — نفس خريطة renderFeaturedAds (الأرض 🌿 هنا، 🌍 في البطاقة) */
const HF_ICON: Record<string, string> = { apt: '🏠', house: '🏡', chalet: '🏖️', land: '🌿', shop: '🏪' };

export default function SHome({ active }: { active?: boolean }) {

  const { user, brokerProfile, db, dbLoading, favs, go, toast, openPropModal, toggleFav, updateBrokerHomeCard } = useApp();

  /* كارت الحساب/الزائر — نفس updateBrokerHomeCard في الأصل */
  useEffect(() => { if (active) updateBrokerHomeCard(); }, [active, updateBrokerHomeCard, brokerProfile, user]);
  const myAds = getMyAds(db, user?.phone);
  const hasBrokerProfile = !!(brokerProfile && brokerProfile.name);
  const showBrokerCard = !!(user && hasBrokerProfile);
  const hasPending = myAds.pending.length > 0;
  const hasApproved = myAds.approved.length > 0;
  const isAdm = !!(user && user.isAdmin);
  /* نفس فروع updateMyAdsCard في الأصل (app.js ~4812) لنص كارت «إعلاناتي» في الرئيسية */
  const myAdsSub = hasApproved && hasPending
    ? myAds.approved.length + ' منشور · ' + myAds.pending.length + ' قيد المراجعة'
    : hasApproved
      ? myAds.approved.length + ' إعلان منشور'
      : hasPending
        ? myAds.pending.length + ' إعلان قيد المراجعة'
        : '';
  const featuredAds = (db.approved || []).filter((a) => !!a.featured).reverse();
  const nonFeatured = (db.approved || []).filter((a) => !a.featured).slice(-5).reverse();
  const latestAds = featuredAds.concat(nonFeatured).slice(0, 8);
  const rvList: any[] = loadRecentlyViewed();
  /* نفس renderFeaturedAds في الأصل: بيقرا rv.id و rv.ts من الكائن، ولو العنصر نص قديم مش هيلاقي إعلان */
  const rvAds = rvList.map((rv: any) => {
      const ad = (db.approved || []).find((a) => a.id === (rv && rv.id));
      return ad ? { ad, ts: (rv && rv.ts) || 0 } : null;
    }).filter(Boolean) as { ad: any; ts: number }[];
  const showFeatured = !hasBrokerProfile && !isAdm && (dbLoading || rvAds.length > 0 || latestAds.length > 0);
  const brokerStats = {
    approved: myAds.approved.length,
    pending: myAds.pending.length,
    featured: myAds.approved.filter((a) => a.featured).length,
    views: 0,
    totalValue: myAds.approved.reduce((sum, a) => sum + (Number(a.price) || 0), 0),
  };

  return (
<div id="s-home" className={'screen' + (active ? ' active' : '')}>

    
    <div id="home-pending-preview">
      {hasPending && !hasBrokerProfile && myAds.pending.map((a) => (
        <div key={a.id} style={{ border: '2px solid #fbbf24', borderTop: 'none', borderRadius: '0 0 20px 20px', overflow: 'hidden', marginBottom: '4px', background: 'white' }}>
          {a.photos && a.photos.length
            ? <img src={a.photos[0]} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '0' }} />
            : <div style={{ width: '100%', height: '80px', background: 'linear-gradient(135deg,#fffbeb,#fef3c7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '44px' }}>{PROP_ICON[a.propType || ''] || '🏠'}</div>}
          <div style={{ padding: '14px 16px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#fef3c7', color: '#92400e', padding: '4px 12px', borderRadius: '50px', fontSize: '11px', fontWeight: 800, border: '1px solid #fbbf24', marginBottom: '10px' }}>⏳ قيد المراجعة</div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#1a2744', marginBottom: '3px' }}>{(PROP_LABEL[a.propType || ''] || 'عقار') + ' في ' + (a.region || '')}</div>
            {a.adCode ? <div style={{ fontSize: '11px', color: '#a0aec0', fontWeight: 700, marginBottom: '4px' }}>#{a.adCode}</div> : null}
            {/* نفس سطر الأصل: السعر · عدد الغرف/المساحة · 📍 المنطقة */}
            <div style={{ fontSize: '13px', color: '#3d4a5c', marginBottom: '6px' }}>
              {'\u{1F4B0} ' + Number(a.price).toLocaleString('ar-EG') + ' ج.م'}
              {a.size ? ' · ' + ((a.propType === 'apt' || a.propType === 'house' || a.propType === 'chalet') ? a.size + ' غرف' : a.size + ' م²') : ''}
              {' · 📍 ' + (a.region || '')}
            </div>
            <div style={{ fontSize: '11px', color: '#b45309', marginBottom: '12px' }}>{'🕐 ' + ((a as any).submittedAt || '')}</div>
            <button onClick={(e) => { e.stopPropagation(); go('myads'); }} style={{ background: '#fee2e2', color: '#dc2626', border: '2px solid #fecaca', padding: '10px', width: '100%', borderRadius: '12px', fontFamily: 'Cairo,sans-serif', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>🗑️ حذف الإعلان</button>
          </div>
        </div>
      ))}
    </div>

    <div id="visitor-choices" style={{display: showBrokerCard ? 'none' : 'block'}}>
    <p className="home-label">ماذا تريد اليوم؟</p>
    <div className="choice-card" onClick={(e) => act('go(\'tourist\')')(e)} style={{background: 'linear-gradient(135deg,#e8f4fd,#dbeeff)', borderColor: '#93c5fd'}}>
      <div className="card-icon" style={{background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', width: '68px', height: '68px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{fontSize: '34px', lineHeight: '1'}}>⛱️</span></div>
      <div style={{flex: '1'}}><div className="card-title" style={{color: '#1e40af'}}>أنا مصيف</div><div className="card-sub">إيجار يومي · أسبوعي · شهري صيفي</div></div>
      <div className="card-arrow" style={{color: '#3b82f6'}}><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg></div>
    </div>
    <div className="choice-card" onClick={(e) => act('go(\'resident\')')(e)} style={{background: 'linear-gradient(135deg,#e6faf5,#ccf5e7)', borderColor: '#6ee7b7'}}>
      <div className="card-icon" style={{background: 'linear-gradient(135deg,#059669,#34d399)', width: '68px', height: '68px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{fontSize: '34px', lineHeight: '1'}}>🏠</span></div>
      <div style={{flex: '1'}}><div className="card-title" style={{color: '#065f46'}}>مقيم / مستثمر</div><div className="card-sub">تمليك · إيجار سنوي · شتوي · أراضي · محلات</div></div>
      <div className="card-arrow" style={{color: '#00b4d8'}}><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg></div>
    </div>
    
    <div id="create-account-card">
      <div className="choice-card add-card" onClick={(e) => act('go(\'register\')')(e)}>
        <div className="card-icon icon-orange" style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{fontSize: '30px', lineHeight: '1'}}>🏢</span></div>
        <div style={{flex: '1'}}><div className="card-title">أنشئ حساب لترويج عقاراتك</div><div className="card-sub">سمسار أو مالك — أعلن عن عقاراتك مجاناً</div></div>
        <div className="card-arrow" style={{color: '#e67e22'}}><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg></div>
      </div>
    </div>
    </div>

    
    <div id="broker-home-card" style={{display: showBrokerCard ? 'block' : 'none', marginBottom: '10px'}}>
      
      <div style={{background: 'linear-gradient(160deg,#060e1c 0%,#0d1e40 45%,#0077b6 100%)', borderRadius: '22px 22px 0 0', padding: '20px 16px 18px', textAlign: 'center', position: 'relative', overflow: 'hidden'}}>
        
        <div style={{position: 'absolute', top: '-40px', right: '-30px', width: '140px', height: '140px', background: 'radial-gradient(circle,rgba(201,168,76,.22) 0%,transparent 70%)', pointerEvents: 'none'}}></div>
        <div style={{position: 'absolute', bottom: '-50px', left: '-30px', width: '160px', height: '160px', background: 'radial-gradient(circle,rgba(0,180,216,.18) 0%,transparent 70%)', pointerEvents: 'none'}}></div>
        <button onClick={(e) => act('go(\'register\')')(e)} style={{position: 'absolute', top: '12px', left: '12px', background: 'rgba(255,255,255,.14)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,.28)', color: 'white', borderRadius: '10px', padding: '6px 12px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '700', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', zIndex: '2'}}>✏️ تعديل</button>
        <div style={{position: 'relative', zIndex: '2'}}>
          <div id="broker-home-avatar" style={{width: '76px', height: '76px', borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8d08a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px', overflow: 'hidden', margin: '0 auto 12px', border: '3px solid rgba(201,168,76,.55)', boxShadow: '0 6px 20px rgba(0,0,0,.35),0 0 0 5px rgba(255,255,255,.08)'}}>👤</div>
          <div id="broker-home-name" style={{fontSize: '19px', fontWeight: '900', color: 'white', marginBottom: '4px', letterSpacing: '.2px'}}>{(brokerProfile?.name || 'مرحباً!')}</div>
          <div id="broker-home-phone" style={{fontSize: '12px', color: 'rgba(255,255,255,.7)', marginBottom: '8px', direction: 'ltr', display: 'inline-block'}}>{(user?.phone || '')}</div>
          <div id="broker-home-type" style={{fontSize: '11px', fontWeight: '800', padding: '5px 16px', borderRadius: '50px', display: 'inline-block', background: 'rgba(255,255,255,.12)', color: '#e8d08a', border: '1px solid rgba(201,168,76,.4)', letterSpacing: '.2px'}}>{(brokerProfile?.accountType || 'مالك')}</div>
          
          <div id="broker-stats-bar" style={{display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '16px'}}>
            <div style={{background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.16)', borderRadius: '13px', padding: '9px 14px', textAlign: 'center', minWidth: '64px', backdropFilter: 'blur(6px)'}}>
              <div id="bstat-approved" style={{fontSize: '19px', fontWeight: '900', color: '#e8d08a', lineHeight: '1'}}>{arDigits(brokerStats.approved)}</div>
              <div style={{fontSize: '9.5px', color: 'rgba(255,255,255,.6)', marginTop: '3px', fontWeight: '600'}}>منشور</div>
            </div>
            <div style={{background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.16)', borderRadius: '13px', padding: '9px 14px', textAlign: 'center', minWidth: '64px', backdropFilter: 'blur(6px)'}}>
              <div id="bstat-pending" style={{fontSize: '19px', fontWeight: '900', color: '#fbbf24', lineHeight: '1'}}>{arDigits(brokerStats.pending)}</div>
              <div style={{fontSize: '9.5px', color: 'rgba(255,255,255,.6)', marginTop: '3px', fontWeight: '600'}}>انتظار</div>
            </div>
            <div style={{background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.16)', borderRadius: '13px', padding: '9px 14px', textAlign: 'center', minWidth: '64px', backdropFilter: 'blur(6px)'}}>
              <div id="bstat-featured" style={{fontSize: '19px', fontWeight: '900', color: '#a78bfa', lineHeight: '1'}}>{arDigits(brokerStats.featured)}</div>
              <div style={{fontSize: '9.5px', color: 'rgba(255,255,255,.6)', marginTop: '3px', fontWeight: '600'}}>مميز</div>
            </div>
            <div style={{background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.16)', borderRadius: '13px', padding: '9px 14px', textAlign: 'center', minWidth: '64px', backdropFilter: 'blur(6px)'}}>
              <div id="bstat-views" style={{fontSize: '19px', fontWeight: '900', color: '#34d399', lineHeight: '1'}}>{arDigits(brokerStats.views)}</div>
              <div style={{fontSize: '9.5px', color: 'rgba(255,255,255,.6)', marginTop: '3px', fontWeight: '600'}}>مشاهدة</div>
            </div>
          </div>
        </div>
      </div>
      
      <div style={{background: 'white', borderRadius: '0 0 22px 22px', padding: '14px', boxShadow: '0 14px 36px rgba(2,10,25,.16)'}}>
        
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px', marginBottom: '10px'}}>
          <div onClick={(e) => act('go(\'myads\')')(e)} style={{background: 'linear-gradient(145deg,#5b21b6,#7c3aed)', borderRadius: '15px', padding: '17px 10px', cursor: 'pointer', textAlign: 'center', color: 'white', transition: 'all .2s', boxShadow: '0 8px 20px rgba(109,40,217,.32)', position: 'relative'}} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 24px rgba(109,40,217,.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 20px rgba(109,40,217,.32)'; }}>
            <div id="owner-badge" style={{display: hasPending ? 'flex' : 'none', position: 'absolute', top: '-6px', right: '-6px', background: '#ef4444', color: 'white', borderRadius: '50%', minWidth: '22px', height: '22px', fontSize: '11px', fontWeight: '800', alignItems: 'center', justifyContent: 'center', border: '2px solid white', padding: '0 4px'}}>{hasPending ? myAds.pending.length : ''}</div>
            <div style={{marginBottom: '7px', display: 'flex', justifyContent: 'center'}}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg></div>
            <div style={{fontSize: '14px', fontWeight: '900'}}>إعلاناتي</div>
            <div style={{fontSize: '10px', opacity: '.8', marginTop: '3px'}} id="owner-myads-sub">{myAdsSub}</div>
          </div>
          <div onClick={(e) => act('go(\'add\')')(e)} style={{background: 'linear-gradient(145deg,#023e8a,#0077b6)', borderRadius: '15px', padding: '17px 10px', cursor: 'pointer', textAlign: 'center', color: 'white', transition: 'all .2s', boxShadow: '0 8px 20px rgba(2,62,138,.32)'}} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 24px rgba(2,62,138,.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 20px rgba(2,62,138,.32)'; }}>
            <div style={{marginBottom: '7px', display: 'flex', justifyContent: 'center'}}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg></div>
            <div style={{fontSize: '14px', fontWeight: '900'}}>أضف عقار</div>
          </div>
        </div>

        
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px', marginBottom: '10px'}}>
          <div style={{background: 'linear-gradient(135deg,#fffbeb,#fef3c7)', border: '1.5px solid #fcd34d', borderRadius: '14px', padding: '11px 12px', textAlign: 'center'}}>
            <div style={{fontSize: '10px', color: '#92400e', fontWeight: '700', marginBottom: '3px'}}>💰 إجمالي قيمة إعلاناتي</div>
            <div id="bstat-total-value" style={{fontSize: '14.5px', fontWeight: '900', color: '#a8893c'}}>{brokerStats.totalValue.toLocaleString('ar-EG') + ' ج.م'}</div>
          </div>
          <div style={{background: 'linear-gradient(135deg,#fff1f2,#ffe4e6)', border: '1.5px solid #fda4af', borderRadius: '14px', padding: '11px 12px', textAlign: 'center'}}>
            <div style={{fontSize: '10px', color: '#be123c', fontWeight: '700', marginBottom: '3px'}}>❤️ محفوظ في المفضلة</div>
            <div id="bstat-favs" style={{fontSize: '14.5px', fontWeight: '900', color: '#e11d48'}}>{arDigits(favs.length) + ' مرة'}</div>
          </div>
        </div>

        
        <div id="broker-rating-box" style={{background: '#fff8e8', border: '1.5px solid #f0dfa8', borderRadius: '14px', padding: '12px 14px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px'}}>
          <div style={{flex: '1', minWidth: '0'}}>
            <div id="broker-rating-summary" style={{fontSize: '12px', fontWeight: '800', color: '#8a6a1a'}}>لا يوجد تقييمات بعد</div>
          </div>
          <button onClick={(e) => act('shareRatingLink(currentUser&&currentUser.phone)')(e)} style={{background: 'linear-gradient(135deg,#25d366,#1da851)', color: 'white', border: 'none', padding: '9px 14px', borderRadius: '11px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '800', fontSize: '11px', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: '0'}}>📤 شارك رابط التقييم</button>
        </div>

        
        <div id="broker-verify-box" onClick={(e) => act('showVerifyCard(event)')(e)} style={{position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg,#0a1628 0%,#14243f 55%,#1a3a6e 100%)', borderRadius: '16px', padding: '15px 16px', cursor: 'pointer', marginBottom: '10px', transition: 'transform .2s,box-shadow .2s', boxShadow: '0 6px 20px rgba(10,22,40,.35),0 0 0 1px rgba(201,168,76,.25)'}} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(10,22,40,.45),0 0 0 1px rgba(201,168,76,.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 20px rgba(10,22,40,.35),0 0 0 1px rgba(201,168,76,.25)'; }}>
          
          <div style={{position: 'absolute', top: '0', left: '0', right: '0', height: '2px', background: 'linear-gradient(90deg,transparent,#c9a84c,#e8d08a,#c9a84c,transparent)'}}></div>
          
          <div style={{position: 'absolute', top: '-30px', right: '-20px', width: '100px', height: '100px', background: 'radial-gradient(circle,rgba(201,168,76,.18) 0%,transparent 70%)', pointerEvents: 'none'}}></div>
          <div style={{display: 'flex', alignItems: 'center', gap: '12px', position: 'relative'}}>
            
            <div style={{width: '46px', height: '46px', borderRadius: '13px', background: 'linear-gradient(145deg,#c9a84c,#e8c86a,#a8893c)', boxShadow: '0 4px 14px rgba(201,168,76,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '23px', flexShrink: '0'}}>🏅</div>
            <div style={{flex: '1'}}>
              <div style={{fontSize: '13.5px', fontWeight: '900', color: '#fff', marginBottom: '3px', letterSpacing: '.2px'}}>وثّق حسابك الآن</div>
              <div style={{display: 'flex', alignItems: 'center', gap: '5px'}}>
                <span style={{fontSize: '12px', lineHeight: 1}}>🏅</span>
                <span style={{fontSize: '11px', color: 'rgba(201,168,76,.9)', fontWeight: '700'}}>احصل على شارة التوثيق الذهبية</span>
              </div>
            </div>
            
            <div style={{width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(201,168,76,.18)', border: '1px solid rgba(201,168,76,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0'}}>
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
            </div>
          </div>
        </div>

        
        <div onClick={(e) => act('shareMyProfile()')(e)} style={{background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', border: '1.5px solid #93c5fd', borderRadius: '14px', padding: '11px 14px', cursor: 'pointer', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all .2s'}} onMouseOver={(e) => { e.currentTarget.style.background = '#dbeafe'; e.currentTarget.style.transform = 'translateY(-1px)'; }} onMouseOut={(e) => { e.currentTarget.style.background = 'linear-gradient(135deg,#eff6ff,#dbeafe)'; e.currentTarget.style.transform = ''; }}>
          <span style={{fontSize: '20px'}}>🔗</span>
          <div style={{flex: '1'}}>
            <div style={{fontSize: '13px', fontWeight: '800', color: '#1d4ed8'}}>شارك ملفك الشخصي</div>
            <div style={{fontSize: '11px', color: '#3b82f6'}}>أرسل رابط إعلاناتك للعملاء</div>
          </div>
          <div style={{fontSize: '15px', color: '#93c5fd'}}>‹</div>
        </div>

        
        <div onClick={(e) => act('reportProblem()')(e)} style={{background: '#f5f2ea', border: '1.5px solid #e8e2d4', borderRadius: '14px', padding: '11px 14px', cursor: 'pointer', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all .2s'}} onMouseOver={(e) => { e.currentTarget.style.background = '#ede8df'; e.currentTarget.style.transform = 'translateY(-1px)'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#f5f2ea'; e.currentTarget.style.transform = ''; }}>
          <span style={{fontSize: '18px'}}>🚨</span>
          <div style={{flex: '1'}}>
            <div style={{fontSize: '13px', fontWeight: '800', color: '#1a2744'}}>إبلاغ عن مشكلة</div>
            <div style={{fontSize: '11px', color: '#8a9ab8'}}>تواصل مع فريق الدعم</div>
          </div>
          <div style={{fontSize: '15px', color: '#8a9ab8'}}>‹</div>
        </div>

        
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px'}}>
          <button onClick={(e) => act('logoutBroker()')(e)} style={{background: '#fff0f0', color: '#dc2626', border: '1.5px solid #fecaca', padding: '10px', borderRadius: '12px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '800', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'all .2s'}} onMouseOver={(e) => { e.currentTarget.style.background = '#fee2e2'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#fff0f0'; }}>🚪 خروج</button>
          <button onClick={(e) => act('deleteMyAccount()')(e)} style={{background: '#fff0f0', color: '#dc2626', border: '1.5px solid #fecaca', padding: '10px', borderRadius: '12px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '800', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', transition: 'all .2s'}} onMouseOver={(e) => { e.currentTarget.style.background = '#fee2e2'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#fff0f0'; }}>🗑️ حذف الحساب</button>
        </div>
      </div>
    </div>

    
    <div id="verify-card-overlay" style={{display: 'none', position: 'fixed', inset: '0', zIndex: '800', background: 'rgba(5,12,28,.85)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', alignItems: 'center', justifyContent: 'center', padding: '16px'}} onClick={(e) => { if (e.target === e.currentTarget) act('closeVerifyCard()')(e); }}>
      <div style={{width: '100%', maxWidth: '360px', borderRadius: '28px', overflow: 'hidden', boxShadow: '0 32px 100px rgba(0,0,0,.55),0 0 0 1px rgba(201,168,76,.18)', animation: 'fadeScaleIn .35s cubic-bezier(.34,1.56,.64,1)'}}>

        
        <div style={{background: 'linear-gradient(145deg,#0a1628 0%,#14243f 60%,#1a2f50 100%)', padding: '28px 22px 22px', textAlign: 'center', position: 'relative', overflow: 'hidden'}}>
          
          <div style={{position: 'absolute', top: '-40px', left: '50%', transform: 'translateX(-50%)', width: '200px', height: '200px', background: 'radial-gradient(circle,rgba(201,168,76,.18) 0%,transparent 70%)', pointerEvents: 'none'}}></div>
          
          <div style={{position: 'absolute', top: '0', left: '0', right: '0', height: '2px', background: 'linear-gradient(90deg,transparent,#c9a84c,#e8d08a,#c9a84c,transparent)'}}></div>

          <button onClick={(e) => act('closeVerifyCard()')(e)} style={{position: 'absolute', top: '14px', left: '14px', width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.12)', color: 'rgba(255,255,255,.7)', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background .2s'}} onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,.15)'; }} onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,.08)'; }}>✕</button>

          
          <div style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '68px', height: '68px', borderRadius: '50%', background: 'linear-gradient(145deg,#c9a84c,#e8c86a,#a8893c)', boxShadow: '0 8px 32px rgba(201,168,76,.45),0 0 0 6px rgba(201,168,76,.12)', marginBottom: '14px', fontSize: '30px'}}>🏅</div>

          <div style={{fontSize: '20px', fontWeight: '900', color: '#fff', letterSpacing: '.3px', fontFamily: '\'Cairo\',sans-serif'}}>توثيق الحساب</div>
          <div style={{marginTop: '6px', display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(201,168,76,.15)', border: '1px solid rgba(201,168,76,.3)', borderRadius: '50px', padding: '4px 12px'}}>
            <span style={{fontSize: '13px', lineHeight: 1}}>🏅</span>
            <span style={{fontSize: '11px', color: '#c9a84c', fontWeight: '700', fontFamily: '\'Cairo\',sans-serif'}}>حساب موثّق ✓</span>
          </div>
        </div>

        
        <div style={{background: '#fff', padding: '20px'}}>

          
          <div style={{background: 'linear-gradient(135deg,#fffbeb,#fef9e7)', border: '1.5px solid rgba(201,168,76,.35)', borderRadius: '16px', padding: '14px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div>
              <div style={{fontSize: '10px', color: '#92400e', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '2px'}}>رسوم التوثيق</div>
              <div style={{display: 'flex', alignItems: 'baseline', gap: '5px'}}>
                <span id="vc-price" style={{fontSize: '30px', fontWeight: '900', color: '#c9a84c', lineHeight: '1', fontFamily: '\'Cairo\',sans-serif'}}>100</span>
                <span style={{fontSize: '12px', color: '#92400e', fontWeight: '700'}}>جنيه</span>
              </div>
            </div>
            <div style={{textAlign: 'center', background: 'rgba(201,168,76,.12)', borderRadius: '12px', padding: '8px 12px'}}>
              <div style={{fontSize: '20px', marginBottom: '2px'}}>📱</div>
              <div style={{fontSize: '10px', color: '#92400e', fontWeight: '700'}}>فودافون كاش</div>
            </div>
          </div>

          
          <div style={{marginBottom: '16px'}}>
            <div style={{fontSize: '11px', color: '#3d4a5c', fontWeight: '700', marginBottom: '7px', display: 'flex', alignItems: 'center', gap: '5px'}}>
              <div style={{width: '18px', height: '18px', borderRadius: '50%', background: '#0a1628', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0'}}>
                <span style={{fontSize: '11px', lineHeight: 1}}>📞</span>
              </div>
              رقم الدفع
            </div>
            <div style={{background: '#f8f6f1', border: '1.5px solid #e8e2d4', borderRadius: '14px', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', direction: 'ltr'}}>
              <span id="vc-number" style={{fontSize: '18px', fontWeight: '900', color: '#0a1628', letterSpacing: '2.5px', fontFamily: 'monospace'}}>01005581620</span>
              <button onClick={(e) => act('copyVerifyNum()')(e)} style={{background: 'linear-gradient(135deg,#0a1628,#14243f)', color: '#c9a84c', border: 'none', padding: '7px 13px', borderRadius: '10px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '800', fontSize: '11px', cursor: 'pointer', flexShrink: '0', display: 'flex', alignItems: 'center', gap: '5px', transition: 'opacity .2s'}} onMouseOver={(e) => { e.currentTarget.style.opacity = '.85'; }} onMouseOut={(e) => { e.currentTarget.style.opacity = '1'; }}>
                <span style={{fontSize: '13px', lineHeight: 1}}>📋</span>
                نسخ
              </button>
            </div>
          </div>

          
          <div style={{marginBottom: '18px'}}>
            <div style={{fontSize: '11px', color: '#3d4a5c', fontWeight: '700', marginBottom: '8px'}}>خطوات التوثيق</div>
            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: '10px', background: '#f8faff', borderRadius: '12px', padding: '10px 12px', borderRight: '3px solid #c9a84c'}}>
                <div style={{width: '26px', height: '26px', borderRadius: '50%', background: 'linear-gradient(135deg,#0a1628,#1a2f50)', color: '#c9a84c', fontSize: '12px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0', fontFamily: '\'Cairo\',sans-serif'}}>١</div>
                <span style={{fontSize: '12px', color: '#1a2a40', fontWeight: '600'}}>حوّل المبلغ على رقم فودافون كاش</span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: '10px', background: '#f8faff', borderRadius: '12px', padding: '10px 12px', borderRight: '3px solid #c9a84c'}}>
                <div style={{width: '26px', height: '26px', borderRadius: '50%', background: 'linear-gradient(135deg,#0a1628,#1a2f50)', color: '#c9a84c', fontSize: '12px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0', fontFamily: '\'Cairo\',sans-serif'}}>٢</div>
                <span style={{fontSize: '12px', color: '#1a2a40', fontWeight: '600'}}>أرسل صورة بطاقتك الشخصية عبر واتساب</span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: '10px', background: '#f0fdf4', borderRadius: '12px', padding: '10px 12px', borderRight: '3px solid #22c55e'}}>
                <div style={{width: '26px', height: '26px', borderRadius: '50%', background: 'linear-gradient(135deg,#16a34a,#22c55e)', color: 'white', fontSize: '12px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0', fontFamily: '\'Cairo\',sans-serif'}}>٣</div>
                <span style={{fontSize: '12px', color: '#1a2a40', fontWeight: '600'}}>يُوثَّق حسابك خلال <strong>24 ساعة</strong> ✅</span>
              </div>
            </div>
          </div>

          
          <button onClick={(e) => act('sendVerificationWA(event)')(e)} style={{background: 'linear-gradient(135deg,#25d366,#1da851)', color: 'white', border: 'none', padding: '15px', width: '100%', borderRadius: '15px', fontFamily: '\'Cairo\',sans-serif', fontWeight: '900', fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '9px', boxShadow: '0 8px 24px rgba(37,211,102,.35)', transition: 'transform .15s,box-shadow .15s'}} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(37,211,102,.45)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,211,102,.35)'; }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width={20} height={20}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
            تواصل واتساب لإتمام التوثيق
          </button>
        </div>
      </div>
    </div>

    
    <div id="my-ads-card" style={{display: (hasPending && !hasApproved && !hasBrokerProfile) ? 'block' : 'none'}}>
      <div className="choice-card" onClick={(e) => act('go(\'myads\')')(e)} style={{background: 'linear-gradient(135deg,#faf5ff,#f3e8ff)', border: '2px solid #a78bfa', marginBottom: '0'}}>
        <div className="card-icon" style={{background: 'linear-gradient(135deg,#ede9fe,#ddd6fe)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{fontSize: '26px', lineHeight: '1'}}>📋</span></div>
        <div style={{flex: '1'}}>
          <div className="card-title" style={{color: '#5b21b6'}}>إعلاناتي</div>
          <div className="card-sub" id="my-ads-sub-text">تابع إعلاناتك</div>
        </div>
        <span id="my-ads-badge" className="notif-dot" style={{position: 'static', background: '#7c3aed', display: 'none', marginRight: '4px'}}></span>
        <div className="card-arrow" style={{color: '#7c3aed'}}><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg></div>
      </div>
    </div>

    
    <div className="choice-card" id="favs-card" onClick={(e) => act('go(\'favs\')')(e)} style={{background: 'linear-gradient(135deg,#fff1f2,#ffe4e6)', border: '2px solid #fda4af', display: favs.length > 0 ? 'flex' : 'none'}}>
      <div className="card-icon" style={{background: 'linear-gradient(135deg,#ffe4e6,#fecdd3)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{fontSize: '28px', lineHeight: '1'}}>❤️</span></div>
      <div style={{flex: '1'}}>
        <div className="card-title" style={{color: '#be123c'}}>المفضلة</div>
        <div className="card-sub" id="favs-card-sub">{favs.length > 0 ? favs.length + ' عقار محفوظ' : 'العقارات المحفوظة'}</div>
      </div>
      <div className="card-arrow" style={{color: '#be123c'}}><svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg></div>
    </div>

    
    <div id="home-featured-section" style={{display: showFeatured ? 'block' : 'none', marginTop: '18px'}}>
      <style dangerouslySetInnerHTML={{__html: "\n        #home-featured-scroll::-webkit-scrollbar{display:none}\n        .hf-card{background:white;border-radius:20px;flex-shrink:0;width:210px;scroll-snap-align:start;box-shadow:0 6px 28px rgba(10,22,40,.10);border:1.5px solid #f0ece0;overflow:hidden;cursor:pointer;transition:transform .25s,box-shadow .25s}\n        .hf-card:active{transform:scale(.97)}\n        .hf-img{height:118px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}\n        .hf-img img{width:100%;height:100%;object-fit:cover;display:block}\n        .hf-img-icon{width:58px;height:58px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 6px 20px rgba(0,0,0,.18)}\n        .hf-deal-badge{position:absolute;top:10px;right:10px;color:white;font-size:10px;font-weight:800;padding:3px 10px;border-radius:50px;font-family:'Cairo',sans-serif}\n        .hf-time-badge{position:absolute;top:10px;left:10px;background:rgba(10,22,40,.72);color:rgba(255,255,255,.9);font-size:9px;font-weight:700;padding:3px 8px;border-radius:50px;backdrop-filter:blur(4px)}\n        .hf-code-badge{position:absolute;bottom:10px;left:10px;background:rgba(201,168,76,.92);color:#0a1628;font-size:9px;font-weight:800;padding:2px 8px;border-radius:50px;font-family:'Cairo',sans-serif}\n        .hf-body{padding:12px 12px 10px}\n        .hf-name{font-size:13px;font-weight:900;color:#1a2744;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n        .hf-sea{font-size:11px;color:#0077b6;font-weight:700;margin-bottom:7px;display:flex;align-items:center;gap:3px}\n        .hf-tags{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px;min-height:20px}\n        .hf-tag{font-size:10px;font-weight:700;padding:2px 8px;border-radius:50px}\n        .hf-tag-blue{background:#f0f7ff;color:#023e8a}\n        .hf-tag-purple{background:#f5f0ff;color:#5b21b6}\n        .hf-tag-green{background:#f0fff8;color:#065f46}\n        .hf-footer{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #f5f2ea;padding-top:9px}\n        .hf-price{font-size:15px;font-weight:900;color:#c9a84c;line-height:1.1}\n        .hf-price span{font-size:10px;color:#8a9ab8;font-weight:600;display:block}\n        .hf-btn{background:linear-gradient(135deg,#0a1628,#1a2f5e);color:white;font-size:10px;font-weight:800;padding:6px 13px;border-radius:50px;font-family:'Cairo',sans-serif;border:none;cursor:pointer;white-space:nowrap}\n      "}} />
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', padding: '0 2px'}}>
        <div style={{fontSize: '15px', fontWeight: '900', color: '#0a1628', display: 'flex', alignItems: 'center', gap: '7px'}}>
          <span style={{width: '28px', height: '3px', background: 'linear-gradient(90deg,#c9a84c,#e8d08a)', borderRadius: '2px', display: 'inline-block'}}></span>
          <span id="home-section-title">{featuredAds.length ? '⭐ إعلانات مميزة وأحدث العروض' : '🔥 أحدث الإعلانات'}</span>
        </div>
        <div id="home-section-action" onClick={() => go('tourist')} style={{fontSize: '11px', fontWeight: '800', color: rvAds.length ? '#aaa' : '#0077b6', cursor: 'pointer'}}>{rvAds.length ? 'مسح ›' : 'عرض الكل ›'}</div>
      </div>
      <div id="home-featured-scroll" style={{display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px', scrollSnapType: 'x proximity', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none'}}>
        {dbLoading && latestAds.length === 0 ? (
          /* سكيلتون بنفس مقاس كارت العروض الحقيقي (210×270) — مفيش قفزة لما البيانات توصل */
          [0, 1, 2].map((i) => (
            <div className="hf-card sk-hf" key={'sk' + i} aria-hidden="true">
              <div className="sk-hf-img skeleton" />
              <div className="sk-hf-body">
                <div className="sk-line w80 h16 skeleton" />
                <div className="sk-line w60 skeleton" />
                <div className="sk-line w40 skeleton" />
                <div className="sk-line w100 h20 skeleton" style={{ marginTop: 'auto' }} />
              </div>
            </div>
          ))
        ) : null}
        {(rvAds.length ? rvAds.map((x) => ({ ad: x.ad, badge: rvTimeLabel(x.ts) })) : latestAds.map((a) => ({ ad: a, badge: a.featured ? '⭐ مميز' : 'جديد' }))).map(({ ad, badge }, i) => {
          const st = PROP_BG[ad.propType] || PROP_BG.apt;
          const dealColor = ad.dealType === 'sale' ? '#0a1628' : '#0077b6';
          const dealLabel = ad.dealType === 'sale' ? 'تمليك' : (ad.rentType || 'إيجار');
          const tags: string[] = [];
          if (ad.size) tags.push(['apt','house','chalet'].includes(ad.propType || '') ? arDigits(ad.size) + ' غرف' : arDigits(ad.size) + ' م²');
          if (ad.aptArea) tags.push(arDigits(ad.aptArea) + ' م²');
          if (ad.aptFurnish) tags.push(ad.aptFurnish);
          if (ad.finishVal) tags.push(ad.finishVal);
          return (
            <div className="hf-card" key={ad.id + i} onClick={() => openPropModal(ad.id)}>
              <div className="hf-img" style={{ background: st.bg }}>
                {ad.photos && ad.photos.length
                  ? <img src={ad.photos[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <div className="hf-img-icon" style={{ background: st.iconBg }}>{HF_ICON[ad.propType] || '🏠'}</div>}
                <div className="hf-deal-badge" style={{ background: dealColor }}>{dealLabel}</div>
                {badge ? <div className="hf-time-badge">{badge}</div> : null}
                {ad.adCode ? <div className="hf-code-badge">#{arDigits(ad.adCode)}</div> : null}
              </div>
              <div className="hf-body">
                <div className="hf-name">{(PROP_LABEL[ad.propType] || 'عقار') + (ad.compoundName ? ' — ' + ad.compoundName : '') + ' — ' + (ad.subRegion ? ad.subRegion + '، ' + ad.region : ad.region)}</div>
                <div className="hf-sea" style={{ visibility: ad.nearSea ? 'visible' : 'hidden' }}>{ad.nearSea ? '🌊 ' + ad.nearSea : '_'}</div>
                <div className="hf-tags">{tags.map((t, ti) => <span className="hf-tag hf-tag-blue" key={ti}>{t}</span>)}</div>
                <div className="hf-footer">
                  <div className="hf-price">{Number(ad.price).toLocaleString('ar-EG')} <span>{priceUnit(ad)}</span></div>
                  <button className="hf-btn">تفاصيل</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>

  </div>
  );
}
