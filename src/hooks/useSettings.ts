import { useCallback, useEffect, useMemo } from 'react';
import type { AppSettings, Palette, ThemePreference } from '../types';
import { DEFAULT_SETTINGS, PALETTES, SETTINGS_KEY, normalizeSettings } from '../data/settings';
import { useLocalStorage } from './useLocalStorage';

const isObject = (v: unknown): v is Partial<AppSettings> => !!v && typeof v === 'object';

function applyTheme(theme: ThemePreference, palette: Palette) {
  document.documentElement.dataset.palette = palette;

  const scheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (scheme) scheme.content = theme === 'system' ? 'light dark' : theme;

  // theme-color only accepts media queries, so when pinned make both entries the pinned colour.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = PALETTES[palette][theme === 'system' ? own : theme];
  });
}

export function useSettings() {
  const [stored, setStored] = useLocalStorage<Partial<AppSettings>>(SETTINGS_KEY, () => DEFAULT_SETTINGS, isObject);
  const settings = useMemo(() => normalizeSettings(stored), [stored]);

  useEffect(() => applyTheme(settings.theme, settings.palette), [settings.theme, settings.palette]);

  const update = useCallback(
    (patch: Partial<AppSettings>) => setStored((prev) => normalizeSettings({ ...normalizeSettings(prev), ...patch })),
    [setStored],
  );
  const replace = useCallback((next: AppSettings) => setStored(normalizeSettings(next)), [setStored]);

  return { settings, update, replace };
}
