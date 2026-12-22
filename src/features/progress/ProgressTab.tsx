import { ExerciseChart } from "@/features/progress/ExerciseChart";
import { HistoryList } from "@/features/progress/HistoryList";
import { WeeklyMuscleVolume } from "@/features/progress/WeeklyMuscleVolume";

export function ProgressTab() {
  return (
    <div className="animate-view-in flex flex-col gap-6 pt-2">
      <header>
        <h1 className="text-[32px] font-bold leading-none tracking-[-0.03em] text-ink">
          Evolução
        </h1>
      </header>

      <ExerciseChart />
      <WeeklyMuscleVolume />
      <HistoryList />
    </div>
  );
}
