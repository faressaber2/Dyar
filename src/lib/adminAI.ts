/* مساعد الأدمن الذكي — منقول من ai-assistant.js (من initAdminAI لآخر الملف).
   نفس البرومبت، نفس بيانات السياق، ونفس الأوامر التنفيذية.
   ملاحظة: أوامر الكتابة (موافقة/رفض/حذف/تمييز/حظر/توثيق/إعدادات) بتكتب على Firestore،
   وقواعد المشروع بترفض الكتابة حاليًا (403) — فبتفشل بنفس طريقة الأصل. */
import { db } from '../services/firebase';
import { getPushSecret } from '../services/onesignal';
import {
  loadDB, saveDB, saveAdToSB, deleteAdFromSB, invalidateDBCache,
  loadUsers, saveUsers, saveUserToSB, loadSettings,
} from './storage';
import { renderAdminPanel, updateAdminStats, updateNotifDot } from './admin';
import { _aiFormatText, _aiEscapeHtml, invalidateAssistantAdsCache } from './assistant';

const OPENROUTER_URL = '/api/chat';

let _adminAIMessages: { role: 'user' | 'assistant'; text: string }[] = [];
let _adminAIThinking = false;

const $ = (id: string) => document.getElementById(id);

/* ── تهيئة عند فتح تاب AI للأدمن ── */
export function initAdminAI() {
  const input = $('adminai-input') as HTMLTextAreaElement & { _adminAIInited?: boolean };
  if (input && !input._adminAIInited) {
    input._adminAIInited = true;
    input.addEventListener('keydown', (e: any) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); adminAISend(); }
    });
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    });
  }
  if (_adminAIMessages.length === 0) _adminAIWelcome();
}

function _adminAIWelcome() {
  const msg = '👋 أهلاً فارس!\n\nأنا مساعدك الذكي — ولديّ صلاحيات كاملة على التطبيق.\n\n' +
    '⚡ أقدر أنفّذ أوامرك مباشرة:\n' +
    '• ✅ وافق على إعلان / وافق على جميع الإعلانات\n' +
    '• 🗑️ احذف إعلان / ارفض إعلان\n' +
    '• ⭐ ميّز إعلان بالذهبي\n' +
    '• ✏️ عدّل سعر / منطقة / وصف إعلان\n' +
    '• 🚫 احظر / ارفع حظر مستخدم\n' +
    '• 🏅 وثّق / الغِ توثيق سمسار\n' +
    '• ⚙️ غيّر الإعدادات (أسعار، أرقام، كلمة السر)\n\n' +
    '📊 أو اسألني عن أي بيانات أو إحصائيات.\n\nمرحباً بأوامرك! 🚀';
  _adminAIMessages.push({ role: 'assistant', text: msg });
  _adminAIAppend('assistant', msg);
}

