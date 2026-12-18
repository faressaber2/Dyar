/* شاشة النجاح — منقول من renderSuccessAdPreview / deletePendingFromSuccess في app.js */
import { setHtml, setText } from './dom';
import { escapeHTML } from '../utils/arabic';
import { PROP_LABEL, PROP_ICON } from './ads';
import { loadDB, saveDB, deleteAdFromSB } from './storage';
import type { Ad } from '../types';

let deps = {
  toast: (_m: string) => {},
  confirm: (_o: any): Promise<boolean> => Promise.resolve(false),
  onDeleted: (_id: string) => {},
};
export function configureSuccess(d: Partial<typeof deps>) { deps = { ...deps, ...d }; }

export function renderSuccessAdPreview(ad: Ad) {
  if (!ad) return;
  const imgHtml = ad.photos && ad.photos.length
    ? '<img class="bp-ad-mini-img" src="' + ad.photos[0] + '">'
    : '<div class="bp-ad-mini-img" style="display:flex;align-items:center;justify-content:center;font-size:24px">' + (PROP_ICON[ad.propType] || '🏠') + '</div>';

  if (ad.adCode && ad.adCode !== '_PENDING_' && !(ad as any)._codeIsTemp) {
    setText('bp-ad-code', '#' + ad.adCode);
  } else {
    setText('bp-ad-code', '⏳ جاري توليد الكود...');
  }

  setHtml('success-ad-preview',
    '<div class="bp-ad-mini">' +
      imgHtml +
      '<div class="bp-ad-mini-body">' +
        '<div class="bp-ad-mini-title">' + (PROP_LABEL[ad.propType] || 'عقار') + ' في ' + escapeHTML(ad.region) + '</div>' +
        '<div class="bp-ad-mini-loc">📍 ' + escapeHTML(ad.region) + ' · 🕐 ' + escapeHTML(ad.submittedAt) + '</div>' +
        '<div class="bp-ad-mini-price">' + Number(ad.price).toLocaleString('ar-EG') + ' ج.م</div>' +
      '</div>' +
      '<button class="bp-ad-mini-del" onclick="deletePendingFromSuccess(\'' + ad.id + '\')" title="حذف الإعلان">🗑️</button>' +
    '</div>');
}

export function showDeletedPlaceholder() {
  setHtml('success-ad-preview',
    '<div class="empty-myads" style="padding:20px"><div class="eico" style="font-size:40px">🗑️</div>' +
    '<div style="font-size:14px;font-weight:700;color:#3d4a5c">تم حذف الإعلان</div></div>');
}

export async function deletePendingFromSuccess(id: string) {
  const ok = await deps.confirm({
    icon: '🗑️', title: 'حذف الإعلان', msg: 'هل تريد حذف هذا الإعلان؟',
    okText: 'حذف', okColor: 'linear-gradient(135deg,#dc2626,#b91c1c)',
  });
  if (!ok) return;
  const db = loadDB();
  db.pending = (db.pending || []).filter((a) => a.id !== id);
  saveDB(db);
  deleteAdFromSB(id).catch(() => {});
  showDeletedPlaceholder();
  deps.onDeleted(id);
  deps.toast('🗑️ تم حذف الإعلان');
}
