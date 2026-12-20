import { describe, expect, it } from 'vitest';
import type { AppState } from '../types';
import { moveSchedule } from './useAppState';

const state: AppState = {
  activeScheduleId: 'b',
  schedules: ['a', 'b', 'c'].map((id) => ({ id, name: id, anchorLabel: 'Go', anchorTime: '08:00', steps: [] })),
};
const order = (s: AppState) => s.schedules.map((schedule) => schedule.id);

describe('moveSchedule', () => {
  it('moves a schedule forwards or backwards and keeps the same one selected', () => {
    expect(order(moveSchedule(state, 'a', 2))).toEqual(['b', 'c', 'a']);
    expect(order(moveSchedule(state, 'c', 0))).toEqual(['c', 'a', 'b']);
    expect(moveSchedule(state, 'a', 2).activeScheduleId).toBe('b');
  });

  it('clamps past either end and ignores unknown ids or no-op moves', () => {
    expect(order(moveSchedule(state, 'b', 99))).toEqual(['a', 'c', 'b']);
    expect(order(moveSchedule(state, 'b', -1))).toEqual(['b', 'a', 'c']);
    expect(moveSchedule(state, 'missing', 0)).toBe(state);
    expect(moveSchedule(state, 'b', 1)).toBe(state);
  });
});
