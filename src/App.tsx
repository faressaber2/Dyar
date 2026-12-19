import { lazy, Suspense } from 'react';
import { useApp } from './context/AppContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import ConfirmModal from './components/ConfirmModal';
import OtpOverlay from './screens/generated/OtpOverlay';
import SHome from './screens/generated/SHome';
import PropModal from './components/PropModal';
import DiyarSheet from './components/DiyarSheet';
import BrokerAdsMarkup from './screens/generated/BrokerAdsMarkup';
import RateBrokerMarkup from './screens/generated/RateBrokerMarkup';
import LegacyBlock from './components/LegacyBlock';
import Assistant from './components/Assistant';
import PwaOverlay from './components/PwaOverlay';
import { VERIFY_CARD_HTML, EDIT_OVERLAY_HTML, PAY_OVERLAY_HTML, PREVIEW_OVERLAY_HTML, BROKER_ADS_ADMIN_HTML, ADMIN_OVERLAY_HTML } from './screens/generated/legacy-blocks';

const SSuccess = lazy(() => import('./screens/generated/SSuccess'));
const MyAdsScreen = lazy(() => import('./screens/MyAdsScreen'));
const STourist = lazy(() => import('./screens/generated/STourist'));
const SResident = lazy(() => import('./screens/generated/SResident'));
const ListingsScreen = lazy(() => import('./screens/ListingsScreen'));
const SAdd = lazy(() => import('./screens/generated/SAdd'));
const SRegister = lazy(() => import('./screens/generated/SRegister'));
const SBrokerAccount = lazy(() => import('./screens/generated/SBrokerAccount'));
const SAccount = lazy(() => import('./screens/generated/SAccount'));
const FavsScreen = lazy(() => import('./screens/FavsScreen'));

export default function App() {
  const { screen, loginOpen, toastText, toastShow } = useApp();

  return (
    <>
      <Header visible={screen === 'home'} />

      <div className="wrap">
        <Suspense fallback={null}>
        <SHome active={screen === 'home'} />
        <SSuccess active={screen === 'success'} />
        <MyAdsScreen active={screen === 'myads'} />
        <STourist active={screen === 'tourist'} />
        <SResident active={screen === 'resident'} />
        <ListingsScreen active={screen === 'listings'} />
        <SAdd active={screen === 'add'} />
        <SRegister active={screen === 'register'} />
        <SBrokerAccount active={screen === 'broker-account'} />
        <SAccount active={screen === 'account'} />
        <FavsScreen active={screen === 'favs'} />
        </Suspense>
      </div>

      <BottomNav />
      <Toast text={toastText} show={toastShow} />
      <OtpOverlay visible={loginOpen} />
      <ConfirmModal />
      <PropModal />
      <DiyarSheet />
      <BrokerAdsMarkup />
      <RateBrokerMarkup />

      {/* كتل markup أصلية (نفس legacy/index.html) */}
      <LegacyBlock html={VERIFY_CARD_HTML} />
      <LegacyBlock html={EDIT_OVERLAY_HTML} />
      <LegacyBlock html={PAY_OVERLAY_HTML} />
      <LegacyBlock html={PREVIEW_OVERLAY_HTML} />
      {/* حاوية التوست الذكي — موجودة في index.html الأصلي بنفس المكان */}
      <div className="smart-toast" id="smart-toast-container" />
      <LegacyBlock html={BROKER_ADS_ADMIN_HTML} />
      {/* زر الأدمن العائم — نفس ماركب الأصل في legacy/index.html سطر 1245 */}
      <button className="admin-fab" id="admin-fab" onClick={() => (window as any).openAdmin && (window as any).openAdmin()}>
        ⚙️
        <span className="notif-dot hidden" id="notif-dot">0</span>
      </button>
      <LegacyBlock html={ADMIN_OVERLAY_HTML} />

      {/* المساعد الذكي */}
      <Assistant />
      <PwaOverlay />
    </>
  );
}
