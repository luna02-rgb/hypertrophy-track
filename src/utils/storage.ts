import { DAY_BY_ID, EXERCISE_BY_ID } from '../data/routine';
import { calculateEpley1RM, calculateSetTonnage } from './science';
import type { RestTimerState } from '../components/RestTimer';
import type { AppState, DayId, WorkoutSession } from '../types';

export const STORAGE_KEY = 'hypertrophy_track_state_v1';
export const REST_TIMER_STORAGE_KEY = 'hypertrophy_track_rest_timer_v1';

const VALID_DAY_IDS = new Set<DayId>(['day-1', 'day-2', 'day-3', 'day-4']);

export function getDefaultTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  try {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    sessions: [],
    activeDraft: null,
    exerciseConfigs: {},
    settings: {
      theme: getDefaultTheme(),
      autoStartRestTimer: true,
      soundEnabled: true,
    },
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultState();

    const defaults = createDefaultState();
    return {
      version: 1,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions.filter(isValidSession) : [],
      activeDraft: parsed.activeDraft && VALID_DAY_IDS.has(parsed.activeDraft.dayId)
        ? parsed.activeDraft
        : null,
      exerciseConfigs:
        parsed.exerciseConfigs && typeof parsed.exerciseConfigs === 'object'
          ? parsed.exerciseConfigs
          : {},
      settings: {
        theme:
          parsed.settings?.theme === 'light' || parsed.settings?.theme === 'dark'
            ? parsed.settings.theme
            : defaults.settings.theme,
        autoStartRestTimer:
          typeof parsed.settings?.autoStartRestTimer === 'boolean'
            ? parsed.settings.autoStartRestTimer
            : true,
        soundEnabled:
          typeof parsed.settings?.soundEnabled === 'boolean'
            ? parsed.settings.soundEnabled
            : true,
      },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage errors silently
  }
}

export function loadRestTimerState(): RestTimerState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(REST_TIMER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RestTimerState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (
      typeof parsed.exerciseName !== 'string' ||
      typeof parsed.totalSec !== 'number' ||
      typeof parsed.remainingSec !== 'number' ||
      typeof parsed.paused !== 'boolean' ||
      typeof parsed.finished !== 'boolean'
    ) {
      return null;
    }

    const endsAt = typeof parsed.endsAt === 'number' ? parsed.endsAt : null;

    if (!parsed.paused && !parsed.finished && endsAt !== null) {
      const diffMs = endsAt - Date.now();
      if (diffMs < -10 * 60 * 1000) {
        window.localStorage.removeItem(REST_TIMER_STORAGE_KEY);
        return null;
      }
      if (diffMs <= 0) {
        return {
          exerciseName: parsed.exerciseName,
          totalSec: parsed.totalSec,
          remainingSec: 0,
          endsAt: null,
          paused: false,
          finished: true,
        };
      }
      return {
        exerciseName: parsed.exerciseName,
        totalSec: parsed.totalSec,
        remainingSec: Math.ceil(diffMs / 1000),
        endsAt,
        paused: false,
        finished: false,
      };
    }

    return {
      exerciseName: parsed.exerciseName,
      totalSec: parsed.totalSec,
      remainingSec: Math.max(0, parsed.remainingSec),
      endsAt,
      paused: parsed.paused,
      finished: parsed.finished,
    };
  } catch {
    return null;
  }
}

export function saveRestTimerState(timer: RestTimerState | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!timer) {
      window.localStorage.removeItem(REST_TIMER_STORAGE_KEY);
    } else {
      window.localStorage.setItem(REST_TIMER_STORAGE_KEY, JSON.stringify(timer));
    }
  } catch {
    // Ignore quota or storage errors silently
  }
}

