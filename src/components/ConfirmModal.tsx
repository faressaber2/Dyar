import { useApp } from '../context/AppContext';

/* نفس markup وأصناف مودال التأكيد في index.html الأصلي */
export default function ConfirmModal() {
  const { confirmState, resolveConfirm } = useApp();
  const { open, opts } = confirmState;
  const okColor = opts.okColor || 'linear-gradient(135deg,#dc2626,#b91c1c)';
  const isDanger = !opts.okColor
    || /dc2626|b91c1c|7f1d1d|991b1b/.test(opts.okColor);

  return (
    <div
      id="confirm-modal-overlay"
      style={{ display: open ? 'flex' : 'none' }}
      onClick={(e) => { if (e.target === e.currentTarget) resolveConfirm(false); }}
    >
      <div id="confirm-modal-box" style={{ transform: open ? 'translateY(0)' : 'translateY(100%)' }}>
        <div className="cm-handle"></div>
        <div className={'cm-icon-wrap' + (isDanger ? ' danger' : '')}>
          <span id="confirm-modal-icon">{opts.icon || '⚠️'}</span>
        </div>
        <div id="confirm-modal-title">{opts.title || 'تأكيد؟'}</div>
        <div id="confirm-modal-msg">{opts.msg || ''}</div>
        <div className="cm-divider"></div>
        <div className="cm-btns">
          <button id="confirm-modal-cancel" onClick={() => resolveConfirm(false)}>{opts.cancelText || 'إلغاء'}</button>
          <button
            id="confirm-modal-ok"
            onClick={() => resolveConfirm(true)}
            style={{ background: okColor, boxShadow: isDanger ? '0 4px 18px rgba(220,38,38,.35)' : '0 4px 18px rgba(26,47,94,.35)' }}
          >
            {opts.okText || 'تأكيد'}
          </button>
        </div>
      </div>
    </div>
  );
}
