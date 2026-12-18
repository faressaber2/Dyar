/* ══ SPLASH: في PWA — شاشة "ديار مرحبتين في دارك" بس تظهر عند كل فتح للتطبيق (standalone) لمدة ثانيتين ══
   ملحوظة: قرار الإظهار (flex) أو الإخفاء (none) بيتحدد فورًا في <head>
   (قبل ما الصفحة ترسم) عشان منع أي "فلاش" للصفحة الحقيقية قبل الـ splash.
   هنا شغلنا بس إدارة توقيت الإخفاء بعد المدة المحددة. */
(function(){
  var splash  = document.getElementById('native-splash');
  var splash2 = document.getElementById('native-splash-2');
  if(splash) splash.style.display = 'none'; // شاشة الشعار ملغية
  if(!splash2) return;
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || window.navigator.standalone === true;

  // ملحوظة: الـ fullscreen بقى بيتحدد من manifest.json فقط ("display": "fullscreen")
  // وشلنا استدعاء Fullscreen API (requestFullscreen) من هنا لأنه كان بيتعارك مع
  // فُل-سكرين الـ PWA نفسها ويسبب تعليق التطبيق وتقلّبه بين fullscreen و standalone.

  if(isStandalone){
    splash2.style.display = 'flex';

    // ديار مرحبتين في دارك — تظهر لمدة ثانيتين (2000ms) بالظبط ثم تختفي
    setTimeout(function(){
      splash2.classList.add('hide');
      setTimeout(function(){ splash2.style.display = 'none'; }, 650);
    }, 2000);
  } else {
    splash2.style.display = 'none';
  }
})();

/* ════════ CONFIG ════════ */
var ADMIN_PHONE = '201040986955';
// 🔒 باسورد الأدمن مش في الكود ولا في الريبو. التحقق بقى على السيرفر:
// POST /api/admin-pass {password} → {ok:true/false}، والباسورد نفسه محفوظ في متغير بيئة على فيرسيل.
// لو الأندبوينت مش متاح (شبكة/نشر)، بنرجع للتحقق المحلي من settings.adminPass.
var ADMIN_PASS  = '';

/* ════════ صلاحية الأدمن — توكن موقّع من السيرفر (مش flag في المتصفح) ════════
   /api/admin-pass بيرجّع توكن موقّع عند نجاح الباسورد، و/ api/admin-verify بيتحقق منه.
   التوكن بيتخزن مع وقت انتهائه، وبيتعاد التحقق منه قبل أي عملية إدارية حساسة. */
var _ADMIN_TOKEN_KEY = 'diyar_admin_token';
var _adminAuthMode = 'unknown'; // 'server' | 'local' (لو السيرفر مش متظبط)
function _setAdminToken(token, exp){
  try{
    if(token) localStorage.setItem(_ADMIN_TOKEN_KEY, JSON.stringify({token: token, exp: exp || 0}));
    else localStorage.removeItem(_ADMIN_TOKEN_KEY);
  }catch(e){}
}
function _getAdminToken(){
  try{
    var raw = localStorage.getItem(_ADMIN_TOKEN_KEY);
    if(!raw) return '';
    var o = JSON.parse(raw);
    if(!o || !o.token) return '';
    if(o.exp && o.exp * 1000 < Date.now()) return '';
    return o.token;
  }catch(e){ return ''; }
}
async function _adminTokenVerify(){
  var tok = _getAdminToken();
  if(!tok) return false;
  try{
    var r = await fetch('/api/admin-verify', {method:'POST', cache:'no-store',
      headers:{'Content-Type':'application/json'}, body: JSON.stringify({token: tok})});
    if(!r || !r.ok) return false;
    var j = await r.json();
    if(j && j.enabled === false){ _adminAuthMode = 'local'; return false; }
    return !!(j && j.ok);
  }catch(e){ return false; }
}
/* بوابة العمليات الإدارية الحساسة — بترجع false لو الصلاحية مش متحققة من السيرفر */
async function requireAdminAuth(){
  if(!currentUser || !currentUser.isAdmin) return false;
  if(currentUser.isSubAdmin) return true;          // الأدمن الفرعي اتحقق من باسورده وقت الدخول
  if(_adminAuthMode === 'local') return true;      // مفيش سيرفر متظبط — مفيش توكن أصلاً
  var ok = await _adminTokenVerify();
  if(!ok){
    _setAdminToken('', 0);
    toast('⚠️ صلاحية الأدمن انتهت — ادخل باسورد الأدمن تاني');
    hide('admin-content'); show('admin-login-sec');
  }
  return ok;
}
async function _verifySavedAdminSession(savedUser){
  if(!savedUser || !savedUser.isAdmin) return;
  if(savedUser.isSubAdmin){
    var _f0 = document.getElementById('admin-fab'); if(_f0) _f0.style.display='flex';
    return;
  }
  var ok = await _adminTokenVerify();
  if(ok){
    var _f1 = document.getElementById('admin-fab'); if(_f1) _f1.style.display='flex';
    return;
  }
  // توكن مش ساري (أو مفيش) → نشيل صلاحية الأدمن من الجلسة المحفوظة
  try{
    var _u = Object.assign({}, savedUser);
    delete _u.isAdmin; delete _u.adminPermissions;
    localStorage.setItem('fares_current_user', JSON.stringify(_u));
    currentUser = _u;
  }catch(e){}
  _setAdminToken('', 0);
}

async function _serverAdminCheck(pw){
  try{
    var _r = await fetch('/api/admin-pass', {method:'POST', cache:'no-store',
      headers:{'Content-Type':'application/json'}, body: JSON.stringify({password: String(pw||'')})});
    if(_r && _r.ok){
      var _j = await _r.json();
      if(_j && typeof _j.ok === 'boolean'){
        if(_j.ok){
          _setAdminToken(_j.token, _j.exp);
          _adminAuthMode = _j.token ? 'server' : 'local';
        } else if(_j.configured === false){
          _adminAuthMode = 'local';
        }
        return _j.ok;
      }
    }
  }catch(e){ /* الأندبوينت مش متاح */ }
  return null;
}
var ADMIN_NUMBER = '01040986955'; // local format

/* ════════ UPLOAD CONFIG — Cloudinary (unsigned upload) ═══════════════════
   ✅ الرفع بيتم مباشرة من المتصفح لـ Cloudinary عن طريق "unsigned upload
   preset" — مفيش حاجة سرية هنا (الـ cloud name والـ preset name مش سريين
   أصلاً، وده الوضع الطبيعي والموصى بيه من Cloudinary نفسها للرفع من
   الفرونت-إند مباشرة بدون أي سيرفر وسيط).
   ⚠️ الحذف من Cloudinary بيحتاج API Secret (سري) ومينفعش يتم من المتصفح
   مباشرة بدون سيرفر خلفي — لذلك دالة deleteAllStorageAssets تحت بقت لا
   تفعل شيء فعليًا (best-effort فقط)، والصور القديمة المحذوفة من التطبيق
   هتفضل موجودة فعليًا على Cloudinary لحد ما تتحذف يدويًا أو عن طريق سيرفر
   خلفي بيستخدم الـ API Secret.
   ══════════════════════════════════════════════════════════════════════ */
var CLOUDINARY_CLOUD_NAME   = 'dkq9kctcv';
var CLOUDINARY_UPLOAD_PRESET = 'fares7877';
var CLOUDINARY_UPLOAD_URL = 'https://api.cloudinary.com/v1_1/' + CLOUDINARY_CLOUD_NAME + '/auto/upload';

/* ════════ FIREBASE CONFIG ════════ */
var _firebaseConfig = {
  apiKey: "AIzaSyD2B-k-S5D0Xn8VcLV8kaxeBrHSE7RdCUU",
  authDomain: "dyar-666ef.firebaseapp.com",
  projectId: "dyar-666ef",
  storageBucket: "dyar-666ef.firebasestorage.app",
  messagingSenderId: "630219724285",
  appId: "1:630219724285:web:9d45748ba1319a61c4f594",
  measurementId: "G-WBVL2Z8SR5"
};

/* ── Initialize Firebase (compat SDK loaded via CDN in index.html) ── */
var _fbApp, _db;
(function initFirebase(){
  if(typeof firebase === 'undefined'){ console.error('[ديار] Firebase SDK غير محمّل'); return; }
  if(!firebase.apps.length){ _fbApp = firebase.initializeApp(_firebaseConfig); }
  else { _fbApp = firebase.apps[0]; }
  _db = firebase.firestore();
  // Enable offline persistence for PWA
  _db.enablePersistence({synchronizeTabs:true}).catch(function(err){
    if(err.code === 'failed-precondition'){
      console.warn('[Firebase] persistence: multiple tabs open');
    } else if(err.code === 'unimplemented'){
      console.warn('[Firebase] persistence: not supported');
    }
  });
})();

/* ════════ FIREBASE HELPER FUNCTIONS ════════ */

/* fbCollection(name) → Firestore collection reference */
function fbCol(name){ return _db.collection(name); }

/* جيب وثيقة واحدة بـ id */
async function fbGetDoc(col, id){
  var snap = await _db.collection(col).doc(id).get();
  if(!snap.exists) return null;
  return Object.assign({id: snap.id}, snap.data());
}

/* جيب كل وثائق collection مع optional query */
async function fbGetAll(col, queryFn){
  var ref = _db.collection(col);
  if(queryFn) ref = queryFn(ref);
  var snap = await ref.get();
  return snap.docs.map(function(d){ return Object.assign({id: d.id}, d.data()); });
}

/* upsert وثيقة (merge) */
async function fbSet(col, id, data){
  await _db.collection(col).doc(id).set(data, {merge: true});
}

/* حذف وثيقة */
async function fbDelete(col, id){
  await _db.collection(col).doc(id).delete();
}

/* ════════ Legacy compatibility stubs (kept for minimal code change) ════════ */
var SUPABASE_URL = ''; // unused — kept to avoid ReferenceErrors in dead code
var SUPABASE_KEY = ''; // unused

/* ════════ CONFIRM MODAL — يجب أن يكون قبل أي استخدام ════════ */
var _confirmCb = null;

function showConfirmModal(opts){
  return new Promise(function(resolve){
    /* إذا لم يُحمَّل الـ DOM بعد — fallback مؤقت فقط */
    var overlay = document.getElementById('confirm-modal-overlay');
    if(!overlay){
      resolve(window.__nativeConfirm
        ? window.__nativeConfirm(opts.msg || opts.title || 'تأكيد؟')
        : true);
      return;
    }
    _confirmCb = resolve;
    document.getElementById('confirm-modal-icon').textContent   = opts.icon       || '⚠️';
    document.getElementById('confirm-modal-title').textContent  = opts.title      || 'تأكيد';
    document.getElementById('confirm-modal-msg').textContent    = opts.msg        || '';
    document.getElementById('confirm-modal-cancel').textContent = opts.cancelText || 'إلغاء';

    var ok = document.getElementById('confirm-modal-ok');
    ok.textContent      = opts.okText || 'تأكيد';
    ok.style.background = opts.okColor || 'linear-gradient(135deg,#dc2626,#b91c1c)';

    var isDanger = !opts.okColor
      || opts.okColor.indexOf('dc2626') !== -1
      || opts.okColor.indexOf('b91c1c') !== -1
      || opts.okColor.indexOf('7f1d1d') !== -1
      || opts.okColor.indexOf('991b1b') !== -1;

    ok.style.boxShadow = isDanger
      ? '0 4px 18px rgba(220,38,38,.35)'
      : '0 4px 18px rgba(26,47,94,.35)';

    var iconWrap = document.querySelector('.cm-icon-wrap');
    if(iconWrap) iconWrap.classList.toggle('danger', isDanger);

    overlay.style.display = 'flex';
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        var box = document.getElementById('confirm-modal-box');
        if(box) box.style.transform = 'translateY(0)';
      });
    });
  });
}

function _confirmResolve(val){
  var box = document.getElementById('confirm-modal-box');
  if(box) box.style.transform = 'translateY(100%)';
  setTimeout(function(){
    var overlay = document.getElementById('confirm-modal-overlay');
    if(overlay) overlay.style.display = 'none';
    if(_confirmCb){ _confirmCb(val); _confirmCb = null; }
  }, 380);
}

function _confirmOverlayClick(e){
  if(e.target === document.getElementById('confirm-modal-overlay')) _confirmResolve(false);
}

/* حفظ confirm الأصلية قبل أي شيء آخر — لا نحذفها */
window.__nativeConfirm = window.confirm.bind(window);

/* ════════ SECURITY: HTML ESCAPE (XSS Prevention) ════════ */
/* ✅ تنظيف نص الرسائل الخارجة (واتساب/مشاركة): يشيل أي رمز بديل تالف U+FFFD
   ويوحّد المسافات — عشان الرسالة توصل نضيفة من غير رموز غريبة مكان الإيموجي. */
function _waClean(text){
  return String(text == null ? '' : text)
    .replace(/\uFFFD/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
function escapeHTML(str){
  if(str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

/* ── تنسيق تاريخ الانضمام للعرض: يقبل ISO أو نص عربي قديم ── */
function _fmtJoinDate(raw){
  if(!raw) return '—';
  var d = new Date(raw);
  if(!isNaN(d.getTime()) && /^\d{4}-\d{2}-\d{2}T/.test(String(raw))){
    return d.toLocaleDateString('ar-EG', {year:'numeric', month:'short', day:'numeric'});
  }
  // نص عربي قديم مش ISO — اعرضه زي ما هو
  return raw;
}

/* ════════ PASSWORD SECURITY — PBKDF2-SHA256 + ملح عشوائي لكل مستخدم ════════
   شكل الهاش المحفوظ:  pbkdf2$<iterations>$<salt base64>$<hash hex>
   - ملح عشوائي 16 بايت لكل حساب (مش ثابت).
   - 150,000 لفة PBKDF2-SHA256، مفتاح 32 بايت.
   - المقارنة بوقت ثابت (timing-safe).
   - الهاشات القديمة (sha256 بملح ثابت أو نص صريح) بتتحقق وتترقّى تلقائياً
     لأول تسجيل دخول ناجح. */
var _PW_ITER = 150000;
var _PW_SALT_BYTES = 16;
var _PW_KEY_BYTES = 32;
var _PW_PREFIX = 'pbkdf2$';
var _PW_LEGACY_SALT = 'diyar_salt_2025'; // للمقارنة بالهاشات القديمة فقط

function _pwHex(buf){
  var bytes = new Uint8Array(buf), out = '';
  for(var i=0;i<bytes.length;i++) out += ('0' + bytes[i].toString(16)).slice(-2);
  return out;
}
function _pwB64(buf){
  var bytes = new Uint8Array(buf), bin = '';
  for(var i=0;i<bytes.length;i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function _pwFromB64(str){
  var bin = atob(String(str||'')), out = new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function _pbkdf2Hex(password, saltBytes, iterations){
  if(!window.crypto || !crypto.subtle) throw new Error('crypto_unavailable');
  var enc = new TextEncoder();
  var key = await crypto.subtle.importKey('raw', enc.encode(String(password)), {name:'PBKDF2'}, false, ['deriveBits']);
  var bits = await crypto.subtle.deriveBits(
    {name:'PBKDF2', salt: saltBytes, iterations: iterations, hash:'SHA-256'},
    key, _PW_KEY_BYTES * 8
  );
  return _pwHex(bits);
}
async function _legacySha256Hex(password){
  var enc = new TextEncoder();
  var buf = await crypto.subtle.digest('SHA-256', enc.encode(String(password) + _PW_LEGACY_SALT));
  return _pwHex(buf);
}
function _pwSafeEqual(a, b){
  a = String(a||''); b = String(b||'');
  if(a.length !== b.length) return false;
  var diff = 0;
  for(var i=0;i<a.length;i++) diff |= (a.charCodeAt(i) ^ b.charCodeAt(i));
  return diff === 0;
}
function isPbkdf2Hash(stored){
  return typeof stored === 'string' && stored.indexOf(_PW_PREFIX) === 0;
}
async function hashPassword(password){
  var salt = crypto.getRandomValues(new Uint8Array(_PW_SALT_BYTES));
  var hex = await _pbkdf2Hex(password, salt, _PW_ITER);
  return _PW_PREFIX + _PW_ITER + '$' + _pwB64(salt) + '$' + hex;
}
/* يرجّع {ok, needsUpgrade} — needsUpgrade=true لو الهاش قديم ولازم يتحول لـ PBKDF2 */
async function verifyPasswordDetailed(input, stored){
  if(!stored) return {ok:false, needsUpgrade:false};
  var s = String(stored);
  if(isPbkdf2Hash(s)){
    var parts = s.split('$');
    var iter = parseInt(parts[1], 10) || _PW_ITER;
    try{
      var hex = await _pbkdf2Hex(input, _pwFromB64(parts[2]), iter);
      return {ok:_pwSafeEqual(hex, parts[3]), needsUpgrade: iter < _PW_ITER};
    }catch(e){ console.error('verifyPasswordDetailed error:', e); return {ok:false, needsUpgrade:false}; }
  }
  if(/^[a-f0-9]{64}$/i.test(s)){
    try{
      var old = await _legacySha256Hex(input);
      return {ok:_pwSafeEqual(old, s.toLowerCase()), needsUpgrade:true};
    }catch(e){ console.error('verifyPasswordDetailed legacy error:', e); return {ok:false, needsUpgrade:false}; }
  }
  // نص صريح قديم (حسابات قديمة جداً)
  return {ok: String(input) === s, needsUpgrade:true};
}
async function verifyPassword(input, stored){
  var r = await verifyPasswordDetailed(input, stored);
  return !!r.ok;
}

/* ════════ STATE ════════ */
var propType='', dealType='', nearSea='', finishVal='', aptFurnish='', aptPayment='', shopPayment='', chaletPool='';
var _vsAllAds=[], _vsPage=0, _vsPageSize=25, _vsLoading=false;
var selectedChips={}, uploadedPhotos=[];
var _uploadedPhotoFiles = [];
var MAX_IMAGES = 5;
var _regPhotoData = '';
var _userSyncInterval = null;
var currentFilter='الكل';
var currentSubregionFilter='الكل';
var currentPropTypeFilter='الكل'; // فلتر شقة/بيت داخل صفحة الإعلانات
var currentSort='default';
var headerTaps=0, headerTimer;
var currentUser = null; // {phone, isAdmin}

/* ════════ OneSignal — إشعارات ════════ */
var ONESIGNAL_APP_ID = '222b457d-01f7-4eb0-b051-1bc36ae92bab'; // App ID مش سري
/* ⚠️ مفتاح REST API اتشال من الكود ده نهائيًا — بقى على السيرفر (Vercel) في ONESIGNAL_REST_API_KEY.
   الإرسال بيعدّي على /api/push، وبيحتاج كلمة سر (PUSH_SECRET) بيكتبها الأدمن مرة واحدة من تبويب "إشعارات". */
var PUSH_ENDPOINT = '/api/push';
var PUSH_SECRET_LS = 'diar_push_secret';

/* اربط الجهاز الحالي برقم هاتف المستخدم (External ID) عشان نقدر نبعتله إشعار مخصص لاحقًا */
function osIdentifyUser(phone, accountType){
  if(!phone) return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function(OneSignal){
    try{
      await OneSignal.login(String(phone));
      OneSignal.User.addTag('role', accountType || 'user');
    }catch(e){ console.warn('[OneSignal] identify error:', e); }
  });
}

/* فك ربط الجهاز عند تسجيل الخروج */
function osLogoutUser(){
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function(OneSignal){
    try{ await OneSignal.logout(); }catch(e){}
  });
}

/* علّم الجهاز ده إنه جهاز الأدمن (Tag) — عشان نبعتله نسخة من أي إشعار بيتبعت من اللوحة */
function osMarkAdminDevice(){
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function(OneSignal){
    try{ OneSignal.User.addTag('is_admin', '1'); }catch(e){ console.warn('[OneSignal] admin tag error:', e); }
  });
}
var _ADMIN_TAG_FILTER = { field:'tag', key:'is_admin', relation:'=', value:'1' };

function _getPushSecret(){ try{ return localStorage.getItem(PUSH_SECRET_LS) || ''; }catch(e){ return ''; } }
function _setPushSecret(v){ try{ if(v) localStorage.setItem(PUSH_SECRET_LS, v); else localStorage.removeItem(PUSH_SECRET_LS); }catch(e){} }

/* إرسال فعلي عن طريق السيرفر (/api/push). بترجّع {ok, n, msg} */
async function _pushPost(target, title, body, url){
  var secret = _getPushSecret(); // اختيارية: لو PUSH_SECRET متحطة على Vercel لازم تتكتب هنا
  var payload = Object.assign({
    app_id: ONESIGNAL_APP_ID,
    target_channel: 'push',
    headings: { en: title, ar: title },
    contents: { en: body, ar: body },
    url: url || 'https://dyarapp.vercel.app/'
  }, target);
  async function send(extra){
    var r = await fetch(PUSH_ENDPOINT, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, secret ? { 'x-push-secret': secret } : {}),
      body: JSON.stringify(Object.assign({}, payload, extra || {}))
    });
    var j = {}; try{ j = await r.json(); }catch(_){}
    return { r: r, j: j };
  }
  try{
    var x = await send();
    if(!x.r.ok && target.included_segments && /segment/i.test(JSON.stringify(x.j))){
      x = await send({ included_segments: ['Subscribed Users'] });
    }
    if(x.r.status === 401){ _setPushSecret(''); return { ok:false, msg:'السيرفر طالب كلمة سر الإرسال (PUSH_SECRET) — اكتبها من تبويب إشعارات' }; }
    var errTxt = (x.j && x.j.errors) ? JSON.stringify(x.j.errors) : '';
    var noSub = /no subscribed|not subscribed|invalid_aliases/i.test(errTxt);
    if(!x.r.ok || noSub){
      return { ok:false, msg: noSub ? 'مفيش أجهزة مشتركة في الإشعارات للمستهدفين ده' : ('رفض الإرسال (' + x.r.status + ') ' + errTxt) };
    }
    return { ok:true, n: x.j.recipients };
  }catch(e){
    console.warn('[Push] error:', e);
    return { ok:false, msg:'تعذّر الاتصال بالسيرفر — ' + e.message };
  }
}

/* إرسال إشعار لمستخدم واحد معين (برقم هاتفه) — بيشتغل من جهاز الأدمن بس (بعد ضبط كلمة السر) */
async function sendPushToUser(phone, title, body, url){
  if(!phone) return { ok:false };
  return _pushPost({ include_aliases: { external_id: [String(phone).replace(/\s/g,'')] } }, title, body, url);
}

/* إرسال لكل المستخدمين اللي عندهم Tag معين (مثلاً role=سمسار) */
async function sendPushToSegmentTag(tagKey, tagValue, title, body, url){
  return _pushPost({ filters: [{ field:'tag', key:tagKey, relation:'=', value:tagValue }] }, title, body, url);
}

/* ════════ دعوة تفعيل الإشعارات (بديل شكل مربع OneSignal التقليدي) ════════
   بنعرض بطاقة بتصميم التطبيق الأول، ولما المستخدم يوافق بنطلب إذن المتصفح الحقيقي.
   (مربع إذن المتصفح نفسه مينفعش يتغيّر شكله — بس دي بتخلي المستخدم يوافق عليه بسهولة أكبر) */
var PUSH_ASK_TS_LS = 'diar_push_ask_ts';   // آخر مرة قال "مش دلوقتي"
var PUSH_ASK_N_LS  = 'diar_push_ask_n';    // كام مرة قال "مش دلوقتي"
var PUSH_ASK_SNOOZE_MS = 3 * 24 * 3600 * 1000; // نسأله تاني بعد 3 أيام
var PUSH_ASK_MAX_LATER = 3;                // وبعد 3 مرات "مش دلوقتي" مش هنزعجه تاني

function _pushAskCanShow(){
  try{
    var n = +(localStorage.getItem(PUSH_ASK_N_LS) || 0);
    if(n >= PUSH_ASK_MAX_LATER) return false;
    var t = +(localStorage.getItem(PUSH_ASK_TS_LS) || 0);
    return !t || (Date.now() - t) > PUSH_ASK_SNOOZE_MS;
  }catch(e){ return true; }
}

function maybeAskPushPermission(){
  if(document.getElementById('push-ask-overlay')) return;
  if(!_pushAskCanShow()) return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function(OneSignal){
    try{
      if(!OneSignal.Notifications.isPushSupported()) return;      // المتصفح/الجهاز مش بيدعم
      if(OneSignal.Notifications.permission){                      // الإذن موجود بالفعل
        if(!OneSignal.User.PushSubscription.optedIn){ await OneSignal.User.PushSubscription.optIn(); }
        return;
      }
      if(window.Notification && Notification.permission === 'denied') return; // رافضها من إعدادات المتصفح
      _showPushAskSheet();
    }catch(e){ console.warn('[Push] ask error:', e); }
  });
}

function _injectPushAskCss(){
  if(document.getElementById('push-ask-css')) return;
  var st = document.createElement('style');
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

function _showPushAskSheet(){
  if(document.getElementById('push-ask-overlay')) return;
  _injectPushAskCss();
  var ov = document.createElement('div');
  ov.id = 'push-ask-overlay';
  ov.onclick = function(e){ if(e.target === ov) pushAskLater(); };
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
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ ov.classList.add('show'); }); });
}

function _closePushAskSheet(){
  var ov = document.getElementById('push-ask-overlay');
  if(!ov) return;
  ov.classList.remove('show');
  setTimeout(function(){ if(ov.parentNode) ov.parentNode.removeChild(ov); }, 450);
}

function pushAskLater(){
  try{
    localStorage.setItem(PUSH_ASK_TS_LS, String(Date.now()));
    localStorage.setItem(PUSH_ASK_N_LS, String((+(localStorage.getItem(PUSH_ASK_N_LS) || 0)) + 1));
  }catch(e){}
  _closePushAskSheet();
}

function pushAskAccept(){
  _closePushAskSheet();
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  OneSignalDeferred.push(async function(OneSignal){
    try{
      await OneSignal.Notifications.requestPermission(); // بيظهر مربع إذن المتصفح الحقيقي
      if(OneSignal.Notifications.permission){
        toast('🔔 تم تفعيل الإشعارات');
      } else {
        try{ localStorage.setItem(PUSH_ASK_TS_LS, String(Date.now())); }catch(e){}
      }
    }catch(e){ console.warn('[Push] permission error:', e); }
  });
}

/* اعرض الدعوة بعد ما التطبيق يفتح بكام ثانية (مش فورًا عشان ما تضايقش المستخدم) */
(function(){
  function _go(){ setTimeout(maybeAskPushPermission, 7000); }
  if(document.readyState === 'complete') _go(); else window.addEventListener('load', _go);
})();

/* ════════ تبويب "إشعارات" في لوحة الأدمن ════════ */
var _ntState = { title:'', body:'', to:'all', phone:'', url:'', copy:true };

/* بيضيف زر التبويب ومحتواه في لوحة الأدمن (مرة واحدة) من غير ما نلمس index.html */
function _ensureNotifyTab(){
  if(document.getElementById('atab-notify')) return;
  var contents = document.querySelectorAll('.admin-tab-content');
  var tabs = document.querySelectorAll('.atab');
  if(!contents.length || !tabs.length) return;
  var lastC = contents[contents.length - 1];
  var div = document.createElement('div');
  div.className = 'admin-tab-content';
  div.id = 'atab-notify';
  div.innerHTML = '<div id="notify-content"></div>';
  lastC.parentNode.insertBefore(div, lastC.nextSibling);
  var lastT = tabs[tabs.length - 1];
  var btn = document.createElement('button');
  btn.className = 'atab';
  btn.setAttribute('onclick', "switchAdminTab('notify',this)");
  btn.innerHTML = '<span class="tico">🔔</span>إشعارات';
  lastT.parentNode.appendChild(btn);
}

function renderNotifyPanel(){
  var el = document.getElementById('notify-content');
  if(!el) return;
  var users = (loadUsers() || []).filter(function(u){ return u && u.phone && !u.blocked; }).slice(0, 500);
  var hasSecret = !!_getPushSecret();
  var targets = [
    ['all', '👥 كل المشتركين في الإشعارات'],
    ['role:سمسار', '🤝 السماسرة بس'],
    ['role:مالك', '🏠 الملّاك بس'],
    ['role:شركة تسويق عقاري', '🏢 شركات التسويق بس'],
    ['role:user', '👤 المستخدمين العاديين'],
    ['one', '📱 مستخدم محدد (برقم الموبايل)']
  ];
  var inp = 'width:100%;box-sizing:border-box;border:1.5px solid #e0e8f0;border-radius:12px;padding:11px 13px;font-family:Cairo,sans-serif;font-size:14px;color:#1a2744;background:#fff;outline:none';
  var lbl = 'display:block;font-size:12.5px;font-weight:700;color:#3d4a5c;margin:12px 0 6px';
  el.innerHTML =
    '<div class="settings-section">' +
      '<div class="settings-section-title">🔔 ابعت إشعار</div>' +
      '<label style="' + lbl + '">العنوان</label>' +
      '<input id="nt-title" style="' + inp + '" maxlength="80" placeholder="مثال: عروض جديدة في مطروح 🏖️" value="' + escapeHTML(_ntState.title) + '" oninput="_ntState.title=this.value">' +
      '<label style="' + lbl + '">الرسالة</label>' +
      '<textarea id="nt-body" style="' + inp + ';min-height:92px;resize:vertical" maxlength="300" placeholder="اكتب نص الإشعار" oninput="_ntState.body=this.value">' + escapeHTML(_ntState.body) + '</textarea>' +
      '<label style="' + lbl + '">يتبعت لـ</label>' +
      '<select id="nt-to" style="' + inp + '" onchange="_ntState.to=this.value;renderNotifyPanel()">' +
        targets.map(function(t){ return '<option value="' + escapeHTML(t[0]) + '"' + (_ntState.to === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') +
      '</select>' +
      (_ntState.to === 'one'
        ? '<label style="' + lbl + '">رقم الموبايل</label>' +
          '<input id="nt-phone" list="nt-phone-list" inputmode="tel" style="' + inp + '" placeholder="اكتب الرقم أو اختار من القائمة" value="' + escapeHTML(_ntState.phone) + '" oninput="_ntState.phone=this.value">' +
          '<datalist id="nt-phone-list">' + users.map(function(u){ return '<option value="' + escapeHTML(u.phone) + '">' + escapeHTML(u.profile_name || '') + '</option>'; }).join('') + '</datalist>'
        : '') +
      '<label style="' + lbl + '">رابط يفتح عند الضغط (اختياري)</label>' +
      '<input id="nt-url" dir="ltr" style="' + inp + '" placeholder="https://dyarapp.vercel.app/" value="' + escapeHTML(_ntState.url) + '" oninput="_ntState.url=this.value">' +
      '<label style="display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px;color:#3d4a5c;cursor:pointer"><input type="checkbox" id="nt-copy"' + (_ntState.copy ? ' checked' : '') + ' onchange="_ntState.copy=this.checked"> ابعتلي نسخة على جهازي (الأدمن)</label>' +
      '<button id="nt-send-btn" onclick="sendAdminNotification()" style="margin-top:16px;width:100%;background:linear-gradient(135deg,#023e8a,#0077b6);color:#fff;border:none;padding:13px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:800;font-size:15px;cursor:pointer">إرسال الإشعار</button>' +
      '<div id="nt-result" style="display:none;margin-top:12px;border-radius:12px;padding:11px 13px;font-size:13px;line-height:1.7;font-family:Cairo,sans-serif"></div>' +
      '<div style="font-size:11.5px;color:#6b7a90;margin-top:10px;line-height:1.7">الإشعار بيوصل بس للي وافقوا على الإشعارات وفتحوا التطبيق مرة على الأقل.</div>' +
    '</div>' +
    '<div class="settings-section" style="margin-top:14px">' +
      '<div class="settings-section-title">🔐 كلمة سر الإرسال (اختياري)</div>' +
      '<div style="font-size:12.5px;color:#3d4a5c;line-height:1.7;margin-bottom:10px">' +
        (hasSecret ? '✅ محفوظة على جهازك. مش هتحتاج تكتبها تاني.' : 'مش لازمة دلوقتي. لو أضفت <b>PUSH_SECRET</b> على Vercel بعدين (حماية أقوى)، اكتب نفس القيمة هنا.') +
      '</div>' +
      '<button onclick="setPushSecretPrompt()" style="background:#f0f7ff;color:#023e8a;border:1.5px solid #cfe0f5;padding:9px 18px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;font-size:13px;cursor:pointer">' + (hasSecret ? 'تغيير كلمة السر' : 'كتابة كلمة السر') + '</button>' +
    '</div>';
}

function setPushSecretPrompt(){
  var v = prompt('اكتب كلمة سر الإرسال (نفس PUSH_SECRET على Vercel)');
  if(v === null) return;
  _setPushSecret(v.trim());
  toast(v.trim() ? '✅ اتحفظت كلمة السر' : 'اتمسحت كلمة السر');
  renderNotifyPanel();
}

function _ntShowResult(ok, msg){
  var box = document.getElementById('nt-result');
  if(!box) return;
  box.style.display = 'block';
  box.style.background = ok ? '#ecfdf3' : '#fef2f2';
  box.style.border = '1px solid ' + (ok ? '#a7f3d0' : '#fecaca');
  box.style.color = ok ? '#065f46' : '#991b1b';
  box.textContent = msg;
}

async function sendAdminNotification(){
  var title = (_ntState.title || '').trim(), body = (_ntState.body || '').trim();
  if(!title || !body){ toast('اكتب العنوان والرسالة'); return; }
  var link = (_ntState.url || '').trim();
  if(link && !/^https?:\/\//i.test(link)){ toast('الرابط لازم يبدأ بـ https://'); return; }
  var target, label;
  if(_ntState.to === 'all'){
    target = { included_segments: ['Total Subscriptions'] }; label = 'كل المشتركين';
  } else if(_ntState.to.indexOf('role:') === 0){
    var role = _ntState.to.slice(5);
    target = { filters: [{ field:'tag', key:'role', relation:'=', value:role }] };
    /* الأدمن في نفس الطلب (OR) عشان يستلم إشعار واحد بس */
    if(_ntState.copy) target.filters = [target.filters[0], { operator:'OR' }, _ADMIN_TAG_FILTER];
    label = role === 'user' ? 'المستخدمين العاديين' : role;
  } else {
    var ph = (_ntState.phone || '').replace(/\s/g, '');
    if(!ph){ toast('اكتب رقم الموبايل'); return; }
    target = { include_aliases: { external_id: [ph] } }; label = 'الرقم ' + ph;
  }
  if(!confirm('هتبعت الإشعار لـ ' + label + '. متأكد؟')) return;
  var btn = document.getElementById('nt-send-btn');
  if(btn){ btn.disabled = true; btn.textContent = 'جاري الإرسال…'; }
  var r = await _pushPost(target, title, body, link);
  /* مستخدم محدد: نبعت نسخة منفصلة للأدمن (الباقي بيشمل الأدمن أصلاً) */
  if(r.ok && _ntState.to === 'one' && _ntState.copy){
    await _pushPost({ filters: [_ADMIN_TAG_FILTER] }, '📤 نسخة: ' + title, body + '\n(اتبعت لـ ' + _ntState.phone.replace(/\s/g,'') + ')', link);
  }
  if(btn){ btn.disabled = false; btn.textContent = 'إرسال الإشعار'; }
  if(r.ok){
    var n = (r.n != null) ? (' لـ ' + r.n + ' جهاز') : '';
    _ntShowResult(true, '✅ اتبعت الإشعار' + n);
    toast('✅ اتبعت الإشعار');
    _ntState.title = ''; _ntState.body = '';
    var t1 = document.getElementById('nt-title'), b1 = document.getElementById('nt-body');
    if(t1) t1.value = ''; if(b1) b1.value = '';
  } else {
    _ntShowResult(false, '❌ ' + r.msg);
    if(/كلمة السر/.test(r.msg)) renderNotifyPanel();
  }
}
var featuredEnabled = false;
var _currentScreenId = 'home'; // الصفحة الحالية المعروضة — تُستخدم لتلوين شريط الحالة
var _homeBrowseMode = false; // true لو السمسار/المالك فاتح صفحة "تصفح" (نفس صفحة الرئيسية بس بعرض المصيف/مقيم)

/* ════════ THEME TOGGLE ════════ */
/* لون شريط الحالة الافتراضي للصفحات العادية (مالهاش هيدر خاص) — نفس لون خلفية الصفحة */
var PAGE_BG_COLORS = { dark: '#f5f2ea', light: '#e8f6ff' };

/* ألوان شريط الحالة الخاصة بكل صفحة (لو الصفحة عندها هيدر/خلفية مميزة بلون ثابت لا يتغير مع الثيم) */
var SCREEN_THEME_COLORS = {
  home: { dark: '#0a1628', light: '#29abe2' }, // هيدر التطبيق (كحلي/أزرق حسب الثيم)
  success: { dark: '#0a3d62', light: '#0a3d62' } // هيرو صفحة نجاح الإعلان (أخضر مزرق ثابت)
};
/* باقي الصفحات (المصيف، سكن واستثمار، الإعلانات، إضافة إعلان، الحساب...) لا تملك هيدر خاص بها
   وتعرض خلفية الصفحة العادية (كريمي في الوضع الغامق، أزرق سماوي فاتح في الوضع الفاتح) */

var _currentThemeMode = 'dark';

function _updateThemeColorMeta(mode, screenId){
  mode = 'dark'; // ✅ تم حذف الوضع الفاتح بالكامل — التطبيق غامق دائماً
  var color;
  var special = screenId && SCREEN_THEME_COLORS[screenId];
  if(special){
    color = special[mode] || special.dark;
  } else {
    color = PAGE_BG_COLORS[mode] || PAGE_BG_COLORS.dark;
  }
  var meta = document.querySelector('meta[name="theme-color"]');
  if(!meta){
    meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', color);
}


/* ── تنسيق رقم الإعلان: الرقم مباشرةً بدون أي حشو بالأصفار (1, 2, 3... 105...) ──
   الأرقام دايماً إنجليزية (0-9) بغض النظر عن لغة الواجهة. */
function formatAdNumber(n){
  n = parseInt(n, 10) || 0;
  return String(n);
}

var _adCodeLock = Promise.resolve(); // mutex — يمنع استدعاءين متزامنين يولّدان نفس الكود
var _AD_CODE_TIMEOUT_MS = 15000; // مهلة معقولة حتى على نت ضعيف — بعدها نستخدم fallback محلي فوراً
async function getNextAdCode(){
  var result = await (_adCodeLock = _adCodeLock.then(async function(){
    try{
      // استخدم Firestore transaction لضمان الـ atomicity، بمهلة زمنية تمنع التعليق على نت ضعيف
      var counterRef = _db.collection('settings').doc('ad_counter');
      var next = await (function(){
        var txPromise = _db.runTransaction(async function(t){
          var doc = await t.get(counterRef);
          var current = doc.exists ? (parseInt(doc.data().value, 10)||0) : 0;
          var n = current + 1;
          t.set(counterRef, {key:'ad_counter', value: String(n)}, {merge:true});
          return n;
        });
        return typeof _withTimeout === 'function'
          ? _withTimeout(txPromise, _AD_CODE_TIMEOUT_MS, 'انتهت مهلة توليد كود الإعلان')
          : txPromise;
      })();
      localStorage.setItem('fares_ad_counter', next);
      return formatAdNumber(next);
    } catch(e){
      var n = parseInt(localStorage.getItem('fares_ad_counter')||'0', 10) + 1;
      localStorage.setItem('fares_ad_counter', n);
      return formatAdNumber(n);
    }
  }).catch(function(e){
    var n = parseInt(localStorage.getItem('fares_ad_counter')||'0', 10) + 1;
    localStorage.setItem('fares_ad_counter', n);
    return formatAdNumber(n);
  }));
  return result;
}

/* ════════ VIEWS ════════ */
function loadViews(){ try{return JSON.parse(localStorage.getItem('fares_views')||'{}')}catch(e){return {};} }
function saveViews(v){ localStorage.setItem('fares_views', JSON.stringify(v)); }
function getViews(id){ var v=loadViews(); return v[id]||0; }
function incrementViews(id){
  var v=loadViews(); v[id]=(v[id]||0)+1; saveViews(v);
  // مزامنة في الخلفية مع Firebase
  (async function(){
    try{
      await fbSet('ad_views', String(id), {key:'views_'+id, value: String(v[id]), updated_at: new Date().toISOString()});
    } catch(e){ /* صامت */ }
  })();
  return v[id];
}

/* ════════ FAVORITES — Firestore primary, localStorage fallback ════════ */
var _favsCache = null; // in-memory cache

function _favsDocRef(phone){
  return _db.collection('users_data').doc(phone || 'guest');
}

function loadFavs(){
  // 1. من الـ in-memory cache أولاً
  if(_favsCache !== null) return _favsCache;
  // 2. من localStorage كـ fallback
  try{ return JSON.parse(localStorage.getItem('fares_favs')||'[]'); }catch(e){ return []; }
}

function saveFavs(f){
  _favsCache = f;
  // دائماً احفظ في localStorage كـ fallback
  try{ localStorage.setItem('fares_favs', JSON.stringify(f)); }catch(e){}
  // ازامن مع Firestore في الخلفية
  var phone = currentUser && currentUser.phone;
  if(phone && _db){
    try{
      _favsDocRef(phone).set({favs: f, favs_updated: new Date().toISOString()},{merge:true})
        .catch(function(e){ console.warn('[ديار] saveFavs Firestore:', e.message); });
    }catch(e){}
  }
}

/* تحميل المفضلة من Firestore عند تسجيل الدخول */
async function loadFavsFromDB(phone){
  if(!phone || !_db) return;
  try{
    var doc = await _favsDocRef(phone).get();
    if(doc.exists && doc.data().favs){
      var dbFavs = doc.data().favs;
      _favsCache = dbFavs;
      try{ localStorage.setItem('fares_favs', JSON.stringify(dbFavs)); }catch(e){}
      updateFavsCard();
    }
  }catch(e){ console.warn('[ديار] loadFavsFromDB:', e.message); }
}


function isFav(id){ return loadFavs().indexOf(id)!==-1; }
function toggleFav(id, event){
  if(event) event.stopPropagation();
  var f=loadFavs(), idx=f.indexOf(id);
  if(idx===-1){ f.push(id); saveFavs(f); toast('❤️ أُضيف للمفضلة'); }
  else { f.splice(idx,1); saveFavs(f); toast('💔 أُزيل من المفضلة'); }
  var btn=document.getElementById('fav-'+id);
  if(btn){ btn.textContent=isFav(id)?'❤️':'🤍'; btn.classList.toggle('on',isFav(id)); }
  updateFavsCard();
}

/* ════════ HOME FEATURED ADS ════════ */
/* ════════ RECENTLY VIEWED — Firestore primary, localStorage fallback ════════ */
var _RV_KEY = 'diyar_recently_viewed';
var _RV_MAX = 10;
var _rvCache = null; // in-memory cache

function _rvDocRef(phone){
  return _db.collection('users_data').doc(phone || 'guest');
}

function _loadRecentlyViewed(){
  if(_rvCache !== null) return _rvCache;
  try{ return JSON.parse(localStorage.getItem(_RV_KEY)||'[]'); }catch(e){ return []; }
}
function _saveRecentlyViewed(list){
  _rvCache = list;
  try{ localStorage.setItem(_RV_KEY, JSON.stringify(list)); }catch(e){}
  // مزامنة Firestore في الخلفية
  var phone = currentUser && currentUser.phone;
  if(phone && _db){
    try{
      _rvDocRef(phone).set({recently_viewed: list, rv_updated: new Date().toISOString()},{merge:true})
        .catch(function(e){ console.warn('[ديار] _saveRecentlyViewed Firestore:', e.message); });
    }catch(e){}
  }
}

/* تحميل Recently Viewed من Firestore عند تسجيل الدخول */
async function loadRecentlyViewedFromDB(phone){
  if(!phone || !_db) return;
  try{
    var doc = await _rvDocRef(phone).get();
    if(doc.exists && doc.data().recently_viewed){
      var dbRv = doc.data().recently_viewed;
      _rvCache = dbRv;
      try{ localStorage.setItem(_RV_KEY, JSON.stringify(dbRv)); }catch(e){}
    }
  }catch(e){ console.warn('[ديار] loadRecentlyViewedFromDB:', e.message); }
}


function _trackRecentlyViewed(id){
  if(!id) return;
  var list = _loadRecentlyViewed().filter(function(x){ return x.id !== id; });
  list.unshift({id: id, ts: Date.now()});
  if(list.length > _RV_MAX) list = list.slice(0, _RV_MAX);
  _saveRecentlyViewed(list);
}
function clearRecentlyViewed(){
  _saveRecentlyViewed([]);
  renderFeaturedAds(); // هترجع تلقائياً لوضع "أحدث الإعلانات"
}
function _rvTimeLabel(ts){
  var diff = Date.now() - ts;
  var m = Math.floor(diff / 60000);
  if(m < 1)  return 'الآن';
  if(m < 60) return 'منذ ' + m + ' د';
  var h = Math.floor(m / 60);
  if(h < 24) return 'منذ ' + h + ' س';
  var d = Math.floor(h / 24);
  return 'منذ ' + d + ' يوم';
}

function renderFeaturedAds(){
  var section    = document.getElementById('home-featured-section');
  var scroll     = document.getElementById('home-featured-scroll');
  var titleEl    = document.getElementById('home-section-title');
  var actionEl   = document.getElementById('home-section-action');
  if(!section || !scroll) return;

  // أخفِ القسم للسمسار / المالك / الأدمن
  var _bp = loadBrokerProfile();
  var hasProfile = !!(_bp && _bp.name);
  var isAdm = !!(currentUser && currentUser.isAdmin);
  if(hasProfile || isAdm){ section.style.display = 'none'; return; }

  var db      = loadDB();
  var allAds  = db.approved || [];
  var rvList  = _loadRecentlyViewed();
  var hasRV   = rvList.length > 0;

  var propLabel = {apt:'شقة', house:'بيت', chalet:'شاليه', land:'أرض', shop:'محل'};
  var propIcon  = {apt:'🏠', house:'🏡', chalet:'🏖️', land:'🌿', shop:'🏪'};
  var propBg    = {
    apt:   {bg:'linear-gradient(135deg,#e8f4fd,#c8e8ff)', iconBg:'linear-gradient(135deg,#3b82f6,#60a5fa)'},
    house: {bg:'linear-gradient(135deg,#fff4e6,#ffe2c0)',  iconBg:'linear-gradient(135deg,#d97706,#f59e0b)'},
    chalet:{bg:'linear-gradient(135deg,#e0fbfc,#bdf0f5)',  iconBg:'linear-gradient(135deg,#0891b2,#22d3ee)'},
    land:  {bg:'linear-gradient(135deg,#e6faf5,#b8f0d8)',  iconBg:'linear-gradient(135deg,#059669,#34d399)'},
    shop:  {bg:'linear-gradient(135deg,#faf5ff,#ede9fe)',  iconBg:'linear-gradient(135deg,#7c3aed,#a78bfa)'}
  };

  function _buildCard(a, timeBadge){
    var style  = propBg[a.propType] || propBg.apt;
    var label  = propLabel[a.propType] || 'عقار';
    var icon   = propIcon[a.propType]  || '🏠';
    var imgContent = (a.photos && a.photos.length)
      ? '<img src="'+a.photos[0]+'" style="width:100%;height:100%;object-fit:cover">'
      : '<div class="hf-img-icon" style="background:'+style.iconBg+'">'+icon+'</div>';
    var dealColor = a.dealType === 'sale' ? '#0a1628' : '#0077b6';
    var dealLabel = a.dealType === 'sale' ? 'تمليك' : (a.rentType || 'إيجار');
    var priceUnit = '';
    if(a.dealType === 'rent'){
      // ✅ المقارنة بجزء من النص عشان تشمل كل صيغ «شهري (صيفي)» و«شهري (شتوي)» وغيرها
      var _rt = String(a.rentType || '');
      if(_rt.indexOf('يومي') !== -1)        priceUnit = 'ج.م / يوم';
      else if(_rt.indexOf('أسبوعي') !== -1) priceUnit = 'ج.م / أسبوع';
      else if(_rt.indexOf('شهري') !== -1)   priceUnit = 'ج.م / شهر';
      else if(_rt.indexOf('سنوي') !== -1)   priceUnit = 'ج.م / سنة';
      else priceUnit = 'ج.م';
    } else { priceUnit = 'ج.م'; }
    var tags = [];
    if(a.size)       tags.push('<span class="hf-tag hf-tag-blue">'+((a.propType==='apt'||a.propType==='house'||a.propType==='chalet')?_arDigits(a.size)+' غرف':_arDigits(a.size)+' م²')+'</span>');
    if(a.aptArea)    tags.push('<span class="hf-tag hf-tag-blue">'+escapeHTML(_arDigits(a.aptArea))+' م²</span>');
    if(a.aptFurnish) tags.push('<span class="hf-tag hf-tag-purple">'+escapeHTML(a.aptFurnish)+'</span>');
    if(a.finishVal)  tags.push('<span class="hf-tag hf-tag-green">'+escapeHTML(a.finishVal)+'</span>');
    var seaLine = a.nearSea
      ? '<div class="hf-sea">🌊 '+escapeHTML(a.nearSea)+'</div>'
      : '<div class="hf-sea" style="visibility:hidden">_</div>';
    return '<div class="hf-card" onclick="openPropModal(\''+a.id+'\')">' +
      '<div class="hf-img" style="background:'+style.bg+'">' +
        imgContent +
        '<div class="hf-deal-badge" style="background:'+dealColor+'">'+dealLabel+'</div>' +
        (timeBadge ? '<div class="hf-time-badge">'+timeBadge+'</div>' : '') +
        (a.adCode ? '<div class="hf-code-badge">#'+escapeHTML(_arDigits(a.adCode))+'</div>' : '') +
      '</div>' +
      '<div class="hf-body">' +
        '<div class="hf-name">'+label+(a.compoundName?' — '+escapeHTML(a.compoundName):'')+' — '+escapeHTML(a.subRegion?a.subRegion+'، '+a.region:a.region)+'</div>' +
        seaLine +
        '<div class="hf-tags">'+tags.join('')+'</div>' +
        '<div class="hf-footer">' +
          '<div class="hf-price">'+Number(a.price).toLocaleString('ar-EG')+' <span>'+priceUnit+'</span></div>' +
          '<button class="hf-btn">تفاصيل</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  if(hasRV){
    // ── وضع: شاهدتها مؤخراً ──
    var rvAds = [];
    rvList.forEach(function(rv){
      var ad = allAds.find(function(a){ return a.id === rv.id; });
      if(ad) rvAds.push({ad: ad, ts: rv.ts});
    });
    if(!rvAds.length){ section.style.display = 'none'; return; }
    if(titleEl)  titleEl.textContent  = '🕐 شاهدتها مؤخراً';
    if(actionEl){ actionEl.textContent = 'مسح ›'; actionEl.style.color = '#aaa'; actionEl.onclick = function(){ clearRecentlyViewed(); }; }
    scroll.innerHTML = rvAds.map(function(item){ return _buildCard(item.ad, _rvTimeLabel(item.ts)); }).join('');
  } else {
    // ── وضع: أحدث الإعلانات — المميزة أولاً ──
    var featuredAds = allAds.filter(function(a){ return !!a.featured; }).reverse();
    var nonFeatured = allAds.filter(function(a){ return !a.featured; }).slice(-5).reverse();
    // دمج: المميزة أولاً ثم الأحدث (حتى 8 إعلانات)
    var latestAds = featuredAds.concat(nonFeatured).slice(0, 8);
    if(!latestAds.length){ section.style.display = 'none'; return; }
    if(titleEl)  titleEl.textContent  = featuredAds.length ? '⭐ إعلانات مميزة وأحدث العروض' : '🔥 أحدث الإعلانات';
    if(actionEl){ actionEl.textContent = 'عرض الكل ›'; actionEl.style.color = '#0077b6'; actionEl.onclick = function(){ go('tourist'); }; }
    scroll.innerHTML = latestAds.map(function(a){ return _buildCard(a, a.featured ? '⭐ مميز' : 'جديد'); }).join('');
  }
  section.style.display = 'block';
}

function updateFavsCard(){
  var f=loadFavs(), card=document.getElementById('favs-card');
  if(!card) return;
  if(f.length>0){ card.style.display='flex'; var _fcs=document.getElementById('favs-card-sub'); if(_fcs) _fcs.textContent=f.length+' عقار محفوظ'; }
  else card.style.display='none';
}
function renderFavs(){
  var f=loadFavs();
  var sub=document.getElementById('favs-sub'), grid=document.getElementById('favs-grid');
  var cachedDb=loadDB();
  // عرض من الـ cache فوراً لو فيه بيانات
  var favAds=(cachedDb.approved||[]).filter(a=>f.indexOf(a.id)!==-1);
  if(favAds.length){
    sub.textContent = favAds.length + ' عقار محفوظ';
    grid.innerHTML = buildAdCards(favAds);
    _refreshCardRatingBadges();
  } else {
    sub.textContent='';
    grid.innerHTML='<div style="text-align:center;padding:40px 20px;color:#8a9ab8"><div style="font-size:36px;margin-bottom:12px">⏳</div><div style="font-size:14px;font-weight:700">جاري التحميل...</div></div>';
  }
  // تحديث من Supabase دايماً
  loadDBAsync().then(function(db){
    var favAds2=(db.approved||[]).filter(a=>f.indexOf(a.id)!==-1);
    if(!favAds2.length){
      sub.textContent='';
      grid.innerHTML='<div class="favs-empty"><div class="eico">🤍</div><div style="font-weight:700;font-size:16px;color:#1a2744;margin-bottom:6px">لا توجد مفضلات بعد</div><div style="font-size:13px">اضغط ❤️ على أي إعلان لحفظه</div></div>';
      return;
    }
    sub.textContent = favAds2.length + ' عقار محفوظ';
    grid.innerHTML = buildAdCards(favAds2);
    _refreshCardRatingBadges();
  }).catch(function(){/* الـ cache يكفي */});
}
/* transferPhoto: يُستخدم داخل دوال النموذج فقط */

/* ── يلفّ أي Promise بمهلة زمنية، عشان الاتصال الضعيف ميعلقش التطبيق للأبد ── */
function _withTimeout(promise, ms, timeoutMsg){
  return new Promise(function(resolve, reject){
    var settled = false;
    var timer = setTimeout(function(){
      if(settled) return;
      settled = true;
      reject(new Error(timeoutMsg || 'انتهت مهلة الاتصال بالسيرفر'));
    }, ms);
    promise.then(function(val){
      if(settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    }, function(err){
      if(settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });
  });
}

// ✅ حفظ الإعلان في Firebase — محاولة واحدة فقط (بدون إعادة محاولة تلقائية)
var _SAVE_AD_TIMEOUT_MS = 25000; // 25 ثانية مهلة للمحاولة الوحيدة

async function _upsertAdSB(ad, status, onRetry){
  await _withTimeout(
    fbSet('ads', String(ad.id), {
      id: ad.id,
      data: ad,
      status: status,
      updated_at: new Date().toISOString()
    }),
    _SAVE_AD_TIMEOUT_MS,
    'تعذّر إرسال الإعلان، تحقق من اتصال الإنترنت وحاول مجدداً'
  );
}

/* ════════ sbFetch — DEPRECATED (replaced by Firebase) ════════ */
/* Kept as stub to avoid ReferenceError from any missed call sites */
async function sbFetch(path, opts){
  console.warn('[ديار] sbFetch called (should be replaced):', path);
  return [];
}

/* ════════ STORAGE — Firebase Firestore + localStorage fallback ════════ */
var _dbCache = null;
var _dbCacheTime = 0;
var _dbFetchPromise = null;

async function loadDBAsync(forceRefresh){
  if(_dbFetchPromise && !forceRefresh) return _dbFetchPromise;

  var cacheAge = Date.now() - _dbCacheTime;
  if(!forceRefresh && _dbCache && cacheAge < 60000) return _dbCache;
  _dbFetchPromise = (async function(){
    try{
      var snap = await _db.collection('ads').orderBy('updated_at','desc').get();
      var pending = [], approved = [];
      snap.docs.forEach(function(d){
        var r = d.data();
        if(!r.data || typeof r.data !== 'object') return;
        var ad = Object.assign({}, r.data, {id: r.id || d.id, _sbStatus: r.status});
        if(r.status === 'approved') approved.push(ad);
        else pending.push(ad);
      });
      var db = {pending: pending, approved: approved};
      _dbCache = db;
      _dbCacheTime = Date.now();
      try{ localStorage.setItem('fares_db_cache', JSON.stringify(db)); }catch(e){}
      return db;
    } catch(e){
      console.error('loadDBAsync error:', e.message);
      if(!_dbCache){
        try{
          var saved = localStorage.getItem('fares_db_cache');
          if(saved){ _dbCache = JSON.parse(saved); }
        }catch(_e){}
      }
      return _dbCache || {pending:[], approved:[]};
    } finally {
      _dbFetchPromise = null;
    }
  })();
  return _dbFetchPromise;
}

function loadDB(){
  if(_dbCache) return _dbCache;
  // ✅ FIX 2: استرجع من localStorage لو الـ cache فاضي (بعد إغلاق التطبيق وفتحه)
  try{
    var saved = localStorage.getItem('fares_db_cache');
    if(saved){ _dbCache = JSON.parse(saved); return _dbCache; }
  }catch(e){}
  return {pending:[], approved:[]};
}

async function saveAdToSB(ad, status){
  status = status || 'pending';
  await _upsertAdSB(ad, status);
  _dbCacheTime = 0; // أبطل الـ cache عشان الـ fetch الجاي يجيب أحدث
  try{ await loadDBAsync(true); } catch(e){}
}

async function deleteAdFromSB(id){
  try{
    await fbDelete('ads', String(id));
    _dbCacheTime = 0;
  } catch(err){
    _dbCacheTime = 0;
    console.error('deleteAdFromSB error:', err.message);
  }
}

function saveDB(db){
  if(!db) return;
  if(!db.pending) db.pending=[];
  if(!db.approved) db.approved=[];
  _dbCache = db;
  // ✅ FIX: احفظ في localStorage عشان التعديلات المحلية تتحفظ
  try{ localStorage.setItem('fares_db_cache', JSON.stringify(db)); }catch(e){}
}

var _usersCache = null;

/* ✅ قائمة المستخدمين للأدمن من دالة السيرفر (ترجع الحد الأدنى: رقم/اسم/نوع/محظور).
   لو الدالة مش متظبطة على فيرسيل (FIREBASE_SERVICE_ACCOUNT) بترجع null ونكمل بالطريقة القديمة. */
async function _serverUsersList(){
  try{
    var tok = _getAdminToken();
    if(!tok) return null;
    var r = await fetch('/api/admin-users', {method:'POST', cache:'no-store',
      headers:{'Content-Type':'application/json'}, body: JSON.stringify({token: tok})});
    if(!r || !r.ok) return null;
    var j = await r.json();
    if(!j || j.configured === false || !Array.isArray(j.users)) return null;
    return j.users.map(function(u){
      return Object.assign({}, u, {
        joinedAt: u.joined_at || u.joinedAt || '',
        profile_name: u.profile_name || '',
        profile_type: u.profile_type || '',
        profile_phone: u.profile_phone || '',
        profile_photo: u.profile_photo || ''
      });
    });
  }catch(e){ return null; }
}

async function loadUsersAsync(opts){
  opts = opts || {};
  // ✅ مفيش تنزيل لكل المستخدمين في مسار المستخدم العادي: القائمة الكاملة للأدمن بس
  //    (توفير كوتة Firestore + ما بنسيبش أرقام وهاشات الباسورد تنزل على جهاز أي حد).
  //    أي مسار تاني بيقرأ مستخدم واحد بالمعرف عبر fetchUserByPhone.
  var _isAdminSession = !!(currentUser && currentUser.isAdmin);
  if(!_isAdminSession && !opts.force){ return loadUsers(); }
  // ✅ الأولوية لدالة السيرفر (بترجّع الحد الأدنى من البيانات) — ولو مش متظبطة نرجع لـ Firestore
  try{
    var _srvUsers = await _serverUsersList();
    if(_srvUsers){ _usersCache = _srvUsers; try{ localStorage.setItem('fares_users_cache', JSON.stringify(_srvUsers)); }catch(e){} return _srvUsers; }
  }catch(e){}
  try{
    var snap = await _db.collection('users').limit(1000).get();
    var normalized = snap.docs.map(function(d){
      var r = d.data();
      return Object.assign({}, r, {
        joinedAt: r.joinedAt || r.joined_at || '',
        profile_name: r.profile_name != null ? r.profile_name : '',
        profile_type: r.profile_type != null ? r.profile_type : '',
        profile_phone: r.profile_phone != null ? r.profile_phone : '',
        profile_photo: r.profile_photo != null ? r.profile_photo : ''
      });
    });
    _usersCache = normalized;
    // ✅ FIX 3: احفظ المستخدمين في localStorage
    try{ localStorage.setItem('fares_users_cache', JSON.stringify(normalized)); }catch(e){}
    return normalized;
  } catch(e){
    console.error('loadUsersAsync error:', e.message);
    // ✅ FIX 3: استرجع من localStorage لو فشل الاتصال
    if(!_usersCache){
      try{
        var savedU = localStorage.getItem('fares_users_cache');
        if(savedU){ _usersCache = JSON.parse(savedU); }
      }catch(_e){}
    }
    return _usersCache || [];
  }
}
function loadUsers(){
  if(_usersCache) return _usersCache;
  // ✅ FIX 4: استرجع من localStorage لو الـ cache فاضي
  try{
    var savedU = localStorage.getItem('fares_users_cache');
    if(savedU){ _usersCache = JSON.parse(savedU); return _usersCache; }
  }catch(e){}
  return [];
}
async function saveUserToSB(user){
  try{
    var payload = {
      phone: user.phone,
      blocked: user.blocked||false,
      joined_at: user.joinedAt || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    if(user.profile_name) payload.profile_name = user.profile_name;
    if(user.profile_type) payload.profile_type = user.profile_type;
    if(user.profile_phone) payload.profile_phone = user.profile_phone;
    if(user.profile_photo !== undefined) payload.profile_photo = user.profile_photo;
    if(user.password) payload.password = user.password;
    if(user.verified !== undefined) payload.verified = user.verified;
    // Use phone as doc ID (replace + and spaces)
    var docId = (user.phone||'').replace(/[^0-9a-zA-Z]/g,'_');
    await fbSet('users', docId, payload);
  } catch(e){ console.error('saveUserToSB error:', e.message); }
}
/* ✅ مستخدم واحد بالمعرف (بدل تنزيل كل المستخدمين) + تحديث الكاش المحلي */
function _userDocId(phone){ return String(phone||'').replace(/[^0-9a-zA-Z]/g,'_'); }
function _upsertUserCache(u){
  if(!u || !u.phone) return;
  var list = (_usersCache || []).slice();
  var i = list.findIndex(function(x){ return x.phone === u.phone; });
  if(i === -1) list.push(u); else list[i] = Object.assign({}, list[i], u);
  saveUsers(list);
}
async function fetchUserByPhone(phone){
  if(!phone || !_db) return null;
  try{
    var snap = await _db.collection('users').doc(_userDocId(phone)).get();
    if(snap.exists){
      var r = snap.data() || {};
      r.phone = r.phone || phone;
      _upsertUserCache(r);
      return r;
    }
  }catch(e){ console.warn('[ديار] fetchUserByPhone:', e.message); }
  return null;
}
function saveUsers(u){
  _usersCache = u;
  // ✅ FIX: احفظ في localStorage عشان المستخدمين الجدد يتحفظوا
  try{ localStorage.setItem('fares_users_cache', JSON.stringify(u)); }catch(e){}
}

var _settingsCache = null;
/* ✅ مفاتيح الإعدادات المعروفة — بنقرأها بالمعرف واحد واحد بدل سرد الكوليكشن كله
   (توفير كوتة Firestore: كل سرد كان بيجيب معاه مستندات views_* لكل إعلان). */
var _SETTINGS_KEYS = ['adminPass','adminWa','featuredPrice','vodafoneNum','verifyPrice','sub_admins','ad_counter'];
async function loadSettingsAsync(){
  try{
    var s = {};
    var _vals = await Promise.all(_SETTINGS_KEYS.map(function(k){
      return fbGetDoc('settings', k).catch(function(){ return null; });
    }));
    _vals.forEach(function(r, i){
      if(!r) return;
      var key = r.key || _SETTINGS_KEYS[i];
      try{ s[key] = JSON.parse(r.value); }catch(e){ s[key] = r.value; }
    });
    // دمج أي إعدادات موجودة في الكاش ومش في القائمة (توافق مع مفاتيح قديمة)
    if(_settingsCache){
      Object.keys(_settingsCache).forEach(function(k){ if(!(k in s)) s[k] = _settingsCache[k]; });
    }
    _settingsCache = s;
    try{ localStorage.setItem('fares_settings_cache', JSON.stringify(s)); }catch(e){}
    return s;
  } catch(e){
    console.error('loadSettingsAsync error:', e.message);
    if(!_settingsCache){
      try{
        var savedS = localStorage.getItem('fares_settings_cache');
        if(savedS){ _settingsCache = JSON.parse(savedS); }
      }catch(_e){}
    }
    return _settingsCache || {};
  }
}
function loadSettings(){
  if(_settingsCache) return _settingsCache;
  // ✅ FIX 6: استرجع من localStorage لو الـ cache فاضي
  try{
    var savedS = localStorage.getItem('fares_settings_cache');
    if(savedS){ _settingsCache = JSON.parse(savedS); return _settingsCache; }
  }catch(e){}
  return {};
}

/* ════════ تطابق أسماء الأحياء (مرسى مطروح) — يُستخدم لتجميع الأسماء المتشابهة في فلتر واحد ════════ */

/* ── تطبيع اسم الحي: إزالة المسافات الزايدة، توحيد الألف/الهمزة/التاء المربوطة، إلخ ──
   ده يخلي "العوام" و"العوام " و"الـعوام" و"العوامً" تُحسب نفس الاسم منطقياً */
function _normalizeAreaName(s){
  if(!s) return '';
  return s.toString()
    .trim()
    .replace(/\s+/g,' ')                 // مسافات متعددة → مسافة واحدة
    .replace(/[\u064B-\u0652]/g,'')       // إزالة التشكيل
    .replace(/[إأآا]/g,'ا')               // توحيد أشكال الألف
    .replace(/ى/g,'ي')                    // الألف المقصورة → ياء
    .replace(/ة/g,'ه')                    // تاء مربوطة → هاء
    .replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .toLowerCase();
}

/* ── مسافة Levenshtein (عدد التعديلات: إضافة/حذف/تبديل حرف) بين نصين ── */
function _levenshteinDistance(a, b){
  if(a===b) return 0;
  var al=a.length, bl=b.length;
  if(al===0) return bl;
  if(bl===0) return al;
  var prev = new Array(bl+1);
  for(var j=0;j<=bl;j++) prev[j]=j;
  for(var i=1;i<=al;i++){
    var cur=[i];
    for(var j2=1;j2<=bl;j2++){
      var cost = a[i-1]===b[j2-1] ? 0 : 1;
      cur[j2] = Math.min(prev[j2]+1, cur[j2-1]+1, prev[j2-1]+cost);
    }
    prev = cur;
  }
  return prev[bl];
}

/* ── هل اسمين للحي قريبين بدرجة كافية لاعتبارهم نفس الحي؟ (فرق حرف أو مسافة واحدة بسيطة) ──
   نسمح بمسافة تعديل أكبر كلما طال الاسم، لكن نظل متحفظين لتفادي دمج أحياء مختلفة فعلاً */
function _areAreasSimilar(nameA, nameB){
  var na=_normalizeAreaName(nameA), nb=_normalizeAreaName(nameB);
  if(!na || !nb) return false;
  if(na===nb) return true;
  var maxLen = Math.max(na.length, nb.length);
  var dist = _levenshteinDistance(na, nb);
  // أسماء قصيرة (≤4 حروف): لازم تطابق تام أو فرق حرف واحد فقط لتفادي دمج أحياء قصيرة مختلفة
  if(maxLen<=4) return dist<=1;
  if(maxLen<=8) return dist<=1;
  return dist<=2; // أسماء طويلة: تسمح بفرق حرفين (مثلاً سقطة أو زيادة حرف وسط الاسم)
}

/* ── تجميع قائمة أسماء أحياء حرة (من إعلانات فعلية) إلى مجموعات منطقية ──
   يُرجع Map: الاسم الخام → الاسم الكنسي (الأكثر تكراراً بين المتشابهين) — يُستخدم في بناء فلتر موحّد للمنطقة */
function groupSimilarAreaNames(rawNames){
  var counts = {};
  rawNames.forEach(function(n){
    if(!n) return;
    var t = n.trim();
    if(!t) return;
    counts[t] = (counts[t]||0) + 1;
  });
  var uniqueNames = Object.keys(counts);
  var clusters = []; // كل عنصر: {canonical, members:[name,...]}
  uniqueNames.forEach(function(name){
    var matched = null;
    for(var i=0;i<clusters.length;i++){
      // قارن بأي عضو من المجموعة، مش بس الكنسي، لتفادي "انجراف" التطابق التراكمي
      if(clusters[i].members.some(function(m){ return _areAreasSimilar(name, m); })){
        matched = clusters[i]; break;
      }
    }
    if(matched){
      matched.members.push(name);
      // الاسم الكنسي = الأكثر تكراراً بين أعضاء المجموعة
      if(counts[name] > counts[matched.canonical]) matched.canonical = name;
    } else {
      clusters.push({canonical: name, members: [name]});
    }
  });
  var nameToCanonical = {};
  clusters.forEach(function(c){
    c.members.forEach(function(m){ nameToCanonical[m] = c.canonical; });
  });
  return nameToCanonical;
}
async function saveSettingsToSB(s){
  try{
    var keys = Object.keys(s);
    var batch = _db.batch();
    keys.forEach(function(k){
      var ref = _db.collection('settings').doc(k);
      batch.set(ref, {key:k, value: JSON.stringify(s[k])}, {merge:true});
    });
    await batch.commit();
  } catch(e){ console.error('saveSettingsToSB error:', e.message); }
}
/* ── حفظ الإعدادات في الـ cache و Firebase ── */
function _saveSettingsCore(s){
  _settingsCache = s;
  try{ localStorage.setItem('fares_settings_cache', JSON.stringify(s)); }catch(e){}
  saveSettingsToSB(s);
}

/* ════════ OTP SYSTEM ════════ */
/* ════════ LOGIN STARS ════════ */
(function(){
  var container = document.getElementById('otp-stars-bg');
  if(!container) return;
  for(var i=0;i<60;i++){
    var s = document.createElement('div');
    s.className = 'otp-star';
    s.style.cssText = 'left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;--d:'+(2+Math.random()*4)+'s;--delay:'+(Math.random()*4)+'s;opacity:'+(Math.random()*.5+.1);
    container.appendChild(s);
  }
})();

function getSavedPhones(){
  try{ return JSON.parse(localStorage.getItem('fares_saved_phones')||'[]'); }catch(e){return [];}
}
function savePhone(phone){
  var phones = getSavedPhones();
  phones = phones.filter(p=>p!==phone); // ازل لو موجود
  phones.unshift(phone); // حطه في الأول
  phones = phones.slice(0,3); // احتفظ بآخر 3 بس
  localStorage.setItem('fares_saved_phones', JSON.stringify(phones));
}
function loadSavedPhones(){
  var phones = getSavedPhones();
  var wrap = document.getElementById('saved-phones-wrap');
  var list = document.getElementById('saved-phones-list');
  if(!phones.length){ wrap.style.display='none'; return; }
  wrap.style.display='block';
  list.innerHTML = phones.map(function(p){
    var label = p === '01040986955' ? p + ' 👑' : p;
    return '<button class="saved-phone-btn" onclick="selectSavedPhone(\''+p+'\')">'+
      '<span>'+label+'</span><span style="color:#8a95a8;font-size:11px">اختر</span>'+
    '</button>';
  }).join('');
}
function selectSavedPhone(phone){
  document.getElementById('otp-phone').value = phone;
  var pwInp = document.getElementById('otp-password');
  if(pwInp) { pwInp.focus(); pwInp.value=''; }
}
function forgotPasswordWhatsApp(){
  var phone = (document.getElementById('otp-phone').value || '').trim();
  var msg = phone
    ? 'مرحباً، نسيت كلمة المرور الخاصة بحسابي على منصة ديار. رقمي: ' + phone
    : 'مرحباً، نسيت كلمة المرور الخاصة بحسابي على منصة ديار.';
  var url = 'https://wa.me/' + ADMIN_PHONE + '?text=' + encodeURIComponent(_waClean(msg));
  window.open(url, '_blank');
}

async function loginWithPhone(){
  var phoneRaw = document.getElementById('otp-phone').value.trim();
  var phone = _normPhone(phoneRaw);
  var password = document.getElementById('otp-password') ? document.getElementById('otp-password').value.trim() : '';
  if(!phone){ toast('⚠️ اكتب رقم الموبايل الأول'); return; }
  if(!/^(010|011|012|015)\d{8}$/.test(phone)){
    toast('⚠️ رقم غير صحيح: لازم يبدأ بـ 010 أو 011 أو 012 أو 015 ويكون 11 رقم (مثال: 01012345678)'); return;
  }
  if(!password || password.length < 4){
    toast('⚠️ أدخل كلمة مرور (4 أحرف على الأقل)'); return;
  }
  var isAdmin = (phone === ADMIN_NUMBER);
  if(isAdmin){
    // استخدم كلمة السر من الإعدادات (متسقة مع adminLogin)
    var _s = loadSettings();
    var _storedAdminPass = _s.adminPass || '';
    var _srvOk2 = await _serverAdminCheck(password);
    var _adminOk;
    if(_srvOk2 === null){
      if(!_storedAdminPass){ toast('⚠️ مفيش باسورد أدمن متسجل — ادخل من لوحة الأدمن وحدده'); return; }
      _adminOk = await verifyPassword(password, _storedAdminPass);
    } else {
      _adminOk = _srvOk2;
    }
    if(!_adminOk){
      toast('⚠️ كلمة السر غير صحيحة'); return;
    }
  }

  // ── فحص: هل هذا الرقم مسجّل كحساب أدمن فرعي؟ ──
  // لو كان، يدخل مباشرة لوحته الخاصة بدل الشاشة الرئيسية العادية
  if(!isAdmin){
    var _subList = await loadSubAdminsAsync();
    var _sa = _subList.find(function(s){ return s.phone === phone; });
    if(_sa){
      var _saRes = await verifyPasswordDetailed(password, _sa.password);
      if(!_saRes.ok){
        toast('❌ كلمة المرور غير صحيحة لهذا الرقم'); return;
      }
      if(_saRes.needsUpgrade){
        try{
          _sa.password = await hashPassword(password);
          var _saUpgraded = _subList.map(function(x){ return x.phone === _sa.phone ? _sa : x; });
          if(typeof saveSubAdmins === 'function') saveSubAdmins(_saUpgraded);
        }catch(e){ console.error('sub-admin password upgrade failed:', e && e.message); }
      }
      await _mintSubAdminToken(phone, password);
      currentUser = {
        phone: phone,
        isAdmin: true,
        isSubAdmin: true,
        adminPermissions: _sa.permissions || []
      };
      localStorage.setItem('fares_current_user', JSON.stringify(currentUser));
      savePhone(phone);
      var _otpElSA = document.getElementById('otp-overlay'); if(_otpElSA) _otpElSA.style.display='none';
      show('admin-overlay');
      _doAdminEnter(false);
      if(typeof renderBottomNav==='function') renderBottomNav();
      toast('👑 مرحباً '+phone+' — دخول كأدمن فرعي');
      startRealtimeSync();
      return;
    }
  }

  // تحقق من كلمة السر للمستخدمين العاديين
  // جيب أحدث بيانات المستخدمين من Supabase (مهم للتحقق من الحظر)
  var existingUser = null;
  if(!isAdmin){
    // ✅ قراءة مستخدم واحد بالمعرف — بدل تنزيل كل المستخدمين على جهاز المستخدم
    try{ existingUser = await fetchUserByPhone(phone); }catch(e){}
  }
  var users = loadUsers();

  // Fix 3: فحص المستخدم المحظور قبل أي شيء آخر
  if(existingUser && existingUser.blocked && !isAdmin){
    toast('🚫 حسابك محظور — تواصل مع الإدارة');
    return;
  }

  if(existingUser && !isAdmin){
    // مستخدم موجود - تحقق من كلمة السر (PBKDF2 + ترقية تلقائية للهاش القديم)
    var _pwRes = await verifyPasswordDetailed(password, existingUser.password);
    if(existingUser.password && !_pwRes.ok){
      toast('❌ كلمة المرور غير صحيحة لهذا الرقم'); return;
    }
    if(!existingUser.password || (_pwRes.ok && _pwRes.needsUpgrade)){
      try{
        existingUser.password = await hashPassword(password);
        _upsertUserCache(existingUser);
        saveUserToSB(existingUser);
      }catch(e){ console.error('password upgrade failed:', e && e.message); }
    }
    // ✅ FIX: أخفِ hint المستخدم الجديد لأن هذا مستخدم موجود
    var _hint = document.getElementById('otp-new-user-hint');
    if(_hint) _hint.style.display = 'none';
  } else if(!existingUser && !isAdmin){
    // ✅ FIX: مستخدم جديد — أظهر hint ليعرف أن كلمة السر ستُحفظ
    var _hintNew = document.getElementById('otp-new-user-hint');
    if(_hintNew) _hintNew.style.display = 'block';
    // سجّله مع كلمة السر hashed
    var hashedPw = await hashPassword(password);
    var newUser = {phone, password: hashedPw, blocked:false, joinedAt:new Date().toISOString()};
    _upsertUserCache(newUser);
    saveUserToSB(newUser);
  }

  savePhone(phone);
  currentUser = {phone, isAdmin};
  localStorage.setItem('fares_current_user', JSON.stringify(currentUser));
  osIdentifyUser(phone, (loadBrokerProfile()||{}).accountType);
  // مسح بيانات أي حساب قديم مختلف فوراً قبل أي عرض
  var _oldP=loadBrokerProfile();
  if(_oldP && _oldP.linkedPhone && _oldP.linkedPhone!==phone){
    localStorage.removeItem('fares_broker_profile');
  }
  // مسح الـ favs والـ recently viewed المرتبطة بالحساب القديم
  var _prevUser = null;
  try{ _prevUser = sessionStorage.getItem('fares_prev_user') || null; }catch(e){}
  if(_prevUser && _prevUser !== phone){
    localStorage.removeItem('fares_favs_'+_prevUser);
    localStorage.removeItem('fares_recently_viewed_'+_prevUser);
  }
  sessionStorage.setItem('fares_prev_user', phone);
  var _otpEl=document.getElementById('otp-overlay'); if(_otpEl) _otpEl.style.display='none';
  updateUserBadge();
  if(typeof renderBottomNav==='function') renderBottomNav();
  // ✅ لو دخل الصفحة عن طريق لينك تقييم قبل ما يسجل دخول، افتحها له فوراً دلوقتي
  if(window._pendingRateBrokerPhone){
    var _prb = window._pendingRateBrokerPhone;
    window._pendingRateBrokerPhone = null;
    setTimeout(function(){ openRateBrokerPage(_prb); }, 400);
  }
  // عرض الإعلانات من الـ cache المحفوظ فوراً (بعد مسح البيانات القديمة)
  updateMyAdsCard();
  updateBrokerHomeCard();
  if('Notification' in window && Notification.permission === 'default'){
    Notification.requestPermission();
  }
  if(!isAdmin){
    // استعادة الملف الشخصي والإعلانات معاً من Supabase
    restoreUserSession(phone);
  }
  if(isAdmin){
    var _fabEl=document.getElementById('admin-fab'); if(_fabEl) _fabEl.style.display='flex';
    toast('🎉 مرحباً بك يا أدمن!');
    setTimeout(()=>openAdmin(),600);
  } else {
    toast('🎉 تم الدخول بنجاح');
    // ربط المساعد الذكي بالحساب الجديد
    if(typeof aiOnLogin === 'function') aiOnLogin(phone);
  }
  startRealtimeSync();
}

/* ════════ RESTORE SESSION ════════ */
/* تُستدعى بعد الدخول — تستعيد الملف الشخصي والإعلانات معاً من Firebase */
async function restoreUserSession(phone){
  // 1. استعادة الملف الشخصي
  await restoreUserProfile(phone);
  // 2. تحميل المفضلة والـ Recently Viewed من Firestore
  _favsCache = null; _rvCache = null; // أعد تهيئة الـ cache
  Promise.all([
    loadFavsFromDB(phone),
    loadRecentlyViewedFromDB(phone)
  ]).catch(function(){});
  // 3. تحديث الإعلانات من Firebase وعرضها فوراً
  try{
    await loadDBAsync(true); // forceRefresh = true
    updateMyAdsCard();
    updateBrokerHomeCard();
    // لو صفحة "إعلاناتي" مفتوحة — حدّثها
    var _ms = document.getElementById('s-myads');
    if(_ms && _ms.classList.contains('active')) _doRenderMyAds();
  } catch(e){
    // الـ cache الموجود كافٍ كـ fallback
    updateMyAdsCard();
  }
}





async function restoreUserProfile(phone){
  try{
    // ✅ مستخدم واحد بالمعرف (مفيش استعلام على كل المستخدمين)
    var row = await fetchUserByPhone(phone);
    if(row){
      // استعادة بيانات السمسار/المالك
      if(row.profile_name){
        var profile = {
          name: row.profile_name,
          phone: row.profile_phone || phone,
          accountType: row.profile_type || '',
          photo: row.profile_photo || '',
          linkedPhone: phone,
          verified: row.verified || false
        };
        _saveBrokerProfileLocal(profile); // ✅ محلي فقط — البيانات قادمة من Firebase أصلاً
        updateBrokerHomeCard();
        if(typeof renderBottomNav==='function') renderBottomNav(); // ✅ يمنع ظهور شريط الزائر القديم لحظياً عند إعادة فتح التطبيق
        toast('👋 مرحباً ' + profile.name + '!');
      } else {
        var existingProfile = loadBrokerProfile();
        // حدّث الـ verified status على الأقل
        if(existingProfile && existingProfile.linkedPhone === phone){
          existingProfile.verified = row.verified || false;
          _saveBrokerProfileLocal(existingProfile);
          updateBrokerHomeCard();
          if(typeof renderBottomNav==='function') renderBottomNav();
        }
      }
    } else {
      var existingLocal = loadBrokerProfile();
      if(existingLocal && existingLocal.linkedPhone === phone){
        updateBrokerHomeCard();
        if(typeof renderBottomNav==='function') renderBottomNav();
      }
    }
  } catch(e){
    var existingFallback = loadBrokerProfile();
    if(existingFallback && existingFallback.linkedPhone === phone){
      updateBrokerHomeCard();
      if(typeof renderBottomNav==='function') renderBottomNav();
    }
  }
}
function sendOTP(){ loginWithPhone(); }
function verifyOTP(){}
function digitInput(){}
function digitBack(){}
function skipLogin(){
  toast('⚠️ يجب تسجيل الدخول أولاً');
}
function backToPhone(){
  /* otp-step1/otp-step2 removed — single-step login UI */
  var _s2=document.getElementById('otp-step2');if(_s2)_s2.classList.remove('active');
  var _s1=document.getElementById('otp-step1');if(_s1)_s1.classList.add('active');
  /* fallback: just clear the password field */
  var pw=document.getElementById('otp-password');
  if(pw){ pw.value=''; pw.focus(); }
}
function updateUserBadge(){
  // badge removed
}
function showUserMenu(){
  if(currentUser&&currentUser.isAdmin){openAdmin();return;}
  showConfirmModal({
    icon:'🚪', title:'تسجيل الخروج',
    msg:'هل تريد الخروج من حسابك الحالي؟',
    okText:'خروج', cancelText:'إلغاء',
    okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'
  }).then(function(r){ if(!r) return;
    // احتفظ بكل البيانات غير المرتبطة بالجلسة
    var savedPhones   = localStorage.getItem('fares_saved_phones');
    var savedDb       = localStorage.getItem('fares_db_cache');
    var savedViews    = localStorage.getItem('fares_views');
    var savedSettings = localStorage.getItem('fares_settings_cache');
    var savedUsers    = localStorage.getItem('fares_users_cache');
    localStorage.clear();
    if(savedPhones)   localStorage.setItem('fares_saved_phones',   savedPhones);
    if(savedDb)       localStorage.setItem('fares_db_cache',       savedDb);
    if(savedViews)    localStorage.setItem('fares_views',          savedViews);
    if(savedSettings) localStorage.setItem('fares_settings_cache', savedSettings);
    if(savedUsers)    localStorage.setItem('fares_users_cache',     savedUsers);
    currentUser = null;
    osLogoutUser();
    clearUploadedMedia();
    _usersCache = null;
    _settingsCache = null;
    _favsCache = null;
    _rvCache = null;
    // أوقف المزامنة التلقائية عند تسجيل الخروج
    if(_realtimeInterval){ clearInterval(_realtimeInterval); _realtimeInterval = null; }
    // _dbCache و _dbCacheTime يبقيان لتسريع الدخول التالي
    var _afb=document.getElementById('admin-fab'); if(_afb) _afb.style.display='none';
    document.getElementById('broker-home-card').style.display='none';
    document.getElementById('visitor-choices').style.display='block';
    var _oto=document.getElementById('otp-overlay'); if(_oto) _oto.style.display='flex';
    loadSavedPhones();
    updateBrokerHomeCard();
    if(typeof aiOnLogout === 'function') aiOnLogout();
    toast('👋 تم تسجيل الخروج بأمان');
    go('home');
  });
}

/* ════════ FEATURED TOGGLE ════════ */
function toggleFeaturedOption(){
  featuredEnabled = !featuredEnabled;
  var sw = document.getElementById('featured-toggle-sw');
  var box = document.getElementById('featured-payment-box');
  sw.classList.toggle('on', featuredEnabled);
  box.style.display = featuredEnabled ? 'block' : 'none';
  if(featuredEnabled) updateFormFeaturedPrices();
}

function updateFormFeaturedPrices(){
  var s = loadSettings();
  var price  = s.featuredPrice || '50';
  var wallet = s.vodafoneNum   || '01005581620';
  ['form-feat-price-hint','form-feat-price-sub','form-feat-price-pill'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.textContent=price;
  });
  var fw=document.getElementById('form-feat-wallet'); if(fw) fw.textContent=wallet;
}

function sendFeaturedRequest(){
  var settings = loadSettings();
  var waNum = (settings.adminWa||ADMIN_NUMBER).replace(/^0/,'20');
  var price = settings.featuredPrice || '50';
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var dl={sale:'تمليك',rent:'إيجار'};
  var name    = document.getElementById('owner-name').value.trim() || '—';
  var phone   = document.getElementById('phone').value.trim() || '—';
  var region  = document.getElementById('region').value || '—';
  var adPrice = document.getElementById('price').value;
  var size    = document.getElementById('size').value;
  var desc    = document.getElementById('desc').value.trim();
  var rentType = dealType==='rent'&&(propType==='apt'||propType==='house'||propType==='chalet') ? document.getElementById('rentType').value : '';
  var msg = '⭐ *طلب تمييز إعلان*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '👤 *المعلن:* '  + name + '\n';
  msg += '📞 *الواتساب:* ' + phone + '\n';
  msg += '🏠 *النوع:* '   + (pl[propType]||propType||'—') + ' — ' + (dl[dealType]||'—') + (rentType?' ('+rentType+')':'') + '\n';
  msg += '📍 *المنطقة:* ' + region + '\n';
  if(adPrice) msg += '💰 *السعر:* ' + Number(adPrice).toLocaleString('ar-EG') + ' ج.م\n';
  if(size)    msg += ((propType==='apt'||propType==='house'||propType==='chalet')?'🛏 *الغرف:* ':'📐 *المساحة:* ') + size + ((propType!=='apt'&&propType!=='house'&&propType!=='chalet')?' م²':'') + '\n';
  if(nearSea) msg += '🌊 *قرب البحر:* ' + nearSea + '\n';
  if(finishVal) msg += '🎨 *التشطيب:* ' + finishVal + '\n';
  if(desc)    msg += '📝 ' + desc + '\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '💳 *تم تحويل ' + price + ' ج.م فودافون كاش*\n';
  msg += 'رجاء تمييز الإعلان بالإطار الذهبي ⭐🙏';
  window.open('https://wa.me/'+waNum+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}

/* ════════ HELPERS ════════ */
/* ════════ CLOSE ALL OVERLAYS ════════ */
/* يُستدعى قبل كل تنقل لضمان عدم تداخل المودالات مع الصفحات */
var _scrollLockCount = 0; // عداد حالات تأمين الـ scroll
function _lockScroll(){
  _scrollLockCount++;
  document.body.style.overflow = 'hidden';
}
function _unlockScroll(){
  _scrollLockCount = Math.max(0, _scrollLockCount - 1);
  if(_scrollLockCount === 0) document.body.style.overflow = '';
}
function _forceUnlockScroll(){
  _scrollLockCount = 0;
  document.body.style.overflow = '';
}

function _closeAllModals(){
  // إغلاق مودال تفاصيل العقار
  var pm = document.getElementById('prop-modal-overlay');
  if(pm && pm.classList.contains('open')){
    pm.classList.remove('open');
    pm.style.pointerEvents = 'none'; // فوراً — بدون انتظار الـ animation
    setTimeout(function(){ if(pm){ pm.style.display='none'; pm.style.pointerEvents=''; } }, 300);
  }
  // إغلاق مودال إعلانات السمسار
  var bm = document.getElementById('broker-ads-overlay');
  if(bm && bm.classList.contains('open')){
    bm.classList.remove('open');
    bm.style.pointerEvents = 'none'; // فوراً — بدون انتظار الـ animation
    setTimeout(function(){ if(bm){ bm.style.display='none'; bm.style.pointerEvents=''; } }, 300);
  }
  // إغلاق verify card (داخل s-home — لكن نضمن إغلاقه صراحةً)
  var vc = document.getElementById('verify-card-overlay');
  if(vc) vc.style.display = 'none';
  // فك تأمين الـ scroll بالكامل
  _forceUnlockScroll();
}

function go(id, _afterScreenSwitch){
  // ✅ الأدمن (رئيسي أو فرعي): لوحة التحكم هي "الرئيسية" بالنسبة له — أي محاولة توجّه لـ home تفتح لوحة التحكم بدلاً من الصفحة الرئيسية العادية
  if(id==='home' && currentUser && currentUser.isAdmin){
    openAdmin();
    return;
  }
  // ✅ تسجيل السمسار/المالك شغال من أي متصفح — التثبيت بقى تحسين اختياري مش شرط
  _homeBrowseMode = false; // أي تنقّل عادي عبر go() يلغي وضع "تصفح" المؤقت للسمسار/المالك
  // صفحات تحتاج تسجيل دخول — نتحقق أولاً قبل أي حاجة
  var authRequired=['add','myads','favs','register','account'];
  if(authRequired.indexOf(id)!==-1 && !currentUser){
    /* ❌ اتشال توست «سجّل دخولك أولاً» — الشاشة بتفتح على طول */
    document.getElementById('otp-overlay').style.display='flex';
    loadSavedPhones();
    return;
  }
  // إغلاق أي مودال مفتوح بعد التحقق من الصلاحية
  _closeAllModals();
  // استخدام requestAnimationFrame لتجنب layout thrashing
  requestAnimationFrame(function(){
    // تحديد الـ screen الفعلي — السمسار/المالك يروح broker-account بدل account
    var _resolvedId = id;
    if(id==='account'){
      var _bpCheck = loadBrokerProfile();
      var _isBrokerUser = _bpCheck && currentUser && (_bpCheck.linkedPhone===currentUser.phone||_bpCheck.phone===currentUser.phone);
      if(_isBrokerUser) _resolvedId = 'broker-account';
    }
    var _targetEl = document.getElementById('s-'+_resolvedId);
    var _prevScreen = document.querySelector('.screen.active');
    // انتقال سلس: نطفّي الشاشة الحالية بسرعة ثم نظهر الجديدة، بدل القطع الفجائي
    function _finishScreenSwitch(){
      document.querySelectorAll('.screen').forEach(s=>{ s.classList.remove('active'); s.classList.remove('screen-out'); });
      if(_targetEl) _targetEl.classList.add('active');
      _currentScreenId = _resolvedId;
      _updateThemeColorMeta(_currentThemeMode, _resolvedId);
      if(_resolvedId==='home'){ resetForm(); updateBrokerHomeCard(); updateMyAdsCard(); updateFavsCard(); renderFeaturedAds(); }
      if(_resolvedId==='add')  { updateFormFeaturedPrices(); fillAddFormFromProfile(); }
      if(id==='register') loadRegisterForm();
      if(id==='account'){
        if(_resolvedId==='broker-account') loadBrokerAccountScreen();
        else loadAccountScreen();
      }
      if(id==='myads') renderMyAds();
      if(id==='favs') renderFavs();
      // إخفاء الهيدر في كل الصفحات ما عدا home
      var hdr = document.getElementById('header-tap');
      if(hdr) hdr.style.display = (_resolvedId==='home') ? '' : 'none';
      window.scrollTo({top:0,behavior:'instant'});
      // مزامنة أيقونة الشريط السفلي فورًا لحظة اكتمال التبديل الفعلي للشاشة
      // (بدل الاعتماد على تايمر مستقل ممكن يسبق أو يتأخر عن التبديل الحقيقي)
      if(typeof window._syncBottomNavActive === 'function') window._syncBottomNavActive();
      if(typeof _afterScreenSwitch === 'function'){ _afterScreenSwitch(); _afterScreenSwitch = null; }
    }
    if(_prevScreen && _prevScreen !== _targetEl){
      _prevScreen.classList.remove('active');
      _prevScreen.classList.add('screen-out');
      setTimeout(_finishScreenSwitch, 65);
    } else {
      _finishScreenSwitch();
    }
  });

  // ── حفظ الصفحة الحالية لاستعادتها عند العودة من الخلفية ──
  // نستثني 'success' لأنها شاشة مؤقتة لا يجب الرجوع إليها
  // تحديد الـ id الفعلي للحفظ (broker-account بدل account للسمسار/المالك)
  var _savedId = id;
  if(id==='account'){
    var _bp2 = loadBrokerProfile();
    if(_bp2 && currentUser && (_bp2.linkedPhone===currentUser.phone||_bp2.phone===currentUser.phone))
      _savedId = 'broker-account';
  }
  if(_savedId !== 'success'){
    try { sessionStorage.setItem('_diyar_last_screen', _savedId); } catch(e){}
  }

  // ── دفع state في History API لتفعيل زر الرجوع الفيزيائي ──
  if(_savedId !== 'success'){
    try {
      var currentState = window.history.state;
      if(!currentState || currentState.screen !== _savedId){
        window.history.pushState({ screen: _savedId }, '', window.location.pathname);
      }
    } catch(e){}
  }
}
function toast(msg){
  var t=document.getElementById('toast-el');
  if(!t){ console.warn('[toast]',msg); return; }
  t.textContent=msg; t.classList.add('show');
  clearTimeout(t._t); t._t=setTimeout(function(){ t.classList.remove('show'); },3200);
}
function hide(id){var e=document.getElementById(id);if(e)e.classList.add('hidden');}
function show(id){var e=document.getElementById(id);if(e)e.classList.remove('hidden');}

/* ════════ LISTINGS ════════ */
var _currentListingsCat = '';
var _listingsSource = 'home'; // تتبع الصفحة التي جاء منها المستخدم لتشغيل زر الرجوع الصحيح
async function showListings(cat, source){
  _currentListingsCat = cat;
  _listingsSource = source || 'home';
  try {
    sessionStorage.setItem('_diyar_listings_cat', cat || '');
    sessionStorage.setItem('_diyar_listings_source', _listingsSource);
  } catch(e){}
  go('listings');
  // تحديث زر الرجوع ليعود للصفحة الصحيحة
  var backBtn = document.querySelector('#s-listings .back-btn');
  if(backBtn){
    var srcLabels = {tourist:'المصيف ⛱️', resident:'الإقامة 🏡', home:'الرئيسية 🏠'};
    backBtn.textContent = '← ' + (srcLabels[_listingsSource] || 'رجوع');
    backBtn.onclick = function(){ go(_listingsSource); };
  }
  currentFilter='الكل';
  document.getElementById('listings-title').textContent = getCatLabel(cat);

  var _lg = document.getElementById('listings-grid');

  // ── Stale-While-Revalidate ──
  // لو في cache → اعرضه فوراً بدون skeleton
  if(_dbCache && (Date.now() - _dbCacheTime) < 300000){ // 5 دقايق
    renderListings(cat);
    // حدّث في الخلفية بصمت (لو الـ cache عمره أكتر من 30 ثانية)
    if((Date.now() - _dbCacheTime) > 30000){
      loadDBAsync().then(function(){
        renderListings(cat);
      }).catch(function(){});
    }
    return;
  }

  // مفيش cache → skeleton + fetch
  if(_lg) _lg.innerHTML = buildSkeletonCards(5);
  var _fetchOk = false;
  try{ await loadDBAsync(); _fetchOk = true; } catch(e){ console.warn('showListings fetch error:', e.message); }
  var _localDb = loadDB();
  var _hasAny = (_localDb.approved||[]).length > 0 || (_localDb.pending||[]).length > 0;
  if(!_fetchOk && !_hasAny){
    var _lg2 = document.getElementById('listings-grid');
    if(_lg2) _lg2.innerHTML = '<div class="no-listings"><div class="nl-ico">📡</div>' +
      '<div style="font-weight:700;font-size:16px;color:#1a2744;margin-bottom:8px">تعذّر تحميل الإعلانات</div>' +
      '<div style="font-size:13px;color:#3d4a5c;margin-bottom:16px">تحقق من الاتصال وحاول مرة أخرى</div>' +
      '<button onclick="showListings(\'' + cat + '\',\'' + (_listingsSource||'home') + '\')" style="background:#1a2f5e;color:#fff;border:none;padding:10px 28px;border-radius:50px;font-family:Cairo,sans-serif;font-size:14px;cursor:pointer">🔄 إعادة المحاولة</button></div>';
    return;
  }
  renderListings(cat);
}
function getCatLabel(c){
  if(!c || c==='all') return 'جميع الإعلانات 🏘️';
  return {
    'يومي':'إيجار يومي 📅','أسبوعي':'إيجار أسبوعي 🗓️',
    'شهري (صيفي)':'إيجار شهري صيفي ☀️','شهري (شتوي)':'إيجار شتوي ❄️',
    'سنوي':'إيجار سنوي 🏡','تمليك':'شقق وبيوت وشاليهات تمليك 🔑',
    'أرض':'أراضي 🌍','محل':'محلات تجارية 🏪'
  }[c]||c;
}
/* ════════ بحث نصي داخل الفئة ════════ */
var _listingsQuery = '';
function _matchListingSearch(a, q){
  if(!q) return true;
  if(typeof _matchMyAdSearch === 'function' && _matchMyAdSearch(a, q)) return true;
  var nq = _normalizeArabic(q);
  var hay = _normalizeArabic([a.subRegion||'', a.region||'', a.compoundName||'', a.desc||'', a.finishVal||'',
    a.nearSea||'', a.aptFurnish||'', a.rentType||'', a.floor ? 'دور '+a.floor : '', a.price||'', a.adCode||'', a.id||''].join(' '));
  return nq.split(' ').filter(Boolean).every(function(w){ return hay.indexOf(w) !== -1; });
}
function _refreshListingsView(){
  if(_priceFilterActive) applyPriceFilter(); else renderCards(_currentListingsData, currentFilter);
}
var _lsTimer = null;
function onListingsSearch(v){
  _listingsQuery = String(v||'').trim();
  var c = document.getElementById('listings-search-clear'); if(c) c.style.display = _listingsQuery ? 'flex' : 'none';
  clearTimeout(_lsTimer);
  _lsTimer = setTimeout(_refreshListingsView, 180);
}
function clearListingsSearch(){
  var i = document.getElementById('listings-search-input'); if(i){ i.value=''; i.focus(); }
  onListingsSearch('');
}
function _resetListingsSearch(){
  _listingsQuery = '';
  var i = document.getElementById('listings-search-input'); if(i) i.value='';
  var c = document.getElementById('listings-search-clear'); if(c) c.style.display='none';
}

/* ════════ SHOP TYPE FILTER (تمليك / إيجار سنوي) ════════ */
/* فلتر خاص بقسم «محلات تجارية» بنوعين بس، مطوي افتراضيًا زي فلتر السعر */
var _shopTypeFilter = 'الكل';
function _shopDealOf(a){ return (a && a.dealType === 'sale') ? 'sale' : 'rent'; }
function _renderShopTypeChips(list){
  var box = document.getElementById('shop-type-chips');
  if(!box) return;
  box.innerHTML = '';
  var saleN = 0;
  (list || []).forEach(function(a){ if(_shopDealOf(a) === 'sale') saleN++; });
  var rentN = (list || []).length - saleN;
  var opts = [
    {v:'الكل', t:'الكل (' + (list || []).length + ')'},
    {v:'sale',  t:'تمليك (' + saleN + ')'},
    {v:'rent',  t:'إيجار سنوي (' + rentN + ')'}
  ];
  opts.forEach(function(o){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-btn shop-type-btn' + (_shopTypeFilter === o.v ? ' on' : '');
    b.textContent = o.t;
    b.onclick = function(){
      _shopTypeFilter = o.v;
      box.querySelectorAll('.shop-type-btn').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      renderCards(_currentListingsData, currentFilter);
    };
    box.appendChild(b);
  });
}
function toggleShopTypeBar(force){
  var bar = document.getElementById('shop-type-bar');
  var btn = document.getElementById('shop-type-toggle');
  if(!bar) return;
  var open = (typeof force === 'boolean') ? force : (bar.style.display === 'none' || !bar.style.display);
  bar.style.display = open ? 'block' : 'none';
  if(btn){ btn.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
}

function renderListings(cat){
  var db=loadDB(); var all=db.approved||[];
  var filtered=all.filter(function(a){
    if(!cat || cat==='all') return true;
    if(cat==='تمليك') return a.dealType==='sale'&&(a.propType==='apt'||a.propType==='house'||a.propType==='chalet');
    if(cat==='أرض')   return a.propType==='land';
    if(cat==='محل')   return a.propType==='shop';
    return a.rentType===cat;
  });
  _currentListingsData = filtered;
  _priceFilterActive = false;
  _resetListingsSearch();
  currentPropTypeFilter = 'الكل';
  /* 🏪 فلتر نوع المحل: يظهر في «محلات تجارية» فقط، ومطوي افتراضيًا */
  _shopTypeFilter = 'الكل';
  var _stTog = document.getElementById('shop-type-toggle');
  var _stBar = document.getElementById('shop-type-bar');
  if(cat === 'محل'){
    if(_stTog) _stTog.style.display = '';
    if(_stBar) _stBar.style.display = 'none';
    if(_stTog){ _stTog.classList.remove('open'); _stTog.setAttribute('aria-expanded','false'); }
    _renderShopTypeChips(filtered);
  } else {
    if(_stTog) _stTog.style.display = 'none';
    if(_stBar) _stBar.style.display = 'none';
  }
  currentSort = 'default';
  var sortBtns = document.querySelectorAll('.sort-btn');
  if(sortBtns.length){ sortBtns.forEach(b=>b.classList.remove('on')); sortBtns[0].classList.add('on'); }
  var clearBtn=document.getElementById('price-filter-clear');
  if(clearBtn) clearBtn.style.display='none';
  var _lc=document.getElementById('listings-count'); if(_lc) _lc.textContent=filtered.length?filtered.length+' إعلان متاح':'';

  // ── فلتر نوع العقار (شقة / بيت / شاليه) — يظهر فقط لو الفئة ممكن تحتوي أكتر من نوع معاً ──
  var typeFilEl=document.getElementById('listings-type-filters');
  var isMixedCat = (!cat || cat==='all' || cat==='تمليك' || ['يومي','أسبوعي','شهري (صيفي)','شهري (شتوي)','سنوي'].indexOf(cat)!==-1);
  var typeOptions=[{val:'apt',label:'🏠 شقة'},{val:'house',label:'🏡 بيت'},{val:'chalet',label:'🏖️ شاليه'}];
  var presentTypes=typeOptions.filter(function(t){return filtered.some(function(a){return a.propType===t.val;});});
  if(typeFilEl){
    typeFilEl.innerHTML='';
    if(isMixedCat && presentTypes.length>1){
      [{val:'الكل',label:'الكل'}].concat(presentTypes).forEach(function(t){
        var b=document.createElement('button');
        b.className='filter-btn type-filter-btn'+(t.val===currentPropTypeFilter?' on':'');
        b.textContent=t.label;
        b.onclick=function(){
          currentPropTypeFilter=t.val;
          typeFilEl.querySelectorAll('.type-filter-btn').forEach(x=>x.classList.remove('on'));
          b.classList.add('on');
          renderCards(filtered,currentFilter);
        };
        typeFilEl.appendChild(b);
      });
    }
  }

  var filEl=document.getElementById('listings-filters');
  filEl.innerHTML='';
  var regions=['الكل'].concat([...new Set(filtered.map(a=>a.region))]);
  regions.forEach(function(r){
    var b=document.createElement('button');
    b.className='filter-btn'+(r===currentFilter?' on':'');
    b.textContent=r;
    b.onclick=function(){
      currentFilter=r;
      currentSubregionFilter='الكل';
      filEl.querySelectorAll('.filter-btn').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');
      renderSubregionFilters(filtered, r);
      renderCards(filtered,r);
    };
    filEl.appendChild(b);
  });
  renderSubregionFilters(filtered, 'الكل');
  renderCards(filtered,'الكل');
}

/* ── فلتر الحي/المنطقة داخل "مدينة مطروح" — يجمّع الأسماء المتشابهة (فرق حرف/مسافة) في فلتر واحد
   باستخدام مطابقة تقريبية (fuzzy)، فمثلاً "العوام" و"العوامم" و"العوام " تظهر كفلتر واحد فقط ── */
function renderSubregionFilters(filtered, regionFilter){
  var box = document.getElementById('listings-subregion-filters');
  if(!box) return;
  currentSubregionFilter='الكل';
  if(regionFilter !== 'مدينة مطروح'){ box.innerHTML=''; return; }
  var inRegion = filtered.filter(function(a){ return a.region==='مدينة مطروح' && a.subRegion; });
  if(!inRegion.length){ box.innerHTML=''; return; }
  var rawNames = inRegion.map(function(a){ return a.subRegion; });
  var nameToCanonical = groupSimilarAreaNames(rawNames);
  // عدّاد الإعلانات لكل مجموعة كنسية
  var counts = {};
  inRegion.forEach(function(a){
    var canon = nameToCanonical[a.subRegion] || a.subRegion;
    counts[canon] = (counts[canon]||0) + 1;
  });
  // ✅ ترتيب ثابت (أبجدي عربي) بدل الترتيب حسب العدد — عشان ما يتغيّرش من فئة لفئة
  var canonicalNames = Object.keys(counts).sort(function(a,b){ return String(a).localeCompare(String(b), 'ar'); });
  box.innerHTML='';
  if(!canonicalNames.length) return;
  var allBtn=document.createElement('button');
  allBtn.className='filter-btn'+(currentSubregionFilter==='الكل'?' on':'');
  allBtn.textContent='كل الأحياء';
  allBtn.onclick=function(){
    currentSubregionFilter='الكل';
    box.querySelectorAll('.filter-btn').forEach(x=>x.classList.remove('on'));
    allBtn.classList.add('on');
    renderCards(filtered, regionFilter);
  };
  box.appendChild(allBtn);
  canonicalNames.forEach(function(name){
    var b=document.createElement('button');
    b.className='filter-btn';
    b.textContent='📍 '+name+' ('+counts[name]+')';
    b.onclick=function(){
      currentSubregionFilter=name;
      box.querySelectorAll('.filter-btn').forEach(x=>x.classList.remove('on'));
      b.classList.add('on');
      renderCards(filtered, regionFilter);
    };
    box.appendChild(b);
  });
}
function setSort(type, btn){
  currentSort = type;
  document.querySelectorAll('.sort-btn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  // ✅ FIX: مرر الفلتر الحالي للمنطقة بدل 'الكل'
  renderCards(_currentListingsData, currentFilter);
}

function renderCards(ads,regionFilter){
  var shown = (currentPropTypeFilter && currentPropTypeFilter!=='الكل') ? ads.filter(a=>a.propType===currentPropTypeFilter) : ads;
  /* 🏪 نوع المحل (تمليك / إيجار سنوي) */
  if(_shopTypeFilter && _shopTypeFilter!=='الكل'){ shown = shown.filter(function(a){ return _shopDealOf(a)===_shopTypeFilter; }); }
  shown = regionFilter==='الكل'?shown:shown.filter(a=>a.region===regionFilter);
  // ✅ فلتر الحي (داخل مدينة مطروح) — يطابق بالتجميع التقريبي، فلو اختار "العوام" يشمل كل الصيغ المتشابهة
  if(currentSubregionFilter && currentSubregionFilter!=='الكل'){
    shown = shown.filter(function(a){ return a.subRegion && _areAreasSimilar(a.subRegion, currentSubregionFilter); });
  }
  if(_listingsQuery){ shown = shown.filter(function(a){ return _matchListingSearch(a, _listingsQuery); }); }
  // ترتيب
  shown = shown.slice();
  if(currentSort==='default'){
    shown.sort(function(a,b){return (b.featured?1:0)-(a.featured?1:0);});
  } else if(currentSort==='new'){
    shown.sort(function(a,b){
      var ta=a.submitted_ts ? new Date(a.submitted_ts).getTime() : 0;
      var tb=b.submitted_ts ? new Date(b.submitted_ts).getTime() : 0;
      return tb-ta;
    });
  } else if(currentSort==='cheap'){
    shown.sort(function(a,b){return Number(a.price)-Number(b.price);});
  } else if(currentSort==='expensive'){
    shown.sort(function(a,b){return Number(b.price)-Number(a.price);});
  }
  var grid=document.getElementById('listings-grid');
  // ✅ عدّاد الإعلانات المتاحة يتحدّث مع كل فلتر (نوع العقار / المنطقة / البحث)
  var _lcR=document.getElementById('listings-count'); if(_lcR) _lcR.textContent=shown.length?shown.length+' إعلان متاح':'';
  if(!shown.length){
    grid.innerHTML='<div class="no-listings"><div class="nl-ico">🔍</div><div style="font-weight:700;font-size:16px;color:#1a2744;margin-bottom:8px">' + (_listingsQuery ? 'لا توجد نتائج مطابقة لبحثك' : 'لا توجد إعلانات في هذه الفئة حالياً') + '</div><div style="font-size:13px;color:#3d4a5c">كن أول من يضيف إعلان!</div></div>';
    return;
  }
  // Virtual scroll — render first 25, load more on scroll
  _vsAllAds = shown;
  _vsPage = 0;
  renderVirtualBatch(grid, true);
}

function buildAdCards(ads){
  var pe={apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'};
  return ads.map(function(a){
    var isFeatured = !!a.featured;
    var favActive = isFav(a.id);
    var isNew = false;
    try{ var t=new Date(a.submitted_ts||a.submittedAt); isNew=(Date.now()-t.getTime())<48*3600*1000 && !isNaN(t.getTime()); }catch(e){}
    var pLabel={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'}[a.propType]||'عقار';
    var safeOwnerName = escapeHTML(a.ownerName);
    var safeRegion    = escapeHTML(a.region);
    var tags=[];
    if(a.size) tags.push((a.propType==='apt'||a.propType==='house'||a.propType==='chalet')?'🛏 '+escapeHTML(_arDigits(a.size))+' غرف':'📐 '+escapeHTML(_arDigits(a.size))+' م²');
    if(a.aptArea) tags.push('📐 '+escapeHTML(_arDigits(a.aptArea))+' م²');
    if(a.nearSea) tags.push('🌊 '+escapeHTML(a.nearSea));
    if(a.floor&&a.floor!=='') tags.push('🏢 دور '+escapeHTML(_arDigits(a.floor)));
    if(a.finishVal) tags.push('🎨 '+escapeHTML(a.finishVal));
    if(a.aptFurnish) tags.push('🛋 '+escapeHTML(a.aptFurnish));
    var dealBdg=a.dealType==='sale'
      ?'<span class="nc-badge nc-sale">تمليك</span>'
      :'<span class="nc-badge nc-rent">'+(a.rentType||'إيجار')+'</span>';
    var topBadges=(isFeatured?'<span class="nc-badge nc-feat">⭐ مميز</span>':'')+(isNew?'<span class="nc-badge nc-new">✨ جديد</span>':'');
    var _firstMedia = a.photos&&a.photos.length ? a.photos[0] : null;
    var imgSrc = !_firstMedia
      ? '<span style="font-size:62px">'+(pe[a.propType]||'🏠')+'</span>'
      : '<img src="'+_firstMedia+'" alt="صورة" style="width:100%;height:100%;object-fit:cover">';
    var viewCount = getViews(a.id);
    var aid=a.id, aphone=a.phone;
    // Broker info row
    var brokerHtml='';
    if(a.ownerName){
      var bAvatar = a.brokerPhoto
        ?'<img src="'+escapeHTML(a.brokerPhoto)+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'
        :(a.brokerType==='سمسار'?'🤝':'🏠');
      // Check if broker is verified
      var _cardUsers = loadUsers();
      var _cardBrokerUser = _cardUsers.find(function(u){ return u.phone===a.phone || u.phone===a.submitterPhone; });
      var _cardIsVerified = _cardBrokerUser && _cardBrokerUser.verified;
      var _cardVerifiedBadge = _cardIsVerified
        ? '<span class="verified-badge-card">✓ موثق</span>'
        : '';
      // ✅ شارة تقييم السمسار/المالك على البطاقة — نبدأ بحالة "تحميل" مؤقتة ونملأها لاحقًا
      // من الكاش أو من Firebase (عبر _refreshCardRatingBadges) بعد ما البطاقات تترسم،
      // بدل ما نستنى كل تقييمات كل السماسرة قبل ما نعرض القائمة أصلاً.
      var _ratingPhone = a.phone || a.submitterPhone || '';
      var _cachedRating = _ratingPhone ? _brokerRatingCache[_ratingPhone] : null;
      var ratingBadgeHtml = _ratingPhone
        ? '<span class="nc-rating-badge" data-rating-phone="'+escapeHTML(_ratingPhone)+'">'+
            (_cachedRating && _cachedRating.count
              ? '⭐ '+_cachedRating.avg.toFixed(1)+' <small>('+_cachedRating.count+')</small>'
              : (_cachedRating ? '' /* اتفحص قبل كده ومفيش تقييمات — ما نعرضش حاجة */ : '<span class="nc-rating-loading"></span>'))+
          '</span>'
        : '';
      brokerHtml='<div style="display:flex;align-items:center;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid #f0ece0">'+
        '<div style="width:28px;height:28px;border-radius:50%;background:#e8e2d4;display:flex;align-items:center;justify-content:center;font-size:14px;overflow:hidden;flex-shrink:0;position:relative">'+
          bAvatar+
          (_cardIsVerified?'<div style="position:absolute;bottom:-2px;right:-2px;width:12px;height:12px;background:linear-gradient(135deg,#0ea5e9,#0284c7);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:7px;color:white;border:1.5px solid white;font-weight:900">✓</div>':'')+
        '</div>'+
        '<div style="flex:1;min-width:0">'+
          '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">'+
            '<span style="font-size:11px;color:#3d4a5c;font-weight:700">'+safeOwnerName+(a.brokerType?' · '+escapeHTML(a.brokerType):'')+'</span>'+
            _cardVerifiedBadge+
          '</div>'+
          ratingBadgeHtml+
        '</div>'+
      '</div>';
    }
    var html='<div class="nc-card'+(isFeatured?' nc-featured':'')+'" id="card-'+aid+'" onclick="openPropModal(\''+aid+'\')">';
    html+='<div class="nc-img" style="position:relative">'+imgSrc;
    html+='<div class="nc-img-top">';
    html+='<div class="nc-badges">'+dealBdg+topBadges+'</div>';
    html+='<button class="nc-fav'+(favActive?' on':'')+'" id="fav-'+aid+'" onclick="toggleFav(\''+aid+'\',event)">'+(favActive?'❤️':'🤍')+'</button>';
    html+='</div>';
    html+='<div class="nc-over">';
    html+='<div class="nc-title">'+pLabel+' في '+safeRegion+'</div>';
    html+='<div class="nc-loc">📍 '+safeRegion+' · مطروح</div>';
    html+='</div></div>';
    html+='<div class="nc-body"><div style="flex:1">';
    html+='<div class="nc-price">'+Number(a.price).toLocaleString('ar-EG')+' <small>ج.م</small></div>';
    if(a.adCode) html+='<div style="font-size:10px;color:#8a9ab8;font-weight:700;margin-top:2px;direction:rtl">كود '+escapeHTML(_arDigits(a.adCode))+'</div>';
    if(tags.length) html+='<div class="nc-tags" style="margin-top:6px">'+tags.map(function(t){return'<span class="nc-tag">'+t+'</span>';}).join('')+'</div>';
    if(viewCount>0) html+='<div style="font-size:10px;color:#8a9ab8;margin-top:5px">👁️ '+_arDigits(viewCount)+' مشاهدة</div>';
    html+=brokerHtml;
    html+='</div>';
    html+='<div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">';
    html+='<button class="nc-wa" onclick="contactOwner(\''+aphone+'\',\''+aid+'\',event)" style="width:auto;padding:10px 13px;display:flex;align-items:center;justify-content:center"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></button>';
    html+='<button class="nc-share" onclick="shareAd(\''+aid+'\',event)" style="width:auto;padding:8px 13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f0f7ff,#e0eeff);border:1.5px solid #93c5fd;border-radius:12px;cursor:pointer;transition:all .2s" title="مشاركة الإعلان"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#0077b6\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\"><circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" y1=\"13.51\" x2=\"15.42\" y2=\"17.49\"/><line x1=\"15.41\" y1=\"6.51\" x2=\"8.59\" y2=\"10.49\"/></svg></button>';
    html+='</div>';
    html+='</div></div>';
    return html;
  }).join('');
}

function recordView(id){
  var newCount = incrementViews(id);
  // تحديث عدد المشاهدات في بطاقة الإعلان لو ظاهرة
  var card = document.getElementById('card-'+id);
  if(card){
    var viewEls = card.querySelectorAll('[style*="مشاهدة"]');
    viewEls.forEach(function(el){
      if(el.textContent && el.textContent.indexOf('مشاهدة') !== -1){
        el.textContent = '👁️ '+newCount+' مشاهدة';
      }
    });
  }
  return newCount;
}
function contactOwner(phone,id,event){
  if(event) event.stopPropagation();
  var db=loadDB(); var ad=(db.approved||[]).find(function(a){ return a.id===id; });
  if(!ad){toast('⚠️ إعلان غير موجود');return;}
  var clean=(phone||'').replace(/\s/g,'').replace(/^0/,'20');
  if(!clean){ toast('⚠️ رقم التواصل غير متاح'); return; }
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var msg='مرحبا 👋\nشفت إعلانك على موقع *ديار* 🏠\n';
  msg+='📌 '+(pl[ad.propType]||'عقار')+' في '+ad.region+'\n';
  msg+='💰 '+Number(ad.price).toLocaleString('ar-EG')+' ج.م\n';
  if(ad.rentType) msg+='🗓️ '+ad.rentType+'\n';
  if(ad.adCode) msg+='🔖 كود الإعلان: #'+ad.adCode+'\n';
  msg+='هل هو متاح؟';
  window.open('https://wa.me/'+clean+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}
function callOwner(phone,event){
  if(event) event.stopPropagation();
  window.location.href='tel:'+phone;
}
function shareAd(id,event){
  if(event) event.stopPropagation();
  var db=loadDB(); var ad=(db.approved||[]).find(a=>a.id===id);
  if(!ad){toast('⚠️ إعلان غير موجود');return;}
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var txt='🏠 *ديار*\n';
  txt+=''+(pl[ad.propType]||'عقار')+' في '+ad.region+'\n';
  txt+='💰 '+Number(ad.price).toLocaleString('ar-EG')+' ج.م\n';
  if(ad.rentType) txt+='🗓️ '+ad.rentType+'\n';
  if(ad.adCode) txt+='🔖 #'+ad.adCode+'\n';
  txt+='\nتواصل مع المعلن: 📞 '+ad.phone;
  var shareUrl = window.location.origin + window.location.pathname + '?ad=' + id;
  if(navigator.share){
    navigator.share({title:'ديار — '+(({apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'})[ad.propType]||'عقار')+' في '+ad.region, text:_waClean(txt), url:shareUrl}).catch(()=>{});
  } else {
    var fullTxt = txt + '\n🔗 ' + shareUrl;
    navigator.clipboard.writeText(fullTxt).then(()=>toast('✅ تم نسخ تفاصيل الإعلان')).catch(()=>{
      window.open('https://wa.me/?text='+encodeURIComponent(_waClean(txt)),'_blank');
    });
  }
}

/* ════════ IMAGE SLIDER ════════ */
var _sliderIdx = {};
function sliderMove(id, dir, event){
  if(event) event.stopPropagation();
  var inner=document.getElementById('slider-inner-'+id);
  if(!inner) return;
  var total=inner.children.length;
  _sliderIdx[id]=(_sliderIdx[id]||0);
  _sliderIdx[id]=(_sliderIdx[id]+dir+total)%total;
  sliderApply(id,total);
}
function sliderGo(id, idx, event){
  if(event) event.stopPropagation();
  var inner=document.getElementById('slider-inner-'+id);
  if(!inner) return;
  _sliderIdx[id]=idx;
  sliderApply(id,inner.children.length);
}
function sliderApply(id,total){
  var inner=document.getElementById('slider-inner-'+id);
  var ctr=document.getElementById('slider-ctr-'+id);
  var slider=document.getElementById('slider-'+id);
  if(!inner) return;
  inner.style.transform='translateX(-'+((_sliderIdx[id]||0)*100)+'%)';
  if(ctr) ctr.textContent=(_sliderIdx[id]+1)+' / '+total;
  if(slider){
    slider.querySelectorAll('.img-slider-dot').forEach(function(d,i){
      d.classList.toggle('active',i===_sliderIdx[id]);
    });
  }
}

/* ════════ PRICE FILTER ════════ */
/* ✅ فلتر السعر مطوي افتراضيًا ورا زرار «فلتر» عشان أول كارت يظهر بدري */
function togglePriceFilterBar(force){
  var bar = document.getElementById('price-filter-bar');
  var btn = document.getElementById('price-filter-toggle');
  if(!bar) return;
  var open = (typeof force === 'boolean') ? force : (bar.style.display === 'none' || !bar.style.display);
  bar.style.display = open ? 'block' : 'none';
  if(btn){
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
}

var _priceFilterActive = false;
var _currentListingsData = [];
function applyPriceFilter(){
  var mn=parseFloat(document.getElementById('price-min').value)||0;
  var mx=parseFloat(document.getElementById('price-max').value)||Infinity;
  if(mn>mx){toast('⚠️ السعر الأدنى أكبر من الأقصى');return;}
  _priceFilterActive=true;
  togglePriceFilterBar(true);
  var clearBtn=document.getElementById('price-filter-clear');
  if(clearBtn) clearBtn.style.display='block';
  var toShow=_currentListingsData.filter(function(a){
    var p=Number(a.price||0);
    return p>=mn && p<=mx;
  });
  if(currentPropTypeFilter && currentPropTypeFilter!=='الكل'){
    toShow=toShow.filter(a=>a.propType===currentPropTypeFilter);
  }
  toShow=toShow.filter(a=>currentFilter==='الكل'||a.region===currentFilter);
  if(_listingsQuery){ toShow=toShow.filter(function(a){ return _matchListingSearch(a, _listingsQuery); }); }
  // ✅ FIX: احترام نظام الترتيب الحالي بدل تجاوزه دائماً
  toShow=toShow.slice();
  if(currentSort==='new'){
    toShow.sort(function(a,b){
      var ta=a.submitted_ts ? new Date(a.submitted_ts).getTime() : 0;
      var tb=b.submitted_ts ? new Date(b.submitted_ts).getTime() : 0;
      return tb-ta;
    });
  } else if(currentSort==='cheap'){
    toShow.sort(function(a,b){return Number(a.price)-Number(b.price);});
  } else if(currentSort==='expensive'){
    toShow.sort(function(a,b){return Number(b.price)-Number(a.price);});
  } else {
    toShow.sort(function(a,b){return (b.featured?1:0)-(a.featured?1:0);});
  }
  var grid=document.getElementById('listings-grid');
  var _lc=document.getElementById('listings-count'); if(_lc) _lc.textContent=toShow.length+' إعلان متاح';
  if(!toShow.length){
    grid.innerHTML='<div class="no-listings"><div class="nl-ico">🔍</div><div style="font-weight:700;font-size:16px;color:#1a2744;margin-bottom:8px">لا توجد إعلانات بهذا النطاق السعري</div><button onclick="clearPriceFilter()" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;padding:12px 24px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;cursor:pointer;font-size:14px;margin-top:10px">✕ مسح الفلتر</button></div>';
    return;
  }
  grid.innerHTML=buildAdCards(toShow);
  _refreshCardRatingBadges();
}
function clearPriceFilter(){
  _priceFilterActive=false;
  document.getElementById('price-min').value='';
  document.getElementById('price-max').value='';
  var clearBtn=document.getElementById('price-filter-clear');
  if(clearBtn) clearBtn.style.display='none';
  renderCards(_currentListingsData,currentFilter);
  var _lc=document.getElementById('listings-count'); if(_lc) _lc.textContent=_currentListingsData.length+' إعلان متاح';
}

/* ════════ FORM ════════ */
// ✅ يحدد أي مجموعة chips تظهر حسب نوع العقار ونوع المعاملة:
// - شاليه: مجموعة خاصة (شاطئ خاص، حمام سباحة، كومباوند أمن...) في كل الحالات (تمليك أو إيجار)
// - شقة/بيت تمليك: مجموعة sale (مياه، غاز، أسانسير...)
// - شقة/بيت إيجار: مجموعة rent (كل الخدمات بما فيها مفروشة)
function _setActiveSvcChips(){
  var rc=document.getElementById('svc-chips-rent');
  var sc=document.getElementById('svc-chips-sale');
  var cc=document.getElementById('svc-chips-chalet');
  [rc,sc,cc].forEach(function(el){ if(el){ el.style.display='none'; } });
  var active;
  if(propType==='chalet') active=cc;
  else if(dealType==='sale') active=sc;
  else active=rc;
  if(active){ active.style.display='flex'; active.style.flexWrap='wrap'; active.style.gap='8px'; }
}
function selectProp(val){
  // ✅ FIX: مسح حقول الـ input عند تغيير نوع العقار لمنع انتقال البيانات
  // نمسح فقط الحقول الخاصة بالنوع (السعر، المساحة، الوصف، الدور، المساحة الإضافية)
  // ونحتفظ باسم المالك، الهاتف، والمنطقة لأنها مشتركة
  ['price','size','apt-area','floor','desc','compound-name'].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.value = '';
  });
  // مسح عرض حقل الدور (لأن خيارات شقة وبيت مختلفة)
  var floorDisp = document.getElementById('floor-display');
  if(floorDisp){ floorDisp.textContent = 'اختر...'; floorDisp.classList.add('diyar-select-placeholder'); floorDisp.classList.remove('diyar-select-chosen'); }
  var priceHintEl = document.getElementById('price-hint');
  if(priceHintEl) priceHintEl.textContent = '';
  var rentTypeEl = document.getElementById('rentType');
  if(rentTypeEl) rentTypeEl.value = 'يومي';
  var rentTypeDisp = document.getElementById('rentType-display');
  if(rentTypeDisp){ rentTypeDisp.textContent='يومي'; rentTypeDisp.classList.remove('diyar-select-placeholder'); rentTypeDisp.classList.add('diyar-select-chosen'); }

  propType=val; dealType=''; selectedChips={}; nearSea=''; finishVal='';
  aptFurnish=''; aptPayment=''; shopPayment=''; chaletPool='';
  ['apt','house','chalet','land','shop'].forEach(v=>document.getElementById('btn-'+v).classList.toggle('on',v===val));
  ['sale','rent'].forEach(v=>document.getElementById('btn-'+v).classList.remove('on'));
  ['rest-form','rent-box','svc-box','finish-box','land-note','shop-deal-sec','deal-sec','svc-summary','finish-summary','shop-payment-row','apt-sale-extras','apt-area-wrap','compound-row','chalet-pool-row','subregion-row'].forEach(id=>hide(id));
  document.querySelectorAll('.chip,.sea-btn,.finish-btn').forEach(b=>b.classList.remove('on'));
  // reset shop/apt payment btns
  ['btn-shop-sale','btn-shop-rent','btn-pay-cash','btn-pay-install',
   'btn-furn-yes','btn-furn-no','btn-apt-cash','btn-apt-install','btn-pool-yes','btn-pool-no'].forEach(function(id){
    var b=document.getElementById(id);if(b)b.classList.remove('on');
  });
  if(val==='land'){show('land-note');dealType='sale';showRest();}
  else if(val==='shop'){show('shop-deal-sec');}
  else show('deal-sec'); // apt و house و chalet بيستخدموا نفس قسم اختيار المعاملة (تمليك/إيجار)
  if(val==='chalet') show('compound-row'); // اسم الكومباوند أو البحر — خاص بالشاليهات
  // ✅ إعادة تقييم ظهور حقل الحي بعد تغيير نوع العقار (مخفي دايماً للشاليه)
  onRegionChange();
  updateStepNumbers();
  var sl=document.getElementById('size-lbl'),si=document.getElementById('size');
  if(val==='apt'||val==='house'||val==='chalet'){sl.textContent='عدد الغرف';si.placeholder='3';}
  else{sl.textContent='المساحة (م²)';si.placeholder='200';}
  // تحديث تسمية حقل "الدور" حسب النوع — شقة/شاليه: الدور داخل العمارة، بيت: عدد الأدوار
  var flbl=document.getElementById('floor-lbl');
  if(flbl) flbl.textContent = (val==='house') ? 'كام دور' : 'الدور';
  if(floorDisp) floorDisp.textContent = (val==='house') ? 'اختر عدد الأدوار...' : 'اختر الدور...';
  document.getElementById('price-lbl').textContent='السعر (ج.م)';
  var d=document.getElementById('desc');
  d.placeholder=val==='apt'?'مثلاً: شقة بإطلالة بحرية، دور ثالث...':val==='house'?'مثلاً: بيت مستقل بحديقة خاصة، دورين...':val==='chalet'?'مثلاً: شاليه بكومباوند مميز، دور أرضي بحديقة...':val==='land'?'مثلاً: أرض في موقع مميز...':'مثلاً: محل في موقع حيوي، واجهة زجاجية...';
}

function selectShopDeal(val){
  // ✅ FIX: مسح السعر عند تغيير نوع صفقة المحل
  var _shopPriceEl = document.getElementById('price');
  if(_shopPriceEl) _shopPriceEl.value = '';
  var _shopHintEl = document.getElementById('price-hint');
  if(_shopHintEl) _shopHintEl.textContent = '';
  dealType=val;
  ['btn-shop-sale','btn-shop-rent'].forEach(function(id){var b=document.getElementById(id);if(b)b.classList.toggle('on',id==='btn-shop-'+val);});
  ['shop-payment-row','svc-box','finish-box','svc-summary','finish-summary'].forEach(id=>hide(id));
  document.querySelectorAll('.chip,.finish-btn').forEach(b=>b.classList.remove('on'));
  selectedChips={}; finishVal=''; shopPayment='';
  ['btn-pay-cash','btn-pay-install'].forEach(function(id){var b=document.getElementById(id);if(b)b.classList.remove('on');});
  if(val==='sale'){
    show('shop-payment-row');
  }
  document.getElementById('price-lbl').textContent = val==='sale' ? 'سعر التمليك (ج.م)' : 'الإيجار السنوي (ج.م)';
  showRest();
}

/* shopPayment declared globally above */
function selectShopPayment(val){
  shopPayment = val;
  ['btn-pay-cash','btn-pay-install'].forEach(function(id){
    var b=document.getElementById(id);
    if(b) b.classList.toggle('on', (val==='كاش'&&id==='btn-pay-cash')||(val==='أقساط'&&id==='btn-pay-install'));
  });
}
function selectDeal(val){
  // ✅ FIX: مسح حقول السعر والخصائص عند تغيير نوع الصفقة
  ['price','size','apt-area'].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.value = '';
  });
  var priceHintEl2 = document.getElementById('price-hint');
  if(priceHintEl2) priceHintEl2.textContent = '';
  dealType=val;
  ['sale','rent'].forEach(v=>document.getElementById('btn-'+v).classList.toggle('on',v===val));
  ['svc-box','finish-box','rent-box','svc-summary','finish-summary','apt-sale-extras','apt-area-wrap'].forEach(id=>hide(id));
  document.querySelectorAll('.chip,.finish-btn').forEach(b=>b.classList.remove('on'));
  selectedChips={}; finishVal=''; aptFurnish=''; aptPayment='';
  ['btn-furn-yes','btn-furn-no','btn-apt-cash','btn-apt-install'].forEach(function(id){var b=document.getElementById(id);if(b)b.classList.remove('on');});
  if(val==='rent') show('rent-box');
  if(propType==='chalet'){
    // الشاليه: الخدمات (chips) ظاهرة دايماً (تمليك أو إيجار) بمجموعتها الخاصة
    // التشطيب يظهر فقط عند التمليك — غير مهم في سياق الإيجار اليومي/الأسبوعي/الموسمي
    show('svc-box'); _setActiveSvcChips();
    if(val==='sale'){ show('finish-box'); show('apt-sale-extras'); show('apt-area-wrap'); }
  } else if(val==='sale'&&(propType==='apt'||propType==='house')){
    show('svc-box'); show('finish-box'); show('apt-sale-extras'); show('apt-area-wrap');
    _setActiveSvcChips();
  } else if(val==='rent'&&(propType==='apt'||propType==='house')){
    // عند الإيجار: تظهر الخدمات فقط لو نوع الإيجار شتوي/سنوي (تُحسم في onRentTypeChange)
    _setActiveSvcChips();
  }
  showRest();
}
function onRentTypeChange(){
  var rt=document.getElementById('rentType').value;
  if(propType==='chalet'){
    // الشاليه: الخدمات ظاهرة دايماً بغض النظر عن نوع الإيجار — مفيش تشطيب في سياق الإيجار
    show('svc-box'); hide('finish-box'); hide('finish-summary');
    _setActiveSvcChips();
  } else {
    ['svc-box','finish-box','svc-summary','finish-summary'].forEach(id=>hide(id));
    document.querySelectorAll('.chip,.finish-btn').forEach(b=>b.classList.remove('on'));
    selectedChips={}; finishVal='';
    if((propType==='apt'||propType==='house')&&(rt==='شهري (شتوي)'||rt==='سنوي')){show('svc-box');show('finish-box');_setActiveSvcChips();}
  }
  var sr=document.getElementById('sea-row');
  if(propType==='chalet'){
    sr.classList.remove('hidden'); // الشاليه: المسافة عن البحر (الصف) ثابتة دايماً مهما كان نوع الإيجار
  } else if(rt==='يومي'||rt==='أسبوعي'||rt==='شهري (صيفي)'){sr.classList.remove('hidden');}
  else{sr.classList.add('hidden');document.querySelectorAll('.sea-btn').forEach(b=>b.classList.remove('on'));nearSea='';}
  updateStepNumbers();
}
/* لما يختار "مدينة مطروح" بالذات يظهر حقل الحي/المنطقة الفرعية، غير ذلك يتخفي ويتصفّر */
function onRegionChange(){
  var region = document.getElementById('region').value;
  var row = document.getElementById('subregion-row');
  if(!row) return;
  // ✅ الحي/المنطقة بقى حقل كتابة حر، ولا يظهر أصلاً للشاليه (مش منطقي فيه)
  if(region === 'مدينة مطروح' && propType !== 'chalet'){
    row.classList.remove('hidden');
  } else {
    row.classList.add('hidden');
    var subEl = document.getElementById('subregion');
    if(subEl) subEl.value = '';
  }
}
function selectFurnish(val){
  aptFurnish=val;
  document.getElementById('btn-furn-yes').classList.toggle('on',val==='مفروشة');
  document.getElementById('btn-furn-no').classList.toggle('on',val==='غير مفروشة');
}
function selectAptPayment(val){
  aptPayment=val;
  document.getElementById('btn-apt-cash').classList.toggle('on',val==='كاش');
  document.getElementById('btn-apt-install').classList.toggle('on',val==='أقساط');
}
function showRest(){
  show('rest-form');
  document.getElementById('floor-row').classList.toggle('hidden',propType!=='apt'&&propType!=='house');
  document.getElementById('shop-area-row').classList.add('hidden'); // always hidden
  var sr=document.getElementById('sea-row');
  var seaNormal=document.getElementById('sea-options-normal');
  var seaChalet=document.getElementById('sea-options-chalet');
  if(propType==='chalet'){
    sr.classList.remove('hidden'); // الشاليه: المسافة عن البحر مهمة دايماً — تمليك أو أي نوع إيجار
    if(seaNormal) seaNormal.style.display='none';
    if(seaChalet) seaChalet.style.display='grid';
  } else {
    if(seaNormal) seaNormal.style.display='grid';
    if(seaChalet) seaChalet.style.display='none';
    if((propType==='apt'||propType==='house')&&dealType==='rent'){
      var rt=document.getElementById('rentType').value;
      sr.classList.toggle('hidden',!(rt==='يومي'||rt==='أسبوعي'||rt==='شهري (صيفي)'));
    } else sr.classList.add('hidden');
  }
  document.getElementById('chalet-pool-row').classList.toggle('hidden',propType!=='chalet');
  updateStepNumbers();
}
function updateStepNumbers(){
  var circled=['①','②','③','④','⑤','⑥','⑦'];
  var n=1; // ① نوع العقار — ثابت دايماً
  var propLbl=document.getElementById('prop-type-lbl');
  if(propLbl) propLbl.textContent=circled[n-1]+' نوع العقار';

  // ② نوع المعاملة (deal-sec أو shop-deal-sec — أيًّا منهم ظاهر)
  var dealVisible = !document.getElementById('deal-sec').classList.contains('hidden')
                  || !document.getElementById('shop-deal-sec').classList.contains('hidden');
  if(dealVisible){
    n++;
    var dl=document.getElementById('deal-sec-lbl'), sdl=document.getElementById('shop-deal-sec-lbl');
    if(dl) dl.textContent=circled[n-1]+' نوع المعاملة';
    if(sdl) sdl.textContent=circled[n-1]+' نوع المعاملة';
  }

  // نوع الإيجار (rent-box)
  var rentVisible = !document.getElementById('rent-box').classList.contains('hidden');
  if(rentVisible){
    n++;
    var rl=document.getElementById('rent-box-lbl');
    if(rl) rl.textContent=circled[n-1]+' نوع الإيجار';
  }

  // الخدمات والمرافق (svc-box)
  var hs=!document.getElementById('svc-box').classList.contains('hidden');
  if(hs){
    n++;
    document.getElementById('svc-lbl').textContent=circled[n-1]+' الخدمات والمرافق المتاحة';
  }

  // التشطيب (finish-box)
  var hf=!document.getElementById('finish-box').classList.contains('hidden');
  if(hf){
    n++;
    document.getElementById('finish-lbl').textContent=circled[n-1]+' التشطيب';
  }

  // المنطقة — آخر خطوة دايماً
  n++;
  document.getElementById('region-lbl').textContent=(circled[n-1]||n+'.')+' المنطقة في مطروح';
}
function toggleChip(el,id){
  selectedChips[id]=!selectedChips[id]; el.classList.toggle('on',!!selectedChips[id]);
  var lm={water:'مياه',gas:'غاز',elec:'كهرباء',sewage:'صرف صحي',elev:'أسانسير',park:'جراج',sec:'أمن وحراسة',seaview:'إطلالة بحر',furn:'مفروشة',ac:'تكييف',pool:'حمام سباحة',privatebeach:'شاطئ خاص',gym:'جيم',compsec:'كومباوند أمن'};
  var ch=Object.keys(selectedChips).filter(k=>selectedChips[k]).map(k=>lm[k]);
  var s=document.getElementById('svc-summary');
  if(ch.length){s.textContent='✅ '+ch.join(' · ');s.classList.remove('hidden');}else s.classList.add('hidden');
}
function selectFinish(val){
  finishVal=val;
  document.querySelectorAll('.finish-btn').forEach(b=>b.classList.remove('on'));
  document.getElementById({'سوبر لوكس':'fin-super','لوكس':'fin-lux','نص تشطيب':'fin-semi','عظم':'fin-bare'}[val]).classList.add('on');
  var s=document.getElementById('finish-summary');s.textContent='🎨 التشطيب: '+val;s.classList.remove('hidden');
}
function selectSea(el,val){
  nearSea=val;document.querySelectorAll('.sea-btn').forEach(b=>b.classList.remove('on'));el.classList.add('on');
}
function selectChaletPool(val){
  chaletPool=val;
  document.getElementById('btn-pool-yes').classList.toggle('on',val==='حمام سباحة');
  document.getElementById('btn-pool-no').classList.toggle('on',val==='بدون');
}

/* ════════ PHOTOS ════════ */
// ✅ ضغط تلقائي: الصور تُصغَّر (Canvas) لتصل تحت 10MB قبل الرفع.

var IMAGE_TARGET_SIZE = 10 * 1024 * 1024;  // 10MB — الحد المطلوب بعد الضغط

/* ── تحميل ملف صورة كـ HTMLImageElement (يدعم HEIC عبر ما يدعمه المتصفح) ── */
function _loadImageEl(file){
  return new Promise(function(resolve, reject){
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function(){ URL.revokeObjectURL(url); resolve(img); };
    img.onerror = function(){ URL.revokeObjectURL(url); reject(new Error('تعذّر قراءة الصورة')); };
    img.src = url;
  });
}

/* ── تحويل Canvas إلى Blob بجودة معيّنة (Promise wrapper) ── */
function _canvasToBlob(canvas, quality){
  return new Promise(function(resolve){
    canvas.toBlob(function(blob){ resolve(blob); }, 'image/jpeg', quality);
  });
}

/* ── ضغط صورة تدريجياً حتى تصل لحجم مستهدف (targetBytes) ──
   يبدأ بالأبعاد الأصلية وجودة 0.92، ثم يقلّل الجودة، وإذا لم يكفِ يقلّل الأبعاد أيضاً.
   يرجع Blob مضغوط (أو الملف الأصلي إذا كان أصلاً تحت الهدف أو فشل الضغط). */
async function compressImageFile(file, targetBytes){
  targetBytes = targetBytes || IMAGE_TARGET_SIZE;
  if(file.size <= targetBytes) return file; // أصلاً صغيرة كفاية

  try{
    var img = await _loadImageEl(file);
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');

    var width = img.naturalWidth || img.width;
    var height = img.naturalHeight || img.height;
    if(!width || !height) return file; // صورة فاسدة — نرجّع الأصلي بدون تعديل

    var quality = 0.92;
    var scale = 1;
    var blob = null;

    // حتى 8 محاولات: نقلل الجودة أولاً، وبعد وصولها لحد أدنى نقلل الأبعاد
    for(var attempt = 0; attempt < 8; attempt++){
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      blob = await _canvasToBlob(canvas, quality);
      if(!blob) break;
      if(blob.size <= targetBytes) break;

      if(quality > 0.5){
        quality -= 0.12; // قلّل الجودة أولاً
      } else {
        scale *= 0.75;   // بعد كذا قلّل الأبعاد الفعلية للصورة
        quality = 0.75;  // ارفع الجودة شوية بعد تصغير الأبعاد لتحسين الشكل
      }
    }

    if(!blob) return file; // فشل الضغط لأي سبب — رجّع الأصلي
    // لو لسه أكبر من الهدف رغم كل المحاولات، رجّع أفضل نتيجة وصلنا لها (أفضل من رفض الرفع بالكامل)
    return blob;
  } catch(e){
    console.warn('[compressImageFile] فشل ضغط الصورة، سيتم رفعها كما هي:', e.message);
    return file; // أي خطأ (مثلاً HEIC غير مدعوم في هذا المتصفح) → رجّع الأصلي كما هو
  }
}

async function handlePhotos(input){
  var files = Array.from(input.files);
  if(!files.length) return;

  // HEIC/HEIF من iOS — المتصفح يعرفها بـ type فارغ أو image/heic
  // نقبلها ونحاول ضغطها عبر Canvas (الـ img.onload يعالجها في أغلب المتصفحات الحديثة)
  function _isImage(f){ return f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name); }

  var incomingImages = files.filter(function(f){ return _isImage(f); });
  var unknown = files.filter(function(f){ return !_isImage(f); });
  if(unknown.length){
    toast('⚠️ تم تجاهل ' + unknown.length + ' ملف غير مدعوم (فقط صور)');
  }

  var curImages = uploadedPhotos.length;
  var remainImg = Math.max(0, MAX_IMAGES - curImages);

  if(incomingImages.length > remainImg){
    toast('⚠️ يمكن إضافة ' + remainImg + ' صورة فقط (وصلت الحد الأقصى ' + MAX_IMAGES + ')');
    incomingImages = incomingImages.slice(0, remainImg);
  }

  var MAX_IMAGE_SIZE = 50 * 1024 * 1024;   // 50MB قبل الضغط — أي ملف أكبر من ده يُرفض فوراً (حتى قبل محاولة الضغط)

  // معالجة الصور: ضغط تلقائي (Canvas) لتصل تحت 10MB إذا كانت أكبر
  for(var i=0; i<incomingImages.length; i++){
    var f = incomingImages[i];
    if(f.size > MAX_IMAGE_SIZE){
      toast('❌ الصورة كبيرة جداً (الحد 50MB): ' + (f.name || ''));
      continue;
    }
    var finalImg = f;
    if(f.size > IMAGE_TARGET_SIZE){
      toast('⏳ جاري تصغير الصورة...');
      var compressed = await compressImageFile(f, IMAGE_TARGET_SIZE);
      // حافظ على اسم الملف الأصلي حتى بعد الضغط (Blob يفقد الاسم)
      finalImg = new File([compressed], f.name || 'image.jpg', { type: compressed.type || 'image/jpeg' });
    }
    await _pushMediaFile(finalImg);
  }

  input.value = '';
}

function _pushMediaFile(file){
  return new Promise(function(resolve){
    var r = new FileReader();
    r.onload = function(e){
      // الـ push يحدث فقط بعد نجاح القراءة، حفاظاً على تطابق فهرسة uploadedPhotos مع _uploadedPhotoFiles
      _uploadedPhotoFiles.push(file);
      uploadedPhotos.push(e.target.result);
      renderPhotos();
      resolve();
    };
    r.onerror = function(){
      toast('❌ تعذّرت قراءة الملف: ' + (file.name || ''));
      resolve();
    };
    r.readAsDataURL(file);
  });
}

function renderPhotos(){
  var prev = document.getElementById('photo-previews');
  var ph = document.getElementById('photo-placeholder');
  if(!prev || !ph) return;
  prev.innerHTML = '';
  var total = uploadedPhotos.length;
  if(total){
    ph.style.display = 'none';
    prev.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%';
    uploadedPhotos.forEach(function(src, i){
      var w = document.createElement('div');
      w.className = 'photo-thumb-wrap';
      w.style.cssText = 'position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#0a1628';
      w.innerHTML = '<img src="'+src+'" style="width:100%;height:100%;object-fit:cover">' +
        '<button class="photo-del" onclick="removePhoto('+i+')" style="position:absolute;top:4px;right:4px;background:rgba(220,38,38,.85);color:white;border:none;border-radius:50%;width:22px;height:22px;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-weight:700">✕</button>';
      prev.appendChild(w);
    });
    if(uploadedPhotos.length < MAX_IMAGES){
      var a = document.createElement('div');
      a.style.cssText = 'aspect-ratio:1;border-radius:12px;border:2px dashed #c9a84c;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-size:24px;color:#c9a84c;background:#fdfaf4;gap:4px';
      a.innerHTML = '+<span style="font-size:10px;font-weight:700">إضافة</span>';
      a.onclick = function(){ document.getElementById('photo-input').click(); };
      prev.appendChild(a);
    }
  } else {
    ph.style.display = '';
    prev.style.display = 'none';
  }
  _updatePhotoCounterLabel();
}

function _updatePhotoCounterLabel(){
  var label = document.getElementById('photo-area-label');
  if(!label) return;
  var imgC = uploadedPhotos.length;
  label.textContent = '📸 صور العقار — اختياري (حتى ' + MAX_IMAGES + ' صور) · ' + imgC + '/' + MAX_IMAGES + ' صور';
}

function removePhoto(i){
  uploadedPhotos.splice(i,1);
  if(_uploadedPhotoFiles) _uploadedPhotoFiles.splice(i,1);
  renderPhotos();
}

// تُصفّر حالة الصور المرفوعة بالكامل — يجب استدعاء هذه الدالة بدل التصفير المباشر
// (uploadedPhotos=[]) في أي نقطة تُنهي جلسة النموذج (نشر ناجح، تسجيل خروج، إلغاء)
function clearUploadedMedia(){
  uploadedPhotos = [];
  _uploadedPhotoFiles = [];
}


function buildSkeletonCards(count){
  var html = '<div class="shimmer-wrap">';
  for(var i=0;i<(count||4);i++){
    html += '<div class="sk-card">'+
      '<div class="sk-img skeleton"></div>'+
      '<div class="sk-body">'+
        '<div class="sk-line w80 h16 skeleton"></div>'+
        '<div class="sk-line w60 skeleton"></div>'+
        '<div class="sk-line w40 skeleton"></div>'+
        '<div class="sk-line w100 h20 skeleton" style="margin-top:auto"></div>'+
      '</div>'+
    '</div>';
  }
  html += '</div>';
  return html;
}


/* ════════ VIRTUAL SCROLL ════════ */
function renderVirtualBatch(grid, reset){
  if(!grid) grid = document.getElementById('listings-grid');
  if(!grid) return;
  var start = reset ? 0 : (_vsPage * _vsPageSize);
  var batch = _vsAllAds.slice(start, start + _vsPageSize);
  if(reset){
    grid.innerHTML = buildAdCards(batch);
    _vsPage = 1;
  } else {
    var loadMoreBtn = document.getElementById('vs-load-more');
    if(loadMoreBtn) loadMoreBtn.remove();
    grid.insertAdjacentHTML('beforeend', buildAdCards(batch));
    _vsPage++;
  }
  _refreshCardRatingBadges();
  // Show "load more" button if more ads exist
  var shown = _vsPage * _vsPageSize;
  if(shown < _vsAllAds.length){
    var remaining = _vsAllAds.length - shown;
    var btn = document.createElement('div');
    btn.id = 'vs-load-more';
    btn.style.cssText = 'text-align:center;padding:16px 0;';
    btn.innerHTML = '<button onclick="renderVirtualBatch()" style="background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:12px 32px;border-radius:50px;font-family:Cairo,sans-serif;font-weight:800;font-size:14px;cursor:pointer;box-shadow:0 4px 16px rgba(201,168,76,.3)">عرض '+remaining+' إعلان آخر ↓</button>';
    grid.appendChild(btn);
  }
}
/* ════════ PREVIEW SYSTEM ════════ */
var _pendingAd = null;

function buildAdMsg(ad){
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var dl={sale:'تمليك',rent:'إيجار'};
  var lm={water:'مياه',gas:'غاز',elec:'كهرباء',sewage:'صرف صحي',elev:'أسانسير',park:'جراج',sec:'أمن',seaview:'إطلالة بحر',furn:'مفروشة',ac:'تكييف',pool:'حمام سباحة',privatebeach:'شاطئ خاص',gym:'جيم',compsec:'كومباوند أمن'};
  var msg='🔔 *إعلان جديد ينتظر مراجعتك*\n';
  msg+='━━━━━━━━━━━━━━━━━\n';
  msg+='👤 *المعلن:* '+ad.ownerName+'\n';
  msg+='📌 *النوع:* '+(pl[ad.propType]||ad.propType)+' — '+(dl[ad.dealType]||'')+(ad.rentType?' ('+ad.rentType+')':'')+'\n';
  msg+='📍 *المنطقة:* '+ad.region+'\n';
  if(ad.subRegion) msg+='📍 *الحي:* '+ad.subRegion+'\n';
  if(ad.compoundName) msg+='🏘️ *الكومباوند:* '+ad.compoundName+'\n';
  msg+='💰 *السعر:* '+Number(ad.price).toLocaleString('ar-EG')+' ج.م\n';
  if(ad.size) msg+=((ad.propType==='apt'||ad.propType==='house'||ad.propType==='chalet')?'🛏 *الغرف:* ':'📐 *المساحة:* ')+ad.size+((ad.propType!=='apt'&&ad.propType!=='house'&&ad.propType!=='chalet')?' م²':'')+'\n';
  if(ad.aptArea) msg+='📐 *المساحة:* '+ad.aptArea+' م²\n';
  if(ad.floor) msg+='🏢 *الدور:* '+ad.floor+'\n';
  if(ad.nearSea) msg+='🌊 *قرب البحر:* '+ad.nearSea+'\n';
  if(ad.chaletPool) msg+='🏊 *حمام سباحة:* '+ad.chaletPool+'\n';
  if(ad.finishVal) msg+='🎨 *التشطيب:* '+ad.finishVal+'\n';
  if(ad.aptFurnish) msg+='🛋️ *الفرش:* '+ad.aptFurnish+'\n';
  if(ad.aptPayment) msg+='💳 *الدفع:* '+ad.aptPayment+'\n';
  if(ad.services&&ad.services.length) msg+='✅ *الخدمات:* '+ad.services.map(function(k){return lm[k]||k;}).join(' · ')+'\n';
  if(ad.desc) msg+='📝 '+ad.desc+'\n';
  msg+='━━━━━━━━━━━━━━━━━\n';
  msg+='📞 *واتساب المعلن:* '+ad.phone+'\n';
  msg+='🔗 wa.me/'+ad.phone.replace(/^0/,'20')+'\n';
  msg+='🕐 '+ad.submittedAt+'\n\n';
  msg+='افتح لوحة التحكم للموافقة أو الرفض ✅❌';
  return msg;
}

async function validateForm(){
  try{
  var profile=loadBrokerProfile();
  var _hasProfile = !!(profile && profile.name && profile.phone);
  var _onEl=document.getElementById('owner-name');
  var name=_hasProfile?profile.name:(_onEl?_onEl.value.trim():'');
  var region=document.getElementById('region').value;
  var price = _toEn(document.getElementById('price').value||'').replace(/[^\d]/g,'');
  /* رقم الواتساب: لو فيه ملف شخصي كامل نستخدمه، غير ذلك نأخذ القيمة المكتوبة في الحقل (وهو ظاهر للمستخدم في هذه الحالة) */
  var _phEl=document.getElementById('phone');
  var phone=_hasProfile?profile.phone:(_phEl?_phEl.value.replace(/\s/g,''):'');
  if(!name){toast('❌ الاسم مطلوب — من فضلك أدخل اسمك الكامل');return null;}
  if(!propType){toast('❌ اختر نوع العقار أولاً (شقة / بيت / شاليه / أرض / محل)');return null;}
  if(!dealType){toast('❌ اختر نوع المعاملة (بيع / إيجار)');return null;}
  if(!region){toast('❌ اختر المنطقة من القائمة');return null;}
  var subRegion = '';
  if(region === 'مدينة مطروح' && propType !== 'chalet'){
    var _subEl=document.getElementById('subregion');
    subRegion = _subEl ? _subEl.value.trim() : '';
    if(!subRegion){toast('❌ اكتب اسم الحي أو المنطقة في مدينة مطروح');return null;}
  }
  if(!price || isNaN(Number(price)) || Number(price) <= 0){toast('❌ السعر مطلوب ويجب أن يكون رقمًا أكبر من الصفر');return null;}
  if(!phone){toast('❌ رقم الواتساب مطلوب — من فضلك أدخله');return null;}
  if(!/^(010|011|012|015)\d{8}$/.test(phone)){toast('⚠️ رقم الواتساب غير صحيح — من فضلك تأكد منه');return null;}
  var adCode = '_PENDING_'; // سيُعيَّن عند الإرسال الفعلي فقط لتجنب هدر أرقام
  return {
    id:'ad_'+Date.now()+'_'+Math.random().toString(36).substr(2,6),
    adCode: adCode,
    submitterPhone: currentUser ? currentUser.phone : phone,
    ownerName:name, region, subRegion, price, phone, propType, dealType,
    rentType:dealType==='rent'&&(propType==='apt'||propType==='house'||propType==='chalet')?document.getElementById('rentType').value:'',
    shopPayment:propType==='shop'&&dealType==='sale'?shopPayment:'',
    size:document.getElementById('size').value,
    aptArea:(propType==='apt'||propType==='house'||propType==='chalet')&&dealType==='sale'?(document.getElementById('apt-area')?document.getElementById('apt-area').value:''):'',
    floor:(propType==='apt'||propType==='house')?document.getElementById('floor').value:'',
    compoundName: propType==='chalet'?(document.getElementById('compound-name')?document.getElementById('compound-name').value.trim():''):'',
    chaletPool: propType==='chalet'?chaletPool:'',
    nearSea, finishVal, aptFurnish, aptPayment,
    services:Object.keys(selectedChips).filter(function(k){return selectedChips[k];}),
    desc:document.getElementById('desc').value.trim(),
    photos:[],
    brokerPhoto: profile?profile.photo:'',
    brokerType: profile?profile.accountType:'',
    submittedAt:new Date().toLocaleString('ar-EG'),
    submitted_ts: new Date().toISOString()
  };
  }catch(e){
    console.error('validateForm error:',e);
    toast('❌ حدث خطأ أثناء التحقق من البيانات');
    return null;
  }
}

async function openPreview(){
  try{
    var ad = await validateForm();
    if(!ad) return;
    _pendingAd = ad;
    document.getElementById('preview-msg').textContent = buildAdMsg(ad);
    (function(){var _e=document.getElementById('preview-overlay');if(_e)_e.classList.remove('hidden')})();
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(e){
    console.error('openPreview error:',e);
    toast('❌ حدث خطأ أثناء فتح المعاينة');
  }
}

function closePreview(){
  (function(){var _e=document.getElementById('preview-overlay');if(_e)_e.classList.add('hidden')})();
  _pendingAd = null;
}

async function confirmSend(){
  if(!_pendingAd){closePreview();return;}
  var ad = _pendingAd;
  var _bp = loadBrokerProfile();
  ad.submitterPhone = _bp ? (_bp.linkedPhone || _bp.phone) : (currentUser ? currentUser.phone : ad.phone);
  (function(){var _e=document.getElementById('preview-overlay');if(_e)_e.classList.add('hidden')})();
  _pendingAd = null;
  try{
    var photoFiles = _uploadedPhotoFiles || [];
    ad.updated_at = new Date().toISOString();
    ad.adCode = 'MT-' + ad.id.slice(-6).toUpperCase(); // كود مؤقت فوري — داخلي بس، لا يُعرض للمستخدم
    ad._codeIsTemp = true; // علامة محلية: تُشال لما الكود الرسمي يوصل من الخلفية
    ad.photos = [];

    // ⚡⚡ نجاح فوري — نفس أسلوب submitAdDirect: الحفظ الفعلي ورفع الصور يحصلان بالخلفية
    ad._sending = true;
    (function(){ var _ld=loadDB(); _ld.pending=[ad].concat(_ld.pending||[]); saveDB(_ld); })();
    updateNotifDot();
    updateMyAdsCard();
    showSuccessScreen(ad);
    toast('✅ تم إرسال إعلانك للمراجعة!');
    var _ms=document.getElementById('s-myads'); if(_ms&&_ms.classList.contains('active')) _doRenderMyAds();

    _finishAdSubmissionInBackground(ad, photoFiles);
  } catch(e){
    console.error('confirmSend error:', e);
    toast('❌ ' + (e.message || 'حدث خطأ أثناء إرسال الإعلان'));
  }
}

var _adSubmitCancelled = false;
var _adSubmitInProgress = false;

function cancelAdSubmit(){
  if(!_adSubmitInProgress) return;
  _adSubmitCancelled = true;
  abortActiveUploads();
  hideUploadProgress();
  hideSendAdProgress();
  _resetSubmitBtnUI();
  toast('🚫 تم إلغاء إرسال الإعلان');
}

function _setSubmitBtnBusy(busy){
  var btn  = document.getElementById('submit-ad-btn');
  var cancelBtn = document.getElementById('submit-cancel-btn');
  if(btn){
    if(busy){
      btn.dataset.origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.style.opacity = '0.75';
      btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" style="animation:spin 1s linear infinite;flex-shrink:0"><circle cx="12" cy="12" r="10" stroke-opacity=".3"/><path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"/></svg><span style="margin-right:6px">جاري الإرسال...</span>';
    } else if(btn.dataset.origHtml){
      btn.innerHTML = btn.dataset.origHtml;
      btn.disabled = false;
      btn.style.opacity = '1';
    }
  }
  if(cancelBtn) cancelBtn.classList.toggle('hidden', !busy);
}
function _resetSubmitBtnUI(){
  _adSubmitInProgress = false;
  _setSubmitBtnBusy(false);
}

async function submitAdDirect(){
  if(_adSubmitInProgress) return; // ✅ يمنع الإرسال المزدوج لو المستخدم ضغط الزر مرتين بسرعة
  _adSubmitCancelled = false;
  _adSubmitInProgress = true;
  try{
    var ad = await validateForm();
    if(!ad){ _resetSubmitBtnUI(); return; }

    var _bp2 = loadBrokerProfile();
    ad.submitterPhone = _bp2 ? (_bp2.linkedPhone || _bp2.phone) : (currentUser ? currentUser.phone : ad.phone);
    ad.updated_at = new Date().toISOString();
    ad.adCode = 'MT-' + ad.id.slice(-6).toUpperCase(); // كود مؤقت فوري، يُستبدل بالكود الرسمي فور جاهزيته في الخلفية — داخلي بس، لا يُعرض للمستخدم
    ad._codeIsTemp = true; // علامة محلية: تُشال لما الكود الرسمي يوصل من الخلفية
    ad.photos = []; // الصور (لو وُجدت) تُرفع في الخلفية وتُلحق بالإعلان لاحقاً

    var photoFiles = _uploadedPhotoFiles || [];

    // ⚡⚡ نجاح فوري: بمجرد التحقق من البيانات، نعتبر الإعلان "مُرسل" من منظور المستخدم —
    // رفع الصور وحفظ Firebase الفعلي يحصلان بالكامل في الخلفية دون أي انتظار
    ad._sending = true; // علامة محلية فقط (لا تُحفظ على السيرفر) تدل إنه لسه بيتبعت فعلياً
    (function(){ var _ld=loadDB(); _ld.pending=[ad].concat(_ld.pending||[]); saveDB(_ld); })();
    updateNotifDot();
    updateMyAdsCard();
    renderSuccessAdPreview(ad);
    resetForm();
    _resetSubmitBtnUI();
    go('success');
    toast('✅ تم إرسال إعلانك بنجاح!');
    var _ms=document.getElementById('s-myads'); if(_ms&&_ms.classList.contains('active')) _doRenderMyAds();

    // ── من هنا فصاعداً: كل حاجة في الخلفية، لا تُعطّل واجهة المستخدم أبداً ──
    _finishAdSubmissionInBackground(ad, photoFiles);
  } catch(err){
    console.error('submitAdDirect error:', err);
    _resetSubmitBtnUI();
    var msg = err.message || 'حدث خطأ غير معروف';
    if(msg.includes('network') || msg.includes('fetch')) msg = 'تحقق من اتصال الإنترنت';
    toast('❌ ' + msg);
  }
}

// ── يكمل رفع الصور وتوليد كود الإعلان الرسمي وحفظ الإعلان فعلياً على Firebase، كل ده بعد ما المستخدم شاف رسالة النجاح ──
var _BG_FINISH_TIMEOUT_MS = 300000; // سقف زمني شامل 5 دقائق — كافٍ لاكتمال رفع الصور حتى على اتصال بطيء

async function _finishAdSubmissionInBackground(ad, photoFiles){
  var adCodePromise = getNextAdCode();
  var _uploadFailed = false; // ✅ نتتبع فشل رفع الصور بشكل صريح بدل الصمت التام

  var uploadPromise = (photoFiles && photoFiles.length > 0)
    ? uploadAllPhotosToStorage(photoFiles, function(){ /* بدون شريط تقدّم — المستخدم غادر الشاشة بالفعل */ }).catch(function(e){
        console.warn('[submit-bg] فشل رفع الصور:', e.message);
        _uploadFailed = true;
        return []; // الإعلان أهم من الصور — يُحفظ بدونها لو فشل الرفع نهائياً، لكن نحذّر المستخدم بالأسفل
      })
    : Promise.resolve([]);

  try{
    // ⚠️ لو getNextAdCode فشلت تمامًا (حتى الـ fallback المحلي جواها)، بنسيب علامة واضحة
    // null بدل ما نرجّع الكود المؤقت العشوائي بالغلط كـ"كود رسمي" — الكود المؤقت (MT-A1B2C3)
    // ما ينفعش يتحول لكود نهائي أبداً، لأنه مش جزء من التسلسل الرقمي المتتابع (001, 002...).
    var results = await _withTimeout(
      Promise.all([adCodePromise.catch(function(){ return null; }), uploadPromise]),
      _BG_FINISH_TIMEOUT_MS,
      'انتهت مهلة رفع الصور'
    );
    var realCode = results[0];
    var cloudUrls = results[1];
    if(realCode){
      ad.adCode = realCode;
      ad._codeIsTemp = false;
    }
    // لو realCode لسه null (فشل تام)، ad.adCode فاضل الكود المؤقت و_codeIsTemp فاضلة true —
    // هيتعاد استخدامها لاحقاً (retry من "إعلاناتي") لحد ما تتحل، مفيش عرض غلط.
    if(cloudUrls && cloudUrls.length) ad.photos = cloudUrls;
    ad.updated_at = new Date().toISOString();

    // ✅ لو شاشة النجاح لسه مفتوحة وعارضة نفس الإعلان، حدّث الكود المعروض من "بيتولّد..." للرسمي
    // (نفس الكود اللي هيشوفه الأدمن ويقدر يبحث بيه) بدون أي إجراء من المستخدم.
    // لو فشل التوليد، الشاشة تفضل عارضة "⏳ جاري توليد الكود..." بدل ما تعرض كود مؤقت مضلّل.
    if(realCode){
      var _bpCodeEl = document.getElementById('bp-ad-code');
      var _successScreen = document.getElementById('s-success');
      if(_bpCodeEl && _successScreen && _successScreen.classList.contains('active')){
        _bpCodeEl.textContent = '#' + realCode;
      }
    }

    // ✅ نُرسل نسخة نظيفة للسيرفر بدون أعلام محلية (_sending/_sendFailed) — لا يجب أن تُخزَّن في Firestore
    var _serverCopy = Object.assign({}, ad);
    delete _serverCopy._sending;
    delete _serverCopy._sendFailed;
    delete _serverCopy._codeIsTemp; // علامة محلية بس — مالها لازمة على السيرفر
    await _upsertAdSB(_serverCopy, 'pending');

    // ── نجح الحفظ الفعلي — حدّث الكاش المحلي والواجهة بصمت ──
    delete ad._sending;
    delete ad._sendFailed;
    (function(){
      var _ld = loadDB();
      _ld.pending = (_ld.pending||[]).map(function(a){ return a.id === ad.id ? ad : a; });
      saveDB(_ld);
    })();
    _dbCacheTime = 0;
    loadDBAsync(true).catch(function(e){ console.warn('loadDBAsync:', e.message); });
    updateMyAdsCard();
    var _ms2 = document.getElementById('s-myads'); if(_ms2 && _ms2.classList.contains('active')) _doRenderMyAds();
    var _ao = document.getElementById('admin-overlay'); if(_ao && !_ao.classList.contains('hidden')) renderAdminPanel();
    _notifyAdminNewAd(ad);

    // ⚠️ الإعلان اتحفظ بنجاح لكن بدون صوره — نحذّر المستخدم بوضوح بدل الصمت
    if(_uploadFailed && photoFiles && photoFiles.length > 0 && (!ad.photos || !ad.photos.length)){
      toast('⚠️ تم حفظ الإعلان لكن فشل رفع الصور — راجع "إعلاناتي" لإعادة المحاولة');
    }
  } catch(err){
    // ── فشل الحفظ نهائياً (أو تجاوز السقف الزمني الشامل) — الإعلان ظاهر محلياً لكن لم يصل للسيرفر بعد ──
    console.error('[submit-bg] فشل حفظ الإعلان نهائياً:', err.message);
    ad._sendFailed = true;
    delete ad._sending;
    (function(){
      var _ld = loadDB();
      _ld.pending = (_ld.pending||[]).map(function(a){ return a.id === ad.id ? ad : a; });
      saveDB(_ld);
    })();
    updateMyAdsCard();
    var _ms3 = document.getElementById('s-myads'); if(_ms3 && _ms3.classList.contains('active')) _doRenderMyAds();
    toast('⚠️ تعذّر إرسال إعلانك (' + (ad.adCode||'') + ') — تحقق من الاتصال وأعد المحاولة من "إعلاناتي"');
  }
}

// ── إعادة محاولة إرسال إعلان فشل حفظه نهائياً في الخلفية ──
async function retryFailedAd(id){
  var db = loadDB();
  var ad = (db.pending||[]).find(function(a){ return a.id === id; });
  if(!ad) return;
  delete ad._sendFailed;
  ad._sending = true;
  db.pending = db.pending.map(function(a){ return a.id === id ? ad : a; });
  saveDB(db);
  updateMyAdsCard();
  var _ms = document.getElementById('s-myads'); if(_ms && _ms.classList.contains('active')) _doRenderMyAds();
  toast('🔄 جاري إعادة إرسال الإعلان...');
  _finishAdSubmissionInBackground(ad, []); // الصور الأصلية لم تعد متاحة (Files لا تُخزَّن) — تُرسل بدونها عند إعادة المحاولة
}

/* ════════ إشعار الأدمن بإعلان جديد عبر تيليجرام ════════ */
/* 🔒 توكن بوت تيليجرام ورقم الشات مش في الكود. الإرسال بقى عبر دالة السيرفر
   /api/telegram (متغيرات البيئة TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID على فيرسيل). */

async function _notifyAdminNewAd(ad) {
  try {
    var propLabel = {apt:'شقة', house:'بيت', chalet:'شاليه', land:'أرض', shop:'محل'}[ad.propType] || 'عقار';
    var dealLabel = ad.dealType === 'sale' ? 'تمليك' : ('إيجار' + (ad.rentType ? ' ' + ad.rentType : ''));
    var price     = Number(ad.price||0).toLocaleString('ar-EG') + ' ج.م';
    var size      = ad.size ? ((ad.propType === 'apt' || ad.propType === 'house' || ad.propType === 'chalet') ? ad.size + ' غرف' : ad.size + ' م²') : '';
    var area      = ad.aptArea ? ad.aptArea + ' م²' : '';

    var lines = [
      '🔔 *إعلان جديد في ديار*',
      '──────────────────',
      '🏠 ' + propLabel + ' — ' + dealLabel,
      '📍 ' + (ad.region || 'غير محدد'),
      '💰 ' + price,
    ];
    if(ad.subRegion) lines.push('📍 الحي: ' + ad.subRegion);
    if(ad.compoundName) lines.push('🏘️ ' + ad.compoundName);
    if(size)         lines.push('📐 ' + size);
    if(area)         lines.push('🏢 ' + area);
    if(ad.nearSea)   lines.push('🌊 ' + ad.nearSea);
    if(ad.chaletPool) lines.push('🏊 ' + ad.chaletPool);
    if(ad.finishVal) lines.push('🎨 ' + ad.finishVal);
    if(ad.desc)      lines.push('📝 ' + ad.desc.slice(0, 100) + (ad.desc.length > 100 ? '...' : ''));
    lines.push('──────────────────');
    lines.push('👤 ' + (ad.ownerName || '—'));
    lines.push('📞 ' + (ad.phone || '—'));
    if(ad.adCode)    lines.push('🔢 كود: \#' + ad.adCode);
    lines.push('──────────────────');
    lines.push('⚡ راجع لوحة الأدمن للنشر');

    var msg = lines.join('\n');
    // الإرسال عبر دالة السيرفر — التوكن محفوظ في متغيرات بيئة فيرسيل ومش في الكود
    await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: msg })
    });
  } catch(e) {
    console.error('_notifyAdminNewAd error:', e.message);
  }
}

function showUploadProgress(pct, cur, total){
  var overlay = document.getElementById('upload-progress-overlay');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.id = 'upload-progress-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,22,40,.75);z-index:9999;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = '<div style="background:white;border-radius:20px;padding:32px 28px;width:88%;max-width:340px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3);position:relative">' +
      '<button onclick="cancelAdSubmit()" title="إلغاء الإرسال" style="position:absolute;top:-9px;left:-9px;width:26px;height:26px;border-radius:50%;background:#dc2626;color:#fff;border:2px solid #fff;font-size:13px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(220,38,38,.45);line-height:1;padding:0">✕</button>' +
      '<div style="font-size:32px;margin-bottom:12px">📤</div>' +
      '<div style="font-size:16px;font-weight:800;color:#0a1628;margin-bottom:6px" id="upload-progress-title">جاري رفع الملفات...</div>' +
      '<div style="font-size:13px;color:#3d4a5c;margin-bottom:16px" id="upload-progress-sub">ملف 1 من 1</div>' +
      '<div style="background:#f0f0f0;border-radius:50px;height:10px;overflow:hidden">' +
        '<div id="upload-progress-bar" style="height:100%;background:linear-gradient(90deg,#c9a84c,#e8d08a);border-radius:50px;transition:width .25s ease-out;width:0%"></div>' +
      '</div>' +
      '<div id="upload-progress-pct" style="font-size:13px;font-weight:700;color:#c9a84c;margin-top:10px">0%</div>' +
      '<div id="upload-progress-speed" style="font-size:11px;color:#9ca3af;margin-top:4px;min-height:16px"></div>' +
    '</div>';
    document.body.appendChild(overlay);
  }
  overlay.style.display = 'flex';
  var bar = document.getElementById('upload-progress-bar');
  var pctEl = document.getElementById('upload-progress-pct');
  var sub = document.getElementById('upload-progress-sub');
  var speedEl = document.getElementById('upload-progress-speed');
  if(bar) bar.style.width = pct + '%';
  if(pctEl) pctEl.textContent = pct + '%';
  if(sub){
    sub.textContent = total > 1 ? ('ملف ' + cur + ' من ' + total) : 'جاري الرفع...';
  }
  if(speedEl && typeof _estimatedKBps !== 'undefined' && _estimatedKBps > 0 && pct > 5){
    var spd = _estimatedKBps < 1024 ? Math.round(_estimatedKBps) + ' KB/s' : (_estimatedKBps/1024).toFixed(1) + ' MB/s';
    speedEl.textContent = '⚡ ' + spd;
  }
}

function hideUploadProgress(){
  var overlay = document.getElementById('upload-progress-overlay');
  if(overlay) overlay.style.display = 'none';
  _uploadedPhotoFiles = [];
}

/* ════════ عداد إرسال الإعلان — يظهر بعد اكتمال رفع الصور ════════ */
function showSendAdProgress(stepLabel, attempt, maxAttempts){
  var overlay = document.getElementById('send-ad-progress-overlay');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.id = 'send-ad-progress-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,22,40,.75);z-index:9999;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = '<div style="background:white;border-radius:20px;padding:32px 28px;width:88%;max-width:340px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.3);position:relative">' +
      '<div style="font-size:32px;margin-bottom:12px" id="send-ad-progress-icon">📨</div>' +
      '<div style="font-size:16px;font-weight:800;color:#0a1628;margin-bottom:6px" id="send-ad-progress-title">جاري إرسال الإعلان...</div>' +
      '<div style="font-size:13px;color:#3d4a5c;margin-bottom:16px" id="send-ad-progress-sub">يرجى الانتظار</div>' +
      '<div style="background:#f0f0f0;border-radius:50px;height:10px;overflow:hidden">' +
        '<div id="send-ad-progress-bar" style="height:100%;background:linear-gradient(90deg,#c9a84c,#e8d08a);border-radius:50px;width:60%;animation:_sendAdPulse 1.2s ease-in-out infinite"></div>' +
      '</div>' +
      '<div style="font-size:11px;color:#9ca3af;margin-top:10px" id="send-ad-progress-note"></div>' +
    '</div>';
    document.body.appendChild(overlay);
    if(!document.getElementById('_send-ad-progress-style')){
      var st = document.createElement('style');
      st.id = '_send-ad-progress-style';
      st.textContent = '@keyframes _sendAdPulse{0%{transform:translateX(-60%)}50%{transform:translateX(40%)}100%{transform:translateX(-60%)}}';
      document.head.appendChild(st);
    }
  }
  overlay.style.display = 'flex';
  var sub = document.getElementById('send-ad-progress-sub');
  var note = document.getElementById('send-ad-progress-note');
  if(sub) sub.textContent = stepLabel || 'يرجى الانتظار';
  if(note){
    note.textContent = (attempt && maxAttempts && attempt > 1)
      ? ('محاولة ' + attempt + ' من ' + maxAttempts + ' — الاتصال ضعيف، جاري إعادة المحاولة')
      : '';
  }
}

function hideSendAdProgress(){
  var overlay = document.getElementById('send-ad-progress-overlay');
  if(overlay) overlay.style.display = 'none';
}

function renderSuccessAdPreview(ad){
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var pe={apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'};
  var imgHtml = ad.photos && ad.photos.length
    ? '<img class="bp-ad-mini-img" src="'+ad.photos[0]+'">'
    : '<div class="bp-ad-mini-img" style="display:flex;align-items:center;justify-content:center;font-size:24px">'+(pe[ad.propType]||'🏠')+'</div>';

  // تحديث رقم المتابعة في كعب البطاقة — ⚠️ لا نعرض الكود المؤقت (MT-XXXXXX العشوائي) للمستخدم أبداً؛
  // هو موجود داخلياً في ad.adCode بس لغرض التتبع الداخلي لحد ما الكود الرسمي يجيله من Firestore.
  // بدل ما نعرضه، نعرض حالة "بيتولّد..." ونسيب _finishAdSubmissionInBackground يحدّثها بالكود الرسمي.
  var codeEl = document.getElementById('bp-ad-code');
  if(codeEl){
    if(ad.adCode && ad.adCode !== '_PENDING_' && !ad._codeIsTemp){
      codeEl.textContent = '#'+ad.adCode;
    } else {
      codeEl.textContent = '⏳ جاري توليد الكود...';
    }
  }

  document.getElementById('success-ad-preview').innerHTML =
    '<div class="bp-ad-mini">'+
      imgHtml+
      '<div class="bp-ad-mini-body">'+
        '<div class="bp-ad-mini-title">'+(pl[ad.propType]||'عقار')+' في '+escapeHTML(ad.region)+'</div>'+
        '<div class="bp-ad-mini-loc">📍 '+escapeHTML(ad.region)+' · 🕐 '+escapeHTML(ad.submittedAt)+'</div>'+
        '<div class="bp-ad-mini-price">'+Number(ad.price).toLocaleString('ar-EG')+' ج.م</div>'+
      '</div>'+
      '<button class="bp-ad-mini-del" onclick="deletePendingFromSuccess(\''+ad.id+'\')" title="حذف الإعلان">🗑️</button>'+
    '</div>';
}

async function deletePendingFromSuccess(id){
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الإعلان',msg:'هل تريد حذف هذا الإعلان؟',okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var db=loadDB();
  db.pending=(db.pending||[]).filter(a=>a.id!==id);
  saveDB(db);
  deleteAdFromSB(id).catch(function(e){ console.error('deletePendingFromSuccess SB error:', e.message); });
  updateNotifDot(); updateMyAdsCard();
  document.getElementById('success-ad-preview').innerHTML='<div class="empty-myads" style="padding:20px"><div class="eico" style="font-size:40px">🗑️</div><div style="font-size:14px;font-weight:700;color:#3d4a5c">تم حذف الإعلان</div></div>';
  toast('🗑️ تم حذف الإعلان');
}

/* أرقام عربية */
var _AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
function _toAr(n){ return String(n).replace(/\d/g,function(d){return _AR[d];}); }
function _toEn(s){ return String(s).replace(/[٠-٩]/g,function(d){return _AR.indexOf(d);}); }

function formatPriceInput(el){
  // استخرج الأرقام فقط (عربي أو إنجليزي)
  var raw = _toEn(el.value).replace(/[^\d]/g,'');
  var num = parseInt(raw, 10);
  // اكتب بالعربي مع فاصلة
  if(raw === '' || isNaN(num)){
    el.value = '';
  } else {
    el.value = _toAr(num.toLocaleString('ar-EG'));
  }
  updatePriceHint();
}

function updatePriceHint(){
  var raw = _toEn(document.getElementById('price').value||'').replace(/[^\d]/g,'');
  var el = document.getElementById('price-hint');
  if(!el) return;
  var num = parseInt(raw, 10);
  el.textContent = (raw && num > 0) ? '💰 ' + _toAr(num.toLocaleString('ar-EG')) + ' ج.م' : '';
}

/* ════════ SUBMIT ════════ */
function showSuccessScreen(ad){
  resetForm();
  go('success');
  if(ad) renderSuccessAdPreview(ad);
}
function submitForm(){ openPreview().catch(function(e){ console.error('submitForm error:', e.message); }); }

/* ════════ ADMIN ════════ */
var tapCount=0, tapTimer;
var _headerTapEl = document.getElementById('header-tap');
if(_headerTapEl) _headerTapEl.addEventListener('click',function(){
  if(!currentUser || !currentUser.isAdmin) return; // فقط للأدمن
  tapCount++;clearTimeout(tapTimer);
  tapTimer=setTimeout(()=>tapCount=0,1500);
  if(tapCount>=5){
    tapCount=0;
    var _fabEl=document.getElementById('admin-fab'); if(_fabEl) _fabEl.style.display='flex';
    openAdmin();
  }
});

function updateNotifDot(){
  var db=loadDB(); var n=(db.pending||[]).length;
  var dot=document.getElementById('notif-dot');
  if(!dot) return;
  if(n>0){dot.textContent=n;dot.classList.remove('hidden');}
  else dot.classList.add('hidden');
}

/* ✅ الحساب الفرعي: توكن موقّع من السيرفر مربوط بالرقم — بدل الاعتماد على flag محلي.
   السيرفر بيتحقق من الباسورد المتشفّر في مستند users وبيرفض أي حساب مش إداري. */
async function _mintSubAdminToken(phone, password){
  try{
    var r = await fetch('/api/admin-pass', {method:'POST', cache:'no-store',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({phone: String(phone || ''), password: String(password || '')})});
    if(!r || !r.ok) return false;
    var j = await r.json();
    if(j && j.ok && j.token){ _setAdminToken(j.token, j.exp || 0); _adminAuthMode = 'server'; return true; }
  }catch(e){}
  return false;
}

async function openAdmin(){
  // إخفاء مساعد الزوار للأدمن
  if(typeof _aiHideFabForAdmin === 'function') _aiHideFabForAdmin();
  // أغلق أي مودال مفتوح قبل فتح الأدمن لمنع التداخل (z-index 300 < 600)
  _closeAllModals();
  show('admin-overlay');
  if(currentUser && currentUser.isAdmin){
    hide('admin-login-sec'); show('admin-content');
    // إخفاء مساعد المستخدم عند دخول الأدمن تلقائياً
    var _aiFabAuto = document.getElementById('ai-fab');
    if(_aiFabAuto) _aiFabAuto.style.display = 'none';
    var _aiPanelAuto = document.getElementById('ai-chat-panel');
    if(_aiPanelAuto) _aiPanelAuto.classList.remove('open');
    // جيب أحدث البيانات من Supabase دايماً (forceRefresh)
    toast('⏳ جاري تحديث البيانات...');
    try{
      await Promise.all([loadDBAsync(true), loadUsersAsync(), loadSettingsAsync()]);
    } catch(e){}
    var isFullAdmin = currentUser.isAdmin && !currentUser.isSubAdmin;
    _doAdminEnter(isFullAdmin);
  } else {
    hide('admin-content'); show('admin-login-sec');
    document.getElementById('admin-pass').value='';
    setTimeout(()=>document.getElementById('admin-pass').focus(),200);
  }
  var _afab = document.getElementById('admin-fab');
  if(_afab) _afab.style.display='flex';
  // إخفاء مساعد المستخدم عند فتح لوحة الأدمن
  var _userAiFab = document.getElementById('ai-fab');
  if(_userAiFab) _userAiFab.style.display = 'none';
  var _userAiPanel = document.getElementById('ai-chat-panel');
  if(_userAiPanel) _userAiPanel.classList.remove('open');
  _lockScroll();
}
function closeAdmin(){
  hide('admin-overlay');
  hide('admin-content'); show('admin-login-sec');
  // إظهار مساعد المستخدم عند إغلاق لوحة الأدمن (فقط للمستخدمين العاديين)
  if(typeof _aiShowFabForNonAdmin === 'function') _aiShowFabForNonAdmin();
  _forceUnlockScroll();
  if(typeof window._syncBottomNavActive==='function') window._syncBottomNavActive();
}
async function adminLogin(){
  var entered = document.getElementById('admin-pass').value;
  // ── فحص 1: الأدمن الأصلي ──
  var s = loadSettings();
  var storedPass = s.adminPass || '';
  var _srvOk = await _serverAdminCheck(entered);
  var ok;
  if(_srvOk === null){
    // مفيش أندبوينت — تحقق محلي، ولو مفيش باسورد متسجل يتحدد دلوقتي
    if(!storedPass){
      if(!entered || entered.length < 4){ toast('⚠️ حدد باسورد أدمن (4 أحرف على الأقل)'); return; }
      s.adminPass = await hashPassword(entered);
      if(typeof saveSettings==='function') await saveSettings(s);
      storedPass = s.adminPass;
      toast('✅ اتحدد باسورد الأدمن');
    }
    ok = await verifyPassword(entered, storedPass);
  } else {
    ok = _srvOk;
  }
  if(ok){
    currentUser = Object.assign(currentUser || {}, {isAdmin: true, adminPermissions: ['all']});
    _doAdminEnter(true);
    if(typeof renderBottomNav==='function') renderBottomNav();
    return;
  }
  // ── فحص 2: الحسابات الفرعية (لو أدخل رقم هاتف:كلمة مرور أو فقط كلمة مرور) ──
  // جرب كلمة المرور على جميع الحسابات الفرعية
  var subList = await loadSubAdminsAsync();
  for(var i=0; i<subList.length; i++){
    var sa = subList[i];
    var saRes = await verifyPasswordDetailed(entered, sa.password);
    var saOk = saRes.ok;
    if(saOk && saRes.needsUpgrade){
      try{
        sa.password = await hashPassword(entered);
        if(typeof saveSubAdmins === 'function') saveSubAdmins(subList);
      }catch(e){ console.error('sub-admin upgrade failed:', e && e.message); }
    }
    if(saOk){
      await _mintSubAdminToken(sa.phone, entered);
      currentUser = {
        phone: sa.phone,
        isAdmin: true,
        isSubAdmin: true,
        adminPermissions: sa.permissions || []
      };
      _doAdminEnter(false);
      if(typeof renderBottomNav==='function') renderBottomNav();
      toast('👑 مرحباً '+sa.phone+' — دخول كأدمن فرعي');
      return;
    }
  }
  toast('⚠️ كلمة السر غلط');
  document.getElementById('admin-pass').value='';
  document.getElementById('admin-pass').focus();
}

function _doAdminEnter(isFullAdmin){
  hide('admin-login-sec'); show('admin-content');
  _ensureNotifyTab(); // تبويب الإشعارات
  if(isFullAdmin) osMarkAdminDevice();
  var _aiFabEl = document.getElementById('ai-fab');
  if(_aiFabEl) _aiFabEl.style.display = 'none';
  var _aiPanel = document.getElementById('ai-chat-panel');
  if(_aiPanel) { _aiPanel.classList.remove('open'); }

  if(isFullAdmin){
    // ── أدمن كامل: إظهار شريط التابات العادي ──
    var tabsBar = document.getElementById('admin-tabs-bar');
    if(tabsBar) tabsBar.style.display = '';
    hide('subadmin-home');
    document.querySelectorAll('.atab').forEach(b=>b.classList.remove('on'));
    document.querySelectorAll('.admin-tab-content').forEach(c=>c.classList.remove('active'));
    document.getElementById('atab-ads').classList.add('active');
    var firstBtn = document.querySelector('.atab');
    if(firstBtn) firstBtn.classList.add('on');
    _applySubAdminTabVisibility();
    renderAdminPanel();
  } else {
    // ── أدمن فرعي: لوحة مخصصة بدل شريط التابات ──
    var tabsBar2 = document.getElementById('admin-tabs-bar');
    if(tabsBar2) tabsBar2.style.display = 'none';
    document.querySelectorAll('.admin-tab-content').forEach(c=>c.classList.remove('active'));
    show('subadmin-home');
    renderSubAdminHome();
  }
  if(typeof window._syncBottomNavActive==='function') window._syncBottomNavActive();
}

/* ════════ لوحة الأدمن الفرعي المخصصة ════════ */
function renderSubAdminHome(){
  var el = document.getElementById('subadmin-home');
  if(!el) return;
  var perms = (currentUser && currentUser.adminPermissions) || [];
  var hasAll = perms[0] === 'all';

  // معلومات التابات المتاحة
  var TAB_INFO = {
    ads:      { key:'ads',      label:'الإعلانات',        icon:'📋', color:'blue',   desc:'مراجعة وقبول ورفض الإعلانات المرسلة',   perms:['ads_approve','ads_delete','ads_feature'] },
    featured: { key:'featured', label:'المميزة',           icon:'⭐', color:'gold',   desc:'إدارة الإعلانات المميزة بالإطار الذهبي', perms:['ads_feature','ads_delete'] },
    users:    { key:'users',    label:'المستخدمون',        icon:'👥', color:'green',  desc:'عرض وإدارة حسابات المستخدمين',          perms:['users_manage'] },
    brokers:  { key:'brokers',  label:'السماسرة',          icon:'🏢', color:'teal',   desc:'إدارة حسابات السماسرة والملاك',          perms:['brokers_manage'] },
    stats:    { key:'stats',    label:'الإحصائيات',        icon:'📊', color:'indigo', desc:'تقارير وإحصائيات شاملة عن المنصة',       perms:['stats_view'] },
    settings: { key:'settings', label:'الإعدادات',         icon:'⚙️', color:'purple', desc:'تعديل الأسعار والإعدادات العامة',        perms:['settings_edit'] },
  };

  // فلترة التابات المسموح بها
  var allowed = Object.values(TAB_INFO).filter(function(t){
    if(hasAll) return true;
    return t.perms.some(function(p){ return perms.indexOf(p) !== -1; });
  });

  // إحصائيات سريعة
  var db = loadDB();
  var pending = (db.pending||[]).filter(function(a){ return !a._sending && !a._sendFailed; }).length;
  var approved = (db.approved||[]).length;
  var featured = (db.approved||[]).filter(function(a){ return a.featured; }).length;

  // اسم الأدمن الفرعي (رقم الهاتف)
  var saPhone = (currentUser && currentUser.phone) || 'أدمن فرعي';

  // بناء الـ HTML
  var permsHtml = hasAll
    ? '<div class="sa-perm-chip">👑 جميع الصلاحيات</div>'
    : allowed.map(function(t){ return '<div class="sa-perm-chip">'+t.icon+' '+t.label+'</div>'; }).join('');

  var statsHtml = '<div class="sa-stats-row">'
    + '<div class="sa-stat-card"><div class="sa-stat-num">'+pending+'</div><div class="sa-stat-lbl">⏳ قيد المراجعة</div></div>'
    + '<div class="sa-stat-card"><div class="sa-stat-num">'+approved+'</div><div class="sa-stat-lbl">✅ منشور</div></div>'
    + '<div class="sa-stat-card"><div class="sa-stat-num">'+featured+'</div><div class="sa-stat-lbl">⭐ مميز</div></div>'
    + '</div>';

  var cardsHtml = '<div class="sa-section-title"><span>🔓</span> الأقسام المتاحة لك</div>'
    + '<div class="sa-cards-grid">'
    + allowed.map(function(t){
        return '<div class="sa-access-card '+t.color+'" onclick="_saOpenTab(\''+t.key+'\')">'
          + '<div class="sa-card-ico">'+t.icon+'</div>'
          + '<div><div class="sa-card-title">'+t.label+'</div>'
          + '<div class="sa-card-desc">'+t.desc+'</div></div>'
          + '</div>';
      }).join('')
    + '</div>';

  // بطاقة مساعد AI دايماً متاح
  var aiHtml = '<div class="sa-ai-card" onclick="_saOpenTab(\'adminai\')">'
    + '<div class="sa-ai-ico">🤖</div>'
    + '<div><div class="sa-ai-title">مساعد ديار الذكي</div>'
    + '<div class="sa-ai-sub">اسأل عن الإعلانات، الإحصائيات والمستخدمين</div></div>'
    + '</div>';

  // زر أيقونة الإعدادات (يظهر فقط لو معه صلاحية settings_edit أو يملك كل الصلاحيات)
  var canSettings = hasAll || perms.indexOf('settings_edit') !== -1;
  var settingsBtnHtml = canSettings
    ? '<button class="sa-hero-settings-btn" onclick="_saOpenTab(\'settings\')" title="الإعدادات">⚙️</button>'
    : '';

  el.innerHTML =
    '<div class="sa-home-hero">'
      + settingsBtnHtml
      + '<div class="sa-hero-badge">🔑 حساب فرعي</div>'
      + '<div class="sa-hero-name">مرحباً، '+saPhone+' 👋</div>'
      + '<div class="sa-hero-sub">لوحة تحكمك المخصصة — '+allowed.length+' قسم متاح</div>'
      + '<div class="sa-perms-row">'+permsHtml+'</div>'
    + '</div>'
    + statsHtml
    + aiHtml
    + (allowed.length ? cardsHtml : '<div class="empty-admin">⚠️ لا توجد صلاحيات مخصصة لحسابك — تواصل مع الأدمن الرئيسي</div>');
}

function _saOpenTab(tabKey){
  // أخفِ لوحة الأدمن الفرعي وأظهر محتوى التاب المطلوب
  hide('subadmin-home');
  var tabsBar = document.getElementById('admin-tabs-bar');
  if(tabsBar) tabsBar.style.display = '';
  _applySubAdminTabVisibility();
  document.querySelectorAll('.atab').forEach(function(b){
    b.classList.remove('on');
    var m = (b.getAttribute('onclick')||'').match(/switchAdminTab\('([^']+)'/);
    if(m && m[1] === tabKey) b.classList.add('on');
  });
  document.querySelectorAll('.admin-tab-content').forEach(c=>c.classList.remove('active'));
  var tabEl = document.getElementById('atab-'+tabKey);
  if(tabEl) tabEl.classList.add('active');
  _renderTabContent(tabKey);
  // زر الرجوع للوحة الفرعية
  _injectSubAdminBackBtn(tabKey);
}

function _injectSubAdminBackBtn(tabKey){
  // أزل أي زر رجوع سابق
  var old = document.getElementById('sa-back-btn');
  if(old) old.remove();
  var tabEl = document.getElementById('atab-'+tabKey);
  if(!tabEl) return;
  var btn = document.createElement('button');
  btn.id = 'sa-back-btn';
  btn.innerHTML = '← رجوع للوحتي';
  btn.style.cssText = 'display:flex;align-items:center;gap:6px;background:rgba(201,168,76,.12);border:1.5px solid rgba(201,168,76,.3);color:#92400e;border-radius:50px;padding:8px 16px;font-family:Cairo,sans-serif;font-weight:800;font-size:12px;cursor:pointer;margin:0 16px 4px;';
  btn.onclick = function(){
    btn.remove();
    document.getElementById('admin-tabs-bar').style.display = 'none';
    document.querySelectorAll('.admin-tab-content').forEach(c=>c.classList.remove('active'));
    show('subadmin-home');
    renderSubAdminHome();
  };
  tabEl.insertBefore(btn, tabEl.firstChild);
}

function _getFirstAllowedTab(){
  if(!currentUser) return 'ads';
  var isFullAdmin = currentUser.isAdmin && !currentUser.isSubAdmin;
  var perms = currentUser.adminPermissions || [];
  var hasAll = isFullAdmin || perms[0]==='all';
  if(hasAll) return 'ads';
  // رتّب التابات حسب أولوية العرض للأدمن الفرعي
  var order = ['ads','featured','users','brokers','stats','settings','adminai'];
  var tabPerms = {
    ads:      ['ads_approve','ads_delete','ads_feature'],
    featured: ['ads_feature','ads_delete'],
    users:    ['users_manage'],
    brokers:  ['brokers_manage'],
    stats:    ['stats_view'],
    settings: ['settings_edit'],
    adminai:  null,
  };
  for(var i=0; i<order.length; i++){
    var tab = order[i];
    if(!tabPerms[tab]) return tab; // adminai متاح للكل
    if(tabPerms[tab].some(function(pk){ return perms.indexOf(pk)!==-1; })) return tab;
  }
  return 'adminai'; // fallback
}

function _renderTabContent(tab){
  if(tab==='ads') renderAdminPanel();
  else if(tab==='featured') renderFeaturedTab();
  else if(tab==='users') renderUsersPanel();
  else if(tab==='brokers') renderBrokersPanel();
  else if(tab==='stats') renderStatsPanel();
  else if(tab==='settings') renderSettingsPanel();
  else if(tab==='adminai'){ if(typeof initAdminAI==='function') initAdminAI(); }
  else if(tab==='subadmins') renderSubAdminsPanel();
  else if(tab==='notify') renderNotifyPanel();
}

function _applySubAdminTabVisibility(){
  if(!currentUser) return;
  var isFullAdmin = currentUser.isAdmin && !currentUser.isSubAdmin;
  var perms = currentUser.adminPermissions || [];
  var hasAll = isFullAdmin || perms[0]==='all';
  // Map: tabKey → permKey (لو الأدمن الفرعي يحتاج صلاحية معينة للتاب)
  var tabPerms = {
    ads:      ['ads_approve','ads_delete','ads_feature'],
    featured: ['ads_feature','ads_delete'],
    users:    ['users_manage'],
    brokers:  ['brokers_manage'],
    stats:    ['stats_view'],
    settings: ['settings_edit'],
    adminai:  null, // متاح للكل
    subadmins: null // فقط للأدمن الكامل
  };
  document.querySelectorAll('.atab').forEach(function(btn){
    var onclickAttr = btn.getAttribute('onclick') || '';
    var match = onclickAttr.match(/switchAdminTab\('([^']+)'/);
    if(!match) return;
    var tabKey = match[1];
    if(hasAll){ btn.style.display=''; return; }
    // حسابات فرعية — تاب subadmins مخفي
    if(tabKey === 'subadmins' || tabKey === 'notify'){ btn.style.display='none'; return; }
    if(!tabPerms[tabKey]){ btn.style.display=''; return; }
    // تحقق لو للأدمن الفرعي أي صلاحية في هذا التاب
    var allowed = tabPerms[tabKey].some(function(pk){ return perms.indexOf(pk)!==-1; });
    btn.style.display = allowed ? '' : 'none';
  });
}

async function switchAdminTab(tab, btn){
  document.querySelectorAll('.atab').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  // مرّر التاب المختار عشان يظهر على الشاشة
  try{ btn.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'}); }catch(e){}
  document.querySelectorAll('.admin-tab-content').forEach(c=>c.classList.remove('active'));
  document.getElementById('atab-'+tab).classList.add('active');
  // جيب أحدث البيانات من Supabase دايماً (forceRefresh)
  try{
    await Promise.all([loadDBAsync(true), loadUsersAsync()]);
  } catch(e){}
  _renderTabContent(tab);
}

function updateAdminStats(){
  var db=loadDB(); var users=loadUsers(); var settings=loadSettings();
  var approved=db.approved||[];
  var pendingReady = (db.pending||[]).filter(function(a){ return !a._sending && !a._sendFailed; });
  document.getElementById('stat-pending').textContent = pendingReady.length;
  document.getElementById('stat-approved').textContent = approved.length;
  document.getElementById('stat-featured').textContent = approved.filter(a=>a.featured).length;
  document.getElementById('stat-users').textContent = users.length;

  /* ── إحصائيات مالية إضافية في الشريط العلوي ── */
  var featuredCount = approved.filter(a=>a.featured).length;
  var verifiedCount = users.filter(function(u){ return !!u.verified; }).length;
  var featuredPrice = Number(settings.featuredPrice||50);
  var verifyPrice = Number(settings.verifyPrice||100);
  var totalRevenue = (featuredCount*featuredPrice) + (verifiedCount*verifyPrice);
  var totalMarketValue = approved.reduce(function(s,a){ return s+Number(a.price||0); },0);
  var avgPrice = approved.length ? Math.round(totalMarketValue/approved.length) : 0;

  var elVerified = document.getElementById('stat-verified');
  var elAvgPrice = document.getElementById('stat-avgprice');
  var elRevenue = document.getElementById('stat-revenue');
  var elMarketVal = document.getElementById('stat-marketvalue');
  if(elVerified) elVerified.textContent = verifiedCount;
  if(elAvgPrice) elAvgPrice.textContent = avgPrice>=1000 ? Math.round(avgPrice/1000)+'k' : avgPrice;
  if(elRevenue) elRevenue.textContent = totalRevenue>=1000 ? (totalRevenue/1000).toFixed(1).replace(/\.0$/,'')+'k' : totalRevenue;
  if(elMarketVal) elMarketVal.textContent = totalMarketValue>=1000000 ? (totalMarketValue/1000000).toFixed(1).replace(/\.0$/,'')+'M' : (totalMarketValue>=1000 ? Math.round(totalMarketValue/1000)+'k' : totalMarketValue);
}

function renderAdminPanel(){
  updateAdminStats();
  var db=loadDB();
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var plist=document.getElementById('pending-list');
  // ✅ استبعد الإعلانات اللي لسه بتترسل في الخلفية (_sending) أو فشلت (_sendFailed) —
  // دي أعلام محلية فقط على جهاز صاحب الإعلان، ولسه معندهاش بيانات كاملة (صور/كود رسمي)
  // ولسه مش موجودة فعلياً في Firestore، فلا يصح للأدمن نشرها أو رفضها قبل وصولها فعلياً
  var pendingReady = (db.pending||[]).filter(function(a){ return !a._sending && !a._sendFailed; });

  if(!pendingReady.length){
    plist.innerHTML='<div class="empty-admin">✅ لا توجد إعلانات في الانتظار</div>';
  } else {
    plist.innerHTML='<div class="sec-header"><div class="sec-header-title">⏳ قيد المراجعة <span class="sec-badge sec-badge-red">'+pendingReady.length+'</span></div></div>'+
      pendingReady.map(function(a){
        var thumbs=a.photos&&a.photos.length
          ?'<div style="display:flex;gap:6px;margin:10px 0;flex-wrap:wrap">'+a.photos.slice(0,4).map(function(p){return '<img src="'+p+'" style="width:72px;height:72px;border-radius:12px;object-fit:cover;border:1.5px solid #eaeef4">';}).join('')+'</div>':'';
        var dealLabel=(a.dealType==='sale'?'تمليك':'إيجار')+(a.rentType?' ('+a.rentType+')':'');
        var sizeLabel=a.size?((a.propType==='apt'||a.propType==='house'||a.propType==='chalet')?a.size+' غرف':a.size+' م²'):'';
        return '<div class="pending-card">'+
          '<div class="pending-info">'+(pl[a.propType]||a.propType)+' · '+dealLabel+' · '+escapeHTML(a.region)+'</div>'+
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">'+
            '<span style="background:#f0f4f8;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#4a5a72">👤 '+escapeHTML(a.ownerName)+'</span>'+
            '<span style="background:#f0f4f8;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#4a5a72">📞 '+escapeHTML(a.phone)+' <button onclick="copyPhone(\''+String(a.phone||'').replace(/[^0-9+]/g,'')+'\')" style="background:none;border:none;cursor:pointer;font-size:11px;padding:0">📋</button></span>'+
            '<span style="background:linear-gradient(135deg,#fef9ec,#fef3c7);border:1px solid rgba(201,168,76,.3);border-radius:8px;padding:4px 10px;font-size:11px;font-weight:900;color:#92400e">💰 '+Number(a.price).toLocaleString('ar-EG')+' ج.م</span>'+
            (sizeLabel?'<span style="background:#f0f4f8;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#4a5a72">📐 '+sizeLabel+'</span>':'')+
            (a.nearSea?'<span style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#0369a1">🌊 '+a.nearSea+'</span>':'')+
            (a.finishVal?'<span style="background:#f5f3ff;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:700;color:#6d28d9">🎨 '+a.finishVal+'</span>':'')+
          '</div>'+
          '<div style="font-size:11px;color:#9aaabb;margin-bottom:8px">🕐 '+a.submittedAt+'</div>'+
          thumbs+
          (a.desc?'<div style="font-size:12px;color:#4a5a72;background:#f9fafc;padding:12px 14px;border-radius:12px;margin-bottom:12px;line-height:1.8;border:1px solid #eaeef4">'+escapeHTML(a.desc)+'</div>':'')+
          '<div class="pending-actions">'+
            '<button class="btn-approve" onclick="approveAd(\''+a.id+'\')">✅ نشر الإعلان</button>'+
            '<button class="btn-reject" onclick="rejectAd(\''+a.id+'\')">❌ رفض</button>'+
          '</div></div>';
      }).join('');
  }

  var asec=document.getElementById('approved-section');
  var approved=db.approved||[];
  if(approved.length){
    asec.innerHTML='<div class="sec-header" style="margin-top:20px"><div class="sec-header-title">✅ منشورة <span class="sec-badge sec-badge-green">'+approved.length+'</span></div></div>'+
      approved.map(function(a){
        var isFeatured=!!a.featured;
        var imgEl=a.photos&&a.photos.length
          ?'<img class="approved-card-img" src="'+a.photos[0]+'" style="object-fit:cover">'
          :'<div class="approved-card-img">'+(({apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'})[a.propType]||'🏠')+'</div>';
        return '<div class="approved-card'+(isFeatured?' is-featured':'')+'">'+imgEl+
          '<div class="approved-card-info">'+
            '<div class="approved-card-title">'+(isFeatured?'⭐ ':'')+( pl[a.propType]||'عقار')+' · '+escapeHTML(a.region)+'</div>'+
            '<div class="approved-card-sub">👤 '+escapeHTML(a.ownerName)+' · 📞 '+escapeHTML(a.phone)+'</div>'+
            '<div class="approved-card-price">'+Number(a.price).toLocaleString('ar-EG')+' ج.م</div>'+
          '</div>'+
          '<div class="approved-card-actions">'+
            '<button class="ac-btn ac-star'+(isFeatured?' on':'')+'" onclick="toggleFeaturedAd(\''+a.id+'\')" title="'+(isFeatured?'إلغاء التمييز':'تمييز')+'">⭐</button>'+
            '<button class="ac-btn ac-del" onclick="deleteAd(\''+a.id+'\')" title="حذف">🗑️</button>'+
          '</div>'+
        '</div>';
      }).join('');
  } else {
    asec.innerHTML='';
  }
}

function renderFeaturedTab(){
  var db=loadDB();
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var featured=(db.approved||[]).filter(a=>a.featured);
  var el=document.getElementById('featured-list');
  if(!featured.length){
    el.innerHTML='<div class="empty-admin">⭐ لا توجد إعلانات مميزة حالياً</div>';return;
  }
  el.innerHTML='<div class="sec-header"><div class="sec-header-title">⭐ الإعلانات المميزة <span class="sec-badge sec-badge-gold">'+featured.length+'</span></div></div>'+
    featured.map(function(a){
      var imgEl=a.photos&&a.photos.length
        ?'<img class="approved-card-img" src="'+a.photos[0]+'" style="object-fit:cover">'
        :'<div class="approved-card-img">'+(({apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'})[a.propType]||'🏠')+'</div>';
      return '<div class="approved-card is-featured">'+imgEl+
        '<div class="approved-card-info">'+
          '<div class="approved-card-title">⭐ '+(pl[a.propType]||'عقار')+' · '+escapeHTML(a.region)+'</div>'+
          '<div class="approved-card-sub">👤 '+escapeHTML(a.ownerName)+'</div>'+
          '<div class="approved-card-price">'+Number(a.price).toLocaleString('ar-EG')+' ج.م</div>'+
        '</div>'+
        '<div class="approved-card-actions">'+
          '<button class="ac-btn ac-star on" onclick="toggleFeaturedAd(\''+a.id+'\')" title="إلغاء التمييز">⭐</button>'+
          '<button class="ac-btn ac-del" onclick="deleteAd(\''+a.id+'\')" title="حذف">🗑️</button>'+
        '</div>'+
      '</div>';
    }).join('');
}

/* وضع عرض رسوم النشاط في لوحة الإحصائيات: 'days' أيام أو 'months' شهور — يُحفظ بين إعادة الرسم */
var _statsChartMode = 'days';
function setStatsChartMode(mode){
  if(mode!=='days' && mode!=='months') return;
  if(_statsChartMode===mode) return;
  _statsChartMode = mode;
  renderStatsPanel();
}

function renderStatsPanel(){
  var db=loadDB(); var users=loadUsers(); var settings=loadSettings();
  var approved=db.approved||[];
  var pending=db.pending||[];
  var featured=approved.filter(a=>a.featured);
  // By type
  var byType={apt:0,house:0,chalet:0,land:0,shop:0};
  approved.forEach(a=>byType[a.propType]=(byType[a.propType]||0)+1);
  // By region
  var byRegion={};
  approved.forEach(a=>{byRegion[a.region]=(byRegion[a.region]||0)+1;});
  var regionRows=Object.entries(byRegion).sort((a,b)=>b[1]-a[1]).slice(0,6);
  var totalPrice=approved.reduce((s,a)=>s+Number(a.price||0),0);
  var avgPrice=approved.length?Math.round(totalPrice/approved.length):0;

  /* ══ إحصائيات مالية ══ */
  var featuredPrice = Number(settings.featuredPrice||50);
  var verifyPrice = Number(settings.verifyPrice||100);
  var verifiedUsers = users.filter(function(u){ return !!u.verified; });
  var verifiedCount = verifiedUsers.length;
  var featuredRevenue = featured.length * featuredPrice;
  var verifyRevenue = verifiedCount * verifyPrice;
  var totalRevenue = featuredRevenue + verifyRevenue;
  // إجمالي قيمة كل العقارات المعروضة على المنصة (مؤشر لحجم السوق مش دخل فعلي)
  var totalMarketValue = totalPrice;
  // متوسط دخل تقديري لكل إعلان منشور (لو حبيت تقيس الكفاءة)
  var revenuePerApprovedAd = approved.length ? Math.round(totalRevenue/approved.length) : 0;
  // القيمة الإجمالية للعقارات حسب المنطقة (لأعلى 5 مناطق من ناحية القيمة، مش العدد)
  var valueByRegion={};
  approved.forEach(function(a){ valueByRegion[a.region]=(valueByRegion[a.region]||0)+Number(a.price||0); });
  var valueRegionRows=Object.entries(valueByRegion).sort((a,b)=>b[1]-a[1]).slice(0,5);
  var maxRegionValue = valueRegionRows.length ? valueRegionRows[0][1] : 0;
  // توزيع الحسابات حسب النوع (سمسار/مالك/شركة)
  var byAccType={'سمسار':0,'مالك':0,'شركة تسويق عقاري':0};
  users.forEach(function(u){
    var t=u.profile_type;
    if(t && byAccType[t]!==undefined) byAccType[t]++;
  });
  var totalAccTyped = byAccType['سمسار']+byAccType['مالك']+byAccType['شركة تسويق عقاري'];

  /* ══ بيانات الرسوم البيانية على مر الوقت (أيام أو شهور حسب اختيار الأدمن) ══ */
  var CHART_DAYS = 14;
  var CHART_MONTHS = 6;
  var _bucketFn = _statsChartMode==='months' ? _bucketByMonth : _bucketByDay;
  var _bucketWindow = _statsChartMode==='months' ? CHART_MONTHS : CHART_DAYS;
  var _chartUnitLabel = _statsChartMode==='months' ? ('آخر '+_bucketWindow+' أشهر') : ('آخر '+_bucketWindow+' يوم');
  var allAdsForChart = approved.concat(pending);
  var adsNewPerDay = _bucketFn(allAdsForChart, function(a){ return a.submitted_ts||a.submittedAt; }, _bucketWindow);
  var usersNewPerDay = _bucketFn(users, function(u){ return u.joinedAt; }, _bucketWindow);
  var usersCumulative = _cumulative(usersNewPerDay);
  var featuredPerDay = _bucketFn(featured, function(a){ return a.submitted_ts||a.submittedAt; }, _bucketWindow);
  var verifiedPerDay = _bucketFn(verifiedUsers, function(u){ return u.joinedAt; }, _bucketWindow);
  // دخل تقريبي لكل نقطة زمنية (يوم أو شهر) = (تمييز جديد × سعر التمييز) + (توثيق جديد × سعر التوثيق)
  // ملاحظة: تاريخ التوثيق مش متسجل فعلياً، فبنستخدم تاريخ انضمام الحساب كتقريب لتوزيع الدخل بمرور الوقت
  var revenuePerDay = featuredPerDay.map(function(fp,i){
    var vp = verifiedPerDay[i];
    return {key:fp.key, date:fp.date, count:(fp.count*featuredPrice)+(vp.count*verifyPrice)};
  });

  document.getElementById('stats-content').innerHTML=
    '<div class="settings-section">'+
      '<div class="settings-section-title">📊 نظرة عامة</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+
        statCard('📋','إجمالي الإعلانات',approved.length+pending.length,'#023e8a')+
        statCard('✅','منشورة',approved.length,'#0a7a4a')+
        statCard('⏳','قيد المراجعة',pending.length,'#92400e')+
        statCard('⭐','مميزة',featured.length,'#b45309')+
        statCard('👥','المستخدمون',users.length,'#5b21b6')+
        statCard('💰','متوسط سعر العقار',avgPrice.toLocaleString('ar-EG')+' ج.م','#0077b6')+
      '</div>'+
    '</div>'+
    '<div class="settings-section finance-section" style="background:linear-gradient(135deg,#0a1628,#0d1e40);border-radius:16px;padding:16px">'+
      '<div class="settings-section-title" style="color:#e8d08a;display:flex;align-items:center;gap:6px">💵 الإحصائيات المالية <span style="font-size:9px;font-weight:700;color:rgba(232,208,138,.7);background:rgba(201,168,76,.15);padding:2px 8px;border-radius:50px;border:1px solid rgba(201,168,76,.3)">تقديري</span></div>'+
      '<div style="background:linear-gradient(135deg,#c9a84c,#e8d08a);border-radius:14px;padding:16px;text-align:center;margin:10px 0 12px;box-shadow:0 6px 20px rgba(201,168,76,.25)">'+
        '<div style="font-size:11px;font-weight:800;color:#5a4712;margin-bottom:4px">إجمالي الدخل التقديري</div>'+
        '<div style="font-size:26px;font-weight:900;color:#0a1628">'+totalRevenue.toLocaleString('ar-EG')+' <span style="font-size:14px">ج.م</span></div>'+
        '<div style="font-size:10px;color:#5a4712;margin-top:4px;font-weight:700">من رسوم التمييز + التوثيق</div>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">'+
        financeCard('⭐','دخل التمييز',featuredRevenue,featured.length+' إعلان × '+featuredPrice.toLocaleString('ar-EG')+' ج.م','#fbbf24')+
        financeCard('🏅','دخل التوثيق',verifyRevenue,verifiedCount+' حساب × '+verifyPrice.toLocaleString('ar-EG')+' ج.م','#60a5fa')+
      '</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+
        financeCard('📈','متوسط دخل / إعلان منشور',revenuePerApprovedAd,'تقدير تقريبي','#34d399')+
        financeCard('🏘️','إجمالي قيمة السوق',totalMarketValue,approved.length+' عقار معروض','#a78bfa')+
      '</div>'+
    '</div>'+
    '<div class="settings-section">'+
      '<div class="settings-section-title" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">'+
        '<span>📈 النشاط على مر الوقت</span>'+
        '<div style="display:flex;align-items:center;gap:8px">'+
          '<span style="font-size:9px;font-weight:700;color:#9aaabb;text-transform:none;letter-spacing:0">'+_chartUnitLabel+'</span>'+
          '<div style="display:flex;background:#eef2f8;border-radius:50px;padding:3px;gap:2px">'+
            '<button onclick="setStatsChartMode(\'days\')" style="border:none;cursor:pointer;padding:5px 12px;border-radius:50px;font-size:10px;font-weight:800;font-family:inherit;transition:all .2s;'+(_statsChartMode==='days'?'background:#023e8a;color:#fff;box-shadow:0 2px 8px rgba(2,62,138,.3)':'background:transparent;color:#5b6b80')+'">أيام</button>'+
            '<button onclick="setStatsChartMode(\'months\')" style="border:none;cursor:pointer;padding:5px 12px;border-radius:50px;font-size:10px;font-weight:800;font-family:inherit;transition:all .2s;'+(_statsChartMode==='months'?'background:#023e8a;color:#fff;box-shadow:0 2px 8px rgba(2,62,138,.3)':'background:transparent;color:#5b6b80')+'">شهور</button>'+
          '</div>'+
        '</div>'+
      '</div>'+
      chartCard('👥','مستخدمون جدد',usersNewPerDay,'#5b21b6')+
      chartCard('📊','إجمالي المستخدمين (تراكمي)',usersCumulative,'#0077b6',{cumulative:true})+
      chartCard('🏠','إعلانات جديدة',adsNewPerDay,'#0a7a4a')+
      chartCard('💵','الدخل التقديري '+(_statsChartMode==='months'?'الشهري':'اليومي'),revenuePerDay,'#c9a84c',{isMoney:true})+
    '</div>'+
    (valueRegionRows.length?'<div class="settings-section">'+
      '<div class="settings-section-title">💎 أعلى المناطق قيمةً (إجمالي أسعار العقارات)</div>'+
      valueRegionRows.map(function(r){return valueBar(r[0],r[1],maxRegionValue,'#c9a84c');}).join('')+
    '</div>':'')+
    '<div class="settings-section">'+
      '<div class="settings-section-title">🏠 الإعلانات حسب النوع</div>'+
      typeBar('🏠 شقق',byType.apt||0,approved.length,'#0077b6')+
      typeBar('🏡 بيوت',byType.house||0,approved.length,'#d97706')+
      typeBar('🏖️ شاليهات',byType.chalet||0,approved.length,'#0891b2')+
      typeBar('🌍 أراضي',byType.land||0,approved.length,'#16a34a')+
      typeBar('🏪 محلات',byType.shop||0,approved.length,'#7c3aed')+
    '</div>'+
    (totalAccTyped?'<div class="settings-section">'+
      '<div class="settings-section-title">🧑‍💼 الحسابات حسب النوع</div>'+
      typeBar('🤝 سماسرة',byAccType['سمسار']||0,totalAccTyped,'#0077b6')+
      typeBar('🏠 ملاك',byAccType['مالك']||0,totalAccTyped,'#16a34a')+
      typeBar('🏢 شركات تسويق',byAccType['شركة تسويق عقاري']||0,totalAccTyped,'#7c3aed')+
      '<div style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:11px;color:#5b21b6;font-weight:700">🏅 '+verifiedCount+' من '+users.length+' حساب موثّق</div>'+
    '</div>':'')+
    (regionRows.length?'<div class="settings-section">'+
      '<div class="settings-section-title">📍 أكثر المناطق إعلانات</div>'+
      regionRows.map(function(r){return typeBar(r[0],r[1],approved.length,'#0077b6');}).join('')+
    '</div>':'');
}

function statCard(ico,lbl,val,color){
  return '<div style="background:linear-gradient(135deg,'+color+'18,'+color+'08);border:2px solid '+color+'22;border-radius:14px;padding:14px;text-align:center">'+
    '<div style="font-size:22px">'+ico+'</div>'+
    '<div style="font-size:20px;font-weight:900;color:'+color+';margin:4px 0">'+val+'</div>'+
    '<div style="font-size:11px;color:#3d4a5c;font-weight:700">'+lbl+'</div>'+
  '</div>';
}
function financeCard(ico,lbl,val,sub,color){
  return '<div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:13px;padding:12px;text-align:center;backdrop-filter:blur(6px)">'+
    '<div style="font-size:18px">'+ico+'</div>'+
    '<div style="font-size:16px;font-weight:900;color:'+color+';margin:4px 0">'+Number(val).toLocaleString('ar-EG')+' <span style="font-size:10px">ج.م</span></div>'+
    '<div style="font-size:10px;color:rgba(255,255,255,.65);font-weight:700">'+lbl+'</div>'+
    '<div style="font-size:9px;color:rgba(255,255,255,.4);margin-top:2px">'+sub+'</div>'+
  '</div>';
}
function typeBar(lbl,val,total,color){
  var pct=total?Math.round(val/total*100):0;
  return '<div style="margin-bottom:12px">'+
    '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px">'+
      '<span>'+lbl+'</span><span style="color:'+color+'">'+val+' ('+pct+'%)</span>'+
    '</div>'+
    '<div style="background:#f0f7ff;border-radius:50px;height:10px;overflow:hidden">'+
      '<div style="background:'+color+';width:'+pct+'%;height:100%;border-radius:50px;transition:width .4s"></div>'+
    '</div>'+
  '</div>';
}
function valueBar(lbl,val,maxVal,color){
  var pct=maxVal?Math.round(val/maxVal*100):0;
  return '<div style="margin-bottom:12px">'+
    '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px">'+
      '<span>'+lbl+'</span><span style="color:'+color+'">'+Number(val).toLocaleString('ar-EG')+' ج.م</span>'+
    '</div>'+
    '<div style="background:#faf6ea;border-radius:50px;height:10px;overflow:hidden">'+
      '<div style="background:linear-gradient(90deg,'+color+',#e8d08a);width:'+pct+'%;height:100%;border-radius:50px;transition:width .4s"></div>'+
    '</div>'+
  '</div>';
}

/* ══════════════════════════════════════
   رسوم بيانية للإحصائيات على مر الوقت
   ══════════════════════════════════════ */

/* يحاول يستخرج تاريخ صالح من حقول مختلفة (ISO أولاً، بعدين نص عربي قديم كـ fallback) */
function _parseAnyDate(raw){
  if(!raw) return null;
  var d = new Date(raw);
  if(!isNaN(d.getTime())) return d;
  return null;
}

/* يجمع مصفوفة من العناصر في "دلاء" زمنية (أيام) بين أول تاريخ وآخر تاريخ،
   ويرجع مصفوفة {label, count} بترتيب زمني تصاعدي.
   days: عدد الأيام المطلوب عرضها في الرسم (نافذة زمنية للخلف من النهاردة) */
function _bucketByDay(items, dateGetter, days){
  days = days || 14;
  var now = new Date();
  now.setHours(0,0,0,0);
  var buckets = [];
  var map = {};
  for(var i=days-1; i>=0; i--){
    var d = new Date(now);
    d.setDate(d.getDate()-i);
    var key = d.toISOString().slice(0,10);
    buckets.push({key:key, date:d, count:0});
    map[key]=buckets[buckets.length-1];
  }
  items.forEach(function(it){
    var raw = dateGetter(it);
    var d = _parseAnyDate(raw);
    if(!d) return;
    var key = d.toISOString().slice(0,10);
    if(map[key]) map[key].count++;
  });
  return buckets;
}

/* يجمع مصفوفة من العناصر في "دلاء" زمنية (أشهر) بين أول شهر وآخر شهر،
   ويرجع مصفوفة {key, date, count} بترتيب زمني تصاعدي.
   months: عدد الأشهر المطلوب عرضها في الرسم (نافذة زمنية للخلف من الشهر الحالي) */
function _bucketByMonth(items, dateGetter, months){
  months = months || 6;
  var now = new Date();
  var buckets = [];
  var map = {};
  for(var i=months-1; i>=0; i--){
    var d = new Date(now.getFullYear(), now.getMonth()-i, 1);
    var key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    buckets.push({key:key, date:d, count:0});
    map[key]=buckets[buckets.length-1];
  }
  items.forEach(function(it){
    var raw = dateGetter(it);
    var d = _parseAnyDate(raw);
    if(!d) return;
    var key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    if(map[key]) map[key].count++;
  });
  return buckets;
}

/* نسخة تراكمية (إجمالي حتى كل يوم) — مفيدة لعرض "إجمالي المستخدمين على مر الوقت" */
function _cumulative(buckets){
  var running=0;
  return buckets.map(function(b){
    running += b.count;
    return {key:b.key, date:b.date, count:running};
  });
}

/* يرسم SVG line chart بسيط مع تدرج تحت المنحنى ونقاط + محاور تواريخ مبسطة.
   points: [{key, date, count}], color: hex, valuePrefix/suffix للتنسيق (مثلاً ج.م) */
function renderLineChart(points, color, opts){
  opts = opts || {};
  var w=300, h=132, padL=8, padR=8, padT=24, padB=22;
  var innerW = w-padL-padR, innerH = h-padT-padB;
  var maxVal = Math.max.apply(null, points.map(function(p){return p.count;}).concat([opts.minMax||1]));
  if(maxVal<=0) maxVal=1;
  var n = points.length;
  var stepX = n>1 ? innerW/(n-1) : 0;
  var coords = points.map(function(p,i){
    var x = padL + i*stepX;
    var y = padT + innerH - (p.count/maxVal)*innerH;
    return {x:x,y:y,val:p.count,date:p.date};
  });
  var linePath = coords.map(function(c,i){ return (i===0?'M':'L')+c.x.toFixed(1)+','+c.y.toFixed(1); }).join(' ');
  var areaPath = linePath+' L'+coords[coords.length-1].x.toFixed(1)+','+(padT+innerH)+' L'+coords[0].x.toFixed(1)+','+(padT+innerH)+' Z';
  var gradId = 'chartGrad'+Math.random().toString(36).slice(2,8);
  var _isMonthMode = _statsChartMode==='months';
  // محاور تواريخ: أول ووسط وآخر نقطة بس عشان ميزدحمش
  var labelIdxs = n>1 ? [0, Math.floor((n-1)/2), n-1] : [0];
  var dateLabels = labelIdxs.map(function(i){
    var c = coords[i];
    var lbl = '';
    if(c.date){
      lbl = _isMonthMode
        ? c.date.toLocaleDateString('ar-EG',{month:'short',year:'2-digit'})
        : c.date.toLocaleDateString('ar-EG',{day:'numeric',month:'short'});
    }
    return '<text x="'+c.x.toFixed(1)+'" y="'+(h-6)+'" font-size="8" fill="#8a97ad" text-anchor="middle" font-family="Cairo,sans-serif">'+lbl+'</text>';
  }).join('');
  // تسميات الأرقام فوق كل نقطة على المخطط مباشرة (عدد المستخدمين أو المبلغ المالي)
  // لو النقاط كتير بنعرض رقم كل نقطة تانية أو تالتة عشان ميحصلش تزاحم، مع إظهار آخر نقطة دايماً
  var _labelEvery = n<=8 ? 1 : (n<=16 ? 2 : 3);
  var valueLabels = coords.map(function(c,i){
    var showIt = (i % _labelEvery === 0) || (i === n-1);
    if(!showIt || !c.val) return '';
    var txt = Number(c.val).toLocaleString('ar-EG');
    var ly = Math.max(9, c.y-8);
    return '<text x="'+c.x.toFixed(1)+'" y="'+ly.toFixed(1)+'" font-size="8.5" font-weight="800" fill="'+color+'" text-anchor="middle" font-family="Cairo,sans-serif">'+txt+'</text>';
  }).join('');
  // آخر قيمة كنقطة مميزة
  var lastC = coords[coords.length-1];
  var svg = '<svg viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto;display:block" preserveAspectRatio="none">'+
    '<defs><linearGradient id="'+gradId+'" x1="0" y1="0" x2="0" y2="1">'+
      '<stop offset="0%" stop-color="'+color+'" stop-opacity="0.35"/>'+
      '<stop offset="100%" stop-color="'+color+'" stop-opacity="0"/>'+
    '</linearGradient></defs>'+
    '<path d="'+areaPath+'" fill="url(#'+gradId+')" stroke="none"/>'+
    '<path d="'+linePath+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+
    valueLabels+
    '<circle cx="'+lastC.x.toFixed(1)+'" cy="'+lastC.y.toFixed(1)+'" r="3.5" fill="'+color+'" stroke="white" stroke-width="1.5"/>'+
    dateLabels+
  '</svg>';
  return svg;
}

/* بطاقة رسم بياني كاملة: عنوان + قيمة إجمالية/حالية + الرسم نفسه */
function chartCard(icon, title, points, color, opts){
  opts = opts || {};
  var latest = points.length ? points[points.length-1].count : 0;
  var totalNew = points.reduce(function(s,p){return s+(opts.cumulative?0:p.count);},0);
  var displayVal = opts.cumulative ? latest : totalNew;
  var valLabel = opts.cumulative ? 'الإجمالي حتى الآن' : ('إجمالي الفترة ('+points.length+' يوم)');
  var formattedVal = opts.isMoney ? Number(displayVal).toLocaleString('ar-EG')+' ج.م' : Number(displayVal).toLocaleString('ar-EG');
  return '<div style="margin-bottom:18px">'+
    '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px">'+
      '<div style="font-size:13px;font-weight:800;color:#1a2744;display:flex;align-items:center;gap:6px">'+icon+' '+title+'</div>'+
      '<div style="text-align:left"><div style="font-size:16px;font-weight:900;color:'+color+'">'+formattedVal+'</div><div style="font-size:9px;color:#9aaabb;font-weight:600">'+valLabel+'</div></div>'+
    '</div>'+
    '<div style="background:#fafbfd;border:1px solid #f0f3f9;border-radius:12px;padding:8px 6px 4px">'+
      renderLineChart(points, color, opts)+
    '</div>'+
  '</div>';
}

function toggleFeaturedAd(id){
  var db=loadDB();
  var ad=(db.approved||[]).find(a=>a.id===id);
  if(!ad){toast('⚠️ إعلان غير موجود');return;}
  ad.featured=!ad.featured;
  saveDB(db); updateAdminStats();
  saveAdToSB(ad, 'approved').catch(function(e){ console.error('toggleFeaturedAd SB error:', e.message); });
  // refresh whichever tab is active
  var activeTab=document.querySelector('.admin-tab-content.active');
  if(activeTab){
    var tabId=activeTab.id.replace('atab-','');
    if(tabId==='ads') renderAdminPanel();
    else if(tabId==='featured') renderFeaturedTab();
    else if(tabId==='stats') renderStatsPanel();
  }
  toast(ad.featured?'⭐ تم تمييز الإعلان بالإطار الذهبي':'☆ تم إلغاء تمييز الإعلان');
}

function renderUsersPanel(){
  var users=loadUsers();
  var db=loadDB();
  var el=document.getElementById('users-list');
  if(!users.length){el.innerHTML='<div class="empty-admin">👥 لا يوجد مستخدمون مسجلون بعد</div>';return;}
  el.innerHTML='<div class="sec-header"><div class="sec-header-title">👥 المستخدمون <span class="sec-badge sec-badge-green">'+users.length+'</span></div></div>'+
    users.map(function(u, idx){
      var isBlocked=!!u.blocked;
      var isSubAdmin=!!u.isSubAdmin;
      var myAds=(db.approved||[]).filter(a=>a.phone===u.phone||a.submitterPhone===u.phone).length;
      var myPending=(db.pending||[]).filter(a=>a.phone===u.phone||a.submitterPhone===u.phone).length;
      var hasPass = !!(u.password && u.password.length > 0);
      var passDisplay = hasPass
        ? (isPbkdf2Hash(u.password) ? '(مشفّرة — PBKDF2)' : (/^[a-f0-9]{64}$/i.test(u.password) ? '(مشفّرة — SHA-256 قديم)' : escapeHTML(u.password)))
        : '—';
      var passId = 'upass-'+idx;
      var adminBadge = isSubAdmin ? '<span style="background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;font-size:10px;font-weight:800;padding:2px 8px;border-radius:50px;margin-right:6px">👑 أدمن فرعي</span>' : '';
      return '<div class="user-row" style="flex-wrap:wrap;gap:8px">'+
        '<div style="display:flex;align-items:center;gap:10px;width:100%">'+
          '<div class="user-avatar">'+(isBlocked?'🚫':(isSubAdmin?'👑':'👤'))+'</div>'+
          '<div class="user-info" style="flex:1">'+
            '<div class="user-name">'+escapeHTML(u.phone)+adminBadge+'</div>'+
            '<div class="user-phone">انضم: '+_fmtJoinDate(u.joinedAt)+'</div>'+
            '<div class="user-phone" style="margin-top:2px">📋 '+myAds+' منشور · ⏳ '+myPending+' انتظار</div>'+
            '<div class="user-status '+(isBlocked?'blocked':'active')+'">'+(isBlocked?'🚫 محظور':'✅ نشط')+'</div>'+
          '</div>'+
          '<button class="btn-block '+(isBlocked?'unblock':'block')+'" onclick="toggleBlockUser(\''+escapeHTML(u.phone)+'\')">'+(isBlocked?'✅ رفع حظر':'🚫 حظر')+'</button>'+
        '</div>'+
        // ── أزرار الإجراءات ──
        '<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">'+
          '<button onclick="adminGrantFullAdmin(\''+escapeHTML(u.phone)+'\')" style="background:'+(isSubAdmin?'linear-gradient(135deg,#dc2626,#b91c1c)':'linear-gradient(135deg,#c9a84c,#e8d08a)')+';color:'+(isSubAdmin?'white':'#0a1628')+';border:none;border-radius:10px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:800;font-size:11px;cursor:pointer;flex:1">'+(isSubAdmin?'❌ سحب صلاحيات الأدمن':'👑 منح صلاحيات الأدمن الكاملة')+'</button>'+
          ((myAds+myPending)>0?'<button onclick="adminViewUserAds(\''+escapeHTML(u.phone)+'\',\''+escapeHTML(u.phone)+'\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;border-radius:10px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:800;font-size:11px;cursor:pointer;flex:1">📋 عرض إعلاناته ('+(myAds+myPending)+')</button>':'')+
        '</div>'+
        // ── صف كلمة المرور ──
        '<div style="width:100%;background:#f5f8ff;border:1px solid #e0eaff;border-radius:10px;padding:10px 12px;margin-top:2px">'+
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">'+
            '<div style="font-size:11px;font-weight:700;color:#5a6a8a">🔐 كلمة المرور:</div>'+
            '<div style="display:flex;gap:6px">'+
              (hasPass
                ? '<button onclick="adminTogglePass(\''+passId+'\')" style="background:#0077b6;color:white;border:none;border-radius:8px;padding:5px 10px;font-family:Cairo,sans-serif;font-size:11px;font-weight:700;cursor:pointer">👁️ إظهار</button>'
                : '')+
              '<button onclick="adminResetPass(\''+escapeHTML(u.phone)+'\')" style="background:#dc2626;color:white;border:none;border-radius:8px;padding:5px 10px;font-family:Cairo,sans-serif;font-size:11px;font-weight:700;cursor:pointer">🔑 تعيين جديدة</button>'+
            '</div>'+
          '</div>'+
          '<div id="'+passId+'" style="display:none;margin-top:8px;font-size:12px;color:#1a2744;background:white;border-radius:8px;padding:8px 10px;word-break:break-all;direction:ltr;text-align:left;border:1px solid #e0eaff">'+
            passDisplay+
          '</div>'+
        '</div>'+
      '</div>';
    }).join('');
}

/* إظهار / إخفاء كلمة المرور */
function adminTogglePass(id){
  var el = document.getElementById(id);
  if(!el) return;
  var btn = el.previousElementSibling && el.previousElementSibling.querySelector('button');
  if(el.style.display === 'none'){
    el.style.display = 'block';
    // غيّر نص الزر
    var btns = el.parentElement.querySelectorAll('button');
    if(btns[0]) btns[0].textContent = '🙈 إخفاء';
  } else {
    el.style.display = 'none';
    var btns2 = el.parentElement.querySelectorAll('button');
    if(btns2[0]) btns2[0].textContent = '👁️ إظهار';
  }
}

/* إعادة تعيين كلمة المرور من الأدمن */
async function adminResetPass(phone){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var newPass = prompt('أدخل كلمة المرور الجديدة للمستخدم ' + phone + ':');
  if(!newPass || newPass.trim().length < 4){
    if(newPass !== null) toast('⚠️ كلمة المرور يجب أن تكون 4 أحرف على الأقل');
    return;
  }
  newPass = newPass.trim();
  try{
    var hashed = await hashPassword(newPass);
    var users = loadUsers();
    var u = users.find(function(x){ return x.phone === phone; });
    if(!u){ toast('❌ المستخدم غير موجود'); return; }
    u.password = hashed;
    saveUsers(users);
    await saveUserToSB(u);
    renderUsersPanel();
    toast('✅ تم تعيين كلمة مرور جديدة للمستخدم ' + phone);
  } catch(e){
    console.error('adminResetPass error:', e);
    toast('❌ فشل تعيين كلمة المرور');
  }
}

async function toggleBlockUser(phone){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var users=loadUsers();
  var u=users.find(x=>x.phone===phone);
  if(!u)return;
  var prev=u.blocked; // احفظ الحالة للـ rollback
  u.blocked=!u.blocked;
  saveUsers(users);
  renderUsersPanel();
  toast(u.blocked?'🚫 تم حظر المستخدم':'✅ تم رفع الحظر');
  try{
    await saveUserToSB(u);
  } catch(e){
    console.error('toggleBlockUser SB error:', e.message);
    // rollback — أرجع الحالة القديمة لو فشل الحفظ
    u.blocked=prev;
    saveUsers(users);
    renderUsersPanel();
    toast('⚠️ فشل الحفظ في السيرفر، حاول مجدداً');
  }
}

/* ════════ DB CONNECTION TEST ════════ */
async function testDBConnection(){
  var el = document.getElementById('db-test-result');
  if(el){ el.textContent='⏳ جاري الاختبار...'; el.style.color='#b45309'; el.style.display='block'; }
  var results = [];
  var collections = ['ads','settings','users'];
  var allOk = true;
  for(var i=0;i<collections.length;i++){
    var col = collections[i];
    try{
      var snap = await _db.collection(col).limit(1).get();
      results.push('✅ '+col+' — متاح ('+snap.size+' سجل ظاهر)');
    } catch(e){
      allOk = false;
      results.push('❌ '+col+' — '+e.message);
    }
  }
  var summary = allOk ? '✅ قاعدة البيانات تعمل بشكل صحيح' : '⚠️ يوجد مشكلة في قاعدة البيانات';
  var html = '<div style="font-weight:800;font-size:13px;margin-bottom:8px;color:'+(allOk?'#166534':'#dc2626')+'">'+summary+'</div>';
  html += results.map(function(r){
    return '<div style="font-size:12px;padding:4px 0;border-bottom:1px solid #f0f0f0">'+r+'</div>';
  }).join('');
  if(!allOk){
    html += '<div style="margin-top:10px;padding:10px;background:#fef3c7;border-radius:8px;font-size:11px;color:#92400e;line-height:1.7">'
      +'<b>الحل:</b><br>'
      +'١. افتح <b>Firebase Console → Firestore</b><br>'
      +'٢. تأكد من Firestore Rules تسمح بالوصول<br>'
      +'٣. اضغط اختبار الاتصال مرة أخرى'
    +'</div>';
  }
  if(el){ el.innerHTML=html; el.style.color=''; }
  toast(allOk ? '✅ الاتصال يعمل' : '❌ يوجد مشكلة — راجع النتيجة');
}

function renderSettingsPanel(){
  var s=loadSettings();
  document.getElementById('setting-price').value=s.featuredPrice||'50';
  var vp=document.getElementById('setting-verify-price'); if(vp) vp.value=s.verifyPrice||'100';
  document.getElementById('setting-vodafone').value=s.vodafoneNum||'01005581620';
  document.getElementById('setting-wa').value=s.adminWa||'01040986955';
  document.getElementById('setting-pass').value='';
  // أضف زرار اختبار الاتصال لو مش موجود
  var testSection = document.getElementById('db-test-section');
  if(!testSection){
    var settingsEl = document.getElementById('atab-settings');
    if(settingsEl){
      var sec = document.createElement('div');
      sec.id = 'db-test-section';
      sec.className = 'settings-section';
      sec.innerHTML =
        '<div class="settings-section-title">🔌 اختبار قاعدة البيانات</div>'+
        '<div style="font-size:12px;color:#3d4a5c;margin-bottom:10px">تحقق من الاتصال بـ Firebase Firestore</div>'+
        '<button onclick="testDBConnection()" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;padding:10px 20px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;font-size:13px;cursor:pointer;width:100%;margin-bottom:10px">🔌 اختبار الاتصال</button>'+
        '<div id="db-test-result" style="display:none;background:#f8faff;border:1px solid #e0e8f0;border-radius:12px;padding:12px;font-family:Cairo,sans-serif;line-height:1.8"></div>';
      settingsEl.insertBefore(sec, settingsEl.firstChild);
    }
  }
}
/* ── حذف ملفات التخزين المرتبطة بالإعلانات المُمرَّرة ──
   ⚠️ ملاحظة مهمة: الحذف الفعلي من Cloudinary بيحتاج توقيع بالـ API Secret،
   وده سري ومينفعش يتحط في كود الفرونت-إند (لو اتحط أي حد فاتح الصفحة يقدر
   ياخده ويتحكم في الحساب بالكامل). فبالتالي الدالة دي مبقتش بتحذف حاجة فعلياً
   من Cloudinary — بترجع 0 دايماً وبتسجل تحذير في الـ console بس، عشان الكود
   اللي بينادي عليها (زي clearAllData) يكمل شغله عادي من غير ما يفشل.
   لو عايز حذف فعلي من Cloudinary، ده محتاج سيرفر خلفي بسيط (زي Cloud Function
   أو Worker) بيحمل الـ API Secret ويعمل استدعاء موقّع لـ /image/destroy. */
async function deleteAllStorageAssets(allAds){
  var count = 0;
  var seen = {};
  (allAds || []).forEach(function(ad){
    if(!ad || !ad.photos || !ad.photos.length) return;
    ad.photos.forEach(function(url){
      if(!url || seen[url]) return;
      seen[url] = true;
      if(url.indexOf('res.cloudinary.com') !== -1) count++;
    });
  });
  if(count > 0){
    console.warn('[deleteAllStorageAssets] ' + count + ' ملف على Cloudinary لن يُحذف تلقائياً — الحذف المباشر من المتصفح غير مدعوم بدون سيرفر خلفي موقّع. الروابط ستبقى فعّالة على Cloudinary حتى تُحذف يدوياً من الـ Dashboard أو عبر سيرفر خلفي.');
  }
  return 0;
}

/* helper: يحذف مجموعة من docs على دفعات بحجم 500 (حد Firebase) */
async function _deleteDocsInBatches(docs){
  var BATCH_SIZE = 500;
  for(var i = 0; i < docs.length; i += BATCH_SIZE){
    var batch = _db.batch();
    docs.slice(i, i + BATCH_SIZE).forEach(function(d){ batch.delete(d.ref); });
    await batch.commit();
  }
}

async function clearAllData(){
  var ok = await showConfirmModal({icon:'⚠️',title:'مسح كل البيانات',msg:'هتمسح كل الإعلانات والمستخدمين والإعدادات والصور من الخادم والذاكرة نهائياً، وهيرجع عداد ترقيم الإعلانات لـ 1 من جديد\n\nمتعملش كده غير لو متأكد!',okText:'امسح كل حاجة',okColor:'linear-gradient(135deg,#dc2626,#7f1d1d)',cancelText:'إلغاء'});
  if(!ok) return;

  toast('⏳ جاري مسح البيانات...');

  var errors = [];

  /* ── يحذف مجموعة كاملة من Firestore، ثم يعيد الفحص فعلياً للتأكد إنها فاضية ──
     يحاول الحذف حتى 3 مرات لو لقى مستندات باقية (مثلاً بسبب فشل جزئي أو مستند أُضيف
     أثناء العملية)، ويرجّع العدد الحقيقي المتبقي فعلاً بعد كل المحاولات، بدل افتراض النجاح. */
  async function _deleteCollectionVerified(name){
    var remaining = 0;
    for(var attempt = 0; attempt < 3; attempt++){
      var snap = await _db.collection(name).get();
      if(snap.size === 0){ remaining = 0; break; }
      await _deleteDocsInBatches(snap.docs);
      // إعادة فحص فعلية بعد الحذف — لا نفترض النجاح فقط لأن commit() لم يرمِ خطأ
      var recheck = await _db.collection(name).get();
      remaining = recheck.size;
      if(remaining === 0) break;
    }
    return remaining; // 0 = تأكدنا إنها فاضية فعلاً، غير ذلك = عدد المستندات التي رفضت الحذف
  }

  /* ══ 0+1. جلب الإعلانات (للصور) ثم حذف المجموعة بالكامل مع تأكيد فعلي ══ */
  var allAdsToDelete = [];
  try {
    var adsSnap = await _db.collection('ads').get();
    allAdsToDelete = adsSnap.docs.map(function(d){
      var r = d.data();
      return r.data || {};
    });
    var adsRemaining = await _deleteCollectionVerified('ads');
    if(adsRemaining > 0) errors.push('ads: تعذّر حذف ' + adsRemaining + ' إعلان بعد 3 محاولات');
  } catch(e){
    errors.push('ads: ' + e.message);
    try {
      var db = loadDB();
      allAdsToDelete = (db.approved || []).concat(db.pending || []);
    } catch(e2){}
  }

  /* ══ 2. مسح كل المستخدمين من Firebase مع تأكيد فعلي ══ */
  try {
    var usersRemaining = await _deleteCollectionVerified('users');
    if(usersRemaining > 0) errors.push('users: تعذّر حذف ' + usersRemaining + ' مستخدم بعد 3 محاولات');
  } catch(e){ errors.push('users: ' + e.message); }

  /* ══ 3. مسح الإعدادات من Firebase مع تأكيد فعلي ══ */
  try {
    var settRemaining = await _deleteCollectionVerified('settings');
    if(settRemaining > 0) errors.push('settings: تعذّر حذف ' + settRemaining + ' مستند بعد 3 محاولات');
  } catch(e){ errors.push('settings: ' + e.message); }

  /* ══ 3.5. تصفير عداد أرقام الإعلانات (ad_counter) بشكل صريح ومضمون ──
     خطوة مستقلة تُنفَّذ دائماً بعد حذف settings أعلاه (حتى لو كانت settings فاضية أصلاً
     أو فشل حذفها جزئياً)، فيبدأ أول إعلان جديد من رقم 1. */
  try {
    await _db.collection('settings').doc('ad_counter').set({ key:'ad_counter', value: '0' }, { merge: false });
  } catch(e){ errors.push('ad_counter: ' + e.message); }

  /* ══ 4. فحص صور Cloudinary (بدون حذف فعلي — راجع ملاحظة الدالة) ══ */
  var cloudCount = 0;
  try {
    cloudCount = await deleteAllStorageAssets(allAdsToDelete);
  } catch(e){ errors.push('cloudinary-storage: ' + e.message); }

  /* ══ 5. مسح localStorage كاملاً (كل المفاتيح) ══ */
  ['fares_ads','fares_views','fares_favs','fares_users','fares_ad_counter',
   'fares_current_user','fares_broker_profile','fares_saved_phones',
   'fares_db_cache','fares_users_cache','fares_settings_cache',
   'diyar_recently_viewed'].forEach(function(k){
    localStorage.removeItem(k);
  });

  /* ══ 6. مسح الـ cache في الذاكرة ══ */
  _dbCache = null;
  _dbCacheTime = 0;
  _usersCache = null;
  _settingsCache = null;
  currentUser = null;

  /* ══ 7. مسح Service Worker Cache ══ */
  try {
    if('caches' in window) {
      var cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(function(n){ return caches.delete(n); }));
    }
  } catch(e){ /* ignore */ }

  if(errors.length){
    toast('⚠️ تم المسح جزئياً — أخطاء: ' + errors.join(', '));
  } else {
    var cloudMsg = cloudCount > 0 ? ' + ' + cloudCount + ' صورة' : '';
    toast('✅ تم مسح كل البيانات وتصفير عداد الإعلانات (سيبدأ التالي من 1)' + cloudMsg);
  }
  setTimeout(function(){ location.reload(); }, 2000);
}
async function saveSettings(){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var newPass=document.getElementById('setting-pass').value.trim();
  var s={
    featuredPrice:document.getElementById('setting-price').value,
    verifyPrice:(document.getElementById('setting-verify-price')||{value:'100'}).value,
    vodafoneNum:document.getElementById('setting-vodafone').value,
    adminWa:document.getElementById('setting-wa').value
  };
  // احتفظ بكلمة السر الحالية لو ما في تغيير
  var existing = loadSettings();
  s.adminPass = existing.adminPass || ADMIN_PASS;
  if(newPass && newPass.length>=4){
    s.adminPass = await hashPassword(newPass); // حفظ الـ hash مش النص الصريح
    _saveSettingsCore(s);
    toast('✅ تم حفظ الإعدادات وتغيير كلمة السر');
  } else {
    _saveSettingsCore(s);
    toast('✅ تم حفظ الإعدادات');
  }
  // ── تحديث فوري للإحصائيات المالية بعد تغيير أسعار التمييز/التوثيق ──
  updateAdminStats();
  var _activeAdminTab = document.querySelector('.admin-tab-content.active');
  if(_activeAdminTab && _activeAdminTab.id === 'atab-stats') renderStatsPanel();
}

async function approveAd(id){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var db=loadDB();
  var idx=db.pending.findIndex(a=>a.id===id);
  if(idx===-1){toast('إعلان غير موجود');return;}
  if(db.pending[idx]._sending){toast('⏳ الإعلان لسه بيترسل، استنى شوية وحاول تاني');return;}
  var ad=db.pending.splice(idx,1)[0];
  if(!db.approved) db.approved=[];
  db.approved.unshift(ad);
  saveDB(db);
  try{
    await _upsertAdSB(ad,'approved');
    _dbCacheTime = 0;
    await loadDBAsync(true);
  } catch(e){ console.error('approveAd error:', e.message); toast('❌ خطأ في النشر: '+e.message); return; }
  if(typeof _aiAdsCache !== 'undefined') _aiAdsCache = null;
  renderAdminPanel(); updateNotifDot();
  toast('✅ تم نشر الإعلان وإشعار المعلن');
  // إشعار حقيقي للمستخدم لو التطبيق مفتوح
  notifyUserAdApproved(ad);
  var clean=ad.phone.replace(/\s/g,'').replace(/^0/,'20');
  var msg='مرحباً '+ad.ownerName+' 🎉\n\nتم قبول ونشر إعلانك على موقع *ديار* 🏠\n\nإعلانك متاح الآن للجميع على الموقع.\nشكراً لثقتك بنا! 🌊';
  window.open('https://wa.me/'+clean+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}

function notifyUserAdApproved(ad){
  // إشعار للمستخدم لو التطبيق مفتوح
  if(currentUser && (currentUser.phone === ad.phone || currentUser.phone === ad.submitterPhone)){
    showSmartToast('🎉', 'تم قبول إعلانك!', '', 'success', 8000);
  }
  // إشعار النظام لو مسموح
  if('Notification' in window && Notification.permission === 'granted'){
    new Notification('ديار 🏠', {
      body: 'تم قبول ونشر إعلانك · ' + ad.ownerName,
      icon: '/icon-192.png'
    });
  }
  // إشعار Push حقيقي (حتى لو التطبيق مقفول) للجهاز صاحب الرقم
  sendPushToUser(
    ad.submitterPhone || ad.phone,
    'تم قبول إعلانك 🎉',
    'تم نشر إعلانك على ديار وأصبح متاحًا للجميع الآن.',
    'https://dyarapp.vercel.app/'
  );
}

async function rejectAd(id){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var db=loadDB();
  var idx=db.pending.findIndex(a=>a.id===id);
  if(idx===-1){toast('إعلان غير موجود');return;}
  if(db.pending[idx]._sending){toast('⏳ الإعلان لسه بيترسل، استنى شوية وحاول تاني');return;}
  var ad=db.pending.splice(idx,1)[0];
  saveDB(db);
  try{
    await deleteAdFromSB(id);
    _dbCacheTime = 0;
    await loadDBAsync(true);
  } catch(e){ console.error('rejectAd error:', e.message); }
  renderAdminPanel(); updateNotifDot();
  toast('🗑️ تم رفض الإعلان');
  sendPushToUser(
    ad.submitterPhone || ad.phone,
    'نأسف، تم رفض إعلانك',
    'لم يتم قبول إعلانك على ديار حاليًا. يمكنك تعديل البيانات والمحاولة مرة أخرى.',
    'https://dyarapp.vercel.app/'
  );
  var clean=ad.phone.replace(/\s/g,'').replace(/^0/,'20');
  var msg='مرحباً '+ad.ownerName+'\n\nللأسف لم يتم قبول إعلانك على موقع *ديار* حالياً.\n\nيمكنك التواصل معنا لمعرفة السبب أو إعادة المحاولة بعد التعديل.';
  window.open('https://wa.me/'+clean+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}

async function deleteAd(id){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var db=loadDB();
  db.approved=(db.approved||[]).filter(a=>a.id!==id);
  saveDB(db);
  try{
    await deleteAdFromSB(id);
    _dbCacheTime = 0;
    await loadDBAsync(true);
  } catch(e){ console.error('deleteAd error:', e.message); }
  renderAdminPanel();
  toast('🗑️ تم حذف الإعلان');
}

/* ════════ MY ADS ════════ */
var _editingAdId = null;
var _editingAdSource = null; // 'pending' or 'approved'

function getMyPhone(){
  if(currentUser && currentUser.phone) return currentUser.phone;
  var bp = loadBrokerProfile();
  if(bp) return bp.linkedPhone || bp.phone;
  return null;
}

function getMyAds(){
  var db = loadDB();
  var myPhone = getMyPhone();
  if(!myPhone) return {pending:[], approved:[]};
  var phones = [myPhone];
  function _match(a){ return phones.some(function(p){ return a.submitterPhone===p || a.phone===p; }); }
  return {
    pending:  (db.pending||[]).filter(_match),
    approved: (db.approved||[]).filter(_match)
  };
}

function updateMyAdsCard(){
  var mine = getMyAds();
  var hasApproved = mine.approved.length > 0;
  var hasPending  = mine.pending.length  > 0;

  // badge + sub على مربع إعلاناتي في broker-home-card
  var ownerBadge = document.getElementById('owner-badge');
  var ownerSub   = document.getElementById('owner-myads-sub');
  if(ownerBadge){
    if(hasPending){ ownerBadge.textContent=mine.pending.length; ownerBadge.style.display='flex'; }
    else ownerBadge.style.display='none';
  }
  if(ownerSub){
    if(hasApproved && hasPending){
      ownerSub.textContent = mine.approved.length + ' منشور · ' + mine.pending.length + ' قيد المراجعة';
    } else if(hasApproved){
      ownerSub.textContent = mine.approved.length + ' إعلان منشور';
    } else if(hasPending){
      ownerSub.textContent = mine.pending.length + ' إعلان قيد المراجعة';
    } else {
      ownerSub.textContent = '';
    }
  }

  // ─── My Ads Card — يظهر فقط لو عنده معلقة بدون منشورة وبدون broker profile ───
  var myAdsCard = document.getElementById('my-ads-card');
  var badge     = document.getElementById('my-ads-badge');
  var hasBrokerProfile = (function(){ var p=loadBrokerProfile(); return !!(p && p.name); })();
  if(myAdsCard){
    if(hasPending && !hasApproved && !hasBrokerProfile){
      myAdsCard.style.display = 'block';
      if(badge){ badge.textContent=mine.pending.length; badge.style.display='flex'; }
      var _mst=document.getElementById('my-ads-sub-text'); if(_mst) _mst.textContent = mine.pending.length + ' إعلان قيد المراجعة';
    } else {
      myAdsCard.style.display = 'none';
    }
  }

  // الإعلانات المعلقة — أظهرها في الهوم لو ما عنده profile
  var el = document.getElementById('home-pending-preview');
  if(el){
    if(hasPending && !hasBrokerProfile){
      renderHomePendingPreview(mine.pending);
    } else {
      el.innerHTML = '';
    }
  }
}

function renderHomePendingPreview(pending){
  var el = document.getElementById('home-pending-preview');
  if(!pending || !pending.length){el.innerHTML='';return;}
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var pe={apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'};
  el.innerHTML = pending.map(function(a){
    var safeId = escapeHTML(a.id||'');
    var safeRegion = escapeHTML(a.region||'');
    var safeAdCode = a.adCode ? escapeHTML(a.adCode) : '';
    var safeSubmittedAt = escapeHTML(a.submittedAt||'');
    var imgHtml = a.photos && a.photos.length
      ? '<img src="'+escapeHTML(a.photos[0])+'" style="width:100%;height:140px;object-fit:cover;border-radius:0">'
      : '<div style="width:100%;height:80px;background:linear-gradient(135deg,#fffbeb,#fef3c7);display:flex;align-items:center;justify-content:center;font-size:44px">'+(pe[a.propType]||'🏠')+'</div>';
    return '<div style="border:2px solid #fbbf24;border-top:none;border-radius:0 0 20px 20px;overflow:hidden;margin-bottom:4px;background:white">'+
      imgHtml+
      '<div style="padding:14px 16px">'+
        '<div style="display:inline-flex;align-items:center;gap:5px;background:#fef3c7;color:#92400e;padding:4px 12px;border-radius:50px;font-size:11px;font-weight:800;border:1px solid #fbbf24;margin-bottom:10px">⏳ قيد المراجعة</div>'+
        '<div style="font-size:15px;font-weight:800;color:#1a2744;margin-bottom:3px">'+(pl[a.propType]||'عقار')+' في '+safeRegion+'</div>'+
        (safeAdCode?'<div style="font-size:11px;color:#a0aec0;font-weight:700;margin-bottom:4px">#'+safeAdCode+'</div>':'')+
        '<div style="font-size:13px;color:#3d4a5c;margin-bottom:6px">💰 '+Number(a.price).toLocaleString('ar-EG')+' ج.م'+(a.size?' · '+((a.propType==='apt'||a.propType==='house'||a.propType==='chalet')?a.size+' غرف':a.size+' م²'):'')+' · 📍 '+safeRegion+'</div>'+
        '<div style="font-size:11px;color:#b45309;margin-bottom:12px">🕐 '+safeSubmittedAt+'</div>'+
        '<button onclick="event.stopPropagation();deleteMyAdFromHome(\''+safeId+'\')" style="background:#fee2e2;color:#dc2626;border:2px solid #fecaca;padding:10px;width:100%;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;font-size:13px;cursor:pointer">🗑️ حذف الإعلان</button>'+
      '</div>'+
    '</div>';
  }).join('');
}

async function deleteMyAdFromHome(id){
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الإعلان',msg:'هل تريد حذف هذا الإعلان؟',okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var db=loadDB();
  db.pending=(db.pending||[]).filter(a=>a.id!==id);
  saveDB(db);
  deleteAdFromSB(id).catch(function(e){ console.error('deleteMyAdFromHome SB error:', e.message); });
  updateNotifDot(); updateMyAdsCard();
  toast('🗑️ تم حذف الإعلان');
}

function renderMyAds(){
  var grid = document.getElementById('myads-grid');
  var searchEl = document.getElementById('myads-search-input');
  if(searchEl) searchEl.value = ''; // ابدأ بدون فلتر بحث عند كل دخول للشاشة
  renderMyAdsRecentSearches();
  // لو الـ cache فارغة، اعرض مؤشر تحميل
  if(!_dbCache && grid){
    grid.innerHTML = '<div style="text-align:center;padding:40px 20px;color:#8a9ab8"><div style="font-size:36px;margin-bottom:12px">⏳</div><div style="font-size:14px;font-weight:700">جاري التحميل...</div></div>';
  } else {
    _doRenderMyAds();
  }
  // حدّث من Supabase دايماً
  loadDBAsync().then(function(){ _doRenderMyAds(); }).catch(function(){ _doRenderMyAds(); });
}

/* ════════ آخر عمليات بحث في "إعلاناتي" — محفوظة محلياً لكل مستخدم ════════ */
var MYADS_RECENT_SEARCHES_MAX = 8;
function _myAdsRecentSearchesKey(){
  var phone = getMyPhone() || 'guest';
  return 'diyar_myads_recent_searches_' + phone;
}
function getMyAdsRecentSearches(){
  try{
    var raw = localStorage.getItem(_myAdsRecentSearchesKey());
    var list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch(e){ return []; }
}
function saveMyAdsRecentSearch(term){
  term = (term || '').trim();
  if(!term) return;
  try{
    var list = getMyAdsRecentSearches();
    // امسح أي تكرار سابق لنفس المصطلح (بدون حساسية لحالة الحروف) ثم ضعه في المقدمة
    list = list.filter(function(t){ return t.toLowerCase() !== term.toLowerCase(); });
    list.unshift(term);
    list = list.slice(0, MYADS_RECENT_SEARCHES_MAX);
    localStorage.setItem(_myAdsRecentSearchesKey(), JSON.stringify(list));
  } catch(e){ /* localStorage غير متاح — تجاهل بصمت */ }
}
function clearMyAdsRecentSearches(){
  try{ localStorage.removeItem(_myAdsRecentSearchesKey()); } catch(e){}
  renderMyAdsRecentSearches();
}
function applyMyAdsRecentSearch(term){
  var searchEl = document.getElementById('myads-search-input');
  if(searchEl){ searchEl.value = term; }
  searchMyAds();
}
/* تُعرض فقط لو خانة البحث فاضية (عشان ماتزاحمش نتائج بحث فعلية) */
function renderMyAdsRecentSearches(){
  var wrap = document.getElementById('myads-recent-searches');
  if(!wrap) return;
  var searchEl = document.getElementById('myads-search-input');
  var isEmpty = !searchEl || !searchEl.value.trim();
  var list = getMyAdsRecentSearches();
  if(!isEmpty || !list.length){ wrap.innerHTML = ''; return; }
  wrap.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin:2px 2px 8px">'+
      '<span style="font-size:11px;color:#8a9ab8;font-weight:700">🕘 عمليات بحث أخيرة</span>'+
      '<span onclick="clearMyAdsRecentSearches()" style="font-size:11px;color:#dc2626;font-weight:700;cursor:pointer">مسح الكل</span>'+
    '</div>'+
    '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">'+
    list.map(function(term){
      var safe = escapeHTML(term);
      return '<span onclick="applyMyAdsRecentSearch(\''+safe.replace(/'/g,"\\'")+'\')" '+
        'style="background:#f6f9ff;border:1.5px solid #e4ecf9;color:#023e8a;padding:6px 12px;border-radius:50px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap">🔍 '+safe+'</span>';
    }).join('')+
    '</div>';
}

/* ── بحث في إعلاناتي — برقم/كود الإعلان أو باسمه (نوع العقار + المنطقة + الكومباوند) ──
   مثال: "105" أو "أرض في كذا" أو اسم منطقة بمفردها. */
var _myAdsSearchSaveTimer = null;
function searchMyAds(){
  _doRenderMyAds();
  renderMyAdsRecentSearches(); // يخفي القائمة فور الكتابة، ويظهرها تاني لو الخانة رجعت فاضية

  // حفظ مصطلح البحث في السجل بعد ما المستخدم يقف عن الكتابة (تفادي تسجيل كل حرف بمفرده)
  var searchEl = document.getElementById('myads-search-input');
  var term = searchEl ? searchEl.value.trim() : '';
  if(_myAdsSearchSaveTimer) clearTimeout(_myAdsSearchSaveTimer);
  if(term){
    _myAdsSearchSaveTimer = setTimeout(function(){ saveMyAdsRecentSearch(term); }, 900);
  }
}

/* ── تطبيع نص عربي لتوحيد أشكال الحروف المختلفة قبل المقارنة ──
   يحوّل: أ/إ/آ → ا ، ة → ه ، ى → ي ، يحذف التشكيل، يوحّد المسافات.
   بيحل تلقائيًا أخطاء زي "ارض" بدل "أرض" أو "شقه" بدل "شقة". */
function _normalizeArabic(s){
  return String(s || '')
    .replace(/[\u064B-\u065F\u0670]/g, '')   // حذف التشكيل (فتحة/ضمة/كسرة/شدة/سكون...)
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/* ── مسافة ليفنشتاين (عدد التعديلات لتحويل كلمة لأخرى) — لاكتشاف الأخطاء الإملائية القريبة ── */
function _levenshtein(a, b){
  if(a === b) return 0;
  var al = a.length, bl = b.length;
  if(!al) return bl;
  if(!bl) return al;
  var prev = new Array(bl + 1);
  var curr = new Array(bl + 1);
  for(var j = 0; j <= bl; j++) prev[j] = j;
  for(var i = 1; i <= al; i++){
    curr[0] = i;
    for(var k = 1; k <= bl; k++){
      var cost = (a[i-1] === b[k-1]) ? 0 : 1;
      curr[k] = Math.min(prev[k] + 1, curr[k-1] + 1, prev[k-1] + cost);
    }
    var tmp = prev; prev = curr; curr = tmp;
  }
  return prev[bl];
}

/* ── قاموس مرادفات/أخطاء إملائية شائعة لأنواع العقارات (مُطبَّعة مسبقاً) ──
   المفتاح: propType الفعلي في قاعدة البيانات. القيمة: كل الصيغ التي قد يكتبها المستخدم. */
var _MYADS_TYPE_SYNONYMS = {
  apt:   ['شقه','شقق','شقة','apartment','شقتين'],
  house: ['بيت','بيوت','منزل','فيلا','فله','فيله','house','دوبلكس'],
  chalet:['شاليه','شاليهات','شاله','شالية','شليه','chalet'],
  land:  ['ارض','اراضي','ارضي','قطعه ارض','قطعة ارض','land'],
  shop:  ['محل','محلات','دكان','مول','shop']
};

/* لو الكلمة المكتوبة قريبة إملائيًا (مسافة تحرير ≤1 للكلمات القصيرة، ≤2 للطويلة)
   من أي مرادف نوع عقار، رجّع propType المطابق. غير ذلك رجّع null. */
function _fuzzyMatchPropType(normalizedWord){
  if(!normalizedWord || normalizedWord.length < 2) return null;
  var bestType = null, bestDist = Infinity;
  Object.keys(_MYADS_TYPE_SYNONYMS).forEach(function(type){
    _MYADS_TYPE_SYNONYMS[type].forEach(function(syn){
      var normSyn = _normalizeArabic(syn);
      var maxAllowed = normSyn.length <= 3 ? 1 : 2; // كلمات قصيرة (بيت/محل) تحتمل تسامح أقل
      var dist = _levenshtein(normalizedWord, normSyn);
      if(dist <= maxAllowed && dist < bestDist){ bestDist = dist; bestType = type; }
    });
  });
  return bestType;
}

function _matchMyAdSearch(a, q){
  if(!q) return true;
  var pl = {apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var typeLabel = pl[a.propType] || 'عقار';
  var normQ = _normalizeArabic(q);

  // ── تطابق مباشر (مطبّع) على النص الكامل: الكود، النوع، المنطقة، الكومباوند ──
  var haystack = _normalizeArabic([
    a.adCode || '',
    typeLabel,
    a.region || '',
    a.compoundName || '',
    typeLabel + ' في ' + (a.region || '')
  ].join(' '));
  if(haystack.indexOf(normQ) !== -1) return true;

  // ── تطابق متسامح مع الأخطاء الإملائية: كل كلمة في بحث المستخدم تُقارن بمرادفات نوع العقار ──
  var queryWords = normQ.split(' ').filter(Boolean);
  for(var i = 0; i < queryWords.length; i++){
    var matchedType = _fuzzyMatchPropType(queryWords[i]);
    if(matchedType && matchedType === a.propType) return true;
  }
  return false;
}

function _doRenderMyAds(){
  var mine = getMyAds();
  var all = mine.pending.map(function(a){return Object.assign({},a,{_status:'pending'});})
    .concat(mine.approved.map(function(a){return Object.assign({},a,{_status:'approved'});}));
  var grid = document.getElementById('myads-grid');
  var sub = document.getElementById('myads-sub');

  // ── تطبيق البحث (لو المستخدم كاتب في خانة myads-search-input) ──
  var searchEl = document.getElementById('myads-search-input');
  var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
  var totalCount = all.length;
  if(q){ all = all.filter(function(a){ return _matchMyAdSearch(a, q); }); }

  if(!all.length){
    if(q){
      sub.textContent = '';
      grid.innerHTML = '<div class="empty-myads"><div class="eico">🔍</div>'+
        '<div style="font-weight:700;font-size:16px;color:#1a2744;margin-bottom:8px">لا توجد نتائج مطابقة</div>'+
        '<div style="font-size:13px">جرّب رقم الإعلان أو اسمه بشكل مختلف</div></div>';
      return;
    }
    sub.textContent = '';
    grid.innerHTML = '<div class="empty-myads"><div class="eico">📭</div>'+
      '<div style="font-weight:700;font-size:16px;color:#1a2744;margin-bottom:8px">لا توجد إعلانات بعد</div>'+
      '<div style="font-size:13px;margin-bottom:16px">ابدأ بإضافة أول إعلان لك!</div>'+
      '<button onclick="go(\'add\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;padding:13px 28px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:700;cursor:pointer;font-size:15px">➕ أضف إعلان</button></div>';
    return;
  }

  if(q){
    sub.textContent = all.length + ' نتيجة من أصل ' + totalCount;
  } else {
    sub.textContent = all.length + ' إعلان (' + mine.approved.length + ' منشور · ' + mine.pending.length + ' في الانتظار)';
  }
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var pe={apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'};

  grid.innerHTML = all.map(function(a){
    var isFeatured = !!a.featured;
    var isPending  = a._status === 'pending';
    var isSending  = isPending && a._sending;
    var isFailed   = isPending && a._sendFailed;
    var imgHtml = a.photos && a.photos.length
      ? '<img src="'+a.photos[0]+'" alt="">'
      : '';
    var mediaClass = 'mya-media' + (imgHtml ? '' : ' mya-noimg');

    var statusBadge = isFailed
      ? '<span class="my-ad-status" style="background:#fee2e2;color:#dc2626;border:1px solid #fecaca">⚠️ فشل الإرسال</span>'
      : isSending
        ? '<span class="my-ad-status" style="background:#e0f0ff;color:#023e8a;border:1px solid #c8e6ff">📤 جاري الإرسال...</span>'
        : isPending
          ? '<span class="my-ad-status status-pending">⏳ قيد المراجعة</span>'
          : isFeatured
            ? '<span class="my-ad-status status-featured">⭐ مميز ومنشور</span>'
            : '<span class="my-ad-status status-approved">✅ منشور</span>';

    var cardClass = 'my-ad-card' + (isPending?' pending-ad':'') + (isFeatured?' featured-ad':'');

    // Actions row — sending: none | failed: retry+delete | pending: delete only | approved: edit + delete + star
    var actionsHtml;
    if(isSending){
      actionsHtml = ''; // لسه بيتبعت — مفيش إجراءات لحد ما يخلص
    } else if(isFailed){
      actionsHtml = '<div class="my-ad-actions" style="grid-template-columns:1fr 1fr">'+
        '<button class="mya-btn" style="background:#e0f0ff;color:#023e8a" onclick="retryFailedAd(\''+a.id+'\')"><span class="mico">🔄</span>إعادة الإرسال</button>'+
        '<button class="mya-btn mya-del" onclick="deleteMyAd(\''+a.id+'\',\'pending\')"><span class="mico">🗑️</span>حذف</button>'+
      '</div>';
    } else if(isPending){
      actionsHtml = '<div class="my-ad-actions" style="grid-template-columns:1fr">'+
        '<button class="mya-btn mya-del" style="width:100%" onclick="deleteMyAd(\''+a.id+'\',\'pending\')"><span class="mico">🗑️</span>حذف الإعلان</button>'+
      '</div>';
    } else {
      var editBtn = '<button class="mya-btn mya-edit" onclick="openEditModal(\''+a.id+'\',\'approved\')"><span class="mico">✏️</span>تعديل</button>';
      var delBtn  = '<button class="mya-btn mya-del"  onclick="deleteMyAd(\''+a.id+'\',\'approved\')"><span class="mico">🗑️</span>حذف</button>';
      var starBtn = '<button class="mya-btn mya-star'+(isFeatured?' active':'')+'" onclick="requestFeaturedFromMyAds(\''+a.id+'\')"><span class="mico">'+(isFeatured?'⭐':'☆')+'</span>'+(isFeatured?'مميز':'مَيِّز')+'</button>';
      actionsHtml = '<div class="my-ad-actions" style="grid-template-columns:1fr 1fr 1fr">'+editBtn+delBtn+starBtn+'</div>';
    }

    return '<div class="'+cardClass+'">'+
      '<div class="'+mediaClass+'">'+
        imgHtml+
        (imgHtml?'':(pe[a.propType]||'🏠'))+
        statusBadge+
        '<span class="mya-loc-chip">📍 '+escapeHTML(a.region)+'</span>'+
        '<span class="mya-price-chip">'+Number(a.price).toLocaleString('ar-EG')+'<span>ج.م</span></span>'+
      '</div>'+
      '<div class="listing-body">'+
        '<div class="listing-title">'+(pl[a.propType]||'عقار')+(a.compoundName?' — '+escapeHTML(a.compoundName):'')+' في '+a.region+'</div>'+
        '<div class="listing-loc">📍 '+escapeHTML(a.region)+' · 🕐 '+escapeHTML(a.submittedAt)+'</div>'+
      '</div>'+
      actionsHtml+
    '</div>';
  }).join('');
}

async function deleteMyAd(id, source){
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الإعلان',msg:'هل تريد حذف هذا الإعلان؟',okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var db = loadDB();
  if(source === 'pending'){
    db.pending = (db.pending||[]).filter(a=>a.id!==id);
  } else {
    db.approved = (db.approved||[]).filter(a=>a.id!==id);
  }
  saveDB(db);
  deleteAdFromSB(id).catch(function(e){ console.error('deleteMyAd SB error:', e.message); });
  updateMyAdsCard();
  renderMyAds();
  toast('🗑️ تم حذف الإعلان');
}

function openEditModal(id, source){
  var db = loadDB();
  var list = source === 'pending' ? (db.pending||[]) : (db.approved||[]);
  var ad = list.find(a=>a.id===id);
  if(!ad){toast('⚠️ الإعلان غير موجود');return;}
  _editingAdId = id;
  _editingAdSource = source;
  document.getElementById('edit-name').value = ad.ownerName||'';
  document.getElementById('edit-region').value = ad.region||'';
  document.getElementById('edit-price').value = ad.price||'';
  document.getElementById('edit-size').value = ad.size||'';
  document.getElementById('edit-phone').value = ad.phone||'';
  document.getElementById('edit-desc').value = ad.desc||'';
  document.getElementById('edit-size-lbl').textContent = (ad.propType==='apt'||ad.propType==='house'||ad.propType==='chalet')?'عدد الغرف':'المساحة (م²)';
  // ── تحديث display span لـ edit-region sheet ──
  var _erDisp = document.getElementById('edit-region-display');
  if(_erDisp){
    if(ad.region){
      _erDisp.textContent = ad.region;
      _erDisp.className = 'diyar-select-chosen';
    } else {
      _erDisp.textContent = 'اختر المنطقة...';
      _erDisp.className = 'diyar-select-placeholder';
    }
  }
  (function(){var _e=document.getElementById('edit-overlay');if(_e)_e.classList.remove('hidden')})();
}

function closeEditModal(){
  (function(){var _e=document.getElementById('edit-overlay');if(_e)_e.classList.add('hidden')})();
  _editingAdId = null; _editingAdSource = null;
}

function saveEditAd(){
  if(!_editingAdId) return;
  var db = loadDB();
  var list = _editingAdSource === 'pending' ? (db.pending||[]) : (db.approved||[]);
  var ad = list.find(a=>a.id===_editingAdId);
  if(!ad){toast('⚠️ الإعلان غير موجود');closeEditModal();return;}
  var newName = document.getElementById('edit-name').value.trim();
  var newRegion = document.getElementById('edit-region').value;
  var newPrice = document.getElementById('edit-price').value;
  var newPhone = document.getElementById('edit-phone').value.trim();
  var newDesc = document.getElementById('edit-desc').value.trim();
  var newSize = document.getElementById('edit-size').value;
  if(!newName){toast('⚠️ أدخل الاسم');return;}
  if(!newRegion){toast('❌ اختر المنطقة من القائمة');return;}
  if(!newPrice || isNaN(Number(newPrice)) || Number(newPrice) <= 0){toast('❌ السعر يجب أن يكون رقمًا أكبر من الصفر');return;}
  if(!newPhone||!/^(010|011|012|015)\d{8}$/.test(newPhone)){toast('⚠️ رقم غير صحيح');return;}
  ad.ownerName = newName;
  ad.region = newRegion;
  ad.price = newPrice;
  ad.phone = newPhone;
  // لا نغير submitterPhone — هو رقم الدخول اللي بيُستخدم لتحديد صاحب الإعلان
  ad.desc = newDesc;
  ad.size = newSize;
  ad.editedAt = new Date().toLocaleString('ar-EG');
  saveDB(db);
  _dbCacheTime = 0; // إبطال الـ cache عشان الـ fetch الجاي يجيب التعديل
  var adStatus = _editingAdSource === 'pending' ? 'pending' : 'approved';
  saveAdToSB(ad, adStatus).catch(function(e){ console.error('saveEditAd SB error:', e.message); });
  closeEditModal();
  renderMyAds();
  toast('✅ تم حفظ التعديلات');
}

var _featuredAdId = null;

function requestFeaturedFromMyAds(id){
  var db = loadDB();
  var ad = (db.approved||[]).find(a=>a.id===id) || (db.pending||[]).find(a=>a.id===id);
  if(!ad) return;
  if(ad.featured){toast('⭐ إعلانك مميز بالفعل!');return;}
  _featuredAdId = id;
  // تحديث الرقم والسعر من الإعدادات
  var settings = loadSettings();
  var walletNum = settings.vodafoneNum || '01005581620';
  var price     = settings.featuredPrice || '50';
  document.getElementById('pay-wallet-num').textContent  = walletNum;
  document.getElementById('pay-price-pill').textContent  = price;
  document.getElementById('pay-price-step').textContent  = price;
  (function(){var _e=document.getElementById('pay-overlay');if(_e)_e.classList.remove('hidden')})();
}

function closePayOverlay(){
  (function(){var _e=document.getElementById('pay-overlay');if(_e)_e.classList.add('hidden')})();
  _featuredAdId = null;
}

function copyWalletNum(){
  var num = document.getElementById('pay-wallet-num').textContent;
  navigator.clipboard.writeText(num).then(function(){
    toast('📋 تم نسخ الرقم: ' + num);
  }).catch(function(){
    toast('الرقم: ' + num);
  });
}

function sendFeaturedFromPopup(){
  var db = loadDB();
  // ابحث في approved أو pending
  var ad = null;
  if(_featuredAdId){
    ad = (db.approved||[]).find(a=>a.id===_featuredAdId)
      || (db.pending||[]).find(a=>a.id===_featuredAdId);
  }
  var settings = loadSettings();
  var waNum = (settings.adminWa||ADMIN_NUMBER).replace(/^0/,'20');
  var price = settings.featuredPrice || '50';
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var msg = '⭐ *طلب تمييز إعلان*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  if(ad){
    msg += '🔢 *كود الإعلان:* ' + (ad.adCode ? '#'+ad.adCode : '(بدون كود)') + '\n';
    msg += '👤 *المعلن:* '      + ad.ownerName + '\n';
    msg += '📞 *الواتساب:* '    + ad.phone + '\n';
    msg += '🏠 *النوع:* '       + (pl[ad.propType]||ad.propType) + '\n';
    msg += '📍 *المنطقة:* '     + ad.region + '\n';
    msg += '💰 *السعر:* '       + Number(ad.price).toLocaleString('ar-EG') + ' ج.م\n';
    if(ad.size) msg += ((ad.propType==='apt'||ad.propType==='house'||ad.propType==='chalet')?'🛏 *الغرف:* ':'📐 *المساحة:* ') + ad.size + '\n';
  }
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '💳 *تم تحويل ' + price + ' ج.م فودافون كاش*\nرجاء تمييز الإعلان بالإطار الذهبي ⭐🙏';
  window.open('https://wa.me/'+waNum+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
  closePayOverlay();
  toast('📲 تم فتح واتساب — أرسل إيصال التحويل للإدارة');
}

function adminSearchAds(){
  var q = document.getElementById('admin-search-input').value.trim().toLowerCase();
  var resEl = document.getElementById('admin-search-results');
  var pendingEl = document.getElementById('pending-list');
  var approvedEl = document.getElementById('approved-section');
  if(!q){ resEl.style.display='none'; pendingEl.style.display=''; approvedEl.style.display=''; return; }
  pendingEl.style.display='none'; approvedEl.style.display='none'; resEl.style.display='block';
  var db=loadDB();
  var all=((db.pending||[]).map(a=>Object.assign({},a,{_src:'pending'})))
    .concat((db.approved||[]).map(a=>Object.assign({},a,{_src:'approved'})));
  var found=all.filter(function(a){
    return (a.adCode&&a.adCode.toLowerCase().indexOf(q)!==-1)
      || (a.ownerName&&a.ownerName.indexOf(q)!==-1)
      || (a.phone&&a.phone.indexOf(q)!==-1)
      || (a.region&&a.region.indexOf(q)!==-1);
  });
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  if(!found.length){ resEl.innerHTML='<div class="empty-admin">🔍 لا توجد نتائج</div>'; return; }
  resEl.innerHTML='<div class="sec-header"><div class="sec-header-title">🔍 نتائج البحث <span class="sec-badge sec-badge-green">'+found.length+'</span></div></div>'+
    found.map(function(a){
      var srcBadge = a._src==='pending'
        ? '<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:50px;font-size:11px;font-weight:700">⏳ انتظار</span>'
        : '<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:50px;font-size:11px;font-weight:700">✅ منشور</span>';
      return '<div class="approved-card">'+
        '<div class="approved-card-info" style="flex:1">'+
          '<div class="approved-card-title">'+(a.adCode?'<b>#'+escapeHTML(a.adCode)+'</b> · ':'')+' '+(pl[a.propType]||'عقار')+' · '+escapeHTML(a.region)+'</div>'+
          '<div class="approved-card-sub">'+escapeHTML(a.ownerName)+' · '+escapeHTML(a.phone)+'</div>'+
          '<div class="approved-card-price">'+Number(a.price).toLocaleString('ar-EG')+' ج.م · '+srcBadge+'</div>'+
        '</div>'+
        (a._src==='approved'?'<div style="display:flex;gap:6px"><button class="ac-btn ac-star'+(a.featured?' on':'')+'" onclick="toggleFeaturedAd(\''+a.id+'\')">⭐</button><button class="ac-btn ac-del" onclick="deleteAd(\''+a.id+'\')">🗑️</button></div>':
        '<button class="btn-reject" style="padding:8px 12px;font-size:12px" onclick="rejectAd(\''+a.id+'\')">❌ رفض</button>')+
      '</div>';
    }).join('');
}

/* ════════ RESET ════════ */
function resetForm(){
  propType='';dealType='';nearSea='';finishVal='';aptFurnish='';aptPayment='';chaletPool='';selectedChips={};
  clearUploadedMedia();
  renderPhotos();
  ['apt','house','chalet','land','shop','sale','rent'].forEach(v=>{var b=document.getElementById('btn-'+v);if(b)b.classList.remove('on');});
  ['btn-shop-sale','btn-shop-rent','btn-pay-cash','btn-pay-install'].forEach(function(id){var b=document.getElementById(id);if(b)b.classList.remove('on');});
  shopPayment=''; aptFurnish=''; aptPayment='';
  ['btn-furn-yes','btn-furn-no','btn-apt-cash','btn-apt-install'].forEach(function(id){var b=document.getElementById(id);if(b)b.classList.remove('on');});
  ['apt-sale-extras','apt-area-wrap'].forEach(id=>hide(id));
  ['deal-sec','land-note','shop-deal-sec','shop-payment-row','rent-box','svc-box','finish-box','rest-form','floor-row','sea-row','shop-area-row','svc-summary','finish-summary','subregion-row'].forEach(id=>hide(id));
  document.querySelectorAll('.chip,.sea-btn,.finish-btn').forEach(b=>b.classList.remove('on'));
  ['region','price','size','apt-area','floor','phone','desc','owner-name','subregion'].forEach(id=>{var e=document.getElementById(id);if(e)e.value='';});
  var ph2=document.getElementById('price-hint');if(ph2)ph2.textContent='';
  var rt=document.getElementById('rentType');if(rt)rt.value='يومي';
  var prev=document.getElementById('photo-previews');if(prev){prev.innerHTML='';prev.style.display='none';}
  var ph=document.getElementById('photo-placeholder');if(ph)ph.style.display='';
  // ── Reset diyar-sheet display spans ──
  var _dsResets = [
    {id:'region-display',   placeholder:'اختر المنطقة...'},
    {id:'floor-display',    placeholder:'اختر الدور...'},
    {id:'rentType-display', placeholder:'اختر نوع الإيجار...'}
  ];
  _dsResets.forEach(function(r){
    var el = document.getElementById(r.id);
    if(el){ el.textContent = r.placeholder; el.className = 'diyar-select-placeholder'; }
  });
  // Reset featured
  featuredEnabled=false;
  var sw=document.getElementById('featured-toggle-sw');if(sw)sw.classList.remove('on');
  var pb=document.getElementById('featured-payment-box');if(pb)pb.style.display='none';
}

/* INIT */
updateNotifDot();
(function(){var _po=document.getElementById('preview-overlay');if(_po)_po.addEventListener('click',function(e){if(e.target===this)closePreview();});})();
(function(){var _eo=document.getElementById('edit-overlay');if(_eo)_eo.addEventListener('click',function(e){if(e.target===this)closeEditModal();});})();
(function(){var _pyo=document.getElementById('pay-overlay');if(_pyo)_pyo.addEventListener('click',function(e){if(e.target===this)closePayOverlay();});})();
/* ✅ تحويل الأرقام اللاتينية لعربية-هندية (لعرض موحّد في الواجهة العربية) */
function _arDigits(v){
  return String(v == null ? '' : v).replace(/[0-9]/g, function(d){
    return '٠١٢٣٤٥٦٧٨٩'.charAt(Number(d));
  });
}
/* ✅ تطبيع رقم التليفون قبل الفحص: يشيل المسافات والشرطات والأقواس،
   يحوّل الأرقام العربية/الفارسية لإنجليزية، ويحوّل +20 / 0020 / 20 لبداية 0. */
function _normPhone(v){
  var s = String(v == null ? '' : v);
  s = s.replace(/[٠-٩]/g, function(d){ return String(d.charCodeAt(0) - 0x0660); });
  s = s.replace(/[۰-۹]/g, function(d){ return String(d.charCodeAt(0) - 0x06F0); });
  s = s.replace(/[\s\-\(\)\.\u00A0]/g, '');
  s = s.replace(/^\+/, '');
  s = s.replace(/^00/, '');
  s = s.replace(/^20/, '0');
  return s;
}
/* ✅ وضع الزائر: التصفح متاح من غير حساب. الدخول مطلوب بس عند التواصل أو إضافة إعلان أو المفضلة. */
function _guestBrowseStart(){
  var _ov = document.getElementById('otp-overlay');
  if(_ov) _ov.style.display = 'none';
  document.body.classList.add('guest-mode');
  var _vc = document.getElementById('visitor-choices'); if(_vc) _vc.style.display = 'block';
  try{ renderFeaturedAds(); }catch(e){}
  try{ updateBrokerHomeCard(); }catch(e){}
  try{ updateMyAdsCard(); }catch(e){}
  try{ updateFavsCard(); }catch(e){}
  if(typeof renderBottomNav === 'function') renderBottomNav();
  // لو مفيش كاش إعلانات، هاتها في الخلفية وارسمها
  try{
    if(!_dbCache || !(_dbCache.approved||[]).length){
      loadDBAsync().then(function(){ try{ renderFeaturedAds(); }catch(e){} }).catch(function(){});
    }
  }catch(e){}
}
// PWA-first: لو متصفح عادي → PWA overlay بس، لو standalone → تسجيل دخول
window.addEventListener('load', async function(){
  var ua = navigator.userAgent || "";
  var isInAppBrowser = /FBAN|FBAV|Instagram|FB_IAB|FBIOS|Musical\.ly|TikTok|Twitter|Line\/|KAKAOTALK|MicroMessenger|LinkedInApp/i.test(ua);
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true
    || document.referrer.includes('android-app://');

  // أخفِ الـ pwa-overlay فوراً في كل الحالات (CSS مش بيتحكم فيه)
  var _pwaEl = document.getElementById('pwa-overlay');
  if(_pwaEl) _pwaEl.style.display = 'none';

  // ✅ فحص لينك التقييم (?rate=PHONE) بغض النظر عن حالة تسجيل الدخول —
  // لو المستخدم مش مسجل دخول، openRateBrokerPage نفسها هتوجهه لصفحة الدخول أولاً
  checkRateLinkOnLoad();

  if(!isInAppBrowser){
    document.body.classList.add('app-ready');
    var savedUser = null;
    try{ savedUser = JSON.parse(localStorage.getItem('fares_current_user')||'null'); }catch(e){}
    if(savedUser && savedUser.phone){
      currentUser = savedUser;
      osIdentifyUser(savedUser.phone, (loadBrokerProfile()||{}).accountType);
      document.getElementById('otp-overlay').style.display = 'none';
      updateUserBadge();
      if(typeof renderBottomNav==='function') renderBottomNav();
      if(savedUser.isAdmin){ _verifySavedAdminSession(savedUser); } // ✅ لازم توكن ساري مش flag
      // ── حساب فرعي (سواء أُنشئ يدويًا أو مُنح من تبويب المستخدمين): أعد فتح لوحته مباشرة ──
      if(savedUser.isSubAdmin){
        show('admin-overlay');
        _doAdminEnter(false);
      }
      // عرض من الـ cache المحفوظ فوراً
      updateBrokerHomeCard();
      updateMyAdsCard();
      toast('🎉 مرحباً بعودتك!');
      startRealtimeSync();
      // ربط المساعد الذكي بالحساب الحالي
      if(!savedUser.isAdmin && typeof aiOnLogin === 'function') {
        setTimeout(function(){ aiOnLogin(savedUser.phone); }, 800);
      }
      // استعادة كاملة من Supabase في الخلفية (ملف شخصي + إعلانات)
      if(!savedUser.isAdmin) restoreUserSession(savedUser.phone);
    } else {
      // ✅ الزائر يتصفح من غير حساب — شاشة الدخول تفتح بس عند التواصل أو إضافة إعلان
      _guestBrowseStart();
    }
  } else {
    // متصفح داخلي (فيسبوك / إنستجرام / إلخ) — شغّل التطبيق عادي مع banner توجيه
    document.body.classList.add('app-ready');
    if(_pwaEl) _pwaEl.style.display = 'none';
    var _iabBanner = document.getElementById('iab-banner');
    if(_iabBanner) _iabBanner.style.display = 'flex';
    var savedUser2 = null;
    try{ savedUser2 = JSON.parse(localStorage.getItem('fares_current_user')||'null'); }catch(e){}
    if(savedUser2 && savedUser2.phone){
      currentUser = savedUser2;
      osIdentifyUser(savedUser2.phone, (loadBrokerProfile()||{}).accountType);
      document.getElementById('otp-overlay').style.display = 'none';
      updateUserBadge();
      if(typeof renderBottomNav==='function') renderBottomNav();
      if(savedUser2.isAdmin){ _verifySavedAdminSession(savedUser2); } // ✅ لازم توكن ساري مش flag
      // ── حساب فرعي (سواء أُنشئ يدويًا أو مُنح من تبويب المستخدمين): أعد فتح لوحته مباشرة ──
      if(savedUser2.isSubAdmin){
        show('admin-overlay');
        _doAdminEnter(false);
      }
      updateBrokerHomeCard();
      updateMyAdsCard();
      startRealtimeSync();
      if(!savedUser2.isAdmin) restoreUserSession(savedUser2.phone);
    } else {
      // ✅ الزائر يتصفح من غير حساب (حتى جوه متصفح فيسبوك/إنستجرام)
      _guestBrowseStart();
    }
  }

  updateMyAdsCard();
  updateFavsCard();
  updateBrokerHomeCard();
  renderFeaturedAds();

  // ── استعادة آخر صفحة عند العودة من الخلفية أو Refresh ──
  (function(){
    var validScreens = ['home','add','myads','favs','register','account','broker-account','success','tourist','resident','listings'];
    var lastScreen = null;
    try { lastScreen = sessionStorage.getItem('_diyar_last_screen'); } catch(e){}
    if(lastScreen && validScreens.indexOf(lastScreen) !== -1 && lastScreen !== 'home'){
      // استعادة الصفحة الأخيرة بدون history push (نحن نستعيد فقط)
      try {
        document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
        var el = document.getElementById('s-' + lastScreen);
        if(el){
          el.classList.add('active');
          var _hdrR = document.getElementById('header-tap');
          if(_hdrR) _hdrR.style.display = (lastScreen === 'home') ? '' : 'none';
          _currentScreenId = lastScreen;
          _updateThemeColorMeta(_currentThemeMode, lastScreen);
          if(lastScreen==='myads') renderMyAds();
          if(lastScreen==='favs') renderFavs();
          if(lastScreen==='account') loadAccountScreen();
          if(lastScreen==='broker-account') loadBrokerAccountScreen();
          if(lastScreen==='listings'){
            // ✅ FIX: استعادة بيانات الإعلانات بعد الريفريش — كانت تختفي لأن showListings/renderListings ما كانوا يُستدعوا تاني
            var _savedCat = '', _savedSrc = 'home';
            try { _savedCat = sessionStorage.getItem('_diyar_listings_cat') || ''; _savedSrc = sessionStorage.getItem('_diyar_listings_source') || 'home'; } catch(e3){}
            showListings(_savedCat, _savedSrc);
          }
          // دفع state في history لتفعيل زر الرجوع
          window.history.replaceState({ screen: lastScreen }, '', window.location.pathname);
        }
      } catch(e){}
    } else {
      // الصفحة الرئيسية — نضع state ابتدائي
      try { window.history.replaceState({ screen: 'home' }, '', window.location.pathname); } catch(e){}
    }
  })();

  // ── معالجة زر الرجوع الفيزيائي (System Back Button) عبر popstate ──
  window.addEventListener('popstate', function(e){
    // إذا كان في history state يحمل شاشة معروفة
    if(e.state && e.state.screen){
      var targetScreen = e.state.screen;
      var validScreens = ['home','add','myads','favs','register','account','broker-account','success','tourist','resident','listings'];
      if(validScreens.indexOf(targetScreen) !== -1){
        // نُظهر الشاشة المطلوبة دون دفع history جديد (لأننا نرجع للخلف)
        _closeAllModals();
        document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
        var el = document.getElementById('s-' + targetScreen);
        if(el){
          el.classList.add('active');
          var _hdrP = document.getElementById('header-tap');
          if(_hdrP) _hdrP.style.display = (targetScreen === 'home') ? '' : 'none';
          _currentScreenId = targetScreen;
          _updateThemeColorMeta(_currentThemeMode, targetScreen);
          if(targetScreen==='home'){ resetForm(); updateBrokerHomeCard(); updateMyAdsCard(); updateFavsCard(); renderFeaturedAds(); }
          if(targetScreen==='myads') renderMyAds();
          if(targetScreen==='favs') renderFavs();
          if(targetScreen==='broker-account') loadBrokerAccountScreen();
          if(targetScreen==='listings'){
            var _savedCat3 = '', _savedSrc3 = 'home';
            try { _savedCat3 = sessionStorage.getItem('_diyar_listings_cat') || ''; _savedSrc3 = sessionStorage.getItem('_diyar_listings_source') || 'home'; } catch(e5){}
            showListings(_savedCat3, _savedSrc3);
          }
          window.scrollTo({top:0,behavior:'smooth'});
          try { sessionStorage.setItem('_diyar_last_screen', targetScreen); } catch(e2){}
        }
        return;
      }
    }
    // إذا لم يوجد state معروف وكنا في الصفحة الرئيسية، نمنع الإغلاق
    // بدفع state جديد (يجعل زر الرجوع لا يغلق التطبيق)
    var currentScreen = null;
    try { currentScreen = sessionStorage.getItem('_diyar_last_screen'); } catch(e){}
    if(!currentScreen || currentScreen === 'home'){
      try { window.history.pushState({ screen: 'home' }, '', window.location.pathname); } catch(e){}
    } else {
      // ارجع للـ home
      go('home');
    }
  });

  // ── Prefetch في الخلفية فوراً — المستخدم يحتاج البيانات لما يضغط ──
  // شغّل بدون await عشان ما يبطئش الـ UI
  loadDBAsync().then(function(){
    updateMyAdsCard();
    updateFavsCard();
    updateNotifDot();
    renderFeaturedAds();
    // تم حذف toast الاتصال وعدد الإعلانات
  }).catch(function(e){ console.warn('[ديار] خطأ في الاتصال:', e.message); });

  // جيب الإعدادات والمستخدمين في الخلفية كمان
  loadUsersAsync().catch(function(){});
  loadSettingsAsync().catch(function(){});

  // ابدأ الـ realtime sync من الآن (مش بس بعد login)
  startRealtimeSync();

  // ── استعادة الصفحة الأخيرة عند العودة من الخلفية (visibilitychange) ──
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'visible'){
      var validScreens = ['home','add','myads','favs','register','account','broker-account','tourist','resident','listings'];
      var lastScreen = null;
      try { lastScreen = sessionStorage.getItem('_diyar_last_screen'); } catch(e){}
      if(!lastScreen || validScreens.indexOf(lastScreen) === -1) return;

      // لا نتدخل لو OTP overlay مفتوح (المستخدم في منتصف تسجيل دخول)
      var otpOverlay = document.getElementById('otp-overlay');
      if(otpOverlay && otpOverlay.style.display === 'flex') return;

      // تحقق من الصفحة الحالية الظاهرة
      var currentActive = null;
      document.querySelectorAll('.screen').forEach(function(s){
        if(s.classList.contains('active')){
          currentActive = s.id.replace('s-','');
        }
      });

      // لو الصفحة الظاهرة هي المحفوظة — لا نفعل شيء
      if(currentActive === lastScreen) return;

      // استرجاع الصفحة الأخيرة
      _closeAllModals();
      document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
      var el = document.getElementById('s-' + lastScreen);
      if(el){
        el.classList.add('active');
        var _hdrV = document.getElementById('header-tap');
        if(_hdrV) _hdrV.style.display = (lastScreen === 'home') ? '' : 'none';
        _currentScreenId = lastScreen;
        _updateThemeColorMeta(_currentThemeMode, lastScreen);
        if(lastScreen==='home'){ updateBrokerHomeCard(); updateMyAdsCard(); updateFavsCard(); }
        if(lastScreen==='myads') renderMyAds();
        if(lastScreen==='favs') renderFavs();
        if(lastScreen==='broker-account') loadBrokerAccountScreen();
        if(lastScreen==='listings'){
          var _savedCat2 = '', _savedSrc2 = 'home';
          try { _savedCat2 = sessionStorage.getItem('_diyar_listings_cat') || ''; _savedSrc2 = sessionStorage.getItem('_diyar_listings_source') || 'home'; } catch(e4){}
          showListings(_savedCat2, _savedSrc2);
        }
        window.scrollTo({top:0,behavior:'instant'});
      }
    }
  });
});

/* ════════ BROKER PROFILE ════════ */
var _regAccountType = '';

function loadBrokerProfile(){
  try{ return JSON.parse(localStorage.getItem('fares_broker_profile')||'null'); }catch(e){return null;}
}
// ── حفظ محلي فقط (عند الاسترداد من Supabase — لتجنب loop)
function _saveBrokerProfileLocal(p){
  localStorage.setItem('fares_broker_profile', JSON.stringify(p));
}
// ── حفظ محلي + مزامنة Supabase (عند تسجيل أو تعديل المستخدم)
function saveBrokerProfile(p){
  localStorage.setItem('fares_broker_profile', JSON.stringify(p));
  if(p && (p.linkedPhone || p.phone)){
    saveUserProfileToSB(p).catch(function(e){ console.warn('[ديار] saveBrokerProfile sync:', e.message); });
  }
}

function selectAccountType(type){
  _regAccountType = type;
  document.getElementById('acc-broker').classList.toggle('on', type==='سمسار');
  document.getElementById('acc-owner').classList.toggle('on', type==='مالك');
  var compBtn = document.getElementById('acc-company');
  if(compBtn) compBtn.classList.toggle('on', type==='شركة تسويق عقاري');
  // تغيير label و placeholder حقل الاسم حسب نوع الحساب
  var isCompany = (type === 'شركة تسويق عقاري');
  var lbl = document.getElementById('reg-name-label');
  var inp = document.getElementById('reg-name');
  if(lbl) lbl.textContent = isCompany ? 'اسم الشركة' : 'اسمك الكامل';
  if(inp) inp.placeholder = isCompany ? 'مثلاً: شركة النيل للتسويق العقاري' : 'مثلاً: أحمد محمد';
}

function handleRegPhoto(input){
  if(!input.files||!input.files[0]) return;
  var file = input.files[0];
  var reader=new FileReader();
  reader.onload=function(e){
    // معاينة فورية محلية (base64) — لعرض الصورة فقط، لا تُحفظ في البروفايل أو Firestore
    var src=e.target.result;
    var icon=document.getElementById('reg-avatar-icon');
    var img=document.getElementById('reg-avatar-img');
    if(icon) icon.style.display='none';
    if(img){img.src=src;img.style.display='block';}
  };
  reader.readAsDataURL(file);

  // ⚠️ ما يُحفظ فعلياً في البروفايل/Firestore هو رابط Cloudinary فقط (مش base64) —
  // تخزين base64 خام كان بيكبّر مستند الإعلان فوق حد الـ 1MB بتاع Firestore ويفشّل الحفظ.
  _regPhotoData = ''; // تُمسح لحد ما الرفع يخلص بنجاح
  _regPhotoUploadPromise = uploadFile(file).then(function(url){
    _regPhotoData = url;
    return url;
  }).catch(function(err){
    console.error('[ديار] فشل رفع صورة البروفايل:', err.message);
    toast('⚠️ تعذّر رفع الصورة الشخصية — تقدر تكمل بدونها أو تعيد المحاولة');
    return '';
  });
}
var _regPhotoUploadPromise = null; // ✅ عشان saveProfile تقدر تنتظر رفع الصورة لو لسه شغال

async function saveProfile(){
  var name=document.getElementById('reg-name').value.trim();
  var phone=document.getElementById('reg-phone').value.trim();
  if(!_regAccountType){toast('⚠️ اختر نوع الحساب (سمسار أو مالك)');return;}
  if(!name){toast('⚠️ أدخل ' + (_regAccountType==='شركة تسويق عقاري' ? 'اسم الشركة' : 'اسمك الكامل'));return;}
  if(!phone||!/^(010|011|012|015)\d{8}$/.test(phone)){toast('⚠️ أدخل رقم واتساب صحيح');return;}
  // ✅ لو المستخدم لسه واقف بيرفع صورة، ننتظرها قبل الحفظ عشان نضمن رابط Cloudinary صحيح
  if(_regPhotoUploadPromise){ try{ await _regPhotoUploadPromise; }catch(e){} }
  var photo = _regPhotoData || (loadBrokerProfile()||{}).photo || '';
  var profile={name,phone,accountType:_regAccountType,photo,linkedPhone: currentUser?currentUser.phone:phone};
  saveBrokerProfile(profile); // ✅ يحفظ محلياً ويزامن Supabase تلقائياً
  updateBrokerHomeCard();
  if(typeof renderBottomNav==='function') renderBottomNav(); // تبديل الشريط فوراً لشريط السمسار/المالك
  if(typeof renderFeaturedAds==='function') renderFeaturedAds(); // إخفاء "أحدث الإعلانات" فوراً بدون انتظار go('home')
  toast('✅ تم حفظ حسابك بنجاح!');
  go('home');
}

async function saveUserProfileToSB(profile){
  try{
    // أولاً حفظ في localStorage عشان renderBrokersPanel تشتغل
    var users = loadUsers();
    var existing = users.find(function(u){ return u.phone === (profile.linkedPhone||profile.phone); });
    if(existing){
      existing.profile_name = profile.name;
      existing.profile_type = profile.accountType;
      existing.profile_phone = profile.phone;
      existing.profile_photo = profile.photo || '';
    } else {
      users.push({
        phone: profile.linkedPhone||profile.phone,
        blocked: false,
        joinedAt: new Date().toLocaleString('ar-EG'),
        profile_name: profile.name,
        profile_type: profile.accountType,
        profile_phone: profile.phone,
        profile_photo: profile.photo || ''
      });
    }
    saveUsers(users);
    // احفظ في Firebase في الخلفية
    try{
      var _pid = (profile.linkedPhone||profile.phone||'').replace(/[^0-9a-zA-Z]/g,'_');
      await fbSet('users', _pid, {
        phone: profile.linkedPhone || profile.phone,
        blocked: false,
        joined_at: new Date().toISOString(),
        profile_name: profile.name,
        profile_type: profile.accountType,
        profile_phone: profile.phone,
        profile_photo: profile.photo || ''
      });
    } catch(_pfe){
      console.error('saveUserProfileToSB Firebase failed:', _pfe.message);
    }
  } catch(e){
    console.error('saveUserProfileToSB error:', e.message);
    if(navigator.onLine) toast('⚠️ تعذر مزامنة الملف الشخصي — ' + e.message);
  }
}

function updateBrokerHomeCard(){
  var profile=loadBrokerProfile();
  if(profile && currentUser && profile.linkedPhone && profile.linkedPhone !== currentUser.phone){ profile=null; }
  var brokerCard=document.getElementById('broker-home-card');
  var visitorChoices=document.getElementById('visitor-choices');
  var pendingPreview=document.getElementById('home-pending-preview');
  var myAdsCard=document.getElementById('my-ads-card');
  if(!brokerCard) return;
  if(profile){
    if(visitorChoices) visitorChoices.style.display='none';
    if(pendingPreview) pendingPreview.innerHTML='';
    if(myAdsCard) myAdsCard.style.display='none';
    brokerCard.style.display='block';
    var nameEl=document.getElementById('broker-home-name');
    var phoneEl=document.getElementById('broker-home-phone');
    var typeEl=document.getElementById('broker-home-type');
    var avatarEl=document.getElementById('broker-home-avatar');
    if(nameEl) nameEl.textContent='مرحباً، '+profile.name;
    if(phoneEl) phoneEl.textContent='📱 '+profile.phone;
    if(typeEl){
      var verifiedMark = profile.verified ? ' <span class="verified-badge">✓ موثق</span>' : '';
      typeEl.innerHTML = (profile.accountType==='سمسار'?'🤝 سمسار':profile.accountType==='شركة تسويق عقاري'?'🏢 شركة تسويق عقاري':'🏠 مالك') + verifiedMark;
    }
    // إخفاء خانة "وثق حسابك" إذا كان الحساب موثقاً بالفعل
    var verifyBox = document.getElementById('broker-verify-box');
    if(verifyBox) verifyBox.style.display = profile.verified ? 'none' : 'block';
    if(avatarEl){
      if(profile.photo){
        avatarEl.innerHTML='<img src="'+profile.photo+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">';
      } else {
        avatarEl.textContent=profile.accountType==='سمسار'?'🤝':profile.accountType==='شركة تسويق عقاري'?'🏢':'🏠';
      }
    }
    // ── إحصائيات الحساب ──
    var mine = getMyAds();
    var approvedCount = mine.approved.length;
    var pendingCount  = mine.pending.length;
    var featuredCount = mine.approved.filter(function(a){ return a.featured; }).length;
    // مجموع المشاهدات لكل إعلاناتي المنشورة
    var totalViews = mine.approved.reduce(function(s, a){
      return s + (getViews(a.id) || 0);
    }, 0);
    // إجمالي قيمة الإعلانات المنشورة
    var totalValue = mine.approved.reduce(function(s, a){ return s + (Number(a.price)||0); }, 0);
    // عدد مرات الحفظ في المفضلة لإعلاناتي
    var allFavs = loadFavs();
    var myFavsCount = mine.approved.filter(function(a){ return allFavs.indexOf(a.id) !== -1; }).length;

    var elApproved = document.getElementById('bstat-approved');
    var elPending  = document.getElementById('bstat-pending');
    var elFeatured = document.getElementById('bstat-featured');
    var elViews    = document.getElementById('bstat-views');
    var elValue    = document.getElementById('bstat-total-value');
    var elFavs     = document.getElementById('bstat-favs');
    if(elApproved) elApproved.textContent = approvedCount;
    if(elPending)  elPending.textContent  = pendingCount;
    if(elFeatured) elFeatured.textContent = featuredCount;
    if(elViews)    elViews.textContent    = totalViews > 999 ? (Math.floor(totalViews/1000)+'k') : totalViews;
    if(elValue)    elValue.textContent    = totalValue > 0 ? Number(totalValue).toLocaleString('ar-EG') + ' ج.م' : '—';
    if(elFavs)     elFavs.textContent     = myFavsCount + ' مرة';
    // ── ملخص التقييم ──
    refreshBrokerRatingSummary(profile.linkedPhone || profile.phone);
  } else {
    if(visitorChoices) visitorChoices.style.display='block';
    brokerCard.style.display='none';
  }
}

/* يجيب تقييمات السمسار الحالي ويحدث الملخص في بطاقة حسابه (fire-and-forget) */
async function refreshBrokerRatingSummary(phone){
  var summaryEl = document.getElementById('broker-rating-summary');
  if(!summaryEl || !phone) return;
  try{
    var ratings = await fbGetBrokerRatings(phone);
    var stats = _ratingStats(ratings);
    if(stats.count){
      var rounded = Math.round(stats.avg);
      var starsHtml = '';
      for(var i=1;i<=5;i++){ starsHtml += (i<=rounded ? '⭐' : '☆'); }
      summaryEl.innerHTML = '<span style="font-size:14px;letter-spacing:1px">'+starsHtml+'</span>'+
        '<span style="margin-right:6px">'+stats.avg.toFixed(1)+' من '+stats.count+' تقييم</span>';
    } else {
      summaryEl.textContent = 'لا يوجد تقييمات بعد';
    }
  }catch(e){ /* تجاهل بصمت لو فشل الجلب */ }
}

/* زرار "تصفح" في شريط السمسار/المالك — يفتح نفس صفحة الرئيسية
   بس بعرض اختياري المصيف/مقيم (زي زائر عادي)، من غير كارت "أنشئ حساب" لأن عنده حساب بالفعل */
function openBrowseHome(){
  go('home', function(){
    _homeBrowseMode = true;
    var vc  = document.getElementById('visitor-choices');
    var bc  = document.getElementById('broker-home-card');
    var mac = document.getElementById('my-ads-card');
    var pp  = document.getElementById('home-pending-preview');
    var cac = document.getElementById('create-account-card');
    if(vc)  vc.style.display  = 'block';
    if(bc)  bc.style.display  = 'none';
    if(mac) mac.style.display = 'none';
    if(pp)  pp.innerHTML      = '';
    if(cac) cac.style.display = 'none'; // عنده حساب بالفعل — مش محتاج كارت إنشاء حساب
    if(typeof window._syncBottomNavActive === 'function') window._syncBottomNavActive();
  });
}

function shareMyProfile(){
  var profile = loadBrokerProfile();
  if(!profile) return;
  var db = loadDB();
  var myAds = (db.approved||[]).filter(function(a){
    return a.submitterPhone === (currentUser && currentUser.phone);
  });
  var pl = {apt:'شقة', house:'بيت', chalet:'شاليه', land:'أرض', shop:'محل'};
  var msg = '🏠 *ملف ' + (profile.accountType==='سمسار'?'السمسار':profile.accountType==='شركة تسويق عقاري'?'الشركة':'المالك') + '*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '👤 *الاسم:* ' + profile.name + '\n';
  msg += '📱 *الواتساب:* ' + profile.phone + '\n';
  if(profile.verified) msg += '✅ *حساب موثق*\n';
  msg += '━━━━━━━━━━━━━━━━━\n';
  if(myAds.length){
    msg += '🏘️ *الإعلانات المتاحة: ' + myAds.length + '*\n';
    myAds.slice(0, 3).forEach(function(a){
      msg += '• ' + (pl[a.propType]||'عقار') + ' في ' + a.region + ' — ' + Number(a.price).toLocaleString('ar-EG') + ' ج.م\n';
    });
    if(myAds.length > 3) msg += '...و' + (myAds.length-3) + ' إعلان آخر\n';
  }
  msg += '━━━━━━━━━━━━━━━━━\n';
  msg += '📲 تواصل معي عبر واتساب';
  var clean = profile.phone.replace(/^0/, '20');
  if(navigator.share){
    navigator.share({ title: 'ملف ' + profile.name, text: msg }).catch(function(){
      window.open('https://wa.me/?text=' + encodeURIComponent(_waClean(msg)), '_blank');
    });
  } else {
    window.open('https://wa.me/?text=' + encodeURIComponent(_waClean(msg)), '_blank');
  }
}

function fillAddFormFromProfile(){
  var profile=loadBrokerProfile();
  var bar=document.getElementById('add-broker-bar');
  var nameGroup=document.getElementById('add-name-group');
  var phoneGroup=document.getElementById('add-phone-group');
  var phoneInput=document.getElementById('phone');
  var nameInput=document.getElementById('owner-name');
  // ✅ FIX: نعرض حقلي الاسم/الواتساب فقط لو مفيش بيانات جاهزة من الحساب أو الملف الشخصي
  // لو عنده حساب وبياناته كاملة (broker-info-bar) نخفيهم، غير ذلك نعرضهم ليكتب بياناته
  if(profile && profile.name && profile.phone){
    if(bar) bar.style.display='flex';
    if(nameGroup) nameGroup.style.display='none';
    if(phoneGroup) phoneGroup.style.display='none';
    var nl=document.getElementById('add-broker-name-lbl');
    var pl=document.getElementById('add-broker-phone-lbl');
    var tl=document.getElementById('add-broker-type-lbl');
    var av=document.getElementById('add-broker-avatar');
    var avImg=document.getElementById('add-broker-avatar-img');
    if(nl) nl.textContent=profile.name;
    if(pl) pl.textContent='📱 '+profile.phone;
    if(tl) tl.textContent=profile.accountType==='سمسار'?'🤝 سمسار':profile.accountType==='شركة تسويق عقاري'?'🏢 شركة تسويق عقاري':'🏠 مالك';
    if(av && profile.photo){
      av.style.position='relative';
      if(avImg){avImg.src=profile.photo;avImg.style.display='block';}
    }
    if(nameInput) nameInput.value=profile.name;
    if(phoneInput) phoneInput.value=profile.phone;
  } else {
    if(bar) bar.style.display='none';
    if(nameGroup) nameGroup.style.display='block';
    if(phoneGroup) phoneGroup.style.display='block';
    // نعرض رقم الحساب الحالي (لو مسجل دخول) كقيمة مبدئية يقدر يعدّلها، بدل ترك الخانة فاضية
    if(phoneInput && !phoneInput.value && currentUser && currentUser.phone) phoneInput.value=currentUser.phone;
  }
}

/* ════════ ACCOUNT SCREEN (المستخدم العادي) ════════ */
var _accPassVisible = false;

function loadAccountScreen(){
  if(!currentUser) return;
  var phone = currentUser.phone || '';

  // header phone
  var dispEl = document.getElementById('acc-display-phone');
  if(dispEl) dispEl.textContent = phone;

  // phone field
  var phoneEl = document.getElementById('acc-phone-display');
  if(phoneEl) phoneEl.textContent = phone;

  // reset password fields
  var np = document.getElementById('acc-new-pass');
  var cp = document.getElementById('acc-confirm-pass');
  if(np) np.value = '';
  if(cp) cp.value = '';

  // reset password visibility
  _accPassVisible = false;

  // clear input fields
}

/* ════════ BROKER/OWNER UNIFIED ACCOUNT SCREEN ════════ */
var _bacAccountType = '';

function loadBrokerAccountScreen(){
  if(!currentUser) return;
  var profile = loadBrokerProfile();
  var phone = currentUser.phone || '';

  // reset password fields
  var np = document.getElementById('bac-new-pass');
  var cp = document.getElementById('bac-confirm-pass');
  if(np) np.value = '';
  if(cp) cp.value = '';

  // login phone
  var lp = document.getElementById('bac-login-phone');
  if(lp) lp.textContent = phone;

  if(!profile){ _bacAccountType = ''; return; }

  _bacAccountType = profile.accountType || '';

  // header
  var nameDisp = document.getElementById('bac-name-display');
  var phoneDisp = document.getElementById('bac-phone-display');
  var typeBadge = document.getElementById('bac-type-badge');
  if(nameDisp) nameDisp.textContent = profile.name || '—';
  if(phoneDisp) phoneDisp.textContent = profile.phone || phone;
  if(typeBadge){
    var typeLabel = _bacAccountType==='سمسار'?'🤝 سمسار':_bacAccountType==='شركة تسويق عقاري'?'🏢 شركة تسويق عقاري':'🏠 مالك';
    typeBadge.textContent = typeLabel;
  }

  // avatar
  var avatarIcon = document.getElementById('bac-avatar-icon');
  var avatarImg  = document.getElementById('bac-avatar-img');
  if(profile.photo){
    if(avatarImg){ avatarImg.src = profile.photo; avatarImg.style.display = 'block'; }
    if(avatarIcon) avatarIcon.style.display = 'none';
  } else {
    if(avatarImg) avatarImg.style.display = 'none';
    if(avatarIcon){ avatarIcon.style.display = ''; avatarIcon.textContent = _bacAccountType==='سمسار'?'🤝':_bacAccountType==='شركة تسويق عقاري'?'🏢':'🏠'; }
  }

  // type buttons
  var bb = document.getElementById('bac-type-broker');
  var bo = document.getElementById('bac-type-owner');
  var bc = document.getElementById('bac-type-company');
  if(bb) bb.classList.toggle('on', _bacAccountType==='سمسار');
  if(bo) bo.classList.toggle('on', _bacAccountType==='مالك');
  if(bc) bc.classList.toggle('on', _bacAccountType==='شركة تسويق عقاري');

  // form fields
  var nameInp = document.getElementById('bac-name');
  var waPhone = document.getElementById('bac-wa-phone');
  var nameLbl = document.getElementById('bac-name-label');
  if(nameInp) nameInp.value = profile.name || '';
  if(waPhone) waPhone.value = profile.phone || '';
  if(nameLbl) nameLbl.textContent = _bacAccountType==='شركة تسويق عقاري'?'اسم الشركة':'اسمك الكامل';
}

function bacSelectType(type){
  _bacAccountType = type;
  var bb = document.getElementById('bac-type-broker');
  var bo = document.getElementById('bac-type-owner');
  var bc = document.getElementById('bac-type-company');
  if(bb) bb.classList.toggle('on', type==='سمسار');
  if(bo) bo.classList.toggle('on', type==='مالك');
  if(bc) bc.classList.toggle('on', type==='شركة تسويق عقاري');
  var nameLbl = document.getElementById('bac-name-label');
  if(nameLbl) nameLbl.textContent = type==='شركة تسويق عقاري'?'اسم الشركة':'اسمك الكامل';
}

function handleBacPhoto(input){
  var file = input.files && input.files[0];
  if(!file) return;
  var reader = new FileReader();
  reader.onload = function(e){
    // معاينة فورية محلية فقط — الحفظ الفعلي في البروفايل يحصل بعد رفع Cloudinary تحت
    var avatarImg  = document.getElementById('bac-avatar-img');
    var avatarIcon = document.getElementById('bac-avatar-icon');
    if(avatarImg){ avatarImg.src = e.target.result; avatarImg.style.display = 'block'; }
    if(avatarIcon) avatarIcon.style.display = 'none';
  };
  reader.readAsDataURL(file);

  // ⚠️ التخزين الفعلي في البروفايل/Firestore لازم يكون رابط Cloudinary وليس base64 خام —
  // base64 كان بيكبّر مستند الإعلان فوق حد الـ 1MB بتاع Firestore ويفشّل حفظ أي إعلان لاحق.
  uploadFile(file).then(function(url){
    var profile = loadBrokerProfile();
    if(profile){
      profile.photo = url;
      saveBrokerProfile(profile);
      var nameDisp = document.getElementById('bac-name-display');
      if(nameDisp && profile.name) nameDisp.textContent = profile.name;
    }
  }).catch(function(err){
    console.error('[ديار] فشل رفع صورة البروفايل:', err.message);
    toast('⚠️ تعذّر رفع الصورة الشخصية — تقدر تكمل بدونها أو تعيد المحاولة');
  });
}

function bacSaveProfile(){
  if(!_bacAccountType){ toast('⚠️ اختر نوع الحساب أولاً'); return; }
  var name    = (document.getElementById('bac-name').value || '').trim();
  var waPhone = (document.getElementById('bac-wa-phone').value || '').trim();
  if(!name){ toast('⚠️ أدخل اسمك'); return; }
  if(!waPhone || !/^(010|011|012|015)\d{8}$/.test(waPhone)){ toast('⚠️ أدخل رقم واتساب صحيح'); return; }

  var profile = loadBrokerProfile() || {};
  profile.name        = name;
  profile.phone       = waPhone;
  profile.accountType = _bacAccountType;
  profile.linkedPhone = currentUser ? currentUser.phone : waPhone;
  saveBrokerProfile(profile);

  // تحديث الهيدر
  var nameDisp = document.getElementById('bac-name-display');
  var typeDisp = document.getElementById('bac-type-badge');
  var phoneDisp = document.getElementById('bac-phone-display');
  if(nameDisp) nameDisp.textContent = name;
  if(phoneDisp) phoneDisp.textContent = waPhone;
  if(typeDisp) typeDisp.textContent = _bacAccountType==='سمسار'?'🤝 سمسار':_bacAccountType==='شركة تسويق عقاري'?'🏢 شركة تسويق عقاري':'🏠 مالك';

  toast('✅ تم حفظ الملف الشخصي');
  updateBrokerHomeCard();
}

async function bacChangePassword(){
  var np = document.getElementById('bac-new-pass');
  var cp = document.getElementById('bac-confirm-pass');
  if(!np || !cp) return;
  var newPass  = np.value.trim();
  var confPass = cp.value.trim();
  if(!newPass || newPass.length < 4){ toast('⚠️ كلمة المرور يجب أن تكون ٤ أحرف على الأقل'); return; }
  if(newPass !== confPass){ toast('❌ كلمتا المرور غير متطابقتان'); return; }
  var hashed = await hashPassword(newPass);
  // ✅ اقرأ مستند المستخدم نفسه بالمعرف (مش القائمة الكاملة) وبعدين اكتب
  var _me = await fetchUserByPhone(currentUser.phone);
  if(!_me){ toast('❌ لم يُعثر على حسابك'); return; }
  _me.password = hashed;
  _upsertUserCache(_me);
  saveUserToSB(_me).catch(function(e){ console.warn('bacChangePassword sync:', e.message); });
  np.value = '';
  cp.value = '';
  toast('✅ تم تغيير كلمة المرور بنجاح');
}



async function changeUserPassword(){
  var np = document.getElementById('acc-new-pass');
  var cp = document.getElementById('acc-confirm-pass');
  if(!np || !cp) return;
  var newPass = np.value.trim();
  var confPass = cp.value.trim();
  if(!newPass || newPass.length < 4){ toast('⚠️ كلمة المرور يجب أن تكون ٤ أحرف على الأقل'); return; }
  if(newPass !== confPass){ toast('❌ كلمتا المرور غير متطابقتان'); return; }

  var hashed = await hashPassword(newPass);
  // ✅ اقرأ مستند المستخدم نفسه بالمعرف (مش القائمة الكاملة) وبعدين اكتب
  var _me2 = await fetchUserByPhone(currentUser.phone);
  if(!_me2){ toast('❌ لم يُعثر على حسابك'); return; }
  _me2.password = hashed;
  _upsertUserCache(_me2);
  // مزامنة مع Firebase عشان تشتغل على كل الأجهزة
  saveUserToSB(_me2).catch(function(e){ console.warn('changeUserPassword sync:', e.message); });
  np.value = '';
  cp.value = '';
  toast('✅ تم تغيير كلمة المرور بنجاح');
}

function loadRegisterForm(){
  var profile=loadBrokerProfile();
  _regAccountType='';
  document.getElementById('acc-broker').classList.remove('on');
  document.getElementById('acc-owner').classList.remove('on');
  var compBtn = document.getElementById('acc-company'); if(compBtn) compBtn.classList.remove('on');
  // إظهار / إخفاء زرار تسجيل الخروج
  var logoutBtn = document.getElementById('reg-logout-btn');
  if(logoutBtn) logoutBtn.style.display = currentUser ? 'flex' : 'none';
  if(profile){
    _regAccountType=profile.accountType;
    document.getElementById('acc-broker').classList.toggle('on',profile.accountType==='سمسار');
    document.getElementById('acc-owner').classList.toggle('on',profile.accountType==='مالك');
    var compBtn2=document.getElementById('acc-company'); if(compBtn2) compBtn2.classList.toggle('on',profile.accountType==='شركة تسويق عقاري');
    document.getElementById('reg-name').value=profile.name||'';
    document.getElementById('reg-phone').value=profile.phone||'';
    // تحديث label الاسم حسب نوع الحساب المحفوظ
    var isCompany2 = (profile.accountType === 'شركة تسويق عقاري');
    var lbl2 = document.getElementById('reg-name-label');
    var inp2 = document.getElementById('reg-name');
    if(lbl2) lbl2.textContent = isCompany2 ? 'اسم الشركة' : 'اسمك الكامل';
    if(inp2) inp2.placeholder = isCompany2 ? 'مثلاً: شركة النيل للتسويق العقاري' : 'مثلاً: أحمد محمد';
    var icon=document.getElementById('reg-avatar-icon');
    var img=document.getElementById('reg-avatar-img');
    if(profile.photo&&img){
      if(icon) icon.style.display='none';
      img.src=profile.photo; img.style.display='block';
      _regPhotoData=profile.photo;
    } else {
      if(icon) icon.style.display='';
      if(img) img.style.display='none';
      _regPhotoData='';
    }
  } else {
    document.getElementById('reg-name').value='';
    document.getElementById('reg-phone').value='';
    var icon2=document.getElementById('reg-avatar-icon');
    var img2=document.getElementById('reg-avatar-img');
    if(icon2) icon2.style.display='';
    if(img2) img2.style.display='none';
    _regPhotoData='';
  }
}

/* ════════ ADMIN COPY PHONE ════════ */
function copyPhone(phone){
  navigator.clipboard.writeText(phone).then(()=>toast('✅ تم نسخ الرقم: '+phone)).catch(()=>toast('📞 '+phone));
}


/* ════════ PWA STARS ════════ */
(function(){
  var bg = document.getElementById('pwa-stars-bg');
  if(!bg) return;
  // دوائر ضوئية كبيرة متحركة — تتماشى مع تدرج الأيقونة الزرقاء
  var bubbleData = [
    {w:200,h:200,top:'-60px',left:'-60px',op:.10,dur:7},
    {w:140,h:140,top:'10%',left:'70%',op:.08,dur:9},
    {w:90,h:90,top:'55%',left:'-20px',op:.12,dur:6},
    {w:180,h:180,top:'65%',left:'60%',op:.07,dur:11},
    {w:60,h:60,top:'30%',left:'45%',op:.10,dur:8},
    {w:110,h:110,top:'80%',left:'20%',op:.09,dur:10},
  ];
  bubbleData.forEach(function(b){
    var s = document.createElement('div');
    s.style.cssText =
      'position:absolute;'
      +'background:rgba(255,255,255,'+b.op+');'
      +'border-radius:50%;'
      +'width:'+b.w+'px;height:'+b.h+'px;'
      +'top:'+b.top+';left:'+b.left+';'
      +'animation:pwaBubble '+b.dur+'s ease-in-out infinite alternate;'
      +'pointer-events:none;';
    bg.appendChild(s);
  });
  // inject keyframe once
  if(!document.getElementById('pwa-bubble-kf')){
    var kf = document.createElement('style');
    kf.id = 'pwa-bubble-kf';
    kf.textContent = '@keyframes pwaBubble{from{transform:scale(1) translate(0,0);opacity:.9}to{transform:scale(1.12) translate(8px,-8px);opacity:1}}';
    document.head.appendChild(kf);
  }
  // نقاط صغيرة كالنجوم خفيفة
  for(var i=0;i<30;i++){
    var s = document.createElement('div');
    var size = (Math.random()*2.5+1).toFixed(1);
    s.style.cssText =
      'position:absolute;'
      +'background:rgba(255,255,255,'+(Math.random()*0.35+0.08)+');'
      +'border-radius:50%;'
      +'width:'+size+'px;height:'+size+'px;'
      +'top:'+(Math.random()*100)+'%;'
      +'left:'+(Math.random()*100)+'%;'
      +'animation:pulse '+(Math.random()*4+3)+'s ease-in-out infinite;';
    bg.appendChild(s);
  }
})();

/* ════════ PWA ════════ */
var _deferredPrompt = null;
var _pwaInstallPending = false;

// Detect device/browser
var _ua = navigator.userAgent;
var _isIOS = /iphone|ipad|ipod/i.test(_ua);
var _isAndroid = /android/i.test(_ua);
var _isChrome = /chrome/i.test(_ua) && !/edge|opr/i.test(_ua);
var _isSamsungBrowser = /samsungbrowser/i.test(_ua);
var _isSafariOnly = /^((?!chrome|android|crios|fxios).)*safari/i.test(_ua);

// Capture install prompt (Android Chrome & Samsung Browser)
// ══ امسك حدث beforeinstallprompt فوراً ══
window.addEventListener('beforeinstallprompt', function(e){
  e.preventDefault();
  _deferredPrompt = e;
  // لو المستخدم ضغط الزرار قبل ما الـ prompt يجهز — شغّله تلقائياً دلوقتي
  if(_pwaInstallPending){
    _pwaInstallPending = false;
    _doInstall();
  }
});

// تم التثبيت
window.addEventListener('appinstalled', function(){
  _deferredPrompt = null;
  _pwaInstallPending = false;
  showInstallSuccessScreen();
});

// ── الدالة الفعلية للتثبيت ──
function _doInstall(){
  var btn   = document.getElementById('pwa-overlay-btn');
  var txtEl = document.getElementById('pwa-btn-text');
  if(!_deferredPrompt) return;
  if(btn)   btn.disabled = true;
  if(txtEl) txtEl.textContent = 'جاري التثبيت...';
  var p = _deferredPrompt;
  _deferredPrompt = null;
  p.prompt();
  p.userChoice.then(function(r){
    if(r.outcome === 'accepted'){
      localStorage.setItem('pwa_prompt_shown','1');
      showInstallSuccessScreen();
    } else {
      if(btn)   btn.disabled = false;
      if(txtEl) txtEl.textContent = 'حمّل التطبيق الآن';
      _deferredPrompt = p; // أعده عشان يقدر يحاول تاني
    }
  }).catch(function(){
    if(btn)   btn.disabled = false;
    if(txtEl) txtEl.textContent = 'حمّل التطبيق الآن';
  });
}


// ══════════════════════════════════════════════════
// PWA OVERLAY — تصميم موحّد بدون شعار التطبيق
// ══════════════════════════════════════════════════
function _pwaShellOpen(bodyHtml, opts){
  opts = opts || {};
  var o = document.getElementById('pwa-overlay');
  if(!o) return;
  o.style.display = 'flex';
  o.style.background = '#05070c';
  var closeBtn = opts.hideClose ? '' :
    '<button onclick="_pwaClose()" style="position:absolute;top:18px;left:18px;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.65);font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2">✕</button>';
  o.innerHTML =
    '<div style="position:relative;min-height:100vh;width:100%;display:flex;flex-direction:column;justify-content:center;padding:28px 22px;box-sizing:border-box;font-family:Cairo,sans-serif;overflow:hidden">' +
      '<div style="position:absolute;top:-120px;right:-80px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(201,168,76,.16),transparent 70%);pointer-events:none"></div>' +
      '<div style="position:absolute;bottom:-140px;left:-100px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(24,90,160,.22),transparent 70%);pointer-events:none"></div>' +
      closeBtn +
      '<div style="position:relative;z-index:1;width:100%;max-width:380px;margin:0 auto">' + bodyHtml + '</div>' +
    '</div>';
}
function _pwaClose(){ var o=document.getElementById('pwa-overlay'); if(o) o.style.display='none'; }

function _pwaStepRow(num, html){
  return '<div style="display:flex;align-items:flex-start;gap:14px;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
    '<div style="flex-shrink:0;width:30px;height:30px;border-radius:9px;background:rgba(201,168,76,.14);border:1px solid rgba(201,168,76,.3);color:#e8d08a;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center">' + num + '</div>' +
    '<div style="flex:1;font-size:13.5px;line-height:1.7;color:rgba(235,240,248,.92);text-align:right;padding-top:3px">' + html + '</div>' +
  '</div>';
}

function showIOSInstructions(){
  var steps =
    _pwaStepRow('1', 'اضغط على زر <strong style="color:#e8d08a">المشاركة</strong> 📤 في شريط Safari السفلي') +
    _pwaStepRow('2', 'مرّر لحد ما تلاقي <strong style="color:#e8d08a">إضافة إلى الشاشة الرئيسية</strong>') +
    _pwaStepRow('3', 'اضغط <strong style="color:#e8d08a">إضافة</strong> في الأعلى وخلاص ✅');
  var body =
    '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.4);font-weight:800;margin-bottom:10px">التثبيت على iPhone</div>' +
    '<div style="text-align:center;font-size:23px;font-weight:900;color:#fff;margin-bottom:26px;line-height:1.4">خطوتين وتلاقي التطبيق<br>على شاشتك الرئيسية</div>' +
    '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:6px 18px;margin-bottom:26px">' + steps + '</div>' +
    '<button onclick="_pwaClose()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:16px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14.5px;cursor:pointer">تمام، فهمت</button>';
  _pwaShellOpen(body);
}

function installPWAFromOverlay(){
  // لو مثبّت بالفعل
  if(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone){
    showInstallSuccessScreen(); return;
  }

  // ── iOS / Safari → تعليمات يدوية ──
  if(/iphone|ipad|ipod/i.test(navigator.userAgent) ||
     (/safari/i.test(navigator.userAgent) && !/chrome|android|crios/i.test(navigator.userAgent))){
    showIOSInstructions(); return;
  }

  // ── الـ prompt جاهز → شغّله فوراً ──
  if(_deferredPrompt){
    _doInstall(); return;
  }

  // ── الـ prompt مش جاهز بعد → انتظر (يجيب نفسه لما يجي) ──
  _pwaInstallPending = true;
  var btn   = document.getElementById('pwa-overlay-btn');
  var txtEl = document.getElementById('pwa-btn-text');
  if(btn)   btn.disabled = true;
  if(txtEl) txtEl.textContent = '⏳ جاري التحضير...';

  // لو بعد 8 ثواني ما جاش الـ prompt → اعرض تعليمات يدوية
  setTimeout(function(){
    if(!_pwaInstallPending) return; // تم التثبيت خلال الانتظار
    _pwaInstallPending = false;
    if(btn)   btn.disabled = false;
    if(txtEl) txtEl.textContent = 'حمّل التطبيق الآن';
    // تعليمات Chrome يدوية — نفس التصميم الموحّد
    var steps =
      _pwaStepRow('1', 'اضغط أيقونة <strong style="color:#e8d08a">⋮ القائمة</strong> أعلى يمين المتصفح') +
      _pwaStepRow('2', 'اختر <strong style="color:#e8d08a">إضافة إلى الشاشة الرئيسية</strong>') +
      _pwaStepRow('3', 'اضغط <strong style="color:#e8d08a">إضافة</strong> وخلاص ✅');
    var body =
      '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.4);font-weight:800;margin-bottom:10px">التثبيت اليدوي</div>' +
      '<div style="text-align:center;font-size:22px;font-weight:900;color:#fff;margin-bottom:26px;line-height:1.4">التثبيت التلقائي مش متاح<br>دلوقتي — جرّب كده بدل</div>' +
      '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:6px 18px;margin-bottom:26px">' + steps + '</div>' +
      '<button onclick="location.reload()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:16px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14.5px;cursor:pointer">🔄 حاول مرة أخرى</button>';
    _pwaShellOpen(body);
  }, 8000);
}

// اكشف الجهاز وحدّث الـ hint تلقائياً
(function detectDevice(){
  var hint = document.getElementById('pwa-device-hint');
  if(!hint) return;
  if(/iphone|ipad|ipod/i.test(navigator.userAgent)) hint.textContent = '🍎 iPhone — افتح في Safari للتثبيت';
  else if(/android/i.test(navigator.userAgent)) hint.textContent = '🤖 Android — مدعوم على Chrome وSamsung Browser';
  else hint.textContent = '💻 متاح على جميع الأجهزة';
})();
function showLoginAfterPWA(){ showInstallSuccessScreen(); }

// 🏢 شاشة "لازم تثبّت التطبيق الأول" — بتظهر لو حد ضغط "إنشاء حساب سمسار/مالك" وهو لسه شغال من المتصفح مش من التطبيق المثبّت
function _showBrokerInstallRequired(){
  var featureRows =
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<span style="font-size:19px">🔔</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">إشعارات فورية بأي استفسار على إعلاناتك</span>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<span style="font-size:19px">⚡</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">فتح أسرع بدون شريط متصفح</span>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0">' +
      '<span style="font-size:19px">📋</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">متابعة إعلاناتك من مكان واحد</span>' +
    '</div>';
  var body =
    '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.4);font-weight:800;margin-bottom:10px">خطوة أخيرة</div>' +
    '<div style="text-align:center;font-size:24px;font-weight:900;color:#fff;margin-bottom:10px;line-height:1.4">ثبّت التطبيق عشان<br>تكمّل حساب السمسار</div>' +
    '<div style="text-align:center;font-size:13px;color:rgba(255,255,255,.55);line-height:1.7;margin-bottom:24px">التثبيت بياخد ثواني ومجاني تمامًا</div>' +
    '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:4px 18px;margin-bottom:24px">' + featureRows + '</div>' +
    '<button id="pwa-overlay-btn" onclick="installPWAFromOverlay()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:17px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:15px;cursor:pointer;margin-bottom:12px">' +
      '<span id="pwa-btn-text">ثبّت التطبيق الآن</span></button>' +
    '<div id="pwa-device-hint" style="text-align:center;font-size:12px;color:rgba(255,255,255,.4);margin-bottom:6px"></div>' +
    '<button onclick="_pwaClose()" style="width:100%;background:transparent;color:rgba(255,255,255,.5);border:none;padding:10px;font-family:Cairo,sans-serif;font-size:13px;cursor:pointer">رجوع</button>';
  _pwaShellOpen(body, {hideClose:true});
  var hint = document.getElementById('pwa-device-hint');
  if(hint){
    if(/iphone|ipad|ipod/i.test(navigator.userAgent)) hint.textContent = '🍎 iPhone — افتح في Safari للتثبيت';
    else if(/android/i.test(navigator.userAgent)) hint.textContent = '🤖 Android — مدعوم على Chrome وSamsung Browser';
    else hint.textContent = '💻 متاح على جميع الأجهزة';
  }
}

function showInstallSuccessScreen(){
  var rows =
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08)">' +
      '<span style="font-size:19px">📱</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">افتح التطبيق من الشاشة الرئيسية</span>' +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:12px;padding:13px 0">' +
      '<span style="font-size:19px">🚀</span><span style="font-size:13px;color:rgba(235,240,248,.9);text-align:right;flex:1">هيشتغل أسرع حتى بدون إنترنت</span>' +
    '</div>';
  var body =
    '<div style="text-align:center;font-size:11px;letter-spacing:3px;color:rgba(201,168,76,.7);font-weight:800;margin-bottom:10px">تم بنجاح</div>' +
    '<div style="text-align:center;font-size:26px;font-weight:900;color:#fff;margin-bottom:26px;line-height:1.4">التطبيق اتثبّت<br>على جهازك</div>' +
    '<div style="background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:4px 18px;margin-bottom:26px">' + rows + '</div>' +
    '<button onclick="_pwaClose()" style="width:100%;background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:16px;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14.5px;cursor:pointer">تمام</button>';
  _pwaShellOpen(body, {hideClose:true});
}

function installPWA(){
  if(!_deferredPrompt){
    toast('افتح الموقع من المتصفح عشان تحمل التطبيق');
    return;
  }
  _deferredPrompt.prompt();
  _deferredPrompt.userChoice.then(function(r){
    if(r.outcome === 'accepted'){
      toast('🎉 جاري تحميل التطبيق!');
      // إخفاء زرار التثبيت في كل مكان
      var wrap = document.getElementById('pwa-install-wrap');
      if(wrap) wrap.style.display = 'none';
      var btn = document.getElementById('pwa-overlay-btn');
      if(btn) btn.style.display = 'none';
    }
    _deferredPrompt = null;
  });
}

// appinstalled handled above

// Register Service Worker


/* ════════ FIREBASE STORAGE UPLOAD ════════ */
var _activeUploadXhrs = []; // يحمل الآن Firebase UploadTask objects (الاسم قديم، الوظيفة نفسها: تتبع للإلغاء)

function abortActiveUploads(){
  _activeUploadXhrs.forEach(function(task){
    try{ if(typeof task.cancel === 'function') task.cancel(); else task.abort(); }catch(e){}
  });
  _activeUploadXhrs = [];
}

// ── قياس سرعة الاتصال التقريبية (KB/s) لضبط الـ timeout والـ concurrency ──
var _estimatedKBps = 500; // افتراضي 500 KB/s (اتصال متوسط)
function _updateSpeedEstimate(bytes, ms){
  if(ms < 100 || bytes < 1024) return;
  var kbps = (bytes / 1024) / (ms / 1000);
  _estimatedKBps = _estimatedKBps * 0.6 + kbps * 0.4; // EMA لتجنب القفزات
}
function _calcUploadTimeout(fileSize){
  // أدنى 90 ثانية — كافية لصورة مضغوطة حتى على 2G/3G ضعيف.
  // الحد الأقصى 5 دقائق، كافية للصور حتى على اتصال بطيء.
  var speedKBps = Math.max(_estimatedKBps, 50);
  var transferMs = (fileSize / 1024 / speedKBps) * 1000 * 2.5;
  var maxTimeout = 300000; // 5 دقائق
  return Math.min(Math.max(90000 + transferMs, 90000), maxTimeout);
}

async function _uploadFileOnce(file, onProgress){
  var _chunkStart = Date.now(), _chunkLoaded = 0;

  return new Promise(function(resolve, reject){
    var xhr = new XMLHttpRequest();
    _activeUploadXhrs.push(xhr);
    xhr.open('POST', CLOUDINARY_UPLOAD_URL);

    var formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    if(onProgress){
      xhr.upload.addEventListener('progress', function(e){
        if(e.lengthComputable){
          var now = Date.now(), dt = now - _chunkStart;
          if(dt > 800 && e.loaded > _chunkLoaded){
            _updateSpeedEstimate(e.loaded - _chunkLoaded, dt);
            _chunkLoaded = e.loaded; _chunkStart = now;
          }
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
    }
    xhr.onload = function(){
      if(xhr.status >= 200 && xhr.status < 300){
        try{
          var data = JSON.parse(xhr.responseText);
          if(data && data.secure_url) resolve(data.secure_url);
          else reject(new Error('رد غير متوقع من Cloudinary'));
        }catch(e){ reject(new Error('تعذّر قراءة رد Cloudinary')); }
      } else {
        var msg = 'رفع فاشل (HTTP ' + xhr.status + ')';
        try{
          var errData = JSON.parse(xhr.responseText);
          if(errData && errData.error && errData.error.message) msg = errData.error.message;
        }catch(e){}
        reject(new Error(msg));
      }
    };
    xhr.onerror   = function(){ reject(new Error('فشل الاتصال بالإنترنت')); };
    xhr.ontimeout = function(){ reject(new Error('انتهت مهلة الرفع — حجم الملف كبير أو الاتصال بطيء')); };
    xhr.onabort   = function(){ reject(new Error('تم إلغاء الرفع')); };
    xhr.timeout = _calcUploadTimeout(file.size);
    xhr.send(formData);
  });
}

// ✅ retry محدود (محاولتين كحد أقصى) — تفادي إطالة الانتظار في الخلفية لدقائق طويلة
var _UPLOAD_MAX_RETRIES = 1;
var _UPLOAD_RETRY_DELAYS = [3000];

async function uploadFile(file, onProgress){
  var lastErr;
  for(var attempt = 0; attempt <= _UPLOAD_MAX_RETRIES; attempt++){
    try{
      return await _uploadFileOnce(file, onProgress);
    } catch(err){
      lastErr = err;
      var msg = err.message || '';
      var isAbort = msg.includes('إلغاء');
      // أخطاء الملف/الإعدادات — إعادة المحاولة لن تحل شيء:
      // 400/401/403/404 (upload preset غلط أو غير موجود، أو الملف مرفوض)،
      // أو 500/502 (خطأ من جهة Cloudinary نفسها)
      var isClientErr = msg.includes('400') || msg.includes('401') || msg.includes('403') ||
                         msg.includes('404') || msg.includes('500') || msg.includes('502');
      if(isAbort || isClientErr || attempt >= _UPLOAD_MAX_RETRIES) break;
      var delay = _UPLOAD_RETRY_DELAYS[attempt] || 20000;
      console.warn('[upload] محاولة ' + (attempt+1) + ' فشلت، إعادة بعد ' + (delay/1000) + 'ث:', msg);
      toast('🔄 إعادة رفع... (محاولة ' + (attempt+2) + '/' + (_UPLOAD_MAX_RETRIES+1) + ')');
      await new Promise(function(r){ setTimeout(r, delay); });
    }
  }
  throw lastErr || new Error('فشل رفع الملف بعد عدة محاولات');
}

async function uploadAllPhotosToStorage(files, onProgress){
  var total = files.length;
  _activeUploadXhrs = [];

  // ⚡ concurrency تكيّفي: ابدأ بملف واحد لقياس السرعة، ثم زِد بناءً على ما قِسناه
  // اتصال بطيء (< 200 KB/s) → 1-2 ملف بالتوازي لتفادي timeout جماعي
  // اتصال متوسط (200-800 KB/s) → 3 ملفات
  // اتصال سريع (> 800 KB/s) → 4 ملفات
  function _getAdaptiveConcurrency(){
    if(_estimatedKBps < 200) return 1;
    if(_estimatedKBps < 800) return 3;
    return 4;
  }

  // تتبع نسبة كل ملف منفصلاً لحساب التقدم الكلي بدقة
  var progArr = new Array(total).fill(0);
  function _report(){
    var overall = Math.round(progArr.reduce(function(s,v){return s+v;},0) / total);
    var done = progArr.filter(function(v){return v>=100;}).length;
    if(onProgress) onProgress(overall, done+1 <= total ? done+1 : total, total);
  }

  // رتّب: الأصغر حجماً أولاً
  var order = files.map(function(f,i){return i;}).sort(function(a,b){
    return files[a].size - files[b].size;
  });

  var results = new Array(total);
  var ptr = 0;

  async function _worker(){
    while(ptr < total){
      var idx = order[ptr++];
      try{
        var url = await uploadFile(files[idx], function(pct){
          progArr[idx] = pct; _report();
        });
        progArr[idx] = 100; _report();
        results[idx] = { status: 'fulfilled', value: url };
      } catch(err){
        progArr[idx] = 100; _report(); // عشان الـ progress يتحرك حتى لو فشل
        console.error('[upload] فشل الملف ' + (idx+1) + ':', err.message);
        results[idx] = { status: 'rejected', reason: err };
      }
    }
  }

  // ابدأ بـ 1 لقياس السرعة — بعد أول ملف يكتمل، أطلق الباقي بالـ concurrency الصحيح
  var CONCURRENCY = total === 1 ? 1 : _getAdaptiveConcurrency();
  var workers = [];
  for(var w=0; w<Math.min(CONCURRENCY, total); w++){ workers.push(_worker()); }
  await Promise.all(workers);
  _activeUploadXhrs = [];

  var urls = [], failed = [];
  results.forEach(function(r, i){
    if(r && r.status === 'fulfilled' && r.value){ urls.push(r.value); }
    else {
      var reason = (r && r.reason && r.reason.message) || 'خطأ غير معروف';
      console.error('[upload] الملف ' + (i+1) + ' فشل نهائياً:', reason);
      failed.push(i+1);
    }
  });

  if(urls.length === 0 && total > 0){
    // اجمع أسباب الفشل للتشخيص
    var reasons = results.map(function(r){ return r && r.reason ? r.reason.message : ''; }).filter(Boolean);
    var mainReason = reasons[0] || 'تحقق من اتصال الإنترنت';
    throw new Error('فشل رفع جميع الملفات — ' + mainReason);
  }
  if(failed.length > 0){
    toast('⚠️ تعذّر رفع ' + failed.length + ' ملف (تم رفع ' + urls.length + ' بنجاح)');
  }
  return urls;
}

/* ════════ OFFLINE DETECTION ════════ */
function showOffline(){
  var el = document.getElementById('offline-overlay');
  if(!el) return;
  el.style.display = 'flex';
  // تهيئة النجوم
  var bg = document.getElementById('offline-stars');
  if(bg && !bg._init){
    bg._init = true;
    for(var i=0;i<40;i++){
      var s=document.createElement('div');
      s.style.cssText='position:absolute;background:rgba(201,168,76,'+(Math.random()*.4+.1)+');border-radius:50%;'
        +'width:'+(Math.random()*2.5+1)+'px;height:'+(Math.random()*2.5+1)+'px;'
        +'top:'+(Math.random()*100)+'%;left:'+(Math.random()*100)+'%;'
        +'animation:pulse '+(Math.random()*3+2)+'s infinite';
      bg.appendChild(s);
    }
  }
}
function hideOffline(){
  var el = document.getElementById('offline-overlay');
  if(el) el.style.display = 'none';
}
function retryConnection(){
  var btn = document.querySelector('#offline-overlay button');
  if(btn){ btn.textContent='⏳ جاري التحقق...'; btn.disabled=true; }
  setTimeout(function(){
    if(navigator.onLine){
      hideOffline();
      toast('✅ عاد الاتصال بالإنترنت!');
    } else {
      if(btn){ btn.textContent='🔄 إعادة المحاولة'; btn.disabled=false; }
      toast('⚠️ لا يزال لا يوجد اتصال');
    }
  }, 1500);
}
window.addEventListener('online', function(){
  hideOffline();
  toast('✅ عاد الاتصال بالإنترنت!');
});
window.addEventListener('offline', function(){ showOffline(); });

/* ✅ فقاعة المساعد تخفى وقت السكرول عشان ما تغطيش كارت الإعلان على الموبايل */
(function(){
  var _t = null;
  window.addEventListener('scroll', function(){
    document.body.classList.add('ai-fab-dim');
    clearTimeout(_t);
    _t = setTimeout(function(){ document.body.classList.remove('ai-fab-dim'); }, 550);
  }, {passive:true});
})();
/* ════════ إخفاء المساعد الذكي عن شاشة الدخول (حتى لو التطبيق علّق) ════════
   بيتفحص كل نص ثانية تقريبًا: لو مفيش مستخدم مسجّل، أو شاشة الدخول ظاهرة → المساعد مخفي بالقوة. */
function _aiLoginGuard(){
  try{
    if(!document.body) return;
    var loggedIn = (typeof currentUser !== 'undefined') && currentUser && currentUser.phone;
    var otp = document.getElementById('otp-overlay');
    var otpOn = !!(otp && getComputedStyle(otp).display !== 'none');
    var hide = !loggedIn || otpOn;
    document.body.classList.toggle('ai-login-hide', hide);
    if(hide){
      var p = document.getElementById('ai-chat-panel');
      if(p && p.classList.contains('open')) p.classList.remove('open');
    }
  }catch(e){}
}
_aiLoginGuard();
document.addEventListener('DOMContentLoaded', _aiLoginGuard);
setInterval(_aiLoginGuard, 400);

/* ════════ SW AUTO UPDATE ════════
   ⛔ اتشال: reload تلقائي عند controllerchange + reg.update() كل 30 ثانية.
   السبب: الـ Service Worker عندنا Network-only (مفيش كاش للتطبيق)، فأي تعديل في app.js / index.html
   بيوصل للمستخدم لوحده من غير ريلود — يعني الريلود ماكانش بيفيد بحاجة، بس كان بيعمل ريفريش تلقائي
   كل ما الـ SW يتبدّل (تسجيل OneSignal، تحديث الـ CDN، أول تثبيت...). والمتصفح بيفحص تحديث الـ SW لوحده. */


/* ════════ SMART TOASTS ════════ */
function showSmartToast(icon, title, sub, type, duration){
  type = type || 'info';
  duration = duration || 4500;
  var container = document.getElementById('smart-toast-container');
  if(!container) return;
  var el = document.createElement('div');
  el.className = 'st-item ' + type;
  el.innerHTML = '<div class="st-icon">'+icon+'</div>'+
    '<div class="st-body"><div class="st-title">'+title+'</div></div>'+
    '<button class="st-close" onclick="this.parentElement.remove()">✕</button>';
  container.appendChild(el);
  setTimeout(function(){ el.classList.add('show'); }, 50);
  setTimeout(function(){
    el.classList.remove('show');
    setTimeout(function(){ if(el.parentElement) el.remove(); }, 400);
  }, duration);
}

var _fakeToasts = [
  {icon:'🏠', title:'شقة جديدة في مارينا', type:'info'},
  {icon:'🔥', title:'إعلان مميز في علم الروم', type:'warning'},
  {icon:'👁️', title:'12 شخص شافوا إعلانك', type:'success'},
  {icon:'⭐', title:'شقة مميزة في الساحل الشمالي', type:'info'},
  {icon:'🏖️', title:'إيجار يومي جديد في مطروح', type:'info'},
  {icon:'💰', title:'عرض خاص في النجيلة', type:'warning'},
  {icon:'🆕', title:'إعلان جديد في الضبعة', type:'info'},
  {icon:'🤝', title:'واحد محتاج شقة في منطقتك', type:'success'},
  {icon:'📍', title:'أرض جديدة في سيدي عبد الرحمن', type:'info'},
  {icon:'🏡', title:'فيلا للإيجار الشتوي في مارينا', type:'warning'},
  {icon:'💎', title:'شقة سوبر لوكس تمليك', type:'info'},
  {icon:'🌊', title:'شاليه على البحر مباشرة', type:'success'},
  {icon:'🔑', title:'شقة تمليك جديدة في مطروح', type:'info'},
  {icon:'🏪', title:'محل تجاري للإيجار في المدينة', type:'warning'},
  {icon:'🌴', title:'أرض بناء في الساحل الشمالي', type:'info'},
];

var _fakeIdx = 0;
function showNextFakeToast(){
  if(!currentUser) return;
  var t = _fakeToasts[_fakeIdx % _fakeToasts.length];
  _fakeIdx = (_fakeIdx + 1) % _fakeToasts.length;
  showSmartToast(t.icon, t.title, t.sub, t.type, 5000);
}

// تم إلغاء التنبيهات الوهمية


function logoutBroker(){
  showConfirmModal({
    icon:'🚪', title:'تسجيل الخروج',
    msg:'هل تريد الخروج من حساب المكتب؟',
    okText:'خروج', cancelText:'إلغاء',
    okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'
  }).then(function(r){ if(!r) return;
  // احتفظ بالبيانات التي لا علاقة لها بالجلسة
  var savedPhones   = localStorage.getItem('fares_saved_phones');
  var savedDb       = localStorage.getItem('fares_db_cache');
  var savedViews    = localStorage.getItem('fares_views');
  var savedSettings = localStorage.getItem('fares_settings_cache');
  var savedUsers    = localStorage.getItem('fares_users_cache');
  localStorage.clear();
  sessionStorage.clear();
  // أعد البيانات غير المرتبطة بالجلسة
  if(savedPhones)   localStorage.setItem('fares_saved_phones',   savedPhones);
  if(savedDb)       localStorage.setItem('fares_db_cache',       savedDb);
  if(savedViews)    localStorage.setItem('fares_views',          savedViews);
  if(savedSettings) localStorage.setItem('fares_settings_cache', savedSettings);
  if(savedUsers)    localStorage.setItem('fares_users_cache',     savedUsers);
  // تصفير الـ in-memory cache للمفضلة والمشاهدات
  _favsCache = null;
  _rvCache = null;
  // تصفير الحالة في الذاكرة فقط (ليس الـ DB cache)
  currentUser = null;
  clearUploadedMedia();
  _usersCache = null;
  _settingsCache = null;
  // لا نصفّر _dbCache ولا _dbCacheTime — نبقيهم عشان الدخول التالي يجد الإعلانات فوراً
  document.getElementById('broker-home-card').style.display = 'none';
  document.getElementById('visitor-choices').style.display = 'block';
  var _cac=document.getElementById('create-account-card'); if(_cac) _cac.style.display=''; // إرجاع كارت إنشاء الحساب بعد الخروج
  _homeBrowseMode = false;
  if(typeof renderBottomNav==='function') renderBottomNav(); // الرجوع لشريط الزائر العادي
  var _aloLB=document.getElementById('otp-overlay'); if(_aloLB) _aloLB.style.display='flex';
  loadSavedPhones();
  if(typeof aiOnLogout === 'function') aiOnLogout(); // إخفاء المساعد عند الخروج
  toast('👋 تم تسجيل الخروج بأمان');
  });
}


function togglePasswordVisible(){
  var inp = document.getElementById('otp-password');
  if(!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
}


/* ════════ ADMIN ACTIONS IN LISTINGS ════════ */
async function adminDeleteAdFromListing(id){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الإعلان',msg:'حذف هذا الإعلان نهائياً؟',okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  try{
    await deleteAd(id);
    _vsAllAds = _vsAllAds.filter(function(a){ return a.id !== id; });
    var grid = document.getElementById('listings-grid');
    if(grid){
      if(_vsAllAds.length){
        renderVirtualBatch(grid, true);
      } else {
        grid.innerHTML = '<div class="no-listings"><div class="nl-ico">🔍</div><div style="font-weight:700;font-size:16px;color:#1a2744">لا توجد إعلانات</div></div>';
      }
    }
  }catch(e){
    console.error('adminDeleteAdFromListing error:',e);
    toast('❌ حدث خطأ أثناء الحذف');
  }
}

function adminToggleFeaturedFromListing(id){
  var db = loadDB();
  var ad = (db.approved||[]).find(a=>a.id===id);
  if(!ad) return;
  ad.featured = !ad.featured;
  saveDB(db);
  saveAdToSB(ad, 'approved').catch(function(){});
  showListings(_currentListingsCat||'', _listingsSource||'home');
  toast(ad.featured ? '⭐ تم تمييز الإعلان' : '☆ تم إلغاء التمييز');
}

async function adminBlockUserFromListing(phone){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var ok = await showConfirmModal({icon:'🚫',title:'حظر المستخدم',msg:'حظر هذا المستخدم؟\n'+phone,okText:'حظر',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var users = loadUsers();
  var u = users.find(x=>x.phone===phone);
  if(u){
    u.blocked = true;
    saveUsers(users);
    saveUserToSB(u).catch(function(e){ console.error('adminBlockUserFromListing SB error:', e.message); });
  } else {
    var newU = {phone, blocked:true, joinedAt:''};
    users.push(newU);
    saveUsers(users);
    saveUserToSB(newU).catch(function(e){ console.error('adminBlockUserFromListing SB error:', e.message); });
  }
  toast('🚫 تم حظر المستخدم: '+phone);
}


/* ════════ VERIFICATION SYSTEM ════════ */
function sendVerificationWA(e){
  if(e) e.stopPropagation();
  var profile = loadBrokerProfile();
  if(!profile){ toast('⚠️ أكمل بيانات حسابك أولاً'); return; }
  var s = loadSettings();
  var adminWa = (s.adminWa||ADMIN_NUMBER).replace(/^0/,'20');
  var wallet = s.vodafoneNum || '01005581620';
  var price = s.verifyPrice || '100';
  var msg = '🏅 *طلب توثيق حساب ديار*\n\n'
    +'👤 الاسم: '+(profile.name||'')+'\n'
    +'📱 رقم الحساب: '+(profile.linkedPhone||currentUser&&currentUser.phone||'')+'\n'
    +'🏷️ النوع: '+(profile.accountType||'')+'\n\n'
    +'💰 تم تحويل '+price+' ج.م\n'
    +'📲 على رقم: '+wallet+'\n\n'
    +'📎 إيصال التحويل مرفق 👆';
  window.open('https://wa.me/'+adminWa+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}

function showVerifyCard(e){
  if(e) e.stopPropagation();
  var s = loadSettings();
  var vc_price = document.getElementById('vc-price');
  var vc_num   = document.getElementById('vc-number');
  if(vc_price) vc_price.textContent = s.verifyPrice || '100';
  if(vc_num)   vc_num.textContent   = s.vodafoneNum || '01005581620';
  var ov = document.getElementById('verify-card-overlay');
  if(ov){ ov.style.display='flex'; }
}
function closeVerifyCard(){
  var ov = document.getElementById('verify-card-overlay');
  if(ov) ov.style.display='none';
}
function copyVerifyNum(){
  var el = document.getElementById('vc-number');
  if(!el) return;
  var num = el.textContent.trim();
  if(navigator.clipboard){
    navigator.clipboard.writeText(num).then(function(){ toast('✅ تم نسخ الرقم: '+num); });
  } else {
    var t=document.createElement('textarea'); t.value=num;
    document.body.appendChild(t); t.select(); document.execCommand('copy');
    document.body.removeChild(t); toast('✅ تم نسخ الرقم');
  }
}
function reportProblem(){
  var s = loadSettings();
  var adminWa = (s.adminWa||ADMIN_NUMBER).replace(/^0/,'20');
  var profile = loadBrokerProfile();
  var msg = '🚨 *إبلاغ عن مشكلة — تطبيق ديار*\n\n';
  if(profile){ msg += '👤 '+profile.name+'\n📱 '+(profile.linkedPhone||currentUser&&currentUser.phone||profile.phone)+'\n\n'; }
  msg += 'المشكلة: ';
  window.open('https://wa.me/'+adminWa+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}

async function deleteMyAccount(){
  var _confirmed = await showConfirmModal({
    icon:'🗑️', title:'حذف الحساب نهائياً',
    msg:'سيتم حذف جميع بياناتك وإعلاناتك بشكل نهائي ولا يمكن التراجع!',
    okText:'نعم، احذف حسابي', cancelText:'إلغاء',
    okColor:'linear-gradient(135deg,#dc2626,#7f1d1d)'
  });
  if(!_confirmed) return;
  var _confirmed2 = await showConfirmModal({
    icon:'⚠️', title:'تأكيد أخير',
    msg:'هل أنت متأكد تماماً؟ لا يوجد رجعة!',
    okText:'نعم، حذف نهائي', cancelText:'إلغاء',
    okColor:'linear-gradient(135deg,#991b1b,#7f1d1d)'
  });
  if(!_confirmed2) return;
  var phone = currentUser ? currentUser.phone : null;
  if(phone){
    // جيب أحدث البيانات من Supabase قبل الحذف
    try{ await loadDBAsync(true); } catch(e){}
    // حذف إعلانات المستخدم من Supabase
    var db = loadDB();
    var myAds = [...(db.approved||[]), ...(db.pending||[])].filter(function(a){
      return a.phone === phone || a.submitterPhone === phone;
    });
    await Promise.all(myAds.map(function(a){ return deleteAdFromSB(a.id).catch(function(){}); }));
    // حذف المستخدم نفسه من Firebase
    try{
      var _uRef = _db.collection('users').doc(_userDocId(phone));
      var _uSnap = await _uRef.get();
      if(_uSnap.exists) await _uRef.delete();
    } catch(e){ console.error('deleteMyAccount user Firebase error:', e.message); }
  }
  localStorage.clear();
  sessionStorage.clear();
  currentUser = null;
  _dbCache = null;
  _dbCacheTime = 0;
  _usersCache = null;
  _settingsCache = null;
  toast('✅ تم حذف الحساب');
  setTimeout(function(){ location.reload(); }, 1500);
}

/* ════════ ADMIN LOGOUT ════════ */
function adminLogout(){
  showConfirmModal({
    icon:'🚪', title:'تسجيل خروج الأدمن',
    msg:'هل تريد الخروج من لوحة الإدارة؟',
    okText:'خروج', cancelText:'إلغاء',
    okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'
  }).then(function(r){ if(!r) return;
  currentUser = null;
  if(_realtimeInterval){ clearInterval(_realtimeInterval); _realtimeInterval = null; }
  localStorage.removeItem('fares_current_user');
  localStorage.removeItem('fares_broker_profile');
  _usersCache = null;
  _settingsCache = null;
  var _alf=document.getElementById('admin-fab'); if(_alf) _alf.style.display='none';
  closeAdmin();
  var _bhc=document.getElementById('broker-home-card'); if(_bhc) _bhc.style.display='none';
  var _vc=document.getElementById('visitor-choices'); if(_vc) _vc.style.display='block';
  var _aloAL=document.getElementById('otp-overlay'); if(_aloAL) _aloAL.style.display='flex';
  loadSavedPhones();
  toast('👋 تم تسجيل خروج الأدمن');
  });
}

/* ════════ BROKERS PANEL ════════ */
async function renderBrokersPanel(){
  var el = document.getElementById('brokers-list');
  if(!el) return;
  // اعرض loading أولاً
  el.innerHTML = '<div style="text-align:center;padding:40px;color:#8a9ab8"><div style="font-size:32px;margin-bottom:10px">⏳</div><div style="font-size:13px;font-weight:700">جاري تحميل بيانات السماسرة...</div></div>';
  // جيب أحدث البيانات من Supabase
  try{ await loadUsersAsync(); } catch(e){}
  var users = loadUsers();
  var db = loadDB();
  // ابحث في الإعلانات عن سماسرة/ملاك غير مسجلين في users
  var phonesInAds = {};
  [...(db.approved||[]), ...(db.pending||[])].forEach(function(ad){
    var phone = ad.submitterPhone || ad.phone;
    if(phone && !phonesInAds[phone]){
      phonesInAds[phone] = {
        phone: phone,
        profile_name: ad.ownerName || phone,
        profile_type: ad.brokerType || 'مالك',
        profile_phone: phone,
        profile_photo: ad.brokerPhoto || '',
        _fromAds: true
      };
    }
  });
  var brokers = users.filter(function(u){ return u.profile_type; });
  // أضف من الإعلانات من مش موجود في users
  Object.keys(phonesInAds).forEach(function(phone){
    var exists = brokers.find(function(b){ return b.phone === phone; });
    if(!exists) brokers.push(phonesInAds[phone]);
  });

  if(!brokers.length){
    el.innerHTML = '<div class="empty-admin">🏢 لا يوجد سماسرة أو ملاك مسجلون بعد</div>';
    return;
  }
  
  el.innerHTML = '<div class="sec-header"><div class="sec-header-title">🏢 السماسرة والملاك <span class="sec-badge sec-badge-green">'+brokers.length+'</span></div></div>' +
    brokers.map(function(u){
      var isVerified = !!u.verified;
      var isBlocked = !!u.blocked;
      var typeClass = u.profile_type === 'سمسار' ? 'broker-type-samsar' : 'broker-type-owner';
      var avatarHtml = u.profile_photo
        ? '<img src="'+escapeHTML(u.profile_photo)+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'
        : (u.profile_type==='سمسار'?'🤝':'🏠');
      return '<div class="broker-row">'+
        '<div class="broker-avatar">'+avatarHtml+'</div>'+
        '<div class="broker-info">'+
          '<div class="broker-name">'+(isVerified?'✓ ':'')+escapeHTML(u.profile_name||u.phone||'')+
            (isVerified?'<span class="verified-badge" style="margin-right:4px">موثق</span>':'')+
          '</div>'+
          '<div class="broker-phone">📞 '+escapeHTML(u.profile_phone||u.phone)+'</div>'+
          '<span class="broker-type '+typeClass+'">'+escapeHTML(u.profile_type||'مستخدم')+'</span>'+
          (isBlocked?'<span style="font-size:10px;color:#dc2626;margin-right:6px">🚫 محظور</span>':'')+
        '</div>'+
        '<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">'+
          '<div class="broker-actions">'+
            '<button class="bk-btn bk-verify" onclick="adminVerifyBroker(this.dataset.phone)" data-phone="'+escapeHTML(u.phone)+'">'+(isVerified?'✓ موثق':'توثيق')+'</button>'+
            '<button class="bk-btn bk-block" onclick="toggleBlockUser(this.dataset.phone)" data-phone="'+escapeHTML(u.phone)+'">'+(isBlocked?'رفع حظر':'حظر')+'</button>'+
            '<button class="bk-btn bk-del" onclick="adminDeleteBroker(this.dataset.phone)" data-phone="'+escapeHTML(u.phone)+'">'+'حذف'+'</button>'+
          '</div>'+
          '<button onclick="adminViewBrokerAds(\''+escapeHTML(u.phone||'')+'\',\''+escapeHTML(u.profile_name||u.phone||'')+'\',\''+escapeHTML(u.profile_type||'')+'\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;border-radius:10px;padding:7px 14px;font-family:Cairo,sans-serif;font-weight:800;font-size:11px;cursor:pointer;white-space:nowrap">📋 عرض إعلاناته</button>'+
        '</div>'+
      '</div>';
    }).join('');
}

function adminVerifyBroker(phone){
  if(!phone || typeof phone !== 'string'){ toast('⚠️ خطأ في بيانات المستخدم'); return; }
  var users = loadUsers();
  var u = users.find(function(x){ return x.phone===phone; });
  if(!u){ toast('⚠️ مستخدم غير موجود'); return; }
  u.verified = !u.verified;
  saveUsers(users);
  saveUserToSB(u);
  // ✅ FIX: لو المستخدم الحالي هو المستخدم الموثَّق — حدّث الملف الشخصي المحلي فوراً
  var existingProfile = loadBrokerProfile();
  if(existingProfile && existingProfile.linkedPhone === phone){
    existingProfile.verified = u.verified;
    _saveBrokerProfileLocal(existingProfile);
    updateBrokerHomeCard();
  }
  renderBrokersPanel();
  updateAdminStats();
  toast(u.verified ? '✅ تم توثيق الحساب' : '☆ تم إلغاء التوثيق');
}

async function adminDeleteBroker(phone){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  // phone is always a string (passed from onclick via data-phone attribute)
  if(!phone || typeof phone !== 'string'){ toast('⚠️ خطأ في بيانات المستخدم'); return; }
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الحساب نهائياً',msg:'سيتم حذف هذا الحساب وجميع إعلاناته نهائياً.\n\n'+phone,okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var users = loadUsers();
  users = users.filter(function(u){ return u.phone !== phone; });
  saveUsers(users);
  // حذف المستخدم من Firebase
  (async function(){
    try{
      var _uRef2 = _db.collection('users').doc(_userDocId(phone));
      var _uSnap2 = await _uRef2.get();
      if(_uSnap2.exists) await _uRef2.delete();
    } catch(e){ console.error('adminDeleteBroker Firebase error:', e.message); }
  })();
  // حذف إعلاناته من الـ cache وSupabase
  var db = loadDB();
  var toDelete = (db.approved||[]).concat(db.pending||[]).filter(function(a){ return a.phone===phone || a.submitterPhone===phone; });
  db.approved = (db.approved||[]).filter(function(a){ return a.phone!==phone && a.submitterPhone!==phone; });
  db.pending = (db.pending||[]).filter(function(a){ return a.phone!==phone && a.submitterPhone!==phone; });
  saveDB(db);
  toDelete.forEach(function(a){ deleteAdFromSB(a.id).catch(function(){}); });
  renderBrokersPanel();
  toast('🗑️ تم حذف الحساب وإعلاناته');
}

/* ════════ HARD LOGOUT (session reset) ════════ */
async function hardLogout(){
  var ok = await showConfirmModal({icon:'🔄',title:'مسح وإعادة التشغيل',msg:'سيتم مسح كل البيانات المحلية وإعادة تشغيل التطبيق.',okText:'تأكيد',okColor:'linear-gradient(135deg,#1a2f5e,#0f172a)'});
  if(!ok) return;
  localStorage.clear();
  sessionStorage.clear();
  currentUser = null;
  location.reload();
}


/* ══ UI LOCKING: Prevent horizontal scroll & pinch zoom ══ */
document.addEventListener('touchmove', function(e){
  if(e.touches.length > 1){ e.preventDefault(); } // block pinch zoom
}, {passive: false});

var lastTouchEnd = 0;
document.addEventListener('touchend', function(e){
  var now = Date.now();
  if(now - lastTouchEnd < 300){ e.preventDefault(); } // block double-tap zoom
  lastTouchEnd = now;
}, false);

// Prevent horizontal overscroll
document.body.addEventListener('touchmove', function(e){
  if(Math.abs(e.touches[0].clientX - (e.touches[0].pageX||0)) > 10){
    // horizontal intent - allow but clamp
  }
}, {passive: true});

/* ══ FIX: يسمح بالسكرول العمودي للصفحة حتى لو بدأت اللمسة
   جوه شريط "أحدث الإعلانات" (اللي فيه سكرول أفقي). كروم بيقفل
   اتجاه اللمسة من أول حركة، فبنراقب الاتجاه الحقيقي يدويًا
   وبنمرر السكرول للصفحة لو كانت الحركة عمودية أساسًا ══ */
(function(){
  var hf = document.getElementById('home-featured-scroll');
  if(!hf) return;

  var startX = 0, lastY = 0, decided = false, isVertical = false;

  hf.addEventListener('touchstart', function(e){
    if(e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    lastY  = e.touches[0].clientY;
    decided = false;
    isVertical = false;
  }, {passive: true});

  hf.addEventListener('touchmove', function(e){
    if(e.touches.length !== 1) return;
    var curX = e.touches[0].clientX;
    var curY = e.touches[0].clientY;
    var dx = curX - startX;
    var dy = curY - lastY;

    if(!decided){
      // نحدد الاتجاه بعد أول حركة واضحة (أكتر من 6px) لتفادي "الرعشة"
      if(Math.abs(curX - startX) > 6 || Math.abs(dy) > 6){
        decided = true;
        isVertical = Math.abs(dy) > Math.abs(dx);
      }
    }

    if(decided && isVertical){
      // الحركة أساسًا عمودية: نمرر السكرول يدويًا لصفحة كلها
      document.scrollingElement.scrollTop -= dy;
    }
    lastY = curY;
  }, {passive: true});
}());

/* ════════ REAL SEA CONDITION (Open-Meteo) ════════ */
async function fetchSeaCondition(){
  try{
    // مطروح coordinates: lat=31.35, lon=27.23
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=31.35&longitude=27.23&current=wind_speed_10m,wave_height,weather_code,temperature_2m&wind_speed_unit=ms';
    var res = await fetch(url);
    var data = await res.json();
    var c = data.current;
    var waveH = c.wave_height || 0;
    var windSpd = c.wind_speed_10m || 0;
    var temp = Math.round(c.temperature_2m || 0);

    var seaText, dotColor, dotClass;

    // تحديد حالة البحر بناءً على ارتفاع الموج والرياح
    if(waveH < 0.5 && windSpd < 5){
      seaText = '🌊 البحر هادئ — مثالي للسباحة 🏊';
      dotColor = '#5efa9b'; dotClass = 'calm';
    } else if(waveH < 1.0 && windSpd < 8){
      seaText = '🌊 البحر خفيف — مناسب للسباحة';
      dotColor = '#5efa9b'; dotClass = 'calm';
    } else if(waveH < 1.5 && windSpd < 12){
      seaText = '🌊 البحر متوسط — السباحة بحذر';
      dotColor = '#fbbf24'; dotClass = 'moderate';
    } else {
      seaText = '⚠️ البحر متلاطم — يُنصح بالابتعاد';
      dotColor = '#ef4444'; dotClass = 'rough';
    }

    // أضف درجة الحرارة
    seaText += ' · ' + temp + '°';

    var textEl = document.getElementById('sea-condition-text');
    var dotEl = document.getElementById('sea-dot');
    if(textEl) textEl.textContent = seaText;
    if(dotEl) dotEl.style.background = dotColor;
  } catch(e){
    textEl = document.getElementById('sea-condition-text');
    if(textEl) textEl.textContent = '🌊 البحر اليوم: بيانات غير متاحة';
  }
}

var _seaConditionInterval = null;
// شغّل عند التحميل وكل 15 دقيقة
document.addEventListener('DOMContentLoaded', function(){
  fetchSeaCondition();
  _seaConditionInterval = setInterval(fetchSeaCondition, 15 * 60 * 1000);
  // ملاحظة: تهيئة قاعدة البيانات تتم في window.load لتجنب التهيئة المزدوجة
});

/* ════════ SUPABASE REALTIME SYNC ════════ */
var _lastSyncAt = null;
var _realtimeInterval = null;

var _realtimeUnsubscribe = null;
async function startRealtimeSync(){
  // استخدم Firebase onSnapshot للاستماع للتغييرات في الوقت الفعلي
  if(_realtimeUnsubscribe){ _realtimeUnsubscribe(); _realtimeUnsubscribe = null; }
  if(_realtimeInterval){ clearInterval(_realtimeInterval); _realtimeInterval = null; }

  try{
    _realtimeUnsubscribe = _db.collection('ads')
      .orderBy('updated_at','desc').limit(1)
      .onSnapshot(async function(snap){
        if(!snap || snap.empty) return;
        var latestDoc = snap.docs[0].data();
        var latestAt = latestDoc.updated_at || '';
        if(_lastSyncAt && latestAt > _lastSyncAt){
          await loadDBAsync(true);
          _lastSyncAt = latestAt;
          if(document.getElementById('s-listings') &&
             document.getElementById('s-listings').classList.contains('active')){
            renderListings(_currentListingsCat||'');
          }
          updateNotifDot();
          updateMyAdsCard();
          var _ms=document.getElementById('s-myads'); if(_ms&&_ms.classList.contains('active')) _doRenderMyAds();
          var _ao=document.getElementById('admin-overlay'); if(_ao&&!_ao.classList.contains('hidden')) renderAdminPanel();
        } else if(!_lastSyncAt){
          _lastSyncAt = latestAt;
        }
      }, function(err){ console.warn('[Firebase] onSnapshot error:', err.message); });
  } catch(e){
    console.warn('[Firebase] startRealtimeSync failed:', e.message);
    // Fallback: interval polling every 30s
    _realtimeInterval = setInterval(async function(){
      if(!navigator.onLine) return;
      try{ await loadDBAsync(true); updateNotifDot(); } catch(e){}
    }, 30000);
  }

  // تحديث دوري لبيانات المستخدم الحالي من Firebase كل 60 ثانية
  if(_userSyncInterval) clearInterval(_userSyncInterval);
  _userSyncInterval = setInterval(async function(){
    if(!navigator.onLine || !currentUser || !currentUser.phone || currentUser.isAdmin) return;
    try{
      var uRow = await fetchUserByPhone(currentUser.phone);
      if(uRow){
        var existingP = loadBrokerProfile();
        if(existingP && existingP.linkedPhone === currentUser.phone){
          var changed = false;
          if(existingP.verified !== (uRow.verified||false)){ existingP.verified = uRow.verified||false; changed = true; }
          if(uRow.profile_name && existingP.name !== uRow.profile_name){ existingP.name = uRow.profile_name; changed = true; }
          if(uRow.profile_type && existingP.accountType !== uRow.profile_type){ existingP.accountType = uRow.profile_type; changed = true; }
          if(uRow.profile_photo !== undefined && existingP.photo !== uRow.profile_photo){ existingP.photo = uRow.profile_photo||''; changed = true; }
          if(changed){
            _saveBrokerProfileLocal(existingP);
            updateBrokerHomeCard();
            // ✅ تحديث فوري لشريط التنقل السفلي وقسم "أحدث الإعلانات" بدون ريفريش —
            // يغطي حالة تغيّر حالة السمسار (توثيق، نوع الحساب) من مصدر خارجي (لوحة الأدمن)
            // أثناء ما المستخدم شغّال فاتح التطبيق، وليس فقط عند saveProfile() المحلي
            if(typeof renderBottomNav==='function') renderBottomNav();
            if(typeof renderFeaturedAds==='function') renderFeaturedAds();
          }
        }
        var cachedUsers = loadUsers();
        var uIdx = cachedUsers.findIndex(function(u){ return u.phone===currentUser.phone; });
        if(uIdx !== -1){
          Object.assign(cachedUsers[uIdx], uRow);
          _usersCache = cachedUsers;
          try{ localStorage.setItem('fares_users_cache', JSON.stringify(cachedUsers)); }catch(e){}
        }
      }
    }catch(e2){}
  }, 60000);
}

/* ════════ PROPERTY DETAIL MODAL ════════ */
var _currentModalImgIdx = 0;
var _currentModalAd = null;

function openPropModal(id){
  var db = loadDB();
  var ad = (db.approved||[]).find(function(a){ return a.id===id; });
  if(!ad){ toast('⚠️ الإعلان غير موجود'); return; }
  _currentModalAd = ad;
  _currentModalImgIdx = 0;
  recordView(id);
  _trackRecentlyViewed(id);
  renderPropModal(ad);
  var ov = document.getElementById('prop-modal-overlay');
  if(ov){ ov.style.display='flex'; setTimeout(function(){ ov.classList.add('open'); },10); }
  document.body.classList.add('prop-modal-open'); // ✅ يخفي فقاعة المساعد فوق النافذة
  _lockScroll();
  document.removeEventListener('keydown', _modalKeyNavHandler); // احتياطي: تجنّب تكرار المستمع لو المودال فُتح مرتين بدون إغلاق
  document.addEventListener('keydown', _modalKeyNavHandler);
}

function _modalKeyNavHandler(e){
  var ov = document.getElementById('prop-modal-overlay');
  if(!ov || !ov.classList.contains('open')) return;
  // RTL: سهم لوحة المفاتيح لليسار = "التالي" بصريًا (نفس اتجاه السحب لليسار)
  if(e.key === 'ArrowLeft') modalImgNav(1);
  else if(e.key === 'ArrowRight') modalImgNav(-1);
  else if(e.key === 'Escape') closePropModalBtn();
}

function closePropModal(e){
  if(e && e.target !== document.getElementById('prop-modal-overlay')) return;
  document.body.classList.remove('prop-modal-open');
  var ov = document.getElementById('prop-modal-overlay');
  if(ov){ ov.classList.remove('open'); setTimeout(function(){ ov.style.display='none'; },300); }
  _unlockScroll();
  document.removeEventListener('keydown', _modalKeyNavHandler);
  _cleanupModalImgSwipe();
}
function closePropModalBtn(){
  document.body.classList.remove('prop-modal-open');
  var ov = document.getElementById('prop-modal-overlay');
  if(ov){ ov.classList.remove('open'); setTimeout(function(){ ov.style.display='none'; },300); }
  _unlockScroll();
  document.removeEventListener('keydown', _modalKeyNavHandler);
  _cleanupModalImgSwipe();
}

function renderPropModal(ad){
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var pe={apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'};
  var lm={water:'💧 مياه',gas:'🔥 غاز',elec:'⚡ كهرباء',sewage:'🚰 صرف صحي',
          elev:'🛗 أسانسير',park:'🚗 جراج',sec:'🔒 أمن',seaview:'🌊 إطلالة بحر',
          furn:'🛋 مفروشة',ac:'❄️ تكييف',pool:'🏊 حمام سباحة',gym:'💪 جيم',
          privatebeach:'🏖️ شاطئ خاص',compsec:'🔐 كومباوند أمن'};
  var pLabel = (pl[ad.propType]||'عقار');
  var photos = ad.photos&&ad.photos.length ? ad.photos : [];
  var viewCount = getViews(ad.id);

  // Images section — معرض حديث بالتنقل بالأسهم + thumbnails
  var imgsHtml;
  if(photos.length){
    var slidesHtml = photos.map(function(url, i){
      var _isNear = (i===0) || (i===1); // نفس منطق eager للصور: أول شريحتين تُحمَّل فوراً لتفادي فراغ أثناء أول سحب
      // ✅ الصورة الحالية والمجاورتان لها (قبل وبعد) تُحمَّل فوراً (eager) بدل lazy —
      // لأن السحب (swipe) بيكشف جزء من الصورة المجاورة أثناء التقليب، ولو كانت lazy
      // بتفضل فاضية/بيضا لحظة السحب لحد ما المتصفح يكتشف ظهورها الفعلي.
      return '<div class="modal-slide" data-idx="'+i+'">'+
        '<img src="'+url+'" alt="صورة العقار '+(i+1)+'" loading="'+(_isNear?'eager':'lazy')+'">'+
      '</div>';
    }).join('');

    var navArrows = photos.length>1
      ? '<button class="modal-nav-arrow modal-nav-prev" onclick="modalImgNav(1,event)" aria-label="التالي">'+
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>'+
        '</button>'+
        '<button class="modal-nav-arrow modal-nav-next" onclick="modalImgNav(-1,event)" aria-label="السابق">'+
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>'+
        '</button>'
      : '';

    var thumbsHtml = photos.length>1
      ? '<div class="modal-thumbs-strip" id="modal-thumbs-strip">'+
          photos.map(function(url,i){
            return '<div class="modal-thumb-item'+(i===0?' active':'')+'" data-idx="'+i+'" onclick="modalImgGo('+i+',event)">'+
              '<img src="'+url+'" loading="lazy">'+
            '</div>';
          }).join('')+
        '</div>'
      : '';

    imgsHtml = '<div class="prop-modal-imgs" id="modal-imgs-wrap">'+
      '<div class="modal-slides-track" id="modal-slides-track">'+slidesHtml+'</div>'+
      navArrows+
      '<button class="prop-modal-close" onclick="closePropModalBtn()">✕</button>'+
      (photos.length>1?
        '<div class="prop-modal-imgs-count" id="modal-img-count">'+
          '📷 1 / '+photos.length+
        '</div>'+
        '<div class="prop-modal-imgs-dots" id="modal-imgs-dots">'+
          photos.map(function(_,i){ return '<span class="modal-imgs-dot'+(i===0?' active':'')+'"></span>'; }).join('')+
        '</div>':'')+
    '</div>'+
    thumbsHtml;
  } else {
    imgsHtml = '<div class="prop-modal-imgs" style="display:flex;align-items:center;justify-content:center;font-size:72px;background:linear-gradient(135deg,#e8e2d4,#f5f2ea)">'+
      '<button class="prop-modal-close" onclick="closePropModalBtn()">✕</button>'+
      (pe[ad.propType]||'🏠')+
    '</div>';
  }

  // Badges
  var dealBdg = ad.dealType==='sale'
    ?'<span class="prop-modal-badge pmb-sale">🔑 تمليك</span>'
    :'<span class="prop-modal-badge pmb-rent">🗓️ '+(ad.rentType||'إيجار')+'</span>';
  var featBdg = ad.featured?'<span class="prop-modal-badge pmb-feat">⭐ مميز</span>':'';
  var isNew = false;
  try{ var t=new Date(ad.submitted_ts||ad.submittedAt); isNew=(Date.now()-t.getTime())<48*3600*1000 && !isNaN(t.getTime()); }catch(e){}
  var newBdg = isNew?'<span class="prop-modal-badge pmb-new">✨ جديد</span>':'';

  // Details grid
  var details = [];
  if(ad.propType) details.push({l:'النوع', v: pLabel});
  if(ad.region)   details.push({l:'المنطقة', v:'📍 '+ad.region});
  if(ad.subRegion) details.push({l:'الحي', v:'📍 '+ad.subRegion});
  if(ad.compoundName) details.push({l:'الكومباوند', v:'🏘️ '+ad.compoundName});
  if(ad.size)     details.push({l: (ad.propType==='apt'||ad.propType==='house'||ad.propType==='chalet')?'الغرف':'المساحة', v: (ad.propType==='apt'||ad.propType==='house'||ad.propType==='chalet')?'🛏 '+ad.size+' غرف':'📐 '+ad.size+' م²'});
  if(ad.aptArea)  details.push({l:'المساحة', v:'📐 '+ad.aptArea+' م²'});
  if(ad.floor)    details.push({l:'الدور', v:'🏢 '+ad.floor});
  if(ad.nearSea)  details.push({l:'قرب البحر', v:'🌊 '+ad.nearSea});
  if(ad.chaletPool) details.push({l:'حمام سباحة', v:'🏊 '+ad.chaletPool});
  if(ad.finishVal) details.push({l:'التشطيب', v:'🎨 '+ad.finishVal});
  if(ad.aptFurnish) details.push({l:'الفرش', v:'🛋 '+ad.aptFurnish});
  if(ad.aptPayment) details.push({l:'الدفع', v:'💳 '+ad.aptPayment});
  if(ad.shopPayment) details.push({l:'دفع المحل', v:'💳 '+ad.shopPayment});
  if(ad.adCode)   details.push({l:'كود الإعلان', v:'#'+ad.adCode});
  if(viewCount>0) details.push({l:'المشاهدات', v:'👁️ '+viewCount});
  if(ad.submittedAt) details.push({l:'تاريخ النشر', v:'📅 '+ad.submittedAt});

  var detailsHtml = details.map(function(d){
    return '<div class="prop-modal-item"><div class="prop-modal-item-label">'+d.l+'</div><div class="prop-modal-item-value">'+escapeHTML(d.v)+'</div></div>';
  }).join('');

  // Services
  var servicesHtml = '';
  if(ad.services&&ad.services.length){
    servicesHtml = '<div class="prop-modal-section">'+
      '<div class="prop-modal-section-title">المرافق والخدمات</div>'+
      '<div class="prop-modal-services">'+
        ad.services.map(function(s){ return '<span class="prop-modal-service">'+(lm[s]||s)+'</span>'; }).join('')+
      '</div></div>';
  }

  // Broker card
  var users = loadUsers();
  var brokerUser = users.find(function(u){ return u.phone===ad.phone || u.phone===ad.submitterPhone; });
  var isVerified = brokerUser && brokerUser.verified;
  var bName  = ad.ownerName || '—';
  var bType  = ad.brokerType || (brokerUser&&brokerUser.profile_type) || '';
  var bPhone = ad.phone || '';
  var bSubmitter = ad.submitterPhone || ad.phone || '';
  var bPhoto = ad.brokerPhoto || (brokerUser&&brokerUser.profile_photo) || '';
  var sBName  = escapeHTML(bName);
  var sBType  = escapeHTML(bType);
  var sBPhone = escapeHTML(bPhone);
  var sBSubmitter = escapeHTML(bSubmitter);
  var avatarInner = bPhoto
    ? '<img src="'+escapeHTML(bPhoto)+'">'
    : (bType==='سمسار'?'🤝':'🏠');
  var verifiedBadge = isVerified?'<span class="prop-broker-verified">✓ موثق</span>':'';

  var brokerHtml = '<div class="prop-modal-section">'+
    '<div class="prop-modal-section-title">المعلن</div>'+
    '<div class="prop-broker-card" onclick="openBrokerAds(\''+sBPhone+'\',\''+encodeURIComponent(sBName)+'\')">' +
      '<div class="prop-broker-avatar">'+avatarInner+'</div>'+
      '<div class="prop-broker-info">'+
        '<div class="prop-broker-name">'+escapeHTML(sBName)+'</div>'+
        (bType?'<div class="prop-broker-type">'+escapeHTML(sBType)+'</div>':'')+
        (bPhone?'<div class="prop-broker-phone">📞 '+escapeHTML(sBPhone)+'</div>':'')+
        verifiedBadge+
      '</div>'+
      '<div style="color:rgba(255,255,255,.4);font-size:20px">‹</div>'+
    '</div>'+
    '<button class="prop-action-broker-ads" onclick="openBrokerAds(\''+sBPhone+'\',\''+encodeURIComponent(sBName)+'\')" >'+
      '🏘️ عرض جميع عقارات '+sBName+
    '</button>'+
  '</div>';

  // Actions
  var waIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="18" height="18"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  var actionsHtml = '<div class="prop-modal-actions">'+
    '<button class="prop-action-wa" onclick="contactOwnerModal(\''+sBPhone+'\',\''+escapeHTML(ad.id)+'\')">'+waIcon+' واتساب</button>'+
    '<button class="prop-action-call" onclick="window.open(\'tel:'+sBPhone+'\')">📞 اتصال</button>'+
  '</div>';

  var html = imgsHtml +
    '<div class="prop-modal-body">'+
      // Header: title + price + badges
      '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px">'+
        '<div style="flex:1">'+
          '<div class="prop-modal-title">'+pLabel+' · '+escapeHTML(ad.region)+'</div>'+
          '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">'+dealBdg+featBdg+newBdg+'</div>'+
        '</div>'+
        '<div style="text-align:left;flex-shrink:0;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:12px;padding:8px 12px">'+
          '<div style="font-size:10px;color:#92400e;font-weight:700">السعر</div>'+
          '<div class="prop-modal-price" style="font-size:19px">'+Number(ad.price).toLocaleString('ar-EG')+'</div>'+
          '<div style="font-size:10px;color:#8a9ab8;font-weight:600">ج.م</div>'+
        '</div>'+
      '</div>'+
      // Actions first (easy to reach)
      actionsHtml+
      // Broker
      brokerHtml+
      // Details
      '<div class="prop-modal-section">'+
        '<div class="prop-modal-section-title">تفاصيل العقار</div>'+
        '<div class="prop-modal-grid">'+detailsHtml+'</div>'+
      '</div>'+
      (ad.desc?'<div class="prop-modal-section"><div class="prop-modal-section-title">الوصف</div><div class="prop-modal-desc">'+escapeHTML(ad.desc)+'</div></div>':'')+
      servicesHtml+
    '</div>';

  var mc = document.getElementById('prop-modal-content');
  if(mc) mc.innerHTML = html;
  attachModalImgSwipe();
}

/* ══ معرض الصور — مسار واحد (track) بالتنقل بالأسهم أو السحب أو النقر على thumbnail ══ */
var _swipeStartX = 0, _swipeStartY = 0, _swipeActive = false, _swipeDeltaX = 0, _swipeIsDragging = false, _swipeJustDragged = false, _swipeAtEdge = false;
var _docMouseMoveHandler = null, _docMouseUpHandler = null;
function attachModalImgSwipe(){
  var wrap = document.getElementById('modal-imgs-wrap');
  if(!wrap) return;

  // نظّف مستمعي الماوس السابقين على document (لو كان مودال سابق فتح قبل ده) —
  // بدون هذا التنظيف، كل فتح مودال جديد كان يضيف مستمع إضافي على document بلا إزالة القديم (تسريب ذاكرة)
  if(_docMouseMoveHandler) document.removeEventListener('mousemove', _docMouseMoveHandler);
  if(_docMouseUpHandler) document.removeEventListener('mouseup', _docMouseUpHandler);

  if(wrap._swipeAttached) return;
  wrap._swipeAttached = true;

  function hasMultiplePhotos(){
    return _currentModalAd && _currentModalAd.photos && _currentModalAd.photos.length > 1;
  }
  function getTrack(){
    return document.getElementById('modal-slides-track');
  }
  function totalSlides(){
    return (_currentModalAd && _currentModalAd.photos) ? _currentModalAd.photos.length : 1;
  }

  function dragStart(x, y){
    if(!hasMultiplePhotos()) return;
    _swipeStartX = x;
    _swipeStartY = y;
    _swipeDeltaX = 0;
    _swipeActive = true;
    _swipeIsDragging = false;
  }

  function dragMove(x, y, evt){
    if(!_swipeActive) return;
    var rawDx = x - _swipeStartX;
    var dy = y - _swipeStartY;
    // اعتبره سحب أفقي حقيقي فقط لو الحركة الأفقية أكبر من الرأسية (لتفادي تعارضه مع تمرير الصفحة)
    if(!_swipeIsDragging){
      if(Math.abs(rawDx) < 6 && Math.abs(dy) < 6) return;
      if(Math.abs(dy) > Math.abs(rawDx)){ _swipeActive = false; return; }
      _swipeIsDragging = true;
      wrap.classList.add('modal-imgs-dragging');
    }
    if(evt && evt.cancelable) evt.preventDefault();

    // مقاومة مطاطية عند الطرف الأول/الأخير — سحب زائد لا ينقل لصورة غير موجودة،
    // فقط يعرض حركة مرنة خفيفة (تقريبًا ربع المسافة) ولا يُحتسب أبدًا كتنقل فعلي
    // ملاحظة الاتجاه: rawDx>0 (سحب لليمين) يقابل idx+1، فالحافة الفعلية عند آخر صورة تكون مع rawDx>0،
    // وحافة أول صورة تكون مع rawDx<0 (سحب لليسار وأنت بالفعل على أول صورة)
    var idx = _currentModalImgIdx||0;
    var total = totalSlides();
    _swipeAtEdge = (idx===0 && rawDx<0) || (idx===total-1 && rawDx>0);
    var visualDx = _swipeAtEdge ? rawDx * 0.3 : rawDx;

    _swipeDeltaX = _swipeAtEdge ? 0 : rawDx; // القيمة الحقيقية المستخدمة لاحتساب التنقل (صفر عند الحافة)
    var track = getTrack();
    if(track){
      track.style.transition = 'none';
      var basePct = idx * 100;
      var wrapWidth = wrap.offsetWidth || 1;
      var deltaPct = (visualDx / wrapWidth) * 100;
      track.style.transform = 'translateX(' + (basePct + deltaPct) + '%)';
    }
  }

  function dragEnd(){
    if(!_swipeActive) return;
    _swipeActive = false;
    var track = getTrack();
    if(track) track.style.transition = '';
    wrap.classList.remove('modal-imgs-dragging');
    if(!_swipeIsDragging){ _swipeDeltaX = 0; return; }
    _swipeIsDragging = false;

    var THRESHOLD = 45;
    var dx = _swipeDeltaX;
    _swipeDeltaX = 0;

    // منع النقر الوهمي الذي يتبع السحب مباشرة
    _swipeJustDragged = true;
    setTimeout(function(){ _swipeJustDragged = false; }, 300);

    if(Math.abs(dx) > THRESHOLD){
      if(dx > 0) modalImgNav(1);    // سحب لليمين ← يكمل بنفس اتجاه الحركة أثناء السحب (idx+1)
      else modalImgNav(-1);         // سحب لليسار ← idx-1
    } else {
      // رجوع للوضع الحالي (السحب لم يكفِ للتنقل أو كان عند الحافة)
      _modalGoTo(_currentModalImgIdx||0);
    }
  }

  // ══ لمس (موبايل) ══
  wrap.addEventListener('touchstart', function(e){
    if(!e.touches || !e.touches[0]) return;
    dragStart(e.touches[0].clientX, e.touches[0].clientY);
  }, {passive:true});

  wrap.addEventListener('touchmove', function(e){
    if(!e.touches || !e.touches[0]) return;
    dragMove(e.touches[0].clientX, e.touches[0].clientY, e);
  }, {passive:false});

  wrap.addEventListener('touchend', function(){ dragEnd(); }, {passive:true});
  wrap.addEventListener('touchcancel', function(){ dragEnd(); }, {passive:true});

  // ══ ماوس (ديسكتوب) ══
  wrap.addEventListener('mousedown', function(e){
    dragStart(e.clientX, e.clientY);
  });
  _docMouseMoveHandler = function(e){
    if(!_swipeActive) return;
    dragMove(e.clientX, e.clientY, e);
  };
  _docMouseUpHandler = function(){
    if(_swipeActive) dragEnd();
  };
  document.addEventListener('mousemove', _docMouseMoveHandler);
  document.addEventListener('mouseup', _docMouseUpHandler);

  // منع سحب الصور الافتراضي في المتصفح (ghost drag) الذي يعطل السحب المخصص
  wrap.addEventListener('dragstart', function(e){ e.preventDefault(); });

  // منع النقر الوهمي (التنقل بالنقر) بعد سحب حقيقي انتهى بالكاد
  wrap.addEventListener('click', function(e){
    if(_swipeJustDragged){ e.preventDefault(); e.stopPropagation(); }
  }, true);
}

// تنظيف مستمعي الماوس على document عند إغلاق المودال — يمنع تسريب الذاكرة
// في حالة فتح المودال وإغلاقه دون فتح مودال آخر بعده (attachModalImgSwipe
// كانت تنظّفهم فقط عند الفتح التالي، فتفضل معلّقة على document لو المستخدم لم يفتح مودال آخر).
function _cleanupModalImgSwipe(){
  if(_docMouseMoveHandler) document.removeEventListener('mousemove', _docMouseMoveHandler);
  if(_docMouseUpHandler) document.removeEventListener('mouseup', _docMouseUpHandler);
  _docMouseMoveHandler = null;
  _docMouseUpHandler = null;
  _swipeActive = false;
  _swipeIsDragging = false;
  _swipeDeltaX = 0;
}

function _modalGoTo(idx){
  if(!_currentModalAd || !_currentModalAd.photos) return;
  var photos = _currentModalAd.photos;
  idx = ((idx % photos.length) + photos.length) % photos.length;
  _currentModalImgIdx = idx;

  var track = document.getElementById('modal-slides-track');
  var cnt   = document.getElementById('modal-img-count');

  // ✅ تأكد إن الصورة الحالية والمجاورتين لها (قبل/بعد) بقيت eager —
  // عشان تكون جاهزة ومعروضة بالكامل وقت أي سحب (swipe) جاي، بدل ما تفضل
  // lazy وتظهر فاضية للحظة أثناء التقليب.
  if(track){
    [idx-1, idx, idx+1].forEach(function(ni){
      var ni2 = ((ni % photos.length) + photos.length) % photos.length;
      var sl = track.querySelector('.modal-slide[data-idx="'+ni2+'"] img');
      if(sl && sl.loading === 'lazy') sl.loading = 'eager';
    });
  }

  if(track) track.style.transform = 'translateX(' + (idx*100) + '%)';
  if(cnt)   cnt.innerHTML = '📷 '+(idx+1)+' / '+photos.length;

  var dotsWrap = document.getElementById('modal-imgs-dots');
  if(dotsWrap){
    dotsWrap.querySelectorAll('.modal-imgs-dot').forEach(function(d,i){
      d.classList.toggle('active', i===idx);
    });
  }
  var thumbsStrip = document.getElementById('modal-thumbs-strip');
  if(thumbsStrip){
    thumbsStrip.querySelectorAll('.modal-thumb-item').forEach(function(t,i){
      t.classList.toggle('active', i===idx);
    });
    var activeThumb = thumbsStrip.querySelector('.modal-thumb-item[data-idx="'+idx+'"]');
    if(activeThumb && activeThumb.scrollIntoView){
      activeThumb.scrollIntoView({behavior:'smooth', inline:'center', block:'nearest'});
    }
  }
}

function modalImgNav(dir, event){
  if(event) event.stopPropagation();
  if(!_currentModalAd || !_currentModalAd.photos) return;
  var total = _currentModalAd.photos.length;
  _modalGoTo(((_currentModalImgIdx||0) + dir + total) % total);
}

function modalImgGo(idx, event){
  if(event) event.stopPropagation();
  _modalGoTo(idx);
}

function contactOwnerModal(phone, id){
  var db=loadDB(); var ad=(db.approved||[]).find(function(a){ return a.id===id; });
  var clean=phone.replace(/\s/g,'').replace(/^0/,'20');
  var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
  var msg='مرحبا 👋\nشفت إعلانك على موقع *ديار* 🏠\n';
  if(ad){
    msg+='📌 '+(pl[ad.propType]||'عقار')+' في '+(ad.region||'')+'\n';
    msg+='💰 '+Number(ad.price).toLocaleString('ar-EG')+' ج.م\n';
    if(ad.adCode) msg+='🔖 كود: #'+ad.adCode+'\n';
  }
  msg+='هل هو متاح؟';
  window.open('https://wa.me/'+clean+'?text='+encodeURIComponent(_waClean(msg)),'_blank');
}

/* ════════ BROKER RATINGS ════════ */
/* جلب كل تقييمات سمسار معيّن */
async function fbGetBrokerRatings(brokerPhone){
  try{
    return await fbGetAll('broker_ratings', function(ref){
      return ref.where('brokerPhone','==',brokerPhone);
    });
  }catch(e){ console.error('fbGetBrokerRatings error:', e.message); return []; }
}

/* حساب المتوسط والعدد من مصفوفة تقييمات */
function _ratingStats(ratings){
  var count = ratings.length;
  if(!count) return {avg:0, count:0};
  var sum = ratings.reduce(function(s,r){ return s + (Number(r.stars)||0); }, 0);
  return {avg: sum/count, count: count};
}

/* ════════ شارة التقييم على بطاقات الإعلانات (القائمة، قبل فتح التفاصيل) ════════
   كاش بسيط في الذاكرة {phone: {avg, count}} — بيمنع تكرار نفس طلب Firebase لنفس
   السمسار لو عنده أكتر من إعلان ظاهر في نفس الصفحة. */
var _brokerRatingCache = {};
async function _refreshCardRatingBadges(){
  var badges = document.querySelectorAll('.nc-rating-badge[data-rating-phone]');
  if(!badges.length) return;

  // اجمع كل الأرقام الفريدة اللي لسه محتاجة فحص (مش في الكاش)
  var phonesToFetch = [];
  badges.forEach(function(b){
    var phone = b.getAttribute('data-rating-phone');
    if(phone && !(phone in _brokerRatingCache) && phonesToFetch.indexOf(phone)===-1){
      phonesToFetch.push(phone);
    }
  });

  await Promise.all(phonesToFetch.map(async function(phone){
    try{
      var ratings = await fbGetBrokerRatings(phone);
      _brokerRatingCache[phone] = _ratingStats(ratings);
    }catch(e){
      _brokerRatingCache[phone] = {avg:0, count:0}; // فشل الجلب — اعتبره بدون تقييمات بدل ما يفضل يعيد المحاولة كل مرة
    }
  }));

  // حدّث كل الشارات المعروضة حاليًا (بما فيها المكررة لنفس السمسار)
  badges.forEach(function(b){
    var phone = b.getAttribute('data-rating-phone');
    var stats = _brokerRatingCache[phone];
    if(stats && stats.count){
      b.innerHTML = '⭐ '+stats.avg.toFixed(1)+' <small>('+stats.count+')</small>';
    } else {
      b.innerHTML = ''; // مفيش تقييمات — نسيب الشارة فاضية بدل عنصر تحميل معلّق
    }
  });
}

/* حفظ أو تحديث تقييم المستخدم الحالي لسمسار معيّن (تقييم واحد لكل رقم موبايل) */
async function submitBrokerRating(brokerPhone, stars, comment){
  if(!currentUser || !currentUser.phone){ toast('⚠️ لازم تسجل دخول عشان تقيّم'); return false; }
  if(currentUser.phone === brokerPhone){ toast('⚠️ لا يمكنك تقييم نفسك'); return false; }
  var docId = brokerPhone + '_' + currentUser.phone;
  try{
    await fbSet('broker_ratings', docId, {
      brokerPhone: brokerPhone,
      voterPhone: currentUser.phone,
      stars: Number(stars),
      comment: (comment||'').trim(),
      updatedAt: Date.now()
    });
    return true;
  }catch(e){
    console.error('submitBrokerRating error:', e.code, e.message);
    var msg = '⚠️ حصل خطأ، حاول تاني';
    if(e.code === 'permission-denied') msg = '⚠️ لا يوجد صلاحية للتقييم — تواصل مع الدعم الفني';
    else if(e.code === 'unavailable') msg = '⚠️ لا يوجد اتصال بالإنترنت';
    toast(msg);
    return false;
  }
}

/* بناء HTML لملخص التقييم (نجوم + عدد) */
function _buildRatingSummaryHtml(stats){
  if(!stats.count){
    return '<div style="text-align:center;padding:14px;color:#8a9ab8;font-size:12px;font-weight:700;background:#f8f9fb;border-radius:12px;margin-bottom:10px">لا يوجد تقييمات بعد</div>';
  }
  var starsHtml = '⭐'.repeat(Math.round(stats.avg));
  return '<div style="display:flex;align-items:center;gap:10px;background:#fff8e8;border:1px solid #f0dfa8;border-radius:12px;padding:12px 14px;margin-bottom:10px">'+
    '<div style="font-size:22px;font-weight:900;color:#8a6a1a">'+stats.avg.toFixed(1)+'</div>'+
    '<div style="flex:1">'+
      '<div style="font-size:13px">'+starsHtml+'</div>'+
      '<div style="font-size:11px;color:#8a9ab8;font-weight:700;margin-top:2px">'+stats.count+' تقييم</div>'+
    '</div>'+
  '</div>';
}

/* بناء HTML لقائمة آخر التعليقات */
function _buildReviewsListHtml(ratings){
  var withComments = ratings.filter(function(r){ return r.comment; })
    .sort(function(a,b){ return (b.updatedAt||0)-(a.updatedAt||0); })
    .slice(0,5);
  if(!withComments.length) return '';
  return '<div style="margin-bottom:12px">'+
    withComments.map(function(r){
      var starsHtml = '⭐'.repeat(Math.round(r.stars));
      return '<div style="background:white;border:1px solid #eef1f6;border-radius:12px;padding:10px 12px;margin-bottom:6px">'+
        '<div style="font-size:11px">'+starsHtml+'</div>'+
        '<div style="font-size:12px;color:#3d4a5c;margin-top:4px">'+escapeHTML(r.comment)+'</div>'+
      '</div>';
    }).join('')+
  '</div>';
}

/* فتح صفحة تقييم مباشرة (تستخدم مع اللينك اللي السمسار يشاركه) */
async function openRateBrokerPage(brokerPhone){
  if(!currentUser || !currentUser.phone){
    window._pendingRateBrokerPhone = brokerPhone; // ✅ نتذكرها عشان نفتحها تلقائياً بعد تسجيل الدخول
    go('login');
    return;
  }
  if(currentUser.phone === brokerPhone){
    toast('⚠️ لا يمكنك تقييم نفسك');
    return;
  }
  var users = loadUsers();
  var brokerUser = users.find(function(u){ return u.phone===brokerPhone || u.profile_phone===brokerPhone; });
  var name = brokerUser ? (brokerUser.profile_name||'السمسار') : 'السمسار';
  var existing = null;
  try{
    existing = await fbGetDoc('broker_ratings', brokerPhone+'_'+currentUser.phone);
  }catch(e){}
  window._rateSelectedStars = existing ? existing.stars : 0;

  var html = '<div style="position:relative;padding:26px 20px 20px;text-align:center">'+
    '<button onclick="closeRateBrokerModalBtn()" style="position:absolute;top:10px;left:10px;width:30px;height:30px;border-radius:50%;background:#f0ece0;border:none;cursor:pointer;font-size:14px;color:#3d4a5c">✕</button>'+
    '<div style="font-size:16px;font-weight:900;color:#0a1628;margin-bottom:4px">قيّم تعاملك مع '+escapeHTML(name)+'</div>'+
    '<div style="font-size:12px;color:#8a9ab8;margin-bottom:16px">رأيك يساعد عملاء آخرين</div>'+
    '<div id="rate-stars-input" style="font-size:32px;letter-spacing:4px;margin-bottom:14px">'+
      [1,2,3,4,5].map(function(n){ return '<span class="rate-star" data-val="'+n+'" onclick="_setRateStars('+n+')" style="cursor:pointer">'+((existing&&existing.stars>=n)?'⭐':'☆')+'</span>'; }).join('')+
    '</div>'+
    '<textarea id="rate-comment-input" placeholder="تعليق اختياري..." style="width:100%;border:1.5px solid #e8e2d4;border-radius:12px;padding:10px;font-family:Cairo,sans-serif;font-size:13px;min-height:70px;margin-bottom:14px;box-sizing:border-box">'+(existing?escapeHTML(existing.comment||''):'')+'</textarea>'+
    '<button onclick="_confirmSubmitRating(\''+brokerPhone+'\')" style="width:100%;background:linear-gradient(135deg,#0a1628,#1a2f5e);color:white;border:none;padding:13px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:800;font-size:14px;cursor:pointer">إرسال التقييم</button>'+
  '</div>';

  var rc = document.getElementById('rate-broker-content');
  if(rc) rc.innerHTML = html;
  var ov = document.getElementById('rate-broker-overlay');
  if(ov){ ov.style.display='flex'; setTimeout(function(){ ov.classList.add('open'); },10); }
  _lockScroll();
}
function closeRateBrokerModal(e){
  if(e && e.target !== document.getElementById('rate-broker-overlay')) return;
  var ov = document.getElementById('rate-broker-overlay');
  if(ov){ ov.classList.remove('open'); setTimeout(function(){ ov.style.display='none'; },300); }
  _unlockScroll();
}
function closeRateBrokerModalBtn(){
  var ov = document.getElementById('rate-broker-overlay');
  if(ov){ ov.classList.remove('open'); setTimeout(function(){ ov.style.display='none'; },300); }
  _unlockScroll();
}
function _setRateStars(n){
  window._rateSelectedStars = n;
  document.querySelectorAll('.rate-star').forEach(function(el){
    el.textContent = Number(el.dataset.val) <= n ? '⭐' : '☆';
  });
}
async function _confirmSubmitRating(brokerPhone){
  var stars = window._rateSelectedStars || 0;
  if(!stars){ toast('⚠️ اختار تقييم بالنجوم أولاً'); return; }
  var comment = (document.getElementById('rate-comment-input')||{}).value || '';
  var ok = await submitBrokerRating(brokerPhone, stars, comment);
  if(ok){
    toast('✅ شكراً لتقييمك');
    closeRateBrokerModalBtn();
  }
}

/* فحص اللينك عند تحميل الصفحة — لو فيه ?rate=PHONE يفتح صفحة التقييم أوتوماتيك */
/* فحص اللينك — لو فيه ?rate=PHONE يفتح صفحة التقييم أوتوماتيك.
   يُستدعى عند: (1) تحميل الصفحة من الصفر load، (2) رجوع التطبيق من الخلفية
   للمقدمة (visibilitychange/focus) — لأن فتح لينك والتطبيق شغّال بالفعل في
   الخلفية (PWA) بيرجّع نفس النافذة من غير reload كامل، فحدث load لا يتكرر. */
var _lastHandledRatePhone = null;
function checkRateLinkOnLoad(){
  try{
    var params = new URLSearchParams(window.location.search);
    var ratePhone = params.get('rate');
    if(ratePhone && ratePhone !== _lastHandledRatePhone){
      _lastHandledRatePhone = ratePhone;
      setTimeout(function(){ openRateBrokerPage(ratePhone); }, 600);
    }
  }catch(e){}
}
(function _setupRateLinkForegroundListener(){
  if(window._rateLinkListenerAttached) return;
  window._rateLinkListenerAttached = true;
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'visible') checkRateLinkOnLoad();
  });
  window.addEventListener('focus', checkRateLinkOnLoad);
})();

/* لينك مشاركة التقييم (يستخدمه السمسار لمشاركته مع عملائه) */
function shareRatingLink(brokerPhone){
  if(!brokerPhone){ document.getElementById('otp-overlay').style.display='flex'; loadSavedPhones(); return; }
  var link = window.location.origin + window.location.pathname + '?rate=' + encodeURIComponent(brokerPhone);
  var msg = 'قيّم تعاملك معايا على ديار 🙏\n' + link;
  if(navigator.share){
    navigator.share({text: _waClean(msg)}).catch(function(){});
  } else {
    window.open('https://wa.me/?text='+encodeURIComponent(_waClean(msg)), '_blank');
  }
}

/* ════════ BROKER ADS MODAL ════════ */
async function openBrokerAds(phone, name){
  name = decodeURIComponent(name);
  var db = loadDB();
  var brokerAds = (db.approved||[]).filter(function(a){
    // ✅ نفس الرقم المعروض في بطاقة المعلن (رقم التواصل) — أو رقم مقدّم الإعلان
    return a.phone===phone || a.submitterPhone===phone;
  });
  var users = loadUsers();
  var brokerUser = users.find(function(u){ return u.phone===phone || u.profile_phone===phone; });
  var isVerified = brokerUser && brokerUser.verified;
  var bPhoto = brokerUser&&brokerUser.profile_photo ? brokerUser.profile_photo : '';
  var bType = brokerUser&&brokerUser.profile_type ? brokerUser.profile_type : '';

  var avatarInner = bPhoto
    ? '<img src="'+bPhoto+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'
    : (bType==='سمسار'?'🤝':'🏠');

  var verifiedBadge = isVerified
    ?'<span class="verified-badge" style="margin-right:0">موثق</span>':'';

  // جلب التقييمات
  var ratings = await fbGetBrokerRatings(phone);
  var ratingStats = _ratingStats(ratings);
  var ratingSummaryHtml = _buildRatingSummaryHtml(ratingStats);
  var reviewsListHtml = _buildReviewsListHtml(ratings);
  var isOwnProfile = currentUser && currentUser.phone === phone;
  var shareRatingLinkHtml = isOwnProfile
    ? '<button onclick="shareRatingLink(\''+phone+'\')" style="width:100%;background:linear-gradient(135deg,#25d366,#1da851);color:white;border:none;padding:11px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:800;font-size:12px;cursor:pointer;margin-bottom:12px;display:flex;align-items:center;justify-content:center;gap:6px">📤 شارك رابط التقييم مع عملائك</button>'
    : '';

  var html = '<div style="position:relative">'+
    '<button onclick="closeBrokerAdsBtn()" style="position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.15);border:none;cursor:pointer;font-size:16px;color:white;z-index:2">✕</button>'+
    '<div class="broker-ads-header">'+
      '<div style="display:flex;align-items:center;gap:14px">'+
        '<div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#c9a84c,#e8d08a);display:flex;align-items:center;justify-content:center;font-size:24px;overflow:hidden;border:2px solid rgba(201,168,76,.4)">'+avatarInner+'</div>'+
        '<div>'+
          '<div style="font-size:18px;font-weight:900;color:white">'+escapeHTML(name)+'</div>'+
          (bType?'<div style="font-size:12px;color:rgba(255,255,255,.6)">'+escapeHTML(bType)+'</div>':'')+
          verifiedBadge+
        '</div>'+
      '</div>'+
      '<div style="margin-top:12px;font-size:13px;color:rgba(255,255,255,.7)">'+
        '🏘️ '+brokerAds.length+' عقار'+(brokerAds.length===1?' معروض':' معروضة')+
      '</div>'+
    '</div>'+
    '<div style="padding:12px">'+
    ratingSummaryHtml+
    shareRatingLinkHtml+
    reviewsListHtml;

  if(!brokerAds.length){
    html += '<div style="text-align:center;padding:40px;color:#8a9ab8"><div style="font-size:48px">🏠</div><div style="font-size:14px;font-weight:700;margin-top:12px">لا توجد عقارات معروضة حالياً</div></div>';
  } else {
    html += brokerAds.map(function(a){
      var pl={apt:'شقة',house:'بيت',chalet:'شاليه',land:'أرض',shop:'محل'};
      var pe={apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'};
      var imgHtml = a.photos&&a.photos.length
        ?'<img src="'+a.photos[0]+'" style="width:60px;height:60px;border-radius:10px;object-fit:cover;flex-shrink:0">'
        :'<div style="width:60px;height:60px;border-radius:10px;background:#e8e2d4;display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0">'+(pe[a.propType]||'🏠')+'</div>';
      var tags2=[];
      if(a.size) tags2.push((a.propType==='apt'||a.propType==='house'||a.propType==='chalet')?a.size+' غرف':a.size+' م²');
      if(a.floor) tags2.push('دور '+a.floor);
      if(a.nearSea) tags2.push(a.nearSea);
      return '<div style="display:flex;gap:12px;background:white;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #e8e2d4;cursor:pointer" onclick="openPropModal(\''+a.id+'\')">' +
        imgHtml+
        '<div style="flex:1;min-width:0">'+
          '<div style="font-size:13px;font-weight:800;color:#0a1628">'+(pl[a.propType]||'عقار')+' في '+escapeHTML(a.region)+'</div>'+
          '<div style="font-size:16px;font-weight:900;color:#c9a84c;margin:2px 0">'+Number(a.price).toLocaleString('ar-EG')+' ج.م</div>'+
          (tags2.length?'<div style="font-size:11px;color:#8a9ab8">'+tags2.join(' · ')+'</div>':'')+
          (a.dealType==='sale'
            ?'<span style="font-size:10px;font-weight:800;background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:10px">تمليك</span>'
            :'<span style="font-size:10px;font-weight:800;background:#f0fdf4;color:#166534;padding:2px 8px;border-radius:10px">'+(a.rentType||'إيجار')+'</span>')+
        '</div>'+
        '<div style="color:#c9a84c;font-size:20px;align-self:center">‹</div>'+
      '</div>';
    }).join('');
  }

  html += '</div></div>';

  var bc = document.getElementById('broker-ads-content');
  if(bc) bc.innerHTML = html;
  var ov = document.getElementById('broker-ads-overlay');
  if(ov){ ov.style.display='flex'; setTimeout(function(){ ov.classList.add('open'); },10); }
  _lockScroll();
}

function closeBrokerAds(e){
  if(e && e.target !== document.getElementById('broker-ads-overlay')) return;
  var ov = document.getElementById('broker-ads-overlay');
  if(ov){ ov.classList.remove('open'); setTimeout(function(){ ov.style.display='none'; },300); }
  _unlockScroll();
}
function closeBrokerAdsBtn(){
  var ov = document.getElementById('broker-ads-overlay');
  if(ov){ ov.classList.remove('open'); setTimeout(function(){ ov.style.display='none'; },300); }
  _unlockScroll();
}

/* ════════ BOTTOM NAV ════════ */
/* ══ الضغط على تاب في الشريط السفلي: نطة لفوق ثم رجوع لتحت، وبعدين التنقل الفعلي ══ */
function navTabTap(el, id){
  if(el){
    el.classList.remove('tapped');
    void el.offsetWidth; // إعادة تشغيل الأنيميشن حتى لو ضُغط بسرعة قبل ما تخلص
    el.classList.add('tapped');
    setTimeout(function(){ if(el) el.classList.remove('tapped'); }, 260);
  }
  if(id==='admin-panel') openAdmin();
  else if(id==='browse') openBrowseHome();
  else go(id);
}
function renderBottomNav(){
  var isAdminUser = !!(currentUser && currentUser.isAdmin);
  var _bp = !isAdminUser ? loadBrokerProfile() : null;
  var isBrokerUser = !!(currentUser && _bp && (_bp.linkedPhone===currentUser.phone || _bp.phone===currentUser.phone));
  var navMap = isAdminUser
    ? [
        {id:'admin-panel',icon:'🛠️',label:'لوحة التحكم'},
        {id:'tourist',icon:'⛱️',label:'مصيف'},
        {id:'resident',icon:'🏡',label:'تمليك'},
        {id:'favs',icon:'❤️',label:'المفضلة'},
        {id:'account',icon:'👤',label:'حسابي'}
      ]
    : isBrokerUser
    ? [
        {id:'home',icon:'🏠',label:'الرئيسية'},
        {id:'myads',icon:'📋',label:'إعلاناتي'},
        {id:'add',icon:'➕',label:'أضف عقار'},
        {id:'browse',icon:'🔍',label:'تصفح'},
        {id:'account',icon:'👤',label:'حسابي'}
      ]
    : [
        {id:'home',icon:'🏠',label:'الرئيسية'},
        {id:'tourist',icon:'⛱️',label:'مصيف'},
        {id:'resident',icon:'🏡',label:'تمليك'},
        {id:'favs',icon:'❤️',label:'المفضلة'},
        {id:'account',icon:'👤',label:'حسابي'}
      ];
  var bn=document.getElementById('bottom-nav');
  if(!bn) return;
  bn.innerHTML=navMap.map(function(it){
    return '<button class="nav-item" data-screen="'+it.id+'" onclick="navTabTap(this,\''+it.id+'\')">'
      +'<span class="nicon">'+it.icon+'</span>'+it.label+'</button>';
  }).join('');
  function syncActive(){
    var bnEl=document.getElementById('bottom-nav');
    if(!bnEl) return;
    // لوحة التحكم مفتوحة (admin-overlay ظاهر) → فعّل زر "لوحة التحكم"
    var adminOv = document.getElementById('admin-overlay');
    if(isAdminUser && adminOv && !adminOv.classList.contains('hidden')){
      bnEl.querySelectorAll('.nav-item').forEach(function(b){
        b.classList.toggle('active', b.getAttribute('data-screen')==='admin-panel');
      });
      return;
    }
    var active=document.querySelector('.screen.active');
    var id=active?active.id.replace(/^s-/,''):'home';
    // الصفحة الموحدة للسمسار/المالك تضوي زرار "حسابي"
    if(id==='broker-account') id='account';
    // وضع "تصفح" المؤقت للسمسار/المالك (نفس صفحة home بس بعرض المصيف/مقيم) يضوي زرار "تصفح" بدل "الرئيسية"
    if(id==='home' && isBrokerUser && _homeBrowseMode) id='browse';
    bnEl.querySelectorAll('.nav-item').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-screen')===id);
    });
  }
  syncActive();
  if(!window._bottomNavGoPatched){
    window._bottomNavGoPatched = true;
    var _origGo=window.go;
    if(typeof _origGo==='function'){
      window.go=function(id){
        var r=_origGo.apply(this,arguments);
        requestAnimationFrame(function(){ requestAnimationFrame(syncActive); });
        return r;
      };
    }
  }
  window._syncBottomNavActive = syncActive;
}
renderBottomNav();
/* ════════════════════════════════════════════════════════════════
   إضافة 100 عقار وهمي — لوحة التحكم الإدارية
   ════════════════════════════════════════════════════════════════ */

// صور شقق حقيقية من Unsplash (مجانية عالية الجودة)
// ═══ 60 صورة شقق وعقارات حقيقية ومتنوعة ═══
var _DUMMY_PHOTOS = [
  /* ── غرف معيشة وصالونات ── */
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=85',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&q=85',
  'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=900&q=85',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=85',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&q=85',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900&q=85',
  'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?w=900&q=85',
  'https://images.unsplash.com/photo-1549497538-303791108f95?w=900&q=85',
  'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=900&q=85',
  'https://images.unsplash.com/photo-1618219944342-824e40a13285?w=900&q=85',
  /* ── غرف نوم ── */
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=900&q=85',
  'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=900&q=85',
  'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=900&q=85',
  'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=900&q=85',
  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=85',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=85',
  'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=900&q=85',
  'https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=900&q=85',
  'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?w=900&q=85',
  'https://images.unsplash.com/photo-1609347744403-2306f4a4cb5c?w=900&q=85',
  /* ── مطابخ ── */
  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=85',
  'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=900&q=85',
  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=85',
  'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=900&q=85',
  'https://images.unsplash.com/photo-1556910096-6f5e72db6803?w=900&q=85',
  'https://images.unsplash.com/photo-1556909141-bcea4e9e0cf6?w=900&q=85',
  'https://images.unsplash.com/photo-1565538420870-da08ff96a207?w=900&q=85',
  'https://images.unsplash.com/photo-1556909190-ec9a5c6b8b6d?w=900&q=85',
  'https://images.unsplash.com/photo-1556912167-f556f1f39fdf?w=900&q=85',
  'https://images.unsplash.com/photo-1556912998-c57cc6b63cd7?w=900&q=85',
  /* ── حمامات وتشطيبات ── */
  'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=85',
  'https://images.unsplash.com/photo-1552322593-8f7e84f0e9a2?w=900&q=85',
  'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=85',
  'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=900&q=85',
  'https://images.unsplash.com/photo-1571678593671-0a43f9f46754?w=900&q=85',
  /* ── واجهات ومباني وتصوير خارجي ── */
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=85',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=85',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&q=85',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&q=85',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=85',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=85',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&q=85',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=900&q=85',
  'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=900&q=85',
  'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=900&q=85',
  /* ── شقق مفروشة وعصرية ── */
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&q=85',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=85',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=900&q=85',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=900&q=85',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=900&q=85',
  'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=900&q=85',
  'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=900&q=85',
  'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=900&q=85',
  'https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=900&q=85',
  'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=900&q=85',
  'https://images.unsplash.com/photo-1616137466211-f939a420be84?w=900&q=85',
  'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=900&q=85',
  'https://images.unsplash.com/photo-1585128792020-803d29415281?w=900&q=85',
  'https://images.unsplash.com/photo-1544984243-ec57ea16fe25?w=900&q=85',
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=900&q=85',
  'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=900&q=85'
];

// بيانات تجريبية متنوعة
var _DUMMY_DATA = {
  names: ['أحمد محمد سالم','محمود عبد الله','علي حسن','خالد إبراهيم','محمد أحمد','عمر فاروق','يوسف كمال','مصطفى علي','حسام الدين','سامي رضا','طارق العزيز','نادر صلاح','كريم وليد','رامي جمال','أسامة حسني','بسام نجيب','جمال الشرقاوي','فادي منصور','هاني سليمان','شريف عبد الرحمن'],
  regions: ['مدينة مطروح','علم الروم','الساحل الشمالي','سيدي عبد الرحمن','مارينا','الضبعة','النجيلة'],
  rentTypes: ['يومي','أسبوعي','شهري (صيفي)','شهري (شتوي)','سنوي'],
  services: [['water','elec','gas'],['water','elec','seaview'],['water','elec','gas','park'],['water','elec','furn','ac'],['water','elec','gas','sewage','elev'],['seaview','pool','sec','elev'],['water','elec','gas','gym','pool','sec'],['water','elec','ac','furn','seaview'],['elec','park','sec'],['water','elec','gas','sewage','elev','park','sec']],
  floors: ['أرضي','أول','ثاني','ثالث','رابع','خامس','روف'],
  houseFloors: ['دور واحد','دورين','دوبلكس','٣ أدوار فأعلى'],
  nearSea: ['على البحر مباشرة','أقل من 500م','500م - 1كم','أكثر من 1كم'],
  chaletRows: ['صف أول','صف تاني','صف تالت','صف رابع','أكثر من 500 متر'],
  compoundNames: ['مراسي','هاسيندا باي','تلال الساحل','الباروك','بيانكي','مارينا','جولف بورتو مارينا','لافيستا'],
  finishes: ['سوبر لوكس','لوكس','نص تشطيب','عظم'],
  descs: [
    'شقة رائعة في موقع متميز قريبة من البحر، تشطيب على أعلى مستوى، إطلالة بحرية خلابة ومناسبة للعائلات.',
    'عقار مميز بسعر تنافسي، مكان هادئ وآمن، مرافق كاملة، تصلح للسكن الدائم أو الإيجار الصيفي.',
    'شقة فندقية مفروشة بالكامل، جاهزة للسكن الفوري، قريبة من الخدمات والمرافق الأساسية.',
    'فرصة استثمارية ممتازة في أفضل مناطق مطروح، ارتفاع عائد الإيجار، موقع استراتيجي.',
    'شقة بحرية بإطلالة مباشرة على المتوسط، هواء نقي، مناخ جميل، تناسب الصيف والشتاء.',
    'وحدة سكنية بمشروع متكامل يضم حمام سباحة وجيم وأمن على مدار الساعة.',
    'بيت مستقل بحديقة خاصة، مناسب للعائلات الكبيرة، تشطيب سوبر لوكس.',
    'شقة موسمية في قلب الساحل الشمالي، مجهزة بالكامل، خطوات من الشاطئ.',
    'وحدة تجارية متميزة في منطقة حيوية، مناسبة لجميع أنواع الأنشطة التجارية.',
    'أرض مميزة في منطقة هادئة، مرخصة وعليها مستندات، سعر مغري جداً.'
  ],
  phones: ['01012345678','01123456789','01234567890','01512345678','01098765432','01187654321','01276543210','01534567890','01023456789','01198765432']
};

function _dummyRand(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
function _dummyRandInt(min, max){ return Math.floor(Math.random() * (max - min + 1)) + min; }
function _dummyPhotos(){ 
  var n = _dummyRandInt(2, 5);
  var shuffled = _DUMMY_PHOTOS.slice().sort(function(){ return Math.random() - 0.5; });
  return shuffled.slice(0, n);
}

function _buildDummyAd(index, adCode){
  var ts = Date.now() - _dummyRandInt(0, 60) * 24 * 3600 * 1000; // خلال 60 يوم
  var propType = index < 80 ? 'apt' : (index < 110 ? 'house' : (index < 150 ? 'chalet' : (index < 175 ? 'land' : 'shop')));
  var dealType = index < 100 ? 'rent' : 'sale';
  if(propType === 'land') dealType = 'sale';
  var rentType = '';
  if((propType === 'apt' || propType === 'house' || propType === 'chalet') && dealType === 'rent'){
    rentType = _dummyRand(_DUMMY_DATA.rentTypes);
  }
  
  var price;
  if(propType === 'land'){
    price = String(_dummyRandInt(50, 800) * 1000);
  } else if(propType === 'shop'){
    price = dealType === 'sale' ? String(_dummyRandInt(100, 1500) * 1000) : String(_dummyRandInt(5, 30) * 1000);
  } else {
    if(dealType === 'sale') price = String(_dummyRandInt(200, 2000) * 1000);
    else if(rentType === 'يومي') price = String(_dummyRandInt(150, 800));
    else if(rentType === 'أسبوعي') price = String(_dummyRandInt(800, 3000));
    else if(rentType === 'شهري (صيفي)') price = String(_dummyRandInt(2000, 8000));
    else if(rentType === 'شهري (شتوي)') price = String(_dummyRandInt(1000, 4000));
    else price = String(_dummyRandInt(8000, 40000));
  }

  var size = (propType === 'apt' || propType === 'house' || propType === 'chalet') ? String(_dummyRandInt(1, 5)) : String(_dummyRandInt(80, 500));
  var isFeatured = Math.random() < 0.2; // 20% مميزة
  var isSaleLike = (propType === 'apt' || propType === 'house' || propType === 'chalet') && dealType === 'sale';

  return {
    id: 'dummy_' + ts + '_' + index,
    adCode: adCode,
    _isDummy: true, // علامة لتمييز الإعلانات الوهمية
    ownerName: _dummyRand(_DUMMY_DATA.names),
    region: _dummyRand(_DUMMY_DATA.regions),
    price: price,
    phone: _dummyRand(_DUMMY_DATA.phones),
    propType: propType,
    dealType: dealType,
    rentType: rentType,
    shopPayment: (propType === 'shop' && dealType === 'sale') ? (Math.random() < 0.6 ? 'كاش' : 'أقساط') : '',
    size: size,
    aptArea: isSaleLike ? String(_dummyRandInt(60, 250)) : '',
    floor: propType === 'apt' ? _dummyRand(_DUMMY_DATA.floors) : (propType === 'house' ? _dummyRand(_DUMMY_DATA.houseFloors) : ''),
    compoundName: propType === 'chalet' ? _dummyRand(_DUMMY_DATA.compoundNames) : '',
    chaletPool: propType === 'chalet' ? (Math.random() < 0.7 ? 'حمام سباحة' : 'بدون') : '',
    nearSea: propType === 'chalet' ? _dummyRand(_DUMMY_DATA.chaletRows) : (propType !== 'land' ? _dummyRand(_DUMMY_DATA.nearSea) : ''),
    finishVal: isSaleLike ? _dummyRand(_DUMMY_DATA.finishes) : '',
    aptFurnish: isSaleLike ? (Math.random() < 0.5 ? 'مفروشة' : 'غير مفروشة') : '',
    aptPayment: isSaleLike ? (Math.random() < 0.6 ? 'كاش' : 'أقساط') : '',
    services: _dummyRand(_DUMMY_DATA.services),
    desc: _dummyRand(_DUMMY_DATA.descs),
    photos: _dummyPhotos(),
    brokerPhoto: '',
    brokerType: Math.random() < 0.4 ? 'سمسار' : (Math.random() < 0.5 ? 'مالك' : 'شركة تسويق عقاري'),
    featured: isFeatured,
    submittedAt: new Date(ts).toLocaleString('ar-EG'),
    submitted_ts: new Date(ts).toISOString(),
    updated_at: new Date(ts).toISOString(),
    submitterPhone: _dummyRand(_DUMMY_DATA.phones),
    views: _dummyRandInt(0, 500)
  };
}

async function addDummyProperties(){
  var btn = document.getElementById('btn-add-dummy');
  var prog = document.getElementById('dummy-progress');
  var progText = document.getElementById('dummy-progress-text');
  var progBar = document.getElementById('dummy-progress-bar');
  
  var ok = await showConfirmModal({icon:'🏗️',title:'إضافة عقارات وهمية',msg:'هل تريد إضافة 100 عقار وهمي بصور شقق حقيقية؟\n\nسيتم إضافتهم كإعلانات منشورة (approved) بصور من مكتبة Unsplash الحقيقية.',okText:'إضافة',okColor:'linear-gradient(135deg,#1a2f5e,#0f172a)'});
  if(!ok) return;
  
  btn.disabled = true;
  btn.style.opacity = '0.6';
  prog.style.display = 'block';
  
  var errors = 0;
  var success = 0;
  var TOTAL = 200;
  
  try {
    // احصل على كود الإعلان الأساسي — ✅ عن طريق transaction، بنفس أسلوب getNextAdCode،
    // عشان نضمن إن الحجز (القراءة + الكتابة) عملية واحدة atomic ومفيش رقم يتكرر لو
    // مستخدم حقيقي نشر إعلان في نفس اللحظة (كانت المشكلة قبل كده إن القراءة تحصل
    // مرة واحدة في الأول، والتحديث يحصل في الآخر بعد كل الحلقة — فترة كانت مفتوحة
    // للتعارض مع getNextAdCode). دلوقتي بنحجز الشريحة كاملة (TOTAL رقم) بعملية واحدة فورية.
    var counterRef = _db.collection('settings').doc('ad_counter');
    var startNum = await _db.runTransaction(async function(t){
      var doc = await t.get(counterRef);
      var current = doc.exists ? (parseInt(doc.data().value, 10) || 0) : 0;
      var _start = current + 1;
      t.set(counterRef, {key:'ad_counter', value: String(current + TOTAL)}, {merge:true});
      return _start;
    });
    
    for(var i = 0; i < TOTAL; i++){
      var adCode = formatAdNumber(startNum + i);
      var ad = _buildDummyAd(i, adCode);
      
      try {
        await _upsertAdSB(ad, 'approved');
        success++;
      } catch(e){
        console.error('dummy ad error:', e);
        errors++;
      }
      
      // تحديث شريط التقدم
      var pct = Math.round(((i + 1) / TOTAL) * 100);
      progBar.style.width = pct + '%';
      progText.textContent = '✅ تم إضافة ' + (i+1) + ' من ' + TOTAL + ' (' + pct + '%)';
      
      // استراحة قصيرة كل 10 إعلانات لتجنب rate limiting
      if((i + 1) % 10 === 0){
        await new Promise(function(r){ setTimeout(r, 300); });
      }
    }
    
    // ملحوظة: العداد اتحدّث بالفعل (كامل الشريحة) في الـ transaction قبل الحلقة —
    // مفيش حاجة نحدّثها هنا تاني عشان ما نضيفش TOTAL مرتين على العداد.
    
    // تحديث الـ cache المحلي
    _dbCache = null;
    _dbCacheTime = 0;
    var freshDb = await loadDBAsync(true);
    saveDB(freshDb);
    
    progText.textContent = '🎉 تم إضافة ' + success + ' إعلان بنجاح!' + (errors > 0 ? ' (فشل ' + errors + ')' : '');
    progBar.style.background = 'linear-gradient(90deg,#c9a84c,#e8d08a)';
    
    toast('🏘️ تم إضافة ' + success + ' عقار وهمي بنجاح!');
    
    // تحديث لوحة التحكم
    setTimeout(function(){
      renderAdminPanel();
      prog.style.display = 'none';
      btn.disabled = false;
      btn.style.opacity = '1';
    }, 2000);
    
  } catch(e) {
    console.error('addDummyProperties error:', e);
    progText.textContent = '❌ حدث خطأ: ' + e.message;
    btn.disabled = false;
    btn.style.opacity = '1';
    toast('❌ خطأ: ' + e.message);
  }
}

async function clearDummyProperties(){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var ok = await showConfirmModal({icon:'🗑️',title:'مسح الإعلانات الوهمية',msg:'هل تريد مسح الإعلانات الوهمية فقط؟\n\nسيتم البحث عن جميع الإعلانات التي تحمل علامة "_isDummy" وحذفها.',okText:'مسح',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  
  var btn = document.getElementById('btn-clear-dummy');
  var prog = document.getElementById('dummy-progress');
  var progText = document.getElementById('dummy-progress-text');
  var progBar = document.getElementById('dummy-progress-bar');
  
  btn.disabled = true;
  btn.style.opacity = '0.6';
  prog.style.display = 'block';
  progBar.style.width = '0%';
  progBar.style.background = 'linear-gradient(90deg,#dc2626,#ef4444)';
  progText.textContent = '⏳ جاري البحث عن الإعلانات الوهمية...';
  
  try {
    var snap = await _db.collection('ads').get();
    var dummyDocs = snap.docs.filter(function(d){
      var data = d.data();
      return (data.data && data.data._isDummy) || (d.id && d.id.startsWith('dummy_'));
    });
    
    var total = dummyDocs.length;
    if(total === 0){
      progText.textContent = '⚠️ لا توجد إعلانات وهمية للمسح';
      btn.disabled = false;
      btn.style.opacity = '1';
      toast('⚠️ لا توجد إعلانات وهمية');
      return;
    }
    
    progText.textContent = '🗑️ وُجد ' + total + ' إعلان وهمي — جاري الحذف...';
    
    // حذف على دفعات
    var deleted = 0;
    var BATCH_SIZE = 20;
    for(var i = 0; i < dummyDocs.length; i += BATCH_SIZE){
      var batch = _db.batch();
      var chunk = dummyDocs.slice(i, i + BATCH_SIZE);
      chunk.forEach(function(d){ batch.delete(d.ref); });
      await batch.commit();
      deleted += chunk.length;
      var pct = Math.round((deleted / total) * 100);
      progBar.style.width = pct + '%';
      progText.textContent = '🗑️ تم مسح ' + deleted + ' من ' + total + ' (' + pct + '%)';
      await new Promise(function(r){ setTimeout(r, 200); });
    }
    
    // تحديث الـ cache
    _dbCache = null;
    _dbCacheTime = 0;
    var freshDb = await loadDBAsync(true);
    saveDB(freshDb);
    
    progText.textContent = '✅ تم مسح ' + deleted + ' إعلان وهمي بنجاح!';
    progBar.style.background = 'linear-gradient(90deg,#16a34a,#22c55e)';
    
    toast('🗑️ تم مسح ' + deleted + ' إعلان وهمي بنجاح!');
    
    setTimeout(function(){
      renderAdminPanel();
      prog.style.display = 'none';
      btn.disabled = false;
      btn.style.opacity = '1';
    }, 2000);
    
  } catch(e){
    console.error('clearDummyProperties error:', e);
    progText.textContent = '❌ حدث خطأ: ' + e.message;
    btn.disabled = false;
    btn.style.opacity = '1';
    toast('❌ خطأ: ' + e.message);
  }
}


/* ════════ BROKER ADS ADMIN VIEW ════════ */
var _baaPhone = '';
var _baaName  = '';
var _baaType  = '';

function adminViewBrokerAds(phone, name, type){
  if(!phone){ toast('⚠️ رقم غير صحيح'); return; }
  _baaPhone = phone;
  _baaName  = decodeURIComponent(name || phone);
  _baaType  = type || '';
  var ov = document.getElementById('broker-ads-admin-overlay');
  var sh = document.getElementById('broker-ads-admin-sheet');
  var ti = document.getElementById('baa-title');
  var sb = document.getElementById('baa-sub');
  if(!ov) return;
  if(ti) ti.textContent = 'إعلانات ' + _baaName;
  _renderBrokerAdsAdminList();
  ov.style.display = 'flex';
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      if(sh) sh.style.transform = 'translateY(0)';
    });
  });
  _lockScroll();
}

/* عرض إعلانات مستخدم عادي من تاب Users */
function adminViewUserAds(phone, name){
  adminViewBrokerAds(phone, name, '');
}

function _renderBrokerAdsAdminList(){
  var db = loadDB();
  var pl = {apt:'شقة', house:'بيت', chalet:'شاليه', land:'أرض', shop:'محل'};
  var allAds = (db.approved||[]).map(function(a){ return Object.assign({},a,{_st:'approved'}); })
    .concat((db.pending||[]).filter(function(a){ return !a._sending && !a._sendFailed; }).map(function(a){ return Object.assign({},a,{_st:'pending'}); }));
  var ads = allAds.filter(function(a){
    return a.phone === _baaPhone || a.submitterPhone === _baaPhone;
  });
  var sb = document.getElementById('baa-sub');
  var li = document.getElementById('baa-list');
  var db2 = document.getElementById('baa-del-all-btn');
  if(sb) sb.textContent = _baaType ? _baaType + ' · ' + ads.length + ' إعلان' : ads.length + ' إعلان';
  if(db2) db2.style.display = ads.length ? 'flex' : 'none';
  if(!li) return;
  if(!ads.length){
    li.innerHTML = '<div style="text-align:center;padding:40px 20px;color:rgba(255,255,255,.4)"><div style="font-size:36px;margin-bottom:10px">📭</div><div style="font-size:13px;font-weight:700">لا توجد إعلانات لهذا المستخدم</div></div>';
    return;
  }
  li.innerHTML = ads.map(function(a){
    var isApproved = a._st === 'approved';
    var imgHtml = a.photos && a.photos.length
      ? '<img src="'+escapeHTML(a.photos[0])+'" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex-shrink:0">'
      : '<div style="width:64px;height:64px;border-radius:10px;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0">'+({apt:'🏠',house:'🏡',chalet:'🏖️',land:'🌍',shop:'🏪'}[a.propType]||'🏠')+'</div>';
    var statusBadge = isApproved
      ? '<span style="background:rgba(22,163,74,.2);color:#4ade80;border:1px solid rgba(74,222,128,.3);padding:2px 8px;border-radius:50px;font-size:10px;font-weight:700">✅ منشور</span>'
      : '<span style="background:rgba(251,191,36,.15);color:#fbbf24;border:1px solid rgba(251,191,36,.3);padding:2px 8px;border-radius:50px;font-size:10px;font-weight:700">⏳ انتظار</span>';
    return '<div style="background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:12px;margin-bottom:10px;display:flex;gap:10px;align-items:flex-start">'+
      imgHtml+
      '<div style="flex:1;min-width:0">'+
        '<div style="font-size:13px;font-weight:800;color:white;margin-bottom:3px">'+(a.adCode?'<span style="color:rgba(201,168,76,.9)">#'+escapeHTML(a.adCode)+'</span> · ':'')+escapeHTML(pl[a.propType]||'عقار')+(a.compoundName?' · '+escapeHTML(a.compoundName):'')+' · '+escapeHTML(a.region)+'</div>'+
        '<div style="font-size:12px;color:rgba(255,255,255,.5);margin-bottom:5px">💰 '+Number(a.price).toLocaleString('ar-EG')+' ج.م'+(a.size?' · '+((a.propType==='apt'||a.propType==='house'||a.propType==='chalet')?a.size+' غرف':a.size+' م²'):'')+'</div>'+
        '<div style="margin-bottom:8px">'+statusBadge+'</div>'+
        '<div style="display:flex;gap:6px">'+
          (isApproved?'<button onclick="adminBaaEditAd(\''+escapeHTML(a.id)+'\')" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;border-radius:8px;padding:6px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">✏️ تعديل</button>':'')+
          '<button onclick="adminBaaDeleteAd(\''+escapeHTML(a.id)+'\',\''+escapeHTML(a._st)+'\')" style="background:linear-gradient(135deg,#dc2626,#b91c1c);color:white;border:none;border-radius:8px;padding:6px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">🗑️ حذف</button>'+
        '</div>'+
      '</div>'+
    '</div>';
  }).join('');
}

function _closeBrokerAdsAdmin(e){
  if(e && e.target !== document.getElementById('broker-ads-admin-overlay')) return;
  _closeBrokerAdsAdminBtn();
}
function _closeBrokerAdsAdminBtn(){
  var sh = document.getElementById('broker-ads-admin-sheet');
  var ov = document.getElementById('broker-ads-admin-overlay');
  if(sh) sh.style.transform = 'translateY(100%)';
  setTimeout(function(){
    if(ov) ov.style.display = 'none';
    _baaPhone = ''; _baaName = ''; _baaType = '';
  }, 380);
  _forceUnlockScroll();
}

async function adminBaaDeleteAd(id, status){
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الإعلان',msg:'هل تريد حذف هذا الإعلان نهائياً؟',okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var db = loadDB();
  if(status === 'approved'){
    db.approved = (db.approved||[]).filter(function(a){ return a.id !== id; });
  } else {
    db.pending = (db.pending||[]).filter(function(a){ return a.id !== id; });
  }
  saveDB(db);
  try{ await deleteAdFromSB(id); _dbCacheTime=0; await loadDBAsync(true); }catch(e){}
  _renderBrokerAdsAdminList();
  renderAdminPanel();
  updateAdminStats();
  toast('🗑️ تم حذف الإعلان');
}

async function adminDeleteAllBrokerAds(){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  if(!_baaPhone) return;
  var db = loadDB();
  var allAds = (db.approved||[]).concat((db.pending||[]).filter(function(a){ return !a._sending; }));
  var toDelete = allAds.filter(function(a){ return a.phone===_baaPhone||a.submitterPhone===_baaPhone; });
  if(!toDelete.length){ toast('⚠️ لا توجد إعلانات'); return; }
  var ok = await showConfirmModal({
    icon:'🗑️',
    title:'حذف جميع الإعلانات',
    msg:'سيتم حذف '+toDelete.length+' إعلان لـ '+_baaName+' نهائياً.\n\nهذا الإجراء لا يمكن التراجع عنه!',
    okText:'حذف الكل',
    okColor:'linear-gradient(135deg,#dc2626,#7f1d1d)'
  });
  if(!ok) return;
  db.approved = (db.approved||[]).filter(function(a){ return a.phone!==_baaPhone && a.submitterPhone!==_baaPhone; });
  db.pending  = (db.pending||[]).filter(function(a){ return a.phone!==_baaPhone && a.submitterPhone!==_baaPhone; });
  saveDB(db);
  toDelete.forEach(function(a){ deleteAdFromSB(a.id).catch(function(){}); });
  _dbCacheTime = 0;
  try{ await loadDBAsync(true); }catch(e){}
  _renderBrokerAdsAdminList();
  renderAdminPanel();
  updateAdminStats();
  toast('🗑️ تم حذف '+toDelete.length+' إعلان بنجاح');
}

function adminBaaEditAd(id){
  // أغلق الـ sheet أولاً ثم افتح نافذة التعديل
  _closeBrokerAdsAdminBtn();
  setTimeout(function(){ openEditModal(id, 'approved'); }, 420);
}

/* ════════ GRANT / REVOKE ADMIN ACCESS ════════ */
async function adminGrantFullAdmin(phone){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  if(!phone){ toast('⚠️ رقم غير صحيح'); return; }
  var users = loadUsers();
  var u = users.find(function(x){ return x.phone === phone; });
  if(!u){ toast('❌ المستخدم غير موجود'); return; }
  var isCurrent = !!u.isSubAdmin;
  if(isCurrent){
    // سحب الصلاحيات
    var ok = await showConfirmModal({
      icon:'❌', title:'سحب صلاحيات الأدمن',
      msg:'سيتم سحب صلاحيات الأدمن من المستخدم:\n'+phone,
      okText:'تأكيد السحب', okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'
    });
    if(!ok) return;
    u.isSubAdmin = false;
    u.adminPermissions = [];
    saveUsers(users);
    saveUserToSB(u).catch(function(e){ console.error('adminGrantFullAdmin SB error:', e.message); });
    // ✅ اسحبه كمان من قائمة الحسابات الفرعية الموحّدة
    var subList = loadSubAdmins().filter(function(sa){ return sa.phone !== phone; });
    saveSubAdmins(subList);
    renderUsersPanel();
    if(typeof renderSubAdminsPanel === 'function') renderSubAdminsPanel();
    toast('✅ تم سحب صلاحيات الأدمن من '+phone);
  } else {
    // منح الصلاحيات
    var ok2 = await showConfirmModal({
      icon:'👑', title:'منح صلاحيات الأدمن الكاملة',
      msg:'سيتم منح المستخدم:\n'+phone+'\n\nجميع صلاحيات لوحة التحكم بما فيها:\n• إدارة الإعلانات (قبول/رفض/حذف)\n• إدارة المستخدمين والسماسرة\n• الإعدادات والإحصائيات\n\nسيدخل للوحة التحكم بنفس رقمه وكلمة مروره الحالية.\n\nهل أنت متأكد؟',
      okText:'👑 منح الصلاحيات', okColor:'linear-gradient(135deg,#c9a84c,#a87f2a)'
    });
    if(!ok2) return;
    u.isSubAdmin = true;
    u.adminPermissions = ['all'];
    saveUsers(users);
    saveUserToSB(u).catch(function(e){ console.error('adminGrantFullAdmin SB error:', e.message); });
    // ✅ عامله كحساب فرعي حقيقي: أضفه لقائمة _subAdmins بنفس كلمة مروره الحالية (مُشفّرة بالفعل)
    var subList2 = loadSubAdmins().filter(function(sa){ return sa.phone !== phone; });
    subList2.push({
      phone: phone,
      password: u.password, // نفس كلمة مرور حسابه الأصلي — لا حاجة لكلمة سر منفصلة
      permissions: ['all'],
      createdAt: new Date().toLocaleString('ar-EG'),
      fromUsersTab: true // علامة مميزة: أُنشئ من تبويب المستخدمين وليس يدويًا
    });
    saveSubAdmins(subList2);
    renderUsersPanel();
    if(typeof renderSubAdminsPanel === 'function') renderSubAdminsPanel();
    toast('👑 تم منح صلاحيات الأدمن الكاملة لـ '+phone);
  }
}

/* ════════ SUB-ADMINS MANAGEMENT PANEL ════════ */
var _ALL_PERMISSIONS = [
  {key:'ads_approve',  label:'✅ قبول ورفض الإعلانات', icon:'📋'},
  {key:'ads_delete',   label:'🗑️ حذف الإعلانات', icon:'🗑️'},
  {key:'ads_feature',  label:'⭐ تمييز الإعلانات', icon:'⭐'},
  {key:'users_manage', label:'👥 إدارة المستخدمين', icon:'👥'},
  {key:'brokers_manage',label:'🏢 إدارة السماسرة', icon:'🏢'},
  {key:'stats_view',   label:'📊 عرض الإحصائيات', icon:'📊'},
  {key:'settings_edit',label:'⚙️ تعديل الإعدادات', icon:'⚙️'},
];

var _subAdminsCache = null;

function loadSubAdmins(){
  if(_subAdminsCache) return _subAdminsCache;
  try{
    var d = localStorage.getItem('diyar_sub_admins');
    _subAdminsCache = d ? JSON.parse(d) : [];
  }catch(e){ _subAdminsCache = []; }
  return _subAdminsCache;
}
function saveSubAdmins(list){
  _subAdminsCache = list;
  try{ localStorage.setItem('diyar_sub_admins', JSON.stringify(list)); }catch(e){}
  // حفظ في Firebase
  (async function(){
    try{
      await fbSet('settings','sub_admins',{key:'sub_admins', data: JSON.stringify(list), updated_at: new Date().toISOString()});
    }catch(e){ console.warn('saveSubAdmins Firebase error:', e.message); }
  })();
}

async function loadSubAdminsAsync(){
  try{
    var doc = await fbGetDoc('settings','sub_admins');
    if(doc && doc.data){
      var list = JSON.parse(doc.data);
      _subAdminsCache = list;
      try{ localStorage.setItem('diyar_sub_admins', JSON.stringify(list)); }catch(e){}
      return list;
    }
  }catch(e){}
  return loadSubAdmins();
}

function renderSubAdminsPanel(){
  var el = document.getElementById('subadmins-content');
  if(!el) return;
  // عرض البيانات المحلية فوراً بدون انتظار Firebase
  var localList = loadSubAdmins();
  _doRenderSubAdmins(localList);
  // ثم تحديث من Firebase في الخلفية مع timeout للأمان
  var _fbDone = false;
  var _fbTimeout = setTimeout(function(){
    if(!_fbDone) _fbDone = true; // Firebase استغرق وقتاً طويلاً — نبقى مع البيانات المحلية
  }, 4000);
  loadSubAdminsAsync().then(function(list){
    if(_fbDone) return;
    _fbDone = true;
    clearTimeout(_fbTimeout);
    _doRenderSubAdmins(list);
  }).catch(function(){
    _fbDone = true;
    clearTimeout(_fbTimeout);
    // نبقى مع البيانات المحلية المعروضة بالفعل
  });
}

function _doRenderSubAdmins(list){
  var el = document.getElementById('subadmins-content');
  if(!el) return;
  var html =
    // ── قسم إنشاء حساب فرعي جديد ──
    '<div style="background:linear-gradient(135deg,rgba(201,168,76,.12),rgba(201,168,76,.04));border:2px solid rgba(201,168,76,.3);border-radius:20px;padding:18px;margin-bottom:18px">'+
      '<div style="font-size:14px;font-weight:900;color:#e8d08a;margin-bottom:14px;display:flex;align-items:center;gap:8px"><span style="font-size:20px">🔑</span> إنشاء حساب فرعي جديد</div>'+
      '<div style="margin-bottom:10px">'+
        '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.6);margin-bottom:5px">📱 رقم الهاتف</div>'+
        '<input id="sa-phone" type="tel" placeholder="01xxxxxxxxx" maxlength="11" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.15);border-radius:12px;padding:11px 14px;font-size:14px;font-family:Cairo,sans-serif;color:white;outline:none;direction:ltr;text-align:right" onfocus="this.style.borderColor=\'rgba(201,168,76,.6)\'" onblur="this.style.borderColor=\'rgba(255,255,255,.15)\'">'+
      '</div>'+
      '<div style="margin-bottom:14px">'+
        '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.6);margin-bottom:5px">🔒 كلمة المرور</div>'+
        '<input id="sa-pass" type="password" placeholder="••••••••" maxlength="20" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.15);border-radius:12px;padding:11px 14px;font-size:14px;font-family:Cairo,sans-serif;color:white;outline:none" onfocus="this.style.borderColor=\'rgba(201,168,76,.6)\'" onblur="this.style.borderColor=\'rgba(255,255,255,.15)\'">'+
      '</div>'+
      // اختيار الصلاحيات
      '<div style="margin-bottom:14px">'+
        '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.6);margin-bottom:8px">🛡️ الصلاحيات</div>'+
        '<div style="background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.12);border-radius:12px;padding:10px">'+
          '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:8px;padding:6px 8px;background:rgba(201,168,76,.12);border-radius:8px" onclick="_saToggleAll()">'+
            '<span id="sa-all-check" style="width:18px;height:18px;background:rgba(201,168,76,.3);border:2px solid rgba(201,168,76,.6);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0"></span>'+
            '<span style="font-size:12px;font-weight:800;color:#e8d08a">👑 جميع صلاحيات الأدمن</span>'+
          '</label>'+
          '<div id="sa-perms-list">'+
            _ALL_PERMISSIONS.map(function(p){
              return '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;padding:5px 8px;border-radius:8px" onclick="_saTogglePerm(\''+p.key+'\')">'+
                '<span id="sa-perm-'+p.key+'" style="width:16px;height:16px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0"></span>'+
                '<span style="font-size:12px;color:rgba(255,255,255,.8)">'+p.label+'</span>'+
              '</label>';
            }).join('')+
          '</div>'+
        '</div>'+
      '</div>'+
      '<button onclick="createSubAdmin()" style="background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:13px;width:100%;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14px;cursor:pointer;box-shadow:0 4px 16px rgba(201,168,76,.3)">✅ إنشاء الحساب الفرعي</button>'+
    '</div>'+
    // ── قائمة الحسابات الفرعية الحالية ──
    '<div class="sec-header"><div class="sec-header-title">🔑 الحسابات الفرعية <span class="sec-badge sec-badge-green">'+list.length+'</span></div></div>';

  if(list.length){
    html += list.map(function(sa, idx){
      var permsAll = sa.permissions && (sa.permissions[0]==='all'||sa.permissions.length===_ALL_PERMISSIONS.length);
      var permsLabels = permsAll ? 'جميع الصلاحيات' : (sa.permissions||[]).map(function(k){ var p=_ALL_PERMISSIONS.find(function(x){return x.key===k;}); return p?p.icon:''; }).join(' ');
      return '<div style="background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.1);border-radius:16px;padding:14px;margin-bottom:10px">'+
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">'+
          '<div style="display:flex;align-items:center;gap:10px">'+
            '<div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#c9a84c,#e8d08a);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">🔑</div>'+
            '<div>'+
              '<div style="font-size:13px;font-weight:800;color:white">'+escapeHTML(sa.phone)+'</div>'+
              '<div style="font-size:11px;color:rgba(255,255,255,.5);margin-top:2px">'+
                (permsAll?'<span style="background:rgba(201,168,76,.2);color:#e8d08a;padding:2px 8px;border-radius:50px;font-size:10px;font-weight:700">👑 أدمن كامل</span>':'<span style="color:rgba(255,255,255,.5);font-size:11px">'+permsLabels+'</span>')+
              '</div>'+
            '</div>'+
          '</div>'+
          '<div style="display:flex;gap:6px">'+
            '<button onclick="editSubAdminPerms('+idx+')" style="background:rgba(2,62,138,.6);color:white;border:none;border-radius:8px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">✏️ تعديل</button>'+
            '<button onclick="deleteSubAdmin(\''+escapeHTML(sa.phone)+'\')" style="background:rgba(220,38,38,.3);color:#fca5a5;border:none;border-radius:8px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">🗑️</button>'+
          '</div>'+
        '</div>'+
        '<div style="margin-top:10px;background:rgba(255,255,255,.04);border-radius:10px;padding:8px 12px">'+
          '<div style="font-size:10px;color:rgba(255,255,255,.4);margin-bottom:4px">الصلاحيات:</div>'+
          '<div style="display:flex;flex-wrap:wrap;gap:4px">'+
            (permsAll
              ? '<span style="background:rgba(201,168,76,.15);color:#e8d08a;border:1px solid rgba(201,168,76,.3);padding:3px 10px;border-radius:50px;font-size:10px;font-weight:700">👑 جميع الصلاحيات</span>'
              : (sa.permissions||[]).map(function(k){
                  var p=_ALL_PERMISSIONS.find(function(x){return x.key===k;});
                  return p?'<span style="background:rgba(255,255,255,.08);color:rgba(255,255,255,.7);padding:3px 8px;border-radius:50px;font-size:10px">'+p.label+'</span>':'';
                }).join('')
            )+
          '</div>'+
        '</div>'+
      '</div>';
    }).join('');
  } else {
    html += '<div style="text-align:center;padding:30px 20px;color:rgba(255,255,255,.3)"><div style="font-size:36px;margin-bottom:10px">🔑</div><div style="font-size:13px;font-weight:700">لا توجد حسابات فرعية بعد</div></div>';
  }

  el.innerHTML = html;
}


/* تبديل اختيار الكل */
var _saSelectedPerms = [];
var _saAllSelected = false;

function _saToggleAll(){
  _saAllSelected = !_saAllSelected;
  var allCheck = document.getElementById('sa-all-check');
  if(_saAllSelected){
    _saSelectedPerms = _ALL_PERMISSIONS.map(function(p){ return p.key; });
    if(allCheck) allCheck.innerHTML = '✓';
    allCheck && (allCheck.style.background='rgba(201,168,76,.6)');
    _ALL_PERMISSIONS.forEach(function(p){
      var el = document.getElementById('sa-perm-'+p.key);
      if(el){ el.innerHTML='✓'; el.style.background='rgba(2,62,138,.6)'; }
    });
  } else {
    _saSelectedPerms = [];
    if(allCheck){ allCheck.innerHTML=''; allCheck.style.background='rgba(201,168,76,.3)'; }
    _ALL_PERMISSIONS.forEach(function(p){
      var el = document.getElementById('sa-perm-'+p.key);
      if(el){ el.innerHTML=''; el.style.background='rgba(255,255,255,.08)'; }
    });
  }
}
function _saTogglePerm(key){
  var idx = _saSelectedPerms.indexOf(key);
  var el = document.getElementById('sa-perm-'+key);
  if(idx === -1){
    _saSelectedPerms.push(key);
    if(el){ el.innerHTML='✓'; el.style.background='rgba(2,62,138,.6)'; }
  } else {
    _saSelectedPerms.splice(idx,1);
    if(el){ el.innerHTML=''; el.style.background='rgba(255,255,255,.08)'; }
  }
  // تحديث الكل لو اختار الكل
  var allCheck = document.getElementById('sa-all-check');
  if(_saSelectedPerms.length === _ALL_PERMISSIONS.length){
    _saAllSelected=true; if(allCheck){ allCheck.innerHTML='✓'; allCheck.style.background='rgba(201,168,76,.6)'; }
  } else {
    _saAllSelected=false; if(allCheck){ allCheck.innerHTML=''; allCheck.style.background='rgba(201,168,76,.3)'; }
  }
}

async function createSubAdmin(){
  var phone = (document.getElementById('sa-phone')||{value:''}).value.trim();
  var pass  = (document.getElementById('sa-pass')||{value:''}).value.trim();
  if(!phone || !/^(010|011|012|015)\d{8}$/.test(phone)){ toast('⚠️ أدخل رقم هاتف صحيح (01xxxxxxxxx)'); return; }
  if(!pass || pass.length < 4){ toast('⚠️ كلمة المرور يجب أن تكون 4 أحرف على الأقل'); return; }
  if(!_saSelectedPerms.length){ toast('⚠️ اختر صلاحية واحدة على الأقل أو اختر "جميع الصلاحيات"'); return; }
  var list = loadSubAdmins();
  if(list.find(function(sa){ return sa.phone===phone; })){ toast('⚠️ هذا الرقم لديه حساب فرعي بالفعل'); return; }
  var hashed = await hashPassword(pass);
  var newSA = {
    phone: phone,
    password: hashed,
    permissions: _saAllSelected ? ['all'] : _saSelectedPerms.slice(),
    createdAt: new Date().toLocaleString('ar-EG')
  };
  list.push(newSA);
  saveSubAdmins(list);
  // إعادة تعيين الفورم
  var ph=document.getElementById('sa-phone'); if(ph) ph.value='';
  var pa=document.getElementById('sa-pass'); if(pa) pa.value='';
  _saSelectedPerms=[]; _saAllSelected=false;
  _doRenderSubAdmins(list);
  toast('✅ تم إنشاء الحساب الفرعي بنجاح');
}

async function deleteSubAdmin(phone){
  if(!(await requireAdminAuth())) return; // 🔒 تحقق من صلاحية الأدمن من السيرفر قبل العملية
  var ok = await showConfirmModal({icon:'🗑️',title:'حذف الحساب الفرعي',msg:'هل تريد حذف الحساب الفرعي:\n'+phone,okText:'حذف',okColor:'linear-gradient(135deg,#dc2626,#b91c1c)'});
  if(!ok) return;
  var list = loadSubAdmins().filter(function(sa){ return sa.phone!==phone; });
  saveSubAdmins(list);
  // ✅ زامن جدول المستخدمين — لو هذا الحساب أصله مستخدم عادي مُنح صلاحيات من تبويب المستخدمين
  var users = loadUsers();
  var u = users.find(function(x){ return x.phone === phone; });
  if(u && u.isSubAdmin){
    u.isSubAdmin = false;
    u.adminPermissions = [];
    saveUsers(users);
    saveUserToSB(u).catch(function(e){ console.error('deleteSubAdmin SB error:', e.message); });
    if(typeof renderUsersPanel === 'function') renderUsersPanel();
  }
  _doRenderSubAdmins(list);
  toast('🗑️ تم حذف الحساب الفرعي');
}

function editSubAdminPerms(idx){
  var list = loadSubAdmins();
  var sa = list[idx];
  if(!sa) return;
  // حوّل الصلاحيات للاختيار
  _saSelectedPerms = (sa.permissions[0]==='all') ? _ALL_PERMISSIONS.map(function(p){return p.key;}) : sa.permissions.slice();
  _saAllSelected = sa.permissions[0]==='all';
  // امسح البيانات القديمة وأضف جديد بنفس الرقم
  list.splice(idx,1);
  saveSubAdmins(list);
  // ضع رقم الهاتف في الفورم
  var ph=document.getElementById('sa-phone'); if(ph) ph.value=sa.phone;
  var pa=document.getElementById('sa-pass'); if(pa) pa.value='';
  // حدّث الـ checkboxes
  _doRenderSubAdmins(list);
  // إعادة تفعيل الاختيارات بعد render
  setTimeout(function(){
    if(_saAllSelected) _saToggleAll();
    else _saSelectedPerms.forEach(function(k){ _saTogglePerm(k); });
    // لكن لا نضغط مرتين لو allSelected
  }, 80);
  toast('✏️ عدّل الصلاحيات ثم اضغط "إنشاء الحساب الفرعي"');
}

/* ════════ SUB-ADMIN LOGIN CHECK ════════ */
/* نُضيف فحص الحسابات الفرعية عند تسجيل الدخول */
async function checkSubAdminLogin(phone, password){
  var list = await loadSubAdminsAsync();
  var sa = list.find(function(x){ return x.phone === phone; });
  if(!sa) return null;
  var res = await verifyPasswordDetailed(password, sa.password);
  if(!res.ok) return null;
  if(res.needsUpgrade){
    try{
      sa.password = await hashPassword(password);
      if(typeof saveSubAdmins === 'function') saveSubAdmins(list);
    }catch(e){ console.error('checkSubAdminLogin upgrade failed:', e && e.message); }
  }
  return sa; // { phone, password, permissions }
}

/* دالة مساعدة — هل الأدمن الحالي لديه صلاحية معينة؟ */
function adminHasPerm(permKey){
  if(!currentUser) return false;
  if(currentUser.isAdmin) return true; // الأدمن الأصلي
  var perms = currentUser.adminPermissions || [];
  if(perms[0]==='all') return true;
  return perms.indexOf(permKey) !== -1;
}

/* ════════ AI ASSISTANT SAFETY STUBS ════════
   تُستخدم فقط إذا فشل تحميل ai-assistant.js
   ════════════════════════════════════════════ */
(function(){
  var stubs = {
    toggleAIChat:  function(){ console.warn('[ديار] ai-assistant.js لم يُحمَّل'); },
    closeAIChat:   function(){ var el=document.getElementById('ai-chat-panel'); if(el) el.style.display='none'; },
    aiClearChat:   function(){ console.warn('[ديار] ai-assistant.js لم يُحمَّل'); },
    aiSendMessage: function(){ console.warn('[ديار] ai-assistant.js لم يُحمَّل'); },
    aiQuickAsk:    function(){ console.warn('[ديار] ai-assistant.js لم يُحمَّل'); },
    aiGenerateDesc:function(){ toast('⚠️ خدمة الذكاء الاصطناعي غير متاحة حالياً'); },
    adminAIClear:  function(){ var el=document.getElementById('adminai-chat-wrap'); if(el) el.innerHTML=''; },
    adminAISend:   function(){ console.warn('[ديار] ai-assistant.js لم يُحمَّل'); },
    aiOnLogin:     function(){},
    aiOnLogout:    function(){}
  };
  Object.keys(stubs).forEach(function(fn){
    if(typeof window[fn] === 'undefined') window[fn] = stubs[fn];
  });
})();
