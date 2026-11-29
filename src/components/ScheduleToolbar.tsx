import { Icon } from './icons';
import './ScheduleToolbar.css';

interface ScheduleToolbarProps {
  name: string;
  canDelete: boolean;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export function ScheduleToolbar({ name, canDelete, onRename, onDuplicate, onDelete }: ScheduleToolbarProps) {
  return (
    <div className="toolbar">
      <input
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
      <button
        type="button"
        className="toolbar__btn"
        onClick={onDuplicate}
        aria-label="Duplicate schedule"
        title="Duplicate schedule"
      >
        <Icon name="content_copy" />
      </button>
      <button
        type="button"
        className="toolbar__btn toolbar__btn--danger"
        onClick={onDelete}
        disabled={!canDelete}
        aria-label="Delete schedule"
        title={canDelete ? 'Delete schedule' : 'Keep at least one schedule'}
      >
        <Icon name="delete" />
      </button>
    </div>
  );
}
