export type MuscleGroup =
  | "gluteo"
  | "posterior"
  | "core"
  | "costas"
  | "ombros"
  | "quadriceps"
  | "peito"
  | "triceps"
  | "biceps"
  | "panturrilha"
  | "cardio";

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  gluteo: "Glúteo",
  posterior: "Posterior",
  core: "Core / Abdômen",
  costas: "Costas",
  ombros: "Ombros",
  quadriceps: "Quadríceps",
  peito: "Peito",
  triceps: "Tríceps",
  biceps: "Bíceps",
  panturrilha: "Panturrilha",
  cardio: "Cardio",
};

export const MUSCLE_ORDER: readonly MuscleGroup[] = [
  "gluteo",
  "posterior",
  "core",
  "costas",
  "ombros",
  "peito",
  "quadriceps",
  "triceps",
  "biceps",
  "panturrilha",
] as const;

export const ALL_MUSCLE_OPTIONS: readonly MuscleGroup[] = [
  ...MUSCLE_ORDER,
  "cardio",
] as const;

export type ExerciseTemplate = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  targetSets: number;
  repMin: number;
  repMax: number;
  restSeconds: number;
  incrementKg: number;
  note?: string;
};

export type WorkoutDay = {
  id: string;
  code: string;
  name: string;
  focus: string;
  exercises: ExerciseTemplate[];
};

export type ProgramId = "gluteo-5x" | "gluteo-4x" | "custom";

export type SetLog = {
  id: string;
  weightKg: number | null;
  reps: number | null;
  rir: number | null;
  completed: boolean;
};

export type ExerciseLog = {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  targetRepMin: number;
  targetRepMax: number;
  restSeconds: number;
  incrementKg: number;
  sets: SetLog[];
  note?: string;
};

export type ActiveSession = {
  id: string;
  dayId: string;
  dayCode: string;
  dayName: string;
  startedAt: string;
  exercises: ExerciseLog[];
};

export type WorkoutSession = ActiveSession & {
  finishedAt: string;
  durationSeconds: number;
};

export type UserSettings = {
  bodyWeightKg: number | null;
  weeklyGoal: number;
  soundEnabled: boolean;
  adaptationStartDate: string;
};

export type AppData = {
  version: 1;
  programId: ProgramId;
  programName: string;
  days: WorkoutDay[];
  sessions: WorkoutSession[];
  activeSession: ActiveSession | null;
  settings: UserSettings;
};

export type AppTab = "treinar" | "evolucao" | "ficha" | "ajustes";

export type RestTimerState = {
  exerciseName: string;
  totalSeconds: number;
  endsAt: number;
  remainingSeconds: number;
} | null;
