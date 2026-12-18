/* خرائط أسماء الخدمات — نفس خرائط lm في app.js (نسخة الشيبس ونسخة المودال) */
export const LMAP: Record<string, string> = {
  water: 'مياه', gas: 'غاز', elec: 'كهرباء', sewage: 'صرف صحي', elev: 'أسانسير', park: 'جراج',
  sec: 'أمن وحراسة', seaview: 'إطلالة بحر', furn: 'مفروشة', ac: 'تكييف', pool: 'حمام سباحة',
  privatebeach: 'شاطئ خاص', gym: 'جيم', compsec: 'كومباوند أمن',
};

/* app.js:7350 — النسخة اللي بتتعرض في مودال تفاصيل العقار (بإيموجي) */
export const SERVICE_LABELS: Record<string, string> = {
  water: '💧 مياه', gas: '🔥 غاز', elec: '⚡ كهرباء', sewage: '🚰 صرف صحي',
  elev: '🛗 أسانسير', park: '🚗 جراج', sec: '🔒 أمن', seaview: '🌊 إطلالة بحر',
  furn: '🛋 مفروشة', ac: '❄️ تكييف', pool: '🏊 حمام سباحة', gym: '💪 جيم',
  privatebeach: '🏖️ شاطئ خاص', compsec: '🔐 كومباوند أمن',
};

export function servicesSummary(keys: string[]): string {
  const labels = keys.map((k) => LMAP[k] || k);
  return labels.length ? '✅ ' + labels.join(' · ') : '';
}
