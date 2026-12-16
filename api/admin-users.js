/* Vercel Serverless Function — /api/admin-users
   بيرجّع قائمة المستخدمين للأدمن (الحد الأدنى من البيانات) من غير ما المتصفح
   ينزّل كل كوليكشن users. لازم توكن أدمن موقّع من /api/admin-pass.

   متغيرات البيئة:
     FIREBASE_SERVICE_ACCOUNT  (مطلوب)  محتوى ملف service account بصيغة JSON (سطر واحد أو مع \n)
     FIREBASE_PROJECT_ID       (اختياري)  لو مش موجود بياخده من ملف الـ service account

     POST /api/admin-users {token:"..."}  ->  {users:[{phone, profile_name, profile_type, blocked, joined_at}]}
     GET  /api/admin-users                ->  {configured:true|false}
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
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return {};
}

function verifyToken(token) {
  var key = tokenKey();
  if (!key) return null;
  var parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  var expected = crypto.createHmac('sha256', key).update(parts[0]).digest('hex');
  if (!safeEqual(parts[1], expected)) return null;
  var data = null;
  try {
    data = JSON.parse(Buffer.from(parts[0].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  } catch (e) { return null; }
  if (!data || data.r !== 'admin') return null;
  if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
  return data;
}

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function serviceAccount() {
  var raw = String(process.env.FIREBASE_SERVICE_ACCOUNT || '').trim();
  if (!raw) return null;
  try {
    var sa = JSON.parse(raw);
    if (typeof sa.private_key === 'string') sa.private_key = sa.private_key.replace(/\\n/g, '\n');
    if (!sa.client_email || !sa.private_key) return null;
    return sa;
  } catch (e) { return null; }
}

/* access token من الـ service account عن طريق JWT موقّع RS256 */
async function accessToken(sa) {
  var now = Math.floor(Date.now() / 1000);
  var header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  var claim = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600
  }));
  var signer = crypto.createSign('RSA-SHA256');
  signer.update(header + '.' + claim);
  var sig = b64url(signer.sign(sa.private_key));
  var jwt = header + '.' + claim + '.' + sig;
  var r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + encodeURIComponent(jwt)
  });
  if (!r.ok) return null;
  var j = await r.json();
  return j && j.access_token ? j.access_token : null;
}

function fieldVal(f) {
  if (!f || typeof f !== 'object') return '';
  if ('stringValue' in f) return f.stringValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('integerValue' in f) return Number(f.integerValue);
  if ('timestampValue' in f) return f.timestampValue;
  return '';
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  var sa = serviceAccount();

  if (req.method === 'GET' || req.method === 'HEAD') {
    res.status(200).json({ configured: !!sa });
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  var body = readBody(req);
  var admin = verifyToken(body && body.token);
  if (!admin) {
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }
  if (!sa) {
    res.status(200).json({ ok: false, configured: false, users: [] });
    return;
  }

  try {
    var token = await accessToken(sa);
    if (!token) { res.status(502).json({ ok: false, error: 'token_failed' }); return; }
    var projectId = String(process.env.FIREBASE_PROJECT_ID || sa.project_id || '').trim();
    var url = 'https://firestore.googleapis.com/v1/projects/' + projectId +
              '/databases/(default)/documents/users?pageSize=300';
    var r = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
    if (!r.ok) { res.status(502).json({ ok: false, error: 'firestore_' + r.status }); return; }
    var j = await r.json();
    var docs = Array.isArray(j.documents) ? j.documents : [];
    var users = docs.map(function(d) {
      var f = d.fields || {};
      return {
        phone: String(fieldVal(f.phone) || (d.name || '').split('/').pop() || ''),
        profile_name: String(fieldVal(f.profile_name) || ''),
        profile_type: String(fieldVal(f.profile_type) || ''),
        profile_phone: String(fieldVal(f.profile_phone) || ''),
        blocked: !!fieldVal(f.blocked),
        joined_at: String(fieldVal(f.joined_at) || fieldVal(f.joinedAt) || ''),
        verified: !!fieldVal(f.verified),
        isSubAdmin: !!fieldVal(f.isSubAdmin),
        has_password: !!fieldVal(f.password)
      };
    });
    res.status(200).json({ ok: true, configured: true, count: users.length, users: users });
  } catch (e) {
    res.status(502).json({ ok: false, error: 'failed' });
  }
};
