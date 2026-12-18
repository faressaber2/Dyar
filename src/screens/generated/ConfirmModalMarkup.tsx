/* eslint-disable */
/* Generated from legacy/index.html — markup parity. */
import { act } from '../../legacy/bridge';

export default function ConfirmModalMarkup() {
  return (
<div id="confirm-modal-overlay" onClick={(e) => act('_confirmOverlayClick(event)')(e)}>
  <div id="confirm-modal-box">
    <div className="cm-handle"></div>
    <div className="cm-icon-wrap"><span id="confirm-modal-icon"></span></div>
    <div id="confirm-modal-title"></div>
    <div id="confirm-modal-msg"></div>
    <div className="cm-divider"></div>
    <div className="cm-btns">
      <button id="confirm-modal-cancel" onClick={(e) => act('_confirmResolve(false)')(e)}>إلغاء</button>
      <button id="confirm-modal-ok" onClick={(e) => act('_confirmResolve(true)')(e)}></button>
    </div>
  </div>
</div>
  );
}
