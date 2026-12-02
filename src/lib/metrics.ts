import type { Column, Task } from '@/types';
import { getDueState } from './dates';

export interface ProjectProgress {
  total: number;
  done: number;
  percent: number;
}

export interface DashboardMetrics {
  open: number;
  dueThisWeek: number;
  overdue: number;
  completed: number;
}

/** Counts completion progress for one project. */
export function getProjectProgress(
  projectId: string,
  tasks: Task[],
  columns: Column[],
): ProjectProgress {
  const doneIds = new Set(
    columns
      .filter((column) => column.projectId === projectId && column.title.toLowerCase() === 'done')
      .map((column) => column.id),
  );
  const projectTasks = tasks.filter((task) => task.projectId === projectId && !task.archived);
  const done = projectTasks.filter((task) => doneIds.has(task.columnId)).length;
  return {
    total: projectTasks.length,
    done,
    percent: projectTasks.length === 0 ? 0 : Math.round((done / projectTasks.length) * 100),
  };
}

/** Builds the four dashboard summary counts. */
export function getDashboardMetrics(
  tasks: Task[],
  columns: Column[],
  now = new Date(),
): DashboardMetrics {
  const doneIds = new Set(
    columns.filter((column) => column.title.toLowerCase() === 'done').map((column) => column.id),
  );
  const active = tasks.filter((task) => !task.archived);
  let dueThisWeek = 0;
  let overdue = 0;
  for (const task of active) {
    if (doneIds.has(task.columnId)) continue;
    const state = getDueState(task.dueDate, false, now);
    if (state === 'overdue') overdue += 1;
    if (state === 'today' || state === 'week') dueThisWeek += 1;
  }
  return {
    open: active.filter((task) => !doneIds.has(task.columnId)).length,
    dueThisWeek,
    overdue,
    completed: active.filter((task) => doneIds.has(task.columnId)).length,
  };
}
