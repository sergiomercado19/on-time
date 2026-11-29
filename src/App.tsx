import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnchorRow } from './components/AnchorRow';
import { BottomBar } from './components/BottomBar';
import { ConfirmDialog } from './components/ConfirmDialog';
import { InsertRoutineDialog } from './components/InsertRoutineDialog';
import { QuickAdjustChips } from './components/QuickAdjustChips';
import { SaveRoutineDialog } from './components/SaveRoutineDialog';
import { ScheduleTable } from './components/ScheduleTable';
import { ScheduleTabs } from './components/ScheduleTabs';
import { ScheduleToolbar } from './components/ScheduleToolbar';
import { SummaryBanner } from './components/SummaryBanner';
import { Toast } from './components/Toast';
import { useAppState } from './hooks/useAppState';
import { useKeyboardInset } from './hooks/useKeyboardInset';
import { useNowMinutes } from './hooks/useNow';
import { useToast } from './hooks/useToast';
import { copyText } from './utils/clipboard';
import { downloadIcs } from './utils/ics';
import { computeStartTimes, findLiveStepIndex, formatTime12, parseHHmm, totalDuration } from './utils/time';
import './App.css';

type DialogName = 'insert-routine' | 'save-routine' | 'delete-schedule' | null;

export default function App() {
  const { state, active, actions } = useAppState();
  const nowMins = useNowMinutes(15_000);
  const keyboardInset = useKeyboardInset();
  const { toast, show: showToast, dismiss: dismissToast } = useToast();

  const [dialog, setDialog] = useState<DialogName>(null);
  const [focusedDurationId, setFocusedDurationId] = useState<string | null>(null);
  const [autoFocusStepId, setAutoFocusStepId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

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
  const anchorTime12 = formatTime12(parseHHmm(active.anchorTime));

  useEffect(() => {
    setFocusedDurationId(null);
    setCopied(false);
  }, [active.id]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  // The new row has focused itself by now; clear so remounts (tab switch, undo) don't steal focus.
  useEffect(() => {
    if (autoFocusStepId) setAutoFocusStepId(null);
  }, [autoFocusStepId]);

  const handleCopy = async () => {
    const text = formatTime12(startMins ?? parseHHmm(active.anchorTime));
    const ok = await copyText(text);
    window.clearTimeout(copiedTimer.current);
    setCopied(ok);
    showToast(ok ? `Copied! ${text}` : 'Copy failed');
    if (ok) copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const handleExportIcs = () => {
    downloadIcs(active);
    showToast('Reminder downloaded — open it to add an alarm');
  };

  const handleAddStep = () => {
    const id = actions.addStep();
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

  // Chips sit just above the on-screen keyboard (iOS) or above the pinned footer otherwise.
  const chipsBottom = (keyboardInset > 0 ? keyboardInset : footerHeight) + 8;
  const focusedStillExists = focusedDurationId !== null && active.steps.some((s) => s.id === focusedDurationId);

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">
          <img className="app__logo" src="/favicon.svg" alt="" width="28" height="28" />
          <span className="app__title">OnTime</span>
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
          anchorTime12={anchorTime12}
          copied={copied}
          onCopy={handleCopy}
          onExportIcs={handleExportIcs}
        />
        <ScheduleTable
          steps={active.steps}
          computed={computed}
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

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
