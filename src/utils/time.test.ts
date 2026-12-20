import { describe, expect, it } from 'vitest';
import { bedtimeMins, computeStartTimes, findLiveStepIndex, formatDuration, formatTime, formatTime12, parseHHmm } from './time';
import { buildIcs, nextStartDate } from './ics';

const step = (id: string, durationMins: number) => ({ id, label: id, durationMins });

describe('computeStartTimes', () => {
  it('walks bottom-up from the anchor', () => {
    const result = computeStartTimes('08:00', [step('a', 10), step('b', 20), step('c', 30)]);
    expect(result.map((s) => formatTime12(s.startMins))).toEqual(['7:00 AM', '7:10 AM', '7:30 AM']);
  });

  it('rolls back across midnight', () => {
    const result = computeStartTimes('01:00', [step('wake', 30), step('drive', 60)]);
    expect(result.map((s) => formatTime12(s.startMins))).toEqual(['11:30 PM', '12:00 AM']);
  });
});

describe('bedtimeMins', () => {
  it('subtracts sleep from the start time, across midnight', () => {
    expect(formatTime12(bedtimeMins('09:00', parseHHmm('08:00'), 480)!)).toBe('12:00 AM');
    expect(formatTime12(bedtimeMins('07:00', parseHHmm('06:30'), 450)!)).toBe('11:00 PM');
  });

  it('falls back to the target when there are no steps', () => {
    expect(formatTime12(bedtimeMins('00:00', null, 480)!)).toBe('4:00 PM');
  });

  it('only applies to targets before noon', () => {
    expect(bedtimeMins('11:59', parseHHmm('11:00'), 480)).not.toBeNull();
    expect(bedtimeMins('12:00', parseHHmm('11:00'), 480)).toBeNull();
    expect(bedtimeMins('18:00', parseHHmm('17:00'), 480)).toBeNull();
  });
});

describe('findLiveStepIndex', () => {
  const plan = computeStartTimes('01:00', [step('wake', 30), step('drive', 60)]);

  it('matches [start, nextStart) including across midnight', () => {
    expect(findLiveStepIndex(plan, parseHHmm('23:45'))).toBe(0);
    expect(findLiveStepIndex(plan, parseHHmm('00:00'))).toBe(1);
    expect(findLiveStepIndex(plan, parseHHmm('00:59'))).toBe(1);
    expect(findLiveStepIndex(plan, parseHHmm('01:00'))).toBe(-1);
    expect(findLiveStepIndex(plan, parseHHmm('23:29'))).toBe(-1);
  });
});

describe('formatDuration', () => {
  it('formats hours and minutes', () => {
    expect(formatDuration(75)).toBe('1h 15m');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(120)).toBe('2h');
  });
});

describe('nextStartDate', () => {
  it('picks the next future start, even when it falls on the previous calendar day of the anchor', () => {
    const schedule = { id: 's', name: 'Flight', anchorLabel: 'Board', anchorTime: '01:00', steps: [step('a', 90)] };
    const now = new Date(2026, 0, 10, 20, 0);
    const start = nextStartDate(schedule, now);
    expect([start.getDate(), start.getHours(), start.getMinutes()]).toEqual([10, 23, 30]);
  });
});

describe('formatTime', () => {
  it('formats 24-hour times with leading zeros', () => {
    expect(formatTime(parseHHmm('06:55'), '24h')).toBe('06:55');
    expect(formatTime(parseHHmm('23:05'), '24h')).toBe('23:05');
    expect(formatTime(parseHHmm('23:05'), '12h')).toBe('11:05 PM');
  });
});

describe('buildIcs reminder lead', () => {
  const schedule = { id: 's', name: 'Office', anchorLabel: 'Arrive', anchorTime: '08:00', steps: [step('a', 30)] };
  const now = new Date(2026, 0, 10, 6, 0);

  it('alerts at the start time by default', () => {
    expect(buildIcs(schedule, { now })).toContain('TRIGGER:PT0M');
  });

  it('alerts the chosen number of minutes before the start', () => {
    const ics = buildIcs(schedule, { now, leadMins: 15 });
    expect(ics).toContain('TRIGGER:-PT15M');
    expect(ics).toContain('DTSTART:20260110T073000');
  });

  it('names the event after the schedule and lists each activity with its start time', () => {
    const ics = buildIcs(
      { ...schedule, name: 'Office, early', steps: [step('Wake', 10), step('Leave', 20)] },
      { now },
    );
    expect(ics).toContain('SUMMARY:Getting ready for Office\\, early\r\n');
    expect(ics).toContain('DESCRIPTION:7:30 AM — Wake\\n7:40 AM — Leave\r\n');
  });
});
