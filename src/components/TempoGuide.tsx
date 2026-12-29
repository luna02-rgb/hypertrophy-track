import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Vibrate, X } from 'lucide-react';

type TempoMode = 'eccentric3' | 'standard';

interface TempoPhase {
  key: 'concentric' | 'pause' | 'eccentric';
  label: string;
  shortHint: string;
  durationSec: number;
  colorClass: string;
  barClass: string;
}

const TEMPO_CONFIGS: Record<TempoMode, { name: string; subtitle: string; phases: TempoPhase[] }> = {
  eccentric3: {
    name: 'Excéntrica 3 s',
    subtitle: '1 s contrae · 1 s pausa · 3 s bajada controlada',
    phases: [
      {
        key: 'concentric',
        label: 'Contrae',
        shortHint: 'Empuja / extiende firme',
        durationSec: 1.0,
        colorClass: 'bg-rose-500 text-white',
        barClass: 'bg-rose-500',
      },
      {
        key: 'pause',
        label: 'Pausa',
        shortHint: 'Aprieta arriba',
        durationSec: 1.0,
        colorClass: 'bg-amber-500 text-white',
        barClass: 'bg-amber-500',
      },
      {
        key: 'eccentric',
        label: 'Excéntrica lenta',
        shortHint: 'Regresa en 3 s con control',
        durationSec: 3.0,
        colorClass: 'bg-emerald-500 text-white',
        barClass: 'bg-emerald-500',
      },
    ],
  },
  standard: {
    name: 'Cadencia 2–4 s',
    subtitle: '1 s sube · 0.5 s pausa · 2.5 s baja controlado',
    phases: [
      {
        key: 'concentric',
        label: 'Sube',
        shortHint: 'Fase concéntrica firme',
        durationSec: 1.0,
        colorClass: 'bg-rose-500 text-white',
        barClass: 'bg-rose-500',
      },
      {
        key: 'pause',
        label: 'Pausa',
        shortHint: 'Control en contracción',
        durationSec: 0.5,
        colorClass: 'bg-amber-500 text-white',
        barClass: 'bg-amber-500',
      },
      {
        key: 'eccentric',
        label: 'Baja lento',
        shortHint: 'Tensión mecánica controlada',
        durationSec: 2.5,
        colorClass: 'bg-sky-500 text-white',
        barClass: 'bg-sky-500',
      },
    ],
  },
};

interface TempoGuideProps {
  defaultMode: TempoMode;
  onClose: () => void;
}

export function TempoGuide({ defaultMode, onClose }: TempoGuideProps) {
  const [mode, setMode] = useState<TempoMode>(defaultMode);
  const [running, setRunning] = useState(false);
  const [vibrateEnabled, setVibrateEnabled] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseElapsedMs, setPhaseElapsedMs] = useState(0);
  const [repCount, setRepCount] = useState(1);

  const vibrateRef = useRef(vibrateEnabled);
  vibrateRef.current = vibrateEnabled;

  const config = TEMPO_CONFIGS[mode];
  const currentPhase = config.phases[phaseIdx];
  const phaseDurationMs = currentPhase.durationSec * 1000;
  const remainingSec = Math.max(0, (phaseDurationMs - phaseElapsedMs) / 1000);
  const progressPct = Math.min(100, Math.max(0, (phaseElapsedMs / phaseDurationMs) * 100));

  useEffect(() => {
    if (!running) return;
    const tickMs = 100;
    const interval = window.setInterval(() => {
      setPhaseElapsedMs((prev) => {
        const next = prev + tickMs;
        if (next >= phaseDurationMs) {
          setPhaseIdx((currIdx) => {
            const nextIdx = (currIdx + 1) % config.phases.length;
            if (nextIdx === 0) {
              setRepCount((r) => r + 1);
            }
            if (vibrateRef.current && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
              try {
                navigator.vibrate(30);
              } catch {
                // Ignore vibration errors
              }
            }
            return nextIdx;
          });
          return 0;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [running, phaseDurationMs, config.phases.length]);

  const handleSwitchMode = (nextMode: TempoMode) => {
    setMode(nextMode);
    setRunning(false);
    setPhaseIdx(0);
    setPhaseElapsedMs(0);
    setRepCount(1);
  };

  const handleReset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setPhaseElapsedMs(0);
    setRepCount(1);
  };

  return (
    <div className="mt-3 rounded-xl border border-amber-300/60 dark:border-amber-500/35 bg-amber-50/60 dark:bg-zinc-950/75 p-3.5 space-y-3 animate-slide-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-0.5">
          {(['eccentric3', 'standard'] as TempoMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleSwitchMode(m)}
              className={`h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
                mode === m
                  ? 'bg-amber-500 text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {TEMPO_CONFIGS[m].name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setVibrateEnabled((v) => !v)}
            title={vibrateEnabled ? 'Vibración activa al cambiar de fase' : 'Vibración desactivada'}
            className={`h-8 w-8 rounded-lg flex items-center justify-center transition ${
              vibrateEnabled
                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                : 'text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Vibrate className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía visual"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Phase visual readout */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors ${currentPhase.colorClass}`}
            >
              {currentPhase.label}
            </span>
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
              Rep #{repCount}
            </span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">
            {currentPhase.shortHint} · <span className="text-zinc-400">{config.subtitle}</span>
          </p>
        </div>

        <span className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-white shrink-0">
          {remainingSec.toFixed(1)}s
        </span>
      </div>

      {/* Animated cadence bar */}
      <div className="h-3 w-full rounded-full bg-zinc-200/90 dark:bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-100 ease-linear ${currentPhase.barClass}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Phase indicators */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        {config.phases.map((p, idx) => (
          <div
            key={p.key}
            className={`rounded-lg py-1 px-1.5 text-[10px] font-semibold border transition ${
              idx === phaseIdx
                ? 'border-amber-400 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                : 'border-transparent text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {p.label} ({p.durationSec.toFixed(p.durationSec % 1 === 0 ? 0 : 1)} s)
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`flex-1 h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-95 transition ${
            running
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
              : 'bg-amber-500 hover:bg-amber-600 text-white'
          }`}
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
          {running ? 'Pausar guía' : 'Iniciar ritmo'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="h-10 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1.5 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reiniciar
        </button>
      </div>
    </div>
  );
}
