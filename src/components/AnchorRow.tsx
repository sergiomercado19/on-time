import './AnchorRow.css';

interface AnchorRowProps {
  label: string;
  time: string;
  onChange: (patch: { anchorLabel?: string; anchorTime?: string }) => void;
}

export function AnchorRow({ label, time, onChange }: AnchorRowProps) {
  return (
    <div className="anchor" role="group" aria-label="Target">
      <label className="anchor__time">
        <span className="anchor__caption">Target time</span>
        <input
          type="time"
          value={time}
          required
          onChange={(e) => e.target.value && onChange({ anchorTime: e.target.value })}
        />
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
      <span className="anchor__flag" aria-hidden="true">
        🏁
      </span>
    </div>
  );
}
