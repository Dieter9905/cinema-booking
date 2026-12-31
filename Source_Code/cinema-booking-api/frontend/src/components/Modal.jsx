import { createPortal } from 'react-dom';

export default function Modal({ onClose, small, children }) {
  return createPortal(
    <div className="modal-root" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={`modal-box ${small ? 'modal-sm' : ''}`}>{children}</div>
    </div>,
    document.body,
  );
}

export function ModalHead({ title, onClose }) {
  return (
    <div className="modal-head">
      <h3>{title}</h3>
      <button type="button" className="modal-close" onClick={onClose}>×</button>
    </div>
  );
}
