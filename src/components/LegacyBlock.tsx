import { useEffect, useRef } from 'react';

/* كتلة markup أصلية: تتحقن كما هي في DOM (نفس ids و classes و inline onclick).
   الدوال المضمّنة بتلاقي نفسها على window لأن registerGlobals بتسجّلها هناك كمان. */
export default function LegacyBlock({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (root && root.innerHTML !== html) root.innerHTML = html;
  }, [html]);
  return <div ref={ref} style={{ display: 'contents' }} />;
}
