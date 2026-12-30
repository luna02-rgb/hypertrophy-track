import { Bell, BellOff, Minus, Pause, Play, Plus, SkipForward, Timer, X } from 'lucide-react';
import { formatDurationMMSS } from '../utils/format';

export interface RestTimerState {
  exerciseName: string;
  totalSec: number;
  remainingSec: number;
  endsAt: number | null;
  paused: boolean;
  finished: boolean;
}

interface RestTimerProps {
  timer: RestTimerState;
  soundEnabled: boolean;
  canAskNotification?: boolean;
  onEnableBackgroundNotify?: () => void;
  onAdjust: (deltaSec: number) => void;
  onTogglePause: () => void;
  onToggleSound: () => void;
  onClose: () => void;
}

export function RestTimer({
  timer,
  soundEnabled,
  canAskNotification = false,
  onEnableBackgroundNotify,
  onAdjust,
  onTogglePause,
  onToggleSound,
  onClose,
}: RestTimerProps) {
  const progressPct =
    timer.totalSec > 0
      ? Math.min(100, Math.max(0, ((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
      : 100;

  return (
    <div
      className={`fixed left-3 right-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-auto md:right-6 md:bottom-6 md:w-[400px] z-40 rounded-2xl border shadow-2xl backdrop-blur-xl transition-all ${
        timer.finished
          ? 'bg-emerald-600 text-white border-emerald-400 animate-pulse-ring'
          : 'bg-zinc-900/95 dark:bg-zinc-900/95 text-white border-zinc-700/80'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`h-8 w-8 shrink-0 rounded-xl flex items-center justify-center ${
                timer.finished ? 'bg-white/20' : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              <Timer className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider opacity-80">
                {timer.finished ? '¡Descanso terminado!' : timer.paused ? 'Descanso en pausa' : 'Descanso activo'}
              </p>
              <p className="text-xs font-semibold truncate">{timer.exerciseName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Silenciar alerta' : 'Activar alerta sonora'}
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition"
            >
              {soundEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4 opacity-70" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Cerrar temporizador"
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-3xl font-bold tabular-nums tracking-tight">
            {timer.finished ? '00:00' : formatDurationMMSS(timer.remainingSec)}
          </span>

          <div className="flex items-center gap-1.5">
            {!timer.finished ? (
              <>
                <button
                  type="button"
                  onClick={() => onAdjust(-15)}
                  className="h-10 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-semibold flex items-center gap-0.5 transition"
                >
                  <Minus className="h-3.5 w-3.5" />
                  15s
                </button>
                <button
                  type="button"
                  onClick={() => onAdjust(15)}
                  className="h-10 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-semibold flex items-center gap-0.5 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  15s
                </button>
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label={timer.paused ? 'Reanudar descanso' : 'Pausar descanso'}
                  className="h-10 w-10 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 flex items-center justify-center transition"
                >
                  {timer.paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Omitir descanso"
                  className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center transition"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 font-semibold text-sm active:scale-95 transition"
              >
                ¡Siguiente serie!
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              timer.finished ? 'bg-white' : 'bg-rose-500'
            }`}
            style={{ width: `${timer.finished ? 100 : progressPct}%` }}
          />
        </div>

        {canAskNotification && onEnableBackgroundNotify && !timer.finished && (
          <button
            type="button"
            onClick={onEnableBackgroundNotify}
            className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300 hover:text-white underline underline-offset-2 transition"
          >
            <Bell className="h-3 w-3 text-rose-400" />
            Activar notificación al terminar (si sales de la app)
          </button>
        )}
      </div>
    </div>
  );
}
