import { useRef } from 'react';
import { useApp } from '../context/AppContext';

/* هيدر الصفحة الرئيسية — نفس markup وكلاسات index.html الأصلي */
export default function Header({ visible }: { visible: boolean }) {
  const { setAdminOpen, toast } = useApp();
  const taps = useRef(0);
  const timer = useRef<any>(null);

  /* ٥ ضغطات سريعة على الهيدر = فتح لوحة الأدمن (نفس سلوك التطبيق الأصلي) */
  function onTap() {
    taps.current += 1;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { taps.current = 0; }, 1500);
    if (taps.current >= 5) {
      taps.current = 0;
      setAdminOpen(true);
      toast('🛠️ لوحة التحكم');
    }
  }

  if (!visible) return null;
  return (
    <div className="header" id="header-tap" onClick={onTap}>
      <div className="header-inner">
        <div className="badge">🏖️ مرسى مطروح — ساحل المتوسط</div>
        <div className="h1 diyar-brand">ديار</div>
        <div style={{ width: '60px', height: '2px', background: 'linear-gradient(90deg,transparent,#c9a84c,transparent)', margin: '10px auto 8px', borderRadius: '2px' }}></div>
        <div className="hsub">منصتك الأولى للعقارات على ساحل البحر الأبيض</div>
        <div className="pill" id="sea-condition-pill">
          <span className="dot" id="sea-dot"></span>
          <span id="sea-condition-text">🌊 جاري تحميل حالة البحر...</span>
        </div>
      </div>
      <svg viewBox="0 0 1200 55" preserveAspectRatio="none" style={{ display: 'block', marginBottom: '-2px' }}>
        <path fill="#f0f7ff" d="M0,28 C200,56 400,0 600,28 C800,56 1000,0 1200,28 L1200,55 L0,55 Z" />
      </svg>
    </div>
  );
}
