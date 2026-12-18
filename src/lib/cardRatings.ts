/* كاش تقييمات السماسرة على الكروت — نفس دور _brokerRatingCache + _refreshCardRatingBadges في app.js.
   الكارت بيرسم بادج التقييم على طول (حالة تحميل)، وبعدين يتملا من الكاش أو من Firebase. */
import { fbGetBrokerRatings, ratingStats } from './ratings';

export type RatingStats = { avg: number; count: number };

const cache = new Map<string, RatingStats>();
const inflight = new Map<string, Promise<RatingStats>>();

export function cachedRating(phone: string): RatingStats | null {
  return cache.get(phone) || null;
}

export function ensureRating(phone: string): Promise<RatingStats> {
  const hit = cache.get(phone);
  if (hit) return Promise.resolve(hit);
  const running = inflight.get(phone);
  if (running) return running;
  const p = fbGetBrokerRatings(phone)
    .then((rows) => {
      const stats = ratingStats(rows) as RatingStats;
      cache.set(phone, stats);
      return stats;
    })
    .catch(() => {
      /* فشل الجلب — اعتبره بدون تقييمات بدل ما يفضل يعيد المحاولة كل مرة (نفس الأصل) */
      const stats: RatingStats = { avg: 0, count: 0 };
      cache.set(phone, stats);
      return stats;
    })
    .finally(() => { inflight.delete(phone); });
  inflight.set(phone, p);
  return p;
}
