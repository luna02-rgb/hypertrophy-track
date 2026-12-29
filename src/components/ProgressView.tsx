import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Minus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ALL_EXERCISES, DAY_BY_ID, isExerciseEnabled } from '../data/routine';
import type { ExerciseCustomConfig, WorkoutSession } from '../types';
import {
  getExerciseHistoryByWeek,
  groupSessionsByWeek,
} from '../utils/analytics';
import {
  formatMinutesLabel,
  formatShortDate,
  formatTonnage,
  formatWeightKg,
} from '../utils/format';
import {
  analyzeStagnationAndDeload,
  calculateWeeklyMuscleVolume,
  computeExercisePRs,
} from '../utils/science';

type ChartMetric = 'maxWeightKg' | 'estimated1RM' | 'totalVolumeKg';

interface ProgressViewProps {
  sessions: WorkoutSession[];
  exerciseConfigs: Record<string, ExerciseCustomConfig>;
  isDark: boolean;
  onLoadDemo: () => void;
}

export function ProgressView({
  sessions,
  exerciseConfigs,
  isDark,
  onLoadDemo,
}: ProgressViewProps) {
  const weeks = useMemo(() => groupSessionsByWeek(sessions, true), [sessions]);

  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number>(() => {
    const withData = weeks.map((w, i) => (w.sessions.length > 0 ? i : -1)).filter((i) => i >= 0);
    return withData.length > 0 ? withData[withData.length - 1] : Math.max(0, weeks.length - 1);
  });

  useEffect(() => {
    const withData = weeks.map((w, i) => (w.sessions.length > 0 ? i : -1)).filter((i) => i >= 0);
    setSelectedWeekIdx((prev) => {
      if (prev < weeks.length && weeks[prev]?.sessions.length > 0) return prev;
      return withData.length > 0 ? withData[withData.length - 1] : Math.max(0, weeks.length - 1);
    });
  }, [weeks.length, sessions.length]);

  const enabledExercises = useMemo(
    () => ALL_EXERCISES.filter((ex) => isExerciseEnabled(ex, exerciseConfigs)),
    [exerciseConfigs]
  );

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('hip-thrust');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('maxWeightKg');

  const selectedWeek = weeks[selectedWeekIdx] ?? weeks[weeks.length - 1];

  const muscleVolumes = useMemo(
    () => calculateWeeklyMuscleVolume(selectedWeek?.sessions ?? [], exerciseConfigs),
    [selectedWeek, exerciseConfigs]
  );

  const exerciseHistory = useMemo(
    () => getExerciseHistoryByWeek(selectedExerciseId, weeks),
    [selectedExerciseId, weeks]
  );

  const chartData = useMemo(
    () => exerciseHistory.filter((p) => p.hasData),
    [exerciseHistory]
  );

  const weeksWithData = useMemo(() => weeks.filter((w) => w.sessions.length > 0), [weeks]);

  const deloadSummary = useMemo(
    () => analyzeStagnationAndDeload(sessions, exerciseConfigs),
    [sessions, exerciseConfigs]
  );

  const personalRecords = useMemo(
    () =>
      enabledExercises
        .map((ex) => ({
          exercise: ex,
          pr: computeExercisePRs(ex.id, sessions),
        }))
        .filter((item) => item.pr.sessionCount > 0),
    [enabledExercises, sessions]
  );

  const metricConfig: Record<ChartMetric, { label: string; unit: string; color: string }> = {
    maxWeightKg: { label: 'Peso Máximo', unit: 'kg', color: '#e11d48' },
    estimated1RM: { label: '1RM Estimado (Epley)', unit: 'kg', color: '#8b5cf6' },
    totalVolumeKg: { label: 'Volumen Total', unit: 'kg', color: '#10b981' },
  };

  const activeMetric = metricConfig[chartMetric];

  const gridStroke = isDark ? '#27272a' : '#e4e4e7';
  const tickColor = isDark ? '#a1a1aa' : '#71717a';

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header + Week Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Analítica de Hipertrofia
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-0.5">
            Progreso Semana a Semana
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 self-start sm:self-auto shadow-sm">
          <button
            type="button"
            disabled={selectedWeekIdx <= 0}
            onClick={() => setSelectedWeekIdx((i) => Math.max(0, i - 1))}
            className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-35 transition"
            aria-label="Semana anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="px-2.5 text-center min-w-[138px]">
            <p className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
              {selectedWeek?.label ?? 'Semana 1'}
            </p>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight mt-0.5">
              {selectedWeek?.rangeLabel}
            </p>
          </div>
          <button
            type="button"
            disabled={selectedWeekIdx >= weeks.length - 1}
            onClick={() => setSelectedWeekIdx((i) => Math.min(weeks.length - 1, i + 1))}
            className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-35 transition"
            aria-label="Semana siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Empty State CTA */}
      {sessions.length === 0 && (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/50 p-6 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div className="max-w-md mx-auto">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Aún no hay entrenamientos registrados
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Registra tu primera sesión en la pestaña <strong>Hoy</strong> o carga 3 semanas de
              datos de demostración para explorar los gráficos y comparativas al instante.
            </p>
          </div>
          <button
            type="button"
            onClick={onLoadDemo}
            className="h-10 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Sparkles className="h-4 w-4" />
            Cargar 3 semanas de ejemplo
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Adherencia</span>
            <Activity className="h-4 w-4 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-white">
            {selectedWeek?.adherencePct ?? 0}%
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {selectedWeek?.completedDaysCount ?? 0} de 4 días completados
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Tonelaje</span>
            <Dumbbell className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-white">
            {formatTonnage(selectedWeek?.totalTonnageKg ?? 0)}
          </p>
          <p className="text-xs mt-1 flex items-center gap-1">
            {selectedWeek?.tonnageDeltaPct !== null && selectedWeek?.tonnageDeltaPct !== undefined ? (
              <span
                className={`font-semibold inline-flex items-center gap-0.5 ${
                  selectedWeek.tonnageDeltaPct >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {selectedWeek.tonnageDeltaPct >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {selectedWeek.tonnageDeltaPct > 0 ? '+' : ''}
                {selectedWeek.tonnageDeltaPct}% vs sem. ant.
              </span>
            ) : (
              <span className="text-zinc-500 dark:text-zinc-400">Series × reps × peso</span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Series Efectivas</span>
            <BarChart3 className="h-4 w-4 text-violet-500" />
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-white">
            {selectedWeek?.totalCompletedSets ?? 0}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {selectedWeek?.sessions.length ?? 0} sesiones registradas
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Duración Media</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-white">
            {selectedWeek?.avgDurationSec ? formatMinutesLabel(selectedWeek.avgDurationSec) : '—'}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Objetivo: 60–75 min</p>
        </div>
      </section>

      {/* Weekly Muscle Volume Progress Bars */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Volumen Semanal por Grupo Muscular
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Series efectivas acumuladas en {selectedWeek?.label} vs. metas científicas (Schoenfeld et al., 2017).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {muscleVolumes.map((m) => {
            const denominator = Math.max(m.targetMin, m.targetMax, m.completedSets, 1);
            const pct = Math.min(100, Math.round((m.completedSets / denominator) * 100));
            const meetsMin = m.completedSets >= m.targetMin;
            const barColor = meetsMin
              ? 'bg-emerald-500'
              : m.priority === 'alta'
              ? 'bg-rose-500'
              : 'bg-sky-500';

            return (
              <div key={m.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-bold text-zinc-900 dark:text-white">{m.label}</span>
                    {m.priority === 'alta' && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                        Prioridad
                      </span>
                    )}
                  </div>
                  <span className="tabular-nums text-zinc-600 dark:text-zinc-300 shrink-0">
                    <strong className="text-zinc-900 dark:text-white">{m.completedSets}</strong> /{' '}
                    {m.targetLabel}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {m.note && (
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                    {m.note}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Evolution Chart per Exercise */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Evolución por Ejercicio
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Curva semana a semana de carga máxima, 1RM estimado (Epley) o volumen total.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={selectedExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="h-10 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              aria-label="Seleccionar ejercicio"
            >
              {ALL_EXERCISES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {DAY_BY_ID[ex.dayId].shortName} — {ex.name}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl bg-zinc-100 dark:bg-zinc-800 p-1">
              {(
                [
                  { id: 'maxWeightKg', label: 'Peso Máx' },
                  { id: 'estimated1RM', label: '1RM Epley' },
                  { id: 'totalVolumeKg', label: 'Volumen' },
                ] as { id: ChartMetric; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChartMetric(m.id)}
                  className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold transition ${
                    chartMetric === m.id
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {chartData.length > 0 ? (
          <div className="h-[260px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
                <defs>
                  <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeMetric.color} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={activeMetric.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="weekLabel"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    borderColor: isDark ? '#3f3f46' : '#e4e4e7',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: isDark ? '#f4f4f5' : '#18181b',
                  }}
                  formatter={(value: number) => [
                    `${formatWeightKg(value)} ${activeMetric.unit}`,
                    activeMetric.label,
                  ]}
                  labelFormatter={(label, payload) => {
                    const row = payload?.[0]?.payload;
                    return row ? `${label} (${row.dateLabel}) · ${row.setsSummary}` : String(label);
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={chartMetric}
                  stroke={activeMetric.color}
                  strokeWidth={2.5}
                  fill="url(#metricGradient)"
                  dot={{ r: 5, fill: activeMetric.color, strokeWidth: 2, stroke: isDark ? '#09090b' : '#ffffff' }}
                  activeDot={{ r: 7 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[180px] rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-xs text-zinc-500 dark:text-zinc-400 px-4 text-center">
            No hay datos semanales suficientes para este ejercicio todavía.
          </div>
        )}
      </section>

      {/* Weekly Comparative Table */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            Tabla Comparativa Semanal
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Compara pesos y repeticiones por serie semana tras semana para detectar avances o estancamientos.
          </p>
        </div>

        {weeksWithData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/60 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="py-3 px-4 font-bold text-zinc-700 dark:text-zinc-300 sticky left-0 bg-zinc-50 dark:bg-zinc-950/90 min-w-[200px]">
                    Ejercicio
                  </th>
                  {weeksWithData.map((w) => (
                    <th
                      key={w.weekKey}
                      className="py-3 px-3 font-bold text-zinc-700 dark:text-zinc-300 whitespace-nowrap min-w-[140px]"
                    >
                      <div>{w.label}</div>
                      <div className="text-[10px] font-normal text-zinc-400">{w.rangeLabel}</div>
                    </th>
                  ))}
                  <th className="py-3 px-3 font-bold text-zinc-700 dark:text-zinc-300 text-right whitespace-nowrap">
                    Tendencia
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {enabledExercises.map((ex) => {
                  const history = getExerciseHistoryByWeek(ex.id, weeksWithData);
                  const valid = history.filter((h) => h.hasData);
                  const first = valid[0];
                  const last = valid[valid.length - 1];
                  const e1rmDelta =
                    first && last && valid.length >= 2
                      ? Number((last.estimated1RM - first.estimated1RM).toFixed(1))
                      : null;

                  return (
                    <tr
                      key={ex.id}
                      onClick={() => setSelectedExerciseId(ex.id)}
                      className={`cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 ${
                        selectedExerciseId === ex.id ? 'bg-rose-50/40 dark:bg-rose-500/[0.06]' : ''
                      }`}
                    >
                      <td className="py-3 px-4 sticky left-0 bg-white dark:bg-zinc-900/95">
                        <p className="font-bold text-zinc-900 dark:text-white leading-snug">
                          {ex.name}
                        </p>
                        <p className="text-[10px] text-zinc-400">
                          {DAY_BY_ID[ex.dayId].shortName} · {ex.sets}×{ex.repMin}-{ex.repMax}
                        </p>
                      </td>
                      {history.map((pt) => (
                        <td key={pt.weekKey} className="py-3 px-3 tabular-nums">
                          {pt.hasData ? (
                            <div>
                              <p className="font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                                {pt.setsSummary}
                              </p>
                              <p className="text-[10px] text-zinc-400 mt-0.5">
                                e1RM: {formatWeightKg(pt.estimated1RM)} kg
                                {pt.avgRir !== null ? ` · RIR ${pt.avgRir}` : ''}
                              </p>
                            </div>
                          ) : (
                            <span className="text-zinc-300 dark:text-zinc-600">—</span>
                          )}
                        </td>
                      ))}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {e1rmDelta === null ? (
                          <span className="inline-flex items-center gap-0.5 text-zinc-400">
                            <Minus className="h-3.5 w-3.5" />
                            —
                          </span>
                        ) : e1rmDelta > 0 ? (
                          <span className="inline-flex items-center gap-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                            <TrendingUp className="h-3.5 w-3.5" />
                            +{formatWeightKg(e1rmDelta)} kg
                          </span>
                        ) : e1rmDelta < 0 ? (
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-400">
                            <TrendingDown className="h-3.5 w-3.5" />
                            {formatWeightKg(e1rmDelta)} kg
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 font-semibold text-zinc-500">
                            <Minus className="h-3.5 w-3.5" />
                            Estable
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Completa al menos una sesión para visualizar la comparativa semanal.
          </div>
        )}
      </section>

      {/* Stagnation & Deload Detector */}
      {sessions.length > 0 && (
        <section
          className={`rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3 ${
            deloadSummary.severity === 'deload'
              ? 'border-amber-500/50 bg-amber-50/70 dark:bg-amber-500/10'
              : deloadSummary.severity === 'watch'
              ? 'border-amber-400/40 bg-white dark:bg-zinc-900'
              : 'border-emerald-500/35 bg-emerald-50/50 dark:bg-emerald-500/[0.06]'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${
                deloadSummary.severity === 'none'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-500 text-white'
              }`}
            >
              {deloadSummary.severity === 'none' ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                {deloadSummary.severity === 'deload'
                  ? 'Alerta de Descarga (Deload) Recomendada'
                  : deloadSummary.severity === 'watch'
                  ? 'Vigilancia de Estancamiento / Fatiga'
                  : 'Detector de Estancamiento y Descarga'}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                {deloadSummary.summaryText}
              </p>
            </div>
          </div>

          {deloadSummary.alerts.length > 0 && (
            <div className="space-y-2 pt-1">
              {deloadSummary.alerts.map((alert) => (
                <div
                  key={alert.exerciseId}
                  className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-white dark:bg-zinc-900/90 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-zinc-900 dark:text-white">
                      {alert.dayShortName} · {alert.exerciseName}
                    </p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                      {alert.type === 'both'
                        ? 'Estancamiento + Fatiga'
                        : alert.type === 'stagnation'
                        ? 'Estancamiento'
                        : 'Fatiga RIR 0'}
                    </span>
                  </div>
                  <p className="font-semibold text-amber-800 dark:text-amber-300 mt-1">
                    {alert.headline}
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                    {alert.recommendation}
                  </p>
                </div>
              ))}
              <div className="rounded-xl bg-amber-500/15 border border-amber-500/30 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong>Protocolo sugerido:</strong> {deloadSummary.deloadProtocol}
              </div>
            </div>
          )}
        </section>
      )}

      {/* All-Time Personal Records (PRs) Grid */}
      {personalRecords.length > 0 && (
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Récords Personales (PRs)
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Mejores marcas históricas por ejercicio en peso, 1RM estimado (Epley) y volumen de sesión.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {personalRecords.map(({ exercise, pr }) => (
              <div
                key={exercise.id}
                className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 p-3.5 space-y-2.5"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    {DAY_BY_ID[exercise.dayId].shortName}
                  </span>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
                    {exercise.name}
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-2">
                    <p className="text-[9px] font-semibold uppercase text-zinc-400">Peso Máx</p>
                    <p className="text-xs font-extrabold tabular-nums text-zinc-900 dark:text-white mt-0.5">
                      {formatWeightKg(pr.bestWeightKg)} kg
                    </p>
                    {pr.bestWeightDate && (
                      <p className="text-[9px] text-zinc-400 mt-0.5">
                        {formatShortDate(pr.bestWeightDate)}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-2">
                    <p className="text-[9px] font-semibold uppercase text-zinc-400">1RM Epley</p>
                    <p className="text-xs font-extrabold tabular-nums text-violet-600 dark:text-violet-400 mt-0.5">
                      {formatWeightKg(pr.best1RM)} kg
                    </p>
                    {pr.best1RMDate && (
                      <p className="text-[9px] text-zinc-400 mt-0.5">
                        {formatShortDate(pr.best1RMDate)}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-2">
                    <p className="text-[9px] font-semibold uppercase text-zinc-400">Volumen</p>
                    <p className="text-xs font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {formatTonnage(pr.bestVolumeKg)}
                    </p>
                    {pr.bestVolumeDate && (
                      <p className="text-[9px] text-zinc-400 mt-0.5">
                        {formatShortDate(pr.bestVolumeDate)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
