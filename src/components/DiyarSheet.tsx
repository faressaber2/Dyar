import { useEffect, useState } from 'react';
import SHEET_DATA from '../lib/sheetData.json';
import { act, setOpenSheetHook } from '../legacy/bridge';
import { closeOverlay, openOverlay, registerOverlay } from '../lib/backStack';

type Opt = { val: string; icon: string };
type SheetDef = { title: string; options: Opt[] };

/* الشيت السفلي الموحّد للاختيار — نفس markup وأصناف _openSheet/_pickOption في التطبيق الأصلي */
export default function DiyarSheet() {
  const [open, setOpen] = useState(false);
  const [def, setDef] = useState<SheetDef | null>(null);
  const [current, setCurrent] = useState('');
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    function openSheet(id: string, currentVal: string) {
      const data = (SHEET_DATA as any)[id] as SheetDef | undefined;
      if (!data) return;
      setDef(data);
      setCurrent(currentVal || '');
      setTarget(id);
      setOpen(true);
      openOverlay('sheet');
    }
    setOpenSheetHook(openSheet);
    registerOverlay('sheet', () => { setOpen(false); setTimeout(() => { setTarget(null); setDef(null); }, 300); });
    return () => setOpenSheetHook(null);
  }, []);

  function close() {
    setOpen(false);
    closeOverlay('sheet');
    setTimeout(() => { setTarget(null); setDef(null); }, 300);
  }

  function pick(val: string) {
    if (!target) return;
    // نفس سلوك _pickOption: يحدّث الحقل المخفي والنص الظاهر ثم يغلق الشيت
    const sel = document.getElementById(target) as HTMLInputElement | null;
    if (sel) sel.value = val;
    const disp = document.getElementById(target + '-display');
    if (disp) {
      disp.textContent = val;
      disp.classList.remove('diyar-select-placeholder');
      disp.classList.add('diyar-select-chosen');
    }
    setCurrent(val);
    if (target === 'rentType') act('onRentTypeChange()')();
    if (target === 'region') act('onRegionChange()')();
    setTimeout(close, 180);
  }

  return (
    <>
      <div
        id="diyar-sheet-overlay"
        onClick={close}
        style={{ display: open ? 'block' : 'none', opacity: open ? 1 : 0 }}
      />
      <div id="diyar-sheet" style={{ transform: open ? 'translateY(0)' : 'translateY(100%)' }}>
        <div id="diyar-sheet-title">{def?.title || ''}</div>
        <div id="diyar-sheet-body">
          {def?.options.map((o) => {
            const sel = o.val === current;
            return (
              <div
                key={o.val}
                className={'ds-option' + (sel ? ' ds-selected' : '')}
                data-val={o.val}
                onClick={() => pick(o.val)}
              >
                <div className="ds-left">
                  <span className="ds-icon">{o.icon}</span>
                  <span className="ds-label">{o.val}</span>
                </div>
                <span className="ds-radio">{sel ? <span className="ds-radio-dot"></span> : null}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
