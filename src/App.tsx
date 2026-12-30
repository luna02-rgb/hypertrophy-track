import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Dumbbell,
  History,
  Moon,
  Sun,
  Timer,
} from 'lucide-react';
import { HistoryDataView } from './components/HistoryDataView';
import { ProgressView } from './components/ProgressView';
import { RestTimer, type RestTimerState } from './components/RestTimer';
import { RoutineScienceView } from './components/RoutineScienceView';
import { TodayView } from './components/TodayView';
import {
  DAY_BY_ID,
  EXERCISE_BY_ID,
  getEffectiveRestSec,
  isExerciseEnabled,
} from './data/routine';
import type {
  ActiveWorkoutDraft,
  AppState,
  DayId,
  ExerciseCustomConfig,
  ExerciseLog,
  NavTab,
  SetLog,
  WarmupSet,
  WorkoutSession,
} from './types';
import { getLastExerciseReference, groupSessionsByWeek } from './utils/analytics';
import { generateDemoSessions } from './utils/demoData';
import { formatDurationMMSS } from './utils/format';
import {
  calculateEpley1RM,
  computeExercisePRs,
  evaluateDoubleProgression,
  generateWarmupSets,
} from './utils/science';
import { playTimerDoneSound, showRestDoneNotification } from './utils/sound';
import {
  loadAppState,
  loadRestTimerState,
  saveAppState,
  saveRestTimerState,
} from './utils/storage';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildInitialExerciseLog(
  exerciseId: string,
  sessions: WorkoutSession[]
): ExerciseLog {
  const template = EXERCISE_BY_ID[exerciseId];
  const lastRef = getLastExerciseReference(exerciseId, sessions);
  const prog = template ? evaluateDoubleProgression(template, lastRef?.log ?? null) : null;
  const lastCompleted = lastRef?.log.sets.filter((s) => s.completed) ?? [];

  const sets: SetLog[] = Array.from({ length: template?.sets ?? 3 }, (_, idx) => {
    const prevSet = lastCompleted[idx] ?? lastCompleted[lastCompleted.length - 1];
    const defaultWeight = prog?.ready
      ? prog.recommendedKg
      : prevSet
      ? prevSet.weightKg
      : 0;
    const defaultReps = prog?.ready
      ? prog.nextTargetReps
      : prevSet
      ? prevSet.reps
      : template?.repMin ?? 10;

    return {
      id: createId(`set-${exerciseId}-${idx}`),
      weightKg: defaultWeight,
      reps: defaultReps,
      rir: 2,
      completed: false,
      usedAdvancedTechnique: false,
    };
  });

  return { exerciseId, sets };
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [restTimer, setRestTimer] = useState<RestTimerState | null>(() => loadRestTimerState());
  const [notifPermission, setNotifPermission] = useState<
    'default' | 'granted' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const prevRestFinishedRef = useRef<boolean>(Boolean(restTimer?.finished));

  const isDark = appState.settings.theme === 'dark';

  // Sync theme class with <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Persist to localStorage
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Persist rest timer so it survives app switching or reload
  useEffect(() => {
    saveRestTimerState(restTimer);
  }, [restTimer]);

  const notify = useCallback(
    (text: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = Date.now();
      setToast({ id, text, type });
      setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3600);
    },
    []
  );

  // Active workout stopwatch tick (wall-clock sync across backgrounding)
  useEffect(() => {
    if (!appState.activeDraft || appState.activeDraft.paused) return;

    const syncWorkoutClock = () => {
      setAppState((prev) => {
        if (!prev.activeDraft || prev.activeDraft.paused) return prev;
        const nowTs = Date.now();
        const last = prev.activeDraft.lastTickAt ?? nowTs;
        const rawDelta = Math.floor((nowTs - last) / 1000);
        if (rawDelta < 1) return prev;
        const deltaSec = Math.min(14400, rawDelta);
        return {
          ...prev,
          activeDraft: {
            ...prev.activeDraft,
            elapsedSec: prev.activeDraft.elapsedSec + deltaSec,
            lastTickAt: last + deltaSec * 1000,
          },
        };
      });
    };

    const interval = window.setInterval(syncWorkoutClock, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncWorkoutClock();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', syncWorkoutClock);
    window.addEventListener('pageshow', syncWorkoutClock);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', syncWorkoutClock);
      window.removeEventListener('pageshow', syncWorkoutClock);
    };
  }, [Boolean(appState.activeDraft), appState.activeDraft?.paused]);

  // Rest countdown timer (wall-clock endsAt sync so leaving the app never pauses it)
  useEffect(() => {
    if (!restTimer || restTimer.paused || restTimer.finished || restTimer.endsAt === null) return;

    const syncRestTimer = () => {
      setRestTimer((prev) => {
        if (!prev || prev.paused || prev.finished || prev.endsAt === null) return prev;
        const nextRem = Math.max(0, Math.ceil((prev.endsAt - Date.now()) / 1000));
        if (nextRem <= 0) {
          return { ...prev, remainingSec: 0, endsAt: null, finished: true };
        }
        if (nextRem !== prev.remainingSec) {
          return { ...prev, remainingSec: nextRem };
        }
        return prev;
      });
    };

    syncRestTimer();
    const interval = window.setInterval(syncRestTimer, 250);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncRestTimer();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', syncRestTimer);
    window.addEventListener('pageshow', syncRestTimer);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', syncRestTimer);
      window.removeEventListener('pageshow', syncRestTimer);
    };
  }, [Boolean(restTimer), restTimer?.paused, restTimer?.finished, restTimer?.endsAt]);

  // Trigger sound & background notification exactly once when rest timer finishes
  useEffect(() => {
    const isFinished = Boolean(restTimer?.finished);
    if (isFinished && !prevRestFinishedRef.current && restTimer) {
      if (appState.settings.soundEnabled) {
        playTimerDoneSound();
      }
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        showRestDoneNotification(restTimer.exerciseName);
      }
    }
    prevRestFinishedRef.current = isFinished;
  }, [restTimer?.finished, restTimer?.exerciseName, appState.settings.soundEnabled]);

  // Show live rest countdown in browser tab title when running
  useEffect(() => {
    const defaultTitle = 'HypertrophyTrack — Rutina de Hipertrofia 4 Días';
    if (!restTimer) {
      document.title = defaultTitle;
    } else if (restTimer.finished) {
      document.title = '✅ ¡Descanso listo! — HypertrophyTrack';
    } else if (!restTimer.paused) {
      document.title = `⏱ ${formatDurationMMSS(restTimer.remainingSec)} — HypertrophyTrack`;
    } else {
      document.title = defaultTitle;
    }
  }, [restTimer?.remainingSec, restTimer?.finished, restTimer?.paused, Boolean(restTimer)]);

  const currentWeekSummary = useMemo(() => {
    const weeks = groupSessionsByWeek(appState.sessions, true);
    return weeks[weeks.length - 1];
  }, [appState.sessions]);

  const toggleTheme = () => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const toggleSound = () => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        soundEnabled: !prev.settings.soundEnabled,
      },
    }));
  };

  const startRestTimer = useCallback((exerciseName: string, totalSec: number) => {
    setRestTimer({
      exerciseName,
      totalSec,
      remainingSec: totalSec,
      endsAt: Date.now() + totalSec * 1000,
      paused: false,
      finished: false,
    });
  }, []);

  const handleEnableBackgroundNotify = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        notify('Notificación activada: te avisaremos al terminar el descanso.', 'success');
      }
    } catch {
      setNotifPermission('denied');
    }
  }, [notify]);

  const handleStartDay = (dayId: DayId) => {
    const day = DAY_BY_ID[dayId];
    const enabled = day.exercises.filter((ex) => isExerciseEnabled(ex, appState.exerciseConfigs));
    const draft: ActiveWorkoutDraft = {
      dayId,
      startedAt: new Date().toISOString(),
      elapsedSec: 0,
      lastTickAt: Date.now(),
      paused: false,
      exercises: enabled.map((ex) => buildInitialExerciseLog(ex.id, appState.sessions)),
      notes: '',
    };
    setAppState((prev) => ({ ...prev, activeDraft: draft }));
    setRestTimer(null);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePauseDraft = () => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      const nextPaused = !prev.activeDraft.paused;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          paused: nextPaused,
          lastTickAt: nextPaused ? null : Date.now(),
        },
      };
    });
  };

  const handleUpdateDraftNotes = (notes: string) => {
    setAppState((prev) =>
      prev.activeDraft ? { ...prev, activeDraft: { ...prev.activeDraft, notes } } : prev
    );
  };

  const handleUpdateSet = (
    exerciseId: string,
    setId: string,
    patch: Partial<SetLog>,
    triggerTimer?: boolean
  ) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((ex) =>
            ex.exerciseId === exerciseId
              ? {
                  ...ex,
                  sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
                }
              : ex
          ),
        },
      };
    });

    if (triggerTimer && appState.settings.autoStartRestTimer) {
      const ex = EXERCISE_BY_ID[exerciseId];
      if (ex) {
        const exLog = appState.activeDraft?.exercises.find((e) => e.exerciseId === exerciseId);
        const timerLabel =
          exLog?.usingAlternative && ex.alternative ? ex.alternative.name : ex.name;
        const restSec = getEffectiveRestSec(ex, appState.exerciseConfigs);
        startRestTimer(timerLabel, restSec);
      }
    }

    // Celebrate new PR when completing a working set that beats historical weight or e1RM
    if (patch.completed === true && appState.activeDraft) {
      const ex = EXERCISE_BY_ID[exerciseId];
      const exLog = appState.activeDraft.exercises.find((e) => e.exerciseId === exerciseId);
      const targetSet = exLog?.sets.find((s) => s.id === setId);
      if (ex && targetSet) {
        const nextWeight = patch.weightKg ?? targetSet.weightKg;
        const nextReps = patch.reps ?? targetSet.reps;
        const isAlt = Boolean(exLog?.usingAlternative && ex.alternative);
        const hist = computeExercisePRs(exerciseId, appState.sessions, undefined, isAlt);
        if (hist.sessionCount >= 1 && nextWeight > 0 && nextReps > 0) {
          const next1RM = calculateEpley1RM(nextWeight, nextReps);
          const beatWeight = nextWeight > hist.bestWeightKg;
          const beat1RM = next1RM > hist.best1RM;
          if (beatWeight || beat1RM) {
            const label = isAlt && ex.alternative ? ex.alternative.name : ex.name;
            notify(`🏆 ¡Nuevo PR en ${label}!`, 'success');
          }
        }
      }
    }
  };

  const handleToggleAlternative = (exerciseId: string) => {
    const ex = EXERCISE_BY_ID[exerciseId];
    if (!ex?.alternative) return;

    const existing = appState.activeDraft?.exercises.find((e) => e.exerciseId === exerciseId);
    const nextUsingAlt = !existing?.usingAlternative;
    const ref = getLastExerciseReference(exerciseId, appState.sessions, nextUsingAlt);
    const refCompleted = ref?.log.sets.filter((s) => s.completed) ?? [];

    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((exLog) => {
            if (exLog.exerciseId !== exerciseId) return exLog;
            return {
              ...exLog,
              usingAlternative: nextUsingAlt,
              warmups: [],
              sets: exLog.sets.map((s, idx) => {
                if (s.completed) return s;
                const prevSet = refCompleted[idx] ?? refCompleted[refCompleted.length - 1];
                return {
                  ...s,
                  weightKg: prevSet ? prevSet.weightKg : 0,
                  reps: prevSet ? prevSet.reps : ex.repMin,
                };
              }),
            };
          }),
        },
      };
    });

    notify(
      nextUsingAlt
        ? `Cambiado a reemplazo: ${ex.alternative.name}`
        : `Vuelto a: ${ex.name}`,
      'info'
    );
  };

  const handleGenerateWarmups = (exerciseId: string) => {
    const ex = EXERCISE_BY_ID[exerciseId];
    if (!ex) return;
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((exLog) => {
            if (exLog.exerciseId !== exerciseId) return exLog;
            const targetWeight = Math.max(0, ...exLog.sets.map((s) => s.weightKg));
            return {
              ...exLog,
              warmups: generateWarmupSets(targetWeight, ex.bodyRegion, createId(`wu-${exerciseId}`)),
            };
          }),
        },
      };
    });
    notify(`Series de aproximación listas para ${ex.name}.`, 'info');
  };

  const handleToggleWarmup = (exerciseId: string, warmupId: string) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((exLog) =>
            exLog.exerciseId === exerciseId
              ? {
                  ...exLog,
                  warmups: (exLog.warmups ?? []).map((w) =>
                    w.id === warmupId ? { ...w, completed: !w.completed } : w
                  ),
                }
              : exLog
          ),
        },
      };
    });
  };

  const handleUpdateWarmup = (
    exerciseId: string,
    warmupId: string,
    patch: Partial<WarmupSet>
  ) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((exLog) =>
            exLog.exerciseId === exerciseId
              ? {
                  ...exLog,
                  warmups: (exLog.warmups ?? []).map((w) =>
                    w.id === warmupId ? { ...w, ...patch } : w
                  ),
                }
              : exLog
          ),
        },
      };
    });
  };

  const handleClearWarmups = (exerciseId: string) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((exLog) =>
            exLog.exerciseId === exerciseId ? { ...exLog, warmups: [] } : exLog
          ),
        },
      };
    });
  };

  const handleAddSet = (exerciseId: string) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((ex) => {
            if (ex.exerciseId !== exerciseId) return ex;
            const last = ex.sets[ex.sets.length - 1];
            const template = EXERCISE_BY_ID[exerciseId];
            return {
              ...ex,
              sets: [
                ...ex.sets,
                {
                  id: createId(`set-${exerciseId}`),
                  weightKg: last?.weightKg ?? 0,
                  reps: last?.reps ?? template?.repMin ?? 10,
                  rir: 2,
                  completed: false,
                  usedAdvancedTechnique: false,
                },
              ],
            };
          }),
        },
      };
    });
  };

  const handleRemoveSet = (exerciseId: string, setId: string) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((ex) =>
            ex.exerciseId === exerciseId && ex.sets.length > 1
              ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
              : ex
          ),
        },
      };
    });
  };

  const handleApplySuggestedWeight = (exerciseId: string, weightKg: number, reps: number) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: prev.activeDraft.exercises.map((ex) =>
            ex.exerciseId === exerciseId
              ? {
                  ...ex,
                  sets: ex.sets.map((s) =>
                    s.completed ? s : { ...s, weightKg, reps }
                  ),
                }
              : ex
          ),
        },
      };
    });
    notify(`Carga sugerida aplicada: ${weightKg} kg × ${reps} reps.`, 'success');
  };

  const handleToggleOptionalExerciseInDraft = (exerciseId: string, enabled: boolean) => {
    setAppState((prev) => {
      if (!prev.activeDraft) return prev;
      let nextExercises = [...prev.activeDraft.exercises];
      if (enabled) {
        if (!nextExercises.some((e) => e.exerciseId === exerciseId)) {
          nextExercises.push(buildInitialExerciseLog(exerciseId, prev.sessions));
        }
      } else {
        nextExercises = nextExercises.filter((e) => e.exerciseId !== exerciseId);
      }
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          exercises: nextExercises,
        },
      };
    });
  };

  const handleFinishWorkout = () => {
    const draft = appState.activeDraft;
    if (!draft) return;

    const completedSetsCount = draft.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
      0
    );

    if (completedSetsCount === 0) {
      notify('Marca al menos una serie como completada antes de finalizar.', 'info');
      return;
    }

    const session: WorkoutSession = {
      id: createId('session'),
      dayId: draft.dayId,
      startedAt: draft.startedAt,
      completedAt: new Date().toISOString(),
      durationSec: Math.max(60, draft.elapsedSec),
      exercises: draft.exercises.filter((ex) => ex.sets.some((s) => s.completed)),
      notes: draft.notes.trim(),
    };

    setAppState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, session],
      activeDraft: null,
    }));
    setRestTimer(null);
    notify(
      `¡Sesión guardada! ${DAY_BY_ID[session.dayId].shortName} (${completedSetsCount} series).`,
      'success'
    );
    setActiveTab('progress');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDiscardWorkout = () => {
    setAppState((prev) => ({ ...prev, activeDraft: null }));
    setRestTimer(null);
    notify('Sesión en curso descartada.', 'info');
  };

  const handleUpdateExerciseConfig = (
    exerciseId: string,
    patch: Partial<ExerciseCustomConfig>
  ) => {
    setAppState((prev) => ({
      ...prev,
      exerciseConfigs: {
        ...prev.exerciseConfigs,
        [exerciseId]: {
          ...prev.exerciseConfigs[exerciseId],
          ...patch,
        },
      },
    }));
  };

  const handleResetExerciseConfigs = () => {
    setAppState((prev) => ({ ...prev, exerciseConfigs: {} }));
    notify('Configuración de rutina restaurada a los valores base.', 'info');
  };

  const handleLoadDemo = () => {
    const demo = generateDemoSessions(new Date());
    setAppState((prev) => {
      const nonDemo = prev.sessions.filter((s) => !s.isDemo);
      return { ...prev, sessions: [...nonDemo, ...demo] };
    });
    notify('Se cargaron 3 semanas de ejemplo (12 sesiones).', 'success');
  };

  const handleClearDemo = () => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => !s.isDemo),
    }));
    notify('Datos de demostración eliminados.', 'info');
  };

  const handleClearAll = () => {
    setAppState((prev) => ({ ...prev, sessions: [], activeDraft: null }));
    setRestTimer(null);
    notify('Historial eliminado por completo.', 'info');
  };

  const handleImportState = (next: AppState) => {
    setAppState(next);
    setRestTimer(null);
  };

  const handleUpdateSession = (updated: WorkoutSession) => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === updated.id ? updated : s)),
    }));
  };

  const handleDeleteSession = (sessionId: string) => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
    notify('Sesión eliminada.', 'info');
  };

  const navItems: { id: NavTab; label: string; shortLabel: string; icon: typeof Dumbbell }[] = [
    { id: 'today', label: 'Hoy', shortLabel: 'Hoy', icon: Dumbbell },
    { id: 'progress', label: 'Semana a Semana', shortLabel: 'Progreso', icon: BarChart3 },
    { id: 'routine', label: 'Rutina y Ciencia', shortLabel: 'Rutina', icon: BookOpen },
    { id: 'history', label: 'Historial y Datos', shortLabel: 'Historial', icon: History },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/95 z-30">
        <div className="p-5 flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-rose-500 to-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-600/20">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-zinc-900 dark:text-white leading-none">
              HypertrophyTrack
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
              Rutina 4 Días · Ciencia
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.id === 'today' && appState.activeDraft && (
                  <span
                    className={`ml-auto h-2 w-2 rounded-full ${
                      active ? 'bg-white' : 'bg-rose-500'
                    } animate-pulse`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800 p-3">
            <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              {currentWeekSummary?.label ?? 'Semana actual'}
            </p>
            <p className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">
              {currentWeekSummary?.completedDaysCount ?? 0}/4 días completados
            </p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-500 transition-all"
                style={{ width: `${currentWeekSummary?.adherencePct ?? 0}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            {isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 text-white flex items-center justify-center">
            <Dumbbell className="h-4 w-4" />
          </div>
          <span className="text-sm font-extrabold tracking-tight">HypertrophyTrack</span>
        </div>

        <div className="flex items-center gap-2">
          {restTimer && activeTab !== 'today' && (
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className="h-8 px-2.5 rounded-full bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1 tabular-nums"
            >
              <Timer className="h-3.5 w-3.5" />
              {restTimer.finished ? '00:00' : formatDurationMMSS(restTimer.remainingSec)}
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Cambiar tema claro/oscuro"
            className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:ml-64">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-nav-safe md:pb-12">
          {activeTab === 'today' && (
            <TodayView
              sessions={appState.sessions}
              activeDraft={appState.activeDraft}
              exerciseConfigs={appState.exerciseConfigs}
              onStartDay={handleStartDay}
              onTogglePauseDraft={handleTogglePauseDraft}
              onUpdateDraftNotes={handleUpdateDraftNotes}
              onUpdateSet={handleUpdateSet}
              onAddSet={handleAddSet}
              onRemoveSet={handleRemoveSet}
              onApplySuggestedWeight={handleApplySuggestedWeight}
              onToggleOptionalExerciseInDraft={handleToggleOptionalExerciseInDraft}
              onToggleAlternative={handleToggleAlternative}
              onStartRestTimer={startRestTimer}
              onGenerateWarmups={handleGenerateWarmups}
              onToggleWarmup={handleToggleWarmup}
              onUpdateWarmup={handleUpdateWarmup}
              onClearWarmups={handleClearWarmups}
              onFinishWorkout={handleFinishWorkout}
              onDiscardWorkout={handleDiscardWorkout}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              sessions={appState.sessions}
              exerciseConfigs={appState.exerciseConfigs}
              isDark={isDark}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeTab === 'routine' && (
            <RoutineScienceView
              exerciseConfigs={appState.exerciseConfigs}
              onUpdateExerciseConfig={handleUpdateExerciseConfig}
              onResetExerciseConfigs={handleResetExerciseConfigs}
            />
          )}

          {activeTab === 'history' && (
            <HistoryDataView
              appState={appState}
              onImportState={handleImportState}
              onLoadDemo={handleLoadDemo}
              onClearDemo={handleClearDemo}
              onClearAll={handleClearAll}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
              onNotify={notify}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-lg safe-bottom"
        aria-label="Navegación principal"
      >
        <div className="grid grid-cols-4 px-2 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
                  active
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                  {item.id === 'today' && appState.activeDraft && (
                    <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                  )}
                </div>
                <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Rest Timer Floating Overlay */}
      {restTimer && (
        <RestTimer
          timer={restTimer}
          soundEnabled={appState.settings.soundEnabled}
          canAskNotification={notifPermission === 'default'}
          onEnableBackgroundNotify={handleEnableBackgroundNotify}
          onAdjust={(delta) =>
            setRestTimer((prev) => {
              if (!prev) return null;
              const baseRem =
                !prev.paused && prev.endsAt !== null
                  ? Math.max(0, Math.ceil((prev.endsAt - Date.now()) / 1000))
                  : prev.remainingSec;
              const nextRem = Math.max(5, baseRem + delta);
              const nextTot = Math.max(prev.totalSec, nextRem);
              return {
                ...prev,
                remainingSec: nextRem,
                totalSec: nextTot,
                endsAt: prev.paused ? null : Date.now() + nextRem * 1000,
                finished: false,
              };
            })
          }
          onTogglePause={() =>
            setRestTimer((prev) => {
              if (!prev) return null;
              if (!prev.paused) {
                const rem =
                  prev.endsAt !== null
                    ? Math.max(1, Math.ceil((prev.endsAt - Date.now()) / 1000))
                    : prev.remainingSec;
                return { ...prev, paused: true, remainingSec: rem, endsAt: null };
              }
              return {
                ...prev,
                paused: false,
                endsAt: Date.now() + prev.remainingSec * 1000,
              };
            })
          }
          onToggleSound={toggleSound}
          onClose={() => setRestTimer(null)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-16 md:top-5 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] px-4 py-2.5 rounded-2xl shadow-xl border text-xs font-semibold animate-slide-up ${
            toast.type === 'success'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-700 dark:border-zinc-300'
          }`}
          role="alert"
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
