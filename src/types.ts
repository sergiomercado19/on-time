export interface ActivityStep {
  id: string;
  label: string;
  durationMins: number;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  steps: Omit<ActivityStep, 'id'>[]; // Generates fresh UUIDs when inserted
}

export interface ScheduleVersion {
  id: string;
  name: string; // e.g., "8:00 AM Office", "Late Start", "Gym Day"
  anchorLabel: string; // e.g., "Arrive at Office"
  anchorTime: string; // 24-hour "HH:mm" format
  steps: ActivityStep[]; // Ordered top-to-bottom
}

export interface AppState {
  schedules: ScheduleVersion[];
  activeScheduleId: string;
  routines: RoutineTemplate[];
}

export interface ComputedStep extends ActivityStep {
  startMins: number; // minutes from midnight, 0–1439
}

export type ThemePreference = 'system' | 'light' | 'dark';
export type TimeFormat = '12h' | '24h';

export interface AppSettings {
  theme: ThemePreference;
  timeFormat: TimeFormat;
  defaultDurationMins: number;
  quickAdjustMins: [number, number, number];
  reminderLeadMins: number; // 0 = alert at start time
}
