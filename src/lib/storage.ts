/* ════════ STORAGE — Firestore + localStorage fallback (منقول من app.js) ════════ */
import { adDoc } from './pure/adDoc';
import { db, fbGetDoc, fbSet, fbDelete } from '../services/firebase';
import { LS } from '../constants';
import type { Ad } from '../types';

import { normPhone as normPhonePure } from './pure/phone';
export function normPhone(v: unknown): string {
  let s = String(v == null ? '' : v);
  s = s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  s = s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  s = s.replace(/[\s\-()\.\u00A0]/g, '');
  s = s.replace(/^\+/, '');
  s = s.replace(/^00/, '');
  s = s.replace(/^20/, '0');
  return s;
}

/* ── ads ── */
let dbCache: { pending: Ad[]; approved: Ad[] } | null = null;
let dbCacheTime = 0;
let dbFetchPromise: Promise<any> | null = null;

export async function loadDBAsync(forceRefresh?: boolean) {
  if (dbFetchPromise && !forceRefresh) return dbFetchPromise;
  const cacheAge = Date.now() - dbCacheTime;
  if (!forceRefresh && dbCache && cacheAge < 60000) return dbCache;
  dbFetchPromise = (async () => {
    try {
      const snap = await db.collection('ads').orderBy('updated_at', 'desc').get();
      const pending: Ad[] = [], approved: Ad[] = [];
      snap.docs.forEach((d: any) => {
        const r = d.data();
        if (!r.data || typeof r.data !== 'object') return;
        const ad = Object.assign({}, r.data, { id: r.id || d.id, _sbStatus: r.status });
        if (r.status === 'approved') approved.push(ad); else pending.push(ad);
      });
      const out = { pending, approved };
      dbCache = out;
      dbCacheTime = Date.now();
      try { localStorage.setItem('fares_db_cache', JSON.stringify(out)); } catch (e) {}
      return out;
    } catch (e: any) {
      console.error('loadDBAsync error:', e.message);
      if (!dbCache) {
        try {
          const saved = localStorage.getItem('fares_db_cache');
          if (saved) dbCache = JSON.parse(saved);
        } catch (_e) {}
      }
      /* مفيش كاش ومفيش شبكة → ده خطأ حقيقي، لازم يوصل للواجهة (حالة خطأ بزر إعادة محاولة)
         بدل ما نرجّع فاضي ونقول للمستخدم «مفيش إعلانات» وهو عنده إعلانات. */
      if (!dbCache) throw e;
      return dbCache;
    } finally {
      dbFetchPromise = null;
    }
  })();
  return dbFetchPromise;
}

export function loadDB(): { pending: Ad[]; approved: Ad[] } {
  if (dbCache) return dbCache;
  try {
    const saved = localStorage.getItem('fares_db_cache');
    if (saved) { dbCache = JSON.parse(saved); return dbCache!; }
  } catch (e) {}
  return { pending: [], approved: [] };
}

export function saveDB(next: { pending: Ad[]; approved: Ad[] }) {
  if (!next) return;
  if (!next.pending) next.pending = [];
  if (!next.approved) next.approved = [];
  dbCache = next;
  try { localStorage.setItem('fares_db_cache', JSON.stringify(next)); } catch (e) {}
}

export function invalidateDBCache() { dbCacheTime = 0; }

/* نفس _withTimeout في الأصل: مهلة زمنية برسالة واضحة بدل تعليق للأبد */
function withTimeout<T>(p: Promise<T>, ms: number, timeoutMsg: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(timeoutMsg));
    }, ms);
    p.then((v) => { if (!settled) { settled = true; clearTimeout(timer); resolve(v); } })
     .catch((e) => { if (!settled) { settled = true; clearTimeout(timer); reject(e); } });
  });
}

/* نفس _SAVE_AD_TIMEOUT_MS في الأصل */
const SAVE_AD_TIMEOUT_MS = 25000;

