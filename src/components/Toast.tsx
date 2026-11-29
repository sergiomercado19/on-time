import './Toast.css';

export interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

/** Always-mounted live region; shown/hidden with opacity so screen readers still announce it. */
export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div className="toast" data-visible={toast ? '' : undefined} role="status">
      {toast && (
        <span className="toast__inner" key={toast.id}>
          <span>{toast.text}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                toast.onAction?.();
                onDismiss();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
        </span>
      )}
    </div>
  );
}
