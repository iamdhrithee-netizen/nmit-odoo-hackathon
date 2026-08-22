/* ============================================================
   MODAL — popup dialog (used for details, confirmations, forms)
   Usage:
     <Modal open={isOpen} onClose={close} title="Reject request"
            footer={<><Button variant="secondary">Cancel</Button>
                         <Button variant="danger">Reject</Button></>}>
       ...body content...
     </Modal>
   Closes on: X button, Cancel, clicking the dark backdrop, or Escape key.
   ============================================================ */

import { useEffect } from 'react';
import { CloseIcon } from './Icons';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide = false,
}) {
  // Close when the Escape key is pressed
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal${wide ? ' modal-lg' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="modal-header">
          <div>
            <h3 className="modal-title">{title}</h3>
            {subtitle && <p className="modal-sub">{subtitle}</p>}
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close dialog">
            <CloseIcon size={16} />
          </button>
        </header>

        <div className="modal-body">{children}</div>

        {footer && <footer className="modal-footer">{footer}</footer>}
      </div>
    </div>
  );
}