async function upsertAdSB(ad: Ad, status = 'pending') {
  const id = String(ad.id || ('ad_' + Date.now()));
  const payload = Object.assign({}, ad);
  delete payload._sbStatus;
  /* ⚠️ القواعد المنشورة بترفض أي كتابة من غير المفاتيح الأربعة دي على المستوى الأعلى:
     id + data (map) + status (pending|approved) + updated_at — نفس شكل _upsertAdSB في الأصل */
  await withTimeout(
    fbSet('ads', id, adDoc(id, payload, status)),
    SAVE_AD_TIMEOUT_MS,
    'تعذّر إرسال الإعلان، تحقق من اتصال الإنترنت وحاول مجدداً'
  );
  return id;
}

export async function saveAdToSB(ad: Ad, status?: string) {
  const id = await upsertAdSB(ad, status || 'pending');
  invalidateDBCache();
  try { await loadDBAsync(true); } catch (e) {}
  return id;
}

export async function deleteAdFromSB(id: string) {
  try { await fbDelete('ads', String(id)); invalidateDBCache(); }
  catch (err: any) { invalidateDBCache(); console.error('deleteAdFromSB error:', err.message); }
}

/* ── users ── */
let usersCache: any[] | null = null;

export function loadUsers(): any[] {
  if (usersCache) return usersCache;
  try {
    const saved = localStorage.getItem('fares_users_cache');
    if (saved) { usersCache = JSON.parse(saved); return usersCache!; }
  } catch (e) {}
  return [];
}
export function saveUsers(u: any[]) {
  usersCache = u;
  try { localStorage.setItem('fares_users_cache', JSON.stringify(u)); } catch (e) {}
}
export function userDocId(phone: string) { return String(phone || '').replace(/[^0-9a-zA-Z]/g, '_'); }

export function upsertUserCache(u: any) {
  if (!u || !u.phone) return;
  const list = (usersCache || []).slice();
  const i = list.findIndex((x) => x.phone === u.phone);
  if (i === -1) list.push(u); else list[i] = Object.assign({}, list[i], u);
  saveUsers(list);
}

/* كل المستخدمين — للأدمن فقط (نفس loadUsersAsync في app.js) */
export async function loadUsersAsync(opts?: { force?: boolean; isAdmin?: boolean }): Promise<any[]> {
  /* نفس منطق الأصل: مفيش تنزيل لكل المستخدمين في مسار المستخدم العادي —
     القائمة الكاملة للأدمن بس، والأولوية لدالة السيرفر /api/admin-users.
     (قواعد المشروع بتسمح بـ list على users لما limit <= 1 بس، فقراءة القائمة
     الكاملة من المتصفح مرفوضة بالتصميم — لازم تمر على دالة السيرفر.) */
  if (!opts?.isAdmin && !opts?.force) return loadUsers();
  const tok = getAdminToken();
  if (tok) {
    try {
      const r = await fetch('/api/admin-users', {
        method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tok }),
      });
      if (r && r.ok) {
        const j: any = await r.json();
        if (j && j.configured !== false && Array.isArray(j.users)) { saveUsers(j.users); return j.users; }
      }
    } catch (e) {}
  }
  try {
    const snap = await db.collection('users').limit(1000).get();
    const normalized = snap.docs.map((doc: any) => {
      const r = doc.data() || {};
      return Object.assign({}, r, {
        joinedAt: r.joinedAt || r.joined_at || '',
        profile_name: r.profile_name != null ? r.profile_name : '',
        profile_type: r.profile_type != null ? r.profile_type : '',
        profile_phone: r.profile_phone != null ? r.profile_phone : '',
        profile_photo: r.profile_photo != null ? r.profile_photo : '',
      });
    });
    saveUsers(normalized);
    return normalized;
  } catch (e: any) {
    console.error('loadUsersAsync error:', e?.message);
    return loadUsers();
  }
}

