/* جسر بين الـ markup المولّد من index.html الأصلي والدوال المنقولة من app.js.
   كل onclick في الـ markup بيتحوّل لـ act('الاستدعاء الأصلي')، والـ act بيدوّر على الدالة:
   1) سجل استدعاءات صريح (registerHandlers) للأشكال المعقّدة.
   2) دالة عامة مسجّلة بالاسم (registerGlobals) لو الاستدعاء كله وسائط حرفية بسيطة.
   أي استدعاء لسه مش متنقل بيظهر في الكونسول وبيتعرض كتنبيه — عشان يفضل ظاهر في تقرير التغطية. */
export type Handler = (e?: any) => any;

const registry: Record<string, Handler> = {};
const globals: Record<string, (...a: any[]) => any> = {};
let openSheetHook: ((id: string, current: string) => void) | null = null;
export function setOpenSheetHook(fn: ((id: string, current: string) => void) | null) { openSheetHook = fn; }
const pending: Record<string, true> = {};
let toastFn: (msg: string) => void = () => {};

export function setToast(fn: (msg: string) => void) { toastFn = fn; }
export function registerHandlers(map: Record<string, Handler>) { Object.assign(registry, map); }
export function registerGlobals(map: Record<string, (...a: any[]) => any>) {
  Object.assign(globals, map);
  /* كتل الـ markup الأصلية (legacy-blocks) فيها onclick مضمّن بينادي الدوال بالاسم،
     فلازم تكون موجودة على window زي التطبيق الأصلي. */
  Object.entries(map).forEach(([k, fn]) => { (window as any)[k] = fn; });
}
export function missingHandlers(): string[] { return Object.keys(pending).sort(); }
export function handlerCount(): number { return Object.keys(registry).length; }

function splitArgs(src: string): string[] {
  const out: string[] = [];
  let cur = '', q: string | null = null, depth = 0;
  for (const ch of src) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    if (ch === ')' || ch === ']' || ch === '}') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function parseLiteral(tok: string, e: any): { ok: boolean; value?: any } {
  if (tok === 'event') return { ok: true, value: e };
  if (tok === 'this') return { ok: true, value: e && e.currentTarget };
  const str = tok.match(/^'([\s\S]*)'$/) || tok.match(/^"([\s\S]*)"$/);
  if (str) return { ok: true, value: str[1].replace(/\\(['"\\])/g, '$1') };
  if (/^-?\d+(\.\d+)?$/.test(tok)) return { ok: true, value: Number(tok) };
  if (tok === 'true') return { ok: true, value: true };
  if (tok === 'false') return { ok: true, value: false };
  if (tok === 'null') return { ok: true, value: null };
  return { ok: false };
}

export function act(src: string): Handler {
  return (e?: any) => {
    const exact = registry[src];
    if (exact) return exact(e);
    const sheet = src.match(/^_openSheet\('([^']+)'\)$/);
    if (sheet && openSheetHook) {
      const id = sheet[1];
      const cur = (document.getElementById(id) as HTMLInputElement | null)?.value || '';
      return openSheetHook(id, cur);
    }
    const m = src.match(/^([A-Za-z_$][\w$]*)\(([\s\S]*)\)$/);
    if (m) {
      const fn = globals[m[1]];
      if (fn) {
        const rawArgs = m[2].trim() ? splitArgs(m[2]) : [];
        const parsed = rawArgs.map((t) => parseLiteral(t, e));
        if (parsed.every((p) => p.ok)) return fn(...parsed.map((p) => p.value));
      }
    }
    if (!pending[src]) { pending[src] = true; console.warn('[diyar] handler not ported yet:', src); }
    toastFn('⏳ ' + src.split('(')[0] + ' — قيد التحويل');
  };
}
