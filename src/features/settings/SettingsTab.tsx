import { useId, useRef, useState, type ChangeEvent } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useWorkout } from "@/context/useWorkout";
import { exportBackupJson, isValidAppData } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function SettingsTab() {
  const { data, updateSettings, importAppData, resetAllData } = useWorkout();
  const idPrefix = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const weight = data.settings.bodyWeightKg;
  const proteinMin = weight ? Math.round(weight * 1.6) : null;
  const proteinMax = weight ? Math.round(weight * 2.0) : null;

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!isValidAppData(parsed)) {
        setFeedback({
          type: "err",
          text: "Arquivo inválido. Selecione um backup do Carga.",
        });
        return;
      }
      importAppData(parsed);
      setFeedback({
        type: "ok",
        text: `Backup restaurado (${parsed.sessions.length} treinos).`,
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Não foi possível ler o arquivo selecionado.",
      });
    }
  };

  return (
    <div className="animate-view-in flex flex-col gap-6 pt-2">
      <header>
        <h1 className="text-[32px] font-bold leading-none tracking-[-0.03em] text-ink">
          Ajustes
        </h1>
      </header>

      {/* Lista agrupada estilo iOS Ajustes */}
      <section aria-labelledby="profile-group">
        <h2
          id="profile-group"
          className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Perfil e treino
        </h2>

        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <label
              htmlFor={`${idPrefix}-weight`}
              className="text-sm font-medium text-ink"
            >
              Peso corporal (kg)
            </label>
            <input
              id={`${idPrefix}-weight`}
              type="text"
              inputMode="decimal"
              placeholder="58"
              value={weight === null ? "" : String(weight)}
              onChange={(e) => {
                const raw = e.target.value.replace(",", ".");
                if (raw === "") {
                  updateSettings({ bodyWeightKg: null });
                  return;
                }
                const num = Number(raw);
                if (!Number.isNaN(num) && num >= 30 && num <= 250) {
                  updateSettings({ bodyWeightKg: num });
                }
              }}
              className="h-9 w-24 rounded-lg bg-surface-raised px-2.5 text-right font-mono text-sm font-bold text-ink tabular-nums focus:ring-2 focus:ring-brand-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <label
              htmlFor={`${idPrefix}-goal`}
              className="text-sm font-medium text-ink"
            >
              Meta semanal
            </label>
            <select
              id={`${idPrefix}-goal`}
              value={data.settings.weeklyGoal}
              onChange={(e) =>
                updateSettings({ weeklyGoal: Number(e.target.value) })
              }
              className="h-9 rounded-lg bg-surface-raised px-2.5 font-mono text-sm font-semibold text-ink focus:ring-2 focus:ring-brand-400 focus:outline-none"
            >
              {[2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}x / semana
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <label
              htmlFor={`${idPrefix}-start`}
              className="text-sm font-medium text-ink"
            >
              Início da adaptação
            </label>
            <input
              id={`${idPrefix}-start`}
              type="date"
              value={data.settings.adaptationStartDate}
              onChange={(e) =>
                updateSettings({ adaptationStartDate: e.target.value })
              }
              className="h-9 rounded-lg bg-surface-raised px-2.5 font-mono text-xs text-ink focus:ring-2 focus:ring-brand-400 focus:outline-none"
            />
          </div>

          {/* Switch nativo iOS */}
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="text-sm font-medium text-ink">
              Som ao fim do descanso
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={data.settings.soundEnabled}
              aria-label="Som ao fim do descanso"
              onClick={() =>
                updateSettings({ soundEnabled: !data.settings.soundEnabled })
              }
              className={cn(
                "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400",
                data.settings.soundEnabled ? "bg-brand-500" : "bg-surface-raised",
              )}
            >
              <span
                className={cn(
                  "inline-block size-5 rounded-full bg-white shadow-sm transition-transform duration-200",
                  data.settings.soundEnabled ? "translate-x-6" : "translate-x-1",
                )}
              />
            </button>
          </div>
        </div>

        <p className="mt-2.5 px-1 text-xs leading-relaxed text-ink-muted">
          {proteinMin && proteinMax ? (
            <>
              Meta de proteína:{" "}
              <strong className="font-mono text-ink tabular-nums">
                {proteinMin}–{proteinMax} g/dia
              </strong>{" "}
              (1,6–2,0 g/kg) · Creatina 3–5 g/dia · Sono 7–9 h.
            </>
          ) : (
            "Informe seu peso acima para calcular a meta diária de proteína (1,6–2,0 g/kg)."
          )}
        </p>
      </section>

      {/* Guia de bolso */}
      <section aria-labelledby="guide-group">
        <h2
          id="guide-group"
          className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Referência rápida
        </h2>
        <dl className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface text-sm">
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink-muted">Foco glúteo</dt>
            <dd className="font-mono font-semibold text-ink">
              Seg · Qua · Sex
            </dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink-muted">Leg press</dt>
            <dd className="text-right text-xs font-medium text-ink">
              Pés altos e afastados
            </dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink-muted">Cintura fina</dt>
            <dd className="text-right text-xs font-medium text-ink">
              Sem oblíquo com peso
            </dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink-muted">Esforço ideal</dt>
            <dd className="font-mono font-semibold text-ink">RIR 1 a 3</dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink-muted">Instalar no iPhone</dt>
            <dd className="text-right text-xs text-ink">
              Safari → Compartilhar → Tela de Início
            </dd>
          </div>
        </dl>
      </section>

      {/* Backup e reset no formato lista agrupada */}
      <section aria-labelledby="backup-group">
        <h2
          id="backup-group"
          className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Dados locais
        </h2>

        <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07] bg-surface">
          <button
            type="button"
            onClick={() => {
              exportBackupJson(data);
              setFeedback({
                type: "ok",
                text: "Backup exportado em JSON.",
              });
            }}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-ink transition-colors hover:bg-white/[0.03] active:bg-white/[0.06]"
          >
            <Download className="size-4 text-brand-400" aria-hidden="true" />
            Exportar backup (JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-ink transition-colors hover:bg-white/[0.03] active:bg-white/[0.06]"
          >
            <Upload className="size-4 text-brand-400" aria-hidden="true" />
            Restaurar backup
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-medium text-red-400 transition-colors hover:bg-red-500/[0.06]"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Apagar todos os dados
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="hidden"
          aria-hidden="true"
        />

        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "mt-2.5 px-1 text-xs font-medium",
              feedback.type === "ok" ? "text-done-400" : "text-red-400",
            )}
          >
            {feedback.text}
          </p>
        )}
      </section>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Apagar todos os dados?"
        description="Remove todo o histórico e restaura a ficha inicial. Exporte um backup antes se quiser guardar seus treinos."
      >
        <div className="flex gap-2.5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setConfirmReset(false)}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              resetAllData();
              setConfirmReset(false);
              setFeedback({
                type: "ok",
                text: "App restaurado para o padrão inicial.",
              });
            }}
          >
            Apagar tudo
          </Button>
        </div>
      </Modal>
    </div>
  );
}
