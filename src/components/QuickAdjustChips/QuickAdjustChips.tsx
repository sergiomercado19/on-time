import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import './QuickAdjustChips.css';

interface QuickAdjustChipsProps {
  values: readonly number[];
  /** id of the step whose duration field the chips float above. */
  stepId: string;
  onAdjust: (delta: number) => void;
}

const GAP = 8;
const EDGE = 8;

type Placement = { top: number; left: number; side: 'above' | 'below'; hidden: boolean };

/** Places the chips centred above the field (below if there's no room), clamped to the viewport. */
function measure(field: HTMLElement, chips: HTMLElement): Placement {
  const f = field.getBoundingClientRect();
  const { width, height } = chips.getBoundingClientRect();
  const vv = window.visualViewport;
  const viewTop = vv?.offsetTop ?? 0;
  const viewLeft = vv?.offsetLeft ?? 0;
  const viewWidth = vv?.width ?? window.innerWidth;

  // Hide while the field is scrolled out of its list, so the chips don't float over other UI.
  // Whichever container is scrolling the rows (the panel itself on short screens).
  const scroller = (
    getComputedStyle(field.closest('.table__scroll') ?? field).overflowY === 'visible'
      ? field.closest('.app__main')
      : field.closest('.table__scroll')
  )?.getBoundingClientRect();
  const hidden = !!scroller && (f.bottom < scroller.top || f.top > scroller.bottom);

  let side: Placement['side'] = 'above';
  let top = f.top - GAP - height;
  if (top < viewTop + EDGE) {
    side = 'below';
    top = f.bottom + GAP;
  }
  const centred = f.left + f.width / 2 - width / 2;
  const left = Math.min(Math.max(centred, viewLeft + EDGE), viewLeft + viewWidth - EDGE - width);
  return { top: Math.round(top), left: Math.round(left), side, hidden };
}

export function QuickAdjustChips({ values, stepId, onAdjust }: QuickAdjustChipsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);

  // No dependency list: re-measure after every render too, since edits and reorders move the field.
  useLayoutEffect(() => {
    const chips = ref.current;
    const field = document.querySelector<HTMLElement>(`[data-duration-for="${CSS.escape(stepId)}"]`);
    if (!chips || !field) return;

    // Keep the previous object when nothing moved, so this effect doesn't re-render itself forever.
    const apply = () => {
      const next = measure(field, chips);
      setPlacement((prev) =>
        prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.side === next.side &&
        prev.hidden === next.hidden
          ? prev
          : next,
      );
    };
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };
    apply();

    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    window.visualViewport?.addEventListener('scroll', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('scroll', update);
    };
  });

  const style: CSSProperties = placement
    ? { top: placement.top, left: placement.left, visibility: placement.hidden ? 'hidden' : undefined }
    : { visibility: 'hidden' };

  return (
    <div
      ref={ref}
      className="chips"
      data-side={placement?.side}
      style={style}
      role="toolbar"
      aria-label="Quick adjust duration"
    >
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
