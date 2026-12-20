import type { TimeFormat } from '../../types';
import type { ClockAlarmPlan } from '../../utils/clockAlarms';
import { Modal } from '../Modal/Modal';
import './ClockAlarmDialog.css';

interface ClockAlarmDialogProps {
  open: boolean;
  plan: ClockAlarmPlan | null;
  timeFormat: TimeFormat;
  shortcutName: string;
  /** iCloud link that adds the companion shortcut; shown every time because a web page can't detect it. */
  shortcutInstallUrl?: string;
  onClose: () => void;
  /** Opens the companion shortcut to set the planned alarms; omit to show a preview only. */
  onSetAlarms?: () => void;
}

function formatDateTime(date: Date, timeFormat: TimeFormat): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: timeFormat === '12h' ? 'h12' : 'h23',
  }).format(date);
}

function planError(plan: Extract<ClockAlarmPlan, { ok: false }>, timeFormat: TimeFormat): string {
  switch (plan.reason) {
    case 'empty': return 'Add an activity to preview its alarm time.';
    case 'unnamed': return 'Give each activity a name to preview its alarm time.';
    case 'duplicate': return 'Two activities have the same name and start time. Change one before previewing alarms.';
    case 'duration': return 'Use whole-minute durations and keep the routine within 24 hours to preview alarms.';
    case 'anchor': return 'Set a valid target time to preview alarms.';
    case 'time-change': return 'These alarm times are uncertain. Check your device clock and time zone, or try another day.';
    case 'too-early': return `A Clock alarm would ring too early. Try again after ${formatDateTime(plan.retryAfter, timeFormat)}.`;
  }
}

export function ClockAlarmDialog({
  open, plan, timeFormat, shortcutName, shortcutInstallUrl, onClose, onSetAlarms,
}: ClockAlarmDialogProps) {
  const canSet = Boolean(plan?.ok && onSetAlarms);
  return (
    <Modal open={open} onClose={onClose} labelledBy="clock-alarm-title">
      <div className="modal__body">
        <h1 id="clock-alarm-title" className="modal__title">Activity alarms</h1>
        {canSet ? (
          <p className="modal__text">
            <strong>Set alarms</strong> opens the “{shortcutName}” shortcut, which creates or turns on a one-time Clock
            alarm for each activity. {shortcutInstallUrl ? <>The first time, tap <strong>Install Shortcut</strong> and add it.</> : 'Install that shortcut first.'}{' '}
            Repeating alarms are left alone.
          </p>
        ) : (
          <p className="modal__text">Preview only. No alarms have been changed.</p>
        )}
        {plan?.ok ? (
          <>
            <p className="modal__text">Next routine, calculated when this preview was opened:</p>
            <ul className="clock-alarm-list">
              {plan.alarms.map((alarm) => (
                <li key={JSON.stringify([alarm.label, alarm.scheduledAt.toISOString()])}>
                  <span>{alarm.label}</span>
                  <time dateTime={alarm.scheduledAt.toISOString()}>{formatDateTime(alarm.scheduledAt, timeFormat)}</time>
                </li>
              ))}
            </ul>
          </>
        ) : plan ? (
          <p className="modal__text">{planError(plan, timeFormat)}</p>
        ) : null}
        <div className="modal__actions clock-alarm-actions">
          {shortcutInstallUrl && (
            <a className="btn btn--ghost clock-alarm-install" href={shortcutInstallUrl} target="_blank" rel="noopener noreferrer">
              Install Shortcut
            </a>
          )}
          <button type="button" className="btn btn--ghost" onClick={onClose} data-autofocus>
            {canSet ? 'Cancel' : 'Done'}
          </button>
          {canSet && (
            <button type="button" className="btn btn--primary" onClick={onSetAlarms}>Set alarms</button>
          )}
        </div>
      </div>
    </Modal>
  );
}