/* ── تطبيع أسماء الأحياء وتجميع المتشابه (نفس app.js) ── */
function _normalizeAreaName(s: any) {
  if (!s) return '';
  return String(s).trim().replace(/\s+/g, ' ')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .toLowerCase();
}
function _levenshteinDistance(a: string, b: string) {
  if (a === b) return 0;
  const al = a.length, bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  let prev: number[] = new Array(bl + 1);
  for (let j = 0; j <= bl; j++) prev[j] = j;
  for (let i = 1; i <= al; i++) {
    const cur: number[] = [i];
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[bl];
}
function _areAreasSimilar(nameA: string, nameB: string) {
  const na = _normalizeAreaName(nameA), nb = _normalizeAreaName(nameB);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const maxLen = Math.max(na.length, nb.length);
  const dist = _levenshteinDistance(na, nb);
  if (maxLen <= 4) return dist <= 1;
  if (maxLen <= 8) return dist <= 1;
  return dist <= 2;
}
function groupSimilarAreaNames(rawNames: string[]) {
  const counts: Record<string, number> = {};
  rawNames.forEach((n) => { if (!n) return; const t = String(n).trim(); if (!t) return; counts[t] = (counts[t] || 0) + 1; });
  const uniqueNames = Object.keys(counts);
  const clusters: { canonical: string; members: string[] }[] = [];
  uniqueNames.forEach((name) => {
    let matched: { canonical: string; members: string[] } | null = null;
    for (let i = 0; i < clusters.length; i++) {
      if (clusters[i].members.some((m) => _areAreasSimilar(name, m))) { matched = clusters[i]; break; }
    }
    if (matched) {
      matched.members.push(name);
      if (counts[name] > counts[matched.canonical]) matched.canonical = name;
    } else {
      clusters.push({ canonical: name, members: [name] });
    }
  });
  const nameToCanonical: Record<string, string> = {};
  clusters.forEach((c) => { c.members.forEach((m) => { nameToCanonical[m] = c.canonical; }); });
  return nameToCanonical;
}

/* ── جمع كل بيانات التطبيق للـ AI ── */
function _adminAIGetContext() {
  try {
    const dbLocal: any = loadDB();
    const users: any[] = loadUsers();
    const settings: any = loadSettings();
    const approved: any[] = dbLocal.approved || [];
    const pending: any[] = dbLocal.pending || [];
    const brokers = users.filter((u) => u.profile_type);
    const blocked = users.filter((u) => u.blocked);
    const verified = users.filter((u) => u.verified);
    const featured = approved.filter((a) => a.featured);

    const byType: Record<string, number> = { apt: 0, land: 0, shop: 0 };
    approved.forEach((a) => { byType[a.propType] = (byType[a.propType] || 0) + 1; });

    const byRegion: Record<string, { display: string; count: number }> = {};
    const subNames = approved.filter((a) => a.subRegion).map((a) => a.subRegion);
    const nameToCanonical = groupSimilarAreaNames(subNames);
    approved.forEach((a) => {
      let display: string, key: string;
      if (a.subRegion) {
        const canon = nameToCanonical[a.subRegion] || a.subRegion;
        display = a.region + ' — ' + canon;
        key = a.region + '|' + canon;
      } else {
        display = a.region;
        key = a.region + '|';
      }
      if (!byRegion[key]) byRegion[key] = { display, count: 0 };
      byRegion[key].count++;
    });

    const avgPrice = approved.length ? Math.round(approved.reduce((s, a) => s + Number(a.price || 0), 0) / approved.length) : 0;
    const TYPES: any = { apt: 'شقة', land: 'أرض', shop: 'محل', chalet: 'شاليه', house: 'بيت' };

    const pendingLines = pending.slice(0, 30).map((a, i) =>
      '[ID:' + a.id + '] ' + (i + 1) + '. ' + (a.ownerName || '—') +
      ' | ' + (a.region || '—') + (a.subRegion ? ' — ' + a.subRegion : '') +
      ' | ' + (TYPES[a.propType] || 'عقار') +
      ' | ' + (a.dealType === 'sale' ? 'تمليك' : 'إيجار') +
      ' | ' + Number(a.price || 0).toLocaleString('ar-EG') + ' ج.م' +
      ' | 📞 ' + (a.phone || '—') +
      (a.adCode ? ' | كود:#' + a.adCode : ''));
    if (pending.length > 30) pendingLines.push('... و' + (pending.length - 30) + ' إعلان آخر');

    const approvedLines = approved.slice(0, 40).map((a, i) =>
      '[ID:' + a.id + '] ' + (i + 1) + '. ' + (a.ownerName || '—') +
      ' | ' + (a.region || '—') + (a.subRegion ? ' — ' + a.subRegion : '') +
      ' | ' + (TYPES[a.propType] || 'عقار') +
      ' | ' + Number(a.price || 0).toLocaleString('ar-EG') + ' ج.م' +
      (a.featured ? ' ⭐' : '') +
      ' | 📞 ' + (a.phone || '—') +
      (a.adCode ? ' | كود:#' + a.adCode : ''));
    if (approved.length > 40) approvedLines.push('... و' + (approved.length - 40) + ' إعلان آخر');

    const usersLines = users.slice(0, 30).map((u) =>
      '[PHONE:' + (u.phone || '—') + '] ' + (u.profile_name || 'مجهول') +
      ' | ' + (u.profile_type || 'مستخدم') +
      (u.verified ? ' ✓موثق' : '') +
      (u.blocked ? ' 🚫محظور' : '') +
      ' | انضم: ' + (u.joinedAt || '—'));

    return [
      '=== بيانات ديار الكاملة (للأدمن فقط) ===',
      '',
      '📊 الإحصائيات:',
      '- إجمالي الإعلانات المنشورة: ' + approved.length,
      '- إعلانات قيد المراجعة: ' + pending.length,
      '- إعلانات مميزة ⭐: ' + featured.length,
      '- شقق: ' + (byType.apt || 0) + ' | أراضي: ' + (byType.land || 0) + ' | محلات: ' + (byType.shop || 0),
      '- متوسط السعر: ' + avgPrice.toLocaleString('ar-EG') + ' ج.م',
      '- إجمالي المستخدمين: ' + users.length,
      '- سماسرة/ملاك: ' + brokers.length,
      '- موثقون: ' + verified.length + ' | محظورون: ' + blocked.length,
      '',
      '📍 المناطق الأكثر إعلانات:',
      Object.values(byRegion).sort((a, b) => b.count - a.count).slice(0, 8).map((r) => '- ' + r.display + ': ' + r.count + ' إعلان').join('\n'),
      '',
      '⚙️ الإعدادات:',
      '- سعر التمييز: ' + (settings.featuredPrice || 50) + ' ج.م',
      '- سعر التوثيق: ' + (settings.verifyPrice || 100) + ' ج.م',
      '- رقم فودافون كاش: ' + (settings.vodafoneNum || '—'),
      '',
      '⏳ الإعلانات قيد المراجعة (' + pending.length + '):',
      pendingLines.join('\n') || 'لا يوجد',
      '',
      '✅ الإعلانات المنشورة (' + approved.length + '):',
      approvedLines.join('\n') || 'لا يوجد',
      '',
      '👥 المستخدمون (' + users.length + '):',
      usersLines.join('\n') || 'لا يوجد',
    ].join('\n');
  } catch (e: any) {
    return 'تعذر جلب البيانات: ' + e.message;
  }
}

/* ── حفظ الإعدادات مباشرة (زي saveSettings_direct في الأصل) ── */
function saveSettingsDirect(s: any) {
  try {
    localStorage.setItem('fares_settings_cache', JSON.stringify(s));
    db.collection('settings').doc('app').set(s).catch((e: any) => console.warn('saveSettingsToSB:', e?.message));
  } catch (e) {}
}

/* ── تنفيذ أوامر الـ AI ── */
async function _adminAIExecuteActions(actionsArr: any[]) {
  if (!Array.isArray(actionsArr) || actionsArr.length === 0) return [];
  const results: string[] = [];
  for (let i = 0; i < actionsArr.length; i++) {
    const action = actionsArr[i] || {};
    const type = action.type || '';
    const id = action.id || '';
    const phone = action.phone || '';
    try {
      if (type === 'approve_ad') {
        await _adminAI_approveAd(id);
        results.push('✅ تم قبول ونشر الإعلان #' + id);
      } else if (type === 'approve_all_pending') {
        const db0: any = loadDB();
        const toApprove = (db0.pending || []).slice();
        let count = 0;
        for (let j = 0; j < toApprove.length; j++) { await _adminAI_approveAd(toApprove[j].id); count++; }
        results.push('✅ تم نشر جميع الإعلانات المعلقة (' + count + ' إعلان)');
      } else if (type === 'reject_ad') {
        await _adminAI_rejectAd(id);
        results.push('🗑️ تم رفض الإعلان #' + id);
      } else if (type === 'delete_ad') {
        await _adminAI_deleteAd(id, action.source || 'approved');
        results.push('🗑️ تم حذف الإعلان #' + id);
      } else if (type === 'delete_all_approved') {
        const db1: any = loadDB();
        const toDelete = (db1.approved || []).slice();
        let dc = 0;
        for (let k = 0; k < toDelete.length; k++) { await _adminAI_deleteAd(toDelete[k].id, 'approved'); dc++; }
        results.push('🗑️ تم حذف جميع الإعلانات المنشورة (' + dc + ')');
      } else if (type === 'feature_ad') {
        _adminAI_featureAd(id, true);
        results.push('⭐ تم تمييز الإعلان #' + id);
      } else if (type === 'unfeature_ad') {
        _adminAI_featureAd(id, false);
        results.push('☆ تم إلغاء تمييز الإعلان #' + id);
      } else if (type === 'feature_all') {
        const db2: any = loadDB();
        let fc = 0;
        (db2.approved || []).forEach((a: any) => { a.featured = true; fc++; });
        saveDB(db2);
        db2.approved.forEach((a: any) => { saveAdToSB(a, 'approved').catch(() => {}); });
        results.push('⭐ تم تمييز جميع الإعلانات (' + fc + ')');
      } else if (type === 'edit_ad') {
        _adminAI_editAd(id, action.fields || {}, action.source || 'approved');
        results.push('✏️ تم تعديل الإعلان #' + id);
      } else if (type === 'block_user') {
        await _adminAI_blockUser(phone, true);
        results.push('🚫 تم حظر المستخدم ' + phone);
      } else if (type === 'unblock_user') {
        await _adminAI_blockUser(phone, false);
        results.push('✅ تم رفع الحظر عن ' + phone);
      } else if (type === 'verify_broker') {
        _adminAI_verifyBroker(phone, true);
        results.push('🏅 تم توثيق الحساب ' + phone);
      } else if (type === 'unverify_broker') {
        _adminAI_verifyBroker(phone, false);
        results.push('☆ تم إلغاء توثيق ' + phone);
      } else if (type === 'delete_user') {
        _adminAI_deleteUser(phone);
        results.push('🗑️ تم حذف المستخدم ' + phone);
      } else if (type === 'block_all_users') {
        const users0: any[] = loadUsers();
        let bc = 0;
        users0.forEach((u) => { if (!u.isAdmin) { u.blocked = true; bc++; } });
        saveUsers(users0);
        users0.forEach((u) => { saveUserToSB(u).catch(() => {}); });
        results.push('🚫 تم حظر جميع المستخدمين (' + bc + ')');
      } else if (type === 'unblock_all_users') {
        const users1: any[] = loadUsers();
        users1.forEach((u) => { u.blocked = false; });
        saveUsers(users1);
        users1.forEach((u) => { saveUserToSB(u).catch(() => {}); });
        results.push('✅ تم رفع الحظر عن جميع المستخدمين (' + users1.length + ')');
      } else if (type === 'update_settings') {
        const s: any = loadSettings();
        if (action.featuredPrice) s.featuredPrice = action.featuredPrice;
        if (action.verifyPrice) s.verifyPrice = action.verifyPrice;
        if (action.vodafoneNum) s.vodafoneNum = action.vodafoneNum;
        if (action.waNumber) s.waNumber = action.waNumber;
        if (action.adminPass) s.adminPass = action.adminPass;
        saveSettingsDirect(s);
        results.push('⚙️ تم تحديث الإعدادات');
      } else {
        results.push('⚠️ أمر غير معروف: ' + type);
      }
    } catch (err: any) {
      results.push('❌ فشل ' + type + ': ' + (err.message || err));
    }
  }
  try { renderAdminPanel(); updateNotifDot(); } catch (e) {}
  try { updateAdminStats(); } catch (e) {}
  return results;
}

/* ── دوال تنفيذ مباشر (بدون فتح واتساب) ── */
async function _adminAI_approveAd(id: string) {
  const dbLocal: any = loadDB();
  const idx = dbLocal.pending.findIndex((a: any) => a.id === id);
  if (idx === -1) throw new Error('إعلان غير موجود: ' + id);
  const ad = dbLocal.pending.splice(idx, 1)[0];
  if (!dbLocal.approved) dbLocal.approved = [];
  dbLocal.approved.unshift(ad);
  saveDB(dbLocal);
  await saveAdToSB(ad, 'approved');
  invalidateDBCache();
  invalidateAssistantAdsCache();
}

async function _adminAI_rejectAd(id: string) {
  const dbLocal: any = loadDB();
  const idx = dbLocal.pending.findIndex((a: any) => a.id === id);
  if (idx !== -1) {
    dbLocal.pending.splice(idx, 1);
    saveDB(dbLocal);
    await deleteAdFromSB(id);
    invalidateDBCache();
    return;
  }
  const idx2 = (dbLocal.approved || []).findIndex((a: any) => a.id === id);
  if (idx2 !== -1) {
    dbLocal.approved.splice(idx2, 1);
    saveDB(dbLocal);
    await deleteAdFromSB(id);
    invalidateDBCache();
    return;
  }
  throw new Error('إعلان غير موجود: ' + id);
}

async function _adminAI_deleteAd(id: string, source: string) {
  const dbLocal: any = loadDB();
  if (source === 'pending') dbLocal.pending = (dbLocal.pending || []).filter((a: any) => a.id !== id);
  else dbLocal.approved = (dbLocal.approved || []).filter((a: any) => a.id !== id);
  saveDB(dbLocal);
  await deleteAdFromSB(id);
  invalidateDBCache();
}

function _adminAI_featureAd(id: string, state: boolean) {
  const dbLocal: any = loadDB();
  const ad = (dbLocal.approved || []).find((a: any) => a.id === id);
  if (!ad) throw new Error('إعلان غير موجود: ' + id);
  ad.featured = state;
  saveDB(dbLocal);
  saveAdToSB(ad, 'approved').catch((e: any) => console.error('_adminAI_featureAd SB:', e?.message));
}

function _adminAI_editAd(id: string, fields: any, source: string) {
  const dbLocal: any = loadDB();
  const list = source === 'pending' ? (dbLocal.pending || []) : (dbLocal.approved || []);
  const ad = list.find((a: any) => a.id === id);
  if (!ad) throw new Error('إعلان غير موجود: ' + id);
  if (fields.ownerName) ad.ownerName = fields.ownerName;
  if (fields.price) ad.price = fields.price;
  if (fields.region) ad.region = fields.region;
  if (fields.desc) ad.desc = fields.desc;
  if (fields.phone) ad.phone = fields.phone;
  if (fields.size) ad.size = fields.size;
  ad.editedAt = new Date().toLocaleString('ar-EG');
  saveDB(dbLocal);
  const adStatus = source === 'pending' ? 'pending' : 'approved';
  saveAdToSB(ad, adStatus).catch((e: any) => console.error('_adminAI_editAd SB:', e?.message));
}

async function _adminAI_blockUser(phone: string, block: boolean) {
  const users: any[] = loadUsers();
  const u = users.find((x) => x.phone === phone);
  if (!u) throw new Error('مستخدم غير موجود: ' + phone);
  u.blocked = block;
  saveUsers(users);
  await saveUserToSB(u);
}

function _adminAI_verifyBroker(phone: string, verify: boolean) {
  const users: any[] = loadUsers();
  const u = users.find((x) => x.phone === phone);
  if (!u) throw new Error('مستخدم غير موجود: ' + phone);
  u.verified = verify;
  saveUsers(users);
  saveUserToSB(u).catch((e: any) => console.error('_adminAI_verifyBroker SB:', e?.message));
}

function _adminAI_deleteUser(phone: string) {
  let users: any[] = loadUsers();
  users = users.filter((u) => u.phone !== phone);
  saveUsers(users);
  (async () => {
    try {
      const snap = await db.collection('users').where('phone', '==', phone).get();
      const batch = db.batch();
      snap.docs.forEach((d) => { batch.delete(d.ref); });
      if (snap.size > 0) await batch.commit();
    } catch (e: any) { console.error('_adminAI_deleteUser Firebase:', e?.message); }
  })();
}

/* ── إرسال رسالة ── */
export async function adminAISend() {
  if (_adminAIThinking) return;
  const input = $('adminai-input') as HTMLTextAreaElement | null;
  if (!input) return;
  const text = (input.value || '').trim();
  if (!text) return;

  input.value = '';
  input.style.height = 'auto';
  _adminAIMessages.push({ role: 'user', text });
  _adminAIAppend('user', text);
  _adminAIThinking = true;
  _adminAIShowTyping();

  try {
    const context = _adminAIGetContext();

    const systemPrompt =
      'أنت مساعد ذكي خاص بـ"فارس" — مدير تطبيق ديار العقاري. لديك صلاحيات كاملة لتنفيذ أي أمر.\n\n' +
      '══ قدراتك ══\n' +
      'يمكنك قبول / رفض / حذف / تعديل الإعلانات، وإدارة المستخدمين والسماسرة، وتغيير الإعدادات.\n\n' +
      '══ ملاحظة مهمة عن الأحياء ══\n' +
      'الحي يُكتب يدوياً من السمسار — قد يكتب نفس الحي بطرق مختلفة (مثل: "العوام" و"العوام " و"الأعوام").\n' +
      'عند الإحصاء أو الفلترة بالمنطقة، اعتبر الأسماء المتشابهة منطقة واحدة. البيانات تحتوي على حقل subRegion للحي.\n\n' +
      '══ قواعد الرد ══\n' +
      'عندما يطلب فارس تنفيذ أمر، ردّ بـ JSON فقط داخل بلوك ```json ``` بهذا الشكل:\n' +
      '{"message":"نص الرد","actions":[{"type":"approve_ad","id":"xxx"}]}\n\n' +
      'أنواع الأوامر المتاحة:\n' +
      'approve_ad / reject_ad / delete_ad(+source) / approve_all_pending / delete_all_approved\n' +
      'feature_ad / unfeature_ad / feature_all / edit_ad(+source,fields)\n' +
      'block_user / unblock_user / block_all_users / unblock_all_users\n' +
      'verify_broker / unverify_broker / delete_user\n' +
      'update_settings(featuredPrice,verifyPrice,vodafoneNum,waNumber,adminPass)\n\n' +
      'قواعد مهمة:\n' +
      '- لو السؤال استعلام فقط → ردّ بنص عادي بدون JSON\n' +
      '- لو في أوامر → ردّ بـ JSON فقط، actions يكون array\n' +
      '- الـ id موجود في البيانات أمام كل إعلان\n' +
      '- source: "pending" للمعلقة أو "approved" للمنشورة\n' +
      '- تكلم بالعامية المصرية الودودة في حقل message\n\n' +
      'بيانات التطبيق:\n\n' + context;

    const messages: { role: string; content: string }[] = [{ role: 'system', content: systemPrompt }];
    const start = Math.max(0, _adminAIMessages.length - 10);
    for (let i = start; i < _adminAIMessages.length; i++) {
      const m = _adminAIMessages[i];
      if (messages.length > 1 && messages[messages.length - 1].role === (m.role === 'user' ? 'user' : 'assistant')) continue;
      messages.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text });
    }
    if (messages[messages.length - 1].role !== 'user') messages.push({ role: 'user', content: text });

    const resp = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-AI-Mode': 'admin',
        'X-Push-Secret': getPushSecret(),
        'HTTP-Referer': window.location.href,
        'X-Title': 'Diar Admin AI',
      },
      body: JSON.stringify({ model: 'openai/gpt-4o-mini', messages, temperature: 0.3, max_tokens: 1500 }),
    });

    if (!resp.ok) {
      let errData: any = {};
      try { errData = await resp.json(); } catch (e) {}
      throw new Error((errData.error && errData.error.message) || 'HTTP ' + resp.status);
    }

    const data = await resp.json();
    const rawReply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';

    _adminAIHideTyping();

    const jsonMatch = rawReply.match(/```json\s*([\s\S]*?)```/i) || rawReply.match(/^(\s*\{[\s\S]*\}\s*)$/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(((jsonMatch as any)[1] || (jsonMatch as any)[0]).trim());
        const actions = parsed.actions || [];
        const replyMsg = parsed.message || '';
        if (actions.length > 0) {
          const execDiv = _adminAIAppendExecuting(actions.length);
          const execResults = await _adminAIExecuteActions(actions);
          if (execDiv && execDiv.parentNode) execDiv.parentNode.removeChild(execDiv);
          const resultText = (replyMsg ? replyMsg + '\n\n' : '') +
            '⚡ تم تنفيذ ' + execResults.length + ' عملية:\n' +
            execResults.map((r) => '• ' + r).join('\n');
          _adminAIMessages.push({ role: 'assistant', text: resultText });
          _adminAIAppend('assistant', resultText);
        } else {
          const onlyMsg = replyMsg || rawReply;
          _adminAIMessages.push({ role: 'assistant', text: onlyMsg });
          _adminAIAppend('assistant', onlyMsg);
        }
      } catch (parseErr) {
        _adminAIMessages.push({ role: 'assistant', text: rawReply });
        _adminAIAppend('assistant', rawReply);
      }
    } else {
      _adminAIMessages.push({ role: 'assistant', text: rawReply });
      _adminAIAppend('assistant', rawReply);
    }
  } catch (err: any) {
    _adminAIHideTyping();
    const errMsg = '❌ خطأ: ' + (err.message || 'تحقق من الإنترنت');
    _adminAIMessages.push({ role: 'assistant', text: errMsg });
    _adminAIAppend('assistant', errMsg, true);
  } finally {
    _adminAIThinking = false;
  }
}

