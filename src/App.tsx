import { useApp } from './context/AppContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import ConfirmModal from './components/ConfirmModal';
import OtpOverlay from './screens/generated/OtpOverlay';
import SHome from './screens/generated/SHome';
import SSuccess from './screens/generated/SSuccess';
import MyAdsScreen from './screens/MyAdsScreen';
import STourist from './screens/generated/STourist';
import SResident from './screens/generated/SResident';
import ListingsScreen from './screens/ListingsScreen';
import SAdd from './screens/generated/SAdd';
import SRegister from './screens/generated/SRegister';
import SBrokerAccount from './screens/generated/SBrokerAccount';
import SAccount from './screens/generated/SAccount';
import FavsScreen from './screens/FavsScreen';
import PropModalMarkup from './screens/generated/PropModalMarkup';
import SheetMarkup from './screens/generated/SheetMarkup';
import BrokerAdsMarkup from './screens/generated/BrokerAdsMarkup';
import RateBrokerMarkup from './screens/generated/RateBrokerMarkup';

export default function App() {
  const { screen, loginOpen, toastText, toastShow } = useApp();

  return (
    <>
      <Header visible={screen === 'home'} />

      <div className="wrap">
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
      </div>

      <BottomNav />
      <Toast text={toastText} show={toastShow} />
      <OtpOverlay visible={loginOpen} />
      <ConfirmModal />
      <PropModalMarkup />
      <SheetMarkup />
      <BrokerAdsMarkup />
      <RateBrokerMarkup />
    </>
  );
}
