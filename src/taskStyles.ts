import type { TaskType } from "./types";

export const taskClass = (t: TaskType): string => {
  const key = t.toLowerCase();
  return `task-tag task-${key}`;
};
