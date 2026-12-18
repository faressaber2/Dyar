/* ════════ الملف الشخصي / التسجيل / شاشات الحساب — منقول من app.js ════════
   selectAccountType, handleRegPhoto, saveProfile, loadRegisterForm,
   loadAccountScreen, loadBrokerAccountScreen, bacSelectType, handleBacPhoto,
   bacSaveProfile, bacChangePassword, changeUserPassword, deleteMyAccount,
   shareMyProfile, updateBrokerHomeCard, saveUserProfileToSB, fillAddFormFromProfile */
import { el, val, setText, setHtml, show, toggleCls } from './dom';
import {
  loadBrokerProfile, saveBrokerProfileLocal, saveUserToSB, fetchUserByPhone, upsertUserCache,
  loadUsers, saveUsers, loadDB, deleteAdFromSB, loadFavs, getViews, loadSettings,
} from './storage';
import { fbSet, fbDelete } from '../services/firebase';
import { uploadFile } from '../services/cloudinary';
import { hashPassword } from '../utils/crypto';
import { escapeHTML, waClean } from '../utils/arabic';
import { getMyAds, PROP_LABEL } from './ads';
import { refreshBrokerRatingSummary } from './ratings';
import { ADMIN_NUMBER } from '../constants';
import type { AppUser } from '../types';

type Deps = {
  user: () => AppUser | null;
  toast: (m: string) => void;
  go: (id: string) => void;
  confirm: (o: any) => Promise<boolean>;
  setBrokerProfile: (p: any) => void;
};
let d: Deps = {
  user: () => null,
  toast: () => {},
  go: () => {},
  confirm: () => Promise.resolve(false),
  setBrokerProfile: () => {},
};
export function configureProfile(x: Partial<Deps>) { d = { ...d, ...x }; }

const myPhone = () => (d.user() || ({} as AppUser)).phone || '';

/* ── حفظ الملف الشخصي: محلي + مزامنة Firebase ── */
export function saveBrokerProfile(p: any) {
  saveBrokerProfileLocal(p);
  if (p && (p.linkedPhone || p.phone)) saveUserProfileToSB(p).catch(() => {});
}

export async function saveUserProfileToSB(profile: any) {
  try {
    const users = loadUsers();
    const key = profile.linkedPhone || profile.phone;
    const existing = users.find((u) => u.phone === key);
    if (existing) {
      existing.profile_name = profile.name;
      existing.profile_type = profile.accountType;
      existing.profile_phone = profile.phone;
      existing.profile_photo = profile.photo || '';
    } else {
      users.push({
        phone: key, blocked: false, joinedAt: new Date().toLocaleString('ar-EG'),
        profile_name: profile.name, profile_type: profile.accountType,
        profile_phone: profile.phone, profile_photo: profile.photo || '',
      });
    }
    saveUsers(users);
    try {
      const pid = String(key || '').replace(/[^0-9a-zA-Z]/g, '_');
      await fbSet('users', pid, {
        phone: key, blocked: false, joined_at: new Date().toISOString(),
        profile_name: profile.name, profile_type: profile.accountType,
        profile_phone: profile.phone, profile_photo: profile.photo || '',
      });
    } catch (e: any) {
      console.error('saveUserProfileToSB Firebase failed:', e?.message);
    }
  } catch (e: any) {
    console.error('saveUserProfileToSB error:', e?.message);
    if (navigator.onLine) d.toast('⚠️ تعذر مزامنة الملف الشخصي — ' + e?.message);
  }
}

/* ── التسجيل ── */
let _regAccountType = '';
let _regPhotoData = '';
let _regPhotoUploadPromise: Promise<string> | null = null;

export function selectAccountType(type: string) {
  _regAccountType = type;
  toggleCls('acc-broker', 'on', type === 'سمسار');
  toggleCls('acc-owner', 'on', type === 'مالك');
  toggleCls('acc-company', 'on', type === 'شركة تسويق عقاري');
  const isCompany = type === 'شركة تسويق عقاري';
  const lbl = el('reg-name-label');
  const inp = el('reg-name');
  if (lbl) lbl.textContent = isCompany ? 'اسم الشركة' : 'اسمك الكامل';
  if (inp) inp.placeholder = isCompany ? 'مثلاً: شركة النيل للتسويق العقاري' : 'مثلاً: أحمد محمد';
}

