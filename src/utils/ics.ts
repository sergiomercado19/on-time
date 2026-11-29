import type { ScheduleVersion } from '../types';
import { computeStartTimes, formatTime12, parseHHmm, totalDuration } from './time';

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

export function buildIcs(schedule: ScheduleVersion, now = new Date()): string {
  const start = nextStartDate(schedule, now);
  const end = new Date(start.getTime() + totalDuration(schedule.steps) * 60_000);
  const plan = computeStartTimes(schedule.anchorTime, schedule.steps);
  const description = [
    ...plan.map((s) => `${formatTime12(s.startMins)} — ${s.label} (${s.durationMins}m)`),
    `${formatTime12(parseHHmm(schedule.anchorTime))} — ${schedule.anchorLabel}`,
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
    `DESCRIPTION:${escapeText(`Time to start — ${schedule.anchorLabel}`)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

export function downloadIcs(schedule: ScheduleVersion): void {
  const blob = new Blob([buildIcs(schedule)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${schedule.name.replace(/[^\w\- ]+/g, '').trim() || 'ontime'}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
