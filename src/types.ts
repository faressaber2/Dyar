export type ScreenId =
  | 'home' | 'success' | 'myads' | 'tourist' | 'resident' | 'listings'
  | 'add' | 'register' | 'broker-account' | 'account' | 'favs';

export interface Ad {
  id: string;
  propType?: string;        // apt | house | chalet | land | shop
  dealType?: string;        // sale | rent
  rentType?: string;
  region?: string;
  subRegion?: string;
  compoundName?: string;
  price?: number | string;
  size?: number | string;
  aptArea?: number | string;
  nearSea?: string;
  chaletPool?: string;
  finishVal?: string;
  aptFurnish?: string;
  aptPayment?: string;
  shopPayment?: string;
  desc?: string;
  ownerName?: string;
  phone?: string;
  adCode?: string;
  images?: string[];
  photos?: string[];
  approved?: boolean;
  featured?: boolean;
  created_at?: string;
  views?: number;
  [key: string]: any;
}

export interface AppUser {
  phone: string;
  name?: string;
  isAdmin?: boolean;
  isSubAdmin?: boolean;
  adminPermissions?: string[];
  accountType?: string;     // owner | broker | user
  [key: string]: any;
}

export interface BrokerProfile {
  phone?: string;
  linkedPhone?: string;
  name?: string;
  photo?: string;
  bio?: string;
  [key: string]: any;
}

export interface ConfirmOptions {
  icon?: string;
  title?: string;
  msg?: string;
  okText?: string;
  cancelText?: string;
  okColor?: string;
}

export interface ToastMsg { id: number; text: string; }
