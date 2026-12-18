/* PASSWORD SECURITY — PBKDF2-SHA256 + ملح عشوائي لكل مستخدم (منقول من app.js) */
const PW_ITER = 150000;
const PW_SALT_BYTES = 16;
const PW_KEY_BYTES = 32;
const PW_PREFIX = 'pbkdf2$';
const PW_LEGACY_SALT = 'diyar_salt_2025';

function bufToHex(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += ('0' + bytes[i].toString(16)).slice(-2);
  return out;
}
function bufToB64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function fromB64(str: string): Uint8Array {
  const bin = atob(String(str || ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pbkdf2Hex(password: string, salt: Uint8Array, iterations: number): Promise<string> {
  if (!window.crypto || !crypto.subtle) throw new Error('crypto_unavailable');
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as any, iterations, hash: 'SHA-256' }, key, PW_KEY_BYTES * 8,
  );
  return bufToHex(bits);
}
async function legacySha256Hex(password: string): Promise<string> {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(String(password) + PW_LEGACY_SALT));
  return bufToHex(buf);
}
function safeEqual(a: string, b: string): boolean {
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a.charCodeAt(i) ^ b.charCodeAt(i));
  return diff === 0;
}
export function isPbkdf2Hash(stored: unknown): boolean {
  return typeof stored === 'string' && stored.indexOf(PW_PREFIX) === 0;
}
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(PW_SALT_BYTES));
  const hex = await pbkdf2Hex(password, salt, PW_ITER);
  return PW_PREFIX + PW_ITER + '$' + bufToB64(salt.buffer as ArrayBuffer) + '$' + hex;
}
export async function verifyPasswordDetailed(input: string, stored: string): Promise<{ ok: boolean; needsUpgrade: boolean }> {
  if (!stored) return { ok: false, needsUpgrade: false };
  const s = String(stored);
  if (isPbkdf2Hash(s)) {
    const parts = s.split('$');
    const iter = parseInt(parts[1], 10) || PW_ITER;
    try {
      const hex = await pbkdf2Hex(input, fromB64(parts[2]), iter);
      return { ok: safeEqual(hex, parts[3]), needsUpgrade: iter < PW_ITER };
    } catch (e) { console.error('verifyPasswordDetailed error:', e); return { ok: false, needsUpgrade: false }; }
  }
  if (/^[a-f0-9]{64}$/i.test(s)) {
    try {
      const old = await legacySha256Hex(input);
      return { ok: safeEqual(old, s.toLowerCase()), needsUpgrade: true };
    } catch (e) { return { ok: false, needsUpgrade: false }; }
  }
  return { ok: String(input) === s, needsUpgrade: true };
}
export async function verifyPassword(input: string, stored: string): Promise<boolean> {
  return !!(await verifyPasswordDetailed(input, stored)).ok;
}
