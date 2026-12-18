import { useApp } from '../context/AppContext';
import ListingCard from '../components/ListingCard';
import { contactOwner, shareAd } from '../lib/ads';

/* شاشة المفضلة — نفس markup وأصناف renderFavs في app.js */
export default function FavsScreen({ active }: { active?: boolean }) {
  const { favs, db, go, toast, toggleFav, openPropModal } = useApp();
  const ads = (db.approved || []).filter((a) => favs.indexOf(a.id) !== -1);

  return (
    <div id="s-favs" className={'screen' + (active ? ' active' : '')}>
      <button className="back-btn" onClick={() => go('home')}>← رجوع</button>
      <div className="sec-title">❤️ المفضلة</div>
      <div className="sec-sub" id="favs-sub">{ads.length ? ads.length + ' عقار محفوظ' : 'العقارات التي حفظتها'}</div>
      <div className="listing-grid" id="favs-grid">
        {!ads.length ? (
          <div className="no-listings">
            <div className="nl-ico">💔</div>
            <div style={{ fontWeight: 700, fontSize: '16px', color: '#1a2744', marginBottom: '8px' }}>لا توجد عقارات محفوظة</div>
            <div style={{ fontSize: '13px', color: '#3d4a5c' }}>اضغط على القلب في أي إعلان لحفظه هنا</div>
          </div>
        ) : ads.map((ad) => (
          <ListingCard
            key={ad.id}
            ad={ad}
            isFav
            onOpen={() => openPropModal(ad.id)}
            onFav={(e) => { e.stopPropagation(); toggleFav(ad.id); }}
            onContact={(e) => { e.stopPropagation(); contactOwner(ad, toast); }}
            onShare={(e) => { e.stopPropagation(); shareAd(ad, toast); }}
          />
        ))}
      </div>
    </div>
  );
}
