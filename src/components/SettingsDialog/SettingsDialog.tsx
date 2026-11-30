import { useId, useRef, useState, type CSSProperties, type ChangeEvent, type ReactNode } from 'react';
import type { AppSettings, AppState, Palette, ThemePreference, TimeFormat } from '../../types';
import { USES_SAMPLE_DATA } from '../../data/initialState';
import { MAX_STEP_MINS, PALETTES, REMINDER_LEAD_OPTIONS, SLEEP_OPTIONS } from '../../data/settings';
import { useSystemScheme } from '../../hooks/useSystemScheme';
import { exportBackup, parseBackup } from '../../utils/backup';
import { formatDuration } from '../../utils/time';
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { Icon } from '../icons/icons';
import { Modal } from '../Modal/Modal';
import './SettingsDialog.css';

interface SettingsDialogProps {
  open: boolean;
  settings: AppSettings;
  state: AppState;
  onClose: () => void;
  onChange: (patch: Partial<AppSettings>) => void;
  onImport: (state: AppState, settings: AppSettings) => void;
  onReset: () => void;
  onNotify: (message: string) => void;
}

export function SettingsDialog(props: SettingsDialogProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} labelledBy="settings-title" variant="fullscreen">
      <SettingsBody {...props} />
    </Modal>
  );
}

const RESET_COPY = USES_SAMPLE_DATA
  ? {
      action: 'Reset to sample data',
      title: 'Reset to sample data?',
      message: 'All your schedules will be replaced with the sample schedules.',
      confirm: 'Reset',
      done: 'Reset to sample data',
    }
  : {
      action: 'Erase all data',
      title: 'Erase all data?',
      message: 'All your schedules will be deleted and you’ll start again with a single starter schedule.',
      confirm: 'Erase',
      done: 'All data erased',
    };

const CHIP_OPTIONS = [-30, -15, -10, -5, -1, 1, 5, 10, 15, 30];

function formatSigned(n: number) {
  return `${n > 0 ? '+' : '−'}${Math.abs(n)}m`;
}

