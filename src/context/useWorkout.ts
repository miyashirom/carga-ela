import { createContext, useContext } from "react";
import type {
  AppData,
  ExerciseTemplate,
  ProgramId,
  RestTimerState,
  SetLog,
  UserSettings,
  WorkoutDay,
  WorkoutSession,
} from "@/types/workout";

export type WorkoutContextValue = {
  data: AppData;
  restTimer: RestTimerState;
  lastFinishedSession: WorkoutSession | null;
  clearLastFinishedSession: () => void;
  startWorkout: (day: WorkoutDay) => void;
  updateSet: (
    exerciseIndex: number,
    setId: string,
    patch: Partial<Pick<SetLog, "weightKg" | "reps" | "rir">>,
  ) => void;
  toggleSetComplete: (exerciseIndex: number, setId: string) => void;
  addSetToExercise: (exerciseIndex: number) => void;
  removeSetFromExercise: (exerciseIndex: number, setId: string) => void;
  updateExerciseNote: (exerciseIndex: number, note: string) => void;
  applyWeightToPendingSets: (exerciseIndex: number, weightKg: number) => void;
  finishWorkout: () => void;
  discardWorkout: () => void;
  deleteSession: (sessionId: string) => void;
  startRestTimer: (exerciseName: string, seconds: number) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  cancelRestTimer: () => void;
  saveExercise: (dayId: string, exercise: ExerciseTemplate) => void;
  deleteExercise: (dayId: string, exerciseId: string) => void;
  moveExercise: (
    dayId: string,
    exerciseId: string,
    direction: "up" | "down",
  ) => void;
  addWorkoutDay: (code: string, name: string, focus: string) => void;
  deleteWorkoutDay: (dayId: string) => void;
  switchPreset: (presetId: Exclude<ProgramId, "custom">) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  importAppData: (incoming: AppData) => void;
  resetAllData: () => void;
};

export const WorkoutContext = createContext<WorkoutContextValue | null>(null);

export function useWorkout(): WorkoutContextValue {
  const ctx = useContext(WorkoutContext);
  if (!ctx) {
    throw new Error("useWorkout deve ser usado dentro de WorkoutProvider");
  }
  return ctx;
}
