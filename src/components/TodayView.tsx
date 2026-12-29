import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  ALL_EXERCISES,
  DAY_BY_ID,
  EXERCISE_BY_ID,
  ROUTINE_DAYS,
  USER_PROFILE,
  WEEKLY_SCHEDULE,
  getEffectiveRestSec,
  isExerciseEnabled,
} from '../data/routine';
import type {
  ActiveWorkoutDraft,
  DayId,
  ExerciseCustomConfig,
  SetLog,
  WarmupSet,
  WorkoutSession,
} from '../types';
import {
  getLastExerciseReference,
  getMondayOfWeek,
  getSuggestedDayForToday,
} from '../utils/analytics';
import {
  formatDateKey,
  formatDurationHHMMSS,
  formatShortDate,
  formatWeightKg,
} from '../utils/format';
import {
  analyzeStagnationAndDeload,
  checkLowerBodyRecovery,
  computeExercisePRs,
  detectLivePRs,
  evaluateDoubleProgression,
} from '../utils/science';
import { ExerciseCard } from './ExerciseCard';

interface TodayViewProps {
  sessions: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  exerciseConfigs: Record<string, ExerciseCustomConfig>;
  onStartDay: (dayId: DayId) => void;
  onTogglePauseDraft: () => void;
  onUpdateDraftNotes: (notes: string) => void;
  onUpdateSet: (
    exerciseId: string,
    setId: string,
    patch: Partial<SetLog>,
    triggerTimer?: boolean
  ) => void;
  onAddSet: (exerciseId: string) => void;
  onRemoveSet: (exerciseId: string, setId: string) => void;
  onApplySuggestedWeight: (exerciseId: string, weightKg: number, reps: number) => void;
  onToggleOptionalExerciseInDraft: (exerciseId: string, enabled: boolean) => void;
  onToggleAlternative: (exerciseId: string) => void;
  onStartRestTimer: (exerciseName: string, restSec: number) => void;
  onGenerateWarmups: (exerciseId: string) => void;
  onToggleWarmup: (exerciseId: string, warmupId: string) => void;
  onUpdateWarmup: (exerciseId: string, warmupId: string, patch: Partial<WarmupSet>) => void;
  onClearWarmups: (exerciseId: string) => void;
  onFinishWorkout: () => void;
  onDiscardWorkout: () => void;
}

