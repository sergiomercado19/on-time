import { useEffect, useRef, type ReactNode } from 'react';
import './Modal.css';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  variant?: 'center' | 'sheet' | 'fullscreen';
  children: ReactNode;
}

const supportsClosedBy = typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

/** Native modal <dialog>: the browser handles focus containment, Esc/back gesture and focus return. */
export function Modal({ open, onClose, labelledBy, variant = 'center', children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // The <dialog> persists between openings and keeps its scroll offset. A closed dialog isn't
      // rendered, so it can't be scrolled then; reset here so every close (Done, Esc, back, outside
      // tap) leads to a fresh, top-scrolled panel next time.
      dialog.scrollTop = 0;
      // React's autoFocus calls focus() before showModal; focus the marked control once the dialog is open.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || supportsClosedBy) return;
    // Light-dismiss fallback for browsers without `closedby` (Safari): press and release outside the box.
    const outside = (e: PointerEvent) => {
      // Events from a nested dialog (e.g. a confirm step) bubble here too; they aren't outside clicks.
      if ((e.target as Element).closest('dialog') !== dialog) return false;
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const down = (e: PointerEvent) => (pressedOutside = outside(e));
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', down);
    dialog.addEventListener('pointerup', up);
    return () => {
      dialog.removeEventListener('pointerdown', down);
      dialog.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`modal modal--${variant}`}
      aria-labelledby={labelledBy}
      onClose={(e) => {
        // React bubbles a nested dialog's close event to this handler; only react to our own.
        if (e.target === e.currentTarget) onClose();
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {open && children}
    </dialog>
  );
}
