import { useState } from 'react';
import { useApp } from '../context/AppContext';

/* الشريط السفلي — نفس عناصر وأصناف التطبيق الأصلي (renderBottomNav في app.js) */
export default function BottomNav() {
  const { screen, go, isAdmin, isBroker, setAdminOpen, user } = useApp();
  const [tapped, setTapped] = useState<string | null>(null);

  const navMap = isAdmin
    ? [
        { id: 'admin-panel', icon: '🛠️', label: 'لوحة التحكم' },
        { id: 'tourist', icon: '⛱️', label: 'مصيف' },
        { id: 'resident', icon: '🔑', label: 'تمليك' },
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
        { id: 'resident', icon: '🔑', label: 'تمليك' },
        { id: 'favs', icon: '❤️', label: 'المفضلة' },
        { id: 'account', icon: '👤', label: 'حسابي' },
      ];

  let activeId: string = screen === 'broker-account' ? 'account' : String(screen);
  if (isAdmin && screen === 'home') activeId = 'home';

  function tap(id: string) {
    setTapped(id);
    setTimeout(() => setTapped(null), 260);
    if (id === 'admin-panel') { setAdminOpen(true); return; }
    if (id === 'browse') { go('tourist'); return; }
    go(id);
  }

  return (
    <div className="bottom-nav" id="bottom-nav">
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
