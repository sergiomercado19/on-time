import {
  DndContext,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToFirstScrollableAncestor, restrictToHorizontalAxis, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { SortableContext, horizontalListSortingStrategy, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS as DndCSS } from '@dnd-kit/utilities';
import { useEffect, useRef, useState } from 'react';
import { DESKTOP_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import type { ScheduleVersion } from '../../types';
import { Icon } from '../icons/icons';
import { Tooltip } from '../Tooltip/Tooltip';
import './ScheduleTabs.css';

interface ScheduleTabsProps {
  schedules: ScheduleVersion[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  /** Moves a schedule to a new position; omit to keep the order fixed. */
  onMove?: (id: string, toIndex: number) => void;
}

const nameOf = (schedule: ScheduleVersion | undefined) => schedule?.name || 'Untitled';

interface SortableTabProps {
  schedule: ScheduleVersion;
  selected: boolean;
  sortable: boolean;
  onSelect: (id: string) => void;
}

function SortableTab({ schedule, selected, sortable, onSelect }: SortableTabProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: schedule.id,
    disabled: !sortable,
  });
  return (
    <button
      ref={setNodeRef}
      type="button"
      role="tab"
      data-tab-id={schedule.id}
      aria-selected={selected}
      aria-controls="schedule-panel"
      aria-describedby={sortable ? attributes['aria-describedby'] : undefined}
      aria-keyshortcuts={sortable ? 'Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown' : undefined}
      tabIndex={selected ? 0 : -1}
      className={['tabs__tab', sortable && 'tabs__tab--sortable', isDragging && 'tabs__tab--dragging'].filter(Boolean).join(' ')}
      style={{ transform: DndCSS.Translate.toString(transform), transition }}
      onClick={() => onSelect(schedule.id)}
      {...listeners}
    >
      {nameOf(schedule)}
    </button>
  );
}

export function ScheduleTabs({ schedules, activeId, onSelect, onCreate, onMove }: ScheduleTabsProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('');
  const [dragging, setDragging] = useState(false);
  const vertical = useMediaQuery(DESKTOP_QUERY) && CSS.supports('grid-template-rows', 'subgrid');
  const sortable = Boolean(onMove) && schedules.length > 1;
  // Mouse drags start after a short move so clicks still select; touch needs a long press so swipes still scroll.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 350, tolerance: 8 } }),
  );

  useEffect(() => {
    scrollerRef.current
      ?.querySelector(`[data-tab-id="${activeId}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [activeId, schedules.length]);

  const byId = (id: string | number) => schedules.find((s) => s.id === id);
  const positionOf = (id: string | number) => schedules.findIndex((s) => s.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(byId(active.id))}, position ${positionOf(active.id)} of ${schedules.length}.`,
    onDragOver: ({ active, over }) =>
      over ? `${nameOf(byId(active.id))} moved to position ${positionOf(over.id)} of ${schedules.length}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${nameOf(byId(active.id))} dropped at position ${positionOf(over.id)} of ${schedules.length}.` : undefined,
    onDragCancel: ({ active }) => `Moving cancelled. ${nameOf(byId(active.id))} returned to its position.`,
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(false);
    if (!onMove || !over || active.id === over.id) return;
    const to = schedules.findIndex((s) => s.id === over.id);
    if (to !== -1) onMove(String(active.id), to);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const index = schedules.findIndex((s) => s.id === activeId);
    const forward = e.key === (vertical ? 'ArrowDown' : 'ArrowRight');
    const backward = e.key === (vertical ? 'ArrowUp' : 'ArrowLeft');
    if (e.altKey) {
      if (!sortable || !onMove || (!forward && !backward)) return;
      e.preventDefault();
      const to = index + (forward ? 1 : -1);
      if (to < 0 || to >= schedules.length) return;
      onMove(activeId, to);
      setStatus(`${nameOf(schedules[index])} moved to position ${to + 1} of ${schedules.length}.`);
      return;
    }
    let next = -1;
    if (forward) next = (index + 1) % schedules.length;
    else if (backward) next = (index - 1 + schedules.length) % schedules.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = schedules.length - 1;
    if (next === -1) return;
    e.preventDefault();
    onSelect(schedules[next].id);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab-id="${schedules[next].id}"]`)?.focus();
  };

  return (
    <nav className="tabs" aria-label="Schedules" data-tour="tabs">
      <h2 className="tabs__heading">Your schedules</h2>
      <Tooltip text="New schedule" className="tabs__new-anchor">
        <button type="button" className="tabs__new" onClick={onCreate} aria-label="New schedule">
          <Icon name="add" />
          <span className="tabs__new-label">New schedule</span>
        </button>
      </Tooltip>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[vertical ? restrictToVerticalAxis : restrictToHorizontalAxis, restrictToFirstScrollableAncestor]}
        // A narrow edge zone and gentle speed, so dropping near the end of a short tab bar doesn't overshoot.
        autoScroll={{ threshold: { x: 0.1, y: 0.1 }, acceleration: 4 }}
        onDragStart={() => setDragging(true)}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDragging(false)}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable: 'To move a schedule, drag it, or press Alt (Option on a Mac) with the arrow keys.',
          },
        }}
      >
        <SortableContext
          items={schedules.map((s) => s.id)}
          strategy={vertical ? verticalListSortingStrategy : horizontalListSortingStrategy}
        >
          <div
            ref={scrollerRef}
            className={dragging ? 'tabs__scroller tabs__scroller--dragging' : 'tabs__scroller'}
            role="tablist"
            aria-label="Schedule versions"
            aria-orientation={vertical ? 'vertical' : undefined}
            onKeyDown={onKeyDown}
          >
            {schedules.map((schedule) => (
              <SortableTab
                key={schedule.id}
                schedule={schedule}
                selected={schedule.id === activeId}
                sortable={sortable}
                onSelect={onSelect}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <span className="tabs__status" role="status">{status}</span>
    </nav>
  );
}
