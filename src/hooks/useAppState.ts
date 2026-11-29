import { useCallback, useMemo } from 'react';
import type { ActivityStep, AppState, RoutineTemplate, ScheduleVersion } from '../types';
import { createSeedState } from '../data/seed';
import { createId } from '../utils/id';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'ontime:state:v1';

function isStep(v: unknown): v is ActivityStep {
  const s = v as ActivityStep;
  return !!s && typeof s.id === 'string' && typeof s.label === 'string' && typeof s.durationMins === 'number';
}

function isSchedule(v: unknown): v is ScheduleVersion {
  const s = v as ScheduleVersion;
  return (
    !!s &&
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    typeof s.anchorLabel === 'string' &&
    typeof s.anchorTime === 'string' &&
    Array.isArray(s.steps) &&
    s.steps.every(isStep)
  );
}

function isRoutine(v: unknown): v is RoutineTemplate {
  const r = v as RoutineTemplate;
  return !!r && typeof r.id === 'string' && typeof r.name === 'string' && Array.isArray(r.steps);
}

export function isAppState(v: unknown): v is AppState {
  const s = v as AppState;
  return (
    !!s &&
    Array.isArray(s.schedules) &&
    s.schedules.length > 0 &&
    s.schedules.every(isSchedule) &&
    typeof s.activeScheduleId === 'string' &&
    Array.isArray(s.routines) &&
    s.routines.every(isRoutine)
  );
}

function uniqueName(base: string, taken: string[]): string {
  if (!taken.includes(base)) return base;
  let n = 2;
  while (taken.includes(`${base} (${n})`)) n++;
  return `${base} (${n})`;
}

export function useAppState() {
  const [state, setState] = useLocalStorage<AppState>(STORAGE_KEY, createSeedState, isAppState);

  const active = useMemo(
    () => state.schedules.find((s) => s.id === state.activeScheduleId) ?? state.schedules[0],
    [state.schedules, state.activeScheduleId],
  );

  const updateActive = useCallback(
    (updater: (s: ScheduleVersion) => ScheduleVersion) => {
      setState((prev) => {
        const targetId = prev.schedules.some((s) => s.id === prev.activeScheduleId)
          ? prev.activeScheduleId
          : prev.schedules[0].id;
        return { ...prev, schedules: prev.schedules.map((s) => (s.id === targetId ? updater(s) : s)) };
      });
    },
    [setState],
  );

  const actions = useMemo(
    () => ({
      selectSchedule(id: string) {
        setState((prev) => ({ ...prev, activeScheduleId: id }));
      },
      createSchedule() {
        setState((prev) => {
          const schedule: ScheduleVersion = {
            id: createId(),
            name: uniqueName('New Schedule', prev.schedules.map((s) => s.name)),
            anchorLabel: 'Arrive',
            anchorTime: '09:00',
            steps: [{ id: createId(), label: 'Get ready', durationMins: 15 }],
          };
          return { ...prev, schedules: [...prev.schedules, schedule], activeScheduleId: schedule.id };
        });
      },
      duplicateSchedule(id: string) {
        setState((prev) => {
          const index = prev.schedules.findIndex((s) => s.id === id);
          if (index === -1) return prev;
          const source = prev.schedules[index];
          const copy: ScheduleVersion = {
            ...source,
            id: createId(),
            name: uniqueName(`${source.name} Copy`, prev.schedules.map((s) => s.name)),
            steps: source.steps.map((step) => ({ ...step, id: createId() })),
          };
          const schedules = [...prev.schedules];
          schedules.splice(index + 1, 0, copy);
          return { ...prev, schedules, activeScheduleId: copy.id };
        });
      },
      deleteSchedule(id: string) {
        setState((prev) => {
          if (prev.schedules.length <= 1) return prev;
          const index = prev.schedules.findIndex((s) => s.id === id);
          const schedules = prev.schedules.filter((s) => s.id !== id);
          const activeScheduleId =
            prev.activeScheduleId === id ? schedules[Math.max(0, index - 1)].id : prev.activeScheduleId;
          return { ...prev, schedules, activeScheduleId };
        });
      },
      renameSchedule(name: string) {
        updateActive((s) => ({ ...s, name }));
      },
      setAnchor(patch: Partial<Pick<ScheduleVersion, 'anchorLabel' | 'anchorTime'>>) {
        updateActive((s) => ({ ...s, ...patch }));
      },
      updateStep(stepId: string, patch: Partial<Omit<ActivityStep, 'id'>>) {
        updateActive((s) => ({
          ...s,
          steps: s.steps.map((step) => (step.id === stepId ? { ...step, ...patch } : step)),
        }));
      },
      adjustStepDuration(stepId: string, delta: number) {
        updateActive((s) => ({
          ...s,
          steps: s.steps.map((step) =>
            step.id === stepId ? { ...step, durationMins: Math.max(0, Math.min(999, step.durationMins + delta)) } : step,
          ),
        }));
      },
      addStep(durationMins: number): string {
        const id = createId();
        updateActive((s) => ({ ...s, steps: [...s.steps, { id, label: '', durationMins }] }));
        return id;
      },
      deleteStep(stepId: string) {
        updateActive((s) => ({ ...s, steps: s.steps.filter((step) => step.id !== stepId) }));
      },
      reorderSteps(steps: ActivityStep[]) {
        updateActive((s) => ({ ...s, steps }));
      },
      insertRoutine(routineId: string) {
        setState((prev) => {
          const routine = prev.routines.find((r) => r.id === routineId);
          if (!routine) return prev;
          // Unlinked copies: fresh ids so edits never affect the template.
          const copies = routine.steps.map((step) => ({ ...step, id: createId() }));
          return {
            ...prev,
            schedules: prev.schedules.map((s) =>
              s.id === prev.activeScheduleId ? { ...s, steps: [...s.steps, ...copies] } : s,
            ),
          };
        });
      },
      saveRoutine(name: string, steps: Omit<ActivityStep, 'id'>[]) {
        const routine: RoutineTemplate = {
          id: createId(),
          name,
          steps: steps.map(({ label, durationMins }) => ({ label, durationMins })),
        };
        setState((prev) => ({ ...prev, routines: [...prev.routines, routine] }));
      },
      deleteRoutine(routineId: string) {
        setState((prev) => ({ ...prev, routines: prev.routines.filter((r) => r.id !== routineId) }));
      },
      replaceAll(next: AppState) {
        setState(next);
      },
      resetToSample() {
        setState(createSeedState());
      },
    }),
    [setState, updateActive],
  );

  return { state, active, actions };
}
