/* ════════ لوحة الأدمن: تبويب الحسابات الفرعية ════════
   منقول من app.js: _ALL_PERMISSIONS (8661)، renderSubAdminsPanel (8705)، _doRenderSubAdmins (8728)،
   _saToggleAll (8812)، _saTogglePerm (8832)، createSubAdmin (8851)، deleteSubAdmin (8876)،
   editSubAdminPerms (8896). الماركب منقول حرفيًا بالـ inline styles بتاعته — التحويل لـ Tailwind خطوة تانية. */
import { el } from './dom';
import { loadSubAdmins, saveSubAdmins, loadSubAdminsAsync, loadUsers, saveUsers, saveUserToSB } from './storage';
import { escapeHTML } from '../utils/arabic';
import { hashPassword } from '../utils/crypto';
import { requireAdminAuth } from './admin';
import { renderUsersPanel } from './adminUsers';

let deps = {
  toast: (_m: string) => {},
  confirm: (_o: any): Promise<boolean> => Promise.resolve(false),
};
export function configureAdminSubAdmins(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

export const ALL_PERMISSIONS = [
  { key: 'ads_approve', label: '✅ قبول ورفض الإعلانات', icon: '📋' },
  { key: 'ads_delete', label: '🗑️ حذف الإعلانات', icon: '🗑️' },
  { key: 'ads_feature', label: '⭐ تمييز الإعلانات', icon: '⭐' },
  { key: 'users_manage', label: '👥 إدارة المستخدمين', icon: '👥' },
  { key: 'brokers_manage', label: '🏢 إدارة السماسرة', icon: '🏢' },
  { key: 'stats_view', label: '📊 عرض الإحصائيات', icon: '📊' },
  { key: 'settings_edit', label: '⚙️ تعديل الإعدادات', icon: '⚙️' },
];

let saSelectedPerms: string[] = [];
let saAllSelected = false;

export function renderSubAdminsPanel() {
  const holder = el('subadmins-content');
  if (!holder) return;
  /* عرض المحلي فورًا ثم تحديث من Firebase مع مهلة 4 ثوانٍ — نفس الأصل */
  doRenderSubAdmins(loadSubAdmins());
  let fbDone = false;
  setTimeout(() => { if (!fbDone) fbDone = true; }, 4000);
  loadSubAdminsAsync().then((list) => {
    if (fbDone) return;
    fbDone = true;
    doRenderSubAdmins(list);
  }).catch(() => { fbDone = true; });
}

export function doRenderSubAdmins(list: any[]) {
  const holder = el('subadmins-content');
  if (!holder) return;
  let html =
    '<div style="background:linear-gradient(135deg,rgba(201,168,76,.12),rgba(201,168,76,.04));border:2px solid rgba(201,168,76,.3);border-radius:20px;padding:18px;margin-bottom:18px">' +
      '<div style="font-size:14px;font-weight:900;color:#e8d08a;margin-bottom:14px;display:flex;align-items:center;gap:8px"><span style="font-size:20px">🔑</span> إنشاء حساب فرعي جديد</div>' +
      '<div style="margin-bottom:10px">' +
        '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.6);margin-bottom:5px">📱 رقم الهاتف</div>' +
        '<input id="sa-phone" type="tel" placeholder="01xxxxxxxxx" maxlength="11" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.15);border-radius:12px;padding:11px 14px;font-size:14px;font-family:Cairo,sans-serif;color:white;outline:none;direction:ltr;text-align:right" onfocus="this.style.borderColor=\'rgba(201,168,76,.6)\'" onblur="this.style.borderColor=\'rgba(255,255,255,.15)\'">' +
      '</div>' +
      '<div style="margin-bottom:14px">' +
        '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.6);margin-bottom:5px">🔒 كلمة المرور</div>' +
        '<input id="sa-pass" type="password" placeholder="••••••••" maxlength="20" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.15);border-radius:12px;padding:11px 14px;font-size:14px;font-family:Cairo,sans-serif;color:white;outline:none" onfocus="this.style.borderColor=\'rgba(201,168,76,.6)\'" onblur="this.style.borderColor=\'rgba(255,255,255,.15)\'">' +
      '</div>' +
      '<div style="margin-bottom:14px">' +
        '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.6);margin-bottom:8px">🛡️ الصلاحيات</div>' +
        '<div style="background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.12);border-radius:12px;padding:10px">' +
          '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:8px;padding:6px 8px;background:rgba(201,168,76,.12);border-radius:8px" onclick="_saToggleAll()">' +
            '<span id="sa-all-check" style="width:18px;height:18px;background:rgba(201,168,76,.3);border:2px solid rgba(201,168,76,.6);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0"></span>' +
            '<span style="font-size:12px;font-weight:800;color:#e8d08a">👑 جميع صلاحيات الأدمن</span>' +
          '</label>' +
          '<div id="sa-perms-list">' +
            ALL_PERMISSIONS.map((p) =>
              '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;padding:5px 8px;border-radius:8px" onclick="_saTogglePerm(\'' + p.key + '\')">' +
                '<span id="sa-perm-' + p.key + '" style="width:16px;height:16px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0"></span>' +
                '<span style="font-size:12px;color:rgba(255,255,255,.8)">' + p.label + '</span>' +
              '</label>').join('') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<button onclick="createSubAdmin()" style="background:linear-gradient(135deg,#c9a84c,#e8d08a);color:#0a1628;border:none;padding:13px;width:100%;border-radius:14px;font-family:Cairo,sans-serif;font-weight:900;font-size:14px;cursor:pointer;box-shadow:0 4px 16px rgba(201,168,76,.3)">✅ إنشاء الحساب الفرعي</button>' +
    '</div>' +
    '<div class="sec-header"><div class="sec-header-title">🔑 الحسابات الفرعية <span class="sec-badge sec-badge-green">' + list.length + '</span></div></div>';

  if (list.length) {
    html += list.map((sa: any, idx: number) => {
      const permsAll = sa.permissions && (sa.permissions[0] === 'all' || sa.permissions.length === ALL_PERMISSIONS.length);
      const permsLabels = permsAll ? 'جميع الصلاحيات' : (sa.permissions || []).map((k: string) => {
        const p = ALL_PERMISSIONS.find((x) => x.key === k);
        return p ? p.icon : '';
      }).join(' ');
      return '<div style="background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.1);border-radius:16px;padding:14px;margin-bottom:10px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#c9a84c,#e8d08a);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">🔑</div>' +
            '<div>' +
              '<div style="font-size:13px;font-weight:800;color:white">' + escapeHTML(sa.phone) + '</div>' +
              '<div style="font-size:11px;color:rgba(255,255,255,.5);margin-top:2px">' +
                (permsAll ? '<span style="background:rgba(201,168,76,.2);color:#e8d08a;padding:2px 8px;border-radius:50px;font-size:10px;font-weight:700">👑 أدمن كامل</span>' : '<span style="color:rgba(255,255,255,.5);font-size:11px">' + permsLabels + '</span>') +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px">' +
            '<button onclick="editSubAdminPerms(' + idx + ')" style="background:rgba(2,62,138,.6);color:white;border:none;border-radius:8px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">✏️ تعديل</button>' +
            '<button onclick="deleteSubAdmin(\'' + escapeHTML(sa.phone) + '\')" style="background:rgba(220,38,38,.3);color:#fca5a5;border:none;border-radius:8px;padding:7px 12px;font-family:Cairo,sans-serif;font-weight:700;font-size:11px;cursor:pointer">🗑️</button>' +
          '</div>' +
        '</div>' +
        '<div style="margin-top:10px;background:rgba(255,255,255,.04);border-radius:10px;padding:8px 12px">' +
          '<div style="font-size:10px;color:rgba(255,255,255,.4);margin-bottom:4px">الصلاحيات:</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px">' +
            (permsAll
              ? '<span style="background:rgba(201,168,76,.15);color:#e8d08a;border:1px solid rgba(201,168,76,.3);padding:3px 10px;border-radius:50px;font-size:10px;font-weight:700">👑 جميع الصلاحيات</span>'
              : (sa.permissions || []).map((k: string) => {
                  const p = ALL_PERMISSIONS.find((x) => x.key === k);
                  return p ? '<span style="background:rgba(255,255,255,.08);color:rgba(255,255,255,.7);padding:3px 8px;border-radius:50px;font-size:10px">' + p.label + '</span>' : '';
                }).join('')) +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');
  } else {
    html += '<div style="text-align:center;padding:30px 20px;color:rgba(255,255,255,.3)"><div style="font-size:36px;margin-bottom:10px">🔑</div><div style="font-size:13px;font-weight:700">لا توجد حسابات فرعية بعد</div></div>';
  }

  holder.innerHTML = html;
}

export function saToggleAll() {
  saAllSelected = !saAllSelected;
  const allCheck = document.getElementById('sa-all-check');
  if (saAllSelected) {
    saSelectedPerms = ALL_PERMISSIONS.map((p) => p.key);
    if (allCheck) { allCheck.innerHTML = '✓'; allCheck.style.background = 'rgba(201,168,76,.6)'; }
    ALL_PERMISSIONS.forEach((p) => {
      const e = document.getElementById('sa-perm-' + p.key);
      if (e) { e.innerHTML = '✓'; e.style.background = 'rgba(2,62,138,.6)'; }
    });
  } else {
    saSelectedPerms = [];
    if (allCheck) { allCheck.innerHTML = ''; allCheck.style.background = 'rgba(201,168,76,.3)'; }
    ALL_PERMISSIONS.forEach((p) => {
      const e = document.getElementById('sa-perm-' + p.key);
      if (e) { e.innerHTML = ''; e.style.background = 'rgba(255,255,255,.08)'; }
    });
  }
}

export function saTogglePerm(key: string) {
  const idx = saSelectedPerms.indexOf(key);
  const e = document.getElementById('sa-perm-' + key);
  if (idx === -1) {
    saSelectedPerms.push(key);
    if (e) { e.innerHTML = '✓'; e.style.background = 'rgba(2,62,138,.6)'; }
  } else {
    saSelectedPerms.splice(idx, 1);
    if (e) { e.innerHTML = ''; e.style.background = 'rgba(255,255,255,.08)'; }
  }
  const allCheck = document.getElementById('sa-all-check');
  if (saSelectedPerms.length === ALL_PERMISSIONS.length) {
    saAllSelected = true;
    if (allCheck) { allCheck.innerHTML = '✓'; allCheck.style.background = 'rgba(201,168,76,.6)'; }
  } else {
    saAllSelected = false;
    if (allCheck) { allCheck.innerHTML = ''; allCheck.style.background = 'rgba(201,168,76,.3)'; }
  }
}

export async function createSubAdmin() {
  const phone = ((document.getElementById('sa-phone') as HTMLInputElement) || { value: '' }).value.trim();
  const pass = ((document.getElementById('sa-pass') as HTMLInputElement) || { value: '' }).value.trim();
  if (!phone || !/^(010|011|012|015)\d{8}$/.test(phone)) { deps.toast('⚠️ أدخل رقم هاتف صحيح (01xxxxxxxxx)'); return; }
  if (!pass || pass.length < 4) { deps.toast('⚠️ كلمة المرور يجب أن تكون 4 أحرف على الأقل'); return; }
  if (!saSelectedPerms.length) { deps.toast('⚠️ اختر صلاحية واحدة على الأقل أو اختر "جميع الصلاحيات"'); return; }
  const list = loadSubAdmins();
  if (list.find((sa: any) => sa.phone === phone)) { deps.toast('⚠️ هذا الرقم لديه حساب فرعي بالفعل'); return; }
  const hashed = await hashPassword(pass);
  const newSA = {
    phone,
    password: hashed,
    permissions: saAllSelected ? ['all'] : saSelectedPerms.slice(),
    createdAt: new Date().toLocaleString('ar-EG'),
  };
  list.push(newSA);
  saveSubAdmins(list);
  const ph = document.getElementById('sa-phone') as HTMLInputElement; if (ph) ph.value = '';
  const pa = document.getElementById('sa-pass') as HTMLInputElement; if (pa) pa.value = '';
  saSelectedPerms = []; saAllSelected = false;
  doRenderSubAdmins(list);
  deps.toast('✅ تم إنشاء الحساب الفرعي بنجاح');
}

export async function deleteSubAdmin(phone: string) {
  if (!(await requireAdminAuth())) return;
  const ok = await deps.confirm({ icon: '🗑️', title: 'حذف الحساب الفرعي', msg: 'هل تريد حذف الحساب الفرعي:\n' + phone, okText: 'حذف', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)' });
  if (!ok) return;
  const list = loadSubAdmins().filter((sa: any) => sa.phone !== phone);
  saveSubAdmins(list);
  const users = loadUsers();
  const u = users.find((x: any) => x.phone === phone);
  if (u && u.isSubAdmin) {
    u.isSubAdmin = false;
    u.adminPermissions = [];
    saveUsers(users);
    saveUserToSB(u).catch((e: any) => console.error('deleteSubAdmin SB error:', e?.message));
    if (typeof renderUsersPanel === 'function') renderUsersPanel();
  }
  doRenderSubAdmins(list);
  deps.toast('🗑️ تم حذف الحساب الفرعي');
}

export function editSubAdminPerms(idx: number) {
  const list = loadSubAdmins();
  const sa = list[idx];
  if (!sa) return;
  saSelectedPerms = (sa.permissions[0] === 'all') ? ALL_PERMISSIONS.map((p) => p.key) : sa.permissions.slice();
  saAllSelected = sa.permissions[0] === 'all';
  list.splice(idx, 1);
  saveSubAdmins(list);
  const ph = document.getElementById('sa-phone') as HTMLInputElement; if (ph) ph.value = sa.phone;
  const pa = document.getElementById('sa-pass') as HTMLInputElement; if (pa) pa.value = '';
  doRenderSubAdmins(list);
  setTimeout(() => {
    if (saAllSelected) saToggleAll();
    else saSelectedPerms.forEach((k) => saTogglePerm(k));
  }, 80);
  deps.toast('✏️ عدّل الصلاحيات ثم اضغط "إنشاء الحساب الفرعي"');
}
