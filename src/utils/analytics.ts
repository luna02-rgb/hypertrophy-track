import { formatDateKey, formatShortDate, formatWeightKg } from './format';
import {
  calculateEpley1RM,
  calculateSessionCompletedSets,
  calculateSessionTonnage,
  calculateSetTonnage,
} from './science';
import type { DayId, ExerciseLog, WorkoutSession } from '../types';

export interface WeekBucket {
  weekKey: string; // YYYY-MM-DD (Monday)
  weekNumber: number;
  label: string; // "Semana 1"
  rangeLabel: string; // "14 dic – 20 dic"
  startDate: Date;
  endDate: Date;
  sessions: WorkoutSession[];
  completedDaysCount: number;
  adherencePct: number;
  totalTonnageKg: number;
  totalCompletedSets: number;
  avgDurationSec: number;
  tonnageDeltaPct: number | null;
}

export interface ExerciseWeekPoint {
  weekKey: string;
  weekNumber: number;
  weekLabel: string;
  shortLabel: string;
  dateLabel: string;
  maxWeightKg: number;
  totalVolumeKg: number;
  estimated1RM: number;
  setsSummary: string;
  avgRir: number | null;
  usedAdvanced: boolean;
  hasData: boolean;
}

export interface LastExerciseReference {
  sessionId: string;
  dayId: DayId;
  completedAt: string;
  dateLabel: string;
  log: ExerciseLog;
  summaryText: string;
}

export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getSundayOfWeek(monday: Date): Date {
  const d = new Date(monday);
  d.setDate(d.getDate() + 6);
  d.setHours(23, 59, 59, 999);
  return d;
}

function formatWeekRange(monday: Date): string {
  const sunday = getSundayOfWeek(monday);
  const start = monday.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const end = sunday.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  return `${start} – ${end}`;
}

export function groupSessionsByWeek(
  sessions: WorkoutSession[],
  includeCurrentWeek = true
): WeekBucket[] {
  const map = new Map<string, { monday: Date; sessions: WorkoutSession[] }>();

  for (const session of sessions) {
    const dt = new Date(session.completedAt);
    if (Number.isNaN(dt.getTime())) continue;
    const monday = getMondayOfWeek(dt);
    const key = formatDateKey(monday);
    const existing = map.get(key);
    if (existing) {
      existing.sessions.push(session);
    } else {
      map.set(key, { monday, sessions: [session] });
    }
  }

  if (includeCurrentWeek) {
    const currentMonday = getMondayOfWeek(new Date());
    const currentKey = formatDateKey(currentMonday);
    if (!map.has(currentKey)) {
      map.set(currentKey, { monday: currentMonday, sessions: [] });
    }
  }

  const sortedEntries = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));

  const buckets: WeekBucket[] = sortedEntries.map(([weekKey, entry], idx) => {
    const sortedSessions = [...entry.sessions].sort(
      (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );
    const uniqueDays = new Set(sortedSessions.map((s) => s.dayId)).size;
    const totalTonnageKg = sortedSessions.reduce((sum, s) => sum + calculateSessionTonnage(s), 0);
    const totalCompletedSets = sortedSessions.reduce(
      (sum, s) => sum + calculateSessionCompletedSets(s),
      0
    );
    const avgDurationSec = sortedSessions.length
      ? Math.round(sortedSessions.reduce((sum, s) => sum + s.durationSec, 0) / sortedSessions.length)
      : 0;

    return {
      weekKey,
      weekNumber: idx + 1,
      label: `Semana ${idx + 1}`,
      rangeLabel: formatWeekRange(entry.monday),
      startDate: entry.monday,
      endDate: getSundayOfWeek(entry.monday),
      sessions: sortedSessions,
      completedDaysCount: uniqueDays,
      adherencePct: Math.min(100, Math.round((uniqueDays / 4) * 100)),
      totalTonnageKg: Math.round(totalTonnageKg),
      totalCompletedSets,
      avgDurationSec,
      tonnageDeltaPct: null,
    };
  });

  for (let i = 1; i < buckets.length; i++) {
    const prev = buckets[i - 1];
    const curr = buckets[i];
    if (prev.totalTonnageKg > 0 && curr.totalTonnageKg > 0) {
      curr.tonnageDeltaPct = Number(
        (((curr.totalTonnageKg - prev.totalTonnageKg) / prev.totalTonnageKg) * 100).toFixed(1)
      );
    }
  }

  return buckets;
}

