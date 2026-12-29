import { useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Eye,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Target,
} from 'lucide-react';
import { ExerciseIllustration } from './ExerciseIllustration';
import { SCIENTIFIC_PAPERS } from '../data/papers';
import {
  ROUTINE_DAYS,
  USER_PROFILE,
  WEEKLY_SCHEDULE,
  getEffectiveRestSec,
  isExerciseEnabled,
} from '../data/routine';
import type { ExerciseCustomConfig } from '../types';

interface RoutineScienceViewProps {
  exerciseConfigs: Record<string, ExerciseCustomConfig>;
  onUpdateExerciseConfig: (exerciseId: string, patch: Partial<ExerciseCustomConfig>) => void;
  onResetExerciseConfigs: () => void;
}

const REST_OPTIONS = [60, 90, 120, 150, 180, 210];

export function RoutineScienceView({
  exerciseConfigs,
  onUpdateExerciseConfig,
  onResetExerciseConfigs,
}: RoutineScienceViewProps) {
  const [openVisualIds, setOpenVisualIds] = useState<Record<string, boolean>>({});
  const [openAltIds, setOpenAltIds] = useState<Record<string, boolean>>({});

  const toggleVisual = (exerciseId: string) => {
    setOpenVisualIds((prev) => ({ ...prev, [exerciseId]: !prev[exerciseId] }));
  };

  const toggleAlt = (exerciseId: string) => {
    setOpenAltIds((prev) => ({ ...prev, [exerciseId]: !prev[exerciseId] }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Configuración & Evidencia
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-0.5">
            Rutina y Base Científica
          </h1>
        </div>
        <button
          type="button"
          onClick={onResetExerciseConfigs}
          className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 inline-flex items-center gap-1.5 self-start sm:self-auto transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restaurar ajustes base
        </button>
      </div>

      {/* Profile & Rules Card */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Target className="h-4 w-4 text-rose-500" />
            Perfil y Objetivo
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            <strong>Perfil:</strong> {USER_PROFILE.profile}
          </p>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            <strong>Objetivo:</strong> {USER_PROFILE.goal}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              48–72 h tren inferior
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              Inf: RIR 1–2 · Sup: RIR 2
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
              Excéntrica ~2 s controlada
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 p-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
            División semanal recomendada
          </h3>
          <ul className="space-y-1.5 text-xs">
            {WEEKLY_SCHEDULE.map((item) => (
              <li key={item.weekday} className="flex items-center justify-between gap-2">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 w-20 shrink-0">
                  {item.label}
                </span>
                <span
                  className={`flex-1 truncate ${
                    item.dayId === 'rest'
                      ? 'text-zinc-400 dark:text-zinc-500'
                      : 'text-zinc-700 dark:text-zinc-300 font-medium'
                  }`}
                >
                  {item.title}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Editable 4-Day Routine */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
          Configuración de los 4 Días
        </h2>
        <div className="space-y-4">
          {ROUTINE_DAYS.map((day) => (
            <div
              key={day.id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-3.5 bg-zinc-50 dark:bg-zinc-950/60 border-b border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      day.isLowerBody
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-sky-600 dark:text-sky-400'
                    }`}
                  >
                    {day.shortName} · {day.isLowerBody ? 'Tren Inferior' : 'Tren Superior'}
                  </span>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">{day.title}</h3>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{day.subtitle}</span>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {day.exercises.map((ex, idx) => {
                  const enabled = isExerciseEnabled(ex, exerciseConfigs);
                  const restSec = getEffectiveRestSec(ex, exerciseConfigs);
                  const personalNote = exerciseConfigs[ex.id]?.personalNote ?? '';
                  const visualOpen = Boolean(openVisualIds[ex.id]);
                  const altOpen = Boolean(openAltIds[ex.id]);

                  return (
                    <div
                      key={ex.id}
                      className={`p-4 sm:p-5 space-y-3 transition-opacity ${
                        enabled ? '' : 'opacity-60'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="h-5 w-5 rounded bg-zinc-200 dark:bg-zinc-800 text-[10px] font-bold inline-flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                              {idx + 1}
                            </span>
                            <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                              {ex.name}
                            </h4>
                            {ex.optional && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300">
                                Opcional
                              </span>
                            )}
                            {ex.advancedTechnique && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
                                <Sparkles className="h-2.5 w-2.5" />
                                {ex.advancedTechnique.shortLabel}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {ex.sets} series × {ex.repMin}-{ex.repMax} reps
                            {ex.perLeg ? ' por pierna' : ''} · {ex.muscleDisplay}
                          </p>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed pt-0.5">
                            {ex.execution}
                          </p>
                          {ex.technicalNote && (
                            <p className="text-[11px] text-rose-700 dark:text-rose-400 leading-relaxed">
                              <strong>Nota:</strong> {ex.technicalNote}
                            </p>
                          )}
                          {ex.advancedTechnique && (
                            <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                              <strong>Técnica avanzada:</strong> {ex.advancedTechnique.description}
                            </p>
                          )}
                          <div className="pt-1 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleVisual(ex.id)}
                              className={`h-8 px-3 rounded-xl text-[11px] font-semibold border inline-flex items-center gap-1.5 transition ${
                                visualOpen
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/20'
                              }`}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              {visualOpen ? 'Ocultar gráfico' : 'Ver gráfico'}
                              {visualOpen ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                            {ex.alternative && (
                              <button
                                type="button"
                                onClick={() => toggleAlt(ex.id)}
                                className={`h-8 px-3 rounded-xl text-[11px] font-semibold border inline-flex items-center gap-1.5 transition ${
                                  altOpen
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'border-sky-300 dark:border-sky-500/40 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-500/20'
                                }`}
                              >
                                <ArrowLeftRight className="h-3.5 w-3.5" />
                                {altOpen ? 'Ocultar reemplazo' : 'Si está ocupada'}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Controls: Optional Toggle & Rest Selector */}
                        <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-2 shrink-0">
                          {ex.optional && (
                            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                                {enabled ? 'Activado' : 'Desactivado'}
                              </span>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={enabled}
                                onClick={() =>
                                  onUpdateExerciseConfig(ex.id, { enabled: !enabled })
                                }
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  enabled ? 'bg-rose-600' : 'bg-zinc-300 dark:bg-zinc-700'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    enabled ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </label>
                          )}

                          <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Descanso:</span>
                            <select
                              value={restSec}
                              onChange={(e) =>
                                onUpdateExerciseConfig(ex.id, {
                                  restSec: Number(e.target.value),
                                })
                              }
                              className="h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-2 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                            >
                              {REST_OPTIONS.map((sec) => (
                                <option key={sec} value={sec}>
                                  {sec} s ({(sec / 60).toFixed(sec % 60 === 0 ? 0 : 1)} min)
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>

                      {/* Optional Biomechanical Graphic Guide */}
                      {visualOpen && (
                        <div className="pt-1">
                          <ExerciseIllustration exerciseId={ex.id} />
                        </div>
                      )}

                      {/* Optional In-Place Alternative Preview */}
                      {altOpen && ex.alternative && (
                        <div className="rounded-xl border border-sky-300/60 dark:border-sky-500/35 bg-sky-50/60 dark:bg-sky-500/[0.06] p-3.5 space-y-2.5 animate-slide-up">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-600 text-white inline-flex items-center gap-1">
                                <ArrowLeftRight className="h-2.5 w-2.5" />
                                Reemplazo opcional (no suma otro ejercicio)
                              </span>
                              <span className="text-[10px] font-medium text-sky-800 dark:text-sky-300">
                                {ex.alternative.equipmentLabel}
                              </span>
                            </div>
                            <h5 className="text-sm font-bold text-zinc-900 dark:text-white">
                              {ex.alternative.name}
                            </h5>
                            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                              {ex.alternative.execution}
                            </p>
                            <p className="text-[11px] text-sky-800 dark:text-sky-300 leading-relaxed">
                              <strong>Equivalencia:</strong> {ex.alternative.technicalNote}
                            </p>
                          </div>
                          <ExerciseIllustration exerciseId={ex.alternative.visualId} compact />
                        </div>
                      )}

                      {/* Personal Permanent Machine Note */}
                      <div className="flex items-center gap-2 pt-1">
                        <StickyNote className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        <input
                          type="text"
                          value={personalNote}
                          onChange={(e) =>
                            onUpdateExerciseConfig(ex.id, { personalNote: e.target.value })
                          }
                          placeholder="Nota personal permanente (ej. altura del banco, agarre, ajuste de máquina)..."
                          className="w-full h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Physiological Recommendations (Roberts et al., 2023) */}
      <section className="rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-500/[0.07] p-4 sm:p-5 space-y-2.5">
        <h2 className="text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Recomendaciones fisiológicas clave (Roberts et al., 2023)
        </h2>
        <ul className="space-y-1.5 text-xs text-emerald-950/85 dark:text-emerald-100/85 leading-relaxed list-disc pl-5">
          <li>
            <strong>Evita hielo / agua fría y AINEs en dosis altas post-entreno:</strong> pueden
            atenuar la vía mTORC1 y la proliferación de células satélite en adultos jóvenes.
          </li>
          <li>
            <strong>Descanso activo aeróbico (miércoles):</strong> el cardio suave favorece la
            capilarización muscular asociada con mejor respuesta hipertrófica.
          </li>
          <li>
            <strong>Proteína y constancia (6–10 semanas):</strong> asegura ingesta adecuada de
            proteína; la hipertrofia miofibrilar real se consolida tras ~15–20 sesiones.
          </li>
        </ul>
      </section>

      {/* Scientific Foundation: 5 Base Papers */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-rose-500" />
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            Base Científica (5 Documentos Fundamentales)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {SCIENTIFIC_PAPERS.map((paper, idx) => (
            <article
              key={paper.id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm hover:border-rose-300 dark:hover:border-rose-500/40 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-6 px-2 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold inline-flex items-center">
                      #{idx + 1} · {paper.authors} ({paper.year})
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {paper.variableControlled}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white leading-snug italic">
                    {paper.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    <strong>Cómo se aplica en la app:</strong> {paper.appApplication}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {paper.keyTakeaway}
                  </p>
                </div>

                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5 shrink-0 transition"
                >
                  Ver estudio
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
