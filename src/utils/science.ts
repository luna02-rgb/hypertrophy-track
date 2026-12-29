import {
  ALL_EXERCISES,
  DAY_BY_ID,
  MUSCLE_META,
  isExerciseEnabled,
} from '../data/routine';
import type {
  DayId,
  DoubleProgressionResult,
  ExerciseCustomConfig,
  ExerciseLog,
  ExerciseTemplate,
  MuscleGroupKey,
  MuscleVolumeStatus,
  RecoveryCheckResult,
  SetLog,
  WorkoutSession,
} from '../types';

export function calculateEpley1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Number(weightKg.toFixed(1));
  return Number((weightKg * (1 + reps / 30)).toFixed(1));
}

export function calculateSetTonnage(set: SetLog): number {
  if (!set.completed) return 0;
  return Math.max(0, set.weightKg) * Math.max(0, set.reps);
}

export function calculateSessionTonnage(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + ex.sets.reduce((s, set) => s + calculateSetTonnage(set), 0),
    0
  );
}

export function calculateSessionCompletedSets(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((set) => set.completed).length,
    0
  );
}

/**
 * Motor automático de Doble Progresión:
 * Se activa cuando en la última sesión registrada se completaron TODAS las series prescritas
 * en el límite superior del rango de repeticiones (>= repMax) con RIR >= 1.
 */
export function evaluateDoubleProgression(
  exercise: ExerciseTemplate,
  lastExerciseLog: ExerciseLog | null
): DoubleProgressionResult {
  const minInc = exercise.bodyRegion === 'lower' ? 2.5 : 1;
  const maxInc = exercise.bodyRegion === 'lower' ? 5 : 2;

  const empty: DoubleProgressionResult = {
    ready: false,
    baseWeightKg: 0,
    minIncrementKg: minInc,
    maxIncrementKg: maxInc,
    suggestedMinKg: 0,
    suggestedMaxKg: 0,
    recommendedKg: 0,
    nextTargetReps: exercise.repMin,
    reason: 'Sin registro previo todavía.',
  };

  if (!lastExerciseLog || lastExerciseLog.skipped) return empty;

  const completedSets = lastExerciseLog.sets.filter((s) => s.completed && s.reps > 0);
  if (completedSets.length < exercise.sets) {
    return {
      ...empty,
      baseWeightKg: completedSets.length ? Math.max(...completedSets.map((s) => s.weightKg)) : 0,
      reason: `Completa las ${exercise.sets} series prescritas para desbloquear la subida.`,
    };
  }

  const qualifyingSets = completedSets.filter(
    (s) => s.reps >= exercise.repMax && s.rir !== null && s.rir >= 1
  );

  const baseWeightKg = Math.max(...completedSets.map((s) => s.weightKg));

  if (qualifyingSets.length < exercise.sets) {
    const missingReps = completedSets.some((s) => s.reps < exercise.repMax);
    const missingRir = completedSets.some((s) => s.rir === null || s.rir < 1);
    let reason = `Sigue sumando reps hasta ${exercise.sets}×${exercise.repMax} con RIR ≥ 1.`;
    if (!missingReps && missingRir) {
      reason = 'Alcanzaste el tope de reps, pero consolida RIR ≥ 1 con buena técnica antes de subir.';
    }
    return {
      ...empty,
      baseWeightKg,
      reason,
    };
  }

  const workingBase = Math.max(...qualifyingSets.map((s) => s.weightKg));
  const suggestedMinKg = Number((workingBase + minInc).toFixed(1));
  const suggestedMaxKg = Number((workingBase + maxInc).toFixed(1));

  return {
    ready: true,
    baseWeightKg: workingBase,
    minIncrementKg: minInc,
    maxIncrementKg: maxInc,
    suggestedMinKg,
    suggestedMaxKg,
    recommendedKg: suggestedMinKg,
    nextTargetReps: exercise.repMin,
    reason: `Completaste ${exercise.sets}×${exercise.repMax}+ con RIR ≥ 1. Sube entre +${minInc} y +${maxInc} kg y vuelve a ${exercise.repMin} reps.`,
  };
}

/**
 * Regla de recuperación de 72 horas entre sesiones intensas de tren inferior (Día 1 y Día 3).
 */
