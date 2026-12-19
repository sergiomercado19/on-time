import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { TOUCH_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import type { ActivityStep, ComputedStep, TimeFormat } from '../../types';
import { StepRow } from '../StepRow/StepRow';
import './ScheduleTable.css';

interface ScheduleTableProps {
  steps: ActivityStep[];
  computed: ComputedStep[];
  timeFormat: TimeFormat;
  liveIndex: number;
  autoFocusStepId: string | null;
  onReorder: (steps: ActivityStep[]) => void;
  onRename: (id: string, label: string) => void;
  onDurationChange: (id: string, mins: number) => void;
  onDelete: (id: string) => void;
  onDurationFocus: (id: string | null) => void;
}

export function ScheduleTable({
  steps,
  computed,
  timeFormat,
  liveIndex,
  autoFocusStepId,
  onReorder,
  onRename,
  onDurationChange,
  onDelete,
  onDurationFocus,
}: ScheduleTableProps) {
  const isTouch = useMediaQuery(TOUCH_QUERY);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const labelOf = (id: string | number) => steps.find((s) => s.id === id)?.label || 'step';
  const positionOf = (id: string | number) => steps.findIndex((s) => s.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${labelOf(active.id)}, position ${positionOf(active.id)} of ${steps.length}.`,
    onDragOver: ({ active, over }) =>
      over ? `${labelOf(active.id)} moved to position ${positionOf(over.id)} of ${steps.length}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `${labelOf(active.id)} dropped at position ${positionOf(over.id)}. Start times updated.` : undefined,
    onDragCancel: ({ active }) => `Reordering cancelled. ${labelOf(active.id)} returned to its position.`,
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = steps.findIndex((s) => s.id === active.id);
    const to = steps.findIndex((s) => s.id === over.id);
    if (from !== -1 && to !== -1) onReorder(arrayMove(steps, from, to));
  };

  return (
    <div className="table" role="group" aria-label="Activities, earliest first" data-tour="steps">
      <div className="table__intro">
        <h2>Activities</h2>
        <span>{steps.length} {steps.length === 1 ? 'step' : 'steps'}</span>
      </div>
      <div className="table__head" aria-hidden="true">
        <span>Start</span>
        <span>Activity</span>
        <span className="table__head-mins">Min</span>
        <span />
      </div>

      {/* Only the rows scroll; the summary above and these headings stay put. */}
      <div className="table__scroll">
        {steps.length === 0 ? (
          <p className="table__empty">No steps yet. Add a step to work back from your target.</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={onDragEnd}
            accessibility={{ announcements }}
          >
            <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <ol className="table__list">
                {computed.map((step, index) => (
                  <StepRow
                    key={step.id}
                    step={step}
                    timeFormat={timeFormat}
                    isLive={index === liveIndex}
                    autoFocus={step.id === autoFocusStepId}
                    onRename={onRename}
                    onDurationChange={onDurationChange}
                    onDelete={onDelete}
                    onDurationFocus={onDurationFocus}
                    swipeToDelete={isTouch}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
