import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

/* الشريط السفلي — نفس عناصر وأصناف التطبيق الأصلي (renderBottomNav في app.js) */
export default function BottomNav() {
  const { screen, go, isAdmin, isBroker, setAdminOpen, user } = useApp();
  const [tapped, setTapped] = useState<string | null>(null);
  const [ind, setInd] = useState<{ x: number; ready: boolean }>({ x: 0, ready: false });
  const navRef = useRef<HTMLDivElement | null>(null);

  /* ارتفاع الشريط بيتقاس ويتحط في --nav-h — شاشة النجاح بتاخد المساحة فوقه بالظبط */
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const apply = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--nav-h', h + 'px');
    };
    apply();
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', apply);
    return () => {
      window.removeEventListener('resize', apply);
      window.removeEventListener('orientationchange', apply);
    };
  }, []);

  const navMap = isAdmin
    ? [
        { id: 'admin-panel', icon: '🛠️', label: 'لوحة التحكم' },
        { id: 'tourist', icon: '⛱️', label: 'مصيف' },
        { id: 'resident', icon: '🏡', label: 'تمليك' },
        { id: 'favs', icon: '❤️', label: 'المفضلة' },
        { id: 'account', icon: '👤', label: 'حسابي' },
      ]
    : isBroker
    ? [
        { id: 'home', icon: '🏠', label: 'الرئيسية' },
        { id: 'myads', icon: '📋', label: 'إعلاناتي' },
        { id: 'add', icon: '➕', label: 'أضف عقار' },
        { id: 'browse', icon: '🔍', label: 'تصفح' },
        { id: 'account', icon: '👤', label: 'حسابي' },
      ]
    : [
        { id: 'home', icon: '🏠', label: 'الرئيسية' },
        { id: 'tourist', icon: '⛱️', label: 'مصيف' },
        { id: 'resident', icon: '🏡', label: 'تمليك' },
        { id: 'favs', icon: '❤️', label: 'المفضلة' },
        { id: 'account', icon: '👤', label: 'حسابي' },
      ];

  let activeId: string = screen === 'broker-account' ? 'account' : String(screen);
  if (isAdmin && screen === 'home') activeId = 'home';

  /* مؤشر ذهبي واحد بيتحرك بين التابات بدل شريط ثابت في كل تاب */
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const a = el.querySelector('.nav-item.active') as HTMLElement | null;
    if (!a) { setInd({ x: 0, ready: false }); return; }
    setInd({ x: a.offsetLeft + (a.offsetWidth - 24) / 2, ready: true });
  }, [activeId, isAdmin, isBroker, user]);

  function tap(id: string) {
    setTapped(id);
    setTimeout(() => setTapped(null), 260);
    if (id === 'admin-panel') { setAdminOpen(true); return; }
    if (id === 'browse') { go('tourist'); return; }
    go(id);
  }

  return (
    <div className={'bottom-nav' + (ind.ready ? ' has-indicator' : '')} id="bottom-nav" ref={navRef}>
      {ind.ready && <span className="nav-indicator" style={{ transform: `translateX(${ind.x}px)` }} />}
      {navMap.map((it) => (
        <button
          key={it.id}
          className={'nav-item' + (activeId === it.id ? ' active' : '') + (tapped === it.id ? ' tapped' : '')}
          data-screen={it.id}
          onClick={() => tap(it.id)}
        >
          <span className="nicon">{it.icon}</span>{it.label}
        </button>
      ))}
    </div>
  );
}
