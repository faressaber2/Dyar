/* ════════ لوحة الأدمن: البوابة + شريط التابات + تبويب الإعلانات ════════
   منقول من app.js: openAdmin/closeAdmin/adminLogin/_doAdminEnter/switchAdminTab/
   _renderTabContent/updateAdminStats/renderAdminPanel/approveAd/rejectAd/deleteAd/
   toggleFeaturedAd/adminSearchAds/renderSubAdminHome (٣٥٣٥–٣٩٠٠، ٣٩٠٠–٤٦٠٠) */
import { el, setHtml, setText, show as showEl } from './dom';
import {
  loadDB, saveDB, loadUsers, loadSettings, saveAdToSB, deleteAdFromSB, loadDBAsync,
  invalidateDBCache, loadSubAdminsAsync, loadUsersAsync, loadSettingsAsync, saveSubAdmins, setAdminToken, getAdminToken,
  serverAdminCheck, lastAdminServerInfo, adminTokenVerify, loadFavs,
} from './storage';
import { escapeHTML, waClean } from '../utils/arabic';
import { hashPassword, verifyPassword, verifyPasswordDetailed } from '../utils/crypto';
import { sendPushToUser, osMarkAdminDevice } from '../services/onesignal';
import { renderUsersPanel } from './adminUsers';
import { renderSettingsPanel } from './adminSettings';
import { renderStatsPanel } from './adminStats';
import { renderNotifyPanel, ensureNotifyTab } from './adminNotify';
import { initAdminAI } from './adminAI';
import { PROP_LABEL, PROP_ICON } from './ads';
import type { Ad, AppUser } from '../types';

type Deps = {
  user: () => AppUser | null;
  setUser: (u: AppUser | null) => void;
  toast: (m: string) => void;
  confirm: (o: any) => Promise<boolean>;
  refreshDB: () => Promise<void>;
  onClose: () => void;
  openPropModal?: (id: string) => void;
};
let d: Deps = {
  user: () => null,
  setUser: () => {},
  toast: () => {},
  confirm: () => Promise.resolve(false),
  refreshDB: async () => {},
  onClose: () => {},
};
export function configureAdmin(x: Partial<Deps>) { d = { ...d, ...x }; }

const hide = (id: string) => { const e = el(id); if (e) e.classList.add('hidden'); };
const show = (id: string) => { const e = el(id); if (e) e.classList.remove('hidden'); };
let _adminAuthMode: 'server' | 'local' | '' = '';

export function forceUnlockScroll() { document.body.style.overflow = ''; }

export function closeAllModals() {
  ['prop-modal-overlay', 'broker-ads-overlay'].forEach((id) => {
    const m = el(id);
    if (m && m.classList.contains('open')) {
      m.classList.remove('open');
      m.style.pointerEvents = 'none';
      setTimeout(() => { if (m) { m.style.display = 'none'; m.style.pointerEvents = ''; } }, 300);
    }
  });
  const vc = el('verify-card-overlay');
  if (vc) vc.style.display = 'none';
  forceUnlockScroll();
}

