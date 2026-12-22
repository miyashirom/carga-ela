import type {
  ExerciseLog,
  MuscleGroup,
  WorkoutDay,
  WorkoutSession,
} from "@/types/workout";

export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function matchesExercise(
  log: Pick<ExerciseLog, "exerciseId" | "exerciseName">,
  exerciseId: string,
  exerciseName: string,
): boolean {
  return (
    log.exerciseId === exerciseId ||
    normalizeName(log.exerciseName) === normalizeName(exerciseName)
  );
}

export function getPreviousExerciseLogs(
  exerciseId: string,
  exerciseName: string,
  sessions: WorkoutSession[],
): Array<{ session: WorkoutSession; log: ExerciseLog }> {
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime(),
  );
  const results: Array<{ session: WorkoutSession; log: ExerciseLog }> = [];
  for (const session of sorted) {
    const found = session.exercises.find((ex) =>
      matchesExercise(ex, exerciseId, exerciseName),
    );
    if (found && found.sets.some((s) => s.completed && s.reps !== null)) {
      results.push({ session, log: found });
    }
  }
  return results;
}

export type ProgressionAdvice = {
  status: "increase" | "maintain" | "first-time";
  headline: string;
  detail: string;
  suggestedWeightKg: number | null;
  lastSummary: string | null;
};

export function getProgressionAdvice(
  exercise: {
    exerciseId: string;
    exerciseName: string;
    targetRepMin: number;
    targetRepMax: number;
    incrementKg: number;
  },
  sessions: WorkoutSession[],
): ProgressionAdvice {
  const history = getPreviousExerciseLogs(
    exercise.exerciseId,
    exercise.exerciseName,
    sessions,
  );

  if (history.length === 0) {
    return {
      status: "first-time",
      headline: "Primeira vez",
      detail: `Escolha uma carga para ${exercise.targetRepMin}–${exercise.targetRepMax} reps sobrando 2 a 3 (RIR 2–3).`,
      suggestedWeightKg: null,
      lastSummary: null,
    };
  }

  const latest = history[0].log;
  const completedSets = latest.sets.filter(
    (s) => s.completed && s.reps !== null && s.reps > 0,
  );

  const weights = completedSets
    .map((s) => s.weightKg ?? 0)
    .filter((w) => w >= 0);
  const topWeight = weights.length > 0 ? Math.max(...weights) : 0;
  const repsList = completedSets.map((s) => s.reps ?? 0);

  const lastSummary =
    completedSets.length > 0
      ? `${topWeight} kg × ${repsList.join(", ")}`
      : null;

  const allHitCeiling =
    completedSets.length > 0 &&
    completedSets.every((s) => (s.reps ?? 0) >= exercise.targetRepMax);

  // Regra 2-por-2 da ACSM: 2 treinos seguidos superando a meta em pelo menos +1/+2 reps
  let passedTwoForTwo = false;
  if (history.length >= 2) {
    const prevSets = history[1].log.sets.filter(
      (s) => s.completed && s.reps !== null,
    );
    const latestAvg =
      repsList.reduce((acc, r) => acc + r, 0) / Math.max(1, repsList.length);
    const prevAvg =
      prevSets.reduce((acc, s) => acc + (s.reps ?? 0), 0) /
      Math.max(1, prevSets.length);
    if (
      latestAvg >= exercise.targetRepMax + 1 &&
      prevAvg >= exercise.targetRepMax + 1
    ) {
      passedTwoForTwo = true;
    }
  }

  if (allHitCeiling || passedTwoForTwo) {
    const nextWeight =
      Math.round((topWeight + exercise.incrementKg) * 10) / 10;
    return {
      status: "increase",
      headline: `Subir para ${nextWeight} kg (+${exercise.incrementKg} kg)`,
      detail: passedTwoForTwo
        ? "Regra 2-por-2 atingida em dois treinos seguidos. Hora de progredir carga!"
        : `Você bateu ${exercise.targetRepMax} reps em todas as séries. Suba +${exercise.incrementKg} kg e mire ${exercise.targetRepMin}–${exercise.targetRepMax} reps.`,
      suggestedWeightKg: nextWeight,
      lastSummary,
    };
  }

  return {
    status: "maintain",
    headline: `Manter ${topWeight} kg e buscar +1 rep`,
    detail: `Tente superar o último treino (${lastSummary ?? "—"}) até fechar ${exercise.targetRepMax} reps em todas as séries.`,
    suggestedWeightKg: topWeight,
    lastSummary,
  };
}

export type ExerciseChartPoint = {
  sessionId: string;
  dateIso: string;
  label: string;
  maxWeight: number;
  best1RM: number;
  totalVolume: number;
  completedSets: number;
};

export function getExerciseChartSeries(
  exerciseId: string,
  exerciseName: string,
  sessions: WorkoutSession[],
): ExerciseChartPoint[] {
  const history = getPreviousExerciseLogs(exerciseId, exerciseName, sessions).reverse();

  return history.map(({ session, log }) => {
    const valid = log.sets.filter((s) => s.completed && (s.reps ?? 0) > 0);
    let maxWeight = 0;
    let best1RM = 0;
    let totalVolume = 0;

    for (const s of valid) {
      const w = s.weightKg ?? 0;
      const r = s.reps ?? 0;
      if (w > maxWeight) maxWeight = w;
      const e1rm = estimate1RM(w, r);
      if (e1rm > best1RM) best1RM = e1rm;
      totalVolume += w * r;
    }

    const d = new Date(session.finishedAt);
    const label = d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    });

    return {
      sessionId: session.id,
      dateIso: session.finishedAt,
      label,
      maxWeight: Math.round(maxWeight * 10) / 10,
      best1RM: Math.round(best1RM * 10) / 10,
      totalVolume: Math.round(totalVolume),
      completedSets: valid.length,
    };
  });
}

