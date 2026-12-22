import { useEffect, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkout } from "@/context/useWorkout";
import { ExerciseLogCard } from "@/features/workout/ExerciseLogCard";
import { formatDuration } from "@/lib/progression";

export function ActiveSessionView() {
  const { data, finishWorkout, discardWorkout } = useWorkout();
  const session = data.activeSession;

  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    session
      ? Math.max(
          0,
          Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000),
        )
      : 0,
  );
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);

  const startedAt = session?.startedAt ?? null;

  useEffect(() => {
    if (!startedAt) return;
    const update = () => {
      setElapsedSeconds(
        Math.max(
          0,
          Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000),
        ),
      );
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  if (!session) return null;

  const totalSets = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.length,
    0,
  );
  const completedSets = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0,
  );
  const progressPct =
    totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  const handleRequestFinish = () => {
    if (completedSets === 0) {
      setConfirmFinish(true);
      return;
    }
    finishWorkout();
  };

  return (
    <div className="animate-view-in flex flex-col gap-5">
      {/* Cabeçalho fixo minimalista com barra de progresso na borda inferior */}
      <header className="sticky top-0 z-20 -mx-4 bg-canvas/90 px-4 pt-2 pb-3 backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-sm font-bold text-brand-400">
                {session.dayCode}
              </span>
              <h1 className="truncate text-lg font-bold tracking-[-0.02em] text-ink">
                {session.dayName}
              </h1>
            </div>
            <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
              {formatDuration(elapsedSeconds)} · {completedSets}/{totalSets}{" "}
              séries
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirmDiscard(true)}
              aria-label="Cancelar treino"
              className="size-9 text-ink-muted hover:text-red-400"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
            <Button size="sm" onClick={handleRequestFinish}>
              <Check className="size-4 stroke-[2.5]" aria-hidden="true" />
              Finalizar
            </Button>
          </div>
        </div>

        {/* Linha fina de progresso na base do header */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.07]">
          <div
            className="h-full bg-brand-500 transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Caderno de exercícios sem caixas redundantes */}
      <div className="flex flex-col gap-6">
        {session.exercises.map((exercise, index) => (
          <ExerciseLogCard
            key={`${exercise.exerciseId}-${index}`}
            exercise={exercise}
            exerciseIndex={index}
          />
        ))}
      </div>

      {/* Ação principal de encerramento */}
      <div className="border-t border-white/[0.08] pt-5 pb-4">
        <Button size="lg" className="w-full" onClick={handleRequestFinish}>
          <Check className="size-5 stroke-[2.5]" aria-hidden="true" />
          Concluir Treino {session.dayCode} ({completedSets}/{totalSets})
        </Button>
      </div>

      <Modal
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title="Descartar treino?"
        description="As séries desta sessão não serão salvas no histórico."
      >
        <div className="flex gap-2.5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setConfirmDiscard(false)}
          >
            Voltar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              setConfirmDiscard(false);
              discardWorkout();
            }}
          >
            Descartar
          </Button>
        </div>
      </Modal>

      <Modal
        open={confirmFinish}
        onClose={() => setConfirmFinish(false)}
        title="Nenhuma série marcada"
        description="Toque em ✓ nas séries feitas antes de finalizar, ou descarte a sessão."
      >
        <div className="flex gap-2.5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setConfirmFinish(false)}
          >
            Voltar ao treino
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              setConfirmFinish(false);
              discardWorkout();
            }}
          >
            Descartar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
