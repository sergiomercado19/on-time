import type { Ref } from 'react';
import { Icon } from '../icons/icons';
import { Tooltip } from '../Tooltip/Tooltip';
import './ScheduleToolbar.css';

interface ScheduleToolbarProps {
  name: string;
  nameRef?: Ref<HTMLInputElement>;
  canDelete: boolean;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function ScheduleToolbar({ name, nameRef, canDelete, onRename, onDuplicate, onDelete }: ScheduleToolbarProps) {
  return (
    <div className="toolbar" data-tour="toolbar">
      <input
        ref={nameRef}
        className="toolbar__name"
        type="text"
        value={name}
        onChange={(e) => onRename(e.target.value)}
        placeholder="Schedule name"
        aria-label="Schedule name"
        enterKeyHint="done"
        autoComplete="off"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
        }}
      />
      <Tooltip text="Duplicate schedule">
        <button type="button" className="toolbar__btn" onClick={onDuplicate} aria-label="Duplicate schedule">
          <Icon name="content_copy" />
        </button>
      </Tooltip>
      <Tooltip text={canDelete ? 'Delete schedule' : 'Keep at least one schedule'}>
        <button
          type="button"
          className="toolbar__btn toolbar__btn--danger"
          onClick={onDelete}
          disabled={!canDelete}
          aria-label="Delete schedule"
        >
          <Icon name="delete" />
        </button>
      </Tooltip>
    </div>
  );
}
