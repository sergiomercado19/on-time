import { useEffect, useRef, useState } from 'react';

function read<T>(key: string, validate: (value: unknown) => value is T): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (validate(parsed)) return parsed;
    }
  } catch {
    // Unreadable storage (private mode, corrupt JSON) — treat as empty.
  }
  return undefined;
}

/**
 * State mirrored to localStorage. `validate` guards against corrupt or
 * outdated payloads; invalid data falls back to `createInitial()`.
 * Changes made in another window (e.g. the installed PWA and a browser tab)
 * are picked up so neither overwrites the other with stale data.
 */
export function useLocalStorage<T>(
  key: string,
  createInitial: () => T,
  validate: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => read(key, validate) ?? createInitial());

  const keyRef = useRef(key);
  keyRef.current = key;
  const validateRef = useRef(validate);
  validateRef.current = validate;

  useEffect(() => {
    try {
      const serialized = JSON.stringify(value);
      if (localStorage.getItem(keyRef.current) !== serialized) {
        localStorage.setItem(keyRef.current, serialized);
      }
    } catch {
      // Quota exceeded or storage disabled; the app keeps working in memory.
    }
  }, [value]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage || event.key !== keyRef.current || event.newValue === null) return;
      const next = read(keyRef.current, validateRef.current);
      if (next !== undefined) setValue(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return [value, setValue] as const;
}
