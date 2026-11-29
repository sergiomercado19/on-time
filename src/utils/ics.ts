import type { ScheduleVersion, TimeFormat } from '../types';
import { downloadFile } from './download';
import { computeStartTimes, formatTime, parseHHmm, totalDuration } from './time';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

// Floating local time (no TZ suffix) so the alarm fires at the wall-clock time wherever the phone is.
function toIcsLocal(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => `\\${c}`);
}

/** Next occurrence of the schedule's start, i.e. the next anchor time minus total duration. */
export function nextStartDate(schedule: ScheduleVersion, now = new Date()): Date {
  const anchorMins = parseHHmm(schedule.anchorTime);
  const anchor = new Date(now);
  anchor.setHours(Math.floor(anchorMins / 60), anchorMins % 60, 0, 0);
  const start = new Date(anchor.getTime() - totalDuration(schedule.steps) * 60_000);
  while (start.getTime() <= now.getTime()) {
    start.setDate(start.getDate() + 1);
  }
  return start;
}

export interface IcsOptions {
  now?: Date;
  /** Minutes before the start time that the alarm fires; 0 alerts at the start time. */
  leadMins?: number;
  timeFormat?: TimeFormat;
}

export function buildIcs(schedule: ScheduleVersion, { now = new Date(), leadMins = 0, timeFormat = '12h' }: IcsOptions = {}): string {
  const start = nextStartDate(schedule, now);
  const end = new Date(start.getTime() + totalDuration(schedule.steps) * 60_000);
  const plan = computeStartTimes(schedule.anchorTime, schedule.steps);
  const description = [
    ...plan.map((s) => `${formatTime(s.startMins, timeFormat)} — ${s.label} (${s.durationMins}m)`),
    `${formatTime(parseHHmm(schedule.anchorTime), timeFormat)} — ${schedule.anchorLabel}`,
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OnTime//Reverse Countdown//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${schedule.id}-${toIcsLocal(start)}@ontime`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsLocal(start)}`,
    `DTEND:${toIcsLocal(end)}`,
    `SUMMARY:${escapeText(`Start: ${schedule.name}`)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(leadMins > 0 ? `Start in ${leadMins} min — ${schedule.anchorLabel}` : `Time to start — ${schedule.anchorLabel}`)}`,
    leadMins > 0 ? `TRIGGER:-PT${leadMins}M` : 'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

export function downloadIcs(schedule: ScheduleVersion, options: IcsOptions = {}): void {
  const name = schedule.name.replace(/[^\w\- ]+/g, '').trim() || 'ontime';
  downloadFile(`${name}.ics`, buildIcs(schedule, options), 'text/calendar;charset=utf-8');
}