export async function fetchUserByPhone(phone: string) {
  if (!phone || !db) return null;
  try {
    const snap = await db.collection('users').doc(userDocId(phone)).get();
    if (snap.exists) {
      const r: any = snap.data() || {};
      r.phone = r.phone || phone;
      upsertUserCache(r);
      return r;
    }
  } catch (e: any) { console.warn('[ديار] fetchUserByPhone:', e.message); }
  return null;
}

export async function saveUserToSB(user: any) {
  try {
    const payload: any = {
      phone: user.phone,
      blocked: user.blocked || false,
      joined_at: user.joinedAt || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    if (user.profile_name) payload.profile_name = user.profile_name;
    if (user.profile_type) payload.profile_type = user.profile_type;
    if (user.profile_phone) payload.profile_phone = user.profile_phone;
    if (user.profile_photo !== undefined) payload.profile_photo = user.profile_photo;
    if (user.password) payload.password = user.password;
    if (user.verified !== undefined) payload.verified = user.verified;
    await fbSet('users', userDocId(user.phone), payload);
  } catch (e: any) { console.error('saveUserToSB error:', e.message); }
}

/* ── settings ── */
let settingsCache: any = null;
const SETTINGS_KEYS = ['adminPass', 'adminWa', 'featuredPrice', 'vodafoneNum', 'verifyPrice', 'sub_admins', 'ad_counter'];

export function loadSettings(): any {
  if (settingsCache) return settingsCache;
  try {
    const saved = localStorage.getItem('fares_settings_cache');
    if (saved) { settingsCache = JSON.parse(saved); return settingsCache; }
  } catch (e) {}
  return {};
}

export async function loadSettingsAsync(): Promise<any> {
  try {
    const s: any = {};
    const vals = await Promise.all(SETTINGS_KEYS.map((k) => fbGetDoc('settings', k).catch(() => null)));
    vals.forEach((r: any, i) => {
      if (!r) return;
      const key = r.key || SETTINGS_KEYS[i];
      try { s[key] = JSON.parse(r.value); } catch (e) { s[key] = r.value; }
    });
    if (settingsCache) Object.keys(settingsCache).forEach((k) => { if (!(k in s)) s[k] = settingsCache[k]; });
    settingsCache = s;
    try { localStorage.setItem('fares_settings_cache', JSON.stringify(s)); } catch (e) {}
    return s;
  } catch (e: any) {
    if (!settingsCache) {
      try {
        const saved = localStorage.getItem('fares_settings_cache');
        if (saved) settingsCache = JSON.parse(saved);
      } catch (_e) {}
    }
    return settingsCache || {};
  }
}

/* ── sub-admins ── */
let subAdminsCache: any[] | null = null;
export function loadSubAdmins(): any[] {
  if (subAdminsCache) return subAdminsCache;
  try {
    const d = localStorage.getItem('diyar_sub_admins');
    subAdminsCache = d ? JSON.parse(d) : [];
  } catch (e) { subAdminsCache = []; }
  return subAdminsCache!;
}
export function saveSubAdmins(list: any[]) {
  subAdminsCache = list;
  try { localStorage.setItem('diyar_sub_admins', JSON.stringify(list)); } catch (e) {}
  (async () => {
    try { await fbSet('settings', 'sub_admins', { key: 'sub_admins', data: JSON.stringify(list), updated_at: new Date().toISOString() }); }
    catch (e: any) { console.warn('saveSubAdmins Firebase error:', e.message); }
  })();
}
export async function loadSubAdminsAsync(): Promise<any[]> {
  try {
    const doc: any = await fbGetDoc('settings', 'sub_admins');
    if (doc && doc.data) {
      const list = JSON.parse(doc.data);
      subAdminsCache = list;
      try { localStorage.setItem('diyar_sub_admins', JSON.stringify(list)); } catch (e) {}
      return list;
    }
  } catch (e) {}
  return loadSubAdmins();
}

/* ── admin token (سيرفر) ── */
export function setAdminToken(token: string, exp?: number) {
  try {
    if (token) localStorage.setItem(LS.adminToken, JSON.stringify({ token, exp: exp || 0 }));
    else localStorage.removeItem(LS.adminToken);
  } catch (e) {}
}
export function getAdminToken(): string {
  try {
    const raw = localStorage.getItem(LS.adminToken);
    if (!raw) return '';
    const o = JSON.parse(raw);
    if (!o || !o.token) return '';
    if (o.exp && o.exp * 1000 < Date.now()) return '';
    return o.token;
  } catch (e) { return ''; }
}
export async function adminTokenVerify(): Promise<boolean> {
  const tok = getAdminToken();
  if (!tok) return false;
  try {
    const r = await fetch('/api/admin-verify', {
      method: 'POST', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tok }),
    });
    if (!r || !r.ok) return false;
    const j = await r.json();
    if (j && j.enabled === false) return false;
    return !!(j && j.ok);
  } catch (e) { return false; }
}
/* نتيجة آخر فحص أدمن من السيرفر — نفس اللي _serverAdminCheck في app.js بيرجعه ضمنيًا
   (ok + وجود توكن + configured) عشان adminLogin يظبط _adminAuthMode بالحرف زي الأصل */
