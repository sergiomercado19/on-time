import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  memo,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import type { ComputedStep, TimeFormat } from '../../types';
import { formatTime } from '../../utils/time';
import { Icon } from '../icons/icons';
import './StepRow.css';

interface StepRowProps {
  step: ComputedStep;
  timeFormat: TimeFormat;
  isLive: boolean;
  autoFocus: boolean;
  onRename: (id: string, label: string) => void;
  onDurationChange: (id: string, mins: number) => void;
  onDelete: (id: string) => void;
  onDurationFocus: (id: string | null) => void;
  /** Touch devices: hide the inline delete button and reveal one by swiping the row left instead. */
  swipeToDelete: boolean;
}

const MAX_DURATION = 999;
/** Movement (px) before a touch is treated as a swipe or a scroll. */
const SLOP = 8;

interface Gesture {
  pointerId: number;
  x: number;
  y: number;
  base: number;
  mode: 'pending' | 'swipe';
}

/**
 * Swipe the row content left to uncover the delete action behind it. Past halfway it stays open; any tap
 * outside the action (including on the row itself) closes it again.
 */
function useSwipeReveal(enabled: boolean, isDragging: boolean) {
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const gesture = useRef<Gesture | null>(null);
  // Set when a touch only swiped or closed the row, so it doesn't also tap/focus what's under the finger.
  const swallowTap = useRef(false);
  const open = offset !== 0 && !swiping;

  useEffect(() => {
    if (!enabled || isDragging) setOffset(0);
  }, [enabled, isDragging]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      // Taps on the action delete; the content's own handlers deal with touches on this row.
      if (actionRef.current?.contains(target) || contentRef.current?.contains(target)) return;
      setOffset(0);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);

  const revealWidth = () => labelRef.current?.offsetWidth ?? 88;

  const end = (e: ReactPointerEvent) => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    gesture.current = null;
    if (g.mode === 'swipe') {
      const width = revealWidth();
      setSwiping(false);
      setOffset((current) => (current < -width / 2 ? -width : 0));
      swallowTap.current = true;
    } else if (g.base !== 0 && e.type === 'pointerup') {
      setOffset(0);
      swallowTap.current = true;
    }
  };

  const contentProps = enabled
    ? {
        ref: contentRef,
        style: { transform: offset ? `translateX(${offset}px)` : undefined },
        onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
          swallowTap.current = false;
          if (e.pointerType === 'mouse' || (e.target as Element).closest('.row__handle')) return;
          gesture.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, base: offset, mode: 'pending' };
        },
        onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
          const g = gesture.current;
          if (!g || g.pointerId !== e.pointerId) return;
          const dx = e.clientX - g.x;
          if (g.mode === 'pending') {
            const dy = e.clientY - g.y;
            if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
            if (Math.abs(dx) <= Math.abs(dy)) {
              gesture.current = null; // A vertical scroll; let the list have it.
              return;
            }
            g.mode = 'swipe';
            e.currentTarget.setPointerCapture(e.pointerId);
            setSwiping(true);
          }
          const width = revealWidth();
          const raw = g.base + dx;
          // Rubber-band past the action so it can't be dragged open indefinitely.
          setOffset(Math.min(0, raw < -width ? -width + (raw + width) * 0.3 : raw));
        },
        onPointerUp: end,
        onPointerCancel: end,
        onTouchEnd: (e: ReactTouchEvent) => {
          if (swallowTap.current) e.preventDefault();
        },
        onClickCapture: (e: ReactMouseEvent) => {
          if (!swallowTap.current) return;
          swallowTap.current = false;
          e.preventDefault();
          e.stopPropagation();
        },
      }
    : {};

  const actionProps = {
    ref: actionRef,
    style: { width: `calc(${-offset}px + var(--radius-md))` },
    // Keyboard and screen-reader users reach the action by focus rather than by swiping.
    onFocus: () => setOffset(-revealWidth()),
    onBlur: () => setOffset(0),
  };

  return { contentProps, actionProps, labelRef, swiping, open };
}

export const StepRow = memo(function StepRow({
  step,
  timeFormat,
  isLive,
  autoFocus,
  onRename,
  onDurationChange,
  onDelete,
  onDurationFocus,
  swipeToDelete,
}: StepRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
  });
  // Non-null only while the field is temporarily empty, so chip adjustments always show through.
  const [draft, setDraft] = useState<string | null>(null);
  const time = formatTime(step.startMins, timeFormat);
  const name = step.label || 'Untitled step';

  const swipe = useSwipeReveal(swipeToDelete, isDragging);

  const className = [
    'row',
    isLive && 'row--live',
    isDragging && 'row--dragging',
    swipe.swiping && 'row--swiping',
    swipe.open && 'row--open',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      ref={setNodeRef}
      className={className}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-current={isLive ? 'step' : undefined}
    >
      <div className="row__content" {...swipe.contentProps}>
        <div className="row__time-cell">
          <button
            type="button"
            ref={setActivatorNodeRef}
            className="row__handle"
            aria-label={`Reorder ${name}`}
            {...attributes}
            {...listeners}
          >
            <Icon name="drag_indicator" />
          </button>
          <span className="row__time">
            <time>{time}</time>
            {isLive && <span className="row__badge">Now</span>}
          </span>
        </div>

        <input
          className="row__label"
          type="text"
          value={step.label}
          placeholder="Activity name"
          aria-label={`Activity starting ${time}`}
          enterKeyHint="done"
          autoComplete="off"
          autoFocus={autoFocus}
          onChange={(e) => onRename(step.id, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
          }}
        />

        <input
          className="row__duration"
          data-duration-for={step.id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          enterKeyHint="done"
          autoComplete="off"
          maxLength={3}
          aria-label={`Duration in minutes for ${name}`}
          value={draft ?? String(step.durationMins)}
          onFocus={(e) => {
            e.currentTarget.select();
            onDurationFocus(step.id);
          }}
          onBlur={() => {
            setDraft(null);
            onDurationFocus(null);
          }}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 3);
            if (digits === '') {
              setDraft('');
              return;
            }
            setDraft(null);
            onDurationChange(step.id, Math.min(MAX_DURATION, Number(digits)));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
          }}
        />

        {!swipeToDelete && (
          <button type="button" className="row__delete" aria-label={`Delete ${name}`} onClick={() => onDelete(step.id)}>
            <Icon name="close" />
          </button>
        )}
      </div>

      {swipeToDelete && (
        <button
          type="button"
          className="row__swipe-delete"
          aria-label={`Delete ${name}`}
          onClick={() => onDelete(step.id)}
          {...swipe.actionProps}
        >
          <span className="row__swipe-label" ref={swipe.labelRef}>
            <Icon name="delete" />
            Delete
          </span>
        </button>
      )}
    </li>
  );
});