function isValidSession(item: unknown): item is WorkoutSession {
  if (!item || typeof item !== 'object') return false;
  const s = item as Partial<WorkoutSession>;
  return (
    typeof s.id === 'string' &&
    typeof s.dayId === 'string' &&
    VALID_DAY_IDS.has(s.dayId as DayId) &&
    typeof s.completedAt === 'string' &&
    Array.isArray(s.exercises)
  );
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportBackupJSON(state: AppState): string {
  const today = new Date().toISOString().slice(0, 10);
  const filename = `hypertrophy-respaldo-${today}.json`;
  const payload = JSON.stringify(
    {
      ...state,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  triggerDownload(blob, filename);
  return filename;
}

export function parseBackupJSON(
  text: string
): { ok: true; state: AppState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(text) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'El archivo no contiene un objeto JSON válido.' };
    }
    if (!Array.isArray(parsed.sessions)) {
      return { ok: false, error: 'El respaldo JSON no tiene la lista "sessions".' };
    }
    const validSessions = parsed.sessions.filter(isValidSession);
    if (parsed.sessions.length > 0 && validSessions.length === 0) {
      return { ok: false, error: 'Las sesiones dentro del archivo no tienen el formato esperado.' };
    }
    const defaults = createDefaultState();
    return {
      ok: true,
      state: {
        version: 1,
        sessions: validSessions,
        activeDraft: null,
        exerciseConfigs:
          parsed.exerciseConfigs && typeof parsed.exerciseConfigs === 'object'
            ? parsed.exerciseConfigs
            : {},
        settings: {
          theme:
            parsed.settings?.theme === 'light' || parsed.settings?.theme === 'dark'
              ? parsed.settings.theme
              : defaults.settings.theme,
          autoStartRestTimer:
            typeof parsed.settings?.autoStartRestTimer === 'boolean'
              ? parsed.settings.autoStartRestTimer
              : true,
          soundEnabled:
            typeof parsed.settings?.soundEnabled === 'boolean'
              ? parsed.settings.soundEnabled
              : true,
        },
      },
    };
  } catch {
    return { ok: false, error: 'No se pudo leer el JSON. Verifica que el archivo no esté corrupto.' };
  }
}

function escapeCSVField(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildHistoryCSVString(sessions: WorkoutSession[]): string {
  const headers = [
    'Fecha',
    'Día',
    'Duración (min)',
    'Ejercicio',
    'Grupos Musculares',
    'Serie #',
    'Peso (kg)',
    'Repeticiones',
    'RIR',
    'Tonelaje (kg)',
    '1RM Estimado Epley (kg)',
    'Técnica Avanzada',
    'Notas de Sesión',
  ];

  const sorted = [...sessions].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );

  const rows: string[] = [headers.map(escapeCSVField).join(',')];

  for (const session of sorted) {
    const day = DAY_BY_ID[session.dayId];
    const dateStr = new Date(session.completedAt).toISOString().slice(0, 10);
    const durMin = Math.round(session.durationSec / 60);

    for (const exLog of session.exercises) {
      const ex = EXERCISE_BY_ID[exLog.exerciseId];
      if (!ex) continue;
      exLog.sets.forEach((set, idx) => {
        if (!set.completed) return;
        const tonnage = calculateSetTonnage(set);
        const e1rm = calculateEpley1RM(set.weightKg, set.reps);
        rows.push(
          [
            dateStr,
            day ? `${day.shortName} - ${day.title}` : session.dayId,
            durMin,
            exLog.usingAlternative && ex.alternative
              ? `${ex.alternative.name} (reemplazo de ${ex.name})`
              : ex.name,
            ex.muscleDisplay,
            idx + 1,
            set.weightKg,
            set.reps,
            set.rir ?? '',
            tonnage,
            e1rm,
            set.usedAdvancedTechnique ? ex.advancedTechnique?.shortLabel ?? 'Sí' : 'No',
            session.notes || '',
          ]
            .map(escapeCSVField)
            .join(',')
        );
      });
    }
  }

  return '\uFEFF' + rows.join('\r\n');
}

export function exportHistoryCSV(sessions: WorkoutSession[]): string {
  const today = new Date().toISOString().slice(0, 10);
  const filename = `hypertrophy-historial-${today}.csv`;
  const csvContent = buildHistoryCSVString(sessions);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, filename);
  return filename;
}
