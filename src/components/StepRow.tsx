import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { memo, useState } from 'react';
import type { ComputedStep, TimeFormat } from '../types';
import { formatTime } from '../utils/time';
import { Icon } from './icons';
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
}

const MAX_DURATION = 999;

export const StepRow = memo(function StepRow({
  step,
  timeFormat,
  isLive,
  autoFocus,
  onRename,
  onDurationChange,
  onDelete,
  onDurationFocus,
}: StepRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
  });
  // Non-null only while the field is temporarily empty, so chip adjustments always show through.
  const [draft, setDraft] = useState<string | null>(null);
  const time = formatTime(step.startMins, timeFormat);
  const name = step.label || 'Untitled step';

  const className = ['row', isLive && 'row--live', isDragging && 'row--dragging'].filter(Boolean).join(' ');

  return (
    <li
      ref={setNodeRef}
      className={className}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-current={isLive ? 'step' : undefined}
    >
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

      <button type="button" className="row__delete" aria-label={`Delete ${name}`} onClick={() => onDelete(step.id)}>
        <Icon name="close" />
      </button>
    </li>
  );
});
