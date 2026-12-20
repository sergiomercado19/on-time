import type { ScheduleVersion } from '../types';
import { computeStartTimes, MINUTES_PER_DAY } from './time';

/** The companion shortcut must be installed in the Shortcuts app under exactly this name. */
export const CLOCK_ALARM_SHORTCUT_NAME = 'OnTime Alarms';
export const CLOCK_ALARM_SHORTCUT_INSTALL_URL = 'https://www.icloud.com/shortcuts/5e8e6213a98f402f88a3be5ffecb6bc2';

export interface ClockAlarm {
  label: string;
  scheduledAt: Date;
  hour: number;
  minute: number;
  // Minutes from local time to UTC, following Date.getTimezoneOffset().
  timezoneOffset: number;
}

export type ClockAlarmPlan =
  | { ok: true; alarms: ClockAlarm[]; timeZone: string }
  | { ok: false; reason: 'empty' | 'unnamed' | 'duplicate' | 'duration' | 'anchor' | 'time-change' }
  | { ok: false; reason: 'too-early'; retryAfter: Date; start: Date };

/** True when both plans would set the same alarms, so a fresh plan can stand in for the one the user reviewed. */
export function sameClockAlarms(a: ClockAlarmPlan, b: ClockAlarmPlan): boolean {
  if (!a.ok || !b.ok || a.timeZone !== b.timeZone || a.alarms.length !== b.alarms.length) return false;
  return a.alarms.every((alarm, index) => {
    const other = b.alarms[index];
    return alarm.label === other.label && alarm.scheduledAt.getTime() === other.scheduledAt.getTime();
  });
}

function formatUtcOffset(timezoneOffset: number): string {
  const minutes = Math.abs(timezoneOffset);
  const sign = timezoneOffset > 0 ? '-' : '+';
  return `${sign}${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}`;
}

function formatLocalAlarmDate(date: Date, utcOffset: string): string {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())} ` +
    `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}:${twoDigits(date.getSeconds())} ${utcOffset}`;
}

export function clockAlarmShortcutUrl(
  plan: Extract<ClockAlarmPlan, { ok: true }>,
  shortcutName: string,
  now = new Date(),
): string {
  if (Intl.DateTimeFormat().resolvedOptions().timeZone !== plan.timeZone) {
    throw new Error('The time zone changed while preparing alarms. Open the routine and try again.');
  }
  if (!Number.isFinite(now.getTime())) {
    throw new Error('Could not check the current time. Open the routine and try again.');
  }
  const alarms = plan.alarms.map(({ label, scheduledAt, hour, minute, timezoneOffset }) => {
    if (
      !Number.isInteger(hour) || hour < 0 || hour > 23 ||
      !Number.isInteger(minute) || minute < 0 || minute > 59 ||
      scheduledAt.getHours() !== hour || scheduledAt.getMinutes() !== minute ||
      scheduledAt.getSeconds() !== 0 || scheduledAt.getMilliseconds() !== 0
    ) {
      throw new Error('An alarm time no longer matches its activity. Open the routine and try again.');
    }
    if (scheduledAt.getTimezoneOffset() !== timezoneOffset) {
      throw new Error('The time zone changed while preparing alarms. Open the routine and try again.');
    }
    if (nextClockTime(now, hour * 60 + minute).getTime() !== scheduledAt.getTime()) {
      throw new Error('An alarm time has passed or is no longer the next occurrence. Open the routine and try again.');
    }
    const utcOffset = formatUtcOffset(timezoneOffset);
    return {
      label, scheduledAt: scheduledAt.toISOString(), hour, minute, timezoneOffset, utcOffset,
      localScheduledAt: formatLocalAlarmDate(scheduledAt, utcOffset),
    };
  });
  const url = new URL('shortcuts://run-shortcut');
  url.searchParams.set('name', shortcutName);
  url.searchParams.set('input', 'text');
  url.searchParams.set('text', JSON.stringify({ timeZone: plan.timeZone, alarms }));
  // Shortcuts interprets "+" literally rather than as a space in query values.
  return url.toString().replace(/\+/g, '%20');
}

function nextClockTime(now: Date, minutes: number): Date {
  const result = new Date(now);
  result.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  if (result.getTime() <= now.getTime()) result.setDate(result.getDate() + 1);
  return result;
}

/** Plan one-time Clock alarms only when their next occurrences match the next routine run. */
export function planClockAlarms(schedule: ScheduleVersion, now = new Date()): ClockAlarmPlan {
  if (schedule.steps.length === 0) return { ok: false, reason: 'empty' };
  if (schedule.steps.some((step) => !step.label.trim())) return { ok: false, reason: 'unnamed' };
  if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(schedule.anchorTime)) return { ok: false, reason: 'anchor' };
  if (!Number.isFinite(now.getTime())) return { ok: false, reason: 'time-change' };
  if (schedule.steps.some((step) => !Number.isSafeInteger(step.durationMins) || step.durationMins < 0)) {
    return { ok: false, reason: 'duration' };
  }
  if (schedule.steps.reduce((total, step) => total + step.durationMins, 0) > MINUTES_PER_DAY) {
    return { ok: false, reason: 'duration' };
  }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const computed = computeStartTimes(schedule.anchorTime, schedule.steps);
  const start = nextClockTime(now, computed[0].startMins);
  const alarms: ClockAlarm[] = [];
  const seen = new Set<string>();
  let elapsed = 0;
  let retryAfter: Date | null = null;

  for (const step of computed) {
    // A one-time Clock alarm cannot address a second occurrence of the same clock time.
    if (elapsed >= MINUTES_PER_DAY) return { ok: false, reason: 'duration' };
    const scheduledAt = new Date(start.getTime() + elapsed * 60_000);
    const next = nextClockTime(now, step.startMins);
    const key = JSON.stringify([step.label, step.startMins]);
    if (seen.has(key)) return { ok: false, reason: 'duplicate' };
    seen.add(key);

    if (
      scheduledAt.getHours() * 60 + scheduledAt.getMinutes() !== step.startMins ||
      scheduledAt.getTimezoneOffset() !== now.getTimezoneOffset() ||
      next.getTimezoneOffset() !== now.getTimezoneOffset()
    ) {
      return { ok: false, reason: 'time-change' };
    }

    if (next.getTime() !== scheduledAt.getTime()) {
      if (next.getTime() > scheduledAt.getTime()) return { ok: false, reason: 'time-change' };
      if (!retryAfter || next.getTime() > retryAfter.getTime()) retryAfter = next;
    }
    alarms.push({
      label: step.label,
      scheduledAt,
      hour: scheduledAt.getHours(),
      minute: scheduledAt.getMinutes(),
      timezoneOffset: scheduledAt.getTimezoneOffset(),
    });
    elapsed += step.durationMins;
  }

  // An ambiguous or missing local time makes the Clock app's next occurrence uncertain.
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(start.getTime() + elapsed * 60_000);
  dayEnd.setHours(24, 0, 0, 0);
  for (let time = dayStart.getTime(); time <= dayEnd.getTime(); time += 30 * 60_000) {
    if (new Date(time).getTimezoneOffset() !== now.getTimezoneOffset()) {
      return { ok: false, reason: 'time-change' };
    }
  }

  if (Intl.DateTimeFormat().resolvedOptions().timeZone !== timeZone) return { ok: false, reason: 'time-change' };
  if (retryAfter) return { ok: false, reason: 'too-early', retryAfter, start };
  return { ok: true, alarms, timeZone };
}