export function handleRegPhoto(input: any) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e: any) => {
    const icon = el('reg-avatar-icon');
    const img = el('reg-avatar-img');
    if (icon) icon.style.display = 'none';
    if (img) { img.src = e.target.result; img.style.display = 'block'; }
  };
  reader.readAsDataURL(file);

  _regPhotoData = '';
  _regPhotoUploadPromise = uploadFile(file)
    .then((url) => { _regPhotoData = url; return url; })
    .catch((err: any) => {
      console.error('[ديار] فشل رفع صورة البروفايل:', err?.message);
      d.toast('⚠️ تعذّر رفع الصورة الشخصية — تقدر تكمل بدونها أو تعيد المحاولة');
      return '';
    });
}

export async function saveProfile() {
  const name = val('reg-name');
  const phone = val('reg-phone');
  if (!_regAccountType) { d.toast('⚠️ اختر نوع الحساب (سمسار أو مالك)'); return; }
  if (!name) { d.toast('⚠️ أدخل ' + (_regAccountType === 'شركة تسويق عقاري' ? 'اسم الشركة' : 'اسمك الكامل')); return; }
  if (!phone || !/^(010|011|012|015)\d{8}$/.test(phone)) { d.toast('⚠️ أدخل رقم واتساب صحيح'); return; }
  if (_regPhotoUploadPromise) { try { await _regPhotoUploadPromise; } catch (e) {} }
  const photo = _regPhotoData || (loadBrokerProfile() || {}).photo || '';
  const profile = { name, phone, accountType: _regAccountType, photo, linkedPhone: myPhone() || phone };
  saveBrokerProfile(profile);
  d.setBrokerProfile(profile);
  updateBrokerHomeCard();
  d.toast('✅ تم حفظ حسابك بنجاح!');
  d.go('home');
}

export function loadRegisterForm() {
  const profile = loadBrokerProfile();
  _regAccountType = '';
  ['acc-broker', 'acc-owner', 'acc-company'].forEach((id) => toggleCls(id, 'on', false));
  show('reg-logout-btn', !!d.user(), 'flex');
  const icon = el('reg-avatar-icon');
  const img = el('reg-avatar-img');
  if (profile) {
    _regAccountType = profile.accountType;
    toggleCls('acc-broker', 'on', profile.accountType === 'سمسار');
    toggleCls('acc-owner', 'on', profile.accountType === 'مالك');
    toggleCls('acc-company', 'on', profile.accountType === 'شركة تسويق عقاري');
    const nameInp = el('reg-name');
    const phoneInp = el('reg-phone');
    if (nameInp) nameInp.value = profile.name || '';
    if (phoneInp) phoneInp.value = profile.phone || '';
    const isCompany = profile.accountType === 'شركة تسويق عقاري';
    const lbl = el('reg-name-label');
    if (lbl) lbl.textContent = isCompany ? 'اسم الشركة' : 'اسمك الكامل';
    if (nameInp) nameInp.placeholder = isCompany ? 'مثلاً: شركة النيل للتسويق العقاري' : 'مثلاً: أحمد محمد';
    if (profile.photo && img) {
      if (icon) icon.style.display = 'none';
      img.src = profile.photo; img.style.display = 'block';
      _regPhotoData = profile.photo;
    } else {
      if (icon) icon.style.display = '';
      if (img) img.style.display = 'none';
      _regPhotoData = '';
    }
  } else {
    const nameInp = el('reg-name');
    const phoneInp = el('reg-phone');
    if (nameInp) nameInp.value = '';
    if (phoneInp) phoneInp.value = '';
    if (icon) icon.style.display = '';
    if (img) img.style.display = 'none';
    _regPhotoData = '';
  }
}

/* ── شاشة الحساب العادي ── */
export function loadAccountScreen() {
  if (!d.user()) return;
  const phone = myPhone();
  setText('acc-display-phone', phone);
  setText('acc-phone-display', phone);
  const np = el('acc-new-pass');
  const cp = el('acc-confirm-pass');
  if (np) np.value = '';
  if (cp) cp.value = '';
}

