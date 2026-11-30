import type { TimeFormat } from '../../types';
import { formatTime, parseHHmm } from '../../utils/time';
import './AnchorRow.css';

interface AnchorRowProps {
  label: string;
  time: string;
  timeFormat: TimeFormat;
  onChange: (patch: { anchorLabel?: string; anchorTime?: string }) => void;
}

export function AnchorRow({ label, time, timeFormat, onChange }: AnchorRowProps) {
  return (
    <div className="anchor" role="group" aria-label="Target" data-tour="anchor">
      <label className="anchor__time">
        <span className="anchor__caption">Target time</span>
        {/* Native time inputs format the value from the device locale, not the app setting, so the formatted
            time is drawn over the field. It still opens the system picker, and shows its own text while focused. */}
        <span className="anchor__time-field">
          <input
            type="time"
            value={time}
            required
            onChange={(e) => e.target.value && onChange({ anchorTime: e.target.value })}
          />
          <span className="anchor__time-display" aria-hidden="true">
            {formatTime(parseHHmm(time), timeFormat)}
          </span>
        </span>
      </label>
      <label className="anchor__label">
        <span className="anchor__caption">Goal</span>
        <input
          type="text"
          value={label}
          placeholder="e.g. Arrive at Office"
          enterKeyHint="done"
          autoComplete="off"
          onChange={(e) => onChange({ anchorLabel: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
          }}
        />
      </label>
    </div>
  );
}
