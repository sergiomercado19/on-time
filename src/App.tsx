import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { AnchorRow } from './components/AnchorRow/AnchorRow';
import { BottomBar } from './components/BottomBar/BottomBar';
import { ClockAlarmDialog } from './components/ClockAlarmDialog/ClockAlarmDialog';
import { ConfirmDialog } from './components/ConfirmDialog/ConfirmDialog';
import { QuickAdjustChips } from './components/QuickAdjustChips/QuickAdjustChips';
import { SettingsDialog } from './components/SettingsDialog/SettingsDialog';
import { ScheduleTable } from './components/ScheduleTable/ScheduleTable';
import { ScheduleTabs } from './components/ScheduleTabs/ScheduleTabs';
import { ScheduleToolbar } from './components/ScheduleToolbar/ScheduleToolbar';
import { SummaryBanner } from './components/SummaryBanner/SummaryBanner';
import { Toast } from './components/Toast/Toast';
import { Icon } from './components/icons/icons';
import { Logo } from './components/Logo/Logo';
import { Tooltip } from './components/Tooltip/Tooltip';
import { Tutorial } from './components/Tutorial/Tutorial';
import { useAppState } from './hooks/useAppState';
import { useKeyboardInset } from './hooks/useKeyboardInset';
import { useNowMinutes } from './hooks/useNow';
import { useSettings } from './hooks/useSettings';
import { useToast } from './hooks/useToast';
import { downloadIcs } from './utils/ics';
import {
  CLOCK_ALARM_SHORTCUT_NAME,
  clockAlarmShortcutUrl,
  CLOCK_ALARM_SHORTCUT_INSTALL_URL,
  planClockAlarms,
  sameClockAlarms,
  type ClockAlarmPlan,
} from './utils/clockAlarms';
import { bedtimeMins, computeStartTimes, findLiveStepIndex, totalDuration } from './utils/time';
import './App.css';

type DialogName = 'delete-schedule' | 'settings' | 'clock-alarms' | null;

export default function App() {
  const { state, active, actions } = useAppState();
  const { settings, update: updateSettings, replace: replaceSettings } = useSettings();
  const nowMins = useNowMinutes(15_000);
  const keyboardInset = useKeyboardInset();
  const { toast, show: showToast, dismiss: dismissToast } = useToast();

  const [dialog, setDialog] = useState<DialogName>(null);
  const [alarmPlan, setAlarmPlan] = useState<ClockAlarmPlan | null>(null);
  const [focusedDurationId, setFocusedDurationId] = useState<string | null>(null);
  const [autoFocusStepId, setAutoFocusStepId] = useState<string | null>(null);

  const footerRef = useRef<HTMLElement>(null);
  const scheduleNameRef = useRef<HTMLInputElement>(null);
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

  const handleSetClockAlarms = () => {
    const now = new Date();
    const fresh = planClockAlarms(active, now);
    // Only hand off the exact alarms the user reviewed; otherwise show the new plan instead.
    if (!fresh.ok || !alarmPlan || !sameClockAlarms(alarmPlan, fresh)) {
      setAlarmPlan(fresh);
      showToast('Alarm times changed. Check the updated list, then try again.');
      return;
    }
    try {
      window.location.href = clockAlarmShortcutUrl(fresh, CLOCK_ALARM_SHORTCUT_NAME, now);
      setDialog(null);
    } catch (error) {
      setAlarmPlan(planClockAlarms(active));
      showToast(error instanceof Error ? error.message : 'Could not open Shortcuts. Try again.');
    }
  };

  const handleExportIcs = () => {
    downloadIcs(active, { leadMins: settings.reminderLeadMins, timeFormat: settings.timeFormat });
    showToast('Reminder downloaded — open it to add it to your calendar');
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

  // Toasts sit just above the on-screen keyboard (iOS) or above the pinned footer otherwise.
  const toastBottom = keyboardInset > 0 ? keyboardInset : footerHeight;
  const focusedStillExists = focusedDurationId !== null && active.steps.some((s) => s.id === focusedDurationId);
  const editingDurationWithKeyboard = focusedStillExists && keyboardInset > 0;

  useLayoutEffect(() => {
    if (!editingDurationWithKeyboard || !focusedDurationId) return;
    const field = document.querySelector<HTMLElement>(`[data-duration-for="${CSS.escape(focusedDurationId)}"]`);
    if (field && field === document.activeElement) field.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [editingDurationWithKeyboard, focusedDurationId, keyboardInset]);

  return (
    <div
      className={`app${editingDurationWithKeyboard ? ' app--keyboard-edit' : ''}`}
      style={
        {
          '--toast-bottom': `${toastBottom}px`,
          '--keyboard-bottom': `${window.innerHeight - keyboardInset}px`,
        } as CSSProperties
      }
    >
      <header className="app__header">
        <div className="app__brand">
          <Logo />
          <span className="app__title">OnTime</span>
          <Tooltip text="Settings" className="app__settings-anchor">
            <button
              type="button"
              className="app__settings"
              onClick={() => setDialog('settings')}
              aria-label="Settings"
              data-tour="settings"
            >
              <Icon name="settings" />
            </button>
          </Tooltip>
        </div>
        <ScheduleTabs
          schedules={state.schedules}
          activeId={active.id}
          onSelect={actions.selectSchedule}
          onMove={actions.moveSchedule}
          onCreate={() => {
            flushSync(() => actions.createSchedule());
            scheduleNameRef.current?.focus();
            scheduleNameRef.current?.select();
            showToast('New schedule created');
          }}
        />
      </header>

      <main className="app__main" id="schedule-panel" role="tabpanel" aria-label={active.name || 'Schedule'}>
        <ScheduleToolbar
          name={active.name}
          nameRef={scheduleNameRef}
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
          bedtimeMins={bedtimeMins(active.anchorTime, startMins, settings.sleepMins)}
          totalMins={totalMins}
          anchorLabel={active.anchorLabel}
          anchorTime={active.anchorTime}
          timeFormat={settings.timeFormat}
          onExportIcs={handleExportIcs}
          onPreviewClockAlarms={document.documentElement.dataset.platform === 'ios' ? () => {
            setAlarmPlan(planClockAlarms(active));
            setDialog('clock-alarms');
          } : undefined}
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
        <AnchorRow
          label={active.anchorLabel}
          time={active.anchorTime}
          timeFormat={settings.timeFormat}
          onChange={actions.setAnchor}
        />
        <BottomBar onAddStep={handleAddStep} />
      </footer>

      {focusedStillExists && (
        <QuickAdjustChips
          values={settings.quickAdjustMins}
          stepId={focusedDurationId!}
          onAdjust={(delta) => actions.adjustStepDuration(focusedDurationId!, delta)}
        />
      )}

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
        onReset={actions.resetData}
        onNotify={showToast}
      />

      <ClockAlarmDialog
        open={dialog === 'clock-alarms'}
        plan={alarmPlan}
        timeFormat={settings.timeFormat}
        shortcutName={CLOCK_ALARM_SHORTCUT_NAME}
        shortcutInstallUrl={CLOCK_ALARM_SHORTCUT_INSTALL_URL}
        onClose={() => setDialog(null)}
        onSetAlarms={handleSetClockAlarms}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
      <Tutorial />
    </div>
  );
}
