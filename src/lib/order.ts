import type { Task } from '@/types';
import { clamp } from './utils';

/** Sorts tasks by their stored order, then id for stable ties. */
export function sortByOrder(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (left, right) => left.order - right.order || left.id.localeCompare(right.id),
  );
}

/** Reorders a list using the supplied id sequence. */
export function reorderByIds<T extends { id: string }>(items: T[], orderedIds: string[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const reordered = orderedIds
    .map((id) => byId.get(id))
    .filter((item): item is T => item !== undefined);
  const seen = new Set(orderedIds);
  return [...reordered, ...items.filter((item) => !seen.has(item.id))];
}

/** Moves one task into a column at a zero-based index and normalizes order values. */
export function moveTaskInList(
  tasks: Task[],
  taskId: string,
  columnId: string,
  index: number,
  updatedAt: string,
): Task[] {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return tasks;
  const columnTasks = sortByOrder(
    tasks.filter((item) => item.columnId === columnId && item.id !== taskId),
  );
  const moved = { ...task, columnId, updatedAt };
  columnTasks.splice(clamp(index, 0, columnTasks.length), 0, moved);
  const orders = new Map(columnTasks.map((item, position) => [item.id, position]));
  return tasks.map((item) => {
    const order = orders.get(item.id);
    if (order === undefined) return item;
    return item.id === taskId ? { ...moved, order } : { ...item, order };
  });
}
