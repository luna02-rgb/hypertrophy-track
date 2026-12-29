import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  Minus,
  Plus,
  Sparkles,
  StickyNote,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type {
  DoubleProgressionResult,
  ExerciseCustomConfig,
  ExerciseLog,
  ExerciseTemplate,
  SetLog,
} from '../types';
import type { LastExerciseReference } from '../utils/analytics';
import { formatWeightKg } from '../utils/format';

interface ExerciseCardProps {
  index: number;
  exercise: ExerciseTemplate;
  exerciseLog: ExerciseLog;
  restSec: number;
  customConfig?: ExerciseCustomConfig;
  lastReference: LastExerciseReference | null;
  progression: DoubleProgressionResult;
  onUpdateSet: (setId: string, patch: Partial<SetLog>, triggerTimer?: boolean) => void;
  onAddSet: () => void;
  onRemoveSet: (setId: string) => void;
  onApplySuggestedWeight: (weightKg: number, reps: number) => void;
  onStartRestManually: () => void;
}

export function ExerciseCard({
  index,
  exercise,
  exerciseLog,
  restSec,
  customConfig,
  lastReference,
  progression,
  onUpdateSet,
  onAddSet,
  onRemoveSet,
  onApplySuggestedWeight,
  onStartRestManually,
}: ExerciseCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const weightStep = exercise.bodyRegion === 'lower' ? 2.5 : 1;
  const completedCount = exerciseLog.sets.filter((s) => s.completed).length;
  const allCompleted = completedCount >= exerciseLog.sets.length && exerciseLog.sets.length > 0;

  return (
    <article
      className={`rounded-2xl border transition-all overflow-hidden ${
        allCompleted
          ? 'border-emerald-500/40 bg-white dark:bg-zinc-900/90 shadow-sm'
          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm'
      }`}
    >
      {/* Card Header */}
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold ${
                  allCompleted
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {allCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                {exercise.muscleDisplay}
              </span>
              {exercise.perLeg && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  Por pierna
                </span>
              )}
              {exercise.advancedTechnique && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  {exercise.advancedTechnique.shortLabel}
                </span>
              )}
              {exercise.optional && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300">
                  Opcional
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white leading-snug">
              {exercise.name}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {exercise.sets} series × {exercise.repMin}-{exercise.repMax} reps
                {exercise.perLeg ? ' / pierna' : ''}
              </span>
              <button
                type="button"
                onClick={onStartRestManually}
                className="inline-flex items-center gap-1 hover:text-rose-600 dark:hover:text-rose-400 transition"
                title="Iniciar temporizador de descanso"
              >
                <Clock className="h-3.5 w-3.5" />
                Descanso {restSec} s
              </button>
              <span className="text-zinc-400 dark:text-zinc-500">
                {completedCount}/{exerciseLog.sets.length} hechas
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="shrink-0 h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 inline-flex items-center gap-1.5 transition"
          >
            <Info className="h-4 w-4" />
            <span className="hidden sm:inline">Técnica</span>
            {showDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Last Session Reference */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-800 px-3 py-2 text-xs">
          {lastReference ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-zinc-600 dark:text-zinc-300">
              <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                Anterior ({lastReference.dateLabel}):
              </span>
              <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">
                {lastReference.summaryText}
              </span>
            </div>
          ) : (
            <span className="text-zinc-500 dark:text-zinc-400">
              Primera vez registrando este ejercicio. Ajusta tu peso inicial buscando RIR 1-2.
            </span>
          )}
        </div>

        {/* Double Progression Banner */}
        {progression.ready && (
          <div className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <div className="h-8 w-8 shrink-0 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  ¡Listo para subir peso!
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300/90 mt-0.5">
                  Sugerencia:{' '}
                  <strong>
                    {formatWeightKg(progression.suggestedMinKg)} – {formatWeightKg(progression.suggestedMaxKg)} kg
                  </strong>{' '}
                  (+{progression.minIncrementKg} a +{progression.maxIncrementKg} kg) y vuelve a{' '}
                  <strong>{progression.nextTargetReps} reps</strong>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onApplySuggestedWeight(progression.recommendedKg, progression.nextTargetReps)}
              className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0 active:scale-95 transition"
            >
              Aplicar {formatWeightKg(progression.recommendedKg)} kg
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Personal permanent note preview */}
        {customConfig?.personalNote && !showDetails && (
          <div className="mt-2.5 flex items-start gap-1.5 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 rounded-lg px-2.5 py-1.5">
            <StickyNote className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{customConfig.personalNote}</span>
          </div>
        )}

        {/* Collapsible Technical Guide */}
        {showDetails && (
          <div className="mt-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 p-3.5 space-y-2.5 text-xs animate-slide-up">
            <div>
              <p className="font-semibold text-zinc-900 dark:text-white mb-0.5">Ejecución técnica</p>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">{exercise.execution}</p>
            </div>
            {exercise.technicalNote && (
              <div>
                <p className="font-semibold text-rose-700 dark:text-rose-400 mb-0.5">Nota científica</p>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">{exercise.technicalNote}</p>
              </div>
            )}
            {exercise.advancedTechnique && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-2.5">
                <p className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1 mb-0.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  {exercise.advancedTechnique.name}
                </p>
                <p className="text-amber-900/80 dark:text-amber-200/90 leading-relaxed">
                  {exercise.advancedTechnique.description}
                </p>
              </div>
            )}
            {customConfig?.personalNote && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-2.5">
                <p className="font-semibold text-rose-800 dark:text-rose-300 mb-0.5">Mi nota personal</p>
                <p className="text-rose-900/80 dark:text-rose-200/90">{customConfig.personalNote}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sets Table / Mobile-first Ergonomic Controls */}
      <div className="border-t border-zinc-100 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800/80">
        {exerciseLog.sets.map((set, setIdx) => {
          const isDropRecommended =
            exercise.advancedTechnique?.shortLabel === 'Drop Set' &&
            setIdx === exerciseLog.sets.length - 1;

          return (
            <div
              key={set.id}
              className={`p-3 sm:px-5 transition-colors ${
                set.completed
                  ? 'bg-emerald-50/50 dark:bg-emerald-500/[0.06]'
                  : 'bg-white dark:bg-zinc-900'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Set index */}
                <div className="flex items-center gap-2 min-w-[52px]">
                  <span
                    className={`h-7 w-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                      set.completed
                        ? 'bg-emerald-500 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    S{setIdx + 1}
                  </span>
                </div>

                {/* Weight control */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSet(set.id, { weightKg: Math.max(0, Number((set.weightKg - weightStep).toFixed(1))) })
                    }
                    className="h-11 w-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 active:scale-95 flex items-center justify-center text-zinc-700 dark:text-zinc-200 transition"
                    aria-label="Reducir peso"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <div className="relative w-[76px]">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="0"
                      value={set.weightKg === 0 ? '' : set.weightKg}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        onUpdateSet(set.id, { weightKg: Number.isNaN(val) ? 0 : Math.max(0, val) });
                      }}
                      className="h-11 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-center text-sm font-bold tabular-nums pr-5 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      aria-label={`Peso serie ${setIdx + 1} en kg`}
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-medium text-zinc-400">
                      kg
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSet(set.id, { weightKg: Number((set.weightKg + weightStep).toFixed(1)) })
                    }
                    className="h-11 w-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 active:scale-95 flex items-center justify-center text-zinc-700 dark:text-zinc-200 transition"
                    aria-label="Aumentar peso"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Reps control */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateSet(set.id, { reps: Math.max(0, set.reps - 1) })}
                    className="h-11 w-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 active:scale-95 flex items-center justify-center text-zinc-700 dark:text-zinc-200 transition"
                    aria-label="Reducir repeticiones"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <div className="relative w-[68px]">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      value={set.reps === 0 ? '' : set.reps}
                      placeholder={String(exercise.repMin)}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        onUpdateSet(set.id, { reps: Number.isNaN(val) ? 0 : Math.max(0, val) });
                      }}
                      className="h-11 w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-center text-sm font-bold tabular-nums pr-6 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      aria-label={`Repeticiones serie ${setIdx + 1}`}
                    />
                    <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-zinc-400">
                      rep
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateSet(set.id, { reps: set.reps + 1 })}
                    className="h-11 w-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 active:scale-95 flex items-center justify-center text-zinc-700 dark:text-zinc-200 transition"
                    aria-label="Aumentar repeticiones"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Complete Button */}
                <button
                  type="button"
                  onClick={() => {
                    const nextCompleted = !set.completed;
                    onUpdateSet(
                      set.id,
                      {
                        completed: nextCompleted,
                        reps: set.reps === 0 && nextCompleted ? exercise.repMin : set.reps,
                      },
                      nextCompleted
                    );
                  }}
                  aria-label={set.completed ? 'Desmarcar serie' : 'Completar serie'}
                  className={`h-11 w-12 rounded-xl flex items-center justify-center font-semibold active:scale-95 transition shrink-0 ${
                    set.completed
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/25'
                      : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-rose-600 dark:hover:bg-rose-500 dark:hover:text-white'
                  }`}
                >
                  <Check className="h-5 w-5" strokeWidth={2.5} />
                </button>
              </div>

              {/* Second compact row: RIR pills + Advanced technique toggle + Delete extra set */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-0 sm:pl-9">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1">
                    RIR:
                  </span>
                  {[
                    { value: 0, label: '0' },
                    { value: 1, label: '1' },
                    { value: 2, label: '2' },
                    { value: 3, label: '3+' },
                  ].map((opt) => {
                    const active = set.rir === opt.value;
                    const isRecommended = opt.value === 1 || opt.value === 2;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onUpdateSet(set.id, { rir: opt.value })}
                        className={`h-7 min-w-[34px] px-2 rounded-lg text-[11px] font-semibold transition ${
                          active
                            ? isRecommended
                              ? 'bg-emerald-500 text-white'
                              : 'bg-amber-500 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                        }`}
                        title={isRecommended ? 'Rango recomendado (RIR 1-2)' : undefined}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  {exercise.advancedTechnique && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSet(set.id, { usedAdvancedTechnique: !set.usedAdvancedTechnique })
                      }
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 border transition ${
                        set.usedAdvancedTechnique
                          ? 'bg-amber-500 text-white border-amber-500'
                          : isDropRecommended
                          ? 'border-amber-400/70 text-amber-700 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-500/10'
                          : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {exercise.advancedTechnique.shortLabel}
                    </button>
                  )}

                  {exerciseLog.sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveSet(set.id)}
                      className="h-7 w-7 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center justify-center transition"
                      title="Eliminar serie"
                      aria-label="Eliminar serie"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Set footer */}
        <div className="px-4 py-2.5 bg-zinc-50/60 dark:bg-zinc-950/30 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onAddSet}
            className="h-9 px-3 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 inline-flex items-center gap-1.5 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Añadir serie
          </button>
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Meta: {exercise.sets} series · RIR 1-2
          </span>
        </div>
      </div>
    </article>
  );
}
