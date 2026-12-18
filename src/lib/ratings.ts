/* ════════ التقييمات + مودال إعلانات السمسار + مودال التقييم — منقول من app.js ════════ */
import { el, setHtml, setText, show, lockScroll, unlockScroll } from './dom';
import { fbGetAll, fbSet, fbGetDoc } from '../services/firebase';
import { loadDB, loadUsers } from './storage';
import { escapeHTML, waClean } from '../utils/arabic';
import { PROP_LABEL, PROP_ICON } from './ads';
import type { AppUser } from '../types';

type Deps = {
  user: () => AppUser | null;
  toast: (m: string) => void;
  go: (id: string) => void;
  openPropModal: (id: string) => void;
};
let d: Deps = { user: () => null, toast: () => {}, go: () => {}, openPropModal: () => {} };
export function configureRatings(x: Partial<Deps>) { d = { ...d, ...x }; }
const myPhone = () => (d.user() || ({} as AppUser)).phone || '';

export async function fbGetBrokerRatings(brokerPhone: string): Promise<any[]> {
  try {
    return await fbGetAll('broker_ratings', (ref: any) => ref.where('brokerPhone', '==', brokerPhone));
  } catch (e: any) { console.error('fbGetBrokerRatings error:', e?.message); return []; }
}

export function ratingStats(ratings: any[]) {
  const count = ratings.length;
  if (!count) return { avg: 0, count: 0 };
  const sum = ratings.reduce((s, r) => s + (Number(r.stars) || 0), 0);
  return { avg: sum / count, count };
}

export async function submitBrokerRating(brokerPhone: string, stars: number, comment: string): Promise<boolean> {
  if (!myPhone()) { d.toast('⚠️ لازم تسجل دخول عشان تقيّم'); return false; }
  if (myPhone() === brokerPhone) { d.toast('⚠️ لا يمكنك تقييم نفسك'); return false; }
  const docId = brokerPhone + '_' + myPhone();
  try {
    await fbSet('broker_ratings', docId, {
      brokerPhone, voterPhone: myPhone(), stars: Number(stars),
      comment: (comment || '').trim(), updatedAt: Date.now(),
    });
    return true;
  } catch (e: any) {
    console.error('submitBrokerRating error:', e?.code, e?.message);
    let msg = '⚠️ حصل خطأ، حاول تاني';
    if (e?.code === 'permission-denied') msg = '⚠️ لا يوجد صلاحية للتقييم — تواصل مع الدعم الفني';
    else if (e?.code === 'unavailable') msg = '⚠️ لا يوجد اتصال بالإنترنت';
    d.toast(msg);
    return false;
  }
}

function buildRatingSummaryHtml(stats: { avg: number; count: number }) {
  if (!stats.count) {
    return '<div style="text-align:center;padding:14px;color:#8a9ab8;font-size:12px;font-weight:700;background:#f8f9fb;border-radius:12px;margin-bottom:10px">لا يوجد تقييمات بعد</div>';
  }
  const starsHtml = '⭐'.repeat(Math.round(stats.avg));
  return '<div style="display:flex;align-items:center;gap:10px;background:#fff8e8;border:1px solid #f0dfa8;border-radius:12px;padding:12px 14px;margin-bottom:10px">' +
    '<div style="font-size:22px;font-weight:900;color:#8a6a1a">' + stats.avg.toFixed(1) + '</div>' +
    '<div style="flex:1">' +
      '<div style="font-size:13px">' + starsHtml + '</div>' +
      '<div style="font-size:11px;color:#8a9ab8;font-weight:700;margin-top:2px">' + stats.count + ' تقييم</div>' +
    '</div>' +
  '</div>';
}

