import './QuickAdjustChips.css';

interface QuickAdjustChipsProps {
  values: readonly number[];
  bottomOffset: number;
  onAdjust: (delta: number) => void;
}

export function QuickAdjustChips({ values, bottomOffset, onAdjust }: QuickAdjustChipsProps) {
  return (
    <div className="chips" style={{ bottom: bottomOffset }} role="toolbar" aria-label="Quick adjust duration">
      {values.map((delta, index) => (
        <button
          key={index}
          type="button"
          className="chips__chip"
          aria-label={`${delta < 0 ? 'Subtract' : 'Add'} ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'minute' : 'minutes'}`}
          // Keep focus (and the keyboard) on the duration field while tapping a chip.
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onAdjust(delta)}
        >
          {`${delta < 0 ? '−' : '+'}${Math.abs(delta)}m`}
        </button>
      ))}
    </div>
  );
}
