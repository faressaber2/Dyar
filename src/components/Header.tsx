import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

/* هيدر الصفحة الرئيسية — نفس markup وكلاسات index.html الأصلي */
export default function Header({ visible }: { visible: boolean }) {
  const { setAdminOpen, toast } = useApp();
  const taps = useRef(0);
  const timer = useRef<any>(null);
  const [seaText, setSeaText] = useState('🌊 جاري تحميل حالة البحر...');
  const [seaDot, setSeaDot] = useState('');

  /* حالة البحر الحقيقية من Open-Meteo — نفس المصدر والمعادلات، تتحدث كل ١٥ دقيقة */
  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const url = 'https://api.open-meteo.com/v1/forecast?latitude=31.35&longitude=27.23&current=wind_speed_10m,wave_height,weather_code,temperature_2m&wind_speed_unit=ms';
        const res = await fetch(url);
        const data = await res.json();
        const c = data.current || {};
        const waveH = c.wave_height || 0;
        const windSpd = c.wind_speed_10m || 0;
        const temp = Math.round(c.temperature_2m || 0);
        let text: string, color: string;
        if (waveH < 0.5 && windSpd < 5) { text = '🌊 البحر هادئ — مثالي للسباحة 🏊'; color = '#5efa9b'; }
        else if (waveH < 1.0 && windSpd < 8) { text = '🌊 البحر خفيف — مناسب للسباحة'; color = '#5efa9b'; }
        else if (waveH < 1.5 && windSpd < 12) { text = '🌊 البحر متوسط — السباحة بحذر'; color = '#fbbf24'; }
        else { text = '⚠️ البحر متلاطم — يُنصح بالابتعاد'; color = '#ef4444'; }
        if (!alive) return;
        setSeaText(text + ' · ' + temp + '°');
        setSeaDot(color);
      } catch (e) {
        if (alive) setSeaText('🌊 البحر اليوم: بيانات غير متاحة');
      }
    }
    load();
    const id = setInterval(load, 15 * 60 * 1000);
    return () => { alive = false; clearInterval(id); };
  }, []);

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
          <span className="dot" id="sea-dot" style={seaDot ? { background: seaDot } : undefined}></span>
          <span id="sea-condition-text">{seaText}</span>
        </div>
      </div>
      <svg viewBox="0 0 1200 55" preserveAspectRatio="none" style={{ display: 'block', marginBottom: '-2px' }}>
        <path fill="#f0f7ff" d="M0,28 C200,56 400,0 600,28 C800,56 1000,0 1200,28 L1200,55 L0,55 Z" />
      </svg>
    </div>
  );
}
