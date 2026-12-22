import { Minus, Plus, X } from "lucide-react";
import { useWorkout } from "@/context/useWorkout";
import { formatDuration } from "@/lib/progression";

export function RestTimerBar() {
  const { restTimer, adjustRestTimer, cancelRestTimer } = useWorkout();

  if (!restTimer) return null;

  const ratio = Math.max(
    0,
    Math.min(1, restTimer.remainingSeconds / Math.max(1, restTimer.totalSeconds)),
  );
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <aside
      aria-label="Cronômetro de descanso"
      aria-live="polite"
      className="fixed inset-x-0 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-lg px-4"
    >
      <div className="animate-pill-up flex items-center justify-between gap-3 rounded-full border border-white/15 bg-surface/95 py-2 pr-2.5 pl-3 shadow-2xl shadow-black/80 backdrop-blur-2xl">
        <div className="flex min-w-0 items-center gap-3">
          {/* Anel circular animado estilo cronógrafo */}
          <div className="relative flex size-11 shrink-0 items-center justify-center">
            <svg
              className="size-11 -rotate-90"
              viewBox="0 0 42 42"
              aria-hidden="true"
            >
              <circle
                cx="21"
                cy="21"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-white/10"
              />
              <circle
                cx="21"
                cy="21"
                r={radius}
                fill="none"
                stroke="var(--color-brand-400)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300 ease-linear motion-reduce:transition-none"
              />
            </svg>
            <span className="absolute font-mono text-[11px] font-bold text-ink tabular-nums">
              {restTimer.remainingSeconds}
            </span>
          </div>

          <div className="min-w-0">
            <p className="font-mono text-lg font-bold leading-none tracking-tight text-ink tabular-nums">
              {formatDuration(restTimer.remainingSeconds)}
            </p>
            <p className="mt-1 truncate text-xs text-ink-muted">
              {restTimer.exerciseName}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => adjustRestTimer(-15)}
            aria-label="Reduzir 15 segundos"
            className="inline-flex h-9 items-center gap-0.5 rounded-full bg-white/[0.08] px-3 font-mono text-xs font-semibold text-ink transition-colors hover:bg-white/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-400"
          >
            <Minus className="size-3" aria-hidden="true" />
            15
          </button>
          <button
            type="button"
            onClick={() => adjustRestTimer(30)}
            aria-label="Adicionar 30 segundos"
            className="inline-flex h-9 items-center gap-0.5 rounded-full bg-white/[0.08] px-3 font-mono text-xs font-semibold text-ink transition-colors hover:bg-white/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-400"
          >
            <Plus className="size-3" aria-hidden="true" />
            30
          </button>
          <button
            type="button"
            onClick={cancelRestTimer}
            aria-label="Pular descanso"
            className="inline-flex size-9 items-center justify-center rounded-full bg-white/[0.06] text-ink-muted transition-colors hover:bg-white/15 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-400"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
