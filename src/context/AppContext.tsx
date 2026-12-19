import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Ad, AppUser, ConfirmOptions, ScreenId } from '../types';
import { ADMIN_NUMBER, ADMIN_PHONE, LS } from '../constants';
import {
  loadDBAsync, loadDB, loadUsers, fetchUserByPhone, saveUserToSB, upsertUserCache,
  savePhone, getSavedPhones, loadSettings, loadSettingsAsync, loadSubAdminsAsync, saveSubAdmins,
  serverAdminCheck, setAdminToken, loadBrokerProfile, saveBrokerProfileLocal,
  loadFavs, saveFavs, loadFavsFromDB, resetFavsCache, loadRecentlyViewedFromDB, resetRVCache, cleanupPreviousAccount } from '../lib/storage';
import { hashPassword, verifyPassword, verifyPasswordDetailed } from '../utils/crypto';
import { normPhone } from '../lib/storage';
import { osIdentifyUser, osLogoutUser } from '../services/onesignal';
import { registerGlobals, registerHandlers, setToast as setBridgeToast } from '../legacy/bridge';
import { configureSuccess, deletePendingFromSuccess } from '../lib/success';
import {
  configureProfile, selectAccountType, handleRegPhoto, saveProfile, loadRegisterForm,
  loadAccountScreen, loadBrokerAccountScreen, bacSelectType, handleBacPhoto, bacSaveProfile,
  bacChangePassword, changeUserPassword, deleteMyAccount, shareMyProfile, updateBrokerHomeCard,
  showVerifyCard, closeVerifyCard, copyVerifyNum, sendVerificationWA, reportProblem,
} from '../lib/profile';
import {
  configureAdmin, openAdmin as openAdminPanel, closeAdmin as closeAdminPanel, adminLogin,
  switchAdminTab, approveAd, rejectAd, deleteAd as adminDeleteAd, toggleFeaturedAd,
  copyPhone, adminLogout, adminSearchAds, renderAdminPanel, saOpenTab, updateNotifDot, adminFab,
} from '../lib/admin';
import {
  configureAdminSubAdmins, saToggleAll, saTogglePerm, createSubAdmin, deleteSubAdmin, editSubAdminPerms, doRenderSubAdmins,
} from '../lib/adminSubAdmins';
import {
  configureAdminUsers, toggleBlockUser, adminGrantFullAdmin, adminTogglePass, adminResetPass,
  adminViewUserAds, adminViewBrokerAds, closeBrokerAdsAdmin, closeBrokerAdsAdminBtn,
  adminBaaDeleteAd, adminDeleteAllBrokerAds, adminBaaEditAd,
} from '../lib/adminUsers';
import { configureAdminSettings, saveSettings, testDBConnection } from '../lib/adminSettings';
import { setStatsChartMode } from '../lib/adminStats';
import { configureAdminNotify, renderNotifyPanel, sendAdminNotification, setPushSecretPrompt, ntState } from '../lib/adminNotify';
import { configureAdminDummy, addDummyProperties, clearDummyProperties } from '../lib/adminDummy';
import { configureAdminClear, clearAllData } from '../lib/adminClear';
import { setUploadToast } from '../services/cloudinary';
import {
  configurePushAsk, maybeAskPushPermission, pushAskAccept, pushAskLater, schedulePushAsk,
  showPushAskSheet, closePushAskSheet, injectPushAskCss, pushAskCanShow,
} from '../lib/pushAsk';
import { showSmartToast } from '../lib/smartToast';
import { installBackHandler, registerSnapshot, syncOverlays, pushScreen, registerScreenSetter } from '../lib/backStack';
import {
  configureEditAd, openEditModal, closeEditModal, saveEditAd, requestFeaturedFromMyAds,
  closePayOverlay, copyWalletNum, sendFeaturedFromPopup, sendFeaturedRequest,
} from '../lib/editAd';
import {
  configureRatings, openBrokerAds, closeBrokerAds, closeBrokerAdsBtn, openRateBrokerPage,
  closeRateBrokerModal, closeRateBrokerModalBtn, setRateStars, confirmSubmitRating,
  checkRateLinkOnLoad, shareRatingLink,
} from '../lib/ratings';

