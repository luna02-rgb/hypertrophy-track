import {
  ALL_EXERCISES,
  DAY_BY_ID,
  MUSCLE_META,
  isExerciseEnabled,
} from '../data/routine';
import type {
  BodyRegion,
  DayId,
  DeloadSummary,
  DoubleProgressionResult,
  ExerciseCustomConfig,
  ExerciseLog,
  ExercisePersonalRecords,
  ExerciseTemplate,
  LivePRDetection,
  MuscleGroupKey,
  MuscleVolumeStatus,
  RecoveryCheckResult,
  SessionPRSummary,
  SetLog,
  StagnationAlert,
  WarmupSet,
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
 * Ventana de recuperación de 48–72 horas entre sesiones intensas de tren inferior (Día 1 y Día 3).
 * La biogénesis ribosomal tras entrenar persiste 48–72 h (Roberts et al., 2023).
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

  if (hoursElapsed < 48) {
    return {
      needsWarning: true,
      hoursElapsed,
      hoursRemaining: Math.max(1, Math.ceil(48 - hoursElapsed)),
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
      targetLabel = '12–15 series (F2 · prioridad)';
      note = 'Meta ≥10 series semanales en Frecuencia 2 sin exceso de fatiga (Schoenfeld et al., 2016, 2017).';
    } else if (key === 'isquiotibiales') {
      targetLabel = '10+ series (F2)';
      note = 'Bisagra de cadera (D1) + flexión de rodilla en D1 y D3.';
    } else if (key === 'cuadriceps') {
      targetLabel = '10+ series (F2)';
      note = 'Prensa (D1) + Búlgara y Extensión fija (D3) para el recto femoral biarticular.';
    } else if (key === 'pecho') {
      note = 'Frecuencia 2 equilibrada (6–10 reps para fuerza) con aporte secundario a hombro anterior.';
    } else if (key === 'brazos') {
      note = 'Los básicos de tren superior ya fortalecen bíceps y tríceps; superserie antagonista D4.';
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

function roundToStep(value: number, step: number): number {
  const rounded = Math.round(value / step) * step;
  return Number(Math.max(step, rounded).toFixed(1));
}

/**
 * Genera series de aproximación (calentamiento) que NO cuentan para volumen efectivo,
 * tonelaje, 1RM ni doble progresión.
 */
export function generateWarmupSets(
  targetWeightKg: number,
  bodyRegion: BodyRegion,
  idPrefix: string
): WarmupSet[] {
  const step = bodyRegion === 'lower' ? 2.5 : 1;

  if (targetWeightKg <= 0) {
    return [
      { id: `${idPrefix}-wu1`, weightKg: 0, reps: 10, pctLabel: 'Ligero', completed: false },
      { id: `${idPrefix}-wu2`, weightKg: 0, reps: 6, pctLabel: 'Aprox.', completed: false },
    ];
  }

  if (targetWeightKg >= 20) {
    return [
      {
        id: `${idPrefix}-wu1`,
        weightKg: roundToStep(targetWeightKg * 0.5, step),
        reps: 8,
        pctLabel: '50%',
        completed: false,
      },
      {
        id: `${idPrefix}-wu2`,
        weightKg: roundToStep(targetWeightKg * 0.7, step),
        reps: 5,
        pctLabel: '70%',
        completed: false,
      },
      {
        id: `${idPrefix}-wu3`,
        weightKg: roundToStep(targetWeightKg * 0.85, step),
        reps: 2,
        pctLabel: '85%',
        completed: false,
      },
    ];
  }

  return [
    {
      id: `${idPrefix}-wu1`,
      weightKg: roundToStep(targetWeightKg * 0.55, step),
      reps: 8,
      pctLabel: '55%',
      completed: false,
    },
    {
      id: `${idPrefix}-wu2`,
      weightKg: roundToStep(targetWeightKg * 0.8, step),
      reps: 4,
      pctLabel: '80%',
      completed: false,
    },
  ];
}

/**
 * Calcula los récords personales históricos (PRs) de un ejercicio.
 */
export function computeExercisePRs(
  exerciseId: string,
  sessions: WorkoutSession[],
  excludeSessionId?: string,
  usingAlternative = false
): ExercisePersonalRecords {
  let bestWeightKg = 0;
  let bestWeightDate: string | null = null;
  let best1RM = 0;
  let best1RMDate: string | null = null;
  let bestVolumeKg = 0;
  let bestVolumeDate: string | null = null;
  let sessionCount = 0;

  const sorted = [...sessions]
    .filter((s) => (excludeSessionId ? s.id !== excludeSessionId : true))
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());

  for (const session of sorted) {
    const exLog = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (!exLog || exLog.skipped) continue;
    if (Boolean(exLog.usingAlternative) !== usingAlternative) continue;
    const done = exLog.sets.filter((s) => s.completed && s.reps > 0);
    if (done.length === 0) continue;

    sessionCount += 1;

    const sessionMaxWeight = Math.max(...done.map((s) => s.weightKg));
    if (sessionMaxWeight > bestWeightKg) {
      bestWeightKg = sessionMaxWeight;
      bestWeightDate = session.completedAt;
    }

    const sessionBest1RM = Math.max(...done.map((s) => calculateEpley1RM(s.weightKg, s.reps)));
    if (sessionBest1RM > best1RM) {
      best1RM = sessionBest1RM;
      best1RMDate = session.completedAt;
    }

    const sessionVol = Math.round(done.reduce((sum, s) => sum + calculateSetTonnage(s), 0));
    if (sessionVol > bestVolumeKg) {
      bestVolumeKg = sessionVol;
      bestVolumeDate = session.completedAt;
    }
  }

  return {
    exerciseId,
    bestWeightKg,
    bestWeightDate,
    best1RM,
    best1RMDate,
    bestVolumeKg,
    bestVolumeDate,
    sessionCount,
  };
}

/**
 * Compara las series completadas en curso contra los PRs históricos del ejercicio.
 * Solo marca PR si existe al menos 1 sesión previa registrada para evitar falsos récords.
 */
export function detectLivePRs(
  exerciseLog: ExerciseLog,
  historicalPRs: ExercisePersonalRecords
): LivePRDetection {
  const done = exerciseLog.sets.filter((s) => s.completed && s.reps > 0);
  if (done.length === 0) {
    return {
      isWeightPR: false,
      is1RMPR: false,
      isVolumePR: false,
      hasAnyPR: false,
      badges: [],
      maxWeightKg: 0,
      best1RM: 0,
      volumeKg: 0,
    };
  }

  const maxWeightKg = Math.max(...done.map((s) => s.weightKg));
  const best1RM = Math.max(...done.map((s) => calculateEpley1RM(s.weightKg, s.reps)));
  const volumeKg = Math.round(done.reduce((sum, s) => sum + calculateSetTonnage(s), 0));

  if (historicalPRs.sessionCount < 1) {
    return {
      isWeightPR: false,
      is1RMPR: false,
      isVolumePR: false,
      hasAnyPR: false,
      badges: [],
      maxWeightKg,
      best1RM,
      volumeKg,
    };
  }

  const isWeightPR = maxWeightKg > historicalPRs.bestWeightKg && maxWeightKg > 0;
  const is1RMPR = best1RM > historicalPRs.best1RM && best1RM > 0;
  const isVolumePR =
    historicalPRs.bestVolumeKg > 0 && volumeKg > historicalPRs.bestVolumeKg;

  const badges: string[] = [];
  if (isWeightPR) badges.push('PR Peso');
  if (is1RMPR) badges.push('PR 1RM');
  if (isVolumePR) badges.push('PR Volumen');

  return {
    isWeightPR,
    is1RMPR,
    isVolumePR,
    hasAnyPR: badges.length > 0,
    badges,
    maxWeightKg,
    best1RM,
    volumeKg,
  };
}

/**
 * Detecta qué ejercicios lograron récords personales en una sesión concreta,
 * comparando únicamente contra sesiones estrictamente anteriores.
 */
export function detectSessionPRs(
  session: WorkoutSession,
  allSessions: WorkoutSession[]
): SessionPRSummary[] {
  const sessionTime = new Date(session.completedAt).getTime();
  const priorSessions = allSessions.filter(
    (s) => s.id !== session.id && new Date(s.completedAt).getTime() < sessionTime
  );

  const results: SessionPRSummary[] = [];
  for (const exLog of session.exercises) {
    const ex = ALL_EXERCISES.find((e) => e.id === exLog.exerciseId);
    if (!ex) continue;
    const isAlt = Boolean(exLog.usingAlternative && ex.alternative);
    const hist = computeExercisePRs(ex.id, priorSessions, undefined, isAlt);
    const live = detectLivePRs(exLog, hist);
    if (live.hasAnyPR) {
      results.push({
        exerciseId: ex.id,
        exerciseName: isAlt && ex.alternative ? ex.alternative.name : ex.name,
        badges: live.badges,
      });
    }
  }
  return results;
}

/**
 * Analiza estancamiento (3 sesiones sin subir carga ni 1RM estimado) y
 * fatiga acumulada (2 sesiones consecutivas con muchos RIR 0) para sugerir descarga (Deload).
 */
export function analyzeStagnationAndDeload(
  sessions: WorkoutSession[],
  exerciseConfigs: Record<string, ExerciseCustomConfig>
): DeloadSummary {
  const sorted = [...sessions].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );

  const alerts: StagnationAlert[] = [];

  for (const ex of ALL_EXERCISES) {
    if (!isExerciseEnabled(ex, exerciseConfigs)) continue;

    const logs: { log: ExerciseLog; maxWeight: number; best1RM: number; rir0Count: number; doneCount: number }[] = [];
    for (const s of sorted) {
      const found = s.exercises.find((e) => e.exerciseId === ex.id);
      if (!found || found.skipped || found.usingAlternative) continue;
      const done = found.sets.filter((st) => st.completed && st.reps > 0);
      if (done.length === 0) continue;
      logs.push({
        log: found,
        maxWeight: Math.max(...done.map((st) => st.weightKg)),
        best1RM: Math.max(...done.map((st) => calculateEpley1RM(st.weightKg, st.reps))),
        rir0Count: done.filter((st) => st.rir === 0).length,
        doneCount: done.length,
      });
    }

    if (logs.length === 0) continue;

    const latest = logs[logs.length - 1];
    const progReady = evaluateDoubleProgression(ex, latest.log).ready;

    // 1. Fatigue: consecutive most-recent sessions with >= 2 sets or >= 50% sets at RIR 0
    let consecutiveRir0Count = 0;
    for (let i = logs.length - 1; i >= 0; i--) {
      const entry = logs[i];
      const highFatigue = entry.rir0Count >= 2 || entry.rir0Count / entry.doneCount >= 0.5;
      if (highFatigue) {
        consecutiveRir0Count += 1;
      } else {
        break;
      }
    }
    const isFatigued = consecutiveRir0Count >= 2;

    // 2. Stagnation: last 3 sessions show no increase in max weight or e1RM
    let isStalled = false;
    let stalledSessionsCount = 0;
    if (!progReady && logs.length >= 3) {
      const older = logs[logs.length - 3];
      const mid = logs[logs.length - 2];
      if (
        latest.maxWeight <= older.maxWeight &&
        latest.best1RM <= older.best1RM &&
        mid.best1RM <= older.best1RM + 0.5
      ) {
        isStalled = true;
        stalledSessionsCount = 3;
        // Count how far back the plateau extends
        for (let i = logs.length - 4; i >= 0; i--) {
          if (latest.maxWeight <= logs[i].maxWeight && latest.best1RM <= logs[i].best1RM) {
            stalledSessionsCount += 1;
          } else {
            break;
          }
        }
      }
    }

    if (!isStalled && !isFatigued) continue;

    const type: StagnationAlert['type'] =
      isStalled && isFatigued ? 'both' : isStalled ? 'stagnation' : 'fatigue';

    let headline = '';
    let recommendation = '';
    if (type === 'both') {
      headline = `${stalledSessionsCount} sesiones sin progresar + ${consecutiveRir0Count} seguidas con RIR 0`;
      recommendation =
        'Prioridad de recuperación: aplica una semana de descarga (-10% de peso y 1 serie menos) o vuelve a RIR 2 con técnica estricta.';
    } else if (type === 'stagnation') {
      headline = `Estancamiento detectado (${stalledSessionsCount} sesiones sin subir peso ni 1RM)`;
      recommendation =
        'Verifica sueño, proteína y descanso completo entre series. Si persiste 1 semana más, realiza descarga o micro-incrementa con +1/+2.5 kg.';
    } else {
      headline = `Fatiga acumulada (${consecutiveRir0Count} sesiones seguidas al fallo RIR 0)`;
      recommendation =
        'Regresa al rango recomendado de RIR 1–2 en las primeras series para sostener el volumen efectivo sin agotar el sistema nervioso.';
    }

    alerts.push({
      exerciseId: ex.id,
      exerciseName: ex.name,
      dayShortName: DAY_BY_ID[ex.dayId]?.shortName ?? ex.dayId,
      type,
      stalledSessionsCount,
      consecutiveRir0Count,
      headline,
      recommendation,
    });
  }

  const fatigueAlertsCount = alerts.filter((a) => a.type === 'fatigue' || a.type === 'both').length;
  const hasBoth = alerts.some((a) => a.type === 'both');

  const deloadProtocol =
    'Protocolo sugerido (1 semana): reduce el peso un 10–15%, realiza 1 serie menos por ejercicio y mantén RIR 3–4 para disipar fatiga y volver más fuerte.';

  if (alerts.length === 0) {
    return {
      recommendDeload: false,
      severity: 'none',
      alerts: [],
      summaryText:
        'Sin señales de estancamiento ni fatiga acumulada. Tu progresión y manejo del RIR van por excelente camino.',
      deloadProtocol,
    };
  }

  if (alerts.length >= 2 || hasBoth || fatigueAlertsCount >= 2) {
    return {
      recommendDeload: true,
      severity: 'deload',
      alerts,
      summaryText: `Se detectaron ${alerts.length} ejercicio${alerts.length > 1 ? 's' : ''} con estancamiento o fatiga acumulada. Considera programar una semana de descarga (Deload).`,
      deloadProtocol,
    };
  }

  return {
    recommendDeload: false,
    severity: 'watch',
    alerts,
    summaryText: `1 ejercicio muestra señal de vigilancia. Ajusta RIR, descanso y recuperación antes de forzar más carga.`,
    deloadProtocol,
  };
}
