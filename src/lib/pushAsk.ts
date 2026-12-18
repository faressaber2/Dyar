/* شيت طلب إذن الإشعارات — منقول من _pushAskCanShow/_injectPushAskCss/_showPushAskSheet/
   _closePushAskSheet/pushAskAccept/pushAskLater/maybeAskPushPermission في app.js.
   نفس النصوص ونفس الأنماط ونفس منطق "مش دلوقتي" (3 أيام، وبعد 3 مرات بلاش). */

const PUSH_ASK_TS_LS = 'diar_push_ask_ts';      /* آخر مرة قال "مش دلوقتي" */
const PUSH_ASK_N_LS = 'diar_push_ask_n';        /* كام مرة قال "مش دلوقتي" */
const PUSH_ASK_SNOOZE_MS = 3 * 24 * 3600 * 1000; /* نسأله تاني بعد 3 أيام */
const PUSH_ASK_MAX_LATER = 3;                    /* وبعد 3 مرات "مش دلوقتي" مش هنزعجه تاني */

let toastFn: (m: string) => void = () => {};
export function configurePushAsk(deps: { toast: (m: string) => void }) { toastFn = deps.toast; }

export function pushAskCanShow(): boolean {
  try {
    const n = +(localStorage.getItem(PUSH_ASK_N_LS) || 0);
    if (n >= PUSH_ASK_MAX_LATER) return false;
    const t = +(localStorage.getItem(PUSH_ASK_TS_LS) || 0);
    return !t || (Date.now() - t) > PUSH_ASK_SNOOZE_MS;
  } catch (e) { return true; }
}

export function injectPushAskCss() {
  if (document.getElementById('push-ask-css')) return;
  const st = document.createElement('style');
  st.id = 'push-ask-css';
  st.textContent =
    '#push-ask-overlay{position:fixed;inset:0;z-index:100000;display:flex;align-items:flex-end;justify-content:center;' +
      'background:rgba(2,15,35,0);backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0);transition:background .35s,backdrop-filter .35s;direction:rtl}' +
    '#push-ask-overlay.show{background:rgba(2,15,35,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}' +
    '#push-ask-box{width:100%;max-width:480px;box-sizing:border-box;text-align:center;font-family:Cairo,sans-serif;color:#fff;' +
      'background:linear-gradient(175deg,#0f1e3d 0%,#0a1628 100%);border-radius:28px 28px 0 0;border-top:1.5px solid rgba(41,171,226,.22);' +
      'padding:10px 24px calc(26px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 50px rgba(2,62,138,.5);' +
      'transform:translateY(100%);transition:transform .45s cubic-bezier(.28,1.2,.5,1);position:relative;overflow:hidden}' +
    '#push-ask-overlay.show #push-ask-box{transform:translateY(0)}' +
    '#push-ask-box::before{content:"";position:absolute;top:0;left:50%;transform:translateX(-50%);width:200px;height:1px;' +
      'background:linear-gradient(90deg,transparent,rgba(86,200,245,.7),transparent)}' +
    '.pa-handle{width:38px;height:4px;border-radius:99px;background:rgba(86,200,245,.3);margin:0 auto 18px}' +
    '.pa-bell{width:78px;height:78px;margin:0 auto 14px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
      'background:linear-gradient(135deg,#0077b6,#29abe2);box-shadow:0 0 0 8px rgba(41,171,226,.12),0 10px 30px rgba(41,171,226,.35)}' +
    '.pa-bell svg{width:38px;height:38px;transform-origin:50% 12%;animation:paRing 2.4s ease-in-out .5s infinite}' +
    '@keyframes paRing{0%,55%,100%{transform:rotate(0)}8%{transform:rotate(16deg)}16%{transform:rotate(-14deg)}24%{transform:rotate(10deg)}32%{transform:rotate(-8deg)}40%{transform:rotate(4deg)}}' +
    '.pa-title{font-size:21px;font-weight:900;margin-bottom:4px}' +
    '.pa-sub{font-size:13.5px;color:rgba(255,255,255,.66);margin-bottom:16px}' +
    '.pa-list{list-style:none;margin:0 0 20px;padding:0;text-align:right}' +
    '.pa-list li{display:flex;align-items:center;gap:11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07);' +
      'border-radius:14px;padding:10px 13px;margin-bottom:8px;font-size:13.5px;font-weight:600;color:rgba(255,255,255,.88)}' +
    '.pa-list li span{font-size:19px;flex-shrink:0}' +
    '.pa-yes{width:100%;border:none;cursor:pointer;font-family:Cairo,sans-serif;font-size:16px;font-weight:800;color:#fff;padding:14px;' +
      'border-radius:16px;background:linear-gradient(135deg,#0077b6,#29abe2);box-shadow:0 8px 24px rgba(41,171,226,.4)}' +
    '.pa-yes:active{transform:scale(.98)}' +
    '.pa-no{width:100%;margin-top:6px;border:none;background:none;cursor:pointer;font-family:Cairo,sans-serif;font-size:13.5px;' +
      'font-weight:600;color:rgba(255,255,255,.55);padding:11px}';
  document.head.appendChild(st);
}

