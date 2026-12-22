import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { createId } from "@/lib/storage";
import {
  ALL_MUSCLE_OPTIONS,
  MUSCLE_LABELS,
  type ExerciseTemplate,
  type MuscleGroup,
} from "@/types/workout";

type ExerciseEditorModalProps = {
  open: boolean;
  onClose: () => void;
  initialExercise: ExerciseTemplate | null;
  onSave: (exercise: ExerciseTemplate) => void;
};

type FormProps = {
  initialExercise: ExerciseTemplate | null;
  onClose: () => void;
  onSave: (exercise: ExerciseTemplate) => void;
};

const fieldClass =
  "mt-1 h-11 w-full rounded-xl border border-white/10 bg-surface-raised px-3 text-sm text-ink focus:border-brand-400 focus:outline-none";

function ExerciseEditorForm({ initialExercise, onClose, onSave }: FormProps) {
  const idPrefix = useId();
  const [name, setName] = useState(initialExercise?.name ?? "");
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>(
    initialExercise?.muscleGroup ?? "gluteo",
  );
  const [targetSets, setTargetSets] = useState(
    initialExercise?.targetSets ?? 3,
  );
  const [repMin, setRepMin] = useState(initialExercise?.repMin ?? 8);
  const [repMax, setRepMax] = useState(initialExercise?.repMax ?? 12);
  const [restSeconds, setRestSeconds] = useState(
    initialExercise?.restSeconds ?? 90,
  );
  const [incrementKg, setIncrementKg] = useState(
    initialExercise?.incrementKg ?? 2.5,
  );
  const [note, setNote] = useState(initialExercise?.note ?? "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const safeRepMin = Math.max(1, repMin);
    const safeRepMax = Math.max(safeRepMin, repMax);

    onSave({
      id: initialExercise?.id ?? createId("ex"),
      name: trimmed,
      muscleGroup,
      targetSets: Math.max(1, Math.min(10, targetSets)),
      repMin: safeRepMin,
      repMax: safeRepMax,
      restSeconds: Math.max(30, Math.min(300, restSeconds)),
      incrementKg: Math.max(0.5, Math.min(20, incrementKg)),
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <div>
        <label
          htmlFor={`${idPrefix}-name`}
          className="block text-xs font-medium text-ink-muted"
        >
          Nome do exercício
        </label>
        <input
          id={`${idPrefix}-name`}
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Supino inclinado com halteres"
          className={fieldClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-muscle`}
            className="block text-xs font-medium text-ink-muted"
          >
            Grupo muscular
          </label>
          <select
            id={`${idPrefix}-muscle`}
            value={muscleGroup}
            onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
            className={fieldClass}
          >
            {ALL_MUSCLE_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {MUSCLE_LABELS[m]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-sets`}
            className="block text-xs font-medium text-ink-muted"
          >
            Séries
          </label>
          <input
            id={`${idPrefix}-sets`}
            type="number"
            inputMode="numeric"
            min={1}
            max={10}
            value={targetSets}
            onChange={(e) => setTargetSets(Number(e.target.value) || 1)}
            className={`${fieldClass} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-repmin`}
            className="block text-xs font-medium text-ink-muted"
          >
            Reps mín.
          </label>
          <input
            id={`${idPrefix}-repmin`}
            type="number"
            inputMode="numeric"
            min={1}
            max={50}
            value={repMin}
            onChange={(e) => setRepMin(Number(e.target.value) || 6)}
            className={`${fieldClass} font-mono tabular-nums`}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-repmax`}
            className="block text-xs font-medium text-ink-muted"
          >
            Reps máx.
          </label>
          <input
            id={`${idPrefix}-repmax`}
            type="number"
            inputMode="numeric"
            min={1}
            max={50}
            value={repMax}
            onChange={(e) => setRepMax(Number(e.target.value) || 12)}
            className={`${fieldClass} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-rest`}
            className="block text-xs font-medium text-ink-muted"
          >
            Descanso (seg)
          </label>
          <input
            id={`${idPrefix}-rest`}
            type="number"
            inputMode="numeric"
            step={15}
            min={30}
            max={300}
            value={restSeconds}
            onChange={(e) => setRestSeconds(Number(e.target.value) || 90)}
            className={`${fieldClass} font-mono tabular-nums`}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-inc`}
            className="block text-xs font-medium text-ink-muted"
          >
            Aumento (kg)
          </label>
          <input
            id={`${idPrefix}-inc`}
            type="number"
            inputMode="decimal"
            step={0.5}
            min={0.5}
            max={20}
            value={incrementKg}
            onChange={(e) => setIncrementKg(Number(e.target.value) || 2.5)}
            className={`${fieldClass} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-note`}
          className="block text-xs font-medium text-ink-muted"
        >
          Dica de execução (opcional)
        </label>
        <input
          id={`${idPrefix}-note`}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ex.: pausa de 1s embaixo, coluna neutra..."
          className={fieldClass}
        />
      </div>

      <div className="mt-2 flex gap-2.5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" className="flex-1">
          Salvar
        </Button>
      </div>
    </form>
  );
}

export function ExerciseEditorModal({
  open,
  onClose,
  initialExercise,
  onSave,
}: ExerciseEditorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialExercise ? "Editar exercício" : "Novo exercício"}
    >
      {open && (
        <ExerciseEditorForm
          key={initialExercise?.id ?? "new"}
          initialExercise={initialExercise}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}
