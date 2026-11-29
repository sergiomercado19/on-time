import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnchorRow } from './components/AnchorRow';
import { BottomBar } from './components/BottomBar';
import { ConfirmDialog } from './components/ConfirmDialog';
import { InsertRoutineDialog } from './components/InsertRoutineDialog';
import { QuickAdjustChips } from './components/QuickAdjustChips';
import { SaveRoutineDialog } from './components/SaveRoutineDialog';
import { SettingsDialog } from './components/SettingsDialog';
import { ScheduleTable } from './components/ScheduleTable';
import { ScheduleTabs } from './components/ScheduleTabs';
import { ScheduleToolbar } from './components/ScheduleToolbar';
import { SummaryBanner } from './components/SummaryBanner';
import { Toast } from './components/Toast';
import { Icon } from './components/icons';
import { useAppState } from './hooks/useAppState';
import { useKeyboardInset } from './hooks/useKeyboardInset';
import { useNowMinutes } from './hooks/useNow';
import { useSettings } from './hooks/useSettings';
import { useToast } from './hooks/useToast';
import { downloadIcs } from './utils/ics';
import { computeStartTimes, findLiveStepIndex, totalDuration } from './utils/time';
import './App.css';

type DialogName = 'insert-routine' | 'save-routine' | 'delete-schedule' | 'settings' | null;