export async function changeUserPassword() {
  const np = el('acc-new-pass');
  const cp = el('acc-confirm-pass');
  if (!np || !cp) return;
  const newPass = String(np.value || '').trim();
  const confPass = String(cp.value || '').trim();
  if (!newPass || newPass.length < 4) { d.toast('⚠️ كلمة المرور يجب أن تكون ٤ أحرف على الأقل'); return; }
  if (newPass !== confPass) { d.toast('❌ كلمتا المرور غير متطابقتين'); return; }
  const hashed = await hashPassword(newPass);
  const me = await fetchUserByPhone(myPhone());
  if (!me) { d.toast('❌ لم يُعثر على حسابك'); return; }
  me.password = hashed;
  upsertUserCache(me);
  saveUserToSB(me).catch((e: any) => console.warn('changeUserPassword sync:', e?.message));
  np.value = '';
  cp.value = '';
  d.toast('✅ تم تغيير كلمة المرور بنجاح');
}

/* ── شاشة حساب السمسار/المالك ── */
let _bacAccountType = '';

export function loadBrokerAccountScreen() {
  if (!d.user()) return;
  const profile = loadBrokerProfile();
  const phone = myPhone();
  const np = el('bac-new-pass');
  const cp = el('bac-confirm-pass');
  if (np) np.value = '';
  if (cp) cp.value = '';
  setText('bac-login-phone', phone);
  if (!profile) { _bacAccountType = ''; return; }
  _bacAccountType = profile.accountType || '';

  setText('bac-name-display', profile.name || '—');
  setText('bac-phone-display', profile.phone || phone);
  const typeLabel = _bacAccountType === 'سمسار' ? '🤝 سمسار' : _bacAccountType === 'شركة تسويق عقاري' ? '🏢 شركة تسويق عقاري' : '🏠 مالك';
  setText('bac-type-badge', typeLabel);

  const avatarIcon = el('bac-avatar-icon');
  const avatarImg = el('bac-avatar-img');
  if (profile.photo) {
    if (avatarImg) { avatarImg.src = profile.photo; avatarImg.style.display = 'block'; }
    if (avatarIcon) avatarIcon.style.display = 'none';
  } else {
    if (avatarImg) avatarImg.style.display = 'none';
    if (avatarIcon) { avatarIcon.style.display = ''; avatarIcon.textContent = _bacAccountType === 'سمسار' ? '🤝' : _bacAccountType === 'شركة تسويق عقاري' ? '🏢' : '🏠'; }
  }

  toggleCls('bac-type-broker', 'on', _bacAccountType === 'سمسار');
  toggleCls('bac-type-owner', 'on', _bacAccountType === 'مالك');
  toggleCls('bac-type-company', 'on', _bacAccountType === 'شركة تسويق عقاري');

  const nameInp = el('bac-name');
  const waPhone = el('bac-wa-phone');
  const nameLbl = el('bac-name-label');
  if (nameInp) nameInp.value = profile.name || '';
  if (waPhone) waPhone.value = profile.phone || '';
  if (nameLbl) nameLbl.textContent = _bacAccountType === 'شركة تسويق عقاري' ? 'اسم الشركة' : 'اسمك الكامل';
}

export function bacSelectType(type: string) {
  _bacAccountType = type;
  toggleCls('bac-type-broker', 'on', type === 'سمسار');
  toggleCls('bac-type-owner', 'on', type === 'مالك');
  toggleCls('bac-type-company', 'on', type === 'شركة تسويق عقاري');
  const nameLbl = el('bac-name-label');
  if (nameLbl) nameLbl.textContent = type === 'شركة تسويق عقاري' ? 'اسم الشركة' : 'اسمك الكامل';
}

export function handleBacPhoto(input: any) {
  const file = input?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e: any) => {
    const avatarImg = el('bac-avatar-img');
    const avatarIcon = el('bac-avatar-icon');
    if (avatarImg) { avatarImg.src = e.target.result; avatarImg.style.display = 'block'; }
    if (avatarIcon) avatarIcon.style.display = 'none';
  };
  reader.readAsDataURL(file);

  uploadFile(file).then((url) => {
    const profile = loadBrokerProfile();
    if (profile) {
      profile.photo = url;
      saveBrokerProfile(profile);
      d.setBrokerProfile(profile);
      const nameDisp = el('bac-name-display');
      if (nameDisp && profile.name) nameDisp.textContent = profile.name;
    }
  }).catch((err: any) => {
    console.error('[ديار] فشل رفع صورة البروفايل:', err?.message);
    d.toast('⚠️ تعذّر رفع الصورة الشخصية — تقدر تكمل بدونها أو تعيد المحاولة');
  });
}

