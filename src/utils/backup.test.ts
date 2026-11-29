import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, normalizeSettings } from '../data/settings';
import { parseBackup } from './backup';

const state = {
  schedules: [{ id: 's1', name: 'Office', anchorLabel: 'Arrive', anchorTime: '08:00', steps: [] }],
  activeScheduleId: 's1',
};

describe('normalizeSettings', () => {
  it('fills missing fields with defaults', () => {
    expect(normalizeSettings({ timeFormat: '24h' })).toEqual({ ...DEFAULT_SETTINGS, timeFormat: '24h' });
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('replaces invalid values instead of keeping them', () => {
    const result = normalizeSettings({ palette: 'neon', theme: 'neon', defaultDurationMins: -3, quickAdjustMins: [0, 500, 'x'], reminderLeadMins: 7 });
    expect(result.palette).toBe('azure');
    expect(result.theme).toBe('system');
    expect(result.defaultDurationMins).toBe(1);
    expect(result.quickAdjustMins).toEqual([-5, 120, 10]);
    expect(result.reminderLeadMins).toBe(0);
  });
});

describe('parseBackup', () => {
  it('accepts an OnTime backup and normalizes its settings', () => {
    const result = parseBackup(JSON.stringify({ app: 'ontime', version: 1, state, settings: { theme: 'dark' } }));
    expect(result).toEqual({ ok: true, state, settings: { ...DEFAULT_SETTINGS, theme: 'dark' } });
  });

  it('accepts older backups that still contain routines, dropping them', () => {
    const legacy = { ...state, routines: [{ id: 'r1', name: 'Prep', steps: [] }] };
    const result = parseBackup(JSON.stringify({ app: 'ontime', version: 1, state: legacy, settings: {} }));
    expect(result).toEqual({ ok: true, state, settings: DEFAULT_SETTINGS });
  });

  it('rejects files that are not valid OnTime backups', () => {
    expect(parseBackup('not json').ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'other', version: 1, state })).ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'ontime', version: 2, state })).ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'ontime', version: 1, state: { schedules: [] } })).ok).toBe(false);
  });
});
