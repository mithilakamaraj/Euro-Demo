import type { AppState, Staff } from "./types";

const KEY = "crew-board-v1";

const palette = [
  "#6366f1", "#ec4899", "#14b8a6", "#f59e0b",
  "#8b5cf6", "#10b981", "#ef4444", "#0ea5e9",
];

const initialStaff = (): Staff[] => [
  { id: "s-alice", name: "Alice Chen", color: palette[0] },
  { id: "s-bob", name: "Bob Martinez", color: palette[1] },
  { id: "s-carol", name: "Carol Smith", color: palette[2] },
  { id: "s-dave", name: "Dave Johnson", color: palette[3] },
];

const defaultState = (): AppState => ({
  staff: initialStaff(),
  days: {},
  jobCounter: 1000,
  vehicleCounter: 1000,
});

export const loadState = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.staff || !parsed.days) return defaultState();
    for (const day of Object.values(parsed.days)) {
      day.vehicles = (day.vehicles ?? []).map((v) => ({
        id: v.id,
        number: v.number,
        label: v.label,
        crewId: v.crewId ?? null,
      }));
      day.jobs = (day.jobs ?? []).map((j) => ({
        ...j,
        taskType: j.taskType ?? "Erect",
        client: j.client ?? "",
        poNumber: j.poNumber ?? "",
      }));
      day.crews = (day.crews ?? []).map((c) => ({ ...c, leadId: c.leadId ?? null }));
      day.unavailableStaffIds = day.unavailableStaffIds ?? [];
    }
    return parsed;
  } catch {
    return defaultState();
  }
};

export const saveState = (state: AppState) => {
  localStorage.setItem(KEY, JSON.stringify(state));
};

export const nextColor = (used: number) => palette[used % palette.length];
