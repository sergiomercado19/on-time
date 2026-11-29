import { describe, expect, it } from 'vitest';
import { isAppState } from '../hooks/useAppState';
import { createEmptyState } from './initialState';

describe('createEmptyState', () => {
  it('is a valid app state with a single blank schedule, so a fresh install loads cleanly', () => {
    const state = createEmptyState();
    expect(isAppState(state)).toBe(true);
    expect(state.schedules).toHaveLength(1);
    expect(state.schedules[0].steps).toEqual([]);
    expect(state.activeScheduleId).toBe(state.schedules[0].id);
  });
});
