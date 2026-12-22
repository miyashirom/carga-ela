import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  WorkoutContext,
  type WorkoutContextValue,
} from "@/context/useWorkout";
import { PROGRAM_PRESETS } from "@/lib/presets";
import { getProgressionAdvice } from "@/lib/progression";
import { playRestFinishedCue } from "@/lib/sound";
import {
  createDefaultAppData,
  createId,
  loadAppData,
  saveAppData,
} from "@/lib/storage";
import type {
  ActiveSession,
  AppData,
  ExerciseTemplate,
  ProgramId,
  RestTimerState,
  SetLog,
  UserSettings,
  WorkoutDay,
  WorkoutSession,
} from "@/types/workout";

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [restTimer, setRestTimer] = useState<RestTimerState>(null);
  const [lastFinishedSession, setLastFinishedSession] =
    useState<WorkoutSession | null>(null);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const restEndsAt = restTimer?.endsAt ?? null;

  // Atualiza cronômetro de descanso baseado em timestamp real (preciso mesmo se iOS suspender a aba)
  useEffect(() => {
    if (restEndsAt === null) return;
    const interval = window.setInterval(() => {
      const remaining = Math.ceil((restEndsAt - Date.now()) / 1000);
      if (remaining <= 0) {
        playRestFinishedCue(data.settings.soundEnabled);
        setRestTimer(null);
      } else {
        setRestTimer((prev) =>
          prev ? { ...prev, remainingSeconds: remaining } : null,
        );
      }
    }, 300);
    return () => window.clearInterval(interval);
  }, [restEndsAt, data.settings.soundEnabled]);

  const startRestTimer = useCallback((exerciseName: string, seconds: number) => {
    const safeSeconds = Math.max(15, seconds);
    setRestTimer({
      exerciseName,
      totalSeconds: safeSeconds,
      endsAt: Date.now() + safeSeconds * 1000,
      remainingSeconds: safeSeconds,
    });
  }, []);

  const adjustRestTimer = useCallback((deltaSeconds: number) => {
    setRestTimer((prev) => {
      if (!prev) return null;
      const newEndsAt = prev.endsAt + deltaSeconds * 1000;
      const remaining = Math.ceil((newEndsAt - Date.now()) / 1000);
      if (remaining <= 0) return null;
      return {
        ...prev,
        totalSeconds: Math.max(prev.totalSeconds, remaining),
        endsAt: newEndsAt,
        remainingSeconds: remaining,
      };
    });
  }, []);

  const cancelRestTimer = useCallback(() => {
    setRestTimer(null);
  }, []);

  const startWorkout = useCallback((day: WorkoutDay) => {
    setData((prev) => {
      const activeSession: ActiveSession = {
        id: createId("sess"),
        dayId: day.id,
        dayCode: day.code,
        dayName: day.name,
        startedAt: new Date().toISOString(),
        exercises: day.exercises.map((ex) => {
          const advice = getProgressionAdvice(
            {
              exerciseId: ex.id,
              exerciseName: ex.name,
              targetRepMin: ex.repMin,
              targetRepMax: ex.repMax,
              incrementKg: ex.incrementKg,
            },
            prev.sessions,
          );
          const prefillWeight = advice.suggestedWeightKg;
          const sets: SetLog[] = Array.from({ length: ex.targetSets }, () => ({
            id: createId("set"),
            weightKg: prefillWeight,
            reps: null,
            rir: null,
            completed: false,
          }));
          return {
            exerciseId: ex.id,
            exerciseName: ex.name,
            muscleGroup: ex.muscleGroup,
            targetRepMin: ex.repMin,
            targetRepMax: ex.repMax,
            restSeconds: ex.restSeconds,
            incrementKg: ex.incrementKg,
            sets,
            note: ex.note,
          };
        }),
      };
      return { ...prev, activeSession };
    });
  }, []);

  const updateSet = useCallback(
    (
      exerciseIndex: number,
      setId: string,
      patch: Partial<Pick<SetLog, "weightKg" | "reps" | "rir">>,
    ) => {
      setData((prev) => {
        if (!prev.activeSession) return prev;
        const exercises = prev.activeSession.exercises.map((ex, idx) => {
          if (idx !== exerciseIndex) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
          };
        });
        return {
          ...prev,
          activeSession: { ...prev.activeSession, exercises },
        };
      });
    },
    [],
  );

  const toggleSetComplete = useCallback(
    (exerciseIndex: number, setId: string) => {
      let shouldStartRest: { name: string; seconds: number } | null = null;
      setData((prev) => {
        if (!prev.activeSession) return prev;
        const exercises = prev.activeSession.exercises.map((ex, idx) => {
          if (idx !== exerciseIndex) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              const nextCompleted = !s.completed;
              if (nextCompleted) {
                shouldStartRest = {
                  name: ex.exerciseName,
                  seconds: ex.restSeconds,
                };
              }
              return {
                ...s,
                completed: nextCompleted,
                reps: nextCompleted && s.reps === null ? ex.targetRepMin : s.reps,
                weightKg: nextCompleted && s.weightKg === null ? 0 : s.weightKg,
              };
            }),
          };
        });
        return {
          ...prev,
          activeSession: { ...prev.activeSession, exercises },
        };
      });

      if (shouldStartRest) {
        const rest = shouldStartRest as { name: string; seconds: number };
        startRestTimer(rest.name, rest.seconds);
      }
    },
    [startRestTimer],
  );

  const addSetToExercise = useCallback((exerciseIndex: number) => {
    setData((prev) => {
      if (!prev.activeSession) return prev;
      const exercises = prev.activeSession.exercises.map((ex, idx) => {
        if (idx !== exerciseIndex) return ex;
        const last = ex.sets[ex.sets.length - 1];
        const newSet: SetLog = {
          id: createId("set"),
          weightKg: last?.weightKg ?? null,
          reps: null,
          rir: null,
          completed: false,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      });
      return {
        ...prev,
        activeSession: { ...prev.activeSession, exercises },
      };
    });
  }, []);

  const removeSetFromExercise = useCallback(
    (exerciseIndex: number, setId: string) => {
      setData((prev) => {
        if (!prev.activeSession) return prev;
        const exercises = prev.activeSession.exercises.map((ex, idx) => {
          if (idx !== exerciseIndex || ex.sets.length <= 1) return ex;
          return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
        });
        return {
          ...prev,
          activeSession: { ...prev.activeSession, exercises },
        };
      });
    },
    [],
  );

  const updateExerciseNote = useCallback((exerciseIndex: number, note: string) => {
    setData((prev) => {
      if (!prev.activeSession) return prev;
      const exercises = prev.activeSession.exercises.map((ex, idx) =>
        idx === exerciseIndex ? { ...ex, note } : ex,
      );
      return {
        ...prev,
        activeSession: { ...prev.activeSession, exercises },
      };
    });
  }, []);

  const applyWeightToPendingSets = useCallback(
    (exerciseIndex: number, weightKg: number) => {
      setData((prev) => {
        if (!prev.activeSession) return prev;
        const exercises = prev.activeSession.exercises.map((ex, idx) => {
          if (idx !== exerciseIndex) return ex;
          return {
            ...ex,
            sets: ex.sets.map((s) =>
              s.completed ? s : { ...s, weightKg },
            ),
          };
        });
        return {
          ...prev,
          activeSession: { ...prev.activeSession, exercises },
        };
      });
    },
    [],
  );

  const finishWorkout = useCallback(() => {
    setRestTimer(null);
    setData((prev) => {
      if (!prev.activeSession) return prev;
      const finishedAt = new Date().toISOString();
      const durationSeconds = Math.max(
        60,
        Math.round(
          (new Date(finishedAt).getTime() -
            new Date(prev.activeSession.startedAt).getTime()) /
            1000,
        ),
      );
      const completedSession: WorkoutSession = {
        ...prev.activeSession,
        finishedAt,
        durationSeconds,
      };
      setLastFinishedSession(completedSession);
      return {
        ...prev,
        sessions: [completedSession, ...prev.sessions],
        activeSession: null,
      };
    });
  }, []);

  const discardWorkout = useCallback(() => {
    setRestTimer(null);
    setData((prev) => ({ ...prev, activeSession: null }));
  }, []);

  const deleteSession = useCallback((sessionId: string) => {
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  }, []);

  const saveExercise = useCallback((dayId: string, exercise: ExerciseTemplate) => {
    setData((prev) => ({
      ...prev,
      days: prev.days.map((day) => {
        if (day.id !== dayId) return day;
        const exists = day.exercises.some((e) => e.id === exercise.id);
        return {
          ...day,
          exercises: exists
            ? day.exercises.map((e) => (e.id === exercise.id ? exercise : e))
            : [...day.exercises, exercise],
        };
      }),
    }));
  }, []);

  const deleteExercise = useCallback((dayId: string, exerciseId: string) => {
    setData((prev) => ({
      ...prev,
      days: prev.days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              exercises: day.exercises.filter((e) => e.id !== exerciseId),
            }
          : day,
      ),
    }));
  }, []);

  const moveExercise = useCallback(
    (dayId: string, exerciseId: string, direction: "up" | "down") => {
      setData((prev) => ({
        ...prev,
        days: prev.days.map((day) => {
          if (day.id !== dayId) return day;
          const idx = day.exercises.findIndex((e) => e.id === exerciseId);
          if (idx === -1) return day;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= day.exercises.length) return day;
          const next = [...day.exercises];
          const [moved] = next.splice(idx, 1);
          next.splice(targetIdx, 0, moved);
          return { ...day, exercises: next };
        }),
      }));
    },
    [],
  );

  const addWorkoutDay = useCallback(
    (code: string, name: string, focus: string) => {
      setData((prev) => ({
        ...prev,
        programId: "custom",
        days: [
          ...prev.days,
          {
            id: createId("day"),
            code: code.trim().toUpperCase().slice(0, 3) || "T",
            name: name.trim() || "Novo Treino",
            focus: focus.trim() || "Treino personalizado",
            exercises: [],
          },
        ],
      }));
    },
    [],
  );

  const deleteWorkoutDay = useCallback((dayId: string) => {
    setData((prev) => ({
      ...prev,
      days: prev.days.filter((d) => d.id !== dayId),
    }));
  }, []);

  const switchPreset = useCallback((presetId: Exclude<ProgramId, "custom">) => {
    const preset = PROGRAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setData((prev) => ({
      ...prev,
      programId: preset.id,
      programName: preset.name,
      days: structuredClone(preset.days),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const importAppData = useCallback((incoming: AppData) => {
    setRestTimer(null);
    setData(incoming);
  }, []);

  const resetAllData = useCallback(() => {
    setRestTimer(null);
    setLastFinishedSession(null);
    setData(createDefaultAppData());
  }, []);

  const clearLastFinishedSession = useCallback(() => {
    setLastFinishedSession(null);
  }, []);

  const value = useMemo<WorkoutContextValue>(
    () => ({
      data,
      restTimer,
      lastFinishedSession,
      clearLastFinishedSession,
      startWorkout,
      updateSet,
      toggleSetComplete,
      addSetToExercise,
      removeSetFromExercise,
      updateExerciseNote,
      applyWeightToPendingSets,
      finishWorkout,
      discardWorkout,
      deleteSession,
      startRestTimer,
      adjustRestTimer,
      cancelRestTimer,
      saveExercise,
      deleteExercise,
      moveExercise,
      addWorkoutDay,
      deleteWorkoutDay,
      switchPreset,
      updateSettings,
      importAppData,
      resetAllData,
    }),
    [
      data,
      restTimer,
      lastFinishedSession,
      clearLastFinishedSession,
      startWorkout,
      updateSet,
      toggleSetComplete,
      addSetToExercise,
      removeSetFromExercise,
      updateExerciseNote,
      applyWeightToPendingSets,
      finishWorkout,
      discardWorkout,
      deleteSession,
      startRestTimer,
      adjustRestTimer,
      cancelRestTimer,
      saveExercise,
      deleteExercise,
      moveExercise,
      addWorkoutDay,
      deleteWorkoutDay,
      switchPreset,
      updateSettings,
      importAppData,
      resetAllData,
    ],
  );

  return (
    <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
  );
}
