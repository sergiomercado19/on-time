import { useEffect, useState } from 'react';
import { currentMinutes } from '../utils/time';

/** Minutes since local midnight, refreshed every `intervalMs` and when the app returns to the foreground. */
export function useNowMinutes(intervalMs = 15_000): number {
  const [now, setNow] = useState(() => currentMinutes());

  useEffect(() => {
    const tick = () => setNow(currentMinutes());
    const id = window.setInterval(tick, intervalMs);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [intervalMs]);

  return now;
}