/* ── بوابة الأدمن ── */
export async function openAdmin() {
  closeAllModals();
  show('admin-overlay');
  const u = d.user();
  if (u && u.isAdmin) {
    hide('admin-login-sec');
    show('admin-content');
    d.toast('⏳ جاري تحديث البيانات...');
    /* نفس الأصل: نجيب الإعلانات + المستخدمين + الإعدادات قبل ما نرسم أي تاب،
       وإلا تاب الإعدادات بيرسم القيم الافتراضية (50/100) بدل قيم المشروع الحقيقية */
    try {
      await Promise.all([
        d.refreshDB(),
        loadUsersAsync({ isAdmin: true }).catch(() => []),
        loadSettingsAsync().catch(() => ({})),
      ]);
    } catch (e) {}
    doAdminEnter(!u.isSubAdmin);
  } else {
    hide('admin-content');
    show('admin-login-sec');
    const p = el('admin-pass');
    if (p) { p.value = ''; setTimeout(() => p.focus(), 200); }
  }
  const fab = el('admin-fab');
  if (fab) fab.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

export function closeAdmin() {
  hide('admin-overlay');
  hide('admin-content');
  show('admin-login-sec');
  forceUnlockScroll();
  d.onClose();
}

export async function adminLogin() {
  const entered = (el('admin-pass') || {}).value || '';
  const s = loadSettings();
  let storedPass = s.adminPass || '';
  const srvOk = await serverAdminCheck(entered);
  let ok: boolean;
  if (srvOk === null) {
    _adminAuthMode = 'local';
    if (!storedPass) {
      if (!entered || entered.length < 4) { d.toast('⚠️ حدد باسورد أدمن (4 أحرف على الأقل)'); return; }
      s.adminPass = await hashPassword(entered);
      try { await saveSettingsLocal(s); } catch (e) {}
      storedPass = s.adminPass;
      d.toast('✅ اتحدد باسورد الأدمن');
    }
    ok = await verifyPassword(entered, storedPass);
  } else {
    /* نفس _serverAdminCheck في الأصل: التوكن موجود → 'server'، وإلا 'local'،
       والفشل مع configured:false → 'local'، وأي حالة تانية تسيب الوضع زي ما هو */
    if (srvOk) _adminAuthMode = lastAdminServerInfo.hasToken ? 'server' : 'local';
    else if (lastAdminServerInfo.configured === false) _adminAuthMode = 'local';
    ok = srvOk;
  }
  if (ok) {
    const cur = d.user();
    d.setUser(Object.assign({}, cur || {}, { isAdmin: true, adminPermissions: ['all'] }) as AppUser);
    doAdminEnter(true);
    return;
  }
  // الحسابات الفرعية
  const subList = await loadSubAdminsAsync();
  for (const sa of subList) {
    const res = await verifyPasswordDetailed(entered, sa.password);
    if (res.ok) {
      if (res.needsUpgrade) {
        try {
          sa.password = await hashPassword(entered);
          saveSubAdmins(subList);
        } catch (e) {}
      }
      await mintSubAdminToken(sa.phone, entered);
      d.setUser({ phone: sa.phone, isAdmin: true, isSubAdmin: true, adminPermissions: sa.permissions || [] });
      doAdminEnter(false);
      d.toast('👑 مرحباً ' + sa.phone + ' — دخول كأدمن فرعي');
      return;
    }
  }
  d.toast('⚠️ كلمة السر غلط');
  const p = el('admin-pass');
  if (p) { p.value = ''; p.focus(); }
}

async function saveSettingsLocal(s: any) {
  try { localStorage.setItem('fares_settings_cache', JSON.stringify(s)); } catch (e) {}
  const { fbSet } = await import('../services/firebase');
  await fbSet('settings', 'app', s);
}

async function mintSubAdminToken(phone: string, password: string) {
  try {
    const r = await fetch('/api/admin-pass', {
      method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: String(phone || ''), password: String(password || '') }),
    });
    if (!r || !r.ok) return false;
    const j = await r.json();
    if (j && j.ok && j.token) { setAdminToken(j.token, j.exp || 0); _adminAuthMode = 'server'; return true; }
  } catch (e) {}
  return false;
}

export async function requireAdminAuth() {
  const u = d.user();
  if (!u || !u.isAdmin) return false;
  if (u.isSubAdmin) return true;
  if (_adminAuthMode === 'local') return true;
  if (!getAdminToken()) return true; // مفيش توكن — التحقق حصل بالباسورد المحلي
  const ok = await adminTokenVerify();
  if (!ok) {
    setAdminToken('', 0);
    d.toast('⚠️ صلاحية الأدمن انتهت — ادخل باسورد الأدمن تاني');
    hide('admin-content');
    show('admin-login-sec');
  }
  return ok;
}

function doAdminEnter(isFullAdmin: boolean) {
  hide('admin-login-sec');
  show('admin-content');
  ensureNotifyTab();
  if (isFullAdmin) osMarkAdminDevice();
  /* الأدمن مش بيشوف المساعد — نفس _doAdminEnter في الأصل */
  const aiFab = el('ai-fab');
  if (aiFab) aiFab.style.display = 'none';
  const aiPanel = el('ai-chat-panel');
  if (aiPanel) aiPanel.classList.remove('open');
  const u = d.user() || ({} as AppUser);
  if (isFullAdmin) {
    const tabsBar = el('admin-tabs-bar');
    if (tabsBar) tabsBar.style.display = '';
    hide('subadmin-home');
    document.querySelectorAll('.atab').forEach((b) => b.classList.remove('on'));
    document.querySelectorAll('.admin-tab-content').forEach((c) => c.classList.remove('active'));
    const first = el('atab-ads');
    if (first) first.classList.add('active');
    const firstBtn = document.querySelector('.atab');
    if (firstBtn) firstBtn.classList.add('on');
    applySubAdminTabVisibility(u);
    renderAdminPanel();
  } else {
    const tabsBar = el('admin-tabs-bar');
    if (tabsBar) tabsBar.style.display = 'none';
    document.querySelectorAll('.admin-tab-content').forEach((c) => c.classList.remove('active'));
    show('subadmin-home');
    renderSubAdminHome();
  }
}