export function showPushAskSheet() {
  if (document.getElementById('push-ask-overlay')) return;
  injectPushAskCss();
  const ov = document.createElement('div');
  ov.id = 'push-ask-overlay';
  ov.onclick = (e: any) => { if (e.target === ov) pushAskLater(); };
  ov.innerHTML =
    '<div id="push-ask-box" role="dialog" aria-modal="true" aria-labelledby="push-ask-title">' +
      '<div class="pa-handle"></div>' +
      '<div class="pa-bell"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></div>' +
      '<div class="pa-title" id="push-ask-title">فعّل الإشعارات</div>' +
      '<div class="pa-sub">خليك أول من يعرف بكل جديد في ديار</div>' +
      '<ul class="pa-list">' +
        '<li><span>🏠</span>عقارات وعروض جديدة أول بأول</li>' +
        '<li><span>✅</span>تنبيهات بحالة إعلاناتك</li>' +
        '<li><span>🔕</span>من غير إزعاج، وتقدر تقفلها في أي وقت</li>' +
      '</ul>' +
      '<button class="pa-yes" onclick="pushAskAccept()">تفعيل الإشعارات</button>' +
      '<button class="pa-no" onclick="pushAskLater()">مش دلوقتي</button>' +
    '</div>';
  document.body.appendChild(ov);
  requestAnimationFrame(() => { requestAnimationFrame(() => { ov.classList.add('show'); }); });
}

export function closePushAskSheet() {
  const ov = document.getElementById('push-ask-overlay');
  if (!ov) return;
  ov.classList.remove('show');
  setTimeout(() => { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 450);
}

export function pushAskLater() {
  try {
    localStorage.setItem(PUSH_ASK_TS_LS, String(Date.now()));
    localStorage.setItem(PUSH_ASK_N_LS, String((+(localStorage.getItem(PUSH_ASK_N_LS) || 0)) + 1));
  } catch (e) {}
  closePushAskSheet();
}

export function pushAskAccept() {
  closePushAskSheet();
  const w = window as any;
  w.OneSignalDeferred = w.OneSignalDeferred || [];
  w.OneSignalDeferred.push(async (OneSignal: any) => {
    try {
      await OneSignal.Notifications.requestPermission(); /* بيظهر مربع إذن المتصفح الحقيقي */
      if (OneSignal.Notifications.permission) {
        toastFn('🔔 تم تفعيل الإشعارات');
      } else {
        try { localStorage.setItem(PUSH_ASK_TS_LS, String(Date.now())); } catch (e) {}
      }
    } catch (e) { console.warn('[Push] permission error:', e); }
  });
}

export function maybeAskPushPermission() {
  if (document.getElementById('push-ask-overlay')) return;
  if (!pushAskCanShow()) return;
  const w = window as any;
  w.OneSignalDeferred = w.OneSignalDeferred || [];
  w.OneSignalDeferred.push(async (OneSignal: any) => {
    try {
      if (!OneSignal.Notifications.isPushSupported()) return;      /* المتصفح/الجهاز مش بيدعم */
      if (OneSignal.Notifications.permission) {                    /* الإذن موجود بالفعل */
        if (!OneSignal.User.PushSubscription.optedIn) { await OneSignal.User.PushSubscription.optIn(); }
        return;
      }
      if (w.Notification && Notification.permission === 'denied') return; /* رافضها من إعدادات المتصفح */
      showPushAskSheet();
    } catch (e) { console.warn('[Push] ask error:', e); }
  });
}

/* اعرض الدعوة بعد ما التطبيق يفتح بكام ثانية (مش فورًا عشان ما تضايقش المستخدم) */
export function schedulePushAsk() {
  setTimeout(maybeAskPushPermission, 7000);
}
