/* ════════ لوحة الأدمن: تبويب الإشعارات ════════
   منقول من app.js: _ensureNotifyTab (616)، renderNotifyPanel، setPushSecretPrompt،
   _ntShowResult، sendAdminNotification، _pushPost */
import { el } from './dom';
import { loadUsers } from './storage';
import { escapeHTML } from '../utils/arabic';
import { getPushSecret, setPushSecret } from '../services/onesignal';
import { ONESIGNAL_APP_ID, PUSH_ENDPOINT } from '../constants';

let deps = { toast: (_m: string) => {} };
export function configureAdminNotify(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

const ADMIN_TAG_FILTER = { field: 'tag', key: 'is_admin', relation: '=', value: '1' };
const _ntState = { title: '', body: '', to: 'all', phone: '', url: '', copy: false };
export function ntState() { return _ntState; }

export function ensureNotifyTab() {
  if (el('atab-notify')) return;
  const contents = document.querySelectorAll('.admin-tab-content');
  const tabs = document.querySelectorAll('.atab');
  if (!contents.length || !tabs.length) return;
  const lastC = contents[contents.length - 1];
  const div = document.createElement('div');
  div.className = 'admin-tab-content';
  div.id = 'atab-notify';
  div.innerHTML = '<div id="notify-content"></div>';
  if (lastC.parentNode) lastC.parentNode.insertBefore(div, lastC.nextSibling);
  const lastT = tabs[tabs.length - 1];
  const btn = document.createElement('button');
  btn.className = 'atab';
  btn.setAttribute('onclick', "switchAdminTab('notify',this)");
  btn.innerHTML = '<span class="tico">🔔</span>إشعارات';
  if (lastT.parentNode) lastT.parentNode.appendChild(btn);
}

export function renderNotifyPanel() {
  const holder = el('notify-content');
  if (!holder) return;
  const users = (loadUsers() || []).filter((u: any) => u && u.phone && !u.blocked).slice(0, 500);
  const hasSecret = !!getPushSecret();
  const targets = [
    ['all', '👥 كل المشتركين في الإشعارات'],
    ['role:سمسار', '🤝 السماسرة بس'],
    ['role:مالك', '🏠 الملّاك بس'],
    ['role:شركة تسويق عقاري', '🏢 شركات التسويق بس'],
    ['role:user', '👤 المستخدمين العاديين'],
    ['one', '📱 مستخدم محدد (برقم الموبايل)'],
  ];
  const inp = 'width:100%;box-sizing:border-box;border:1.5px solid #e0e8f0;border-radius:12px;padding:11px 13px;font-family:Cairo,sans-serif;font-size:14px;color:#1a2744;background:#fff;outline:none';
  const lbl = 'display:block;font-size:12.5px;font-weight:700;color:#3d4a5c;margin:12px 0 6px';
  holder.innerHTML =
    '<div class="settings-section">' +
      '<div class="settings-section-title">🔔 ابعت إشعار</div>' +
      '<label style="' + lbl + '">العنوان</label>' +
      '<input id="nt-title" style="' + inp + '" maxlength="80" placeholder="مثال: عروض جديدة في مطروح 🏖️" value="' + escapeHTML(_ntState.title) + '" oninput="_ntState.title=this.value">' +
      '<label style="' + lbl + '">الرسالة</label>' +
      '<textarea id="nt-body" style="' + inp + ';min-height:92px;resize:vertical" maxlength="300" placeholder="اكتب نص الإشعار" oninput="_ntState.body=this.value">' + escapeHTML(_ntState.body) + '</textarea>' +
      '<label style="' + lbl + '">يتبعت لـ</label>' +
      '<select id="nt-to" style="' + inp + '" onchange="_ntState.to=this.value;renderNotifyPanel()">' +
        targets.map((t) => '<option value="' + escapeHTML(t[0]) + '"' + (_ntState.to === t[0] ? ' selected' : '') + '>' + t[1] + '</option>').join('') +
      '</select>' +
      (_ntState.to === 'one'
        ? '<label style="' + lbl + '">رقم الموبايل</label>' +
          '<input id="nt-phone" list="nt-phone-list" inputmode="tel" style="' + inp + '" placeholder="اكتب الرقم أو اختار من القائمة" value="' + escapeHTML(_ntState.phone) + '" oninput="_ntState.phone=this.value">' +
          '<datalist id="nt-phone-list">' + users.map((u: any) => '<option value="' + escapeHTML(u.phone) + '">' + escapeHTML(u.profile_name || '') + '</option>').join('') + '</datalist>'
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

export function setPushSecretPrompt() {
  const v = window.prompt('اكتب كلمة سر الإرسال (نفس PUSH_SECRET على Vercel)');
  if (v === null) return;
  setPushSecret(v.trim());
  deps.toast(v.trim() ? '✅ اتحفظت كلمة السر' : 'اتمسحت كلمة السر');
  renderNotifyPanel();
}

function ntShowResult(ok: boolean, msg: string) {
  const box = el('nt-result');
  if (!box) return;
  box.style.display = 'block';
  box.style.background = ok ? '#ecfdf3' : '#fef2f2';
  box.style.border = '1px solid ' + (ok ? '#a7f3d0' : '#fecaca');
  box.style.color = ok ? '#065f46' : '#991b1b';
  box.textContent = msg;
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
  async function send(extra?: any) {
    const r = await fetch(PUSH_ENDPOINT, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, secret ? { 'x-push-secret': secret } : {}),
      body: JSON.stringify(Object.assign({}, payload, extra || {})),
    });
    let j: any = {};
    try { j = await r.json(); } catch (e) {}
    return { r, j };
  }
  try {
    let x = await send();
    if (!x.r.ok && target.included_segments && /segment/i.test(JSON.stringify(x.j))) {
      x = await send({ included_segments: ['Subscribed Users'] });
    }
    if (x.r.status === 401) {
      setPushSecret('');
      return { ok: false, msg: 'السيرفر طالب كلمة سر الإرسال (PUSH_SECRET) — اكتبها من تبويب إشعارات' };
    }
    const errTxt = (x.j && x.j.errors) ? JSON.stringify(x.j.errors) : '';
    const noSub = /no subscribed|not subscribed|invalid_aliases/i.test(errTxt);
    if (!x.r.ok || noSub) {
      return { ok: false, msg: noSub ? 'مفيش أجهزة مشتركة في الإشعارات للمستهدفين ده' : ('رفض الإرسال (' + x.r.status + ') ' + errTxt) };
    }
    return { ok: true, n: x.j.recipients };
  } catch (e: any) {
    console.warn('[Push] error:', e);
    return { ok: false, msg: 'تعذّر الاتصال بالسيرفر — ' + (e?.message || '') };
  }
}

export async function sendAdminNotification() {
  const title = (_ntState.title || '').trim();
  const body = (_ntState.body || '').trim();
  if (!title || !body) { deps.toast('اكتب العنوان والرسالة'); return; }
  const link = (_ntState.url || '').trim();
  if (link && !/^https?:\/\//i.test(link)) { deps.toast('الرابط لازم يبدأ بـ https://'); return; }
  let target: any; let label: string;
  if (_ntState.to === 'all') {
    target = { included_segments: ['Total Subscriptions'] }; label = 'كل المشتركين';
  } else if (_ntState.to.indexOf('role:') === 0) {
    const role = _ntState.to.slice(5);
    target = { filters: [{ field: 'tag', key: 'role', relation: '=', value: role }] };
    if (_ntState.copy) target.filters = [target.filters[0], { operator: 'OR' }, ADMIN_TAG_FILTER];
    label = role === 'user' ? 'المستخدمين العاديين' : role;
  } else {
    const ph = (_ntState.phone || '').replace(/\s/g, '');
    if (!ph) { deps.toast('اكتب رقم الموبايل'); return; }
    target = { include_aliases: { external_id: [ph] } }; label = 'الرقم ' + ph;
  }
  if (!window.confirm('هتبعت الإشعار لـ ' + label + '. متأكد؟')) return;
  const btn = el('nt-send-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'جاري الإرسال…'; }
  const r = await pushPost(target, title, body, link);
  if (r.ok && _ntState.to === 'one' && _ntState.copy) {
    await pushPost({ filters: [ADMIN_TAG_FILTER] }, '📤 نسخة: ' + title, body + '\n(اتبعت لـ ' + _ntState.phone.replace(/\s/g, '') + ')', link);
  }
  if (btn) { btn.disabled = false; btn.textContent = 'إرسال الإشعار'; }
  if (r.ok) {
    const n = (r.n != null) ? (' لـ ' + r.n + ' جهاز') : '';
    ntShowResult(true, '✅ اتبعت الإشعار' + n);
    deps.toast('✅ اتبعت الإشعار');
    _ntState.title = ''; _ntState.body = '';
    const t1 = el('nt-title'); const b1 = el('nt-body');
    if (t1) t1.value = '';
    if (b1) b1.value = '';
  } else {
    ntShowResult(false, '❌ ' + r.msg);
    if (/كلمة السر/.test(String(r.msg))) renderNotifyPanel();
  }
}
