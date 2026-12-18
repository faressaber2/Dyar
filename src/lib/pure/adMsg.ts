/* نص معاينة الإعلان قبل الإرسال — منقول حرفيًا من buildAdMsg في app.js (سطر 3020).
   نفس الترتيب ونفس الرموز ونفس الشروط، عشان نص المعاينة يطلع زي الأصل بالحرف. */

const PL: Record<string, string> = { apt: 'شقة', house: 'بيت', chalet: 'شاليه', land: 'أرض', shop: 'محل' };
const DL: Record<string, string> = { sale: 'تمليك', rent: 'إيجار' };
const LM: Record<string, string> = {
  water: 'مياه', gas: 'غاز', elec: 'كهرباء', sewage: 'صرف صحي', elev: 'أسانسير', park: 'جراج', sec: 'أمن',
  seaview: 'إطلالة بحر', furn: 'مفروشة', ac: 'تكييف', pool: 'حمام سباحة', privatebeach: 'شاطئ خاص', gym: 'جيم', compsec: 'كومباوند أمن',
};

export function buildAdMsg(ad: any): string {
  const a = ad || {};
  const isResidential = a.propType === 'apt' || a.propType === 'house' || a.propType === 'chalet';
  let msg = '🔔 *إعلان جديد ينتظر مراجعتك*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '👤 *المعلن:* ' + a.ownerName + '\n';
  msg += '📌 *النوع:* ' + (PL[a.propType] || a.propType) + ' — ' + (DL[a.dealType] || '') + (a.rentType ? ' (' + a.rentType + ')' : '') + '\n';
  msg += '📍 *المنطقة:* ' + a.region + '\n';
  if (a.subRegion) msg += '📍 *الحي:* ' + a.subRegion + '\n';
  if (a.compoundName) msg += '🏘️ *الكومباوند:* ' + a.compoundName + '\n';
  msg += '💰 *السعر:* ' + Number(a.price).toLocaleString('ar-EG') + ' ج.م\n';
  if (a.size) msg += (isResidential ? '🛏 *الغرف:* ' : '📐 *المساحة:* ') + a.size + (!isResidential ? ' م²' : '') + '\n';
  if (a.aptArea) msg += '📐 *المساحة:* ' + a.aptArea + ' م²\n';
  if (a.floor) msg += '🏢 *الدور:* ' + a.floor + '\n';
  if (a.nearSea) msg += '🌊 *قرب البحر:* ' + a.nearSea + '\n';
  if (a.chaletPool) msg += '🏊 *حمام سباحة:* ' + a.chaletPool + '\n';
  if (a.finishVal) msg += '🎨 *التشطيب:* ' + a.finishVal + '\n';
  if (a.aptFurnish) msg += '🛋️ *الفرش:* ' + a.aptFurnish + '\n';
  if (a.aptPayment) msg += '💳 *الدفع:* ' + a.aptPayment + '\n';
  if (a.services && a.services.length) msg += '✅ *الخدمات:* ' + a.services.map((k: string) => LM[k] || k).join(' · ') + '\n';
  if (a.desc) msg += '📝 ' + a.desc + '\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '📞 *واتساب المعلن:* ' + a.phone + '\n';
  msg += '🔗 wa.me/' + String(a.phone || '').replace(/^0/, '20') + '\n';
  msg += '🕐 ' + a.submittedAt + '\n\n';
  msg += 'افتح لوحة التحكم للموافقة أو الرفض ✅❌';
  return msg;
}
