/* منطق الأرقام/السعر — نقي بدون أي اعتماديات، عشان يتحاكم ضد الأصل في tests/parity.mjs */
const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export const toEn = (s: unknown) => String(s ?? '').replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));
export const toAr = (s: unknown) => String(s ?? '').replace(/\d/g, (d) => AR[Number(d)]);

/* نفس formatPriceInput في app.js: أرقام فقط (عربي أو إنجليزي) ثم كتابة بالعربي مع فاصلة */
export function formatPriceValue(value: unknown): string {
  const raw = toEn(value).replace(/[^\d]/g, '');
  const num = parseInt(raw, 10);
  if (raw === '' || isNaN(num)) return '';
  return toAr(num.toLocaleString('ar-EG'));
}

/* نفس updatePriceHint: نص الهنت أو '' */
export function priceHint(value: unknown): string {
  const raw = toEn(value).replace(/[^\d]/g, '');
  const num = parseInt(raw, 10);
  return (raw && num > 0) ? '💰 ' + toAr(num.toLocaleString('ar-EG')) + ' ج.م' : '';
}
