import { PRESET_GLUTEO_5X } from "@/lib/presets";
import type { AppData } from "@/types/workout";

const STORAGE_KEY = "carga-ela-data-v1";

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultAppData(): AppData {
  return {
    version: 1,
    programId: PRESET_GLUTEO_5X.id,
    programName: PRESET_GLUTEO_5X.name,
    days: structuredClone(PRESET_GLUTEO_5X.days),
    sessions: [],
    activeSession: null,
    settings: {
      bodyWeightKg: null,
      weeklyGoal: 5,
      soundEnabled: true,
      adaptationStartDate: new Date().toISOString().slice(0, 10),
    },
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultAppData();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAppData(parsed)) return createDefaultAppData();
    return parsed;
  } catch {
    return createDefaultAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignora quota exceeded ou modo privado estrito
  }
}

export function isValidAppData(value: unknown): value is AppData {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    record.version === 1 &&
    typeof record.programId === "string" &&
    typeof record.programName === "string" &&
    Array.isArray(record.days) &&
    Array.isArray(record.sessions) &&
    typeof record.settings === "object" &&
    record.settings !== null
  );
}

export function exportBackupJson(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `carga-ela-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
