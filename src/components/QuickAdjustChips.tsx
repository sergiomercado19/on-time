import './QuickAdjustChips.css';

interface QuickAdjustChipsProps {
  bottomOffset: number;
  onAdjust: (delta: number) => void;
}

const CHIPS = [
  { delta: -5, label: '−5m', aria: 'Subtract 5 minutes' },
  { delta: 5, label: '+5m', aria: 'Add 5 minutes' },
  { delta: 10, label: '+10m', aria: 'Add 10 minutes' },
];

export function QuickAdjustChips({ bottomOffset, onAdjust }: QuickAdjustChipsProps) {
  return (
    <div className="chips" style={{ bottom: bottomOffset }} role="toolbar" aria-label="Quick adjust duration">
      {CHIPS.map((chip) => (
        <button
          key={chip.delta}
          type="button"
          className="chips__chip"
          aria-label={chip.aria}
          // Keep focus (and the keyboard) on the duration field while tapping a chip.
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onAdjust(chip.delta)}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
