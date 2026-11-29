import { describe, expect, it } from 'vitest';
import { isAppState } from '../hooks/useAppState';
import { createEmptyState } from './initialState';

describe('createEmptyState', () => {
  it('is a valid app state with one starter schedule, so a fresh install loads cleanly', () => {
    const state = createEmptyState();
    expect(isAppState(state)).toBe(true);
    expect(state.schedules).toHaveLength(1);
    expect(state.activeScheduleId).toBe(state.schedules[0].id);
  });

  it('gives each starter step its own id', () => {
    const { steps } = createEmptyState().schedules[0];
    expect(steps.length).toBeGreaterThan(0);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
  });
});
