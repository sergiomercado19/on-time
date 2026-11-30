import { Modal } from '../Modal/Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="confirm-title">
      <div className="modal__body">
        <h1 id="confirm-title" className="modal__title">
          {title}
        </h1>
        <p className="modal__text">{message}</p>
        <div className="modal__actions">
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onClose} data-autofocus>
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}
