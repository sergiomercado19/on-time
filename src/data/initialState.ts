import type { AppState, ScheduleVersion } from '../types';
import { createId } from '../utils/id';
import { createSeedState } from './seed';

/** Dev builds start with realistic sample schedules; production builds start with one starter schedule. */
export const USES_SAMPLE_DATA = import.meta.env.DEV;

/** Example steps that show a first-time user how the backwards plan works; easy to rename or delete. */
const STARTER_STEPS: [label: string, durationMins: number][] = [
  ['Wake up', 10],
  ['Get ready', 30],
  ['Travel', 20],
];

/** A fresh install: one schedule with a few example steps (the app always needs a schedule to show). */
export function createEmptyState(): AppState {
  const schedule: ScheduleVersion = {
    id: createId(),
    name: 'My Schedule',
    anchorLabel: 'Arrive',
    anchorTime: '09:00',
    steps: STARTER_STEPS.map(([label, durationMins]) => ({ id: createId(), label, durationMins })),
  };
  return { schedules: [schedule], activeScheduleId: schedule.id };
}

// Vite replaces import.meta.env.DEV with a literal, so production bundles drop the sample data entirely.
export function createInitialState(): AppState {
  return import.meta.env.DEV ? createSeedState() : createEmptyState();
}
