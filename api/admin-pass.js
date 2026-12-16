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

module.exports = function handler(req, res) {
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