// Mounted only while open, so drafts start from the saved values each time.
function SettingsBody({ settings, state, onClose, onChange, onImport, onReset, onNotify }: SettingsDialogProps) {
  const system = useSystemScheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const [durationDraft, setDurationDraft] = useState(String(settings.defaultDurationMins));
  const [pending, setPending] = useState<
    { kind: 'import'; state: AppState; settings: AppSettings } | { kind: 'reset' } | null
  >(null);
  const [importError, setImportError] = useState('');
  // Toasts render beneath the modal sheet, so feedback for actions that keep it open is shown inline.
  const [dataStatus, setDataStatus] = useState('');

  const commitDuration = () => {
    const n = Number(durationDraft);
    if (durationDraft !== '' && n >= 1) onChange({ defaultDurationMins: Math.min(MAX_STEP_MINS, n) });
    else setDurationDraft(String(settings.defaultDurationMins));
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }
    setImportError('');
    setDataStatus('');
    setPending({ kind: 'import', state: parsed.state, settings: parsed.settings });
  };

  const scheduleCount = state.schedules.length;

  return (
    <>
      <header className="settings__head">
        <div className="settings__title">
          <Icon name="settings" className="settings__title-icon" />
          <h1 id="settings-title" className="modal__title">
            Settings
          </h1>
        </div>
        <button type="button" className="btn btn--primary" onClick={onClose} data-autofocus>
          Done
        </button>
      </header>
      <div className="modal__body settings">
        <Section title="Appearance">
          <Segmented<Palette>
            label="Color"
            value={settings.palette}
            onChange={(palette) => onChange({ palette })}
            options={(Object.keys(PALETTES) as Palette[]).map((key) => ({
              value: key,
              label: PALETTES[key].label,
              swatch: PALETTES[key].swatch,
            }))}
          />
          <Segmented<ThemePreference>
            label="Theme"
            value={settings.theme}
            onChange={(theme) => onChange({ theme })}
            options={[
              { value: 'system', label: 'System', hint: system === 'dark' ? 'Dark' : 'Light' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
          <Segmented<TimeFormat>
            label="Time format"
            value={settings.timeFormat}
            onChange={(timeFormat) => onChange({ timeFormat })}
            options={[
              { value: '12h', label: '12-hour', hint: '6:55 AM' },
              { value: '24h', label: '24-hour', hint: '06:55' },
            ]}
          />
        </Section>

        <Section title="Steps">
          <label className="settings__row">
            <span className="settings__label">Default duration for new steps</span>
            <span className="settings__suffix-field">
              <input
                className="settings__input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="done"
                autoComplete="off"
                maxLength={3}
                value={durationDraft}
                onChange={(e) => setDurationDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                onBlur={commitDuration}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
                }}
              />
              <span aria-hidden="true">min</span>
            </span>
          </label>
          <fieldset className="settings__row settings__fieldset">
            <legend className="settings__label">Quick-adjust buttons</legend>
            <div className="settings__chips">
              {settings.quickAdjustMins.map((value, index) => (
                <span key={index} className="settings__select-wrap">
                  <select
                    className="settings__select"
                    aria-label={`Quick-adjust button ${index + 1}`}
                    value={value}
                    onChange={(e) => {
                      const next = [...settings.quickAdjustMins] as AppSettings['quickAdjustMins'];
                      next[index] = Number(e.target.value);
                      onChange({ quickAdjustMins: next });
                    }}
                  >
                    {(CHIP_OPTIONS.includes(value) ? CHIP_OPTIONS : [...CHIP_OPTIONS, value].sort((a, b) => a - b)).map(
                      (n) => (
                        <option key={n} value={n}>
                          {formatSigned(n)}
                        </option>
                      ),
                    )}
                  </select>
                  <Icon name="keyboard_arrow_down" className="settings__select-chevron" />
                </span>
              ))}
            </div>
          </fieldset>
        </Section>

        <Section title="Reminders">
          <label className="settings__row">
            <span className="settings__label">“Remind me” alert</span>
            <span className="settings__select-wrap">
              <select
                className="settings__select"
                value={settings.reminderLeadMins}
                onChange={(e) => onChange({ reminderLeadMins: Number(e.target.value) })}
              >
                {REMINDER_LEAD_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? 'At start time' : `${n} min before`}
                  </option>
                ))}
              </select>
              <Icon name="keyboard_arrow_down" className="settings__select-chevron" />
            </span>
          </label>
        </Section>

        <Section title="Sleep">
          <label className="settings__row">
            <span className="settings__label">Recommended sleep</span>
            <span className="settings__select-wrap">
              <select
                className="settings__select"
                value={settings.sleepMins}
                onChange={(e) => onChange({ sleepMins: Number(e.target.value) })}
              >
                {SLEEP_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {formatDuration(n)}
                  </option>
                ))}
              </select>
              <Icon name="keyboard_arrow_down" className="settings__select-chevron" />
            </span>
          </label>
          <p className="settings__note">Morning targets (before 12 PM) show when to go to sleep.</p>
        </Section>

        <Section title="Data">
          <p className="settings__note">
            {scheduleCount} {scheduleCount === 1 ? 'schedule' : 'schedules'}, stored on this device.
          </p>
          <div className="settings__actions">
            <button
              type="button"
              className="settings__action"
              onClick={() => {
                exportBackup(state, settings);
                setImportError('');
                setDataStatus('Backup downloaded.');
              }}
            >
              <Icon name="download" /> Export backup
            </button>
            <button
              type="button"
              className="settings__action"
              onClick={() => fileRef.current?.click()}
              aria-describedby={importError ? 'import-error' : undefined}
            >
              <Icon name="upload" /> Import backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={onFile}
            />
            <button
              type="button"
              className="settings__action settings__action--danger"
              onClick={() => setPending({ kind: 'reset' })}
            >
              <Icon name="restart_alt" /> {RESET_COPY.action}
            </button>
          </div>
          <p className="settings__status" role="status">
            {dataStatus}
          </p>
          <p id="import-error" className="settings__error" role="alert">
            {importError}
          </p>
        </Section>

        <ConfirmDialog
          open={pending?.kind === 'import'}
          title="Replace your data?"
          message={
            pending?.kind === 'import'
              ? `Your current schedules and settings will be replaced with the backup (${pending.state.schedules.length} schedules).`
              : ''
          }
          confirmLabel="Replace"
          onConfirm={() => {
            if (pending?.kind !== 'import') return;
            onImport(pending.state, pending.settings);
            onClose();
            onNotify('Backup imported');
          }}
          onClose={() => setPending(null)}
        />
        <ConfirmDialog
          open={pending?.kind === 'reset'}
          title={RESET_COPY.title}
          message={`${RESET_COPY.message} Settings are kept. Export a backup first if you might want them back.`}
          confirmLabel={RESET_COPY.confirm}
          onConfirm={() => {
            onReset();
            onClose();
            onNotify(RESET_COPY.done);
          }}
          onClose={() => setPending(null)}
        />
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className="settings__section" aria-labelledby={id}>
      <h2 id={id} className="settings__section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string; swatch?: { light: string; dark: string } }[];
  onChange: (value: T) => void;
}

function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  const name = useId();
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  return (
    <fieldset className="settings__row settings__fieldset">
      <legend className="settings__label">{label}</legend>
      <div className="segmented" style={{ '--count': options.length, '--index': index } as CSSProperties}>
        <span className="segmented__indicator" aria-hidden="true" />
        {options.map((option) => (
          <label key={option.value} className="segmented__option">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="segmented__text">
              {option.swatch && (
                <span
                  className="segmented__swatch"
                  aria-hidden="true"
                  style={{ '--swatch-light': option.swatch.light, '--swatch-dark': option.swatch.dark } as CSSProperties}
                />
              )}
              {option.label}
              {option.hint && <span className="segmented__hint">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
