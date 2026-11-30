import { Icon } from '../icons/icons';
import './BottomBar.css';

interface BottomBarProps {
  onAddStep: () => void;
}

export function BottomBar({ onAddStep }: BottomBarProps) {
  return (
    <div className="bottombar" data-tour="add-step">
      <button type="button" className="bottombar__btn bottombar__btn--primary" onClick={onAddStep}>
        <Icon name="add" /> Add Step
      </button>
    </div>
  );
}