export function bacSaveProfile() {
  if (!_bacAccountType) { d.toast('⚠️ اختر نوع الحساب أولاً'); return; }
  const name = val('bac-name');
  const waPhone = val('bac-wa-phone');
  if (!name) { d.toast('⚠️ أدخل اسمك'); return; }
  if (!waPhone || !/^(010|011|012|015)\d{8}$/.test(waPhone)) { d.toast('⚠️ أدخل رقم واتساب صحيح'); return; }

  const profile = loadBrokerProfile() || {};
  profile.name = name;
  profile.phone = waPhone;
  profile.accountType = _bacAccountType;
  profile.linkedPhone = myPhone() || waPhone;
  saveBrokerProfile(profile);
  d.setBrokerProfile(profile);

  setText('bac-name-display', name);
  setText('bac-phone-display', waPhone);
  setText('bac-type-badge', _bacAccountType === 'سمسار' ? '🤝 سمسار' : _bacAccountType === 'شركة تسويق عقاري' ? '🏢 شركة تسويق عقاري' : '🏠 مالك');

  d.toast('✅ تم حفظ الملف الشخصي');
  updateBrokerHomeCard();
}

export async function bacChangePassword() {
  const np = el('bac-new-pass');
  const cp = el('bac-confirm-pass');
  if (!np || !cp) return;
  const newPass = String(np.value || '').trim();
  const confPass = String(cp.value || '').trim();
  if (!newPass || newPass.length < 4) { d.toast('⚠️ كلمة المرور يجب أن تكون ٤ أحرف على الأقل'); return; }
  if (newPass !== confPass) { d.toast('❌ كلمتا المرور غير متطابقتين'); return; }
  const hashed = await hashPassword(newPass);
  const me = await fetchUserByPhone(myPhone());
  if (!me) { d.toast('❌ لم يُعثر على حسابك'); return; }
  me.password = hashed;
  upsertUserCache(me);
  saveUserToSB(me).catch((e: any) => console.warn('bacChangePassword sync:', e?.message));
  np.value = '';
  cp.value = '';
  d.toast('✅ تم تغيير كلمة المرور بنجاح');
}

/* ── حذف الحساب نهائياً ── */
export async function deleteMyAccount() {
  const ok1 = await d.confirm({
    icon: '🗑️', title: 'حذف الحساب نهائياً',
    msg: 'سيتم حذف جميع بياناتك وإعلاناتك بشكل نهائي ولا يمكن التراجع!',
    okText: 'نعم، احذف حسابي', cancelText: 'إلغاء',
    okColor: 'linear-gradient(135deg,#dc2626,#7f1d1d)',
  });
  if (!ok1) return;
  const ok2 = await d.confirm({
    icon: '⚠️', title: 'تأكيد أخير',
    msg: 'هل أنت متأكد تماماً؟ لا يوجد رجعة!',
    okText: 'نعم، حذف نهائي', cancelText: 'إلغاء',
    okColor: 'linear-gradient(135deg,#991b1b,#7f1d1d)',
  });
  if (!ok2) return;

  const phone = myPhone();
  if (phone) {
    const db = loadDB();
    const mine = [...(db.approved || []), ...(db.pending || [])].filter((a: any) => a.phone === phone || a.submitterPhone === phone);
    await Promise.all(mine.map((a: any) => deleteAdFromSB(a.id).catch(() => {})));
    try {
      await fbDelete('users', String(phone).replace(/[^0-9a-zA-Z]/g, '_'));
    } catch (e: any) { console.error('deleteMyAccount user Firebase error:', e?.message); }
  }
  localStorage.clear();
  sessionStorage.clear();
  d.toast('✅ تم حذف الحساب');
  setTimeout(() => location.reload(), 1500);
}