type Screen = ScreenId | 'admin-panel';

interface AppCtx {
  screen: Screen;
  go: (id: string) => void;
  setScreen: (s: Screen) => void;

  user: AppUser | null;
  setUser: (u: AppUser | null) => void;
  isAdmin: boolean;
  isBroker: boolean;
  brokerProfile: any;
  saveBrokerProfile: (p: any) => void;

  loginOpen: boolean;
  setLoginOpen: (v: boolean) => void;
  savedPhones: string[];
  login: (phoneRaw: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  guestBrowse: () => void;

  toast: (msg: string) => void;
  toastText: string;
  toastShow: boolean;

  confirm: (opts: ConfirmOptions) => Promise<boolean>;
  confirmState: { open: boolean; opts: ConfirmOptions };
  resolveConfirm: (v: boolean) => void;

  favs: string[];
  toggleFav: (id: string) => void;

  db: { pending: Ad[]; approved: Ad[] };
  dbLoading: boolean;
  dbError: boolean;
  refreshDB: (force?: boolean) => Promise<void>;
  settings: any;

  listingsCat: string;
  listingsSource: string;
  showListings: (cat: string, source?: string) => void;

  loadRegisterForm: () => void;
  loadAccountScreen: () => void;
  loadBrokerAccountScreen: () => void;
  updateBrokerHomeCard: () => void;
  openRateBrokerPage: (phone: string) => void;
  shareRatingLink: (phone: string) => void;

  lastAd: Ad | null;
  setLastAd: React.Dispatch<React.SetStateAction<Ad | null>>;

  adminOpen: boolean;
  setAdminOpen: (v: boolean) => void;
  propModalId: string | null;
  openPropModal: (id: string) => void;
  closePropModal: () => void;
}

const Ctx = createContext<AppCtx | null>(null);
export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp must be used inside AppProvider');
  return c;
}

function readCurrentUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(LS.currentUser);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreenState] = useState<Screen>('home');
  const [user, setUser] = useState<AppUser | null>(readCurrentUser);
  const [brokerProfile, setBrokerProfile] = useState<any>(loadBrokerProfile);
  const [loginOpen, setLoginOpen] = useState(false);
  const [savedPhones, setSavedPhones] = useState<string[]>(getSavedPhones);
  const [toastText, setToastText] = useState('all');
  const [toastShow, setToastShow] = useState(false);
  const [confirmState, setConfirmState] = useState<{ open: boolean; opts: ConfirmOptions }>({ open: false, opts: {} });
  const [favs, setFavs] = useState<string[]>(loadFavs);
  const [db, setDb] = useState<{ pending: Ad[]; approved: Ad[] }>(loadDB);
  /* نفس سلوك الأصل: skeleton وقت أول تحميل للبيانات (مفيش كاش) */
  const [dbLoading, setDbLoading] = useState(true);
  /* نفس showListings في الأصل: فشل تحميل + مفيش أي بيانات محلية → حالة خطأ واضحة */
  const [dbError, setDbError] = useState(false);
  const welcomedRef = useRef(false);
  const [settings, setSettings] = useState<any>(loadSettings);
  const [adminOpen, setAdminOpen] = useState(false);
  const [listingsCat, setListingsCat] = useState('');
  const [listingsSource, setListingsSource] = useState('home');
  const [propModalId, setPropModalId] = useState<string | null>(null);
  const [lastAd, setLastAd] = useState<Ad | null>(null);

  const confirmResolver = useRef<((v: boolean) => void) | null>(null);
  const toastTimer = useRef<any>(null);

  /* ── toast ── */
  const toast = useCallback((msg: string) => {
    setToastText(msg);
    setToastShow(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastShow(false), 3200);
  }, []);

  useEffect(() => { setBridgeToast(toast); }, [toast]);


  /* ── confirm modal ── */
  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      confirmResolver.current = resolve;
      setConfirmState({ open: true, opts });
    });
  }, []);
  const resolveConfirm = useCallback((v: boolean) => {
    setConfirmState((s) => ({ ...s, open: false }));
    const r = confirmResolver.current;
    confirmResolver.current = null;
    if (r) setTimeout(() => r(v), 380); // نفس تأخير انزلاق المودال في الأصلي
  }, []);

  /* ── شاشة النجاح: حذف الإعلان من الشاشة ── */
  useEffect(() => {
    configureSuccess({ toast, confirm, onDeleted: (id: string) => setLastAd((prev) => (prev && prev.id === id ? null : prev)) });
    registerGlobals({ deletePendingFromSuccess: (id: string) => deletePendingFromSuccess(id) });
  }, [toast, confirm]);

  /* ── استعادة الجلسة عند التشغيل ──
     نفس restoreUserSession/restoreUserProfile في الأصل (app.js ~1681 و~1708):
     لما يكون فيه مستخدم محفوظ، الأصل بيرجع يجيب البروفايل من الـ backend، وبعدين
     المفضلة والمشاهدات، وبعدين يعمل refresh للإعلانات. قبل كده النسخة كانت بتعمل ده
     وقت تسجيل الدخول بس، فالجلسة المسترجعة من localStorage كانت بتفضل من غير بروفايل
     (يعني كارت المعلن مش بيظهر والنوع فاضي). */
  useEffect(() => {
    const phone = user && (user as any).phone ? String((user as any).phone) : '';
    if (!phone || (user as any).isAdmin) return;
    /* نفس الأصل (app.js:5449): ترحيب مرة واحدة عند استرجاع جلسة محفوظة */
    if (!welcomedRef.current) { welcomedRef.current = true; toast('🎉 مرحباً بعودتك!'); }
    let cancelled = false;
    (async () => {
      try {
        const row: any = await fetchUserByPhone(phone);
        if (cancelled) return;
        if (row && row.profile_name) {
          const profile = {
            name: row.profile_name,
            phone: row.profile_phone || phone,
            accountType: row.profile_type || '',
            photo: row.profile_photo || '',
            linkedPhone: phone,
            verified: row.verified || false,
          };
          saveBrokerProfileLocal(profile);
          setBrokerProfile(profile);
        } else if (row) {
          const existing = loadBrokerProfile();
          if (existing && existing.linkedPhone === phone) {
            const updated = { ...existing, verified: row.verified || false };
            saveBrokerProfileLocal(updated);
            setBrokerProfile(updated);
          }
        }
      } catch (e) {}
      try {
        const dbFavs = await loadFavsFromDB(phone);
        if (!cancelled && dbFavs) setFavs(dbFavs);
        await loadRecentlyViewedFromDB(phone);
      } catch (e) {}
      try { if (!cancelled) await refreshDB(true); } catch (e) {}
    })();
    return () => { cancelled = true; };
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [user && (user as any).phone]);

  /* ── navigation ── */
  const isAdmin = !!(user && user.isAdmin);
  const isBroker = !!(user && brokerProfile && (brokerProfile.linkedPhone === user.phone || brokerProfile.phone === user.phone));

  const go = useCallback((id: string) => {
    if (id === 'home' && user && user.isAdmin) { setAdminOpen(true); return; }
    const authRequired = ['add', 'myads', 'favs', 'register', 'account'];
    if (authRequired.indexOf(id) !== -1 && !user) {
      setLoginOpen(true);
      setSavedPhones(getSavedPhones());
      return;
    }
    let resolved: Screen = id as Screen;
    if (id === 'account') {
      const bp = loadBrokerProfile();
      if (bp && user && (bp.linkedPhone === user.phone || bp.phone === user.phone)) resolved = 'broker-account';
    }
    setScreenState(resolved);
    /* نفس app.js:1972 — شاشة النجاح مش بتتحفظ ولا بتتدفع في الـhistory،
       فالرجوع بعد الريلود بيرجع للشاشة اللي قبلها مش للنجاح */
    if (resolved !== 'success') {
      if (!applyingHistory.current) pushScreen(resolved);
      try { sessionStorage.setItem('_diyar_last_screen', resolved); } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [user]);

  const showListings = useCallback((cat: string, source?: string) => {
    setListingsCat(cat || '');
    setListingsSource(source || 'home');
    /* نفس app.js:2002-2003 — الريلود بيرجع لنفس قائمة الإعلانات */
    try {
      sessionStorage.setItem('_diyar_listings_cat', cat || '');
      sessionStorage.setItem('_diyar_listings_source', source || 'home');
    } catch (e) {}
    setScreenState('listings');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  /* نفس _updateThemeColorMeta في الأصل: لون شريط الحالة حسب الشاشة (التطبيق غامق دايماً) */
  useEffect(() => {
    const SCREEN_THEME_COLORS: Record<string, string> = {
      home: '#0a1628',      /* هيدر التطبيق كحلي */
      success: '#0a3d62',   /* هيرو صفحة نجاح الإعلان */
    };
    const PAGE_BG = '#f5f2ea';
    const color = SCREEN_THEME_COLORS[screen] || PAGE_BG;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', color);
  }, [screen]);

  /* ── data ── */
  const refreshDB = useCallback(async (force?: boolean) => {
    setDbLoading(true);
    try {
      const next = await loadDBAsync(force);
      setDb({ pending: next.pending || [], approved: next.approved || [] });
      setDbError(false);
    } catch (e) {
      setDbError(true);
    } finally {
      setDbLoading(false);
    }
  }, []);

  /* ── favourites ── */
  const toggleFav = useCallback((id: string) => {
    const cur = loadFavs();
    const idx = cur.indexOf(id);
    let next: string[];
    if (idx === -1) { next = [...cur, id]; toast('❤️ أُضيف للمفضلة'); }
    else { next = cur.filter((x) => x !== id); toast('💔 أُزيل من المفضلة'); }
    saveFavs(next, user?.phone);
    setFavs(next);
  }, [toast, user]);

  const saveBrokerProfile = useCallback((p: any) => {
    saveBrokerProfileLocal(p);
    setBrokerProfile(p);
  }, []);

  /* زر الأدمن العائم: يظهر لما المستخدم يكون أدمن — نفس app.js (1668/3544)، وبيتخفي في adminLogout */
  useEffect(() => {
    if (user && (user as any).isAdmin) adminFab();
  }, [user]);

  /* ── login (منقولة من loginWithPhone في app.js) ── */
  const login = useCallback(async (phoneRaw: string, password: string) => {
    const phone = normPhone(phoneRaw);
    if (!phone) { toast('⚠️ اكتب رقم الموبايل الأول'); return; }
    if (!/^(010|011|012|015)\d{8}$/.test(phone)) {
      toast('⚠️ رقم غير صحيح: لازم يبدأ بـ 010 أو 011 أو 012 أو 015 ويكون 11 رقم (مثال: 01012345678)');
      return;
    }
    if (!password || password.length < 4) { toast('⚠️ أدخل كلمة مرور (4 أحرف على الأقل)'); return; }

    const adminAccount = phone === ADMIN_NUMBER;
    if (adminAccount) {
      const s = loadSettings();
      const storedAdminPass = s.adminPass || '';
      const srvOk = await serverAdminCheck(password);
      let adminOk: boolean;
      if (srvOk === null) {
        if (!storedAdminPass) { toast('⚠️ مفيش باسورد أدمن متسجل — ادخل من لوحة الأدمن وحدده'); return; }
        adminOk = await verifyPassword(password, storedAdminPass);
      } else adminOk = srvOk;
      if (!adminOk) { toast('⚠️ كلمة السر غير صحيحة'); return; }
    }

    // حساب أدمن فرعي؟
    if (!adminAccount) {
      const subList = await loadSubAdminsAsync();
      const sa = subList.find((x: any) => x.phone === phone);
      if (sa) {
        const res = await verifyPasswordDetailed(password, sa.password);
        if (!res.ok) { toast('❌ كلمة المرور غير صحيحة لهذا الرقم'); return; }
        if (res.needsUpgrade) {
          try {
            sa.password = await hashPassword(password);
            saveSubAdmins(subList.map((x: any) => (x.phone === sa.phone ? sa : x)));
          } catch (e) { console.error('sub-admin password upgrade failed:', e); }
        }
        const nextUser: AppUser = { phone, isAdmin: true, isSubAdmin: true, adminPermissions: sa.permissions || [] };
        localStorage.setItem(LS.currentUser, JSON.stringify(nextUser));
    cleanupPreviousAccount(phone);
        setUser(nextUser);
        savePhone(phone); setSavedPhones(getSavedPhones());
        setLoginOpen(false);
        setAdminOpen(true);
        toast('👑 مرحباً ' + phone + ' — دخول كأدمن فرعي');
        return;
      }
    }

    // مستخدم عادي
    let existingUser: any = null;
    if (!adminAccount) { try { existingUser = await fetchUserByPhone(phone); } catch (e) {} }
    if (existingUser && existingUser.blocked && !adminAccount) { toast('🚫 حسابك محظور — تواصل مع الإدارة'); return; }

    if (existingUser && !adminAccount) {
      const pwRes = await verifyPasswordDetailed(password, existingUser.password);
      if (existingUser.password && !pwRes.ok) { toast('❌ كلمة المرور غير صحيحة لهذا الرقم'); return; }
      if (!existingUser.password || (pwRes.ok && pwRes.needsUpgrade)) {
        try {
          existingUser.password = await hashPassword(password);
          upsertUserCache(existingUser);
          saveUserToSB(existingUser);
        } catch (e) { console.error('password upgrade failed:', e); }
      }
    } else if (!existingUser && !adminAccount) {
      const hashedPw = await hashPassword(password);
      const newUser = { phone, password: hashedPw, blocked: false, joinedAt: new Date().toISOString() };
      upsertUserCache(newUser);
      saveUserToSB(newUser);
    }

    savePhone(phone); setSavedPhones(getSavedPhones());
    const nextUser: AppUser = { phone, isAdmin: adminAccount };
    setUser(nextUser);
    localStorage.setItem(LS.currentUser, JSON.stringify(nextUser));
    cleanupPreviousAccount(phone);
    osIdentifyUser(phone, (loadBrokerProfile() || {}).accountType);
    /* نفس الأصل: نسأل عن الإشعارات بشيت مخصص (مش requestPermission على طول) */
    maybeAskPushPermission();

    const oldProfile = loadBrokerProfile();
    if (oldProfile && oldProfile.linkedPhone && oldProfile.linkedPhone !== phone) {
      localStorage.removeItem('fares_broker_profile');
      setBrokerProfile(null);
    }
    setLoginOpen(false);

    if (adminAccount) {
      toast('🎉 مرحباً بك يا أدمن!');
      setTimeout(() => setAdminOpen(true), 600);
    } else {
      toast('🎉 تم الدخول بنجاح');
    }

    // استعادة الملف الشخصي والمفضلة والإعلانات
    try {
      const row: any = await fetchUserByPhone(phone);
      if (row && row.profile_name) {
        const profile = {
          name: row.profile_name, phone: row.profile_phone || phone,
          accountType: row.profile_type || '', photo: row.profile_photo || '',
          linkedPhone: phone, verified: row.verified || false,
        };
        saveBrokerProfileLocal(profile);
        setBrokerProfile(profile);
        toast('👋 مرحباً ' + profile.name + '!');
      }
    } catch (e) {}
    resetFavsCache(); resetRVCache();
    try {
      const dbFavs = await loadFavsFromDB(phone);
      if (dbFavs) setFavs(dbFavs);
      await loadRecentlyViewedFromDB(phone);
    } catch (e) {}
    try { await refreshDB(true); } catch (e) {}
  }, [refreshDB, toast]);

  /* نفس logout في الأصل — من غير تأكيد، بيتنادى بعد ما المستخدم يوافق */
  const doLogout = useCallback(async () => {
    const keep: Record<string, string | null> = {
      'fares_saved_phones': localStorage.getItem('fares_saved_phones'),
      'fares_db_cache': localStorage.getItem('fares_db_cache'),
      'fares_views': localStorage.getItem('fares_views'),
      'fares_settings_cache': localStorage.getItem('fares_settings_cache'),
      'fares_users_cache': localStorage.getItem('fares_users_cache'),
    };
    localStorage.clear();
    Object.entries(keep).forEach(([k, v]) => { if (v) localStorage.setItem(k, v); });
    setUser(null);
    setBrokerProfile(null);
    osLogoutUser();
    resetFavsCache(); resetRVCache();
    setFavs([]);
    setLoginOpen(true);
    toast('👋 تم تسجيل الخروج بأمان');
    go('home');
  }, [go, toast]);

  const logout = useCallback(async () => {
    const ok = await confirm({
      icon: '🚪', title: 'تسجيل الخروج', msg: 'هل تريد الخروج من حسابك الحالي؟',
      okText: 'خروج', cancelText: 'إلغاء', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
    });
    if (!ok) return;
    await doLogout();
  }, [confirm, doLogout]);

  /* نفس logoutBroker في الأصل: نص تأكيد مختلف لحساب المكتب */
  const logoutBroker = useCallback(async () => {
    const ok = await confirm({
      icon: '🚪', title: 'تسجيل الخروج', msg: 'هل تريد الخروج من حساب المكتب؟',
      okText: 'خروج', cancelText: 'إلغاء', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
    });
    if (!ok) return;
    await doLogout();
  }, [confirm, doLogout]);

  const guestBrowse = useCallback(() => {
    setLoginOpen(false);
    document.body.classList.add('guest-mode');
  }, []);

  const openPropModal = useCallback((id: string) => setPropModalId(id), []);
  const closePropModal = useCallback(() => setPropModalId(null), []);

  /* ── الملف الشخصي / التسجيل / الحساب / التقييمات: توصيل الدوال بالـ markup ── */
  useEffect(() => {
    configureProfile({
      user: () => user,
      toast,
      go,
      confirm,
      setBrokerProfile: (p: any) => { saveBrokerProfileLocal(p); setBrokerProfile(p); },
    });
    configureRatings({
      user: () => user,
      toast,
      go,
      openPropModal: (id: string) => setPropModalId(id),
    });
    registerGlobals({
      selectAccountType, handleRegPhoto, saveProfile, bacSelectType, handleBacPhoto,
      bacSaveProfile, bacChangePassword, changeUserPassword, deleteMyAccount, shareMyProfile,
      shareRatingLink: (phone: string) => shareRatingLink(phone),
      openBrokerAds: (phone: string, name: string) => openBrokerAds(phone, name),
      closeBrokerAds, closeBrokerAdsBtn,
      closeRateBrokerModal, closeRateBrokerModalBtn,
      _setRateStars: (n: number) => setRateStars(n),
      _confirmSubmitRating: (phone: string) => confirmSubmitRating(phone),
      openPropModal: (id: string) => setPropModalId(id),
      showVerifyCard, closeVerifyCard, copyVerifyNum, sendVerificationWA, reportProblem,
      updateBrokerHomeCard: () => updateBrokerHomeCard(),
    });
    configureEditAd({ toast, refreshMyAds: () => refreshDB(true) });
    registerGlobals({
      openEditModal: (id: string, source: string) => openEditModal(id, source as any),
      closeEditModal, saveEditAd, requestFeaturedFromMyAds,
      closePayOverlay, copyWalletNum, sendFeaturedFromPopup, sendFeaturedRequest,
    });
    configureAdmin({
      user: () => user,
      setUser: (u) => setUser(u),
      toast,
      confirm,
      refreshDB: () => refreshDB(true),
      onClose: () => setAdminOpen(false),
    });
    registerGlobals({
      openAdmin: () => setAdminOpen(true),
      adminFab: () => adminFab(),
      _saToggleAll: () => saToggleAll(),
      _saTogglePerm: (k: string) => saTogglePerm(k),
      createSubAdmin: () => createSubAdmin(),
      deleteSubAdmin: (p: string) => deleteSubAdmin(p),
      editSubAdminPerms: (i: number) => editSubAdminPerms(i),
      _doRenderSubAdmins: (l: any[]) => doRenderSubAdmins(l),
      closeAdmin: () => setAdminOpen(false),
      adminLogin, switchAdminTab, approveAd, rejectAd, deleteAd: adminDeleteAd,
      toggleFeaturedAd, copyPhone, adminLogout, adminSearchAds, renderAdminPanel,
      _saOpenTab: (k: string) => saOpenTab(k),
      updateNotifDot: () => updateNotifDot(),
      toggleBlockUser, adminGrantFullAdmin, adminTogglePass, adminResetPass,
      adminViewUserAds, adminViewBrokerAds,
      _closeBrokerAdsAdmin: closeBrokerAdsAdmin,
      _closeBrokerAdsAdminBtn: closeBrokerAdsAdminBtn,
      adminBaaDeleteAd, adminDeleteAllBrokerAds, adminBaaEditAd,
    });
    configureAdminUsers({ toast, confirm, refreshDB: () => refreshDB(true) });
    configureAdminSettings({ toast });
    configureAdminSubAdmins({ toast, confirm });
    registerGlobals({
      saveSettings, testDBConnection, setStatsChartMode,
      renderNotifyPanel, sendAdminNotification, setPushSecretPrompt,
    });
    configureAdminNotify({ toast });
    (window as any)._ntState = ntState();
    configureAdminDummy({ toast, confirm });
    registerGlobals({ addDummyProperties, clearDummyProperties });
    /* الأصل فيه openPropModal عامّة (app.js:7302) وبتتنادى من onclick نصي */
    registerGlobals({ openPropModal: (id: string) => openPropModal(id) });
    configureAdminClear({ toast, confirm });
    setUploadToast(toast);
    registerGlobals({ clearAllData: () => clearAllData() });
    registerHandlers({
      'shareRatingLink(currentUser&&currentUser.phone)': () => shareRatingLink((user || {}).phone || ''),
    });
  }, [user, toast, go, confirm]);

  /* ── لينك التقييم ?rate=PHONE ── */
  useEffect(() => {
    checkRateLinkOnLoad();
    const onFocus = () => checkRateLinkOnLoad();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => { window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onFocus); };
  }, []);

  /* ── تسجيل الدوال في الجسر (للـ markup المولّد) ── */
  useEffect(() => {
    registerGlobals({
      go: (id: string) => go(id),
      toast: (m: string) => toast(m),
      openAdmin: () => setAdminOpen(true),
      adminFab: () => adminFab(),
      _guestBrowseStart: () => guestBrowse(),
      loginWithPhone: () => {
        const p = (document.getElementById('otp-phone') as HTMLInputElement)?.value || '';
        const pw = (document.getElementById('otp-password') as HTMLInputElement)?.value || '';
        login(p, pw);
      },
      selectSavedPhone: (phone: string) => {
        const el = document.getElementById('otp-phone') as HTMLInputElement;
        if (el) { el.value = phone; }
        const pw = document.getElementById('otp-password') as HTMLInputElement;
        if (pw) { pw.value = ''; pw.focus(); }
      },
      forgotPasswordWhatsApp: () => {
        const phone = ((document.getElementById('otp-phone') as HTMLInputElement)?.value || '').trim();
        const msg = phone
          ? 'مرحباً، نسيت كلمة المرور الخاصة بحسابي على منصة ديار. رقمي: ' + phone
          : 'مرحباً، نسيت كلمة المرور الخاصة بحسابي على منصة ديار.';
        window.open('https://wa.me/' + ADMIN_PHONE + '?text=' + encodeURIComponent(msg), '_blank');
      },
      showListings: (cat: string, source: string) => showListings(cat, source),
      logoutBroker: () => logoutBroker(),
      showUserMenu: () => logout(),
      closePropModal: () => closePropModal(),
      toggleFav: (id: string) => toggleFav(id),
      _confirmOverlayClick: (e: any) => { if (e?.target === e?.currentTarget) resolveConfirm(false); },
      _confirmResolve: (v: boolean) => resolveConfirm(!!v),
    });
  }, [go, toast, guestBrowse, login, logout, toggleFav, resolveConfirm, closePropModal, showListings]);

  /* ── لوحة الأدمن: الفتح/الإغلاق ── */
  const adminWasOpen = useRef(false);
  useEffect(() => {
    if (adminOpen && !adminWasOpen.current) { adminWasOpen.current = true; openAdminPanel(); }
    else if (!adminOpen && adminWasOpen.current) { adminWasOpen.current = false; closeAdminPanel(); }
  }, [adminOpen]);

  /* ── زر الرجوع: مصدر حقيقة واحد (حالة التطبيق) ── */
  const applyingHistory = useRef(false);
  useEffect(() => {
    installBackHandler();
    registerScreenSetter((name: string) => {
      applyingHistory.current = true;
      setScreenState(name as Screen);
      applyingHistory.current = false;
    });
    registerSnapshot(() => {
      const open: { name: string; close: () => void }[] = [];
      if (propModalId) open.push({ name: 'prop', close: () => setPropModalId(null) });
      if (confirmState.open) open.push({
        name: 'confirm',
        close: () => {
          setConfirmState((st) => ({ ...st, open: false }));
          const r = confirmResolver.current;
          confirmResolver.current = null;
          if (r) setTimeout(() => r(false), 380);
        },
      });
      if (adminOpen) open.push({ name: 'admin', close: () => setAdminOpen(false) });
      return open;
    });
  }, [propModalId, confirmState.open, adminOpen]);

  /* مزامنة عدد entries التاريخ مع الطبقات المفتوحة — المكان الوحيد اللي بيدفع/بيشيل */
  useEffect(() => {
    syncOverlays();
  }, [propModalId, confirmState.open, adminOpen]);

  /* شيت الإشعارات: نفس توقيت الأصل (7 ثواني بعد فتح التطبيق) + أزراره في الجسر */
  useEffect(() => {
    configurePushAsk({ toast: (m: string) => toast(m) });
    registerGlobals({
      pushAskAccept, pushAskLater, maybeAskPushPermission,
      /* نفس أسماء الأصل — كانت دوال عامة في app.js */
      _showPushAskSheet: showPushAskSheet,
      _closePushAskSheet: closePushAskSheet,
      _injectPushAskCss: injectPushAskCss,
      _pushAskCanShow: pushAskCanShow,
      showSmartToast,
    });
    schedulePushAsk();
  }, [toast]);

  /* ── تحميل أولي ── */
  useEffect(() => {
    (async () => {
      try { setSettings(await loadSettingsAsync()); } catch (e) {}
      await refreshDB();
      if (user?.phone) {
        try {
          const dbFavs = await loadFavsFromDB(user.phone);
          if (dbFavs) setFavs(dbFavs);
        } catch (e) {}
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<AppCtx>(() => ({
    screen, go, setScreen: setScreenState,
    user, setUser, isAdmin, isBroker, brokerProfile, saveBrokerProfile,
    loginOpen, setLoginOpen, savedPhones, login, logout, guestBrowse,
    toast, toastText, toastShow,
    confirm, confirmState, resolveConfirm,
    favs, toggleFav,
    db, dbLoading, dbError, refreshDB, settings,
    listingsCat, listingsSource, showListings,
    lastAd, setLastAd,
    loadRegisterForm, loadAccountScreen, loadBrokerAccountScreen, updateBrokerHomeCard, openRateBrokerPage, shareRatingLink,
    adminOpen, setAdminOpen, propModalId, openPropModal, closePropModal,
  }), [lastAd, listingsCat, listingsSource, showListings,screen, go, user, isAdmin, isBroker, brokerProfile, saveBrokerProfile, loginOpen, savedPhones,
    login, logout, guestBrowse, toast, toastText, toastShow, confirm, confirmState, resolveConfirm,
    favs, toggleFav, db, dbLoading, dbError, refreshDB, settings, adminOpen, propModalId, openPropModal, closePropModal]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
