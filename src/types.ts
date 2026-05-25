export type ID = string;

export type Staff = {
  id: ID;
  name: string;
  color: string;
};

export type Crew = {
  id: ID;
  name: string;
  staffIds: ID[];
  leadId: ID | null;
};

export type TaskType =
  | "Erect"
  | "Dismantle"
  | "Alter"
  | "Inspect"
  | "Move"
  | "Repair"
  | "Other";

export const TASK_TYPES: TaskType[] = [
  "Erect",
  "Dismantle",
  "Alter",
  "Inspect",
  "Move",
  "Repair",
  "Other",
];

export type Job = {
  id: ID;
  number: string;
  taskType: TaskType;
  title: string;
  client: string;
  poNumber: string;
  crewId: ID | null;
  staffIds: ID[];
};

export type Vehicle = {
  id: ID;
  number: string;
  label: string;
  crewId: ID | null;
};

export type DayData = {
  crews: Crew[];
  jobs: Job[];
  vehicles: Vehicle[];
  unavailableStaffIds: ID[];
};

export type AppState = {
  staff: Staff[];
  days: Record<string, DayData>;
  jobCounter: number;
  vehicleCounter: number;
};

export const emptyDay = (): DayData => ({
  crews: [],
  jobs: [],
  vehicles: [],
  unavailableStaffIds: [],
});
