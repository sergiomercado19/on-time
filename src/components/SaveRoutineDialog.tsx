import { useState, type FormEvent } from 'react';
import type { ActivityStep } from '../types';
import { formatDuration, totalDuration } from '../utils/time';
import { Modal } from './Modal';
import './RoutineDialogs.css';

interface SaveRoutineDialogProps {
  open: boolean;
  steps: ActivityStep[];
  defaultName: string;
  onClose: () => void;
  onSave: (name: string, steps: ActivityStep[]) => void;
}

export function SaveRoutineDialog(props: SaveRoutineDialogProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} labelledBy="save-routine-title">
      <SaveRoutineForm {...props} />
    </Modal>
  );
}

// Mounted only while open, so every opening starts with fresh selections.
function SaveRoutineForm({ steps, defaultName, onClose, onSave }: SaveRoutineDialogProps) {
  const [name, setName] = useState(defaultName);
  const [selected, setSelected] = useState(() => new Set(steps.map((s) => s.id)));
  const chosen = steps.filter((s) => selected.has(s.id));
  const canSave = name.trim() !== '' && chosen.length > 0;

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSave(name.trim(), chosen);
    onClose();
  };

  return (
    <form className="modal__body" onSubmit={submit}>
      <h1 id="save-routine-title" className="modal__title">
        Save as Routine
      </h1>
      <label className="field">
        <span className="field__label">Routine name</span>
        <input
          className="field__input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          enterKeyHint="done"
          autoComplete="off"
          required
          data-autofocus
        />
      </label>

      <fieldset className="step-picker">
        <legend className="field__label">
          Steps to include · {formatDuration(totalDuration(chosen))}
        </legend>
        {steps.map((step) => (
          <label key={step.id} className="step-picker__item">
            <input type="checkbox" checked={selected.has(step.id)} onChange={() => toggle(step.id)} />
            <span className="step-picker__label">{step.label || 'Untitled step'}</span>
            <span className="step-picker__mins">{step.durationMins}m</span>
          </label>
        ))}
      </fieldset>

      <div className="modal__actions">
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={!canSave}>
          Save Routine
        </button>
      </div>
    </form>
  );
}
