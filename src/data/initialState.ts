import type { AppState, ScheduleVersion } from '../types';
import { createId } from '../utils/id';
import { createSeedState } from './seed';

/** Dev builds start with realistic sample schedules; production builds start empty, like a fresh install. */
export const USES_SAMPLE_DATA = import.meta.env.DEV;

/** The app always needs one schedule to show, so "no data" means a single blank schedule. */
export function createEmptyState(): AppState {
  const schedule: ScheduleVersion = {
    id: createId(),
    name: 'My Schedule',
    anchorLabel: 'Arrive',
    anchorTime: '09:00',
    steps: [],
  };
  return { schedules: [schedule], activeScheduleId: schedule.id };
}

// Vite replaces import.meta.env.DEV with a literal, so production bundles drop the sample data entirely.
export function createInitialState(): AppState {
  return import.meta.env.DEV ? createSeedState() : createEmptyState();
}
