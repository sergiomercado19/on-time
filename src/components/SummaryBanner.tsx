import type { TimeFormat } from '../types';
import { formatDuration, formatTime, parseHHmm } from '../utils/time';
import { Icon } from './icons';
import './SummaryBanner.css';

interface SummaryBannerProps {
  startMins: number | null;
  totalMins: number;
  anchorLabel: string;
  anchorTime: string;
  timeFormat: TimeFormat;
  onExportIcs: () => void;
}

export function SummaryBanner({
  startMins,
  totalMins,
  anchorLabel,
  anchorTime,
  timeFormat,
  onExportIcs,
}: SummaryBannerProps) {
  const anchorText = formatTime(parseHHmm(anchorTime), timeFormat);
  const startText = startMins === null ? anchorText : formatTime(startMins, timeFormat);
  return (
    <section className="summary" aria-label="Schedule summary">
      <div className="summary__main">
        <p className="summary__start">
          Start at <strong className="summary__time">{startText}</strong>
        </p>
        <p className="summary__meta">
          <span>{formatDuration(totalMins)} total</span>
          <span aria-hidden="true"> · </span>
          <span>
            {anchorLabel || 'Target'} {anchorText}
          </span>
        </p>
      </div>
      <div className="summary__actions">
        <button
          type="button"
          className="summary__btn"
          onClick={onExportIcs}
          title="Add a reminder for your start time to your calendar"
        >
          <Icon name="alarm_add" />
          <span>Remind me</span>
        </button>
      </div>
    </section>
  );
}
