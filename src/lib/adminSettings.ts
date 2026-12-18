/* ════════ لوحة الأدمن: تبويب الإعدادات ════════
   منقول من app.js: renderSettingsPanel، saveSettings (4672)، _saveSettingsCore، testDBConnection */
import { el } from './dom';
import { db } from '../services/firebase';
import { loadSettings } from './storage';
import { hashPassword } from '../utils/crypto';
import { requireAdminAuth, updateAdminStats } from './admin';

let deps = { toast: (_m: string) => {} };
export function configureAdminSettings(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

function saveSettingsCore(s: any) {
  try { localStorage.setItem('fares_settings_cache', JSON.stringify(s)); } catch (e) {}
  db.collection('settings').doc('app').set(s).catch((e: any) => console.warn('saveSettingsToSB:', e?.message));
}

export function renderSettingsPanel() {
  const s = loadSettings();
  const set = (id: string, v: string) => { const e = el(id); if (e) e.value = v; };
  set('setting-price', s.featuredPrice || '50');
  set('setting-verify-price', s.verifyPrice || '100');
  set('setting-vodafone', s.vodafoneNum || '01005581620');
  set('setting-wa', s.adminWa || '01040986955');
  set('setting-pass', '');

  if (!el('db-test-section')) {
    const settingsEl = el('atab-settings');
    if (settingsEl) {
      const sec = document.createElement('div');
      sec.id = 'db-test-section';
      sec.className = 'settings-section';
      sec.innerHTML =
        '<div class="settings-section-title">🔌 اختبار قاعدة البيانات</div>' +
        '<div style="font-size:12px;color:#3d4a5c;margin-bottom:10px">تحقق من الاتصال بـ Firebase Firestore</div>' +
        '<button onclick="testDBConnection()" style="background:linear-gradient(135deg,#023e8a,#0077b6);color:white;border:none;padding:10px 20px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;font-size:13px;cursor:pointer;width:100%;margin-bottom:10px">🔌 اختبار الاتصال</button>' +
        '<div id="db-test-result" style="display:none;background:#f8faff;border:1px solid #e0e8f0;border-radius:12px;padding:12px;font-family:Cairo,sans-serif;line-height:1.8"></div>';
      settingsEl.insertBefore(sec, settingsEl.firstChild);
    }
  }
}

export async function saveSettings() {
  if (!(await requireAdminAuth())) return;
  const newPass = String((el('setting-pass') || {}).value || '').trim();
  const s: any = {
    featuredPrice: (el('setting-price') || {}).value || '',
    verifyPrice: (el('setting-verify-price') || { value: '100' }).value || '100',
    vodafoneNum: (el('setting-vodafone') || {}).value || '',
    adminWa: (el('setting-wa') || {}).value || '',
  };
  const existing = loadSettings();
  s.adminPass = existing.adminPass || '';
  if (newPass && newPass.length >= 4) {
    s.adminPass = await hashPassword(newPass);
    saveSettingsCore(s);
    deps.toast('✅ تم حفظ الإعدادات وتغيير كلمة السر');
  } else {
    saveSettingsCore(s);
    deps.toast('✅ تم حفظ الإعدادات');
  }
  updateAdminStats();
}

export async function testDBConnection() {
  const node = el('db-test-result');
  if (node) { node.textContent = '⏳ جاري الاختبار...'; node.style.color = '#b45309'; node.style.display = 'block'; }
  const results: string[] = [];
  let allOk = true;
  for (const col of ['ads', 'settings', 'users']) {
    try {
      const snap = await db.collection(col).limit(1).get();
      results.push('✅ ' + col + ' — متاح (' + snap.size + ' سجل ظاهر)');
    } catch (e: any) {
      allOk = false;
      results.push('❌ ' + col + ' — ' + e?.message);
    }
  }
  const summary = allOk ? '✅ قاعدة البيانات تعمل بشكل صحيح' : '⚠️ يوجد مشكلة في قاعدة البيانات';
  let html = '<div style="font-weight:800;font-size:13px;margin-bottom:8px;color:' + (allOk ? '#166534' : '#dc2626') + '">' + summary + '</div>';
  html += results.map((r) => '<div style="font-size:12px;padding:4px 0;border-bottom:1px solid #f0f0f0">' + r + '</div>').join('');
  if (!allOk) {
    html += '<div style="margin-top:10px;padding:10px;background:#fef3c7;border-radius:8px;font-size:11px;color:#92400e;line-height:1.7">'
      + '<b>الحل:</b><br>'
      + '١. افتح <b>Firebase Console → Firestore</b><br>'
      + '٢. تأكد من Firestore Rules تسمح بالوصول<br>'
      + '٣. اضغط اختبار الاتصال مرة أخرى'
      + '</div>';
  }
  if (node) { node.innerHTML = html; node.style.color = ''; }
  deps.toast(allOk ? '✅ الاتصال يعمل' : '❌ يوجد مشكلة — راجع النتيجة');
}
