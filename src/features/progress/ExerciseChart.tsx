import { useId, useMemo, useState } from "react";
import { LineChart } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useWorkout } from "@/context/useWorkout";
import { getExerciseChartSeries } from "@/lib/progression";
import { cn } from "@/lib/utils";

type MetricKey = "maxWeight" | "best1RM" | "totalVolume";

const METRICS: ReadonlyArray<{ key: MetricKey; label: string; unit: string }> =
  [
    { key: "maxWeight", label: "Carga", unit: "kg" },
    { key: "best1RM", label: "1RM est.", unit: "kg" },
    { key: "totalVolume", label: "Volume", unit: "kg" },
  ] as const;

export function ExerciseChart() {
  const { data } = useWorkout();
  const selectId = useId();
  const [metric, setMetric] = useState<MetricKey>("maxWeight");

  const exerciseOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string }>();
    for (const day of data.days) {
      for (const ex of day.exercises) {
        if (!map.has(ex.id)) map.set(ex.id, { id: ex.id, name: ex.name });
      }
    }
    for (const session of data.sessions) {
      for (const ex of session.exercises) {
        if (!map.has(ex.exerciseId)) {
          map.set(ex.exerciseId, { id: ex.exerciseId, name: ex.exerciseName });
        }
      }
    }
    return Array.from(map.values());
  }, [data.days, data.sessions]);

  const [selectedId, setSelectedId] = useState<string>(
    () => exerciseOptions[0]?.id ?? "",
  );
  const [activePointIdx, setActivePointIdx] = useState<number | null>(null);

  const activeExercise =
    exerciseOptions.find((e) => e.id === selectedId) ?? exerciseOptions[0];

  const series = useMemo(() => {
    if (!activeExercise) return [];
    return getExerciseChartSeries(
      activeExercise.id,
      activeExercise.name,
      data.sessions,
    );
  }, [activeExercise, data.sessions]);

  const metricInfo = METRICS.find((m) => m.key === metric) ?? METRICS[0];
  const values = series.map((p) => p[metric]);
  const maxVal = values.length > 0 ? Math.max(...values) : 0;
  const minVal = values.length > 0 ? Math.min(...values) : 0;
  const firstVal = values[0] ?? 0;

  const inspectedIdx =
    activePointIdx !== null && activePointIdx < series.length
      ? activePointIdx
      : series.length - 1;
  const inspectedPoint = series[inspectedIdx];
  const headlineVal = inspectedPoint ? inspectedPoint[metric] : 0;
  const delta = Math.round((headlineVal - firstVal) * 10) / 10;

  // Coordenadas SVG
  const width = 330;
  const height = 165;
  const padX = 18;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const coords = series.map((point, idx) => {
    const x =
      series.length === 1
        ? width / 2
        : padX + (idx / (series.length - 1)) * plotW;
    const range = maxVal - minVal;
    const norm = range === 0 ? 0.55 : (point[metric] - minVal) / range;
    const y = padTop + (1 - norm) * plotH;
    return { x, y, point };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x} ${padTop + plotH} ` +
        coords.map((c) => `L ${c.x} ${c.y}`).join(" ") +
        ` L ${coords[coords.length - 1].x} ${padTop + plotH} Z`
      : "";

  const activeCoord = coords[inspectedIdx];

  return (
    <section aria-labelledby="chart-section-label" className="flex flex-col gap-4">
      {/* Seletor de exercício + métrica */}
      <div className="flex flex-col gap-2.5">
        <label id="chart-section-label" htmlFor={selectId} className="sr-only">
          Selecionar exercício
        </label>
        <select
          id={selectId}
          value={activeExercise?.id ?? ""}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setActivePointIdx(null);
          }}
          className="h-11 w-full rounded-xl border border-white/10 bg-surface px-3.5 text-sm font-semibold text-ink focus:border-brand-400 focus:outline-none"
        >
          {exerciseOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.name}
            </option>
          ))}
        </select>

        <div
          role="group"
          aria-label="Métrica do gráfico"
          className="grid grid-cols-3 gap-1 rounded-xl bg-surface p-1 border border-white/[0.06]"
        >
          {METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMetric(m.key)}
              aria-pressed={metric === m.key}
              className={cn(
                "rounded-lg py-1.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-brand-400",
                metric === m.key
                  ? "bg-surface-raised text-ink shadow-xs"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {series.length === 0 ? (
        <EmptyState
          icon={<LineChart className="size-6" aria-hidden="true" />}
          title="Sem registros deste exercício"
          description="Conclua um treino com este exercício para acompanhar sua curva de carga e 1RM."
        />
      ) : (
        <div className="rounded-[24px] border border-white/[0.08] bg-surface p-4">
          {/* Número principal estilo Apple Health / Stocks (sem 3 caixas repetidas) */}
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-ink-muted tabular-nums">
                {inspectedPoint
                  ? `${inspectedPoint.label} · ${inspectedPoint.completedSets} séries`
                  : "Último registro"}
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold leading-none tracking-tight text-ink tabular-nums">
                  {headlineVal}
                </span>
                <span className="font-mono text-sm text-ink-muted">
                  {metricInfo.unit}
                </span>
                {series.length > 1 && (
                  <span
                    className={cn(
                      "font-mono text-xs font-bold tabular-nums",
                      delta >= 0 ? "text-done-400" : "text-red-400",
                    )}
                  >
                    {delta >= 0 ? "+" : ""}
                    {delta}
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-ink-muted">Recorde</p>
              <p className="font-mono text-sm font-bold text-brand-400 tabular-nums">
                {maxVal} {metricInfo.unit}
              </p>
            </div>
          </div>

          {/* Gráfico SVG interativo (toque nos pontos para inspecionar) */}
          <div className="mt-4">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-44 w-full overflow-visible select-none"
              role="img"
              aria-label={`Gráfico de ${metricInfo.label} para ${activeExercise?.name ?? "exercício"}`}
            >
              <defs>
                <linearGradient id="cargaAreaBrand" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--color-brand-500)"
                    stopOpacity="0.28"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-brand-500)"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              <line
                x1={padX}
                y1={padTop}
                x2={width - padX}
                y2={padTop}
                stroke="currentColor"
                className="text-white/[0.07]"
                strokeDasharray="3 4"
              />
              <line
                x1={padX}
                y1={padTop + plotH}
                x2={width - padX}
                y2={padTop + plotH}
                stroke="currentColor"
                className="text-white/[0.08]"
              />

              {areaPath && <path d={areaPath} fill="url(#cargaAreaBrand)" />}

              {/* Cursor vertical do ponto selecionado */}
              {activeCoord && (
                <line
                  x1={activeCoord.x}
                  y1={padTop}
                  x2={activeCoord.x}
                  y2={padTop + plotH}
                  stroke="var(--color-brand-400)"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
              )}

              {coords.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--color-brand-400)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}

              {coords.map((c, idx) => {
                const isSelected = idx === inspectedIdx;
                const showLabel =
                  coords.length <= 6 ||
                  idx === 0 ||
                  idx === coords.length - 1 ||
                  isSelected;
                return (
                  <g
                    key={c.point.sessionId}
                    onClick={() => setActivePointIdx(idx)}
                    className="cursor-pointer"
                  >
                    {/* Área de toque ampla invisível para facilitar toque no iPhone */}
                    <circle cx={c.x} cy={c.y} r="16" fill="transparent" />
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={isSelected ? "5.5" : "3.5"}
                      fill={
                        isSelected
                          ? "var(--color-brand-400)"
                          : "var(--color-surface)"
                      }
                      stroke="var(--color-brand-400)"
                      strokeWidth="2"
                      className="transition-all duration-150"
                    />
                    {showLabel && (
                      <text
                        x={c.x}
                        y={height - 6}
                        textAnchor="middle"
                        className={cn(
                          "font-mono text-[10px] tabular-nums",
                          isSelected ? "fill-ink font-semibold" : "fill-ink-muted",
                        )}
                      >
                        {c.point.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </section>
  );
}
