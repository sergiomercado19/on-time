import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TOUCH_QUERY } from '../../hooks/useMediaQuery';
import { getCookie, setCookie } from '../../utils/cookies';
import './Tutorial.css';

const COOKIE = 'ontime_tutorial_seen';

interface TourStep {
  /** CSS selector of the element to highlight; omitted steps are shown centred with no spotlight. */
  target?: string;
  title: string;
  text: string;
}

// Each message makes sense on its own, since screen readers can't see what's highlighted.
const STEPS: TourStep[] = [
  {
    title: 'Welcome to OnTime',
    text: 'OnTime plans your routine backwards from when you need to arrive, so you always know when to start.',
  },
  {
    target: '[data-tour="anchor"]',
    title: 'Set your target',
    text: 'Choose when you need to be somewhere and what it is, such as "Arrive at Office" at 9:00 AM. Everything is worked out backwards from here.',
  },
  {
    target: '[data-tour="steps"]',
    title: 'List your activities',
    text: `Each row is one activity. Start times are calculated automatically, counting back from your target. Tap a name to rename it${
      window.matchMedia(TOUCH_QUERY).matches ? ', or swipe a row left to delete it' : ''
    }.`,
  },
  {
    target: '[data-tour="steps"] .row__duration',
    title: 'Set how long things take',
    text: 'Type the minutes for each activity. While editing, quick buttons such as +5m appear for one-tap adjustments.',
  },
  {
    target: '[data-tour="steps"] .row__handle',
    title: 'Reorder activities',
    text: 'Drag an activity by its handle to move it. All start times update as soon as you drop it.',
  },
  {
    target: '[data-tour="add-step"]',
    title: 'Add more activities',
    text: 'Use Add Step to add another activity to the end of your list.',
  },
  {
    target: '[data-tour="summary"]',
    title: 'Know when to start',
    text: 'Your start time and total duration are always shown here. Use Calendar to add a calendar alert for your start time.',
  },
  {
    target: '[data-tour="tabs"]',
    title: 'Keep several schedules',
    text: 'Save different versions, like a late start or a gym day, and switch between them here. The + button creates a new one. Drag a schedule to reorder it, or press and hold it first on a touch screen.',
  },
  {
    target: '[data-tour="toolbar"]',
    title: 'Rename, duplicate or delete',
    text: 'Tap the schedule name to rename it. Duplicate copies a schedule so you can just change the target time.',
  },
  {
    target: '[data-tour="settings"]',
    title: 'Make it yours',
    text: 'Open Settings to change colours, dark mode, 12- or 24-hour time, default durations and reminders, or back up your data.',
  },
];

const PAD = 6;
const GAP = 12;
const EDGE = 12;
/** Below this width the card spans the screen and docks away from the highlight. */
const MOBILE_QUERY = '(max-width: 640px)';

type Rect = { top: number; left: number; width: number; height: number };
/** `card: null` means "centre it", which CSS does without needing a measurement. */
type Layout = { spot: Rect | null; card: { top: number; left: number } | null; mobile: boolean };

function measure(step: TourStep, card: HTMLElement): Layout {
  const mobile = window.matchMedia(MOBILE_QUERY).matches;
  const el = step.target ? document.querySelector<HTMLElement>(step.target) : null;
  const r = el?.getBoundingClientRect();
  if (!r || r.width === 0) return { spot: null, card: null, mobile };

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { width: cw, height: ch } = card.getBoundingClientRect();
  const spot = { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 };
  const below = spot.top + spot.height + GAP;
  const above = spot.top - GAP - ch;
  const fitsBelow = below + ch <= vh - EDGE;
  const fitsAbove = above >= EDGE;

  let top: number;
  if (fitsBelow && (!fitsAbove || !mobile || spot.top + spot.height / 2 < vh / 2)) top = below;
  else if (fitsAbove) top = above;
  // Neither side fits (a tall highlight): dock to whichever screen edge is further from it.
  else top = spot.top + spot.height / 2 > vh / 2 ? EDGE : vh - EDGE - ch;
  top = Math.min(Math.max(top, EDGE), vh - EDGE - ch);

  // Mobile cards are full width (CSS), so only desktop needs horizontal placement.
  const left = mobile ? EDGE : Math.min(Math.max(r.left + r.width / 2 - cw / 2, EDGE), vw - EDGE - cw);
  return { spot, card: { top: Math.round(top), left: Math.round(left) }, mobile };
}

/** Shows once per browser: the cookie is written as soon as the tour starts, so a reload mid-tour won't repeat it. */
export function Tutorial() {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    if (getCookie(COOKIE)) return;
    setCookie(COOKIE, '1', 365 * 2);
    setIndex(0);
  }, []);

  const step = index === null ? null : STEPS[index];
  const isLast = index === STEPS.length - 1;
  const finish = () => setIndex(null);

  // Open first, then measure: a closed <dialog> isn't rendered, so everything in it measures 0×0.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!step) {
      if (dialog.open) dialog.close();
      setLayout(null);
      return;
    }
    if (!dialog.open) dialog.showModal();
    const target = step.target ? document.querySelector<HTMLElement>(step.target) : null;
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

    const update = () => cardRef.current && setLayout(measure(step, cardRef.current));
    update();
    // showModal focuses the dialog itself; put focus on the primary action instead.
    nextRef.current?.focus();

    // Text wrapping changes the card's height (and so its position) when the width changes.
    const observer = new ResizeObserver(update);
    if (cardRef.current) observer.observe(cardRef.current);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [step]);

  return (
    <dialog
      ref={dialogRef}
      className="tour"
      aria-labelledby="tour-title"
      aria-describedby="tour-text"
      // Esc (or the back gesture) counts as Skip.
      onCancel={finish}
      onClose={finish}
    >
      {step && (
        <>
          <div
            className={layout?.spot ? 'tour__spot' : 'tour__spot tour__spot--none'}
            style={layout?.spot ?? undefined}
            aria-hidden="true"
          />
          <div
            ref={cardRef}
            className={[
              'tour__card',
              layout?.mobile && 'tour__card--mobile',
              layout && !layout.card && 'tour__card--center',
            ]
              .filter(Boolean)
              .join(' ')}
            // Until measured, hide with opacity (not visibility) so the buttons can still take focus.
            style={!layout ? { opacity: 0 } : layout.card ? { top: layout.card.top, left: layout.card.left } : undefined}
          >
            <p className="tour__count">
              Step {index! + 1} of {STEPS.length}
            </p>
            <h1 id="tour-title" className="tour__title">
              {step.title}
            </h1>
            <p id="tour-text" className="tour__text" aria-live="polite">
              {step.text}
            </p>
            <div className="tour__actions">
              {!isLast && (
                <button type="button" className="btn btn--ghost" onClick={finish}>
                  Skip
                </button>
              )}
              <button
                ref={nextRef}
                type="button"
                className="btn btn--primary"
                onClick={() => (isLast ? finish() : setIndex(index! + 1))}
              >
                {isLast ? 'Done' : 'Next'}
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
