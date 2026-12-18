/* ════════ لوحة الأدمن: تبويب المستخدمين + شيت إعلانات المستخدم ════════
   منقول من app.js: renderUsersPanel (4364)، toggleBlockUser، adminGrantFullAdmin (8607)،
   adminTogglePass، adminResetPass، adminViewBrokerAds (8474)، _renderBrokerAdsAdminList،
   _closeBrokerAdsAdminBtn، adminBaaDeleteAd، adminDeleteAllBrokerAds، adminBaaEditAd */
import { el, setHtml } from './dom';
import {
  loadDB, saveDB, loadUsers, loadUsersAsync, saveUsers, saveUserToSB, loadSubAdmins, saveSubAdmins,
  deleteAdFromSB, invalidateDBCache,
} from './storage';
import { escapeHTML } from '../utils/arabic';
import { hashPassword, isPbkdf2Hash } from '../utils/crypto';
import { PROP_LABEL, PROP_ICON } from './ads';
import { requireAdminAuth, forceUnlockScroll, renderAdminPanel, updateAdminStats } from './admin';
import { openEditModal } from './editAd';
import type { Ad } from '../types';

let deps = {
  toast: (_m: string) => {},
  confirm: (_o: any): Promise<boolean> => Promise.resolve(false),
  refreshDB: async () => {},
};
export function configureAdminUsers(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

function fmtJoinDate(raw: any): string {
  if (!raw) return '—';
  const d = new Date(raw);
  if (!isNaN(d.getTime()) && /^\d{4}-\d{2}-\d{2}T/.test(String(raw))) {
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return String(raw);
}

export function renderUsersPanel() {
  const users = loadUsers();
  const db = loadDB();
  const holder = el('users-list');
  if (!holder) return;
  if (!users.length) {
    holder.innerHTML = '<div class="text-center px-[20px] py-[36px] text-[#3d4a5c] text-[14px] bg-white rounded-[16px] border-2 border-dashed border-[#e8f0f8]">👥 لا يوجد مستخدمون مسجلون بعد</div>';
    return;
  }
  holder.innerHTML = '<div class="flex items-center justify-between mb-[14px] py-[4px]"><div class="text-[15px] font-black text-[#1a2744] flex items-center gap-[8px]">👥 المستخدمون <span class="px-[12px] py-[4px] rounded-[50px] text-[12px] font-extrabold bg-[#dcfce7] text-[#166534]">' + users.length + '</span></div></div>' +
    users.map((u: any, idx: number) => {
      const isBlocked = !!u.blocked;
      const isSubAdmin = !!u.isSubAdmin;
      const myAds = (db.approved || []).filter((a: any) => a.phone === u.phone || a.submitterPhone === u.phone).length;
      const myPending = (db.pending || []).filter((a: any) => a.phone === u.phone || a.submitterPhone === u.phone).length;
      const hasPass = !!(u.password && u.password.length > 0);
      const passDisplay = hasPass
        ? (isPbkdf2Hash(u.password) ? '(مشفّرة — PBKDF2)' : (/^[a-f0-9]{64}$/i.test(u.password) ? '(مشفّرة — SHA-256 قديم)' : escapeHTML(u.password)))
        : '—';
      const passId = 'upass-' + idx;
      const adminBadge = isSubAdmin ? '<span style="background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;font-size:10px;font-weight:800;padding:2px 8px;border-radius:50px;margin-right:6px">👑 أدمن فرعي</span>' : '';
      return '<div class="bg-white rounded-[14px] p-[14px] mb-[10px] border-2 border-[#e8f0f8] flex items-center gap-[12px] shadow-[0_2px_8px_rgba(0,0,0,.04)]" style="flex-wrap:wrap;gap:8px">' +
        '<div style="display:flex;align-items:center;gap:10px;width:100%">' +
          '<div class="w-[44px] h-[44px] rounded-full bg-[linear-gradient(135deg,#e0f0ff,#c8e6ff)] flex items-center justify-center text-[20px] shrink-0">' + (isBlocked ? '🚫' : (isSubAdmin ? '👑' : '👤')) + '</div>' +
          '<div class="flex-1" style="flex:1">' +
            '<div class="text-[14px] font-extrabold text-[#1a2744]">' + escapeHTML(u.phone) + adminBadge + '</div>' +
            '<div class="text-[11px] text-[#3d4a5c] mt-[2px]">انضم: ' + fmtJoinDate(u.joinedAt) + '</div>' +
            '<div class="text-[11px] text-[#3d4a5c] mt-[2px]" style="margin-top:2px">📋 ' + myAds + ' منشور · ⏳ ' + myPending + ' انتظار</div>' +
            '<div class="text-[11px] font-bold mt-[3px] ' + (isBlocked ? 'text-[#dc2626]' : 'text-[#0a7a4a]') + '">' + (isBlocked ? '🚫 محظور' : '✅ نشط') + '</div>' +
          '</div>' +
          '<button class="px-[14px] py-[9px] rounded-[10px] border-0 font-[Cairo,sans-serif] font-bold text-[12px] cursor-pointer ' + (isBlocked ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#fee2e2] text-[#dc2626]') + '" onclick="toggleBlockUser(\'' + escapeHTML(u.phone) + '\')">' + (isBlocked ? '✅ رفع حظر' : '🚫 حظر') + '</button>' +
        '</div>' +
        '<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">' +
          '<button onclick="adminGrantFullAdmin(\'' + escapeHTML(u.phone) + '\')" style="background:' + (isSubAdmin ? 'linear-gradient(135deg,#dc2626,#b91c1c)' : 'linear-gradient(135deg,#c9a84c,#e8d08a)') + ';color:' + (isSubAdmin ? 'white' : '#0a1628') + ';border:none;border-radius:10px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:800;font-size:11px;cursor:pointer;flex:1">' + (isSubAdmin ? '❌ سحب صلاحيات الأدمن' : '👑 منح صلاحيات الأدمن الكاملة') + '</button>' +
          ((myAds + myPending) > 0 ? '<button onclick="adminViewUserAds(\'' + escapeHTML(u.phone) + '\',\'' + escapeHTML(u.phone) + '\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;border-radius:10px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:800;font-size:11px;cursor:pointer;flex:1">📋 عرض إعلاناته (' + (myAds + myPending) + ')</button>' : '') +
        '</div>' +
        '<div style="width:100%;background:#f5f8ff;border:1px solid #e0eaff;border-radius:10px;padding:10px 12px;margin-top:2px">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
            '<div style="font-size:11px;font-weight:700;color:#5a6a8a">🔐 كلمة المرور:</div>' +
            '<div style="display:flex;gap:6px">' +
              (hasPass ? '<button onclick="adminTogglePass(\'' + passId + '\')" style="background:#0077b6;color:white;border:none;border-radius:8px;padding:5px 10px;font-family:Cairo,sans-serif;font-size:11px;font-weight:700;cursor:pointer">👁️ إظهار</button>' : '') +
              '<button onclick="adminResetPass(\'' + escapeHTML(u.phone) + '\')" style="background:#dc2626;color:white;border:none;border-radius:8px;padding:5px 10px;font-family:Cairo,sans-serif;font-size:11px;font-weight:700;cursor:pointer">🔑 تعيين جديدة</button>' +
            '</div>' +
          '</div>' +
          '<div id="' + passId + '" style="display:none;margin-top:8px;font-size:12px;color:#1a2744;background:white;border-radius:8px;padding:8px 10px;word-break:break-all;direction:ltr;text-align:left;border:1px solid #e0eaff">' +
            passDisplay +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
}


/* ── توثيق/إلغاء توثيق حساب — نفس adminVerifyBroker في app.js ── */
export async function adminVerifyBroker(phone: string) {
  if (!phone || typeof phone !== 'string') { deps.toast('⚠️ خطأ في بيانات المستخدم'); return; }
  const users = loadUsers();
  const u: any = users.find((x: any) => x.phone === phone);
  if (!u) { deps.toast('⚠️ مستخدم غير موجود'); return; }
  u.verified = !u.verified;
  saveUsers(users);
  try { await saveUserToSB(u); } catch (e: any) { console.error('adminVerifyBroker SB error:', e?.message); }
  renderUsersPanel();
  deps.toast(u.verified ? '✅ تم توثيق الحساب' : '☆ تم إلغاء التوثيق');
}

/* ── حظر مستخدم من الإعلانات (حتى لو مش موجود في القائمة) — نفس adminBlockUserFromListing ── */
export async function adminBlockUserFromListing(phone: string) {
  if (!(await requireAdminAuth())) return;
  const ok = await deps.confirm({
    icon: '🚫', title: 'حظر المستخدم', msg: 'حظر هذا المستخدم؟\n' + phone,
    okText: 'حظر', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
  });
  if (!ok) return;
  const users = loadUsers();
  let u: any = users.find((x: any) => x.phone === phone);
  if (!u) { u = { phone, blocked: true, joinedAt: '' }; users.push(u); }
  else u.blocked = true;
  saveUsers(users);
  try { await saveUserToSB(u); } catch (e: any) { console.error('adminBlockUserFromListing SB error:', e?.message); }
  deps.toast('🚫 تم حظر المستخدم: ' + phone);
}

/* ── حذف حساب وكل إعلاناته — نفس adminDeleteBroker ── */
export async function adminDeleteBroker(phone: string) {
  if (!(await requireAdminAuth())) return;
  if (!phone || typeof phone !== 'string') { deps.toast('⚠️ خطأ في بيانات المستخدم'); return; }
  const ok = await deps.confirm({
    icon: '🗑️', title: 'حذف الحساب نهائياً',
    msg: 'سيتم حذف هذا الحساب وجميع إعلاناته نهائياً.\n\n' + phone,
    okText: 'حذف', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
  });
  if (!ok) return;
  const users = loadUsers().filter((u: any) => u.phone !== phone);
  saveUsers(users);
  const db: any = loadDB();
  const all: any[] = (db.approved || []).concat(db.pending || []);
  const mine = all.filter((a: any) => a.phone === phone || a.submitterPhone === phone);
  db.approved = (db.approved || []).filter((a: any) => a.phone !== phone && a.submitterPhone !== phone);
  db.pending = (db.pending || []).filter((a: any) => a.phone !== phone && a.submitterPhone !== phone);
  saveDB(db);
  for (const a of mine) { try { await deleteAdFromSB(a.id); } catch (e: any) { console.error('adminDeleteBroker ad delete:', e?.message); } }
  renderUsersPanel();
  deps.toast('🗑️ تم حذف الحساب وإعلاناته');
}

export async function toggleBlockUser(phone: string) {
  if (!(await requireAdminAuth())) return;
  const users = loadUsers();
  const u: any = users.find((x: any) => x.phone === phone);
  if (!u) return;
  const prev = u.blocked;
  u.blocked = !u.blocked;
  saveUsers(users);
  renderUsersPanel();
  deps.toast(u.blocked ? '🚫 تم حظر المستخدم' : '✅ تم رفع الحظر');
  try {
    await saveUserToSB(u);
  } catch (e: any) {
    console.error('toggleBlockUser SB error:', e?.message);
    u.blocked = prev;
    saveUsers(users);
    renderUsersPanel();
    deps.toast('⚠️ فشل الحفظ في السيرفر، حاول مجدداً');
  }
}

export async function adminGrantFullAdmin(phone: string) {
  if (!(await requireAdminAuth())) return;
  if (!phone) { deps.toast('⚠️ رقم غير صحيح'); return; }
  const users = loadUsers();
  const u: any = users.find((x: any) => x.phone === phone);
  if (!u) { deps.toast('❌ المستخدم غير موجود'); return; }
  if (u.isSubAdmin) {
    const ok = await deps.confirm({
      icon: '❌', title: 'سحب صلاحيات الأدمن',
      msg: 'سيتم سحب صلاحيات الأدمن من المستخدم:\n' + phone,
      okText: 'تأكيد السحب', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
    });
    if (!ok) return;
    u.isSubAdmin = false;
    u.adminPermissions = [];
    saveUsers(users);
    saveUserToSB(u).catch((e: any) => console.error('adminGrantFullAdmin SB error:', e?.message));
    saveSubAdmins(loadSubAdmins().filter((sa: any) => sa.phone !== phone));
    renderUsersPanel();
    deps.toast('✅ تم سحب صلاحيات الأدمن من ' + phone);
  } else {
    const ok2 = await deps.confirm({
      icon: '👑', title: 'منح صلاحيات الأدمن الكاملة',
      msg: 'سيتم منح المستخدم:\n' + phone + '\n\nجميع صلاحيات لوحة التحكم بما فيها:\n• إدارة الإعلانات (قبول/رفض/حذف)\n• إدارة المستخدمين والسماسرة\n• الإعدادات والإحصائيات\n\nسيدخل للوحة التحكم بنفس رقمه وكلمة مروره الحالية.\n\nهل أنت متأكد؟',
      okText: '👑 منح الصلاحيات', okColor: 'linear-gradient(135deg,#c9a84c,#a87f2a)',
    });
    if (!ok2) return;
    u.isSubAdmin = true;
    u.adminPermissions = ['all'];
    saveUsers(users);
    saveUserToSB(u).catch((e: any) => console.error('adminGrantFullAdmin SB error:', e?.message));
    const subList = loadSubAdmins().filter((sa: any) => sa.phone !== phone);
    subList.push({
      phone, password: u.password, permissions: ['all'],
      createdAt: new Date().toLocaleString('ar-EG'), fromUsersTab: true,
    });
    saveSubAdmins(subList);
    renderUsersPanel();
    deps.toast('👑 تم منح صلاحيات الأدمن الكاملة لـ ' + phone);
  }
}

export function adminTogglePass(id: string) {
  const node = el(id);
  if (!node) return;
  const shown = node.style.display === 'none';
  node.style.display = shown ? 'block' : 'none';
  const btns = node.parentElement ? node.parentElement.querySelectorAll('button') : [];
  if (btns[0]) btns[0].textContent = shown ? '🙈 إخفاء' : '👁️ إظهار';
}

export async function adminResetPass(phone: string) {
  if (!(await requireAdminAuth())) return;
  const entered = window.prompt('أدخل كلمة المرور الجديدة للمستخدم ' + phone + ':');
  if (!entered || entered.trim().length < 4) {
    if (entered !== null) deps.toast('⚠️ كلمة المرور يجب أن تكون 4 أحرف على الأقل');
    return;
  }
  try {
    const hashed = await hashPassword(entered.trim());
    const users = loadUsers();
    const u: any = users.find((x: any) => x.phone === phone);
    if (!u) { deps.toast('❌ المستخدم غير موجود'); return; }
    u.password = hashed;
    saveUsers(users);
    await saveUserToSB(u);
    renderUsersPanel();
    deps.toast('✅ تم تعيين كلمة مرور جديدة للمستخدم ' + phone);
  } catch (e) {
    console.error('adminResetPass error:', e);
    deps.toast('❌ فشل تعيين كلمة المرور');
  }
}

/* ── شيت إعلانات المستخدم (broker-ads-admin) ── */
let _baaPhone = '';
let _baaName = '';
let _baaType = '';

export function adminViewBrokerAds(phone: string, name?: string, type?: string) {
  if (!phone) { deps.toast('⚠️ رقم غير صحيح'); return; }
  _baaPhone = phone;
  _baaName = decodeURIComponent(name || phone);
  _baaType = type || '';
  const ov = el('broker-ads-admin-overlay');
  const sh = el('broker-ads-admin-sheet');
  const ti = el('baa-title');
  if (!ov) return;
  if (ti) ti.textContent = 'إعلانات ' + _baaName;
  renderBrokerAdsAdminList();
  ov.style.display = 'flex';
  requestAnimationFrame(() => requestAnimationFrame(() => { if (sh) sh.style.transform = 'translateY(0)'; }));
  document.body.style.overflow = 'hidden';
}

export function adminViewUserAds(phone: string, name: string) { adminViewBrokerAds(phone, name, ''); }

function renderBrokerAdsAdminList() {
  const db = loadDB();
  const allAds = (db.approved || []).map((a: any) => Object.assign({}, a, { _st: 'approved' }))
    .concat((db.pending || []).filter((a: any) => !a._sending && !a._sendFailed).map((a: any) => Object.assign({}, a, { _st: 'pending' })));
  const ads = allAds.filter((a: any) => a.phone === _baaPhone || a.submitterPhone === _baaPhone);
  const sb = el('baa-sub');
  const li = el('baa-list');
  const delAll = el('baa-del-all-btn');
  if (sb) sb.textContent = _baaType ? _baaType + ' · ' + ads.length + ' إعلان' : ads.length + ' إعلان';
  if (delAll) delAll.style.display = ads.length ? 'flex' : 'none';
  if (!li) return;
  if (!ads.length) {
    li.innerHTML = '<div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,.4)"><div style="font-size:36px;margin-bottom:10px">📭</div><div style="font-size:13px;font-weight:700">لا توجد إعلانات لهذا المستخدم</div></div>';
    return;
  }
  li.innerHTML = ads.map((a: any) => {
    const isApproved = a._st === 'approved';
    const imgHtml = a.photos && a.photos.length
      ? '<img src="' + escapeHTML(a.photos[0]) + '" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex-shrink:0">'
      : '<div style="width:64px;height:64px;border-radius:10px;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0">' + (PROP_ICON[a.propType] || '🏠') + '</div>';
    const statusBadge = isApproved
      ? '<span style="background:rgba(22,163,74,.2);color:#4ade80;border:1px solid rgba(74,222,128,.3);padding:2px 8px;border-radius:50px;font-size:10px;font-weight:700">✅ منشور</span>'
      : '<span style="background:rgba(251,191,36,.15);color:#fbbf24;border:1px solid rgba(251,191,36,.3);padding:2px 8px;border-radius:50px;font-size:10px;font-weight:700">⏳ انتظار</span>';
    return '<div style="background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:12px;margin-bottom:10px;display:flex;gap:10px;align-items:flex-start">' +
      imgHtml +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:13px;font-weight:800;color:white;margin-bottom:3px">' + (a.adCode ? '<span style="color:rgba(201,168,76,.9)">#' + escapeHTML(a.adCode) + '</span> · ' : '') + escapeHTML(PROP_LABEL[a.propType] || 'عقار') + (a.compoundName ? ' · ' + escapeHTML(a.compoundName) : '') + ' · ' + escapeHTML(a.region) + '</div>' +
        '<div style="font-size:12px;color:rgba(255,255,255,.5);margin-bottom:5px">💰 ' + Number(a.price).toLocaleString('ar-EG') + ' ج.م' + (a.size ? ' · ' + ((a.propType === 'apt' || a.propType === 'house' || a.propType === 'chalet') ? a.size + ' غرف' : a.size + ' م²') : '') + '</div>' +
        '<div style="margin-bottom:8px">' + statusBadge + '</div>' +
        '<div style="display:flex;gap:6px">' +
          (isApproved ? '<button onclick="adminBaaEditAd(\'' + escapeHTML(a.id) + '\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;border-radius:8px;padding:6px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">✏️ تعديل</button>' : '') +
          '<button onclick="adminBaaDeleteAd(\'' + escapeHTML(a.id) + '\',\'' + escapeHTML(a._st) + '\')" style="background:linear-gradient(135deg,#dc2626,#b91c1c);color:white;border:none;border-radius:8px;padding:6px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">🗑️ حذف</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

export function closeBrokerAdsAdmin(e?: any) {
  if (e && e.target !== el('broker-ads-admin-overlay')) return;
  closeBrokerAdsAdminBtn();
}
export function closeBrokerAdsAdminBtn() {
  const sh = el('broker-ads-admin-sheet');
  const ov = el('broker-ads-admin-overlay');
  if (sh) sh.style.transform = 'translateY(100%)';
  setTimeout(() => {
    if (ov) ov.style.display = 'none';
    _baaPhone = ''; _baaName = ''; _baaType = '';
  }, 380);
  forceUnlockScroll();
}

export async function adminBaaDeleteAd(id: string, status: string) {
  const ok = await deps.confirm({
    icon: '🗑️', title: 'حذف الإعلان', msg: 'هل تريد حذف هذا الإعلان نهائياً؟',
    okText: 'حذف', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
  });
  if (!ok) return;
  const db = loadDB();
  if (status === 'approved') db.approved = (db.approved || []).filter((a: any) => a.id !== id);
  else db.pending = (db.pending || []).filter((a: any) => a.id !== id);
  saveDB(db);
  try { await deleteAdFromSB(id); invalidateDBCache(); await deps.refreshDB(); } catch (e) {}
  renderBrokerAdsAdminList();
  renderAdminPanel();
  updateAdminStats();
  deps.toast('🗑️ تم حذف الإعلان');
}

export async function adminDeleteAllBrokerAds() {
  if (!(await requireAdminAuth())) return;
  if (!_baaPhone) return;
  const db = loadDB();
  const allAds = (db.approved || []).concat((db.pending || []).filter((a: any) => !a._sending));
  const toDelete = allAds.filter((a: any) => a.phone === _baaPhone || a.submitterPhone === _baaPhone);
  if (!toDelete.length) { deps.toast('⚠️ لا توجد إعلانات'); return; }
  const ok = await deps.confirm({
    icon: '🗑️', title: 'حذف جميع الإعلانات',
    msg: 'سيتم حذف ' + toDelete.length + ' إعلان لـ ' + _baaName + ' نهائياً.\n\nهذا الإجراء لا يمكن التراجع عنه!',
    okText: 'حذف الكل', okColor: 'linear-gradient(135deg,#dc2626,#7f1d1d)',
  });
  if (!ok) return;
  db.approved = (db.approved || []).filter((a: any) => a.phone !== _baaPhone && a.submitterPhone !== _baaPhone);
  db.pending = (db.pending || []).filter((a: any) => a.phone !== _baaPhone && a.submitterPhone !== _baaPhone);
  saveDB(db);
  toDelete.forEach((a: any) => { deleteAdFromSB(a.id).catch(() => {}); });
  invalidateDBCache();
  try { await deps.refreshDB(); } catch (e) {}
  renderBrokerAdsAdminList();
  renderAdminPanel();
  updateAdminStats();
  deps.toast('🗑️ تم حذف ' + toDelete.length + ' إعلان بنجاح');
}

export function adminBaaEditAd(id: string) {
  closeBrokerAdsAdminBtn();
  setTimeout(() => { openEditModal(id, 'approved'); }, 420);
}

export { setHtml };

/* ── تبويب السماسرة — منقول من app.js: renderBrokersPanel (6986) ── */
export async function renderBrokersPanel() {
  const holder = el('brokers-list');
  if (!holder) return;
  holder.innerHTML = '<div style="text-align:center;padding:40px;color:#8a9ab8"><div style="font-size:32px;margin-bottom:10px">⏳</div><div style="font-size:13px;font-weight:700">جاري تحميل بيانات السماسرة...</div></div>';
  try { await loadUsersAsync(); } catch (e) {}
  const users = loadUsers();
  const db = loadDB();
  const phonesInAds: Record<string, any> = {};
  ((db.approved || []) as any[]).concat((db.pending || []) as any[]).forEach((ad: any) => {
    const phone = ad.submitterPhone || ad.phone;
    if (phone && !phonesInAds[phone]) {
      phonesInAds[phone] = {
        phone,
        profile_name: ad.ownerName || phone,
        profile_type: ad.brokerType || 'مالك',
        profile_phone: phone,
        profile_photo: ad.brokerPhoto || '',
        _fromAds: true,
      };
    }
  });
  const brokers: any[] = (users as any[]).filter((u: any) => u.profile_type);
  Object.keys(phonesInAds).forEach((phone) => {
    const exists = brokers.find((b: any) => b.phone === phone);
    if (!exists) brokers.push(phonesInAds[phone]);
  });

  if (!brokers.length) {
    holder.innerHTML = '<div class="text-center px-[20px] py-[36px] text-[#3d4a5c] text-[14px] bg-white rounded-[16px] border-2 border-dashed border-[#e8f0f8]">🏢 لا يوجد سماسرة أو ملاك مسجلون بعد</div>';
    return;
  }

  holder.innerHTML = '<div class="flex items-center justify-between mb-[14px] py-[4px]"><div class="text-[15px] font-black text-[#1a2744] flex items-center gap-[8px]">🏢 السماسرة والملاك <span class="px-[12px] py-[4px] rounded-[50px] text-[12px] font-extrabold bg-[#dcfce7] text-[#166534]">' + brokers.length + '</span></div></div>' +
    brokers.map((u: any) => {
      const isVerified = !!u.verified;
      const isBlocked = !!u.blocked;
      const typeClass = u.profile_type === 'سمسار' ? 'bg-[#eff6ff] text-[#2563eb]' : 'bg-[#f0fdf4] text-[#16a34a]';
      const avatarHtml = u.profile_photo
        ? '<img src="' + escapeHTML(u.profile_photo) + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'
        : (u.profile_type === 'سمسار' ? '🤝' : '🏠');
      return '<div class="flex items-center gap-[12px] p-[14px] bg-white rounded-[16px]! mb-[10px] border border-[rgba(10,22,40,.07)]! shadow-[0_1px_4px_rgba(10,22,40,.06)]!">' +
        '<div class="w-[50px] h-[50px] rounded-full bg-[linear-gradient(135deg,#e0f2fe,#bae6fd)] flex items-center justify-center text-[22px] overflow-hidden shrink-0">' + avatarHtml + '</div>' +
        '<div class="flex-1 min-w-0">' +
          '<div class="text-[14px] font-extrabold text-[#0f1f3d]">' + (isVerified ? '✓ ' : '') + escapeHTML(u.profile_name || u.phone || '') +
            (isVerified ? '<span class="inline-flex items-center gap-[4px] bg-[linear-gradient(135deg,#0ea5e9,#0369a1)]! text-white text-[10px]! font-extrabold px-[9px]! py-[3px]! rounded-[50px] mr-[6px] shadow-[0_2px_8px_rgba(3,105,161,.3)]! tracking-[.3px] before:content-[\'✓\'] before:text-[10px] before:font-black" style="margin-right:4px">موثق</span>' : '') +
          '</div>' +
          '<div class="text-[11px] text-[#3d4a5c] mt-[2px]">📞 ' + escapeHTML(u.profile_phone || u.phone) + '</div>' +
          '<span class="text-[10px] font-bold px-[8px] py-[2px] rounded-[50px] inline-block mt-[3px] ' + typeClass + '">' + escapeHTML(u.profile_type || 'مستخدم') + '</span>' +
          (isBlocked ? '<span style="font-size:10px;color:#dc2626;margin-right:6px">🚫 محظور</span>' : '') +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">' +
          '<div class="flex gap-[6px] flex-wrap">' +
            '<button class="border-0 px-[10px] py-[6px] rounded-[8px] font-[Cairo,sans-serif] font-bold text-[11px] cursor-pointer bg-[#ecfdf5] text-[#059669]" onclick="adminVerifyBroker(this.dataset.phone)" data-phone="' + escapeHTML(u.phone) + '">' + (isVerified ? '✓ موثق' : 'توثيق') + '</button>' +
            '<button class="border-0 px-[10px] py-[6px] rounded-[8px] font-[Cairo,sans-serif] font-bold text-[11px] cursor-pointer bg-[#fef3c7] text-[#d97706]" onclick="toggleBlockUser(this.dataset.phone)" data-phone="' + escapeHTML(u.phone) + '">' + (isBlocked ? 'رفع حظر' : 'حظر') + '</button>' +
            '<button class="border-0 px-[10px] py-[6px] rounded-[8px] font-[Cairo,sans-serif] font-bold text-[11px] cursor-pointer bg-[#fee2e2] text-[#dc2626]" onclick="adminDeleteBroker(this.dataset.phone)" data-phone="' + escapeHTML(u.phone) + '">' + 'حذف' + '</button>' +
          '</div>' +
          '<button onclick="adminViewBrokerAds(\'' + escapeHTML(u.phone || '') + '\',\'' + escapeHTML(u.profile_name || u.phone || '') + '\',\'' + escapeHTML(u.profile_type || '') + '\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;border-radius:10px;padding:7px 14px;font-family:Cairo,sans-serif;font-weight:800;font-size:11px;cursor:pointer;white-space:nowrap">📋 عرض إعلاناته</button>' +
        '</div>' +
      '</div>';
    }).join('');
}