export function TodayView({
  sessions,
  activeDraft,
  exerciseConfigs,
  onStartDay,
  onTogglePauseDraft,
  onUpdateDraftNotes,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onApplySuggestedWeight,
  onToggleOptionalExerciseInDraft,
  onToggleAlternative,
  onStartRestTimer,
  onGenerateWarmups,
  onToggleWarmup,
  onUpdateWarmup,
  onClearWarmups,
  onFinishWorkout,
  onDiscardWorkout,
}: TodayViewProps) {
  const [recoveryModalDay, setRecoveryModalDay] = useState<DayId | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const now = new Date();
  const todayWeekday = now.getDay();
  const suggestedDayId = useMemo(() => getSuggestedDayForToday(sessions, now), [sessions]);

  const currentWeekMondayKey = formatDateKey(getMondayOfWeek(now));
  const completedThisWeek = useMemo(() => {
    const map = new Map<DayId, WorkoutSession>();
    for (const s of sessions) {
      if (formatDateKey(getMondayOfWeek(new Date(s.completedAt))) === currentWeekMondayKey) {
        map.set(s.dayId, s);
      }
    }
    return map;
  }, [sessions, currentWeekMondayKey]);

  // Exercises currently ready for double progression
  const readyToProgress = useMemo(() => {
    return ALL_EXERCISES.filter((ex) => isExerciseEnabled(ex, exerciseConfigs))
      .map((ex) => {
        const lastRef = getLastExerciseReference(ex.id, sessions);
        const prog = evaluateDoubleProgression(ex, lastRef?.log ?? null);
        return { exercise: ex, lastRef, prog };
      })
      .filter((item) => item.prog.ready);
  }, [sessions, exerciseConfigs]);

  const deloadSummary = useMemo(
    () => analyzeStagnationAndDeload(sessions, exerciseConfigs),
    [sessions, exerciseConfigs]
  );

  const alertByExerciseId = useMemo(
    () => Object.fromEntries(deloadSummary.alerts.map((a) => [a.exerciseId, a])),
    [deloadSummary]
  );

  const handleRequestStartDay = (dayId: DayId) => {
    const check = checkLowerBodyRecovery(dayId, sessions, new Date());
    if (check.needsWarning) {
      setRecoveryModalDay(dayId);
      return;
    }
    onStartDay(dayId);
  };

  // ==================== ACTIVE WORKOUT MODE ====================
  if (activeDraft) {
    const day = DAY_BY_ID[activeDraft.dayId];
    const totalSets = activeDraft.exercises.reduce((s, e) => s + e.sets.length, 0);
    const doneSets = activeDraft.exercises.reduce(
      (s, e) => s + e.sets.filter((st) => st.completed).length,
      0
    );
    const elapsedMin = activeDraft.elapsedSec / 60;
    const durationPct = Math.min(100, Math.round((elapsedMin / USER_PROFILE.targetDurationMax) * 100));
    const inTargetZone =
      elapsedMin >= USER_PROFILE.targetDurationMin && elapsedMin <= USER_PROFILE.targetDurationMax;
    const overTargetZone = elapsedMin > USER_PROFILE.targetDurationMax;

    const optionalExercisesForDay = day.exercises.filter((ex) => ex.optional);

    return (
      <div className="space-y-4 sm:space-y-5">
        {/* Sticky Workout Stopwatch Header */}
        <div className="sticky top-[56px] md:top-0 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    {day.shortName} en curso
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white truncate">
                  {day.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right mr-1">
                  <p className="text-lg sm:text-xl font-bold tabular-nums leading-none text-zinc-900 dark:text-white">
                    {formatDurationHHMMSS(activeDraft.elapsedSec)}
                  </p>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {day.isLowerBody ? 'Meta 60–75 min' : 'Meta 45–55 min'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onTogglePauseDraft}
                  className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition"
                  title={activeDraft.paused ? 'Reanudar cronómetro' : 'Pausar cronómetro'}
                >
                  {activeDraft.paused ? (
                    <Play className="h-4 w-4 text-emerald-500 fill-current" />
                  ) : (
                    <Pause className="h-4 w-4 text-zinc-700 dark:text-zinc-200" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onFinishWorkout}
                  className="h-10 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 active:scale-95 transition"
                >
                  <Save className="h-4 w-4" />
                  Finalizar
                </button>
              </div>
            </div>

            {/* Session duration bar */}
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    overTargetZone
                      ? 'bg-amber-500'
                      : inTargetZone
                      ? 'bg-emerald-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${durationPct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-zinc-600 dark:text-zinc-300 shrink-0">
                {doneSets}/{totalSets} series
              </span>
            </div>
          </div>
        </div>

        {/* Cadence & RIR Subtle Scientific Reminder */}
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-rose-500" />
            <span>
              <strong>Cadencia:</strong> excéntrica ~2 s controlada (rango efectivo 0.5–8 s)
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>
              <strong>Esfuerzo:</strong>{' '}
              {day.isLowerBody
                ? 'RIR 1–2 en cada serie efectiva'
                : 'RIR 2 en básicos de fuerza (6–10 reps)'}
            </span>
          </span>
        </div>

        {/* Quick toggles for optional exercises in this day */}
        {optionalExercisesForDay.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {optionalExercisesForDay.map((optEx) => {
              const activeInDraft = activeDraft.exercises.some((e) => e.exerciseId === optEx.id);
              return (
                <button
                  key={optEx.id}
                  type="button"
                  onClick={() => onToggleOptionalExerciseInDraft(optEx.id, !activeInDraft)}
                  className={`h-9 px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
                    activeInDraft
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {activeInDraft ? 'Quitar' : 'Activar'}: {optEx.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Exercise Cards */}
        <div className="space-y-4">
          {activeDraft.exercises.map((exLog, idx) => {
            const template = EXERCISE_BY_ID[exLog.exerciseId];
            if (!template) return null;
            const usingAlt = Boolean(exLog.usingAlternative && template.alternative);
            const activeName =
              usingAlt && template.alternative ? template.alternative.name : template.name;
            const lastRef = getLastExerciseReference(template.id, sessions, usingAlt);
            const prog = evaluateDoubleProgression(template, lastRef?.log ?? null);
            const restSec = getEffectiveRestSec(template, exerciseConfigs);
            const historicalPRs = computeExercisePRs(template.id, sessions, undefined, usingAlt);
            const livePR = detectLivePRs(exLog, historicalPRs);
            const stagnationAlert = usingAlt ? undefined : alertByExerciseId[template.id];

            return (
              <ExerciseCard
                key={template.id}
                index={idx}
                exercise={template}
                exerciseLog={exLog}
                restSec={restSec}
                customConfig={exerciseConfigs[template.id]}
                lastReference={lastRef}
                progression={prog}
                livePR={livePR}
                stagnationAlert={stagnationAlert}
                onUpdateSet={(setId, patch, triggerTimer) =>
                  onUpdateSet(template.id, setId, patch, triggerTimer)
                }
                onAddSet={() => onAddSet(template.id)}
                onRemoveSet={(setId) => onRemoveSet(template.id, setId)}
                onApplySuggestedWeight={(w, r) => onApplySuggestedWeight(template.id, w, r)}
                onToggleAlternative={() => onToggleAlternative(template.id)}
                onStartRestManually={() => onStartRestTimer(activeName, restSec)}
                onGenerateWarmups={() => onGenerateWarmups(template.id)}
                onToggleWarmup={(warmupId) => onToggleWarmup(template.id, warmupId)}
                onUpdateWarmup={(warmupId, patch) =>
                  onUpdateWarmup(template.id, warmupId, patch)
                }
                onClearWarmups={() => onClearWarmups(template.id)}
              />
            );
          })}
        </div>

        {/* Session Quick Notes */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
          <label
            htmlFor="session-notes"
            className="block text-sm font-semibold text-zinc-900 dark:text-white"
          >
            Notas rápidas de la sesión
          </label>
          <textarea
            id="session-notes"
            rows={3}
            value={activeDraft.notes}
            onChange={(e) => onUpdateDraftNotes(e.target.value)}
            placeholder="Energía, sensaciones en glúteos/piernas, ajuste de asiento o pin de máquina..."
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
          />
        </div>

        {/* Finish / Discard Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          {!confirmDiscard ? (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              className="h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-500/40 inline-flex items-center justify-center gap-1.5 transition"
            >
              <Trash2 className="h-4 w-4" />
              Descartar sesión
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscardWorkout();
                }}
                className="h-11 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Confirmar descarte
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Cancelar
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onFinishWorkout}
            className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 transition"
          >
            <CheckCircle2 className="h-5 w-5" />
            Guardar y finalizar entrenamiento
          </button>
        </div>
      </div>
    );
  }

  // ==================== PRE-WORKOUT DASHBOARD ====================
  const suggestedDay = DAY_BY_ID[suggestedDayId];
  const recoveryForSuggested = checkLowerBodyRecovery(suggestedDayId, sessions, now);

  const modalRecovery = recoveryModalDay
    ? checkLowerBodyRecovery(recoveryModalDay, sessions, now)
    : null;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            {now.toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-0.5">
            Entrenamiento de Hoy
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          <Calendar className="h-3.5 w-3.5 text-rose-500" />
          <span>{completedThisWeek.size}/4 sesiones esta semana</span>
        </div>
      </div>

      {/* Mon–Sun Weekly Calendar Strip */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            División semanal recomendada
          </h2>
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Frecuencia 2 · 48–72 h tren inferior
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKLY_SCHEDULE.map((item) => {
            const isToday = item.weekday === todayWeekday;
            const isRest = item.dayId === 'rest';
            const done = !isRest && completedThisWeek.has(item.dayId as DayId);

            return (
              <div
                key={item.weekday}
                className={`rounded-xl p-2 sm:p-2.5 text-center border transition ${
                  isToday
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/15'
                    : done
                    ? 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-500/10'
                    : 'border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40'
                }`}
              >
                <p
                  className={`text-[10px] sm:text-xs font-bold uppercase ${
                    isToday
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {item.shortLabel}
                </p>
                <div className="mt-1.5 flex justify-center">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : isRest ? (
                    <span className="h-4 w-4 inline-flex items-center justify-center rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-[9px] font-bold text-zinc-500">
                      R
                    </span>
                  ) : (
                    <span
                      className={`h-4 px-1.5 inline-flex items-center justify-center rounded-full text-[9px] font-bold ${
                        isToday
                          ? 'bg-rose-600 text-white'
                          : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200'
                      }`}
                    >
                      {item.dayId === 'day-1'
                        ? 'D1'
                        : item.dayId === 'day-2'
                        ? 'D2'
                        : item.dayId === 'day-3'
                        ? 'D3'
                        : 'D4'}
                    </span>
                  )}
                </div>
                <p className="hidden sm:block mt-1 text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {isRest
                    ? 'Desc.'
                    : item.dayId === 'day-1' || item.dayId === 'day-3'
                    ? 'Inferior'
                    : 'Superior'}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Suggested Day Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-rose-700 to-zinc-900 text-white p-5 sm:p-6 shadow-xl shadow-rose-900/15">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Sugerido para hoy
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {suggestedDay.shortName}: {suggestedDay.title}
            </h2>
            <p className="text-sm text-rose-100/90 leading-relaxed">
              {suggestedDay.subtitle} ·{' '}
              {suggestedDay.exercises.filter((e) => isExerciseEnabled(e, exerciseConfigs)).length}{' '}
              ejercicios · {suggestedDay.isLowerBody ? '60–75 min' : '45–55 min'}
            </p>
            {recoveryForSuggested.needsWarning && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-amber-500/25 border border-amber-300/40 px-3 py-1.5 text-xs text-amber-100">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Han pasado ~{Math.floor(recoveryForSuggested.hoursElapsed ?? 0)} h desde tu última
                  sesión de tren inferior (ventana: 48–72 h).
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleRequestStartDay(suggestedDay.id)}
            className="h-12 px-6 rounded-2xl bg-white text-rose-700 hover:bg-rose-50 font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shrink-0 active:scale-95 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            Iniciar {suggestedDay.shortName}
          </button>
        </div>
        <Dumbbell className="pointer-events-none absolute -right-8 -bottom-8 h-44 w-44 text-white/10 -rotate-12" />
      </section>

      {/* Exercises Ready for Double Progression */}
      {readyToProgress.length > 0 && (
        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              ¡Listos para subir peso! ({readyToProgress.length})
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {readyToProgress.map(({ exercise, prog }) => (
              <div
                key={exercise.id}
                className="rounded-xl bg-white dark:bg-zinc-900/90 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 text-xs"
              >
                <p className="font-bold text-zinc-900 dark:text-white">{exercise.name}</p>
                <p className="text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                  Sugerir {formatWeightKg(prog.suggestedMinKg)}–{formatWeightKg(prog.suggestedMaxKg)} kg
                  {' '}× {prog.nextTargetReps} reps
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All 4 Days Selector */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
          Elegir cualquiera de los 4 días
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ROUTINE_DAYS.map((day) => {
            const doneSession = completedThisWeek.get(day.id);
            const activeExercises = day.exercises.filter((e) =>
              isExerciseEnabled(e, exerciseConfigs)
            );
            const totalDaySets = activeExercises.reduce((s, e) => s + e.sets, 0);
            const recCheck = checkLowerBodyRecovery(day.id, sessions, now);

            return (
              <div
                key={day.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col justify-between gap-3 hover:border-rose-300 dark:hover:border-rose-500/40 transition shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        day.isLowerBody
                          ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      }`}
                    >
                      {day.shortName} · {day.isLowerBody ? 'Tren Inferior' : 'Tren Superior'}
                    </span>
                    {doneSession ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Hecho {formatShortDate(doneSession.completedAt)}
                      </span>
                    ) : recCheck.needsWarning ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        <Clock className="h-3.5 w-3.5" />
                        Faltan {recCheck.hoursRemaining} h
                      </span>
                    ) : null}
                  </div>

                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">{day.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{day.subtitle}</p>

                  <ul className="mt-2.5 space-y-1">
                    {activeExercises.map((ex) => (
                      <li
                        key={ex.id}
                        className="text-xs text-zinc-600 dark:text-zinc-300 flex items-center justify-between gap-2"
                      >
                        <span className="truncate">• {ex.name}</span>
                        <span className="text-[11px] text-zinc-400 shrink-0 tabular-nums">
                          {ex.sets}×{ex.repMin}-{ex.repMax}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {totalDaySets} series totales
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRequestStartDay(day.id)}
                    className="h-10 px-4 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-rose-600 dark:hover:bg-rose-500 text-white dark:text-zinc-900 dark:hover:text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-95 transition"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {doneSession ? 'Repetir' : 'Empezar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Non-blocking 72h Recovery Modal */}
      {recoveryModalDay && modalRecovery?.needsWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl animate-slide-up">
            <div className="h-12 w-12 rounded-2xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Ventana de recuperación de 48–72 horas
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Registraste{' '}
              <strong>
                {modalRecovery.lastSession
                  ? DAY_BY_ID[modalRecovery.lastSession.dayId].shortName
                  : 'tren inferior'}
              </strong>{' '}
              hace aproximadamente{' '}
              <strong>{Math.floor(modalRecovery.hoursElapsed ?? 0)} horas</strong>. Te recomendamos
              esperar al menos <strong>{modalRecovery.hoursRemaining} h más</strong> para cumplir el
              mínimo de 48 h (ideal 72 h entre Lunes y Jueves) y acompañar la biogénesis ribosomal
              y la síntesis proteica (Roberts et al., 2023).
            </p>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Si te sientes recuperada y prefieres entrenar hoy, puedes continuar sin problema.
            </p>

            <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end">
              <button
                type="button"
                onClick={() => setRecoveryModalDay(null)}
                className="h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                Esperar y volver
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = recoveryModalDay;
                  setRecoveryModalDay(null);
                  onStartDay(chosen);
                }}
                className="h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold transition"
              >
                Entrenar igual
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
