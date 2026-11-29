import type { RoutineTemplate } from '../types';
import { formatDuration, totalDuration } from '../utils/time';
import { Icon } from './icons';
import { Modal } from './Modal';
import './RoutineDialogs.css';

interface InsertRoutineDialogProps {
  open: boolean;
  routines: RoutineTemplate[];
  onClose: () => void;
  onInsert: (id: string) => void;
  onDelete: (id: string) => void;
}

export function InsertRoutineDialog({ open, routines, onClose, onInsert, onDelete }: InsertRoutineDialogProps) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="insert-routine-title" variant="sheet">
      <div className="modal__body">
        <div className="routine-head">
          <h1 id="insert-routine-title" className="modal__title">
            Insert Routine
          </h1>
          <button type="button" className="btn btn--ghost" onClick={onClose} data-autofocus>
            Close
          </button>
        </div>
        {routines.length === 0 ? (
          <p className="modal__text">No routines yet. Use “Save as Routine” to create one from your steps.</p>
        ) : (
          <ul className="routine-list">
            {routines.map((routine) => (
              <li key={routine.id} className="routine-list__item">
                <button
                  type="button"
                  className="routine-list__pick"
                  onClick={() => {
                    onInsert(routine.id);
                    onClose();
                  }}
                >
                  <span className="routine-list__name">
                    {routine.name} <span className="routine-list__total">• {formatDuration(totalDuration(routine.steps))}</span>
                  </span>
                  <span className="routine-list__steps">
                    {routine.steps.map((s) => `${s.label || 'Untitled'} ${s.durationMins}m`).join(' · ')}
                  </span>
                </button>
                <button
                  type="button"
                  className="routine-list__delete"
                  aria-label={`Delete routine ${routine.name}`}
                  onClick={() => onDelete(routine.id)}
                >
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
