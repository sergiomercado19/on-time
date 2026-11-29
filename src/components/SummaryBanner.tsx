import { formatDuration, formatTime12 } from '../utils/time';
import { Icon } from './icons';
import './SummaryBanner.css';

interface SummaryBannerProps {
  startMins: number | null;
  totalMins: number;
  anchorLabel: string;
  anchorTime12: string;
  onExportIcs: () => void;
}

export function SummaryBanner({
  startMins,
  totalMins,
  anchorLabel,
  anchorTime12,
  onExportIcs,
}: SummaryBannerProps) {
  const startText = startMins === null ? anchorTime12 : formatTime12(startMins);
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
            {anchorLabel || 'Target'} {anchorTime12}
          </span>
        </p>
      </div>
      <div className="summary__actions">
        <button type="button" className="summary__btn" onClick={onExportIcs} aria-label="Download alarm reminder (.ics)">
          <Icon name="alarm_add" />
          <span>.ics</span>
        </button>
      </div>
    </section>
  );
}
