/* أدوات DOM صغيرة — نفس أسلوب app.js الأصلي (كل الشاشات بتشتغل بالـ id) */
export const el = (id: string): any => document.getElementById(id);

export function val(id: string): string {
  const e = el(id);
  return e && typeof e.value === 'string' ? e.value.trim() : '';
}
export function setText(id: string, s: string) { const e = el(id); if (e) e.textContent = s; }
export function setHtml(id: string, s: string) { const e = el(id); if (e) e.innerHTML = s; }
export function show(id: string, on: boolean, display = 'block') { const e = el(id); if (e) e.style.display = on ? display : 'none'; }
export function toggleCls(id: string, cls: string, state: boolean) { const e = el(id); if (e) e.classList.toggle(cls, state); }

let lockCount = 0;
export function lockScroll() { lockCount++; document.body.style.overflow = 'hidden'; }
export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (!lockCount) document.body.style.overflow = '';
}
