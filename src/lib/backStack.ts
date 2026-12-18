/* إدارة زر الرجوع في الموبايل — كل طبقة مفتوحة (تفاصيل إعلان، شيت، تأكيد، مساعد، لوحة أدمن…)
   بتدفع History entry، والرجوع بيقفل الطبقة العليا بدل ما يخرج من التطبيق.
   الإغلاق بالـ X بيعمل pop للـ entry نفسه، فالمكدس بيفضل متوازن. */

type Closer = () => void;

const closers: Record<string, Closer> = {};
const stack: string[] = [];
let popping = false;

export function registerOverlay(name: string, close: Closer) {
  closers[name] = close;
}

function stateOf(): string | null {
  try {
    const s = (window.history.state || {}) as any;
    return s && s.__diyarOverlay ? String(s.__diyarOverlay) : null;
  } catch (e) { return null; }
}

/* فتح طبقة: entry جديد لو مش موجودة فوق */
export function openOverlay(name: string) {
  if (stack[stack.length - 1] === name) return;
  if (stack.indexOf(name) !== -1) return;
  stack.push(name);
  try { window.history.pushState({ __diyarOverlay: name }, ''); } catch (e) {}
}

/* قفل طبقة: لو هي اللي فوق نعمل pop، وإلا نشيلها من المكدس بهدوء */
export function closeOverlay(name: string) {
  const i = stack.lastIndexOf(name);
  if (i === -1) return;
  const isTop = i === stack.length - 1;
  stack.splice(i, 1);
  if (isTop && stateOf() === name) {
    popping = true;
    try { window.history.back(); } catch (e) { popping = false; }
  }
}

/* الرجوع: نقفل الطبقة العليا */
function onPop() {
  if (popping) { popping = false; return; }
  const top = stack[stack.length - 1];
  if (!top) return;
  stack.pop();
  const close = closers[top];
  if (close) { try { close(); } catch (e) { console.error('[back] close failed', top, e); } }
}

let installed = false;
export function installBackHandler() {
  if (installed) return;
  installed = true;
  window.addEventListener('popstate', onPop);
}

export function overlayStack(): string[] { return stack.slice(); }
