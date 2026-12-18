import { useEffect } from 'react';
import LegacyBlock from './LegacyBlock';
import { registerGlobals } from '../legacy/bridge';
import { useApp } from '../context/AppContext';
import { AI_FAB_HTML, AI_PANEL_HTML, AI_WELCOME_HTML } from '../screens/generated/legacy-blocks';
import {
  initAssistant, aiOnLogin, aiOnLogout, toggleAIChat, closeAIChat,
  aiQuickAsk, aiClearChat, aiSendMessage, _aiResizeInput, _aiHandleKey,
} from '../lib/assistant';
import { adminAISend, adminAIClear } from '../lib/adminAI';

/* المساعد الذكي — الـ markup أصلي بالحرف، والدوال منقولة من ai-assistant.js */
export default function Assistant() {
  const { user, openPropModal } = useApp();

  useEffect(() => {
    initAssistant({
      user: () => (user ? { phone: (user as any).phone, isAdmin: (user as any).isAdmin } : null),
      openPropModal,
    });
  }, [user, openPropModal]);

  useEffect(() => {
    registerGlobals({
      toggleAIChat, closeAIChat, aiQuickAsk, aiClearChat, aiSendMessage,
      _aiResizeInput, _aiHandleKey,
    });
    registerGlobals({
      adminAISend: adminAISend as any,
      adminAIClear: adminAIClear as any,
    });
    const input = document.getElementById('ai-input') as HTMLTextAreaElement | null;
    if (input) {
      input.addEventListener('keydown', _aiHandleKey);
      input.addEventListener('input', _aiResizeInput);
    }
    /* onclick المضمّن في بطاقة العقار (الكتلة الأصلية بتستخدم onclick نصي) */
    const onClick = (e: any) => {
      const card = e.target && e.target.closest ? e.target.closest('[data-ai-prop]') : null;
      if (!card) return;
      e.preventDefault();
      import('../lib/assistant').then((m) => m._aiOpenPropFromCard(card.getAttribute('data-ai-prop')));
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      if (input) {
        input.removeEventListener('keydown', _aiHandleKey);
        input.removeEventListener('input', _aiResizeInput);
      }
    };
  }, []);

  /* ربط المساعد بالحساب: دخول → FAB + تاريخ المحادثة، خروج → إخفاء ومسح */
  useEffect(() => {
    const phone = user && (user as any).phone;
    if (phone) aiOnLogin(String(phone));
    else aiOnLogout();
  }, [user]);

  return (
    <>
      <LegacyBlock html={AI_FAB_HTML} />
      <LegacyBlock html={AI_PANEL_HTML} />
      <LegacyBlock html={AI_WELCOME_HTML} />
    </>
  );
}