function applySubAdminTabVisibility(u: AppUser) {
  const perms = u.adminPermissions || [];
  const hasAll = !u.isSubAdmin || perms[0] === 'all';
  const tabPerms: Record<string, string[] | null> = {
    ads: ['ads_approve', 'ads_delete', 'ads_feature'],
    featured: ['ads_feature', 'ads_delete'],
    users: ['users_manage'],
    brokers: ['brokers_manage'],
    stats: ['stats_view'],
    settings: ['settings_edit'],
    adminai: null,
    subadmins: null,
  };
  document.querySelectorAll('.atab').forEach((btn) => {
    const onclickAttr = btn.getAttribute('onclick') || '';
    const m = onclickAttr.match(/switchAdminTab\('([^']+)'/);
    if (!m) return;
    const tabKey = m[1];
    if (hasAll) { (btn as HTMLElement).style.display = ''; return; }
    if (tabKey === 'subadmins' || tabKey === 'notify') { (btn as HTMLElement).style.display = 'none'; return; }
    const need = tabPerms[tabKey];
    if (!need) { (btn as HTMLElement).style.display = ''; return; }
    (btn as HTMLElement).style.display = need.some((p) => perms.indexOf(p) !== -1) ? '' : 'none';
  });
}

export async function switchAdminTab(tab: string, btn?: HTMLElement) {
  document.querySelectorAll('.atab').forEach((b) => b.classList.remove('on'));
  if (btn) btn.classList.add('on');
  document.querySelectorAll('.admin-tab-content').forEach((c) => c.classList.remove('active'));
  const tabEl = el('atab-' + tab);
  if (tabEl) tabEl.classList.add('active');
  try { await d.refreshDB(); } catch (e) {}
  renderTabContent(tab);
}

function renderTabContent(tab: string) {
  if (tab === 'ads') { renderAdminPanel(); return; }
  if (tab === 'users') { renderUsersPanel(); return; }
  if (tab === 'settings') { renderSettingsPanel(); return; }
  if (tab === 'featured') { renderFeaturedTab(); return; }
  if (tab === 'stats') { renderStatsPanel(); return; }
  if (tab === 'notify') { renderNotifyPanel(); return; }
  if (tab === 'adminai') { initAdminAI(); return; }
  const tabEl = el('atab-' + tab);
  if (!tabEl) return;
  const names: Record<string, string> = {
    featured: 'المميزة', users: 'المستخدمون', brokers: 'السماسرة',
    stats: 'الإحصائيات', settings: 'الإعدادات', adminai: 'مساعد AI', subadmins: 'حسابات فرعية',
  };
  const target = el({ featured: 'featured-list', users: 'users-list', brokers: 'brokers-list', stats: 'stats-content', settings: 'settings-content', subadmins: 'subadmins-content' }[tab] || '');
  const holder = target || tabEl;
  if (target) setHtml(target, '<div class="empty-admin">⏳ تبويب ' + (names[tab] || tab) + ' — قيد التحويل</div>');
  else holder.innerHTML = '<div class="empty-admin">⏳ تبويب ' + (names[tab] || tab) + ' — قيد التحويل</div>';
}