export function checkLowerBodyRecovery(
  targetDayId: DayId,
  sessions: WorkoutSession[],
  now: Date = new Date()
): RecoveryCheckResult {
  const targetDay = DAY_BY_ID[targetDayId];
  if (!targetDay?.isLowerBody) {
    return { needsWarning: false, hoursElapsed: null, hoursRemaining: 0, lastSession: null };
  }

  const lowerSessions = sessions
    .filter((s) => {
      const day = DAY_BY_ID[s.dayId];
      return day?.isLowerBody;
    })
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  if (lowerSessions.length === 0) {
    return { needsWarning: false, hoursElapsed: null, hoursRemaining: 0, lastSession: null };
  }

  const lastSession = lowerSessions[0];
  const diffMs = now.getTime() - new Date(lastSession.completedAt).getTime();
  const hoursElapsed = Math.max(0, diffMs / (1000 * 60 * 60));

  if (hoursElapsed < 72) {
    return {
      needsWarning: true,
      hoursElapsed,
      hoursRemaining: Math.max(1, Math.ceil(72 - hoursElapsed)),
      lastSession,
    };
  }

  return {
    needsWarning: false,
    hoursElapsed,
    hoursRemaining: 0,
    lastSession,
  };
}

export function calculateWeeklyMuscleVolume(
  weekSessions: WorkoutSession[],
  exerciseConfigs: Record<string, ExerciseCustomConfig>
): MuscleVolumeStatus[] {
  const completedMap: Record<MuscleGroupKey, number> = {
    gluteos: 0,
    isquiotibiales: 0,
    cuadriceps: 0,
    espalda: 0,
    pecho: 0,
    hombros: 0,
    brazos: 0,
  };

  const plannedMap: Record<MuscleGroupKey, number> = {
    gluteos: 0,
    isquiotibiales: 0,
    cuadriceps: 0,
    espalda: 0,
    pecho: 0,
    hombros: 0,
    brazos: 0,
  };

  for (const ex of ALL_EXERCISES) {
    if (!isExerciseEnabled(ex, exerciseConfigs)) continue;
    for (const m of ex.volumeMuscles) {
      plannedMap[m] += ex.sets;
    }
  }

  for (const session of weekSessions) {
    for (const exLog of session.exercises) {
      const template = ALL_EXERCISES.find((e) => e.id === exLog.exerciseId);
      if (!template) continue;
      const doneSets = exLog.sets.filter((s) => s.completed).length;
      if (doneSets === 0) continue;
      for (const m of template.volumeMuscles) {
        completedMap[m] += doneSets;
      }
    }
  }

  const extQuadTemplate = ALL_EXERCISES.find((e) => e.id === 'extension-cuadriceps');
  const extQuadEnabled = extQuadTemplate ? isExerciseEnabled(extQuadTemplate, exerciseConfigs) : false;

  const orderedKeys: MuscleGroupKey[] = [
    'gluteos',
    'isquiotibiales',
    'cuadriceps',
    'espalda',
    'pecho',
    'hombros',
    'brazos',
  ];

  return orderedKeys.map((key) => {
    const meta = MUSCLE_META[key];
    let targetLabel = `${meta.targetMin}–${meta.targetMax} series`;
    let note: string | undefined;

    if (key === 'gluteos') {
      targetLabel = '16 series (alta prioridad)';
      note = 'Meta >10 series semanales para máxima hipertrofia';
    } else if (key === 'isquiotibiales') {
      targetLabel = '8–10+ series';
    } else if (key === 'cuadriceps') {
      targetLabel = extQuadEnabled ? '11 series (Ext. activa)' : '8–11+ series (Ext. opcional)';
      note = extQuadEnabled
        ? 'Extensión de cuádriceps activada: supera 10 series semanales.'
        : 'Activa la Extensión de Cuádriceps en el Día 3 para llegar a 11 series.';
    } else if (key === 'pecho') {
      note = 'El Press Inclinado también aporta estímulo secundario a hombro anterior.';
    }

    return {
      key,
      label: meta.label,
      completedSets: completedMap[key],
      plannedSets: plannedMap[key],
      targetMin: meta.targetMin,
      targetMax: meta.targetMax,
      targetLabel,
      priority: meta.priority,
      note,
    };
  });
}
