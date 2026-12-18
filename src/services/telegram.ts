/* إشعار الأدمن بإعلان جديد — عبر /api/telegram (التوكن على السيرفر) */
import type { Ad } from '../types';
import { PROP_LABELS } from '../constants';

export async function notifyAdminNewAd(ad: Ad) {
  try {
    const propLabel = PROP_LABELS[ad.propType || ''] || 'عقار';
    const dealLabel = ad.dealType === 'sale' ? 'تمليك' : ('إيجار' + (ad.rentType ? ' ' + ad.rentType : ''));
    const price = Number(ad.price || 0).toLocaleString('ar-EG') + ' ج.م';
    const size = ad.size
      ? (['apt', 'house', 'chalet'].includes(ad.propType || '') ? ad.size + ' غرف' : ad.size + ' م²')
      : '';
    const area = ad.aptArea ? ad.aptArea + ' م²' : '';

    const lines = [
      '🔔 *إعلان جديد في ديار*', '──────────────────',
      '🏠 ' + propLabel + ' — ' + dealLabel,
      '📍 ' + (ad.region || 'غير محدد'),
      '💰 ' + price,
    ];
    if (ad.subRegion) lines.push('📍 الحي: ' + ad.subRegion);
    if (ad.compoundName) lines.push('🏘️ ' + ad.compoundName);
    if (size) lines.push('📐 ' + size);
    if (area) lines.push('🏢 ' + area);
    if (ad.nearSea) lines.push('🌊 ' + ad.nearSea);
    if (ad.chaletPool) lines.push('🏊 ' + ad.chaletPool);
    if (ad.finishVal) lines.push('🎨 ' + ad.finishVal);
    if (ad.desc) lines.push('📝 ' + ad.desc.slice(0, 100) + (ad.desc.length > 100 ? '...' : ''));
    lines.push('──────────────────');
    lines.push('👤 ' + (ad.ownerName || '—'));
    lines.push('📞 ' + (ad.phone || '—'));
    if (ad.adCode) lines.push('🔢 كود: #' + ad.adCode);
    lines.push('──────────────────');
    lines.push('⚡ راجع لوحة الأدمن للنشر');

    await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: lines.join('\n') }),
    });
  } catch (e: any) {
    console.error('notifyAdminNewAd error:', e.message);
  }
}