/* ── شريط الإحصائيات ── */
export function updateAdminStats() {
  const db = loadDB();
  const users = loadUsers();
  const settings = loadSettings();
  const approved = db.approved || [];
  const pendingReady = (db.pending || []).filter((a: any) => !a._sending && !a._sendFailed);
  setText('stat-pending', String(pendingReady.length));
  setText('stat-approved', String(approved.length));
  setText('stat-featured', String(approved.filter((a: any) => a.featured).length));
  setText('stat-users', String(users.length));

  const featuredCount = approved.filter((a: any) => a.featured).length;
  const verifiedCount = users.filter((u: any) => !!u.verified).length;
  const featuredPrice = Number(settings.featuredPrice || 50);
  const verifyPrice = Number(settings.verifyPrice || 100);
  const totalRevenue = (featuredCount * featuredPrice) + (verifiedCount * verifyPrice);
  const totalMarketValue = approved.reduce((s: number, a: any) => s + Number(a.price || 0), 0);
  const avgPrice = approved.length ? Math.round(totalMarketValue / approved.length) : 0;

  setText('stat-verified', String(verifiedCount));
  setText('stat-avgprice', avgPrice >= 1000 ? Math.round(avgPrice / 1000) + 'k' : String(avgPrice));
  setText('stat-revenue', totalRevenue >= 1000 ? (totalRevenue / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(totalRevenue));
  setText('stat-marketvalue', totalMarketValue >= 1000000
    ? (totalMarketValue / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
    : (totalMarketValue >= 1000 ? Math.round(totalMarketValue / 1000) + 'k' : String(totalMarketValue)));
}

/* ── تبويب المميزة ── */
export function renderFeaturedTab() {
  const db = loadDB();
  const featured = (db.approved || []).filter((a: any) => a.featured);
  const holder = el('featured-list');
  if (!holder) return;
  if (!featured.length) {
    holder.innerHTML = '<div class="empty-admin">⭐ لا توجد إعلانات مميزة حالياً</div>';
    return;
  }
  holder.innerHTML = '<div class="sec-header"><div class="sec-header-title">⭐ الإعلانات المميزة <span class="sec-badge sec-badge-gold">' + featured.length + '</span></div></div>' +
    featured.map((a: any) => {
      const imgEl = a.photos && a.photos.length
        ? '<img class="approved-card-img" src="' + a.photos[0] + '" style="object-fit:cover">'
        : '<div class="approved-card-img">' + (PROP_ICON[a.propType] || '🏠') + '</div>';
      return '<div class="approved-card is-featured">' + imgEl +
        '<div class="approved-card-info">' +
          '<div class="approved-card-title">⭐ ' + (PROP_LABEL[a.propType] || 'عقار') + ' · ' + escapeHTML(a.region) + '</div>' +
          '<div class="approved-card-sub">👤 ' + escapeHTML(a.ownerName) + '</div>' +
          '<div class="approved-card-price">' + Number(a.price).toLocaleString('ar-EG') + ' ج.م</div>' +
        '</div>' +
        '<div class="approved-card-actions">' +
          '<button class="ac-btn ac-star on" onclick="toggleFeaturedAd(\'' + a.id + '\')" title="إلغاء التمييز">⭐</button>' +
          '<button class="ac-btn ac-del" onclick="deleteAd(\'' + a.id + '\')" title="حذف">🗑️</button>' +
        '</div>' +
      '</div>';
    }).join('');
}

/* ── تبويب الإعلانات ── */
export function renderAdminPanel() {
  updateAdminStats();
  const db = loadDB();
  const plist = el('pending-list');
  const pendingReady = (db.pending || []).filter((a: any) => !a._sending && !a._sendFailed);

  if (plist) {
    if (!pendingReady.length) {
      plist.innerHTML = '<div class="empty-admin">✅ لا توجد إعلانات في الانتظار</div>';
    } else {
      plist.innerHTML = '<div class="sec-header"><div class="sec-header-title">⏳ قيد المراجعة <span class="sec-badge sec-badge-red">' + pendingReady.length + '</span></div></div>' +
        pendingReady.map((a: any) => {
          const thumbs = a.photos && a.photos.length
            ? '<div style="display:flex;gap:6px;margin:10px 0;flex-wrap:wrap">' + a.photos.slice(0, 4).map((p: string) => '<img src="' + p + '" style="width:72px;height:72px;border-radius:12px;object-fit:cover;border:1.5px solid #eaeef4">').join('') + '</div>'
            : '';
          const dealLabel = (a.dealType === 'sale' ? 'تمليك' : 'إيجار') + (a.rentType ? ' (' + a.rentType + ')' : '');
          const sizeLabel = a.size ? ((a.propType === 'apt' || a.propType === 'house' || a.propType === 'chalet') ? a.size + ' غرف' : a.size + ' م²') : '';
          return '<div class="pending-card">' +
            '<div class="pending-info">' + (PROP_LABEL[a.propType] || a.propType) + ' · ' + dealLabel + ' · ' + escapeHTML(a.region) + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">' +
              '<span style="background:#f0f4f8;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#4a5a72">👤 ' + escapeHTML(a.ownerName) + '</span>' +
              '<span style="background:#f0f4f8;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#4a5a72">📞 ' + escapeHTML(a.phone) + ' <button onclick="copyPhone(\'' + String(a.phone || '').replace(/[^0-9+]/g, '') + '\')" style="background:none;border:none;cursor:pointer;font-size:11px;padding:0">📋</button></span>' +
              '<span style="background:linear-gradient(135deg,#fef9ec,#fef3c7);border:1px solid rgba(201,168,76,.3);border-radius:8px;padding:4px 10px;font-size:11px;font-weight:900;color:#92400e">💰 ' + Number(a.price).toLocaleString('ar-EG') + ' ج.م</span>' +
              (sizeLabel ? '<span style="background:#f0f4f8;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#4a5a72">📐 ' + sizeLabel + '</span>' : '') +
              (a.nearSea ? '<span style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#0369a1">🌊 ' + a.nearSea + '</span>' : '') +
              (a.finishVal ? '<span style="background:#f5f3ff;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#6d28d9">🎨 ' + a.finishVal + '</span>' : '') +
            '</div>' +
            '<div style="font-size:11px;color:#9aaabb;margin-bottom:8px">🕐 ' + a.submittedAt + '</div>' +
            thumbs +
            (a.desc ? '<div style="font-size:12px;color:#4a5a72;background:#f9fafc;padding:12px 14px;border-radius:12px;margin-bottom:12px;line-height:1.8;border:1px solid #eaeef4">' + escapeHTML(a.desc) + '</div>' : '') +
            '<div class="pending-actions">' +
              '<button class="btn-approve" onclick="approveAd(\'' + a.id + '\')">✅ نشر الإعلان</button>' +
              '<button class="btn-reject" onclick="rejectAd(\'' + a.id + '\')">❌ رفض</button>' +
            '</div></div>';
        }).join('');
    }
  }

  const asec = el('approved-section');
  const approved = db.approved || [];
  if (!asec) return;
  if (approved.length) {
    asec.innerHTML = '<div class="sec-header" style="margin-top:20px"><div class="sec-header-title">✅ منشورة <span class="sec-badge sec-badge-green">' + approved.length + '</span></div></div>' +
      approved.map((a: any) => {
        const isFeatured = !!a.featured;
        const imgEl = a.photos && a.photos.length
          ? '<img class="approved-card-img" src="' + a.photos[0] + '" style="object-fit:cover">'
          : '<div class="approved-card-img">' + (PROP_ICON[a.propType] || '🏠') + '</div>';
        return '<div class="approved-card' + (isFeatured ? ' is-featured' : '') + '">' + imgEl +
          '<div class="approved-card-info">' +
            '<div class="approved-card-title">' + (isFeatured ? '⭐ ' : '') + (PROP_LABEL[a.propType] || 'عقار') + ' · ' + escapeHTML(a.region) + '</div>' +
            '<div class="approved-card-sub">👤 ' + escapeHTML(a.ownerName) + ' · 📞 ' + escapeHTML(a.phone) + '</div>' +
            '<div class="approved-card-price">' + Number(a.price).toLocaleString('ar-EG') + ' ج.م</div>' +
          '</div>' +
          '<div class="approved-card-actions">' +
            '<button class="ac-btn ac-star' + (isFeatured ? ' on' : '') + '" onclick="toggleFeaturedAd(\'' + a.id + '\')" title="' + (isFeatured ? 'إلغاء التمييز' : 'تمييز') + '">⭐</button>' +
            '<button class="ac-btn ac-del" onclick="deleteAd(\'' + a.id + '\')" title="حذف">🗑️</button>' +
          '</div>' +
        '</div>';
      }).join('');
  } else {
    asec.innerHTML = '';
  }
}

/* ── البحث في الإعلانات ── */
export function adminSearchAds() {
  const q = String((el('admin-search-input') || {}).value || '').trim().toLowerCase();
  const resEl = el('admin-search-results');
  const pendingEl = el('pending-list');
  const approvedEl = el('approved-section');
  if (!resEl) return;
  if (!q) { resEl.style.display = 'none'; if (pendingEl) pendingEl.style.display = ''; if (approvedEl) approvedEl.style.display = ''; return; }
  if (pendingEl) pendingEl.style.display = 'none';
  if (approvedEl) approvedEl.style.display = 'none';
  resEl.style.display = 'block';
  const db = loadDB();
  const all = ((db.pending || []).map((a: any) => Object.assign({}, a, { _src: 'pending' })))
    .concat((db.approved || []).map((a: any) => Object.assign({}, a, { _src: 'approved' })));
  const found = all.filter((a: any) =>
    (a.adCode && String(a.adCode).toLowerCase().indexOf(q) !== -1)
    || (a.ownerName && a.ownerName.indexOf(q) !== -1)
    || (a.phone && a.phone.indexOf(q) !== -1)
    || (a.region && a.region.indexOf(q) !== -1));
  if (!found.length) { resEl.innerHTML = '<div class="empty-admin">🔍 لا توجد نتائج</div>'; return; }
  resEl.innerHTML = '<div class="sec-header"><div class="sec-header-title">🔍 نتائج البحث <span class="sec-badge sec-badge-green">' + found.length + '</span></div></div>' +
    found.map((a: any) => {
      const srcBadge = a._src === 'pending'
        ? '<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:50px;font-size:11px;font-weight:700">⏳ انتظار</span>'
        : '<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:50px;font-size:11px;font-weight:700">✅ منشور</span>';
      return '<div class="approved-card">' +
        '<div class="approved-card-info" style="flex:1">' +
          '<div class="approved-card-title">' + (a.adCode ? '<b>#' + escapeHTML(a.adCode) + '</b> · ' : '') + ' ' + (PROP_LABEL[a.propType] || 'عقار') + ' · ' + escapeHTML(a.region) + '</div>' +
          '<div class="approved-card-sub">' + escapeHTML(a.ownerName) + ' · ' + escapeHTML(a.phone) + '</div>' +
          '<div class="approved-card-price">' + Number(a.price).toLocaleString('ar-EG') + ' ج.م · ' + srcBadge + '</div>' +
        '</div>' +
        (a._src === 'approved'
          ? '<div style="display:flex;gap:6px"><button class="ac-btn ac-star' + (a.featured ? ' on' : '') + '" onclick="toggleFeaturedAd(\'' + a.id + '\')">⭐</button><button class="ac-btn ac-del" onclick="deleteAd(\'' + a.id + '\')">🗑️</button></div>'
          : '<button class="btn-reject" style="padding:8px 12px;font-size:12px" onclick="rejectAd(\'' + a.id + '\')">❌ رفض</button>') +
      '</div>';
    }).join('');
}

/* ── عمليات الإعلانات ── */
function notifyUserAdApproved(ad: any) {
  const u = d.user();
  if (u && (u.phone === ad.phone || u.phone === ad.submitterPhone)) d.toast('🎉 تم قبول إعلانك!');
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification('ديار 🏠', { body: 'تم قبول ونشر إعلانك · ' + ad.ownerName, icon: '/icon-192.png' }); } catch (e) {}
  }
  sendPushToUser(ad.submitterPhone || ad.phone, 'تم قبول إعلانك 🎉', 'تم نشر إعلانك على ديار وأصبح متاحًا للجميع الآن.', 'https://dyarapp.vercel.app/').catch(() => {});
}

