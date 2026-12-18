import { ONESIGNAL_APP_ID, PUSH_ENDPOINT, LS } from '../constants';

declare global { interface Window { OneSignalDeferred?: any[]; OneSignal?: any } }

function push(fn: (os: any) => Promise<void> | void) {
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(fn);
}

export function osIdentifyUser(phone: string, accountType?: string) {
  if (!phone) return;
  push(async (OneSignal) => {
    try {
      await OneSignal.login(String(phone));
      OneSignal.User.addTag('role', accountType || 'user');
    } catch (e) { console.warn('[OneSignal] identify error:', e); }
  });
}

export function osLogoutUser() {
  push(async (OneSignal) => { try { await OneSignal.logout(); } catch (e) {} });
}

export function osMarkAdminDevice() {
  push(async (OneSignal) => { try { OneSignal.User.addTag('is_admin', '1'); } catch (e) {} });
}

export function getPushSecret(): string { try { return localStorage.getItem(LS.pushSecret) || ''; } catch (e) { return ''; } }
export function setPushSecret(v: string) {
  try { if (v) localStorage.setItem(LS.pushSecret, v); else localStorage.removeItem(LS.pushSecret); } catch (e) {}
}

async function pushPost(target: any, title: string, body: string, url?: string) {
  const secret = getPushSecret();
  const payload: any = Object.assign({
    app_id: ONESIGNAL_APP_ID,
    target_channel: 'push',
    headings: { en: title, ar: title },
    contents: { en: body, ar: body },
    url: url || 'https://dyarapp.vercel.app/',
  }, target);
  const send = async (extra?: any) => {
    const r = await fetch(PUSH_ENDPOINT, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, secret ? { 'x-push-secret': secret } : {}),
      body: JSON.stringify(Object.assign({}, payload, extra || {})),
    });
    let j: any = {};
    try { j = await r.json(); } catch (_) {}
    return { r, j };
  };
  try {
    let x = await send();
    if (!x.r.ok && target.included_segments && /segment/i.test(JSON.stringify(x.j))) {
      x = await send({ included_segments: ['Subscribed Users'] });
    }
    if (x.r.status === 401) { setPushSecret(''); return { ok: false, msg: 'السيرفر طالب كلمة سر الإرسال (PUSH_SECRET) — اكتبها من تبويب إشعارات' }; }
    const errTxt = x.j && x.j.errors ? JSON.stringify(x.j.errors) : '';
    const noSub = /no subscribed|not subscribed|invalid_aliases/i.test(errTxt);
    if (!x.r.ok || noSub) {
      return { ok: false, msg: noSub ? 'مفيش أجهزة مشتركة في الإشعارات للمستهدفين ده' : ('رفض الإرسال (' + x.r.status + ') ' + errTxt) };
    }
    return { ok: true, n: x.j.recipients };
  } catch (e: any) {
    return { ok: false, msg: 'تعذّر الاتصال بالسيرفر — ' + e.message };
  }
}

export async function sendPushToUser(phone: string, title: string, body: string, url?: string) {
  if (!phone) return { ok: false };
  return pushPost({ include_aliases: { external_id: [String(phone).replace(/\s/g, '')] } }, title, body, url);
}
export async function sendPushToSegmentTag(tagKey: string, tagValue: string, title: string, body: string, url?: string) {
  return pushPost({ filters: [{ field: 'tag', key: tagKey, relation: '=', value: tagValue }] }, title, body, url);
}
