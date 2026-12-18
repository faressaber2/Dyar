/* إعدادات ثابتة — منقولة من app.js (نفس القيم بالظبط) */
export const ADMIN_PHONE = '201040986955';
export const ADMIN_NUMBER = '01040986955';

export const CLOUDINARY_CLOUD_NAME = 'dkq9kctcv';
export const CLOUDINARY_UPLOAD_PRESET = 'fares7877';
export const CLOUDINARY_UPLOAD_URL =
  `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyD2B-k-S5D0Xn8VcLV8kaxeBrHSE7RdCUU',
  authDomain: 'dyar-666ef.firebaseapp.com',
  projectId: 'dyar-666ef',
  storageBucket: 'dyar-666ef.firebasestorage.app',
  messagingSenderId: '630219724285',
  appId: '1:630219724285:web:9d45748ba1319a61c4f594',
  measurementId: 'G-WBVL2Z8SR5',
};

export const ONESIGNAL_APP_ID = '222b457d-01f7-4eb0-b051-1bc36ae92bab';
export const PUSH_ENDPOINT = '/api/push';

export const MAX_IMAGES = 5;

export const PROP_LABELS: Record<string, string> = {
  apt: 'شقة', house: 'بيت', chalet: 'شاليه', land: 'أرض', shop: 'محل',
};

export const REGIONS = [
  'مدينة مطروح', 'علم الروم', 'الساحل الشمالي', 'سيدي عبد الرحمن',
  'مارينا', 'الضبعة', 'النجيلة', 'أخرى',
];

export const LS = {
  currentUser: 'fares_current_user',
  favs: 'fares_favs',
  views: 'fares_views',
  recentlyViewed: 'diyar_recently_viewed',
  adminToken: 'diyar_admin_token',
  pushSecret: 'diar_push_secret',
  theme: 'diyar_theme',
};
