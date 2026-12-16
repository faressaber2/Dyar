/* Vercel Serverless Function — /api/admin-pass
   التحقق من باسورد الأدمن على السيرفر. الباسورد نفسه مش في الكود ولا في الريبو.

   متغيرات البيئة على Vercel (أول واحد موجود منهم):
     ADMIN_PASS_HASH | ADMIN_PASS | ADMIN_PASSWORD
   القيمة ينفع تكون:
     - الباسورد نفسه (والسيرفر بيحسب الـ hash بنفسه)
     - أو hash جاهز: sha256(الباسورد + 'diyar_salt_2025') بصيغة hex

   الاستخدام:
     POST /api/admin-pass  {password:"..."}  ->  {ok:true|false}
     GET  /api/admin-pass                    ->  {enabled:true|false}   (مفيش أي hash بيرجع)
*/
var crypto = require('crypto');
var SALT = 'diyar_salt_2025';

function sha256hex(v) {
  return crypto.createHash('sha256').update(String(v), 'utf8').digest('hex');
}

function expectedHash() {
  var raw = String(
    process.env.ADMIN_PASS_HASH || process.env.ADMIN_PASS || process.env.ADMIN_PASSWORD || ''
  ).trim();
  if (!raw) return '';
  if (/^[a-f0-9]{64}$/i.test(raw)) return raw.toLowerCase();
  return sha256hex(raw + SALT);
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
    res.status(200).json({ enabled: !!expected });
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
  res.status(200).json({ ok: ok, configured: true });
};