function buildReviewsListHtml(ratings: any[]) {
  const withComments = ratings.filter((r) => r.comment)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, 5);
  if (!withComments.length) return '';
  return '<div style="margin-bottom:12px">' +
    withComments.map((r) => {
      const starsHtml = '⭐'.repeat(Math.round(r.stars));
      return '<div style="background:white;border:1px solid #eef1f6;border-radius:12px;padding:10px 12px;margin-bottom:6px">' +
        '<div style="font-size:11px">' + starsHtml + '</div>' +
        '<div style="font-size:12px;color:#3d4a5c;margin-top:4px">' + escapeHTML(r.comment) + '</div>' +
      '</div>';
    }).join('') +
  '</div>';
}

export async function refreshBrokerRatingSummary(phone: string) {
  const summaryEl = el('broker-rating-summary');
  if (!summaryEl || !phone) return;
  try {
    const ratings = await fbGetBrokerRatings(phone);
    const stats = ratingStats(ratings);
    if (stats.count) {
      const rounded = Math.round(stats.avg);
      let starsHtml = '';
      for (let i = 1; i <= 5; i++) starsHtml += (i <= rounded ? '⭐' : '☆');
      summaryEl.innerHTML = '<span style="font-size:14px;letter-spacing:1px">' + starsHtml + '</span>' +
        '<span style="margin-right:6px">' + stats.avg.toFixed(1) + ' من ' + stats.count + ' تقييم</span>';
    } else {
      summaryEl.textContent = 'لا يوجد تقييمات بعد';
    }
  } catch (e) { /* تجاهل بصمت */ }
}

/* ── مودال إعلانات السمسار ── */
export async function openBrokerAds(phone: string, name: string) {
  name = decodeURIComponent(name || '');
  const db = loadDB();
  const brokerAds = (db.approved || []).filter((a: any) => a.phone === phone || a.submitterPhone === phone);
  const users = loadUsers();
  const brokerUser = users.find((u: any) => u.phone === phone || u.profile_phone === phone);
  const isVerified = brokerUser && brokerUser.verified;
  const bPhoto = brokerUser && brokerUser.profile_photo ? brokerUser.profile_photo : '';
  const bType = brokerUser && brokerUser.profile_type ? brokerUser.profile_type : '';

  const avatarInner = bPhoto
    ? '<img src="' + bPhoto + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'
    : (bType === 'سمسار' ? '🤝' : '🏠');

  const verifiedBadge = isVerified ? '<span class="verified-badge" style="margin-right:0">موثق</span>' : '';

  const ratings = await fbGetBrokerRatings(phone);
  const ratingSummaryHtml = buildRatingSummaryHtml(ratingStats(ratings));
  const reviewsListHtml = buildReviewsListHtml(ratings);
  const isOwnProfile = myPhone() === phone;
  const shareRatingLinkHtml = isOwnProfile
    ? '<button onclick="shareRatingLink(\'' + phone + '\')" style="width:100%;background:linear-gradient(135deg,#25d366,#1da851);color:white;border:none;padding:11px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:800;font-size:12px;cursor:pointer;margin-bottom:12px;display:flex;align-items:center;justify-content:center;gap:6px">📤 شارك رابط التقييم مع عملائك</button>'
    : '';

  let html = '<div style="position:relative">' +
    '<button onclick="closeBrokerAdsBtn()" style="position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.15);border:none;cursor:pointer;font-size:16px;color:white;z-index:2">✕</button>' +
    '<div class="broker-ads-header">' +
      '<div style="display:flex;align-items:center;gap:14px">' +
        '<div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#c9a84c,#e8d08a);display:flex;align-items:center;justify-content:center;font-size:24px;overflow:hidden;border:2px solid rgba(201,168,76,.4)">' + avatarInner + '</div>' +
        '<div>' +
          '<div style="font-size:18px;font-weight:900;color:white">' + escapeHTML(name) + '</div>' +
          (bType ? '<div style="font-size:12px;color:rgba(255,255,255,.6)">' + escapeHTML(bType) + '</div>' : '') +
          verifiedBadge +
        '</div>' +
      '</div>' +
      '<div style="margin-top:12px;font-size:13px;color:rgba(255,255,255,.7)">' +
        '🏘️ ' + brokerAds.length + ' عقار' + (brokerAds.length === 1 ? ' معروض' : ' معروضة') +
      '</div>' +
    '</div>' +
    '<div style="padding:12px">' +
    ratingSummaryHtml +
    shareRatingLinkHtml +
    reviewsListHtml;

  if (!brokerAds.length) {
    html += '<div style="text-align:center;padding:40px;color:#8a9ab8"><div style="font-size:48px">🏠</div><div style="font-size:14px;font-weight:700;margin-top:12px">لا توجد عقارات معروضة حالياً</div></div>';
  } else {
    html += brokerAds.map((a: any) => {
      const imgHtml = a.photos && a.photos.length
        ? '<img src="' + a.photos[0] + '" style="width:60px;height:60px;border-radius:10px;object-fit:cover;flex-shrink:0">'
        : '<div style="width:60px;height:60px;border-radius:10px;background:#e8e2d4;display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0">' + (PROP_ICON[a.propType] || '🏠') + '</div>';
      const tags: string[] = [];
      if (a.size) tags.push((a.propType === 'apt' || a.propType === 'house' || a.propType === 'chalet') ? a.size + ' غرف' : a.size + ' م²');
      if (a.floor) tags.push('دور ' + a.floor);
      if (a.nearSea) tags.push(a.nearSea);
      return '<div style="display:flex;gap:12px;background:white;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #e8e2d4;cursor:pointer" onclick="openPropModal(\'' + a.id + '\')">' +
        imgHtml +
        '<div style="flex:1;min-width:0">' +
          '<div style="font-size:13px;font-weight:800;color:#0a1628">' + (PROP_LABEL[a.propType] || 'عقار') + ' في ' + escapeHTML(a.region) + '</div>' +
          '<div style="font-size:16px;font-weight:900;color:#c9a84c;margin:2px 0">' + Number(a.price).toLocaleString('ar-EG') + ' ج.م</div>' +
          (tags.length ? '<div style="font-size:11px;color:#8a9ab8">' + tags.join(' · ') + '</div>' : '') +
          (a.dealType === 'sale'
            ? '<span style="font-size:10px;font-weight:800;background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:10px">تمليك</span>'
            : '<span style="font-size:10px;font-weight:800;background:#f0fdf4;color:#166534;padding:2px 8px;border-radius:10px">' + (a.rentType || 'إيجار') + '</span>') +
        '</div>' +
        '<div style="color:#c9a84c;font-size:20px;align-self:center">‹</div>' +
      '</div>';
    }).join('');
  }

  html += '</div></div>';

  setHtml('broker-ads-content', html);
  const ov = el('broker-ads-overlay');
  if (ov) { ov.style.display = 'flex'; setTimeout(() => ov.classList.add('open'), 10); }
  lockScroll();
}

