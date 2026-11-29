import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import './Tooltip.css';

interface TooltipProps {
  text: string;
  /** Exactly one focusable trigger element, such as a <button>. */
  children: ReactElement<Record<string, unknown>>;
  /** Classes for the wrapper, which takes the trigger's place in the layout (e.g. margins, flex). */
  className?: string;
}

const SHOW_DELAY = 450;
const HIDE_DELAY = 120;
// Moving between tooltipped controls within this window skips the show delay.
const WARM_WINDOW = 400;
const GAP = 8;
const EDGE = 8;

let hideOpenTooltip: (() => void) | null = null;
let lastHiddenAt = 0;

type Placement = { top: number; left: number; side: 'above' | 'below'; arrowLeft: number };

function place(anchor: HTMLElement, tip: HTMLElement): Placement {
  const a = anchor.getBoundingClientRect();
  const { width, height } = tip.getBoundingClientRect();
  let side: Placement['side'] = 'above';
  let top = a.top - GAP - height;
  if (top < EDGE) {
    side = 'below';
    top = a.bottom + GAP;
  }
  const centre = a.left + a.width / 2;
  const left = Math.min(Math.max(centre - width / 2, EDGE), window.innerWidth - EDGE - width);
  return { top: Math.round(top), left: Math.round(left), side, arrowLeft: Math.round(centre - left) };
}

/**
 * A styled replacement for the native `title` tooltip. Shows on mouse hover (after a short delay) and
 * keyboard focus; stays open while hovered (WCAG 1.4.13) and closes on Esc, blur, pointer leave or press.
 * Touch devices don't get hover, so — like `title` — the text must be something users can afford to miss.
 */
export function Tooltip({ text, children, className }: TooltipProps) {
  const id = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen((was) => {
      if (was) lastHiddenAt = performance.now();
      return false;
    });
  }, []);

  const show = useCallback(
    (delay: number) => {
      window.clearTimeout(timer.current);
      const warm = hideOpenTooltip !== null || performance.now() - lastHiddenAt < WARM_WINDOW;
      timer.current = window.setTimeout(
        () => {
          if (hideOpenTooltip && hideOpenTooltip !== hide) hideOpenTooltip();
          hideOpenTooltip = hide;
          setOpen(true);
        },
        warm ? 0 : delay,
      );
    },
    [hide],
  );

  const scheduleHide = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(hide, HIDE_DELAY);
  }, [hide]);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    if (hideOpenTooltip === hide) hideOpenTooltip = null;
  }, [hide]);

  // Top layer + position while open; Esc and scrolling dismiss it.
  useLayoutEffect(() => {
    const tip = tipRef.current;
    const anchor = wrapRef.current?.firstElementChild as HTMLElement | null;
    if (!tip || !anchor) return;
    if (!open) {
      if (tip.matches(':popover-open')) tip.hidePopover();
      if (hideOpenTooltip === hide) hideOpenTooltip = null;
      return;
    }
    if (!tip.matches(':popover-open')) tip.showPopover();
    setPlacement(place(anchor, tip));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [open, text, hide]);

  // A description that repeats the trigger's name would be read twice, so only link it when it adds something.
  const name = children.props['aria-label'];
  const describes = text !== name;
  const trigger = describes
    ? cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], `${id}-tip`].filter(Boolean).join(' '),
      })
    : children;

  return (
    <span
      ref={wrapRef}
      className={className ? `tooltip-anchor ${className}` : 'tooltip-anchor'}
      // Listening on the wrapper also covers disabled triggers, which don't receive pointer events.
      onPointerEnter={(e) => e.pointerType !== 'touch' && show(SHOW_DELAY)}
      onPointerLeave={scheduleHide}
      onPointerDown={hide}
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(':focus-visible')) show(0);
      }}
      onBlur={hide}
    >
      {trigger}
      <div
        ref={tipRef}
        id={`${id}-tip`}
        className="tooltip"
        role="tooltip"
        {...({ popover: 'manual' } as Record<string, string>)}
        data-side={placement?.side}
        style={
          placement
            ? { top: placement.top, left: placement.left, ['--arrow-left' as string]: `${placement.arrowLeft}px` }
            : undefined
        }
        onPointerEnter={() => window.clearTimeout(timer.current)}
        onPointerLeave={scheduleHide}
      >
        {text}
      </div>
    </span>
  );
}
