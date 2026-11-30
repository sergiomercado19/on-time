import type { ActivityStep, ComputedStep, TimeFormat } from '../types';

export const MINUTES_PER_DAY = 1440;

export function wrapMinutes(mins: number): number {
  return ((mins % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

export function parseHHmm(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return 0;
  const hours = Math.min(23, Number(match[1]));
  const minutes = Math.min(59, Number(match[2]));
  return hours * 60 + minutes;
}

export function toHHmm(mins: number): string {
  const m = wrapMinutes(mins);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function formatTime12(mins: number): string {
  const m = wrapMinutes(mins);
  const h24 = Math.floor(m / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

export function formatTime24(mins: number): string {
  return toHHmm(mins);
}

export function formatTime(mins: number, format: TimeFormat): string {
  return format === '24h' ? formatTime24(mins) : formatTime12(mins);
}

export function formatDuration(totalMins: number): string {
  const mins = Math.max(0, Math.round(totalMins));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function totalDuration(steps: Pick<ActivityStep, 'durationMins'>[]): number {
  return steps.reduce((sum, s) => sum + Math.max(0, s.durationMins), 0);
}

/**
 * Walks bottom-up from the anchor: each step starts `durationMins` before the
 * step below it (the bottom-most step subtracts from the anchor time).
 */
export function computeStartTimes(anchorTime: string, steps: ActivityStep[]): ComputedStep[] {
  const result: ComputedStep[] = new Array(steps.length);
  let cursor = parseHHmm(anchorTime);
  for (let i = steps.length - 1; i >= 0; i--) {
    cursor = wrapMinutes(cursor - Math.max(0, steps[i].durationMins));
    result[i] = { ...steps[i], startMins: cursor };
  }
  return result;
}

/** Index of the step whose window [start, nextStart) contains `nowMins`, or -1. */
export function findLiveStepIndex(computed: ComputedStep[], nowMins: number): number {
  return computed.findIndex((step) => {
    const duration = Math.max(0, step.durationMins);
    if (duration === 0) return false;
    if (duration >= MINUTES_PER_DAY) return true;
    return wrapMinutes(nowMins - step.startMins) < duration;
  });
}

/**
 * When to go to sleep to get `sleepMins` before the schedule starts, for targets from midnight up to (not
 * including) noon. Returns null for afternoon and evening targets, where a bedtime doesn't apply.
 */
export function bedtimeMins(anchorTime: string, startMins: number | null, sleepMins: number): number | null {
  const anchor = parseHHmm(anchorTime);
  if (anchor >= 12 * 60) return null;
  return wrapMinutes((startMins ?? anchor) - sleepMins);
}

export function currentMinutes(date = new Date()): number {
  return date.getHours() * 60 + date.getMinutes();
}
