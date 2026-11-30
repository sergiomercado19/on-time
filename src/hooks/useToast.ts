import { useCallback, useEffect, useRef, useState } from 'react';
import type { ToastMessage } from '../components/Toast/Toast';

export function useToast(durationMs = 2200) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const counter = useRef(0);

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback(
    (text: string, action?: { label: string; onAction: () => void }) => {
      window.clearTimeout(timer.current);
      counter.current += 1;
      setToast({ id: counter.current, text, actionLabel: action?.label, onAction: action?.onAction });
      timer.current = window.setTimeout(() => setToast(null), action ? durationMs * 2 : durationMs);
    },
    [durationMs],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { toast, show, dismiss };
}
