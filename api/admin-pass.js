/* Vercel Serverless Function — /api/admin-pass
   التحقق من باسورد الأدمن على السيرفر. الباسورد نفسه مش في الكود ولا في الريبو.
   عند النجاح بيرجّع توكن موقّع (HMAC) بصلاحية محدودة، والتطبيق بيتحقق منه
   قبل أي عملية إدارية حساسة عبر /api/admin-verify — بدل ما يثق في flag في المتصفح.

   متغيرات البيئة على Vercel:
     ADMIN_PASS_HASH | ADMIN_PASS | ADMIN_PASSWORD   (أول واحد موجود منهم)
       القيمة ينفع تكون الباسورد نفسه، أو hash جاهز: sha256(الباسورد + 'diyar_salt_2025') hex
     ADMIN_TOKEN_SECRET (اختياري)  مفتاح توقيع التوكن. لو مش موجود، بيتولّد من باسورد الأدمن.

   الاستخدام:
     POST /api/admin-pass  {password:"..."}  ->  {ok:true, token, exp} | {ok:false}
     GET  /api/admin-pass                    ->  {enabled:true|false}
*/
var crypto = require('crypto');
var SALT = 'diyar_salt_2025';
var TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 ساعات

function sha256hex(v) {
  return crypto.createHash('sha256').update(String(v), 'utf8').digest('hex');
}

function adminSecretRaw() {
  return String(
    process.env.ADMIN_PASS_HASH || process.env.ADMIN_PASS || process.env.ADMIN_PASSWORD || ''
  ).trim();
}

function expectedHash() {
  var raw = adminSecretRaw();
  if (!raw) return '';
  if (/^[a-f0-9]{64}$/i.test(raw)) return raw.toLowerCase();
  return sha256hex(raw + SALT);
}

/* مفتاح توقيع التوكن — مستقل عن الباسورد لو المتغير متظبط، وإلا مشتق منه */
function tokenKey() {
  var explicit = String(process.env.ADMIN_TOKEN_SECRET || '').trim();
  if (explicit) return crypto.createHash('sha256').update('admin-token|' + explicit, 'utf8').digest();
  var raw = adminSecretRaw();
  if (!raw) return null;
  return crypto.createHash('sha256').update('admin-token|' + raw, 'utf8').digest();
}

function b64url(str) {
  return Buffer.from(String(str), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function signToken() {
  var key = tokenKey();
  if (!key) return null;
  var exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  var payload = b64url(JSON.stringify({ r: 'admin', iat: Math.floor(Date.now() / 1000), exp: exp }));
  var sig = crypto.createHmac('sha256', key).update(payload).digest('hex');
  return { token: payload + '.' + sig, exp: exp };
}

function safeEqual(a, b) {
  var ba = Buffer.from(String(a || ''), 'utf8');
  var bb = Buffer.from(String(b || ''), 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) { return {}; }
  }
  return {};
}


/* ════════════ توكن الحساب الفرعي ════════════
   الأدمن الفرعي بيدخل بباسورده على التطبيق، والباسورد ده متخزن مشفّر في مستند users.
   السيرفر هنا بيقرا المستند بمفتاح الخدمة، يتأكد إن الحساب إداري، ويتحقق من الباسورد
   بنفس صيغة PBKDF2، وبعدها بيوقّع توكن مربوط بالرقم. أي حساب عادي بيترفض. */
var FIREBASE_SCOPE = 'https://www.googleapis.com/auth/datastore';

function _sa() {
  var raw = String(process.env.FIREBASE_SERVICE_ACCOUNT || '').trim();
  if (!raw) return null;
  try {
    var sa = JSON.parse(raw);
    if (typeof sa.private_key === 'string') sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    if (!sa.client_email || !sa.private_key) return null;
    return sa;
  } catch (e) { return null; }
}

async function _accessToken(sa) {
  var now = Math.floor(Date.now() / 1000);
  var header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  var claim = b64url(JSON.stringify({
    iss: sa.client_email, scope: FIREBASE_SCOPE, aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600
  }));
  var signer = crypto.createSign('RSA-SHA256');
  signer.update(header + '.' + claim);
  var jwt = header + '.' + claim + '.' + Buffer.from(signer.sign(sa.private_key)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  var r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + encodeURIComponent(jwt)
  });
  if (!r.ok) return null;
  var j = await r.json();
  return j && j.access_token ? j.access_token : null;
}

