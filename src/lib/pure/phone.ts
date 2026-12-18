/* تطبيع رقم الموبايل — نقي، منقول من _normPhone في app.js (أرقام عربية/فارسية، مسافات، +20/0020) */
export function normPhone(v: unknown): string {
  let s = String(v == null ? '' : v);
  s = s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  s = s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  s = s.replace(/[\s\-\(\)\.\u00A0]/g, '');
  s = s.replace(/^\+/, '');
  s = s.replace(/^00/, '');
  s = s.replace(/^20/, '0');
  return s;
}

/* فحص إن الملف صورة — منقول من _isImage في app.js (بيقبل HEIC/HEIF من iOS) */
export function isImage(f: { type?: string; name?: string }): boolean {
  const type = String(f?.type || '');
  const name = String(f?.name || '');
  return type.startsWith('image/') || /\.(heic|heif)$/i.test(name);
}

/* مفتاح سجل البحث في إعلاناتي — منقول من _myAdsRecentSearchesKey */
export function myAdsRecentSearchesKey(phone?: string | null): string {
  return 'diyar_myads_recent_searches_' + (phone || 'guest');
}
