import type { AppSettings, Palette } from '../types';

// index.html reads `theme` from this key before first paint; keep them in sync.
export const SETTINGS_KEY = 'ontime:settings:v1';

interface PaletteInfo {
  label: string;
  /** Page backgrounds, used for the status-bar theme-color. Keep in sync with --bg-primary in variables.css. */
  light: string;
  dark: string;
  /**
   * Settings swatch halves. The page backgrounds are all near-white / near-black, so the swatch uses each
   * palette's signature tint instead (light-mode surfaces and the dark-mode banner).
   */
  swatch: { light: string; dark: string };
}

export const PALETTES: Record<Palette, PaletteInfo> = {
  noir: { label: 'Noir', light: '#ffffff', dark: '#000000', swatch: { light: '#ffffff', dark: '#000000' } },
  rose: { label: 'Rosé', light: '#fdf2f6', dark: '#1f0610', swatch: { light: '#f6c4d7', dark: '#5b1028' } },
  azure: { label: 'Azure', light: '#eef7fd', dark: '#0b1120', swatch: { light: '#b6d5ec', dark: '#0c4a6e' } },
};

export const DEFAULT_SETTINGS: AppSettings = {
  palette: 'azure',
  theme: 'system',
  timeFormat: '12h',
  defaultDurationMins: 10,
  quickAdjustMins: [-5, 5, 10],
  reminderLeadMins: 0,
  sleepMins: 8 * 60,
};

export const MAX_STEP_MINS = 999;
export const MAX_ADJUST_MINS = 120;
export const REMINDER_LEAD_OPTIONS = [0, 5, 10, 15, 30, 60];
/** 6h to 10h in 30-minute steps. */
export const SLEEP_OPTIONS = Array.from({ length: 9 }, (_, i) => 360 + i * 30);

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/** Fills missing or invalid fields with defaults, so older or hand-edited data never breaks the app. */
export function normalizeSettings(value: unknown): AppSettings {
  const v = (value && typeof value === 'object' ? value : {}) as Partial<Record<keyof AppSettings, unknown>>;
  const chips = Array.isArray(v.quickAdjustMins) && v.quickAdjustMins.length === 3 ? v.quickAdjustMins : [];
  return {
    palette: typeof v.palette === 'string' && v.palette in PALETTES ? (v.palette as Palette) : DEFAULT_SETTINGS.palette,
    theme: v.theme === 'light' || v.theme === 'dark' ? v.theme : 'system',
    timeFormat: v.timeFormat === '24h' ? '24h' : '12h',
    defaultDurationMins: clampInt(v.defaultDurationMins, 1, MAX_STEP_MINS, DEFAULT_SETTINGS.defaultDurationMins),
    quickAdjustMins: DEFAULT_SETTINGS.quickAdjustMins.map((fallback, i) => {
      const n = clampInt(chips[i], -MAX_ADJUST_MINS, MAX_ADJUST_MINS, fallback);
      return n === 0 ? fallback : n;
    }) as AppSettings['quickAdjustMins'],
    reminderLeadMins: REMINDER_LEAD_OPTIONS.includes(v.reminderLeadMins as number)
      ? (v.reminderLeadMins as number)
      : DEFAULT_SETTINGS.reminderLeadMins,
    sleepMins: SLEEP_OPTIONS.includes(v.sleepMins as number) ? (v.sleepMins as number) : DEFAULT_SETTINGS.sleepMins,
  };
}
