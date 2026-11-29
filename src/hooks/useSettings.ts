import { useCallback, useEffect, useMemo } from 'react';
import type { AppSettings, ThemePreference } from '../types';
import { DEFAULT_SETTINGS, SETTINGS_KEY, normalizeSettings } from '../data/settings';
import { useLocalStorage } from './useLocalStorage';

const isObject = (v: unknown): v is Partial<AppSettings> => !!v && typeof v === 'object';

// Status-bar colours per scheme; keep in sync with the theme-color metas in index.html.
const THEME_COLORS = { light: '#f8fafc', dark: '#0f172a' } as const;

function applyTheme(theme: ThemePreference) {
  const scheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (scheme) scheme.content = theme === 'system' ? 'light dark' : theme;

  // theme-color only accepts media queries, so when pinned make both entries the pinned colour.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = THEME_COLORS[theme === 'system' ? own : theme];
  });
}

export function useSettings() {
  const [stored, setStored] = useLocalStorage<Partial<AppSettings>>(SETTINGS_KEY, () => DEFAULT_SETTINGS, isObject);
  const settings = useMemo(() => normalizeSettings(stored), [stored]);

  useEffect(() => applyTheme(settings.theme), [settings.theme]);

  const update = useCallback(
    (patch: Partial<AppSettings>) => setStored((prev) => normalizeSettings({ ...normalizeSettings(prev), ...patch })),
    [setStored],
  );
  const replace = useCallback((next: AppSettings) => setStored(normalizeSettings(next)), [setStored]);

  return { settings, update, replace };
}