export function closeBrokerAds(e?: any) {
  if (e && e.target !== el('broker-ads-overlay')) return;
  closeBrokerAdsBtn();
}
export function closeBrokerAdsBtn() {
  const ov = el('broker-ads-overlay');
  if (ov) { ov.classList.remove('open'); setTimeout(() => { ov.style.display = 'none'; }, 300); }
  unlockScroll();
}

/* ── مودال/صفحة تقييم السمسار ── */
let _rateSelectedStars = 0;

export async function openRateBrokerPage(brokerPhone: string) {
  if (!myPhone()) {
    (window as any)._pendingRateBrokerPhone = brokerPhone;
    d.go('login');
    return;
  }
  if (myPhone() === brokerPhone) { d.toast('⚠️ لا يمكنك تقييم نفسك'); return; }
  const users = loadUsers();
  const brokerUser = users.find((u: any) => u.phone === brokerPhone || u.profile_phone === brokerPhone);
  const name = brokerUser ? (brokerUser.profile_name || 'السمسار') : 'السمسار';
  let existing: any = null;
  try { existing = await fbGetDoc('broker_ratings', brokerPhone + '_' + myPhone()); } catch (e) {}
  _rateSelectedStars = existing ? existing.stars : 0;

  const html = '<div style="position:relative;padding:26px 20px 20px;text-align:center">' +
    '<button onclick="closeRateBrokerModalBtn()" style="position:absolute;top:10px;left:10px;width:30px;height:30px;border-radius:50%;background:#f0ece0;border:none;cursor:pointer;font-size:14px;color:#3d4a5c">✕</button>' +
    '<div style="font-size:16px;font-weight:900;color:#0a1628;margin-bottom:4px">قيّم تعاملك مع ' + escapeHTML(name) + '</div>' +
    '<div style="font-size:12px;color:#8a9ab8;margin-bottom:16px">رأيك يساعد عملاء آخرين</div>' +
    '<div id="rate-stars-input" style="font-size:32px;letter-spacing:4px;margin-bottom:14px">' +
      [1, 2, 3, 4, 5].map((n) => '<span class="rate-star" data-val="' + n + '" onclick="_setRateStars(' + n + ')" style="cursor:pointer">' + ((existing && existing.stars >= n) ? '⭐' : '☆') + '</span>').join('') +
    '</div>' +
    '<textarea id="rate-comment-input" placeholder="تعليق اختياري..." style="width:100%;border:1.5px solid #e8e2d4;border-radius:12px;padding:10px;font-family:Cairo,sans-serif;font-size:13px;min-height:70px;margin-bottom:14px;box-sizing:border-box">' + (existing ? escapeHTML(existing.comment || '') : '') + '</textarea>' +
    '<button onclick="_confirmSubmitRating(\'' + brokerPhone + '\')" style="width:100%;background:linear-gradient(135deg,#0a1628,#1a2f5e);color:white;border:none;padding:13px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:800;font-size:14px;cursor:pointer">إرسال التقييم</button>' +
  '</div>';

  setHtml('rate-broker-content', html);
  const ov = el('rate-broker-overlay');
  if (ov) { ov.style.display = 'flex'; setTimeout(() => ov.classList.add('open'), 10); }
  lockScroll();
}