async function _readUserFields(phone) {
  var sa = _sa();
  if (!sa) return null;
  var token = await _accessToken(sa);
  if (!token) return null;
  var projectId = String(process.env.FIREBASE_PROJECT_ID || sa.project_id || '').trim();
  var url = 'https://firestore.googleapis.com/v1/projects/' + projectId +
            '/databases/(default)/documents/users/' + encodeURIComponent(phone);
  var r = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) return null;
  var j = await r.json();
  return j && j.fields ? j.fields : null;
}

function _boolVal(f) { return !!(f && f.booleanValue === true); }
function _strVal(f) { return (f && typeof f.stringValue === 'string') ? f.stringValue : ''; }

function _verifyStored(password, stored) {
  var s = String(stored || '');
  if (!s) return false;
  if (s.indexOf('pbkdf2$') === 0) {
    var parts = s.split('$');
    var iter = parseInt(parts[1], 10) || 150000;
    try {
      var salt = Buffer.from(parts[2], 'base64');
      var want = String(parts[3] || '').toLowerCase();
      var dk = crypto.pbkdf2Sync(String(password), salt, iter, Math.max(16, Math.floor(want.length / 2)), 'sha256');
      return safeEqual(dk.toString('hex'), want);
    } catch (e) { return false; }
  }
  if (/^[a-f0-9]{64}$/i.test(s)) return safeEqual(sha256hex(password + SALT), s.toLowerCase());
  return safeEqual(String(password), s);
}

function _signTokenFor(claims) {
  var key = tokenKey();
  if (!key) return null;
  var exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  var payload = b64url(JSON.stringify(Object.assign({ r: 'admin', iat: Math.floor(Date.now() / 1000), exp: exp }, claims || {})));
  var sig = crypto.createHmac('sha256', key).update(payload).digest('hex');
  return { token: payload + '.' + sig, exp: exp };
}

async function subAdminLogin(phone, password) {
  var fields = await _readUserFields(phone);
  if (!fields) return { ok: false, error: 'not_found' };
  if (_boolVal(fields.blocked)) return { ok: false, error: 'blocked' };
  var isFull = _boolVal(fields.isAdmin);
  var isSub = _boolVal(fields.isSubAdmin);
  if (!isFull && !isSub) return { ok: false, error: 'not_admin' };
  if (!_verifyStored(password, _strVal(fields.password))) return { ok: false, error: 'bad_password' };
  var t = _signTokenFor({ sub: !!isSub, phone: String(phone) });
  if (!t) return { ok: false, error: 'no_secret' };
  return { ok: true, configured: true, token: t.token, exp: t.exp, sub: !!isSub };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  var expected = expectedHash();

  if (req.method === 'GET' || req.method === 'HEAD') {
    res.status(200).json({ enabled: !!expected, tokens: !!(expected && tokenKey()) });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  if (!expected) {
    // مفيش باسورد متسجل على السيرفر — الفرونت هيرجع للتحقق المحلي
    res.status(200).json({ ok: false, configured: false });
    return;
  }

  var body = readBody(req);

  /* مسار الحساب الفرعي: {phone, password} — توكن موقّع مربوط بالرقم */
  var _phone = body && body.phone != null ? String(body.phone).trim() : '';
  if (_phone) {
    var _out;
    try { _out = await subAdminLogin(_phone, String(body.password == null ? '' : body.password)); }
    catch (e) { _out = { ok: false, error: 'failed' }; }
    res.status(200).json(_out);
    return;
  }

  var password = body && body.password != null ? String(body.password) : '';
  var given = sha256hex(password + SALT);
  var ok = safeEqual(given, expected);

  if (!ok) {
    res.status(200).json({ ok: false, configured: true });
    return;
  }

  var t = signToken();
  if (!t) {
    res.status(200).json({ ok: true, configured: true, token: null });
    return;
  }
  res.status(200).json({ ok: true, configured: true, token: t.token, exp: t.exp });
};
