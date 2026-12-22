import { useState } from "react";
import { ArrowRight, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useWorkout } from "@/context/useWorkout";
import { ActiveSessionView } from "@/features/workout/ActiveSessionView";
import {
  getNextRecommendedDay,
  getSessionsThisWeek,
  getWeekDayActivity,
} from "@/lib/progression";
import { cn } from "@/lib/utils";

export function TrainTab() {
  const { data, startWorkout } = useWorkout();
  const [today] = useState(() => new Date());

  if (data.activeSession) {
    return <ActiveSessionView />;
  }

  const nextDay = getNextRecommendedDay(data.days, data.sessions);
  const weekSessions = getSessionsThisWeek(data.sessions, today);
  const weeklyGoal = data.settings.weeklyGoal;
  const weekRatio = Math.min(1, weekSessions.length / Math.max(1, weeklyGoal));
  const weekActivity = getWeekDayActivity(data.sessions, today);

  const todayLabel = today.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  // Anel semanal
  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - weekRatio);

  return (
    <div className="animate-view-in flex flex-col gap-7 pt-2">
      {/* Cabeçalho editorial limpo (sem eyebrow / sem caixas decorativas) */}
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium capitalize text-ink-muted">
            {todayLabel}
          </p>
          <h1 className="mt-0.5 text-[32px] font-bold leading-none tracking-[-0.03em] text-ink">
            Treinar
          </h1>
        </div>

        {/* Anel de meta semanal estilo Apple Activity */}
        <div
          className="flex items-center gap-2.5"
          aria-label={`Meta semanal: ${weekSessions.length} de ${weeklyGoal} treinos`}
        >
          <div className="text-right">
            <p className="font-mono text-sm font-bold text-ink tabular-nums">
              {weekSessions.length}/{weeklyGoal}
            </p>
            <p className="text-[11px] text-ink-muted">na semana</p>
          </div>
          <div className="relative flex size-12 items-center justify-center">
            <svg
              className="size-12 -rotate-90"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="text-white/[0.08]"
              />
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                stroke="var(--color-brand-500)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
              />
            </svg>
            <span className="absolute font-mono text-[11px] font-bold text-ink tabular-nums">
              {Math.round(weekRatio * 100)}%
            </span>
          </div>
        </div>
      </header>

      {/* Faixa semanal sem bordas (borderless) */}
      <section aria-label="Frequência semanal" className="flex flex-col gap-3">
        <div className="grid grid-cols-7 gap-1.5">
          {weekActivity.map((day, idx) => (
            <div
              key={`${day.label}-${idx}`}
              className="flex flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "text-[11px] font-medium",
                  day.isToday ? "text-ink" : "text-ink-muted",
                )}
              >
                {day.label}
              </span>
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full font-mono text-[10px] font-bold transition-colors",
                  day.trained
                    ? "bg-brand-500 text-white"
                    : day.isToday
                      ? "border border-brand-400/70 bg-brand-500/10 text-brand-300"
                      : "bg-surface text-ink-muted/40",
                )}
              >
                {day.trained ? "✓" : "·"}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-y border-white/[0.07] py-2.5 text-xs text-ink-muted">
          <span>{data.programName}</span>
          <span className="font-mono tabular-nums text-ink">
            {data.sessions.length}{" "}
            {data.sessions.length === 1 ? "treino" : "treinos"}
          </span>
        </div>
      </section>

      {/* Destaque único e assertivo: Próximo treino da sequência */}
      {nextDay && (
        <section aria-labelledby="next-workout-heading">
          <div className="relative overflow-hidden rounded-[24px] border border-white/[0.09] bg-surface p-5">
            {/* Acento lateral discreto de cronógrafo */}
            <div
              className="absolute inset-y-5 left-0 w-1 rounded-r-full bg-brand-500"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-4 pl-2">
              <div className="min-w-0">
                <p
                  id="next-workout-heading"
                  className="text-xs font-medium text-brand-400"
                >
                  Próximo da sequência
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.025em] text-ink">
                  {nextDay.name}
                </h2>
                <p className="mt-0.5 text-sm text-ink-muted">{nextDay.focus}</p>
              </div>
              <span className="font-mono text-3xl font-bold leading-none text-white/15 select-none">
                {nextDay.code}
              </span>
            </div>

            {/* Prévia enxuta em linhas (sem nuvem de pílulas) */}
            <ol className="mt-5 divide-y divide-white/[0.06] border-t border-white/[0.06] pl-2">
              {nextDay.exercises.slice(0, 4).map((ex) => (
                <li
                  key={ex.id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <span className="truncate text-ink/90">{ex.name}</span>
                  <span className="shrink-0 font-mono text-xs text-ink-muted tabular-nums">
                    {ex.targetSets}×{ex.repMin}–{ex.repMax}
                  </span>
                </li>
              ))}
              {nextDay.exercises.length > 4 && (
                <li className="py-2 text-xs text-ink-muted">
                  + {nextDay.exercises.length - 4} exercícios no treino
                </li>
              )}
            </ol>

            <Button
              size="lg"
              className="mt-5 w-full"
              onClick={() => startWorkout(nextDay)}
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              Iniciar Treino {nextDay.code}
              <ArrowRight className="ml-auto size-4" aria-hidden="true" />
            </Button>
          </div>
        </section>
      )}

      {/* Lista agrupada estilo iOS (sem 4 cards repetidos) */}
      <section aria-labelledby="all-workouts-heading">
        <h2
          id="all-workouts-heading"
          className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Toda a ficha
        </h2>

        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface">
          {data.days.map((day) => {
            const totalSets = day.exercises.reduce(
              (acc, ex) => acc + ex.targetSets,
              0,
            );
            const isNext = nextDay?.id === day.id;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => startWorkout(day)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03] active:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-brand-400"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={cn(
                      "w-7 shrink-0 font-mono text-base font-bold",
                      isNext ? "text-brand-400" : "text-ink-muted",
                    )}
                  >
                    {day.code}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-ink">
                      {day.name}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                      {day.exercises.length} exerc. · {totalSets} séries
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="size-4 shrink-0 text-ink-muted/60"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
