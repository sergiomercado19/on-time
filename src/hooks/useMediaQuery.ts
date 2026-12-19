import { useEffect, useState } from 'react';

/** Touch-first devices (phones, tablets). Keep in sync with the matching @media rules in CSS. */
export const TOUCH_QUERY = '(hover: none) and (pointer: coarse)';
export const DESKTOP_QUERY = '(min-width: 960px) and (min-height: 600px) and (hover: hover) and (pointer: fine)';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}
