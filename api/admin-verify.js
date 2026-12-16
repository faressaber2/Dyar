/* Vercel Serverless Function — /api/admin-verify
   التحقق من توكن الأدمن الموقّع اللي رجع من /api/admin-pass.
   التطبيق بينده الدالة دي قبل أي عملية إدارية حساسة (حذف/حظر/منح صلاحيات/إعدادات).

     POST /api/admin-verify {token:"..."}  ->  {ok:true, exp} | {ok:false, reason}
     GET  /api/admin-verify                ->  {enabled:true|false}
*/
var crypto = require('crypto');

function adminSecretRaw() {
  return String(
    process.env.ADMIN_PASS_HASH || process.env.ADMIN_PASS || process.env.ADMIN_PASSWORD || ''
  ).trim();
}

function tokenKey() {
  var explicit = String(process.env.ADMIN_TOKEN_SECRET || '').trim();
  if (explicit) return crypto.createHash('sha256').update('admin-token|' + explicit, 'utf8').digest();
  var raw = adminSecretRaw();
  if (!raw) return null;
  return crypto.createHash('sha256').update('admin-token|' + raw, 'utf8').digest();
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

  var key = tokenKey();

  if (req.method === 'GET' || req.method === 'HEAD') {
    res.status(200).json({ enabled: !!key });
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'method_not_allowed' });
    return;
  }
  if (!key) {
    res.status(200).json({ ok: false, enabled: false, reason: 'not_configured' });
    return;
  }

  var body = readBody(req);
  var token = body && body.token != null ? String(body.token) : '';
  var parts = token.split('.');
  if (parts.length !== 2) {
    res.status(200).json({ ok: false, enabled: true, reason: 'malformed' });
    return;
  }
  var payload = parts[0];
  var sig = parts[1];
  var expectedSig = crypto.createHmac('sha256', key).update(payload).digest('hex');
  if (!safeEqual(sig, expectedSig)) {
    res.status(200).json({ ok: false, enabled: true, reason: 'bad_signature' });
    return;
  }
  var data = null;
  try {
    data = JSON.parse(Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  } catch (e) {
    data = null;
  }
  if (!data || data.r !== 'admin') {
    res.status(200).json({ ok: false, enabled: true, reason: 'bad_payload' });
    return;
  }
  var now = Math.floor(Date.now() / 1000);
  if (!data.exp || data.exp < now) {
    res.status(200).json({ ok: false, enabled: true, reason: 'expired' });
    return;
  }
  res.status(200).json({ ok: true, enabled: true, exp: data.exp });
};
