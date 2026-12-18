/* ════════ تعديل الإعلان + تمييز الإعلان (مودال الدفع) — منقول من app.js ════════ */
import { el, val, setText } from './dom';
import { loadDB, saveDB, saveAdToSB, loadSettings } from './storage';
import { waClean } from '../utils/arabic';
import { PROP_LABEL } from './ads';
import { ADMIN_NUMBER } from '../constants';
import type { Ad } from '../types';

let deps = {
  toast: (_m: string) => {},
  refreshMyAds: () => {},
};
export function configureEditAd(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

let _editingAdId: string | null = null;
let _editingAdSource: 'pending' | 'approved' | null = null;

export function openEditModal(id: string, source: 'pending' | 'approved') {
  const db = loadDB();
  const list = source === 'pending' ? (db.pending || []) : (db.approved || []);
  const ad: any = list.find((a) => a.id === id);
  if (!ad) { deps.toast('⚠️ الإعلان غير موجود'); return; }
  _editingAdId = id;
  _editingAdSource = source;
  const set = (elId: string, v: string) => { const e = el(elId); if (e) e.value = v; };
  set('edit-name', ad.ownerName || '');
  set('edit-region', ad.region || '');
  set('edit-price', ad.price || '');
  set('edit-size', ad.size || '');
  set('edit-phone', ad.phone || '');
  set('edit-desc', ad.desc || '');
  setText('edit-size-lbl', (ad.propType === 'apt' || ad.propType === 'house' || ad.propType === 'chalet') ? 'عدد الغرف' : 'المساحة (م²)');
  const disp = el('edit-region-display');
  if (disp) {
    if (ad.region) { disp.textContent = ad.region; disp.className = 'diyar-select-chosen'; }
    else { disp.textContent = 'اختر المنطقة...'; disp.className = 'diyar-select-placeholder'; }
  }
  const ov = el('edit-overlay');
  if (ov) ov.classList.remove('hidden');
}

export function closeEditModal() {
  const ov = el('edit-overlay');
  if (ov) ov.classList.add('hidden');
  _editingAdId = null;
  _editingAdSource = null;
}

export function saveEditAd() {
  if (!_editingAdId) return;
  const db = loadDB();
  const list = _editingAdSource === 'pending' ? (db.pending || []) : (db.approved || []);
  const ad: any = list.find((a) => a.id === _editingAdId);
  if (!ad) { deps.toast('⚠️ الإعلان غير موجود'); closeEditModal(); return; }
  const newName = val('edit-name');
  const newRegion = (el('edit-region') || {}).value || '';
  const newPrice = (el('edit-price') || {}).value || '';
  const newPhone = val('edit-phone');
  const newDesc = val('edit-desc');
  const newSize = (el('edit-size') || {}).value || '';
  if (!newName) { deps.toast('⚠️ أدخل الاسم'); return; }
  if (!newRegion) { deps.toast('❌ اختر المنطقة من القائمة'); return; }
  if (!newPrice || isNaN(Number(newPrice)) || Number(newPrice) <= 0) { deps.toast('❌ السعر يجب أن يكون رقمًا أكبر من الصفر'); return; }
  if (!newPhone || !/^(010|011|012|015)\d{8}$/.test(newPhone)) { deps.toast('⚠️ رقم غير صحيح'); return; }
  ad.ownerName = newName;
  ad.region = newRegion;
  ad.price = newPrice;
  ad.phone = newPhone;
  ad.desc = newDesc;
  ad.size = newSize;
  ad.editedAt = new Date().toLocaleString('ar-EG');
  saveDB(db);
  const adStatus = _editingAdSource === 'pending' ? 'pending' : 'approved';
  saveAdToSB(ad as Ad, adStatus).catch((e: any) => console.error('saveEditAd SB error:', e?.message));
  closeEditModal();
  deps.refreshMyAds();
  deps.toast('✅ تم حفظ التعديلات');
}

/* ── تمييز الإعلان (مودال الدفع) ── */
let _featuredAdId: string | null = null;

export function requestFeaturedFromMyAds(id: string) {
  const db = loadDB();
  const ad: any = (db.approved || []).find((a) => a.id === id) || (db.pending || []).find((a) => a.id === id);
  if (!ad) return;
  if (ad.featured) { deps.toast('⭐ إعلانك مميز بالفعل!'); return; }
  _featuredAdId = id;
  const settings = loadSettings();
  setText('pay-wallet-num', String(settings.vodafoneNum || '01005581620'));
  setText('pay-price-pill', String(settings.featuredPrice || '50'));
  setText('pay-price-step', String(settings.featuredPrice || '50'));
  const ov = el('pay-overlay');
  if (ov) ov.classList.remove('hidden');
}

export function closePayOverlay() {
  const ov = el('pay-overlay');
  if (ov) ov.classList.add('hidden');
  _featuredAdId = null;
}

export function copyWalletNum() {
  const num = String((el('pay-wallet-num') || {}).textContent || '');
  if (navigator.clipboard) {
    navigator.clipboard.writeText(num).then(() => deps.toast('📋 تم نسخ الرقم: ' + num)).catch(() => deps.toast('الرقم: ' + num));
  } else deps.toast('الرقم: ' + num);
}

export function sendFeaturedFromPopup() {
  const db = loadDB();
  let ad: any = null;
  if (_featuredAdId) {
    ad = (db.approved || []).find((a) => a.id === _featuredAdId) || (db.pending || []).find((a) => a.id === _featuredAdId);
  }
  const settings = loadSettings();
  const waNum = String(settings.adminWa || ADMIN_NUMBER).replace(/^0/, '20');
  const price = settings.featuredPrice || '50';
  let msg = '⭐ *طلب تمييز إعلان*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  if (ad) {
    msg += '🔢 *كود الإعلان:* ' + (ad.adCode ? '#' + ad.adCode : '(بدون كود)') + '\n';
    msg += '👤 *المعلن:* ' + ad.ownerName + '\n';
    msg += '📞 *الواتساب:* ' + ad.phone + '\n';
    msg += '🏠 *النوع:* ' + (PROP_LABEL[ad.propType] || ad.propType) + '\n';
    msg += '📍 *المنطقة:* ' + ad.region + '\n';
    msg += '💰 *السعر:* ' + Number(ad.price).toLocaleString('ar-EG') + ' ج.م\n';
    if (ad.size) msg += ((ad.propType === 'apt' || ad.propType === 'house' || ad.propType === 'chalet') ? '🛏 *الغرف:* ' : '📐 *المساحة:* ') + ad.size + '\n';
  }
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '💳 *تم تحويل ' + price + ' ج.م فودافون كاش*\nرجاء تمييز الإعلان بالإطار الذهبي ⭐🙏';
  window.open('https://wa.me/' + waNum + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
  closePayOverlay();
  deps.toast('📲 تم فتح واتساب — أرسل إيصال التحويل للإدارة');
}

/* زر «تواصل واتساب لتمييز إعلانك» في فورم الإضافة (sendFeaturedRequest في app.js) */
export function sendFeaturedRequest() {
  const settings = loadSettings();
  const waNum = String(settings.adminWa || ADMIN_NUMBER).replace(/^0/, '20');
  const price = settings.featuredPrice || '50';
  const dl: Record<string, string> = { sale: 'تمليك', rent: 'إيجار' };
  const propType = (el('propType') || {}).value || '';
  const dealType = (el('dealType') || {}).value || '';
  const name = val('owner-name') || '—';
  const phone = val('phone') || '—';
  const region = (el('region') || {}).value || '—';
  const adPrice = (el('price') || {}).value || '';
  const size = (el('size') || {}).value || '';
  const desc = val('desc');
  const rentType = dealType === 'rent' && (propType === 'apt' || propType === 'house' || propType === 'chalet') ? ((el('rentType') || {}).value || '') : '';
  const isRooms = propType === 'apt' || propType === 'house' || propType === 'chalet';
  let msg = '⭐ *طلب تمييز إعلان*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '👤 *المعلن:* ' + name + '\n';
  msg += '📞 *الواتساب:* ' + phone + '\n';
  msg += '🏠 *النوع:* ' + (PROP_LABEL[propType] || propType || '—') + ' — ' + (dl[dealType] || '—') + (rentType ? ' (' + rentType + ')' : '') + '\n';
  msg += '📍 *المنطقة:* ' + region + '\n';
  if (adPrice) msg += '💰 *السعر:* ' + Number(adPrice).toLocaleString('ar-EG') + ' ج.م\n';
  if (size) msg += (isRooms ? '🛏 *الغرف:* ' : '📐 *المساحة:* ') + size + (isRooms ? '' : ' م²') + '\n';
  if (desc) msg += '📝 ' + desc + '\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '💳 *تم تحويل ' + price + ' ج.م فودافون كاش*\n';
  msg += 'رجاء تمييز الإعلان بالإطار الذهبي ⭐🙏';
  window.open('https://wa.me/' + waNum + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
}
