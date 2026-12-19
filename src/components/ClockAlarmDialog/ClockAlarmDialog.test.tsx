import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClockAlarmDialog } from './ClockAlarmDialog';

afterEach(() => vi.unstubAllEnvs());

describe('ClockAlarmDialog', () => {
  it('shows each planned activity and makes clear that no alarm is set', () => {
    const html = renderToStaticMarkup(
      <ClockAlarmDialog
        open
        onClose={() => {}}
        shortcutName="OnTime Alarms"
        timeFormat="12h"
        plan={{
          ok: true,
          timeZone: 'Australia/Sydney',
          alarms: [
            { label: 'Wake & stretch', scheduledAt: new Date('2026-01-09T20:30:00Z'), hour: 7, minute: 30, timezoneOffset: -660 },
            { label: 'Breakfast', scheduledAt: new Date('2026-01-09T20:40:00Z'), hour: 7, minute: 40, timezoneOffset: -660 },
          ],
        }}
      />,
    );

    expect(html).toContain('Preview only');
    expect(html).toContain('No alarms have been changed');
    expect(html).not.toContain('Set alarms');
    expect(html).toContain('Wake &amp; stretch');
    expect(html).toContain('Breakfast');
    expect(html).toContain('2026-01-09T20:30:00.000Z');
    expect(html).toContain('2026-01-09T20:40:00.000Z');
  });

  it('offers to set alarms through the named shortcut only for a valid plan', () => {
    const plan = {
      ok: true as const,
      timeZone: 'Australia/Sydney',
      alarms: [{ label: 'Wake', scheduledAt: new Date('2026-01-09T20:30:00Z'), hour: 7, minute: 30, timezoneOffset: -660 }],
    };
    const props = { open: true, onClose: () => {}, onSetAlarms: () => {}, timeFormat: '12h' as const, shortcutName: 'OnTime Alarms' };

    const html = renderToStaticMarkup(<ClockAlarmDialog {...props} plan={plan} />);
    expect(html).toContain('Set alarms');
    expect(html).toContain('“OnTime Alarms” shortcut');
    expect(html).not.toContain('Preview only');

    const blocked = renderToStaticMarkup(<ClockAlarmDialog {...props} plan={{ ok: false, reason: 'empty' }} />);
    expect(blocked).not.toContain('Set alarms');
  });

  it('explains when an early alarm can be retried', () => {
    vi.stubEnv('TZ', 'Australia/Sydney');
    const html = renderToStaticMarkup(
      <ClockAlarmDialog
        open
        onClose={() => {}}
        shortcutName="OnTime Alarms"
        timeFormat="24h"
        plan={{ ok: false, reason: 'too-early', retryAfter: new Date('2026-01-09T21:00:00Z'), start: new Date('2026-01-09T22:00:00Z') }}
      />,
    );

    expect(html).toContain('A Clock alarm would ring too early.');
    expect(html).toContain('08:00');
    expect(html).not.toContain('<time');
  });

  it('uses 00:00 for midnight in 24-hour format', () => {
    vi.stubEnv('TZ', 'Australia/Sydney');
    const html = renderToStaticMarkup(
      <ClockAlarmDialog
        open
        onClose={() => {}}
        shortcutName="OnTime Alarms"
        timeFormat="24h"
        plan={{
          ok: true,
          timeZone: 'Australia/Sydney',
          alarms: [
            { label: 'Midnight', scheduledAt: new Date('2026-01-09T13:00:00Z'), hour: 0, minute: 0, timezoneOffset: -660 },
          ],
        }}
      />,
    );

    expect(html).toContain('00:00');
  });
});