/* ── كارت الحساب في الرئيسية ── */
export function updateBrokerHomeCard() {
  let profile = loadBrokerProfile();
  if (profile && d.user() && profile.linkedPhone && profile.linkedPhone !== myPhone()) profile = null;
  const brokerCard = el('broker-home-card');
  const visitorChoices = el('visitor-choices');
  const pendingPreview = el('home-pending-preview');
  const myAdsCard = el('my-ads-card');
  if (!brokerCard) return;
  if (!profile) {
    if (visitorChoices) visitorChoices.style.display = 'block';
    brokerCard.style.display = 'none';
    return;
  }
  if (visitorChoices) visitorChoices.style.display = 'none';
  if (pendingPreview) pendingPreview.innerHTML = '';
  if (myAdsCard) myAdsCard.style.display = 'none';
  brokerCard.style.display = 'block';

  setText('broker-home-name', 'مرحباً، ' + profile.name);
  setText('broker-home-phone', '📱 ' + profile.phone);
  const typeEl = el('broker-home-type');
  if (typeEl) {
    const verifiedMark = profile.verified ? ' <span class="verified-badge">✓ موثق</span>' : '';
    typeEl.innerHTML = (profile.accountType === 'سمسار' ? '🤝 سمسار' : profile.accountType === 'شركة تسويق عقاري' ? '🏢 شركة تسويق عقاري' : '🏠 مالك') + verifiedMark;
  }
  const verifyBox = el('broker-verify-box');
  if (verifyBox) verifyBox.style.display = profile.verified ? 'none' : 'block';
  const avatarEl = el('broker-home-avatar');
  if (avatarEl) {
    if (profile.photo) avatarEl.innerHTML = '<img src="' + profile.photo + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%">';
    else avatarEl.textContent = profile.accountType === 'سمسار' ? '🤝' : profile.accountType === 'شركة تسويق عقاري' ? '🏢' : '🏠';
  }

  const mine = getMyAds(loadDB(), myPhone());
  const approvedCount = mine.approved.length;
  const pendingCount = mine.pending.length;
  const featuredCount = mine.approved.filter((a: any) => a.featured).length;
  const totalViews = mine.approved.reduce((s: number, a: any) => s + (getViews(a.id) || 0), 0);
  const totalValue = mine.approved.reduce((s: number, a: any) => s + (Number(a.price) || 0), 0);
  const allFavs = loadFavs();
  const myFavsCount = mine.approved.filter((a: any) => allFavs.indexOf(a.id) !== -1).length;

  setText('bstat-approved', String(approvedCount));
  setText('bstat-pending', String(pendingCount));
  setText('bstat-featured', String(featuredCount));
  setText('bstat-views', totalViews > 999 ? Math.floor(totalViews / 1000) + 'k' : String(totalViews));
  setText('bstat-total-value', totalValue > 0 ? Number(totalValue).toLocaleString('ar-EG') + ' ج.م' : '—');
  setText('bstat-favs', myFavsCount + ' مرة');

  refreshBrokerRatingSummary(profile.linkedPhone || profile.phone);
}

/* ── مشاركة ملف السمسار ── */
export function shareMyProfile() {
  const profile = loadBrokerProfile();
  if (!profile) return;
  const db = loadDB();
  const myAds = (db.approved || []).filter((a: any) => a.submitterPhone === myPhone());
  let msg = '🏠 *ملف ' + (profile.accountType === 'سمسار' ? 'السمسار' : profile.accountType === 'شركة تسويق عقاري' ? 'الشركة' : 'المالك') + '*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '👤 *الاسم:* ' + profile.name + '\n';
  msg += '📱 *الواتساب:* ' + profile.phone + '\n';
  if (profile.verified) msg += '✅ *حساب موثق*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  if (myAds.length) {
    msg += '🏘️ *الإعلانات المتاحة: ' + myAds.length + '*\n';
    myAds.slice(0, 3).forEach((a: any) => {
      msg += '• ' + (PROP_LABEL[a.propType] || 'عقار') + ' في ' + a.region + ' — ' + Number(a.price).toLocaleString('ar-EG') + ' ج.م\n';
    });
    if (myAds.length > 3) msg += '...و' + (myAds.length - 3) + ' إعلان آخر\n';
  }
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '📲 تواصل معي عبر واتساب';
  const clean = String(profile.phone || '').replace(/^0/, '20');
  void clean;
  if (navigator.share) {
    navigator.share({ title: 'ملف ' + profile.name, text: msg }).catch(() => {
      window.open('https://wa.me/?text=' + encodeURIComponent(waClean(msg)), '_blank');
    });
  } else {
    window.open('https://wa.me/?text=' + encodeURIComponent(waClean(msg)), '_blank');
  }
}