export async function approveAd(id: string) {
  if (!(await requireAdminAuth())) return;
  const db = loadDB();
  const idx = (db.pending || []).findIndex((a: any) => a.id === id);
  if (idx === -1) { d.toast('إعلان غير موجود'); return; }
  if ((db.pending as any)[idx]._sending) { d.toast('⏳ الإعلان لسه بيترسل، استنى شوية وحاول تاني'); return; }
  const ad: any = (db.pending as any).splice(idx, 1)[0];
  if (!db.approved) db.approved = [];
  db.approved.unshift(ad);
  saveDB(db);
  try {
    await saveAdToSB(ad as Ad, 'approved');
    invalidateDBCache();
    await d.refreshDB();
  } catch (e: any) {
    console.error('approveAd error:', e?.message);
    d.toast('❌ خطأ في النشر: ' + e?.message);
    return;
  }
  renderAdminPanel();
  d.toast('✅ تم نشر الإعلان وإشعار المعلن');
  notifyUserAdApproved(ad);
  const clean = String(ad.phone || '').replace(/\s/g, '').replace(/^0/, '20');
  const msg = 'مرحباً ' + ad.ownerName + ' 🎉\n\nتم قبول ونشر إعلانك على موقع *ديار* 🏠\n\nإعلانك متاح الآن للجميع على الموقع.\nشكراً لثقتك بنا! 🌊';
  window.open('https://wa.me/' + clean + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
}

export async function rejectAd(id: string) {
  if (!(await requireAdminAuth())) return;
  const db = loadDB();
  const idx = (db.pending || []).findIndex((a: any) => a.id === id);
  if (idx === -1) { d.toast('إعلان غير موجود'); return; }
  if ((db.pending as any)[idx]._sending) { d.toast('⏳ الإعلان لسه بيترسل، استنى شوية وحاول تاني'); return; }
  const ad: any = (db.pending as any).splice(idx, 1)[0];
  saveDB(db);
  try {
    await deleteAdFromSB(id);
    invalidateDBCache();
    await d.refreshDB();
  } catch (e: any) { console.error('rejectAd error:', e?.message); }
  renderAdminPanel();
  d.toast('🗑️ تم رفض الإعلان');
  sendPushToUser(ad.submitterPhone || ad.phone, 'نأسف، تم رفض إعلانك', 'لم يتم قبول إعلانك على ديار حاليًا. يمكنك تعديل البيانات والمحاولة مرة أخرى.', 'https://dyarapp.vercel.app/').catch(() => {});
  const clean = String(ad.phone || '').replace(/\s/g, '').replace(/^0/, '20');
  const msg = 'مرحباً ' + ad.ownerName + '\n\nللأسف لم يتم قبول إعلانك على موقع *ديار* حالياً.\n\nيمكنك التواصل معنا لمعرفة السبب أو إعادة المحاولة بعد التعديل.';
  window.open('https://wa.me/' + clean + '?text=' + encodeURIComponent(waClean(msg)), '_blank');
}

export async function deleteAd(id: string) {
  if (!(await requireAdminAuth())) return;
  const db = loadDB();
  db.approved = (db.approved || []).filter((a: any) => a.id !== id);
  saveDB(db);
  try {
    await deleteAdFromSB(id);
    invalidateDBCache();
    await d.refreshDB();
  } catch (e: any) { console.error('deleteAd error:', e?.message); }
  renderAdminPanel();
  d.toast('🗑️ تم حذف الإعلان');
}

export function toggleFeaturedAd(id: string) {
  const db = loadDB();
  const ad: any = (db.approved || []).find((a: any) => a.id === id);
  if (!ad) { d.toast('⚠️ إعلان غير موجود'); return; }
  ad.featured = !ad.featured;
  saveDB(db);
  updateAdminStats();
  saveAdToSB(ad as Ad, 'approved').catch((e: any) => console.error('toggleFeaturedAd SB error:', e?.message));
  const activeTab = document.querySelector('.admin-tab-content.active');
  if (activeTab) {
    const tabId = (activeTab.id || '').replace('atab-', '');
    if (tabId === 'ads') renderAdminPanel();
  }
  d.toast(ad.featured ? '⭐ تم تمييز الإعلان بالإطار الذهبي' : '☆ تم إلغاء تمييز الإعلان');
}

export function copyPhone(phone: string) {
  if (navigator.clipboard) navigator.clipboard.writeText(phone).then(() => d.toast('✅ تم نسخ الرقم: ' + phone)).catch(() => d.toast('📞 ' + phone));
  else d.toast('📞 ' + phone);
}

export async function adminLogout() {
  const ok = await d.confirm({
    icon: '🚪', title: 'تسجيل خروج الأدمن', msg: 'هل تريد الخروج من لوحة الإدارة؟',
    okText: 'خروج', cancelText: 'إلغاء', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
  });
  if (!ok) return;
  d.setUser(null);
  try { localStorage.removeItem('fares_current_user'); localStorage.removeItem('fares_broker_profile'); } catch (e) {}
  const fab = el('admin-fab');
  if (fab) fab.style.display = 'none';
  closeAdmin();
  showEl('broker-home-card', false);
  showEl('visitor-choices', true);
  showEl('otp-overlay', true, 'flex');
  d.toast('👋 تم تسجيل خروج الأدمن');
}

/* ── لوحة الأدمن الفرعي ── */
export function renderSubAdminHome() {
  const holder = el('subadmin-home');
  if (!holder) return;
  const u = d.user() || ({} as AppUser);
  const perms = u.adminPermissions || [];
  const hasAll = perms[0] === 'all';
  const TAB_INFO: any = {
    ads: { key: 'ads', label: 'الإعلانات', icon: '📋', color: 'blue', desc: 'مراجعة وقبول ورفض الإعلانات المرسلة', perms: ['ads_approve', 'ads_delete', 'ads_feature'] },
    featured: { key: 'featured', label: 'المميزة', icon: '⭐', color: 'gold', desc: 'إدارة الإعلانات المميزة بالإطار الذهبي', perms: ['ads_feature', 'ads_delete'] },
    users: { key: 'users', label: 'المستخدمون', icon: '👥', color: 'green', desc: 'عرض وإدارة حسابات المستخدمين', perms: ['users_manage'] },
    brokers: { key: 'brokers', label: 'السماسرة', icon: '🏢', color: 'teal', desc: 'إدارة حسابات السماسرة والملاك', perms: ['brokers_manage'] },
    stats: { key: 'stats', label: 'الإحصائيات', icon: '📊', color: 'indigo', desc: 'تقارير وإحصائيات شاملة عن المنصة', perms: ['stats_view'] },
    settings: { key: 'settings', label: 'الإعدادات', icon: '⚙️', color: 'purple', desc: 'تعديل الأسعار والإعدادات العامة', perms: ['settings_edit'] },
  };
  const allowed = Object.values(TAB_INFO).filter((t: any) => hasAll || t.perms.some((p: string) => perms.indexOf(p) !== -1));
  const db = loadDB();
  const pending = (db.pending || []).filter((a: any) => !a._sending && !a._sendFailed).length;
  const approved = (db.approved || []).length;
  const featured = (db.approved || []).filter((a: any) => a.featured).length;
  const saPhone = u.phone || 'أدمن فرعي';
  const permsHtml = hasAll
    ? '<div class="sa-perm-chip">👑 جميع الصلاحيات</div>'
    : allowed.map((t: any) => '<div class="sa-perm-chip">' + t.icon + ' ' + t.label + '</div>').join('');
  const statsHtml = '<div class="sa-stats-row">'
    + '<div class="sa-stat-card"><div class="sa-stat-num">' + pending + '</div><div class="sa-stat-lbl">⏳ قيد المراجعة</div></div>'
    + '<div class="sa-stat-card"><div class="sa-stat-num">' + approved + '</div><div class="sa-stat-lbl">✅ منشور</div></div>'
    + '<div class="sa-stat-card"><div class="sa-stat-num">' + featured + '</div><div class="sa-stat-lbl">⭐ مميز</div></div>'
    + '</div>';
  const cardsHtml = '<div class="sa-section-title"><span>🔓</span> الأقسام المتاحة لك</div>'
    + '<div class="sa-cards-grid">'
    + allowed.map((t: any) => '<div class="sa-access-card ' + t.color + '" onclick="_saOpenTab(\'' + t.key + '\')">'
        + '<div class="sa-card-ico">' + t.icon + '</div>'
        + '<div><div class="sa-card-title">' + t.label + '</div>'
        + '<div class="sa-card-desc">' + t.desc + '</div></div></div>').join('')
    + '</div>';
  const canSettings = hasAll || perms.indexOf('settings_edit') !== -1;
  const settingsBtnHtml = canSettings ? '<button class="sa-hero-settings-btn" onclick="_saOpenTab(\'settings\')" title="الإعدادات">⚙️</button>' : '';
  holder.innerHTML =
    '<div class="sa-home-hero">' + settingsBtnHtml +
      '<div class="sa-hero-badge">🔑 حساب فرعي</div>' +
      '<div class="sa-hero-name">مرحباً، ' + saPhone + ' 👋</div>' +
      '<div class="sa-hero-sub">لوحة تحكمك المخصصة — ' + allowed.length + ' قسم متاح</div>' +
      '<div class="sa-perms-row">' + permsHtml + '</div>' +
    '</div>' + statsHtml +
    (allowed.length ? cardsHtml : '<div class="empty-admin">⚠️ لا توجد صلاحيات مخصصة لحسابك — تواصل مع الأدمن الرئيسي</div>');
}

export function saOpenTab(tabKey: string) {
  hide('subadmin-home');
  const tabsBar = el('admin-tabs-bar');
  if (tabsBar) tabsBar.style.display = '';
  const u = d.user();
  if (u) applySubAdminTabVisibility(u);
  document.querySelectorAll('.atab').forEach((b) => {
    b.classList.remove('on');
    const m = (b.getAttribute('onclick') || '').match(/switchAdminTab\('([^']+)'/);
    if (m && m[1] === tabKey) b.classList.add('on');
  });
  document.querySelectorAll('.admin-tab-content').forEach((c) => c.classList.remove('active'));
  const tabEl = el('atab-' + tabKey);
  if (tabEl) tabEl.classList.add('active');
  renderTabContent(tabKey);
}

export function adminFab() { const f = el('admin-fab'); if (f) f.style.display = 'flex'; }
export function updateNotifDot() {
  const db = loadDB();
  const n = (db.pending || []).length;
  const dot = el('notif-dot');
  if (!dot) return;
  if (n > 0) { dot.textContent = String(n); dot.classList.remove('hidden'); }
  else dot.classList.add('hidden');
}
export { loadFavs };
