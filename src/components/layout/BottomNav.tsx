import {
  ClipboardList,
  Dumbbell,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppTab } from "@/types/workout";

type BottomNavProps = {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  hasActiveSession: boolean;
};

const NAV_ITEMS: ReadonlyArray<{
  id: AppTab;
  label: string;
  icon: typeof Dumbbell;
}> = [
  { id: "treinar", label: "Treinar", icon: Dumbbell },
  { id: "evolucao", label: "Evolução", icon: TrendingUp },
  { id: "ficha", label: "Ficha", icon: ClipboardList },
  { id: "ajustes", label: "Ajustes", icon: SlidersHorizontal },
] as const;

export function BottomNav({
  activeTab,
  onChangeTab,
  hasActiveSession,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-canvas/85 backdrop-blur-2xl pb-safe"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 px-3 pt-1.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[11px] font-medium transition-all duration-150 active:scale-95",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400",
                isActive ? "text-brand-400" : "text-ink-muted hover:text-ink",
              )}
            >
              <span
                className={cn(
                  "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-200",
                  isActive && "bg-brand-500/15",
                )}
              >
                <Icon
                  className={cn("size-[19px]", isActive && "stroke-[2.25]")}
                  aria-hidden="true"
                />
                {id === "treinar" && hasActiveSession && (
                  <span
                    className="absolute right-2 top-1 size-2 rounded-full bg-brand-400 ring-2 ring-canvas"
                    aria-label="Treino em andamento"
                  />
                )}
              </span>
              <span className={cn(isActive && "font-semibold")}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
