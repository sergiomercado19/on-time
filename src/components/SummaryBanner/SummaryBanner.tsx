import type { TimeFormat } from '../../types';
import { formatDuration, formatTime, parseHHmm } from '../../utils/time';
import { Icon } from '../icons/icons';
import { Tooltip } from '../Tooltip/Tooltip';
import './SummaryBanner.css';

interface SummaryBannerProps {
  startMins: number | null;
  bedtimeMins: number | null;
  totalMins: number;
  anchorLabel: string;
  anchorTime: string;
  timeFormat: TimeFormat;
  onExportIcs: () => void;
  onPreviewClockAlarms?: () => void;
}

export function SummaryBanner({
  startMins,
  bedtimeMins,
  totalMins,
  anchorLabel,
  anchorTime,
  timeFormat,
  onExportIcs,
  onPreviewClockAlarms,
}: SummaryBannerProps) {
  const anchorText = formatTime(parseHHmm(anchorTime), timeFormat);
  const startText = startMins === null ? anchorText : formatTime(startMins, timeFormat);
  return (
    <section className="summary" aria-label="Schedule summary" data-tour="summary">
      <div className="summary__main">
        {bedtimeMins !== null && (
          <p className="summary__meta summary__bedtime">
            <Icon name="bedtime" />
            <span>Sleep by {formatTime(bedtimeMins, timeFormat)}</span>
          </p>
        )}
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
        {onPreviewClockAlarms && (
          <Tooltip text="Preview activity start times for iPhone alarms">
            <button type="button" className="summary__btn" onClick={onPreviewClockAlarms}>
              <Icon name="alarm_add" />
              <span>Alarms</span>
            </button>
          </Tooltip>
        )}
        <Tooltip text={`Add a calendar event from ${startText} to ${anchorText}`}>
          <button type="button" className="summary__btn" onClick={onExportIcs}>
            <Icon name="calendar_month" />
            <span>Calendar</span>
          </button>
        </Tooltip>
      </div>
    </section>
  );
}
