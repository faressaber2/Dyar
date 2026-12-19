/* تسجيل Service Worker + OneSignal + اكتشاف انقطاع النت — منقول من legacy/index.html (نفس السلوك) */
import { ONESIGNAL_APP_ID } from '../constants';

/* ── شاشة البداية في وضع التطبيق المثبّت — نفس app.js سطر 5-25:
      القرار بالإظهار/الإخفاء بيتاخد في <head> قبل الرسم، وهنا بس توقيت الإخفاء (2000ms + fade 650ms). ── */
function bootSplash() {
  const run = () => {
    const splash2 = document.getElementById('native-splash-2');
    if (!splash2) return;
    if (window.getComputedStyle(splash2).display === 'none') return;
    setTimeout(() => {
      splash2.classList.add('hide');
      setTimeout(() => { splash2.style.display = 'none'; }, 650);
    }, 2000);
  };
  /* الأصل بيبدأ العدّاد بعد ما الصفحة تخلص تحميل الـ DOM (app.js في آخر الـ body) */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
}

export function bootPWA() {
  bootSplash();
  /* ── 1. تسجيل Service Worker ──
     OneSignal بيسجّل sw.js بنفسه برابط فيه ?appId=… — لو سجّلناه إحنا كمان بالرابط العادي
     الاتنين بيبدّلوا بعض ورا ورا (skipWaiting) فالتطبيق يفضل يعمل ريفريش. فبنسيبه يسجّله،
     وبنسجّله إحنا كخطة بديلة لو OneSignal ما سجّلش خلال 8 ثواني. */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        navigator.serviceWorker.getRegistration('/').then((reg) => {
          if (reg) { console.log('[ديار] Service Worker جاهز:', reg.scope); return; }
          return navigator.serviceWorker.register('/sw.js').then((r) => {
            console.log('[ديار] Service Worker مُسجَّل:', r.scope);
          });
        }).catch((err) => {
          console.warn('[ديار] Service Worker فشل التسجيل:', err);
        });
      }, 8000);
    });
  }

  /* ── 2. تهيئة OneSignal (إشعارات الويب/TWA) ── */
  const w = window as any;
  w.OneSignalDeferred = w.OneSignalDeferred || [];
  w.OneSignalDeferred.push(async (OneSignal: any) => {
    await OneSignal.init({
      appId: ONESIGNAL_APP_ID,
      serviceWorkerParam: { scope: '/' },
      serviceWorkerPath: 'sw.js',
      promptOptions: { slidedown: { prompts: [{ type: 'push', autoPrompt: false }] } },
      notifyButton: { enable: false },
    });
  });

  /* ── 3. اكتشاف انقطاع الإنترنت وعرض صفحة offline ── */
  let offlineTimer: any = null;

  const canRedirect = () => {
    try {
      const last = +(sessionStorage.getItem('diyar_offline_ts') || 0);
      if (Date.now() - last < 60000) return false;
      sessionStorage.setItem('diyar_offline_ts', String(Date.now()));
    } catch (e) {}
    return true;
  };

  const goOffline = () => {
    if (window.location.pathname === '/offline.html') return;
    if (!canRedirect()) return;
    window.location.replace('/offline.html');
  };

  const goOnline = () => {
    clearTimeout(offlineTimer);
    if (window.location.pathname === '/offline.html') window.location.replace('/');
  };

  /* فحص فعلي بطلب شبكة خفيف — HEAD مش بيعدّي على الـ Service Worker فبيفشل فشل حقيقي لو مفيش نت */
  const verifyOffline = () => {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => { ctrl.abort(); }, 8000) : null;
    fetch('/manifest.json', { method: 'HEAD', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(() => { if (t) clearTimeout(t); })
      .catch((err: any) => {
        if (t) clearTimeout(t);
        if (err && err.name === 'AbortError') return;
        goOffline();
      });
  };

  const scheduleVerify = () => {
    clearTimeout(offlineTimer);
    offlineTimer = setTimeout(verifyOffline, 3000);
  };

  window.addEventListener('offline', scheduleVerify);
  window.addEventListener('online', goOnline);
  if (!navigator.onLine) scheduleVerify();
}