export const lastAdminServerInfo: { ok: boolean | null; hasToken: boolean; configured: boolean | null } =
  { ok: null, hasToken: false, configured: null };

export async function serverAdminCheck(pw: string): Promise<boolean | null> {
  lastAdminServerInfo.ok = null;
  lastAdminServerInfo.hasToken = false;
  lastAdminServerInfo.configured = null;
  try {
    const r = await fetch('/api/admin-pass', {
      method: 'POST', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: String(pw || '') }),
    });
    if (r && r.ok) {
      const j = await r.json();
      if (j && typeof j.ok === 'boolean') {
        if (j.ok) setAdminToken(j.token, j.exp);
        lastAdminServerInfo.ok = j.ok;
        lastAdminServerInfo.hasToken = !!(j.ok && j.token);
        lastAdminServerInfo.configured = (j.configured === false) ? false : (j.configured === true ? true : null);
        return j.ok;
      }
    }
  } catch (e) {}
  return null;
}

/* ── favourites ── */
let favsCache: string[] | null = null;
function favsDocRef(phone?: string) { return db.collection('users_data').doc(phone || 'guest'); }
export function loadFavs(): string[] {
  if (favsCache !== null) return favsCache;
  try { return JSON.parse(localStorage.getItem(LS.favs) || '[]'); } catch (e) { return []; }
}
export function saveFavs(f: string[], phone?: string) {
  favsCache = f;
  try { localStorage.setItem(LS.favs, JSON.stringify(f)); } catch (e) {}
  if (phone && db) {
    try {
      favsDocRef(phone).set({ favs: f, favs_updated: new Date().toISOString() }, { merge: true })
        .catch((e: any) => console.warn('[ديار] saveFavs Firestore:', e.message));
    } catch (e) {}
  }
}
export async function loadFavsFromDB(phone?: string): Promise<string[] | null> {
  if (!phone || !db) return null;
  try {
    const doc = await favsDocRef(phone).get();
    if (doc.exists && (doc.data() as any)?.favs) {
      const dbFavs = (doc.data() as any).favs as string[];
      favsCache = dbFavs;
      try { localStorage.setItem(LS.favs, JSON.stringify(dbFavs)); } catch (e) {}
      return dbFavs;
    }
  } catch (e: any) { console.warn('[ديار] loadFavsFromDB:', e.message); }
  return null;
}
export function resetFavsCache() { favsCache = null; }

/* ── recently viewed ──
   نفس شكل الأصل بالحرف: مصفوفة كائنات {id, ts} — مش مصفوفة نصوص.
   (_trackRecentlyViewed / _loadRecentlyViewed في app.js) */