export function getStartOfWeek(now = new Date()): Date {
  const d = new Date(now);
  const day = d.getDay(); // 0 = dom, 1 = seg...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getSessionsThisWeek(
  sessions: WorkoutSession[],
  now = new Date(),
): WorkoutSession[] {
  const start = getStartOfWeek(now).getTime();
  return sessions.filter((s) => new Date(s.finishedAt).getTime() >= start);
}

export function getWeekDayActivity(
  sessions: WorkoutSession[],
  now = new Date(),
): Array<{ label: string; trained: boolean; isToday: boolean }> {
  const labels = ["S", "T", "Q", "Q", "S", "S", "D"];
  const start = getStartOfWeek(now);
  const weekSessions = getSessionsThisWeek(sessions, now);
  const trainedDayOffsets = new Set<number>();

  for (const s of weekSessions) {
    const d = new Date(s.finishedAt);
    const diff = Math.floor((d.getTime() - start.getTime()) / 86_400_000);
    if (diff >= 0 && diff < 7) trainedDayOffsets.add(diff);
  }

  const todayOffset = Math.floor((now.getTime() - start.getTime()) / 86_400_000);

  return labels.map((label, idx) => ({
    label,
    trained: trainedDayOffsets.has(idx),
    isToday: idx === todayOffset,
  }));
}

export function getWeeklyMuscleVolume(
  sessions: WorkoutSession[],
  now = new Date(),
): Record<MuscleGroup, number> {
  const counts: Record<MuscleGroup, number> = {
    gluteo: 0,
    posterior: 0,
    core: 0,
    costas: 0,
    ombros: 0,
    quadriceps: 0,
    peito: 0,
    triceps: 0,
    biceps: 0,
    panturrilha: 0,
    cardio: 0,
  };

  const weekSessions = getSessionsThisWeek(sessions, now);
  for (const session of weekSessions) {
    for (const ex of session.exercises) {
      const done = ex.sets.filter((s) => s.completed).length;
      counts[ex.muscleGroup] = (counts[ex.muscleGroup] ?? 0) + done;
    }
  }
  return counts;
}

export function getNextRecommendedDay(
  days: WorkoutDay[],
  sessions: WorkoutSession[],
): WorkoutDay | null {
  if (days.length === 0) return null;
  if (sessions.length === 0) return days[0];

  const sorted = [...sessions].sort(
    (a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime(),
  );
  const lastDayId = sorted[0].dayId;
  const idx = days.findIndex((d) => d.id === lastDayId);
  if (idx === -1) return days[0];
  return days[(idx + 1) % days.length];
}

export function calculateSessionVolume(session: {
  exercises: ExerciseLog[];
}): number {
  let total = 0;
  for (const ex of session.exercises) {
    for (const s of ex.sets) {
      if (s.completed && s.weightKg !== null && s.reps !== null) {
        total += s.weightKg * s.reps;
      }
    }
  }
  return Math.round(total);
}

export function findSessionPRs(
  session: WorkoutSession,
  olderSessions: WorkoutSession[],
): Array<{ exerciseName: string; newWeight: number; previousBest: number }> {
  const prs: Array<{
    exerciseName: string;
    newWeight: number;
    previousBest: number;
  }> = [];

  for (const ex of session.exercises) {
    const completed = ex.sets.filter(
      (s) => s.completed && s.weightKg !== null && s.weightKg > 0,
    );
    if (completed.length === 0) continue;

    const currentMax = Math.max(...completed.map((s) => s.weightKg ?? 0));
    const prevLogs = getPreviousExerciseLogs(
      ex.exerciseId,
      ex.exerciseName,
      olderSessions,
    );
    if (prevLogs.length === 0) continue;

    let previousBest = 0;
    for (const item of prevLogs) {
      for (const s of item.log.sets) {
        if (s.completed && (s.weightKg ?? 0) > previousBest) {
          previousBest = s.weightKg ?? 0;
        }
      }
    }

    if (previousBest > 0 && currentMax > previousBest) {
      prs.push({
        exerciseName: ex.exerciseName,
        newWeight: currentMax,
        previousBest,
      });
    }
  }
  return prs;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, "0")}m`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getAdaptationProgress(startDateIso: string): {
  dayNumber: number;
  totalDays: number;
  percent: number;
  isComplete: boolean;
} {
  const start = new Date(startDateIso).getTime();
  const now = Date.now();
  const diffDays = Math.max(1, Math.floor((now - start) / 86_400_000) + 1);
  const totalDays = 90;
  const percent = Math.min(100, Math.round((diffDays / totalDays) * 100));
  return {
    dayNumber: Math.min(diffDays, totalDays),
    totalDays,
    percent,
    isComplete: diffDays >= totalDays,
  };
}