export function formatSetsSummary(log: ExerciseLog | undefined): string {
  if (!log || log.skipped) return '—';
  const done = log.sets.filter((s) => s.completed && s.reps > 0);
  if (done.length === 0) return '—';

  const allSameWeight = done.every((s) => s.weightKg === done[0].weightKg);
  if (allSameWeight) {
    const repsStr = done.map((s) => s.reps).join(', ');
    return `${formatWeightKg(done[0].weightKg)} kg × ${repsStr}`;
  }
  return done.map((s) => `${formatWeightKg(s.weightKg)}×${s.reps}`).join(' · ');
}

export function getLastExerciseReference(
  exerciseId: string,
  sessions: WorkoutSession[],
  usingAlternative = false
): LastExerciseReference | null {
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  for (const session of sorted) {
    const exLog = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (!exLog || exLog.skipped) continue;
    if (Boolean(exLog.usingAlternative) !== usingAlternative) continue;
    const done = exLog.sets.filter((s) => s.completed && s.reps > 0);
    if (done.length === 0) continue;
    return {
      sessionId: session.id,
      dayId: session.dayId,
      completedAt: session.completedAt,
      dateLabel: formatShortDate(session.completedAt),
      log: exLog,
      summaryText: formatSetsSummary(exLog),
    };
  }
  return null;
}

export function getExerciseHistoryByWeek(
  exerciseId: string,
  weeks: WeekBucket[]
): ExerciseWeekPoint[] {
  return weeks.map((week) => {
    const matchingLogs: { log: ExerciseLog; completedAt: string }[] = [];
    for (const session of week.sessions) {
      const found = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (
        found &&
        !found.skipped &&
        !found.usingAlternative &&
        found.sets.some((s) => s.completed && s.reps > 0)
      ) {
        matchingLogs.push({ log: found, completedAt: session.completedAt });
      }
    }

    if (matchingLogs.length === 0) {
      return {
        weekKey: week.weekKey,
        weekNumber: week.weekNumber,
        weekLabel: week.label,
        shortLabel: `S${week.weekNumber}`,
        dateLabel: week.rangeLabel,
        maxWeightKg: 0,
        totalVolumeKg: 0,
        estimated1RM: 0,
        setsSummary: '—',
        avgRir: null,
        usedAdvanced: false,
        hasData: false,
      };
    }

    const latest = matchingLogs[matchingLogs.length - 1];
    const allSets = matchingLogs.flatMap((m) => m.log.sets.filter((s) => s.completed && s.reps > 0));
    const maxWeightKg = Math.max(...allSets.map((s) => s.weightKg));
    const totalVolumeKg = Math.round(
      allSets.reduce((sum, s) => sum + calculateSetTonnage(s), 0)
    );
    const estimated1RM = Math.max(
      ...allSets.map((s) => calculateEpley1RM(s.weightKg, s.reps))
    );
    const rirSets = allSets.filter((s) => s.rir !== null) as { rir: number }[];
    const avgRir = rirSets.length
      ? Number((rirSets.reduce((s, x) => s + x.rir, 0) / rirSets.length).toFixed(1))
      : null;
    const usedAdvanced = allSets.some((s) => s.usedAdvancedTechnique);

    return {
      weekKey: week.weekKey,
      weekNumber: week.weekNumber,
      weekLabel: week.label,
      shortLabel: `S${week.weekNumber}`,
      dateLabel: formatShortDate(latest.completedAt),
      maxWeightKg,
      totalVolumeKg,
      estimated1RM,
      setsSummary: formatSetsSummary(latest.log),
      avgRir,
      usedAdvanced,
      hasData: true,
    };
  });
}

export function getSuggestedDayForToday(
  sessions: WorkoutSession[],
  now: Date = new Date()
): DayId {
  const weekday = now.getDay();
  const monday = getMondayOfWeek(now);
  const currentKey = formatDateKey(monday);

  const doneThisWeek = new Set<DayId>();
  for (const s of sessions) {
    const dt = new Date(s.completedAt);
    if (formatDateKey(getMondayOfWeek(dt)) === currentKey) {
      doneThisWeek.add(s.dayId);
    }
  }

  const weekdayToDay: Record<number, DayId> = {
    1: 'day-1',
    2: 'day-2',
    4: 'day-3',
    5: 'day-4',
  };

  const exact = weekdayToDay[weekday];
  if (exact && !doneThisWeek.has(exact)) {
    return exact;
  }

  const order: DayId[] = ['day-1', 'day-2', 'day-3', 'day-4'];
  const nextPending = order.find((d) => !doneThisWeek.has(d));
  return nextPending ?? exact ?? 'day-1';
}
