/* أوفرلاي تثبيت PWA — منقول من app.js (installPWAFromOverlay/_showBrokerInstallRequired/
   showInstallSuccessScreen/showIOSInstructions/_pwaShellOpen) بنفس الـ HTML بالحرف. */
let _deferredPrompt: any = null;
let _pwaInstallPending = false;

/* ── التقاط حدث التثبيت ── */
export function initPWAInstallCapture() {
  window.addEventListener('beforeinstallprompt', (e: any) => {
    e.preventDefault();
    _deferredPrompt = e;
    if (_pwaInstallPending) { _pwaInstallPending = false; _doInstall(); }
  });
  window.addEventListener('appinstalled', () => {
    _deferredPrompt = null;
    _pwaInstallPending = false;
    showInstallSuccessScreen();
  });
}

function _doInstall() {
  const btn = document.getElementById('pwa-overlay-btn') as HTMLButtonElement | null;
  const txtEl = document.getElementById('pwa-btn-text');
  if (!_deferredPrompt) return;
  if (btn) btn.disabled = true;
  if (txtEl) txtEl.textContent = 'جاري التثبيت...';
  const p = _deferredPrompt;
  _deferredPrompt = null;
  p.prompt();
  p.userChoice.then((r: any) => {
    if (r.outcome === 'accepted') {
      localStorage.setItem('pwa_prompt_shown', '1');
      showInstallSuccessScreen();
    } else {
      if (btn) btn.disabled = false;
      if (txtEl) txtEl.textContent = 'حمّل التطبيق الآن';
      _deferredPrompt = p;
    }
  }).catch(() => {
    if (btn) btn.disabled = false;
    if (txtEl) txtEl.textContent = 'حمّل التطبيق الآن';
  });
}

function _pwaShellOpen(bodyHtml: string, opts?: { hideClose?: boolean }) {
  opts = opts || {};
  const o = document.getElementById('pwa-overlay');
  if (!o) return;
  o.style.display = 'flex';
  o.style.background = '#05070c';
  const closeBtn = opts.hideClose ? '' :
    '<button onclick="_pwaClose()" style="position:absolute;top:18px;left:18px;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.65);font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2">✕</button>';
  o.innerHTML =
    '<div style="position:relative;min-height:100vh;width:100%;display:flex;flex-direction:column;justify-content:center;padding:28px 22px;box-sizing:border-box;font-family:Cairo,sans-serif;overflow:hidden">' +
      '<div style="position:absolute;top:-120px;right:-80px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(201,168,76,.16),transparent 70%);pointer-events:none"></div>' +
      '<div style="position:absolute;bottom:-140px;left:-100px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(24,90,160,.22),transparent 70%);pointer-events:none"></div>' +
      closeBtn +
      '<div style="position:relative;z-index:1;width:100%;max-width:380px;margin:0 auto">' + bodyHtml + '</div>' +
    '</div>';
}

export function _pwaClose() {
  const o = document.getElementById('pwa-overlay');
  if (o) o.style.display = 'none';
}

function _pwaStepRow(num: string, html: string) {
  return '<div style="display:flex;align-items:flex-start;gap:14px;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
    '<div style="flex-shrink:0;width:30px;height:30px;border-radius:9px;background:rgba(201,168,76,.14);border:1px solid rgba(201,168,76,.3);color:#e8d08a;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center">' + num + '</div>' +
    '<div style="flex:1;font-size:13.5px;line-height:1.7;color:rgba(235,240,248,.92);text-align:right;padding-top:3px">' + html + '</div>' +
  '</div>';
}

export function showIOSInstructions() {
  const steps =
    _pwaStepRow('1', 'اضغط على زر <strong style="color:#e8d08a">المشاركة</strong> 📤 في شريط Safari السفلي') +
    _pwaStepRow('2', 'مرّر لحد ما تلاقي <strong style="color:#e8d08a">إضافة إلى الشاشة الرئيسية</strong>') +
    _pwaStepRow('3', 'اضغط <strong style="color:#e8d08a">إضافة</strong> في الأعلى وخلاص ✅');
  const body =
    '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.4);font-weight:800;margin-bottom:10px">التثبيت على iPhone</div>' +
    '<div style="text-align:center;font-size:23px;font-weight:900;color:#fff;margin-bottom:26px;line-height:1.4">خطوتين وتلاقي التطبيق<br>على شاشتك الرئيسية</div>' +
    '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:6px 18px;margin-bottom:26px">' + steps + '</div>' +
    '<button onclick="_pwaClose()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:16px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14.5px;cursor:pointer">تمام، فهمت</button>';
  _pwaShellOpen(body);
}

