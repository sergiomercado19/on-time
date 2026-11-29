import type { AppSettings, AppState } from '../types';
import { normalizeSettings } from '../data/settings';
import { isAppState, pickAppState } from '../hooks/useAppState';
import { downloadFile } from './download';

const BACKUP_APP = 'ontime';
const BACKUP_VERSION = 1;

interface BackupFile {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  state: AppState;
  settings: AppSettings;
}

export function exportBackup(state: AppState, settings: AppSettings, now = new Date()): void {
  const backup: BackupFile = { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), state, settings };
  const date = now.toISOString().slice(0, 10);
  downloadFile(`ontime-backup-${date}.json`, JSON.stringify(backup, null, 2), 'application/json');
}

export type ParsedBackup = { ok: true; state: AppState; settings: AppSettings } | { ok: false; error: string };

export function parseBackup(text: string): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file isn’t valid JSON.' };
  }
  const backup = data as Partial<BackupFile>;
  if (!backup || backup.app !== BACKUP_APP) {
    return { ok: false, error: 'That file isn’t an OnTime backup.' };
  }
  if (typeof backup.version !== 'number' || backup.version > BACKUP_VERSION) {
    return { ok: false, error: 'This backup is from a newer version of OnTime.' };
  }
  if (!isAppState(backup.state)) {
    return { ok: false, error: 'The backup’s schedules are missing or damaged.' };
  }
  return { ok: true, state: pickAppState(backup.state), settings: normalizeSettings(backup.settings) };
}
