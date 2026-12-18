/* تجميع الإحصائيات الزمنية — منطق نقي بدون DOM أو شبكة، منقول من
   _parseAnyDate/_bucketByDay/_bucketByMonth/_cumulative في app.js. */

export function parseAnyDate(raw: any): Date | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d;
  return null;
}

export type Bucket = { key: string; date: Date; count: number };

/* دلاء بالأيام — نافذة للخلف من النهاردة */
export function bucketByDay(items: any[], dateGetter: (it: any) => any, days?: number): Bucket[] {
  const n = days || 14;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const buckets: Bucket[] = [];
  const map: Record<string, Bucket> = {};
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets.push({ key, date: d, count: 0 });
    map[key] = buckets[buckets.length - 1];
  }
  items.forEach((it) => {
    const d = parseAnyDate(dateGetter(it));
    if (!d) return;
    const key = d.toISOString().slice(0, 10);
    if (map[key]) map[key].count++;
  });
  return buckets;
}

/* دلاء بالأشهر — نافذة للخلف من الشهر الحالي */
export function bucketByMonth(items: any[], dateGetter: (it: any) => any, months?: number): Bucket[] {
  const n = months || 6;
  const now = new Date();
  const buckets: Bucket[] = [];
  const map: Record<string, Bucket> = {};
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    buckets.push({ key, date: d, count: 0 });
    map[key] = buckets[buckets.length - 1];
  }
  items.forEach((it) => {
    const d = parseAnyDate(dateGetter(it));
    if (!d) return;
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    if (map[key]) map[key].count++;
  });
  return buckets;
}

/* المجموع التراكمي */
export function cumulative(buckets: Bucket[]): Bucket[] {
  let running = 0;
  return buckets.map((b) => {
    running += b.count;
    return { key: b.key, date: b.date, count: running };
  });
}