export default function App() {
  const { state, active, actions } = useAppState();
  const { settings, update: updateSettings, replace: replaceSettings } = useSettings();
  const nowMins = useNowMinutes(15_000);
  const keyboardInset = useKeyboardInset();
  const { toast, show: showToast, dismiss: dismissToast } = useToast();

  const [dialog, setDialog] = useState<DialogName>(null);
  const [focusedDurationId, setFocusedDurationId] = useState<string | null>(null);
  const [autoFocusStepId, setAutoFocusStepId] = useState<string | null>(null);

  const footerRef = useRef<HTMLElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new ResizeObserver(() => setFooterHeight(footer.offsetHeight));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const computed = useMemo(() => computeStartTimes(active.anchorTime, active.steps), [active.anchorTime, active.steps]);
  const totalMins = useMemo(() => totalDuration(active.steps), [active.steps]);
  const liveIndex = useMemo(() => findLiveStepIndex(computed, nowMins), [computed, nowMins]);
  const startMins = computed.length > 0 ? computed[0].startMins : null;

  useEffect(() => {
    setFocusedDurationId(null);
  }, [active.id]);

  // The new row has focused itself by now; clear so remounts (tab switch, undo) don't steal focus.
  useEffect(() => {
    if (autoFocusStepId) setAutoFocusStepId(null);
  }, [autoFocusStepId]);

  const handleExportIcs = () => {
    downloadIcs(active, { leadMins: settings.reminderLeadMins, timeFormat: settings.timeFormat });
    showToast('Reminder downloaded — open it to add an alarm');
  };

  const handleAddStep = () => {
    const id = actions.addStep(settings.defaultDurationMins);
    setAutoFocusStepId(id);
  };

  const handleDeleteStep = useCallback(
    (stepId: string) => {
      const scheduleId = active.id;
      const previous = active.steps;
      const removed = previous.find((s) => s.id === stepId);
      actions.deleteStep(stepId);
      showToast(`Deleted “${removed?.label || 'step'}”`, {
        label: 'Undo',
        onAction: () => {
          actions.selectSchedule(scheduleId);
          actions.reorderSteps(previous);
        },
      });
    },
    [actions, active.id, active.steps, showToast],
  );

  const handleRename = useCallback((id: string, label: string) => actions.updateStep(id, { label }), [actions]);
  const handleDuration = useCallback(
    (id: string, durationMins: number) => actions.updateStep(id, { durationMins }),
    [actions],
  );

  // Floating UI sits just above the on-screen keyboard (iOS) or above the pinned footer otherwise.
  const overlayBottom = keyboardInset > 0 ? keyboardInset : footerHeight;
  const chipsBottom = overlayBottom + 8;
  const focusedStillExists = focusedDurationId !== null && active.steps.some((s) => s.id === focusedDurationId);
  // Stack toasts above the quick-adjust chips (~56px tall) when they're showing.
  const toastBottom = overlayBottom + (focusedStillExists ? 64 : 0);

  return (
    <div className="app" style={{ '--toast-bottom': `${toastBottom}px` } as CSSProperties}>
      <header className="app__header">
        <div className="app__brand">
          <img className="app__logo" src="/favicon.svg" alt="" width="28" height="28" />
          <span className="app__title">OnTime</span>
          <button
            type="button"
            className="app__settings"
            onClick={() => setDialog('settings')}
            aria-label="Settings"
            title="Settings"
          >
            <Icon name="settings" />
          </button>
        </div>
        <ScheduleTabs
          schedules={state.schedules}
          activeId={active.id}
          onSelect={actions.selectSchedule}
          onCreate={() => {
            actions.createSchedule();
            showToast('New schedule created');
          }}
        />
      </header>

      <main className="app__main" id="schedule-panel" role="tabpanel" aria-label={active.name || 'Schedule'}>
        <ScheduleToolbar
          name={active.name}
          canDelete={state.schedules.length > 1}
          onRename={actions.renameSchedule}
          onDuplicate={() => {
            actions.duplicateSchedule(active.id);
            showToast('Schedule duplicated');
          }}
          onDelete={() => setDialog('delete-schedule')}
        />
        <SummaryBanner
          startMins={startMins}
          totalMins={totalMins}
          anchorLabel={active.anchorLabel}
          anchorTime={active.anchorTime}
          timeFormat={settings.timeFormat}
          onExportIcs={handleExportIcs}
        />
        <ScheduleTable
          steps={active.steps}
          computed={computed}
          timeFormat={settings.timeFormat}
          liveIndex={liveIndex}
          autoFocusStepId={autoFocusStepId}
          onReorder={actions.reorderSteps}
          onRename={handleRename}
          onDurationChange={handleDuration}
          onDelete={handleDeleteStep}
          onDurationFocus={setFocusedDurationId}
        />
      </main>

      <footer className="app__footer" ref={footerRef}>
        <AnchorRow label={active.anchorLabel} time={active.anchorTime} onChange={actions.setAnchor} />
        <BottomBar
          onAddStep={handleAddStep}
          onInsertRoutine={() => setDialog('insert-routine')}
          onSaveRoutine={() => setDialog('save-routine')}
          canSaveRoutine={active.steps.length > 0}
        />
      </footer>

      {focusedStillExists && (
        <QuickAdjustChips
          values={settings.quickAdjustMins}
          bottomOffset={chipsBottom}
          onAdjust={(delta) => actions.adjustStepDuration(focusedDurationId!, delta)}
        />
      )}

      <InsertRoutineDialog
        open={dialog === 'insert-routine'}
        routines={state.routines}
        onClose={() => setDialog(null)}
        onInsert={(id) => {
          const routine = state.routines.find((r) => r.id === id);
          actions.insertRoutine(id);
          showToast(`Inserted “${routine?.name ?? 'routine'}”`);
        }}
        onDelete={actions.deleteRoutine}
      />
      <SaveRoutineDialog
        open={dialog === 'save-routine'}
        steps={active.steps}
        defaultName={`${active.name} Routine`}
        onClose={() => setDialog(null)}
        onSave={(name, steps) => {
          actions.saveRoutine(name, steps);
          showToast(`Saved routine “${name}”`);
        }}
      />
      <ConfirmDialog
        open={dialog === 'delete-schedule'}
        title="Delete this schedule?"
        message={`“${active.name || 'Untitled'}” and its ${active.steps.length} steps will be removed.`}
        confirmLabel="Delete"
        onConfirm={() => actions.deleteSchedule(active.id)}
        onClose={() => setDialog(null)}
      />

      <SettingsDialog
        open={dialog === 'settings'}
        settings={settings}
        state={state}
        onClose={() => setDialog(null)}
        onChange={updateSettings}
        onImport={(nextState, nextSettings) => {
          actions.replaceAll(nextState);
          replaceSettings(nextSettings);
        }}
        onReset={actions.resetToSample}
        onNotify={showToast}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
