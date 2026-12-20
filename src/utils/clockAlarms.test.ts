import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ScheduleVersion } from '../types';
import { clockAlarmShortcutUrl, planClockAlarms, sameClockAlarms } from './clockAlarms';

const schedule = (anchorTime: string, steps: [string, number][]): ScheduleVersion => ({
  id: 's',
  name: 'Test',
  anchorLabel: 'Target',
  anchorTime,
  steps: steps.map(([label, durationMins], index) => ({ id: String(index), label, durationMins })),
});

afterEach(() => vi.unstubAllEnvs());

describe('planClockAlarms', () => {
  it('preserves labels and plans each activity of the next run', () => {
    const plan = planClockAlarms(
      schedule('08:00', [['Wake & stretch', 20], ['Breakfast\nand coffee', 30]]),
      new Date(2026, 0, 10, 6, 0),
    );
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.alarms.map(({ label, scheduledAt }) => [label, scheduledAt.getHours(), scheduledAt.getMinutes()])).toEqual([
      ['Wake & stretch', 7, 10],
      ['Breakfast\nand coffee', 7, 30],
    ]);
  });

  describe('clockAlarmShortcutUrl', () => {
    it('encodes the shortcut name and exact activity labels with their local alarm times', () => {
      vi.stubEnv('TZ', 'Australia/Sydney');
      const now = new Date('2026-01-09T19:00:00Z');
      const plan = planClockAlarms(
        schedule('08:00', [['Wake & stretch', 20], ['Coffee ☕\nready?', 30]]),
        now,
      );
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      const rawUrl = clockAlarmShortcutUrl(plan, 'OnTime & Alarms + More', now);
      const rawParameters = Object.fromEntries(
        rawUrl.split('?')[1].split('&').map((parameter) => {
          const [key, value] = parameter.split('=');
          return [key, decodeURIComponent(value)];
        }),
      );
      expect(rawParameters.name).toBe('OnTime & Alarms + More');
      expect(JSON.parse(rawParameters.text).alarms[0].label).toBe('Wake & stretch');
      const url = new URL(rawUrl);
      expect(`${url.protocol}//${url.host}`).toBe('shortcuts://run-shortcut');
      expect(url.searchParams.get('name')).toBe('OnTime & Alarms + More');
      expect(url.searchParams.get('input')).toBe('text');
      expect(JSON.parse(url.searchParams.get('text')!)).toEqual({
        timeZone: 'Australia/Sydney',
        alarms: [
          {
            label: 'Wake & stretch', scheduledAt: '2026-01-09T20:10:00.000Z', hour: 7, minute: 10,
            timezoneOffset: -660, utcOffset: '+1100', localScheduledAt: '2026-01-10 07:10:00 +1100',
          },
          {
            label: 'Coffee ☕\nready?', scheduledAt: '2026-01-09T20:30:00.000Z', hour: 7, minute: 30,
            timezoneOffset: -660, utcOffset: '+1100', localScheduledAt: '2026-01-10 07:30:00 +1100',
          },
        ],
      });
    });

    it('refuses a stale plan when the first activity time has arrived or passed', () => {
      vi.stubEnv('TZ', 'Australia/Sydney');
      const plan = planClockAlarms(
        schedule('08:00', [['Wake', 30], ['Breakfast', 30]]),
        new Date('2026-01-09T19:00:00Z'),
      );
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      expect(() => clockAlarmShortcutUrl(plan, 'OnTime Alarms', new Date('2026-01-09T19:59:59Z')))
        .not.toThrow();
      expect(() => clockAlarmShortcutUrl(plan, 'OnTime Alarms', new Date('2026-01-09T20:00:00Z')))
        .toThrow('An alarm time has passed');
      expect(() => clockAlarmShortcutUrl(plan, 'OnTime Alarms', new Date('2026-01-09T20:01:00Z')))
        .toThrow('An alarm time has passed');
    });

    it('refuses clock fields that normalize to the right time but do not match the scheduled date', () => {
      const now = new Date(2026, 0, 10, 6, 0);
      const plan = planClockAlarms(schedule('08:00', [['Wake', 30]]), now);
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      const alarm = plan.alarms[0];
      const inconsistentPlan = {
        ...plan,
        alarms: [{ ...alarm, hour: alarm.hour - 1, minute: alarm.minute + 60 }],
      };
      expect(() => clockAlarmShortcutUrl(inconsistentPlan, 'OnTime Alarms', now))
        .toThrow('An alarm time no longer matches its activity');
    });

    it('sends a positive offset to UTC in minutes for a western time zone', () => {
      vi.stubEnv('TZ', 'America/New_York');
      const now = new Date('2026-01-10T11:00:00Z');
      const plan = planClockAlarms(schedule('08:00', [['Wake', 30]]), now);
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      const url = new URL(clockAlarmShortcutUrl(plan, 'OnTime Alarms', now));
      expect(JSON.parse(url.searchParams.get('text')!)).toEqual({
        timeZone: 'America/New_York',
        alarms: [
          {
            label: 'Wake', scheduledAt: '2026-01-10T12:30:00.000Z', hour: 7, minute: 30,
            timezoneOffset: 300, utcOffset: '-0500', localScheduledAt: '2026-01-10 07:30:00 -0500',
          },
        ],
      });
    });

    it('sends a correctly formatted fractional-hour UTC offset', () => {
      vi.stubEnv('TZ', 'Asia/Kathmandu');
      const now = new Date('2026-01-10T00:00:00Z');
      const plan = planClockAlarms(schedule('08:00', [['Wake', 30]]), now);
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      const url = new URL(clockAlarmShortcutUrl(plan, 'OnTime Alarms', now));
      expect(JSON.parse(url.searchParams.get('text')!).alarms[0]).toMatchObject({
        utcOffset: '+0545',
        localScheduledAt: '2026-01-10 07:30:00 +0545',
      });
    });

    it('rejects an unreadable current time instead of handing off a plan', () => {
      const now = new Date(2026, 0, 10, 6, 0);
      const plan = planClockAlarms(schedule('08:00', [['Wake', 30]]), now);
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      expect(() => clockAlarmShortcutUrl(plan, 'OnTime Alarms', new Date(NaN)))
        .toThrow('Could not check the current time');
    });

    it('refuses to build a handoff if the time zone changes after planning', () => {
      vi.stubEnv('TZ', 'Australia/Sydney');
      const plan = planClockAlarms(schedule('08:00', [['Wake', 30]]), new Date('2026-01-09T19:00:00Z'));
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      vi.stubEnv('TZ', 'America/New_York');
      expect(() => clockAlarmShortcutUrl(plan, 'OnTime Alarms')).toThrow('The time zone changed');
    });

    it('refuses a different time zone even when its offset currently matches', () => {
      vi.stubEnv('TZ', 'Australia/Sydney');
      const plan = planClockAlarms(schedule('08:00', [['Wake', 30]]), new Date('2026-01-09T19:00:00Z'));
      if (!plan.ok) throw new Error('Expected a valid alarm plan');

      vi.stubEnv('TZ', 'Pacific/Noumea');
      expect(plan.alarms[0].scheduledAt.getTimezoneOffset()).toBe(plan.alarms[0].timezoneOffset);
      expect(() => clockAlarmShortcutUrl(plan, 'OnTime Alarms')).toThrow('The time zone changed');
    });
  });

  it('treats a re-plan as the same only when every label and time still match', () => {
    const routine = schedule('08:00', [['Wake', 30], ['Leave', 0]]);
    const reviewed = planClockAlarms(routine, new Date(2026, 0, 10, 6, 0));
    expect(sameClockAlarms(reviewed, planClockAlarms(routine, new Date(2026, 0, 10, 6, 5)))).toBe(true);
    expect(sameClockAlarms(reviewed, planClockAlarms(schedule('08:05', [['Wake', 30], ['Leave', 0]]), new Date(2026, 0, 10, 6, 5)))).toBe(false);
    expect(sameClockAlarms(reviewed, planClockAlarms(schedule('08:00', [['Wake up', 30], ['Leave', 0]]), new Date(2026, 0, 10, 6, 5)))).toBe(false);
    expect(sameClockAlarms(reviewed, { ok: false, reason: 'empty' })).toBe(false);
  });

  it('allows a safe run across midnight', () => {
    const plan = planClockAlarms(
      schedule('01:00', [['Pack', 30], ['Drive', 60]]),
      new Date(2026, 0, 10, 23, 0),
    );
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.alarms.map(({ scheduledAt }) => [scheduledAt.getDate(), scheduledAt.getHours(), scheduledAt.getMinutes()])).toEqual([
      [10, 23, 30],
      [11, 0, 0],
    ]);
  });

  it('blocks an alarm that would ring before its activity and identifies when to retry', () => {
    const plan = planClockAlarms(
      schedule('09:00', [['Start', 23 * 60], ['Finish', 60]]),
      new Date(2026, 0, 10, 7, 30),
    );
    expect(plan.ok).toBe(false);
    if (plan.ok || plan.reason !== 'too-early') throw new Error('Expected an early-alarm warning');
    expect([plan.retryAfter.getDate(), plan.retryAfter.getHours()]).toEqual([10, 8]);
    expect([plan.start.getDate(), plan.start.getHours()]).toEqual([10, 9]);
  });

  it('rejects empty names, duplicate alarms, and unsupported durations', () => {
    const now = new Date(2026, 0, 10, 6, 0);
    expect(planClockAlarms(schedule('08:00', []), now)).toEqual({ ok: false, reason: 'empty' });
    expect(planClockAlarms(schedule('08:00', [['  ', 10]]), now)).toEqual({ ok: false, reason: 'unnamed' });
    expect(planClockAlarms(schedule('08:00', [['Same', 0], ['Same', 10]]), now)).toEqual({ ok: false, reason: 'duplicate' });
    expect(planClockAlarms(schedule('08:00', [['A', 1440], ['B', 10]]), now)).toEqual({ ok: false, reason: 'duration' });
    expect(planClockAlarms(schedule('08:00', [['A', 1441]]), now)).toEqual({ ok: false, reason: 'duration' });
    expect(planClockAlarms(schedule('08:00', [['A', 10], ['B', 1431]]), now)).toEqual({ ok: false, reason: 'duration' });
    expect(planClockAlarms(schedule('invalid', [['A', 10]]), now)).toEqual({ ok: false, reason: 'anchor' });
  });

  it('blocks days with a daylight-saving transition', () => {
    vi.stubEnv('TZ', 'America/New_York');
    const plan = planClockAlarms(schedule('04:00', [['Get ready', 30]]), new Date(2026, 2, 8, 0, 30));
    expect(plan).toEqual({ ok: false, reason: 'time-change' });
  });

  it('blocks both occurrences of an ambiguous fall-back time', () => {
    vi.stubEnv('TZ', 'America/New_York');
    const routine = schedule('02:00', [['Get ready', 30]]);
    expect(planClockAlarms(routine, new Date('2026-11-01T05:00:00Z'))).toEqual({ ok: false, reason: 'time-change' });
    expect(planClockAlarms(routine, new Date('2026-11-01T06:00:00Z'))).toEqual({ ok: false, reason: 'time-change' });
  });

  it('blocks transitions during the final activity, even when its alarm is the previous day', () => {
    vi.stubEnv('TZ', 'America/New_York');
    const routine = schedule('04:00', [['Overnight', 360]]);
    expect(planClockAlarms(routine, new Date(2026, 2, 7, 21, 0))).toEqual({ ok: false, reason: 'time-change' });
    expect(planClockAlarms(routine, new Date(2026, 9, 31, 21, 0))).toEqual({ ok: false, reason: 'time-change' });
  });
});
