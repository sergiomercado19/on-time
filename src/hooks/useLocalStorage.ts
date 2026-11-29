import { useEffect, useRef, useState } from 'react';

/**
 * State mirrored to localStorage. `validate` guards against corrupt or
 * outdated payloads; invalid data falls back to `createInitial()`.
 */
export function useLocalStorage<T>(
  key: string,
  createInitial: () => T,
  validate: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (validate(parsed)) return parsed;
      }
    } catch {
      // Unreadable storage (private mode, corrupt JSON) — start fresh.
    }
    return createInitial();
  });

  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    try {
      localStorage.setItem(keyRef.current, JSON.stringify(value));
    } catch {
      // Quota exceeded or storage disabled; the app keeps working in memory.
    }
  }, [value]);

  return [value, setValue] as const;
}
