import { Icon } from './icons';
import './BottomBar.css';

interface BottomBarProps {
  onAddStep: () => void;
  onInsertRoutine: () => void;
  onSaveRoutine: () => void;
  canSaveRoutine: boolean;
}

export function BottomBar({ onAddStep, onInsertRoutine, onSaveRoutine, canSaveRoutine }: BottomBarProps) {
  return (
    <div className="bottombar">
      <button type="button" className="bottombar__btn bottombar__btn--primary" onClick={onAddStep}>
        <Icon name="add" /> Add Step
      </button>
      <button type="button" className="bottombar__btn" onClick={onInsertRoutine}>
        Insert Routine
      </button>
      <button type="button" className="bottombar__btn" onClick={onSaveRoutine} disabled={!canSaveRoutine}>
        Save as Routine
      </button>
    </div>
  );
}