export function closeRateBrokerModal(e?: any) {
  if (e && e.target !== el('rate-broker-overlay')) return;
  closeRateBrokerModalBtn();
}
export function closeRateBrokerModalBtn() {
  const ov = el('rate-broker-overlay');
  if (ov) { ov.classList.remove('open'); setTimeout(() => { ov.style.display = 'none'; }, 300); }
  unlockScroll();
}

export function setRateStars(n: number) {
  _rateSelectedStars = n;
  document.querySelectorAll('.rate-star').forEach((node) => {
    const el2 = node as HTMLElement;
    el2.textContent = Number(el2.dataset.val) <= n ? '⭐' : '☆';
  });
}

export async function confirmSubmitRating(brokerPhone: string) {
  const stars = _rateSelectedStars || 0;
  if (!stars) { d.toast('⚠️ اختار تقييم بالنجوم أولاً'); return; }
  const comment = (el('rate-comment-input') || {}).value || '';
  const ok = await submitBrokerRating(brokerPhone, stars, comment);
  if (ok) {
    d.toast('✅ شكراً لتقييمك');
    closeRateBrokerModalBtn();
  }
}

let _lastHandledRatePhone: string | null = null;
export function checkRateLinkOnLoad() {
  try {
    const params = new URLSearchParams(window.location.search);
    const ratePhone = params.get('rate');
    if (ratePhone && ratePhone !== _lastHandledRatePhone) {
      _lastHandledRatePhone = ratePhone;
      setTimeout(() => { openRateBrokerPage(ratePhone); }, 600);
    }
  } catch (e) {}
}

export function shareRatingLink(brokerPhone: string) {
  if (!brokerPhone) { show('otp-overlay', true, 'flex'); return; }
  const link = window.location.origin + window.location.pathname + '?rate=' + encodeURIComponent(brokerPhone);
  const msg = 'قيّم تعاملك معايا على ديار 🙏\n' + link;
  if (navigator.share) {
    navigator.share({ text: waClean(msg) }).catch(() => {});
  } else {
    window.open('https://wa.me/?text=' + encodeURIComponent(waClean(msg)), '_blank');
  }
}
