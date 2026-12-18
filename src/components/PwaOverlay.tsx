import { useEffect } from 'react';
import LegacyBlock from './LegacyBlock';
import { registerGlobals } from '../legacy/bridge';
import { PWA_OVERLAY_HTML } from '../screens/generated/legacy-blocks';
import {
  initPWAInstallCapture, _pwaClose, installPWAFromOverlay,
  showIOSInstructions, showInstallSuccessScreen, _showBrokerInstallRequired, showLoginAfterPWA,
} from '../lib/pwa';

/* أوفرلاي تثبيت PWA — الكتلة الأصلية + دوال app.js */
export default function PwaOverlay() {
  useEffect(() => {
    registerGlobals({
      _pwaClose, installPWAFromOverlay, showIOSInstructions,
      showInstallSuccessScreen, _showBrokerInstallRequired, showLoginAfterPWA,
    });
    initPWAInstallCapture();
  }, []);
  return <LegacyBlock html={PWA_OVERLAY_HTML} />;
}
