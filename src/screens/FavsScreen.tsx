import { useApp } from '../context/AppContext';
import ListingCard from '../components/ListingCard';
import SkeletonCards from '../components/SkeletonCards';
import { contactOwner, shareAd } from '../lib/ads';

/* شاشة المفضلة — محوّلة إلى Tailwind. القيم من computed styles للأصل الحيّ عند 390px.
   الحاوية كانت .listing-grid: flex بفجوة 12px، وبتتحول grid بعمودين من 900px وتلاتة من 1280px. */

const BACK =
  'inline-flex items-center gap-[8px] bg-white text-[#0a1628] font-bold font-[Cairo,sans-serif] cursor-pointer text-[13px] px-[18px] py-[10px] rounded-[50px] border-[1.5px] border-[rgba(10,22,40,.1)] shadow-[0_1px_4px_rgba(10,22,40,.06)] mb-[24px] hover:bg-[#0d1f38] hover:text-white hover:border-[#0d1f38]';

export default function FavsScreen({ active }: { active?: boolean }) {
  const { favs, db, dbLoading, dbError, refreshDB, go, toast, toggleFav, openPropModal } = useApp();
  const ads = (db.approved || []).filter((a) => favs.indexOf(a.id) !== -1);
  /* نفس renderFavs في الأصل: لو فيه مفضلات لكن البيانات لسه بتحمّل → «جاري التحميل...»
     بدل ما نعرض «لا توجد مفضلات بعد» غلط وتتبدّل بعد لحظة */
  const loading = favs.length > 0 && ads.length === 0 && dbLoading;

  return (
    <div id="s-favs" className={'screen' + (active ? ' active' : '')}>
      <button className={BACK} onClick={() => go('home')}>← رجوع</button>
      <div className="sec-title text-center text-[22px] font-black [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased]">❤️ المفضلة</div>
      <div className="text-[13px] text-[#3d4a5c] text-center mt-[5px] mb-[28px]" id="favs-sub">{ads.length ? ads.length + ' عقار محفوظ' : ''}</div>
      <div className="flex flex-col gap-[12px] min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-[18px] min-[1280px]:grid-cols-3 [&>*]:[content-visibility:auto] [&>*]:[contain-intrinsic-size:auto_300px]" id="favs-grid">
        {loading ? (
          /* سكيلتون بدل السبينر — نفس مقاس كارت العقار */
          <SkeletonCards count={3} />
        ) : dbError && !ads.length ? (
          <div className="block w-full px-[20px] py-[50px] text-center text-[#3d4a5c]">
            <div className="text-[56px] mb-[12px]">📡</div>
            <div className="font-bold text-[16px] text-[#1a2744] mb-[6px]">تعذّر تحميل المفضلة</div>
            <div className="text-[13px] mb-[16px]">اتأكد من اتصال الإنترنت وجرّب تاني</div>
            <button onClick={() => refreshDB(true)} className="bg-[#0a1628] text-white font-bold text-[13px] px-[22px] py-[11px] rounded-[50px] border-0 cursor-pointer font-[Cairo,sans-serif]">🔄 حاول تاني</button>
          </div>
        ) : !ads.length ? (
          <div className="block w-full px-[20px] py-[50px] text-center text-[#3d4a5c]">
            <div className="text-[60px] mb-[12px]">🤍</div>
            <div className="font-bold text-[16px] text-[#1a2744] mb-[6px]">لا توجد مفضلات بعد</div>
            <div className="text-[13px]">اضغط ❤️ على أي إعلان لحفظه</div>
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
