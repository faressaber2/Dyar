/* التوست الذكي — منقول من showSmartToast في app.js: نفس الأنماط ونفس المدة ونفس مكان الحاوية. */
export function showSmartToast(icon: string, title: string, sub?: string, type?: string, duration?: number) {
  const t = type || 'info';
  const dur = duration || 4500;
  const container = document.getElementById('smart-toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'st-item ' + t;
  el.innerHTML = '<div class="st-icon">' + icon + '</div>' +
    '<div class="st-body"><div class="st-title">' + title + '</div></div>' +
    '<button class="st-close" onclick="this.parentElement.remove()">✕</button>';
  container.appendChild(el);
  setTimeout(() => { el.classList.add('show'); }, 50);
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => { if (el.parentElement) el.remove(); }, 400);
  }, dur);
}
