import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/motion.css';
import { AppProvider } from './context/AppContext';
import App from './App';
import { bootPWA } from './lib/pwaBoot';

/* إظهار التطبيق — الأصل بيضيف app-ready في حدث load؛ من غيره الـ CSS بيخفي
   .wrap و #s-register و #s-favs لحد ٤ ثواني (fallback) */
if (document.readyState === 'complete') document.body.classList.add('app-ready');
else window.addEventListener('load', () => document.body.classList.add('app-ready'));

/* تسجيل Service Worker + OneSignal + مراقبة الاتصال (نفس legacy/index.html) */
bootPWA();

// منع النسخ — نفس سلوك التطبيق الأصلي
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('copy', (e) => e.preventDefault());
document.addEventListener('cut', (e) => e.preventDefault());
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && ['c', 'C', 'a', 'A', 'x', 'X', 'u', 'U', 's', 'S'].includes(e.key)) {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') e.preventDefault();
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
