/* زر الرجوع — مصدر حقيقة واحد: القرار بيتاخد من حالة التطبيق نفسها (snapshot)،
   مفيش أي وحدة بتدفع أو بتشيل History لوحدها.

   - registerSnapshot(fn): AppContext بيسجّل دالة بترجع الطبقات المفتوحة بترتيبها (الأحدث آخر).
   - syncOverlays(): بتتنادى من useEffect واحد لما حالة الطبقات تتغيّر، وهي اللي بتدفع/بتشيل الـ entries.
   - popstate: لو فيه طبقات مفتوحة → نقفل العليا. لو مفيش → بنسيب الشاشة زي ما هي (مفيش blanking). */

type OpenOverlay = { name: string; close: () => void };

let snapshot: () => OpenOverlay[] = () => [];
let pushed = 0;
let closingFromUI = false;
let installed = false;
let screenSetter: ((name: string) => void) | null = null;

export function registerScreenSetter(fn: (name: string) => void) { screenSetter = fn; }

/* كل انتقال شاشة entry — فالرجوع بيرجع للشاشة اللي قبلها */
export function pushScreen(name: string) {
  try { window.history.pushState({ __diyarScreen: name }, ''); } catch (e) {}
}

export function registerSnapshot(fn: () => OpenOverlay[]) { snapshot = fn; }

/* يزامن عدد entries التاريخ مع عدد الطبقات المفتوحة */
export function syncOverlays() {
  const open = snapshot();
  const want = open.length;
  if (want > pushed) {
    while (pushed < want) {
      const name = open[pushed].name;
      try { window.history.pushState({ __diyarOverlay: name }, ''); } catch (e) {}
      pushed++;
    }
  } else if (want < pushed) {
    const diff = pushed - want;
    pushed = want;
    closingFromUI = true;
    try { window.history.go(-diff); } catch (e) { closingFromUI = false; }
  }
}

function onPop(event: PopStateEvent) {
  if (closingFromUI) { closingFromUI = false; return; }
  const open = snapshot();
  if (open.length) {
    const top = open[open.length - 1];
    pushed = Math.max(0, pushed - 1);
    try { top.close(); } catch (e) { console.error('[back] close failed', top.name, e); }
    return;
  }
  /* مفيش طبقات: لو الـ entry بيقول شاشة، نرجع لها. لو مالوش، منعملش حاجة (مفيش blanking) */
  const st: any = (event && event.state) || {};
  if (st && st.__diyarScreen && screenSetter) {
    try { screenSetter(String(st.__diyarScreen)); } catch (e) {}
  }
}

export function installBackHandler() {
  if (installed) return;
  installed = true;
  /* الـ entry الحالي بيبقى بتاعنا، فالرجوع الأول مش بيخرج من التطبيق */
  try {
    if (!(window.history.state || {}).__diyarScreen) {
      window.history.replaceState({ __diyarScreen: 'home' }, '');
    }
  } catch (e) {}
  window.addEventListener('popstate', onPop);
}

export function overlayDepth(): number { return pushed; }
