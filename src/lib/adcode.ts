/* توليد كود الإعلان الرسمي — منقول من getNextAdCode في app.js (transaction + fallback محلي) */
import { db } from '../services/firebase';

let lock: Promise<any> = Promise.resolve();
const TIMEOUT_MS = 15000;

function withTimeout<T>(p: Promise<T>, ms: number, msg: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(msg)), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

export function formatAdNumber(n: number) { n = parseInt(String(n), 10) || 0; return String(n); }

function localNext() {
  const n = (parseInt(localStorage.getItem('fares_ad_counter') || '0', 10) || 0) + 1;
  try { localStorage.setItem('fares_ad_counter', String(n)); } catch (e) {}
  return formatAdNumber(n);
}

export async function getNextAdCode(): Promise<string> {
  const result = await (lock = lock.then(async () => {
    try {
      const counterRef = db.collection('settings').doc('ad_counter');
      const tx = db.runTransaction(async (t: any) => {
        const doc = await t.get(counterRef);
        const current = doc.exists ? (parseInt(doc.data().value, 10) || 0) : 0;
        const n = current + 1;
        t.set(counterRef, { key: 'ad_counter', value: String(n) }, { merge: true });
        return n;
      });
      const next = await withTimeout(tx as Promise<number>, TIMEOUT_MS, 'انتهت مهلة توليد كود الإعلان');
      try { localStorage.setItem('fares_ad_counter', String(next)); } catch (e) {}
      return formatAdNumber(next);
    } catch (e) {
      return localNext();
    }
  }).catch(() => localNext()));
  return result;
}
