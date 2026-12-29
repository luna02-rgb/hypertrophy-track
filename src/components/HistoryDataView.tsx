import { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  Download,
  FileSpreadsheet,
  Pencil,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { DAY_BY_ID, EXERCISE_BY_ID, ROUTINE_DAYS } from '../data/routine';
import type { AppState, DayId, SetLog, WorkoutSession } from '../types';
import { formatSetsSummary } from '../utils/analytics';
import {
  formatFullDateTime,
  formatMinutesLabel,
  formatTonnage,
  toDatetimeLocalValue,
} from '../utils/format';
import {
  calculateSessionCompletedSets,
  calculateSessionTonnage,
  detectSessionPRs,
} from '../utils/science';
import {
  exportBackupJSON,
  exportHistoryCSV,
  parseBackupJSON,
} from '../utils/storage';

interface HistoryDataViewProps {
  appState: AppState;
  onImportState: (next: AppState) => void;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  onClearAll: () => void;
  onUpdateSession: (updated: WorkoutSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function HistoryDataView({
  appState,
  onImportState,
  onLoadDemo,
  onClearDemo,
  onClearAll,
  onUpdateSession,
  onDeleteSession,
  onNotify,
}: HistoryDataViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dayFilter, setDayFilter] = useState<DayId | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingSession, setEditingSession] = useState<WorkoutSession | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const hasDemoSessions = useMemo(
    () => appState.sessions.some((s) => s.isDemo),
    [appState.sessions]
  );

  const filteredSessions = useMemo(() => {
    return [...appState.sessions]
      .filter((s) => (dayFilter === 'all' ? true : s.dayId === dayFilter))
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }, [appState.sessions, dayFilter]);

  const handleExportJSON = () => {
    const file = exportBackupJSON(appState);
    onNotify(`Respaldo JSON descargado: ${file}`, 'success');
  };

  const handleExportCSV = () => {
    if (appState.sessions.length === 0) {
      onNotify('No hay sesiones para exportar a CSV.', 'info');
      return;
    }
    const file = exportHistoryCSV(appState.sessions);
    onNotify(`CSV compatible con Excel descargado: ${file}`, 'success');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const result = parseBackupJSON(text);
      if (!result.ok) {
        onNotify(result.error, 'error');
        return;
      }
      onImportState(result.state);
      onNotify(`Respaldo importado: ${result.state.sessions.length} sesiones.`, 'success');
    };
    reader.onerror = () => {
      onNotify('Error al leer el archivo seleccionado.', 'error');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleEditSet = (
    exerciseId: string,
    setId: string,
    patch: Partial<SetLog>
  ) => {
    setEditingSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.exerciseId === exerciseId
            ? {
                ...ex,
                sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
              }
            : ex
        ),
      };
    });
  };

  const handleSaveEdit = () => {
    if (!editingSession) return;
    onUpdateSession(editingSession);
    setEditingSession(null);
    onNotify('Sesión actualizada correctamente.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
          Portabilidad & Registro
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-0.5">
          Historial y Datos
        </h1>
      </div>

      {/* Data Portability Panel */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-rose-500" />
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Respaldo Local y Sincronización
            </h2>
          </div>
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            {appState.sessions.length} sesiones guardadas en localStorage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleExportJSON}
            className="h-11 px-4 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-rose-600 dark:hover:bg-rose-500 text-white dark:text-zinc-900 dark:hover:text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition"
          >
            <Download className="h-4 w-4" />
            Exportar JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-11 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold text-zinc-800 dark:text-zinc-100 inline-flex items-center justify-center gap-2 transition"
          >
            <Upload className="h-4 w-4" />
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleExportCSV}
            className="h-11 px-4 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-2 transition"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Exportar CSV (Excel)
          </button>
        </div>

        {/* Demo data & Reset controls */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadDemo}
              className="h-9 px-3 rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Cargar demo (3 semanas)
            </button>
            {hasDemoSessions && (
              <button
                type="button"
                onClick={onClearDemo}
                className="h-9 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition"
              >
                Borrar solo datos demo
              </button>
            )}
          </div>

          {appState.sessions.length > 0 && (
            !confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="h-9 px-3 rounded-xl text-xs font-semibold text-zinc-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 inline-flex items-center gap-1.5 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Borrar todo el historial
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClearAll(false);
                    onClearAll();
                  }}
                  className="h-9 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                >
                  Confirmar borrado
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="h-9 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
                >
                  Cancelar
                </button>
              </div>
            )
          )}
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDayFilter('all')}
          className={`h-8 px-3 rounded-full text-xs font-semibold transition ${
            dayFilter === 'all'
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
          }`}
        >
          Todos ({appState.sessions.length})
        </button>
        {ROUTINE_DAYS.map((d) => {
          const count = appState.sessions.filter((s) => s.dayId === d.id).length;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setDayFilter(d.id)}
              className={`h-8 px-3 rounded-full text-xs font-semibold transition ${
                dayFilter === d.id
                  ? 'bg-rose-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              {d.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Chronological Session List */}
      {filteredSessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          No hay sesiones registradas para este filtro todavía.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((session) => {
            const day = DAY_BY_ID[session.dayId];
            const expanded = expandedId === session.id;
            const tonnage = calculateSessionTonnage(session);
            const completedSets = calculateSessionCompletedSets(session);
            const sessionPRs = detectSessionPRs(session, appState.sessions);
            const prMap = Object.fromEntries(sessionPRs.map((p) => [p.exerciseId, p.badges]));

            return (
              <article
                key={session.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden"
              >
                <div
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition"
                  onClick={() => setExpandedId(expanded ? null : session.id)}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          day.isLowerBody
                            ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                        }`}
                      >
                        {day.shortName}
                      </span>
                      {sessionPRs.length > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
                          <Trophy className="h-3 w-3" />
                          {sessionPRs.length} PR{sessionPRs.length > 1 ? 's' : ''}
                        </span>
                      )}
                      {session.isDemo && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                          Demo
                        </span>
                      )}
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
                        {formatFullDateTime(session.completedAt)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                      {day.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatMinutesLabel(session.durationSec)}
                      </span>
                      <span>{completedSets} series</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                        {formatTonnage(tonnage)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSession(JSON.parse(JSON.stringify(session)) as WorkoutSession);
                      }}
                      className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition"
                      title="Editar sesión"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 hover:border-rose-300 flex items-center justify-center text-zinc-500 transition"
                      title="Eliminar sesión"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <span className="h-9 w-9 rounded-xl flex items-center justify-center text-zinc-400">
                      {expanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 p-4 space-y-3 animate-slide-up">
                    {session.exercises.map((exLog) => {
                      const ex = EXERCISE_BY_ID[exLog.exerciseId];
                      if (!ex) return null;
                      return (
                        <div key={exLog.exerciseId} className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-zinc-900 dark:text-white inline-flex flex-wrap items-center gap-1.5">
                              {exLog.usingAlternative && ex.alternative
                                ? ex.alternative.name
                                : ex.name}
                              {exLog.usingAlternative && ex.alternative && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
                                  Reemplazo
                                </span>
                              )}
                              {prMap[exLog.exerciseId] && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500 text-white inline-flex items-center gap-0.5">
                                  <Trophy className="h-2.5 w-2.5" />
                                  {prMap[exLog.exerciseId].join(' · ')}
                                </span>
                              )}
                            </span>
                            <span className="font-semibold text-zinc-600 dark:text-zinc-300 tabular-nums">
                              {formatSetsSummary(exLog)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {exLog.sets
                              .filter((s) => s.completed)
                              .map((s, idx) => (
                                <span
                                  key={s.id}
                                  className="text-[11px] tabular-nums px-2 py-0.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300"
                                >
                                  S{idx + 1}: {s.weightKg} kg × {s.reps}
                                  {s.rir !== null ? ` (RIR ${s.rir})` : ''}
                                  {s.usedAdvancedTechnique && ex.advancedTechnique
                                    ? ` · ${ex.advancedTechnique.shortLabel}`
                                    : ''}
                                </span>
                              ))}
                          </div>
                        </div>
                      );
                    })}
                    {session.notes && (
                      <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300">
                        <strong>Notas:</strong> {session.notes}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Session Modal */}
      {editingSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-slide-up">
            <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Editar sesión: {DAY_BY_ID[editingSession.dayId].shortName} —{' '}
                  {DAY_BY_ID[editingSession.dayId].title}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Ajusta fecha, duración, notas o cada serie registrada.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                className="h-9 w-9 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    Fecha y hora de finalización
                  </span>
                  <input
                    type="datetime-local"
                    value={toDatetimeLocalValue(editingSession.completedAt)}
                    onChange={(e) => {
                      const d = new Date(e.target.value);
                      if (!Number.isNaN(d.getTime())) {
                        setEditingSession((prev) =>
                          prev ? { ...prev, completedAt: d.toISOString() } : null
                        );
                      }
                    }}
                    className="w-full h-10 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 text-xs font-medium"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    Duración (minutos)
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={Math.round(editingSession.durationSec / 60)}
                    onChange={(e) => {
                      const mins = Math.max(1, parseInt(e.target.value, 10) || 1);
                      setEditingSession((prev) =>
                        prev ? { ...prev, durationSec: mins * 60 } : null
                      );
                    }}
                    className="w-full h-10 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 text-xs font-medium"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">Notas</span>
                <textarea
                  rows={2}
                  value={editingSession.notes}
                  onChange={(e) =>
                    setEditingSession((prev) =>
                      prev ? { ...prev, notes: e.target.value } : null
                    )
                  }
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs resize-none"
                />
              </label>

              <div className="space-y-3">
                {editingSession.exercises.map((exLog) => {
                  const ex = EXERCISE_BY_ID[exLog.exerciseId];
                  if (!ex) return null;
                  return (
                    <div
                      key={exLog.exerciseId}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 space-y-2"
                    >
                      <p className="text-xs font-bold text-zinc-900 dark:text-white flex flex-wrap items-center gap-1.5">
                        {exLog.usingAlternative && ex.alternative
                          ? ex.alternative.name
                          : ex.name}
                        {exLog.usingAlternative && ex.alternative && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
                            Reemplazo
                          </span>
                        )}
                      </p>
                      <div className="space-y-1.5">
                        {exLog.sets.map((s, idx) => (
                          <div key={s.id} className="grid grid-cols-4 gap-2 items-center text-xs">
                            <span className="font-semibold text-zinc-500">Serie {idx + 1}</span>
                            <label className="flex items-center gap-1">
                              <input
                                type="number"
                                step="0.5"
                                value={s.weightKg}
                                onChange={(e) =>
                                  handleEditSet(exLog.exerciseId, s.id, {
                                    weightKg: Math.max(0, parseFloat(e.target.value) || 0),
                                  })
                                }
                                className="w-full h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-2 text-center tabular-nums"
                              />
                              <span className="text-[10px] text-zinc-400">kg</span>
                            </label>
                            <label className="flex items-center gap-1">
                              <input
                                type="number"
                                value={s.reps}
                                onChange={(e) =>
                                  handleEditSet(exLog.exerciseId, s.id, {
                                    reps: Math.max(0, parseInt(e.target.value, 10) || 0),
                                  })
                                }
                                className="w-full h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-2 text-center tabular-nums"
                              />
                              <span className="text-[10px] text-zinc-400">rep</span>
                            </label>
                            <select
                              value={s.rir ?? 2}
                              onChange={(e) =>
                                handleEditSet(exLog.exerciseId, s.id, {
                                  rir: Number(e.target.value),
                                })
                              }
                              className="h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-1.5 text-[11px]"
                            >
                              <option value={0}>RIR 0</option>
                              <option value={1}>RIR 1</option>
                              <option value={2}>RIR 2</option>
                              <option value={3}>RIR 3+</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                className="h-10 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Save className="h-3.5 w-3.5" />
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
