import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Plus,
  StickyNote,
  Timer,
  Trash2,
} from "lucide-react";
import { useWorkout } from "@/context/useWorkout";
import {
  formatDuration,
  getPreviousExerciseLogs,
  getProgressionAdvice,
} from "@/lib/progression";
import { cn } from "@/lib/utils";
import { MUSCLE_LABELS, type ExerciseLog } from "@/types/workout";

type ExerciseLogCardProps = {
  exercise: ExerciseLog;
  exerciseIndex: number;
};

const RIR_OPTIONS: readonly (number | null)[] = [null, 3, 2, 1, 0];

export function ExerciseLogCard({
  exercise,
  exerciseIndex,
}: ExerciseLogCardProps) {
  const {
    data,
    updateSet,
    toggleSetComplete,
    addSetToExercise,
    removeSetFromExercise,
    updateExerciseNote,
    applyWeightToPendingSets,
    startRestTimer,
  } = useWorkout();

  const [showNote, setShowNote] = useState(Boolean(exercise.note));
  const [poppedSetId, setPoppedSetId] = useState<string | null>(null);

  const advice = getProgressionAdvice(
    {
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.exerciseName,
      targetRepMin: exercise.targetRepMin,
      targetRepMax: exercise.targetRepMax,
      incrementKg: exercise.incrementKg,
    },
    data.sessions,
  );

  const prevLogs = getPreviousExerciseLogs(
    exercise.exerciseId,
    exercise.exerciseName,
    data.sessions,
  );
  const lastCompletedSets =
    prevLogs[0]?.log.sets.filter((s) => s.completed) ?? [];

  const cycleRir = (setId: string, current: number | null) => {
    const idx = RIR_OPTIONS.indexOf(current);
    const next = RIR_OPTIONS[(idx + 1) % RIR_OPTIONS.length];
    updateSet(exerciseIndex, setId, { rir: next });
  };

  const handleToggleComplete = (setId: string, wasCompleted: boolean) => {
    if (!wasCompleted) {
      setPoppedSetId(setId);
    }
    toggleSetComplete(exerciseIndex, setId);
  };

  const needsSuggestedWeight =
    advice.status === "increase" &&
    advice.suggestedWeightKg !== null &&
    exercise.sets.some(
      (s) => !s.completed && s.weightKg !== advice.suggestedWeightKg,
    );

  return (
    <section
      aria-label={exercise.exerciseName}
      className="border-t border-white/[0.08] pt-5 first:border-t-0 first:pt-1"
    >
      {/* Cabeçalho direto ao ponto (sem badges duplicados) */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold tracking-[-0.015em] text-ink">
            {exercise.exerciseName}
          </h2>
          <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
            {MUSCLE_LABELS[exercise.muscleGroup]} · {exercise.targetRepMin}–
            {exercise.targetRepMax} reps · {formatDuration(exercise.restSeconds)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setShowNote((v) => !v)}
            aria-label={`Nota de ${exercise.exerciseName}`}
            aria-pressed={showNote}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-brand-400",
              showNote || exercise.note
                ? "bg-white/10 text-ink"
                : "text-ink-muted hover:bg-white/[0.06] hover:text-ink",
            )}
          >
            <StickyNote className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() =>
              startRestTimer(exercise.exerciseName, exercise.restSeconds)
            }
            aria-label={`Iniciar descanso de ${exercise.restSeconds} segundos`}
            className="inline-flex size-9 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-brand-400 focus-visible:outline-2 focus-visible:outline-brand-400"
          >
            <Timer className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Faixa de progressão (só aparece quando há ação real) */}
      {advice.status === "increase" && advice.suggestedWeightKg !== null && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2 text-xs text-brand-200">
            <ArrowUpRight
              className="size-4 shrink-0 text-brand-400"
              aria-hidden="true"
            />
            <span className="truncate font-medium">{advice.headline}</span>
          </div>
          {needsSuggestedWeight && (
            <button
              type="button"
              onClick={() =>
                applyWeightToPendingSets(
                  exerciseIndex,
                  advice.suggestedWeightKg!,
                )
              }
              className="shrink-0 rounded-lg bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white transition-transform active:scale-95"
            >
              Aplicar
            </button>
          )}
        </div>
      )}

      {showNote && (
        <div className="mt-3">
          <label
            htmlFor={`note-${exercise.exerciseId}-${exerciseIndex}`}
            className="sr-only"
          >
            Nota de {exercise.exerciseName}
          </label>
          <textarea
            id={`note-${exercise.exerciseId}-${exerciseIndex}`}
            rows={2}
            value={exercise.note ?? ""}
            onChange={(e) => updateExerciseNote(exerciseIndex, e.target.value)}
            placeholder="Banco, pegada, ajuste da máquina..."
            className="w-full rounded-xl border border-white/10 bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand-400 focus:outline-none"
          />
        </div>
      )}

      {/* Tabela estilo caderno Strong/Hevy com coluna Anterior clicável */}
      <div className="mt-3.5 grid grid-cols-[1.5rem_4.25rem_1fr_1fr_2.75rem_2.75rem] items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
        <span className="text-center">#</span>
        <span className="text-center">Ant.</span>
        <span className="text-center">kg</span>
        <span className="text-center">Reps</span>
        <span className="text-center">RIR</span>
        <span className="text-center">OK</span>
      </div>

      <div className="mt-1.5 flex flex-col gap-1.5">
        {exercise.sets.map((set, idx) => {
          const prevSet = lastCompletedSets[idx];
          const prevLabel =
            prevSet && prevSet.reps !== null
              ? `${prevSet.weightKg ?? 0}×${prevSet.reps}`
              : "—";

          return (
            <div
              key={set.id}
              className={cn(
                "grid grid-cols-[1.5rem_4.25rem_1fr_1fr_2.75rem_2.75rem] items-center gap-1.5 rounded-xl px-1 py-1 transition-colors",
                set.completed && "bg-done-500/10",
                set.completed && poppedSetId === set.id && "animate-row-flash",
              )}
            >
              <span className="text-center font-mono text-xs font-bold text-ink-muted tabular-nums">
                {idx + 1}
              </span>

              {/* 1 toque para copiar carga e reps do treino anterior */}
              <button
                type="button"
                disabled={!prevSet}
                onClick={() => {
                  if (!prevSet) return;
                  updateSet(exerciseIndex, set.id, {
                    weightKg: prevSet.weightKg,
                    reps: prevSet.reps,
                  });
                }}
                aria-label={
                  prevSet
                    ? `Copiar anterior: ${prevLabel}`
                    : "Sem registro anterior"
                }
                className={cn(
                  "h-10 rounded-lg font-mono text-xs tabular-nums transition-colors",
                  prevSet
                    ? "text-ink-muted hover:bg-white/[0.06] hover:text-ink active:scale-95"
                    : "text-ink-muted/35",
                )}
              >
                {prevLabel}
              </button>

              <input
                type="text"
                inputMode="decimal"
                aria-label={`Carga da série ${idx + 1} de ${exercise.exerciseName}`}
                placeholder="0"
                value={set.weightKg === null ? "" : String(set.weightKg)}
                onChange={(e) => {
                  const raw = e.target.value.replace(",", ".");
                  if (raw === "") {
                    updateSet(exerciseIndex, set.id, { weightKg: null });
                    return;
                  }
                  const num = Number(raw);
                  if (!Number.isNaN(num) && num >= 0 && num <= 1000) {
                    updateSet(exerciseIndex, set.id, { weightKg: num });
                  }
                }}
                className={cn(
                  "h-11 w-full rounded-xl px-1.5 text-center font-mono text-base font-bold tabular-nums transition-colors focus:ring-2 focus:ring-brand-400 focus:outline-none",
                  set.completed
                    ? "bg-transparent text-done-400"
                    : "bg-surface-raised text-ink placeholder:text-ink-muted/40",
                )}
              />

              <input
                type="text"
                inputMode="numeric"
                aria-label={`Repetições da série ${idx + 1} de ${exercise.exerciseName}`}
                placeholder={`${exercise.targetRepMin}–${exercise.targetRepMax}`}
                value={set.reps === null ? "" : String(set.reps)}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  if (raw === "") {
                    updateSet(exerciseIndex, set.id, { reps: null });
                    return;
                  }
                  const num = Number(raw);
                  if (num >= 0 && num <= 200) {
                    updateSet(exerciseIndex, set.id, { reps: num });
                  }
                }}
                className={cn(
                  "h-11 w-full rounded-xl px-1.5 text-center font-mono text-base font-bold tabular-nums transition-colors focus:ring-2 focus:ring-brand-400 focus:outline-none",
                  set.completed
                    ? "bg-transparent text-done-400"
                    : "bg-surface-raised text-ink placeholder:text-ink-muted/40",
                )}
              />

              <button
                type="button"
                onClick={() => cycleRir(set.id, set.rir)}
                aria-label={`Repetições sobrando na série ${idx + 1}: ${set.rir === null ? "não informado" : set.rir}`}
                className={cn(
                  "h-11 rounded-xl font-mono text-xs font-bold tabular-nums transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-brand-400",
                  set.rir === null
                    ? "bg-surface text-ink-muted/60"
                    : set.rir <= 1
                      ? "bg-brand-500/20 text-brand-300"
                      : "bg-white/10 text-ink",
                )}
              >
                {set.rir === null ? "—" : `R${set.rir}`}
              </button>

              <button
                type="button"
                onClick={() => handleToggleComplete(set.id, set.completed)}
                aria-pressed={set.completed}
                aria-label={
                  set.completed
                    ? `Desmarcar série ${idx + 1}`
                    : `Concluir série ${idx + 1}`
                }
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl transition-colors active:scale-90",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400",
                  set.completed
                    ? "bg-done-500 text-canvas"
                    : "bg-surface-raised text-ink-muted hover:text-ink",
                  set.completed && poppedSetId === set.id && "animate-set-pop",
                )}
              >
                <Check className="size-5 stroke-[2.75]" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Controles discretos de série */}
      <div className="mt-2.5 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => addSetToExercise(exerciseIndex)}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Adicionar série
        </button>

        {exercise.sets.length > 1 && (
          <button
            type="button"
            onClick={() => {
              const lastSet = exercise.sets[exercise.sets.length - 1];
              if (lastSet) removeSetFromExercise(exerciseIndex, lastSet.id);
            }}
            aria-label={`Remover última série de ${exercise.exerciseName}`}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-ink-muted/70 transition-colors hover:text-red-400"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remover
          </button>
        )}
      </div>
    </section>
  );
}
