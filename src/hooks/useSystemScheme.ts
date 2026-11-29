import { useEffect, useState } from 'react';

const query = '(prefers-color-scheme: dark)';

/** The OS colour scheme, regardless of any in-app override. */
export function useSystemScheme(): 'light' | 'dark' {
  const [dark, setDark] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setDark(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return dark ? 'dark' : 'light';
}