const RV_MAX = 10;
export type RvItem = { id: string; ts: number };
let rvCache: RvItem[] | null = null;
export function loadRecentlyViewed(): RvItem[] {
  if (rvCache !== null) return rvCache;
  try { return JSON.parse(localStorage.getItem(LS.recentlyViewed) || '[]'); } catch (e) { return []; }
}
export function pushRecentlyViewed(id: string, phone?: string) {
  const list = loadRecentlyViewed().filter((x) => x && x.id !== id);
  list.unshift({ id, ts: Date.now() });
  const trimmed = list.slice(0, RV_MAX);
  rvCache = trimmed;
  try { localStorage.setItem(LS.recentlyViewed, JSON.stringify(trimmed)); } catch (e) {}
  if (phone && db) {
    try { favsDocRef(phone).set({ recently_viewed: trimmed, rv_updated: new Date().toISOString() }, { merge: true }).catch(() => {}); } catch (e) {}
  }
}
export async function loadRecentlyViewedFromDB(phone?: string): Promise<RvItem[] | null> {
  if (!phone || !db) return null;
  try {
    const doc = await favsDocRef(phone).get();
    if (doc.exists && (doc.data() as any)?.recently_viewed) {
      const list = (doc.data() as any).recently_viewed as RvItem[];
      rvCache = list;
      try { localStorage.setItem(LS.recentlyViewed, JSON.stringify(list)); } catch (e) {}
      return list;
    }
  } catch (e: any) { console.warn('[ديار] loadRecentlyViewedFromDB:', e.message); }
  return null;
}
export function resetRVCache() { rvCache = null; }

/* ── views ── */
export function loadViews(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(LS.views) || '{}'); } catch (e) { return {}; }
}
export function getViews(id: string): number { return loadViews()[id] || 0; }
export function incrementViews(id: string): number {
  const v = loadViews();
  v[id] = (v[id] || 0) + 1;
  try { localStorage.setItem(LS.views, JSON.stringify(v)); } catch (e) {}
  (async () => {
    try { await fbSet('ad_views', String(id), { key: 'views_' + id, value: String(v[id]), updated_at: new Date().toISOString() }); } catch (e) {}
  })();
  return v[id];
}

/* ── saved phones ── */
export function getSavedPhones(): string[] {
  try { return JSON.parse(localStorage.getItem('fares_saved_phones') || '[]'); } catch (e) { return []; }
}
export function savePhone(phone: string) {
  let phones = getSavedPhones().filter((p) => p !== phone);
  phones.unshift(phone);
  phones = phones.slice(0, 3);
  try { localStorage.setItem('fares_saved_phones', JSON.stringify(phones)); } catch (e) {}
}

/* ── broker profile ── */
export function loadBrokerProfile(): any {
  try { return JSON.parse(localStorage.getItem('fares_broker_profile') || 'null'); } catch (e) { return null; }
}
export function saveBrokerProfileLocal(p: any) {
  try {
    if (p) localStorage.setItem('fares_broker_profile', JSON.stringify(p));
    else localStorage.removeItem('fares_broker_profile');
  } catch (e) {}
}

/* ── تنظيف بيانات الحساب السابق وقت الدخول بحساب تاني — نفس app.js 1640-1647 حرفيًا:
      بيقرا fares_prev_user، ولو مختلف بيمسح مفضلة/مشاهدات الرقم القديم، وبعدين بيثبت الرقم الجديد.
      ملاحظة: مش بيلمس fares_favs المشترك ولا بيمسح fares_prev_user — نفس سلوك الأصل بالظبط. ── */
export function cleanupPreviousAccount(phone: string) {
  try {
    const prevUser = sessionStorage.getItem('fares_prev_user');
    if (prevUser && prevUser !== phone) {
      localStorage.removeItem('fares_favs_' + prevUser);
      localStorage.removeItem('fares_recently_viewed_' + prevUser);
    }
    sessionStorage.setItem('fares_prev_user', phone);
  } catch (e) {}
}