export function installPWAFromOverlay() {
  if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
    showInstallSuccessScreen(); return;
  }
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (/safari/i.test(navigator.userAgent) && !/chrome|android|crios/i.test(navigator.userAgent))) {
    showIOSInstructions(); return;
  }
  if (_deferredPrompt) { _doInstall(); return; }
  _pwaInstallPending = true;
  const btn = document.getElementById('pwa-overlay-btn') as HTMLButtonElement | null;
  const txtEl = document.getElementById('pwa-btn-text');
  if (btn) btn.disabled = true;
  if (txtEl) txtEl.textContent = '⏳ جاري التحضير...';
  setTimeout(() => {
    if (!_pwaInstallPending) return;
    _pwaInstallPending = false;
    if (btn) btn.disabled = false;
    if (txtEl) txtEl.textContent = 'حمّل التطبيق الآن';
    const steps =
      _pwaStepRow('1', 'اضغط أيقونة <strong style="color:#e8d08a">⋮ القائمة</strong> أعلى يمين المتصفح') +
      _pwaStepRow('2', 'اختر <strong style="color:#e8d08a">إضافة إلى الشاشة الرئيسية</strong>') +
      _pwaStepRow('3', 'اضغط <strong style="color:#e8d08a">إضافة</strong> وخلاص ✅');
    const body =
      '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.4);font-weight:800;margin-bottom:10px">التثبيت اليدوي</div>' +
      '<div style="text-align:center;font-size:22px;font-weight:900;color:#fff;margin-bottom:26px;line-height:1.4">التثبيت التلقائي مش متاح<br>دلوقتي — جرّب كده بدل</div>' +
      '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:6px 18px;margin-bottom:26px">' + steps + '</div>' +
      '<button onclick="location.reload()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:16px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14.5px;cursor:pointer">🔄 حاول مرة أخرى</button>';
    _pwaShellOpen(body);
  }, 8000);
}

export function _showBrokerInstallRequired() {
  const featureRows =
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<span style="font-size:19px">🔔</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">إشعارات فورية بأي استفسار على إعلاناتك</span>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<span style="font-size:19px">⚡</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">فتح أسرع بدون شريط متصفح</span>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0">' +
      '<span style="font-size:19px">📋</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">متابعة إعلاناتك من مكان واحد</span>' +
    '</div>';
  const body =
    '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.4);font-weight:800;margin-bottom:10px">خطوة أخيرة</div>' +
    '<div style="text-align:center;font-size:24px;font-weight:900;color:#fff;margin-bottom:10px;line-height:1.4">ثبّت التطبيق عشان<br>تكمّل حساب السمسار</div>' +
    '<div style="text-align:center;font-size:13px;color:rgba(255,255,255,.55);line-height:1.7;margin-bottom:24px">التثبيت بياخد ثواني ومجاني تمامًا</div>' +
    '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:4px 18px;margin-bottom:24px">' + featureRows + '</div>' +
    '<button id="pwa-overlay-btn" onclick="installPWAFromOverlay()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:17px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:15px;cursor:pointer;margin-bottom:12px">' +
      '<span id="pwa-btn-text">ثبّت التطبيق الآن</span></button>' +
    '<div id="pwa-device-hint" style="text-align:center;font-size:12px;color:rgba(255,255,255,.4);margin-bottom:6px"></div>' +
    '<button onclick="_pwaClose()" style="width:100%;background:transparent;color:rgba(255,255,255,.5);border:none;padding:10px;font-family:Cairo,sans-serif;font-size:13px;cursor:pointer">رجوع</button>';
  _pwaShellOpen(body, { hideClose: true });
  const hint = document.getElementById('pwa-device-hint');
  if (hint) {
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) hint.textContent = '🍎 iPhone — افتح في Safari للتثبيت';
    else if (/android/i.test(navigator.userAgent)) hint.textContent = '🤖 Android — مدعوم على Chrome وSamsung Browser';
    else hint.textContent = '💻 متاح على جميع الأجهزة';
  }
}

export function showInstallSuccessScreen() {
  const rows =
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<span style="font-size:19px">📱</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">افتح التطبيق من الشاشة الرئيسية</span>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0">' +
      '<span style="font-size:19px">🚀</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">هيشتغل أسرع حتى بدون إنترنت</span>' +
    '</div>';
  const body =
    '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(201,168,76,.7);font-weight:800;margin-bottom:10px">تم بنجاح</div>' +
    '<div style="text-align:center;font-size:26px;font-weight:900;color:#fff;margin-bottom:26px;line-height:1.4">التطبيق اتثبّت<br>على جهازك</div>' +
    '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:4px 18px;margin-bottom:26px">' + rows + '</div>' +
    '<button onclick="_pwaClose()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:16px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14.5px;cursor:pointer">تمام</button>';
  _pwaShellOpen(body, { hideClose: true });
}

export function showLoginAfterPWA() { showInstallSuccessScreen(); }
