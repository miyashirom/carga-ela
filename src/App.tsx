import { useState } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { RestTimerBar } from "@/components/layout/RestTimerBar";
import { WorkoutProvider } from "@/context/WorkoutContext";
import { useWorkout } from "@/context/useWorkout";
import { PlanTab } from "@/features/plan/PlanTab";
import { ProgressTab } from "@/features/progress/ProgressTab";
import { SettingsTab } from "@/features/settings/SettingsTab";
import { SessionSummaryModal } from "@/features/workout/SessionSummaryModal";
import { TrainTab } from "@/features/workout/TrainTab";
import type { AppTab } from "@/types/workout";

function AppShell() {
  const { data } = useWorkout();
  const [activeTab, setActiveTab] = useState<AppTab>("treinar");

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <main className="mx-auto max-w-lg px-4 pt-3 mb-safe-nav">
        {activeTab === "treinar" && <TrainTab />}
        {activeTab === "evolucao" && <ProgressTab />}
        {activeTab === "ficha" && <PlanTab />}
        {activeTab === "ajustes" && <SettingsTab />}
      </main>

      <RestTimerBar />
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        hasActiveSession={Boolean(data.activeSession)}
      />
      <SessionSummaryModal />
    </div>
  );
}

export default function App() {
  return (
    <WorkoutProvider>
      <AppShell />
    </WorkoutProvider>
  );
}
