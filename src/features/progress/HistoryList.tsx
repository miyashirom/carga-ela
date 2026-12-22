import { useState } from "react";
import { ChevronDown, History, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useWorkout } from "@/context/useWorkout";
import { calculateSessionVolume, formatDuration } from "@/lib/progression";
import { cn } from "@/lib/utils";

export function HistoryList() {
  const { data, deleteSession } = useWorkout();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  if (data.sessions.length === 0) {
    return (
      <section aria-label="Histórico" className="border-t border-white/[0.08] pt-6">
        <EmptyState
          icon={<History className="size-6" aria-hidden="true" />}
          title="Nenhum treino registrado"
          description="Seus treinos concluídos aparecerão aqui com cargas, repetições e volume total."
        />
      </section>
    );
  }

  return (
    <section
      aria-labelledby="history-heading"
      className="border-t border-white/[0.08] pt-6"
    >
      <h2
        id="history-heading"
        className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted"
      >
        Histórico ({data.sessions.length})
      </h2>

      {/* Lista agrupada iOS (sem cards individuais repetidos) */}
      <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface">
        {data.sessions.map((session) => {
          const isExpanded = expandedId === session.id;
          const volume = calculateSessionVolume(session);
          const completedSets = session.exercises.reduce(
            (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
            0,
          );
          const dateLabel = new Date(session.finishedAt).toLocaleDateString(
            "pt-BR",
            {
              day: "2-digit",
              month: "short",
            },
          );

          return (
            <div key={session.id}>
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : session.id)}
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-brand-400"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="w-7 shrink-0 font-mono text-sm font-bold text-brand-400">
                    {session.dayCode}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-ink">
                      {session.dayName}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                      {dateLabel} · {formatDuration(session.durationSeconds)} ·{" "}
                      {volume.toLocaleString("pt-BR")} kg · {completedSets}s
                    </p>
                  </div>
                </div>

                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-ink-muted transition-transform duration-200",
                    isExpanded && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>

              {isExpanded && (
                <div className="border-t border-white/[0.06] bg-canvas/50 px-4 py-3.5">
                  <ul className="flex flex-col gap-2.5">
                    {session.exercises.map((ex, idx) => {
                      const doneSets = ex.sets.filter((s) => s.completed);
                      if (doneSets.length === 0) return null;
                      return (
                        <li
                          key={`${ex.exerciseId}-${idx}`}
                          className="text-xs"
                        >
                          <p className="font-semibold text-ink">
                            {ex.exerciseName}
                          </p>
                          <p className="mt-0.5 font-mono text-ink-muted tabular-nums">
                            {doneSets
                              .map(
                                (s) =>
                                  `${s.weightKg ?? 0}kg×${s.reps ?? 0}${s.rir !== null ? ` R${s.rir}` : ""}`,
                              )
                              .join("  ·  ")}
                          </p>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-3.5 flex justify-end border-t border-white/[0.06] pt-2.5">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setPendingDeleteId(session.id)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Excluir
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        title="Excluir este treino?"
        description="Remove a sessão do histórico e dos gráficos."
      >
        <div className="flex gap-2.5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setPendingDeleteId(null)}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              if (pendingDeleteId) deleteSession(pendingDeleteId);
              setPendingDeleteId(null);
            }}
          >
            Excluir
          </Button>
        </div>
      </Modal>
    </section>
  );
}
