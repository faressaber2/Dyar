import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { FIREBASE_CONFIG } from '../constants';

/* نفس تهيئة التطبيق الأصلي: compat SDK + offline persistence */
const app = firebase.apps.length ? firebase.apps[0] : firebase.initializeApp(FIREBASE_CONFIG);
export const db = firebase.firestore();

/* للاختبار فقط: لو VITE_FIRESTORE_EMULATOR متظبط، اتوجّه للمحاكي المحلي بدل الإنتاج.
   مش بيتفعّل في أي build عادي (المتغير مش موجود). */
const _emulator = (import.meta as any)?.env?.VITE_FIRESTORE_EMULATOR;
if (_emulator) {
  try { (db as any).useEmulator('localhost', Number((import.meta as any)?.env?.VITE_FIRESTORE_EMULATOR) || 8090); } catch (e) { console.warn('emulator:', e); }
}

db.enablePersistence({ synchronizeTabs: true }).catch((err: any) => {
  if (err.code === 'failed-precondition') console.warn('[Firebase] persistence: multiple tabs open');
  else if (err.code === 'unimplemented') console.warn('[Firebase] persistence: not supported');
});

export function fbCol(name: string) { return db.collection(name); }

export async function fbGetDoc(col: string, id: string) {
  const snap = await db.collection(col).doc(id).get();
  if (!snap.exists) return null;
  return Object.assign({ id: snap.id }, snap.data());
}

export async function fbGetAll(col: string, queryFn?: (ref: any) => any) {
  let ref: any = db.collection(col);
  if (queryFn) ref = queryFn(ref);
  const snap = await ref.get();
  return snap.docs.map((d: any) => Object.assign({ id: d.id }, d.data()));
}

export async function fbSet(col: string, id: string, data: any) {
  await db.collection(col).doc(id).set(data, { merge: true });
}

export async function fbDelete(col: string, id: string) {
  await db.collection(col).doc(id).delete();
}

export default app;
