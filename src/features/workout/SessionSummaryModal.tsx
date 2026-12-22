import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkout } from "@/context/useWorkout";
import {
  calculateSessionVolume,
  findSessionPRs,
  formatDuration,
} from "@/lib/progression";

export function SessionSummaryModal() {
  const { data, lastFinishedSession, clearLastFinishedSession } = useWorkout();

  if (!lastFinishedSession) return null;

  const completedSets = lastFinishedSession.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0,
  );
  const volumeKg = calculateSessionVolume(lastFinishedSession);
  const olderSessions = data.sessions.filter(
    (s) => s.id !== lastFinishedSession.id,
  );
  const prs = findSessionPRs(lastFinishedSession, olderSessions);

  return (
    <Modal
      open={Boolean(lastFinishedSession)}
      onClose={clearLastFinishedSession}
      title={`Treino ${lastFinishedSession.dayCode} concluído`}
      description={lastFinishedSession.dayName}
    >
      {/* Faixa tipográfica de métricas com divisores sutis (sem 3 caixas com ícone no topo) */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-4 text-center">
        <div className="px-2">
          <p className="font-mono text-xl font-bold text-ink tabular-nums">
            {formatDuration(lastFinishedSession.durationSeconds)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Duração</p>
        </div>

        <div className="px-2">
          <p className="font-mono text-xl font-bold text-ink tabular-nums">
            {completedSets}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Séries</p>
        </div>

        <div className="px-2">
          <p className="font-mono text-xl font-bold text-brand-400 tabular-nums">
            {volumeKg.toLocaleString("pt-BR")}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Volume (kg)</p>
        </div>
      </div>

      {prs.length > 0 && (
        <div className="mt-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-400">
            <Trophy className="size-3.5" aria-hidden="true" />
            {prs.length === 1
              ? "Novo recorde pessoal"
              : `${prs.length} novos recordes pessoais`}
          </p>
          <ul className="mt-2 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-canvas/60">
            {prs.map((pr) => (
              <li
                key={pr.exerciseName}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <span className="truncate text-ink">{pr.exerciseName}</span>
                <span className="shrink-0 font-mono text-xs font-bold text-brand-400 tabular-nums">
                  {pr.previousBest} → {pr.newWeight} kg
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Button
        size="lg"
        className="mt-6 w-full"
        onClick={clearLastFinishedSession}
      >
        Fechar
      </Button>
    </Modal>
  );
}
