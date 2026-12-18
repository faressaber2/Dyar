import { useEffect, useState } from 'react';
import type { Ad } from '../types';
import { cachedRating, ensureRating, type RatingStats } from '../lib/cardRatings';
import { arDigits, PROP_LABEL, PROP_ICON, escapeHTML } from '../lib/ads';
import { getViews } from '../lib/storage';

/* بطاقة الإعلان — نفس markup وأصناف buildAdCards في app.js */
export default function ListingCard({
  ad, isFav, onOpen, onFav, onContact, onShare, verified,
}: {
  ad: Ad;
  isFav: boolean;
  onOpen: () => void;
  onFav: (e: React.MouseEvent) => void;
  onContact: (e: React.MouseEvent) => void;
  onShare: (e: React.MouseEvent) => void;
  verified?: boolean;
}) {
  const isFeatured = !!ad.featured;
  let isNew = false;
  try {
    const t = new Date((ad as any).submitted_ts || (ad as any).submittedAt);
    isNew = Date.now() - t.getTime() < 48 * 3600 * 1000 && !isNaN(t.getTime());
  } catch (e) {}

  const tags: string[] = [];
  if (ad.size) tags.push((['apt', 'house', 'chalet'].includes(ad.propType || ''))
    ? '🛏 ' + arDigits(ad.size) + ' غرف' : '📐 ' + arDigits(ad.size) + ' م²');
  if (ad.aptArea) tags.push('📐 ' + arDigits(ad.aptArea) + ' م²');
  if (ad.nearSea) tags.push('🌊 ' + ad.nearSea);
  if ((ad as any).floor && (ad as any).floor !== '') tags.push('🏢 دور ' + arDigits((ad as any).floor));
  if (ad.finishVal) tags.push('🎨 ' + ad.finishVal);
  if (ad.aptFurnish) tags.push('🛋 ' + ad.aptFurnish);

  /* شارة تقييم السمسار — نفس nc-rating-badge في الأصل: تحميل ثم من الكاش أو Firebase */
  const ratingPhone = (ad.phone || (ad as any).submitterPhone || '') as string;
  const [rating, setRating] = useState<RatingStats | null>(() => (ratingPhone ? cachedRating(ratingPhone) : null));
  useEffect(() => {
    if (!ratingPhone) { setRating(null); return; }
    const hit = cachedRating(ratingPhone);
    if (hit) { setRating(hit); return; }
    let alive = true;
    ensureRating(ratingPhone).then((r) => { if (alive) setRating(r); });
    return () => { alive = false; };
  }, [ratingPhone]);

  const firstPhoto = ad.photos && ad.photos.length ? ad.photos[0] : null;
  const viewCount = getViews(ad.id);
  const WA = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

  return (
    <div className={'nc-card' + (isFeatured ? ' nc-featured' : '')} id={'card-' + ad.id} onClick={onOpen}>
      <div className="nc-img" style={{ position: 'relative' }}>
        {firstPhoto
          ? <img src={firstPhoto} alt="صورة" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <span style={{ fontSize: '62px' }}>{PROP_ICON[ad.propType || ''] || '🏠'}</span>}
        <div className="nc-img-top">
          <div className="nc-badges">
            {ad.dealType === 'sale'
              ? <span className="nc-badge nc-sale">تمليك</span>
              : <span className="nc-badge nc-rent">{ad.rentType || 'إيجار'}</span>}
            {isFeatured && <span className="nc-badge nc-feat">⭐ مميز</span>}
            {isNew && <span className="nc-badge nc-new">✨ جديد</span>}
          </div>
          <button className={'nc-fav' + (isFav ? ' on' : '')} id={'fav-' + ad.id} onClick={onFav}>
            {isFav ? '❤️' : '🤍'}
          </button>
        </div>
        <div className="nc-over">
          <div className="nc-title">{(PROP_LABEL[ad.propType || ''] || 'عقار') + ' في ' + escapeHTML(ad.region)}</div>
          <div className="nc-loc">📍 {escapeHTML(ad.region)} · مطروح</div>
        </div>
      </div>
      <div className="nc-body">
        <div style={{ flex: 1 }}>
          <div className="nc-price">{Number(ad.price).toLocaleString('ar-EG')} <small>ج.م</small></div>
          {ad.adCode ? <div style={{ fontSize: '10px', color: '#8a9ab8', fontWeight: 700, marginTop: '2px', direction: 'rtl' }}>كود {arDigits(ad.adCode)}</div> : null}
          {tags.length ? <div className="nc-tags" style={{ marginTop: '6px' }}>{tags.map((t, i) => <span className="nc-tag" key={i}>{t}</span>)}</div> : null}
          {viewCount > 0 ? <div style={{ fontSize: '10px', color: '#8a9ab8', marginTop: '5px' }}>👁️ {arDigits(viewCount)} مشاهدة</div> : null}
          {ad.ownerName ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f0ece0' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e8e2d4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                {(ad as any).brokerPhoto
                  ? <img src={escapeHTML((ad as any).brokerPhoto)} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  : ((ad as any).brokerType === 'سمسار' ? '🤝' : '🏠')}
                {verified ? <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '12px', height: '12px', background: 'linear-gradient(135deg,#0ea5e9,#0284c7)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '7px', color: 'white', border: '1.5px solid white', fontWeight: 900 }}>✓</div> : null}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: '#3d4a5c', fontWeight: 700 }}>
                    {escapeHTML(ad.ownerName)}{(ad as any).brokerType ? ' · ' + escapeHTML((ad as any).brokerType) : ''}
                  </span>
                  {verified ? <span className="verified-badge-card">✓ موثق</span> : null}
                </div>
                {ratingPhone ? (
                  <span className="nc-rating-badge" data-rating-phone={escapeHTML(ratingPhone)}>
                    {rating && rating.count
                      ? <>{'⭐ ' + rating.avg.toFixed(1)} <small>({rating.count})</small></>
                      : (rating ? null : <span className="nc-rating-loading" />)}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
          <button className="nc-wa" onClick={onContact} style={{ width: 'auto', padding: '10px 13px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="20" height="20"><path d={WA} /></svg>
          </button>
          <button className="nc-share" onClick={onShare} style={{ width: 'auto', padding: '8px 13px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#f0f7ff,#e0eeff)', border: '1.5px solid #93c5fd', borderRadius: '12px', cursor: 'pointer', transition: 'all .2s' }} title="مشاركة الإعلان">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#0077b6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