function _adminAIAppendExecuting(count: number) {
  const list = $('adminai-messages');
  if (!list) return null;
  const div = document.createElement('div');
  div.className = 'adminai-msg adminai-msg-assistant';
  div.innerHTML =
    '<div class="adminai-msg-avatar">⚡</div>' +
    '<div class="adminai-bubble" style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border:1.5px solid #fcd34d;color:#92400e">' +
    '⏳ جاري تنفيذ ' + count + ' عملية...' +
    '</div>';
  list.appendChild(div);
  const body = $('adminai-body');
  if (body) body.scrollTop = body.scrollHeight;
  return div;
}

function _adminAIAppend(role: string, text: string, isError?: boolean) {
  const list = $('adminai-messages');
  if (!list) return;
  const div = document.createElement('div');
  div.className = 'adminai-msg adminai-msg-' + role + (isError ? ' adminai-msg-error' : '');
  const formatted = role === 'user' ? _aiEscapeHtml(text) : _aiFormatText(text);
  const bubble = '<div class="adminai-bubble">' + formatted + '</div>';
  div.innerHTML = role === 'assistant' ? '<div class="adminai-msg-avatar">🤖</div>' + bubble : bubble;
  list.appendChild(div);
  const body = $('adminai-body');
  if (body) setTimeout(() => { body.scrollTop = body.scrollHeight; }, 50);
}

function _adminAIShowTyping() {
  const list = $('adminai-messages');
  if (!list) return;
  const old = $('adminai-typing');
  if (old) old.remove();
  const div = document.createElement('div');
  div.id = 'adminai-typing';
  div.className = 'adminai-msg adminai-msg-assistant';
  div.innerHTML = '<div class="adminai-msg-avatar">🤖</div><div class="adminai-bubble adminai-typing-bubble"><span></span><span></span><span></span></div>';
  list.appendChild(div);
  const body = $('adminai-body');
  if (body) body.scrollTop = body.scrollHeight;
}

function _adminAIHideTyping() {
  const el = $('adminai-typing');
  if (el) el.remove();
}

export function adminAIClear() {
  _adminAIMessages = [];
  const list = $('adminai-messages');
  if (list) list.innerHTML = '';
  _adminAIWelcome();
}