/* ── تعبئة فورم الإضافة من الملف الشخصي ── */
export function fillAddFormFromProfile() {
  const profile = loadBrokerProfile();
  const bar = el('add-broker-bar');
  const nameGroup = el('add-name-group');
  const phoneGroup = el('add-phone-group');
  const phoneInput = el('phone');
  const nameInput = el('owner-name');
  if (profile && profile.name && profile.phone) {
    if (bar) bar.style.display = 'flex';
    if (nameGroup) nameGroup.style.display = 'none';
    if (phoneGroup) phoneGroup.style.display = 'none';
    setText('add-broker-name-lbl', profile.name);
    setText('add-broker-phone-lbl', '📱 ' + profile.phone);
    setText('add-broker-type-lbl', profile.accountType === 'سمسار' ? '🤝 سمسار' : profile.accountType === 'شركة تسويق عقاري' ? '🏢 شركة تسويق عقاري' : '🏠 مالك');
    const av = el('add-broker-avatar');
    const avImg = el('add-broker-avatar-img');
    if (av && profile.photo) { av.style.position = 'relative'; if (avImg) { avImg.src = profile.photo; avImg.style.display = 'block'; } }
    if (nameInput) nameInput.value = profile.name;
    if (phoneInput) phoneInput.value = profile.phone;
  } else {
    if (bar) bar.style.display = 'none';
    if (nameGroup) nameGroup.style.display = 'block';
    if (phoneGroup) phoneGroup.style.display = 'block';
    if (phoneInput && !phoneInput.value && myPhone()) phoneInput.value = myPhone();
  }
}

/* ── كارت التوثيق ── */
export function showVerifyCard(e?: any) {
  if (e && e.stopPropagation) e.stopPropagation();
  const s = loadSettings();
  setText('vc-price', String(s.verifyPrice || '100'));
  setText('vc-number', String(s.vodafoneNum || '01005581620'));
  show('verify-card-overlay', true, 'flex');
}
export function closeVerifyCard() { show('verify-card-overlay', false); }

export function copyVerifyNum() {
  const node = el('vc-number');
  if (!node) return;
  const num = String(node.textContent || '').trim();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(num).then(() => d.toast('✅ تم نسخ الرقم: ' + num));
  } else {
    d.toast('📞 ' + num);
  }
}

export function sendVerificationWA(e?: any) {
  if (e && e.stopPropagation) e.stopPropagation();
  const profile = loadBrokerProfile();
  if (!profile) { d.toast('⚠️ أكمل بيانات حسابك أولاً'); return; }
  const s = loadSettings();
  const adminWa = String(s.adminWa || ADMIN_NUMBER).replace(/^0/, '20');
  const wallet = s.vodafoneNum || '01005581620';
  const price = s.verifyPrice || '100';
  const msg = '🏅 *طلب توثيق حساب ديار*\n\n'
    + '👤 الاسم: ' + (profile.name || '') + '\n'
    + '📱 رقم الحساب: ' + (profile.linkedPhone || myPhone() || '') + '\n'
    + '🏷️ النوع: ' + (profile.accountType || '') + '\n\n'
    + '💰 تم تحويل ' + price + ' ج.م\n'
    + '📲 على رقم: ' + wallet + '\n\n'
    + '📎 إيصال التحويل مرفق 👆';
  window.open('https://wa.me/' + adminWa + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
}

export function reportProblem() {
  const s = loadSettings();
  const adminWa = String(s.adminWa || ADMIN_NUMBER).replace(/^0/, '20');
  const profile = loadBrokerProfile();
  let msg = '🚨 *إبلاغ عن مشكلة — تطبيق ديار*\n\n';
  if (profile) msg += '👤 ' + profile.name + '\n📱 ' + (profile.linkedPhone || myPhone() || profile.phone) + '\n\n';
  msg += 'المشكلة: ';
  window.open('https://wa.me/' + adminWa + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
}

export { escapeHTML };
