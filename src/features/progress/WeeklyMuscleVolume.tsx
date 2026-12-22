import { useWorkout } from "@/context/useWorkout";
import { getWeeklyMuscleVolume } from "@/lib/progression";
import { cn } from "@/lib/utils";
import { MUSCLE_LABELS, MUSCLE_ORDER } from "@/types/workout";

const SCALE_MAX = 20;

export function WeeklyMuscleVolume() {
  const { data } = useWorkout();
  const volume = getWeeklyMuscleVolume(data.sessions);

  return (
    <section
      aria-labelledby="volume-heading"
      className="border-t border-white/[0.08] pt-6"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="volume-heading"
          className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Volume semanal por músculo
        </h2>
        <span className="font-mono text-[11px] text-ink-muted">
          glúteo: 12–18 séries
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {MUSCLE_ORDER.map((group) => {
          const sets = volume[group];
          const pct = Math.min(100, Math.round((sets / SCALE_MAX) * 100));
          const isGlute = group === "gluteo";
          const inGoal = isGlute ? sets >= 12 && sets <= 20 : sets >= 4;

          return (
            <div
              key={group}
              className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3"
            >
              <span
                className={cn(
                  "truncate text-xs",
                  isGlute ? "font-bold text-ink" : "font-medium text-ink/85",
                )}
              >
                {MUSCLE_LABELS[group]}
              </span>

              <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-raised">
                {isGlute && (
                  <div
                    className="pointer-events-none absolute inset-y-0 left-[60%] w-px bg-white/20"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-400 ease-out",
                    isGlute
                      ? sets >= 12
                        ? "bg-brand-500"
                        : "bg-brand-400/60"
                      : inGoal
                        ? "bg-done-400/75"
                        : "bg-white/25",
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <span
                className={cn(
                  "text-right font-mono text-xs font-semibold tabular-nums",
                  isGlute && sets >= 12 ? "text-brand-400" : "text-ink-muted",
                )}
              >
                {sets}s
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
