import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkout } from "@/context/useWorkout";
import { ExerciseEditorModal } from "@/features/plan/ExerciseEditorModal";
import { PROGRAM_PRESETS } from "@/lib/presets";
import { formatDuration } from "@/lib/progression";
import { cn } from "@/lib/utils";
import {
  MUSCLE_LABELS,
  type ExerciseTemplate,
  type ProgramId,
} from "@/types/workout";

export function PlanTab() {
  const { data, saveExercise, deleteExercise, moveExercise, switchPreset } =
    useWorkout();

  const [selectedDayId, setSelectedDayId] = useState<string>(
    () => data.days[0]?.id ?? "",
  );
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingExercise, setEditingExercise] =
    useState<ExerciseTemplate | null>(null);
  const [presetModalId, setPresetModalId] = useState<Exclude<
    ProgramId,
    "custom"
  > | null>(null);

  const activeDay =
    data.days.find((d) => d.id === selectedDayId) ?? data.days[0];

  const handleOpenAdd = () => {
    setEditingExercise(null);
    setEditorOpen(true);
  };

  const handleOpenEdit = (ex: ExerciseTemplate) => {
    setEditingExercise(ex);
    setEditorOpen(true);
  };

  return (
    <div className="animate-view-in flex flex-col gap-6 pt-2">
      <header className="flex items-end justify-between gap-3">
        <h1 className="text-[32px] font-bold leading-none tracking-[-0.03em] text-ink">
          Ficha
        </h1>
        {activeDay && (
          <Button size="sm" onClick={handleOpenAdd}>
            <Plus className="size-4" aria-hidden="true" />
            Exercício
          </Button>
        )}
      </header>

      {/* Seletor de programa no padrão iOS agrupado */}
      <section aria-labelledby="presets-heading">
        <h2
          id="presets-heading"
          className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Programa ativo
        </h2>
        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface">
          {PROGRAM_PRESETS.map((preset) => {
            const isCurrent = data.programId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isCurrent}
                onClick={() => setPresetModalId(preset.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors",
                  isCurrent
                    ? "bg-brand-500/[0.07]"
                    : "hover:bg-white/[0.03] active:bg-white/[0.06]",
                )}
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-ink">
                    {preset.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {preset.subtitle}
                  </p>
                </div>
                {isCurrent ? (
                  <Check
                    className="size-5 shrink-0 text-brand-400"
                    aria-label="Programa ativo"
                  />
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-brand-400">
                    Trocar
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Abas dos dias + lista agrupada de exercícios */}
      {activeDay && (
        <section
          aria-labelledby="day-editor-heading"
          className="flex flex-col gap-3"
        >
          <h2 id="day-editor-heading" className="sr-only">
            Exercícios do dia selecionado
          </h2>

          <div
            role="tablist"
            aria-label="Dias da ficha"
            className="flex gap-1.5 overflow-x-auto pb-1"
          >
            {data.days.map((day) => {
              const selected = day.id === activeDay.id;
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedDayId(day.id)}
                  className={cn(
                    "shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all active:scale-95",
                    "focus-visible:outline-2 focus-visible:outline-brand-400",
                    selected
                      ? "bg-brand-500 text-white"
                      : "bg-surface text-ink-muted border border-white/[0.07] hover:text-ink",
                  )}
                >
                  <span className="mr-1.5 font-mono">{day.code}</span>
                  {day.name}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface">
            {activeDay.exercises.map((ex, idx) => (
              <div
                key={ex.id}
                className="flex items-center justify-between gap-2 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-ink">
                    {ex.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                    {MUSCLE_LABELS[ex.muscleGroup]} · {ex.targetSets}×
                    {ex.repMin}–{ex.repMax} · {formatDuration(ex.restSeconds)} ·
                    +{ex.incrementKg}kg
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveExercise(activeDay.id, ex.id, "up")}
                    aria-label={`Subir ${ex.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.08] hover:text-ink disabled:opacity-20"
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === activeDay.exercises.length - 1}
                    onClick={() => moveExercise(activeDay.id, ex.id, "down")}
                    aria-label={`Descer ${ex.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.08] hover:text-ink disabled:opacity-20"
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(ex)}
                    aria-label={`Editar ${ex.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.08] hover:text-brand-400"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteExercise(activeDay.id, ex.id)}
                    aria-label={`Remover ${ex.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-white/[0.08] hover:text-red-400"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeDay && (
        <ExerciseEditorModal
          open={editorOpen}
          onClose={() => setEditorOpen(false)}
          initialExercise={editingExercise}
          onSave={(ex) => saveExercise(activeDay.id, ex)}
        />
      )}

      <Modal
        open={presetModalId !== null}
        onClose={() => setPresetModalId(null)}
        title="Trocar programa ativo?"
        description="A lista de exercícios será atualizada, mantendo todo o seu histórico de cargas e recordes."
      >
        <div className="flex gap-2.5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setPresetModalId(null)}
          >
            Cancelar
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              if (presetModalId) switchPreset(presetModalId);
              setPresetModalId(null);
            }}
          >
            Ativar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
