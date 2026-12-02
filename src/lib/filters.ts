import type { Project, ProjectStatus, Task, TaskFilter } from '@/types';
import { getDueState } from './dates';

const priorityWeight = { urgent: 0, high: 1, medium: 2, low: 3 } as const;

/** Neutral task filter used by list and calendar views. */
export const defaultTaskFilter: TaskFilter = {
  search: '',
  priority: 'all',
  labelId: 'all',
  assignee: 'all',
  due: 'all',
  includeArchived: false,
};

export type TaskSort = 'order' | 'due' | 'priority' | 'title';

/** Filters projects by search text and active/archived status. */
export function filterProjects(
  projects: Project[],
  search: string,
  status: ProjectStatus | 'all',
): Project[] {
  const needle = search.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesStatus = status === 'all' || project.status === status;
    const matchesSearch =
      !needle ||
      project.name.toLowerCase().includes(needle) ||
      project.description.toLowerCase().includes(needle);
    return matchesStatus && matchesSearch;
  });
}

/** Applies list-view filters to tasks. */
export function filterTasks(
  tasks: Task[],
  filter: TaskFilter,
  doneColumnIds: Set<string>,
  now = new Date(),
): Task[] {
  const needle = filter.search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (!filter.includeArchived && task.archived) return false;
    if (needle && !`${task.title} ${task.description}`.toLowerCase().includes(needle)) return false;
    if (filter.priority !== 'all' && task.priority !== filter.priority) return false;
    if (filter.labelId !== 'all' && !task.labelIds.includes(filter.labelId)) return false;
    if (filter.assignee !== 'all' && task.assignee !== filter.assignee) return false;
    if (filter.due === 'none' && !task.dueDate) return true;
    if (filter.due === 'none') return false;
    if (filter.due !== 'all') {
      const state = getDueState(task.dueDate, doneColumnIds.has(task.columnId), now);
      if (filter.due === 'overdue' && state !== 'overdue') return false;
      if (filter.due === 'week' && state !== 'today' && state !== 'week') return false;
    }
    return true;
  });
}

/** Sorts tasks by order, due date, priority, or title. */
export function sortTasks(tasks: Task[], sort: TaskSort, doneColumnIds: Set<string>): Task[] {
  return [...tasks].sort((left, right) => {
    if (sort === 'title') return left.title.localeCompare(right.title);
    if (sort === 'priority') {
      return (
        priorityWeight[left.priority] - priorityWeight[right.priority] ||
        left.title.localeCompare(right.title)
      );
    }
    if (sort === 'due') {
      const leftDone = doneColumnIds.has(left.columnId);
      const rightDone = doneColumnIds.has(right.columnId);
      if (leftDone !== rightDone) return leftDone ? 1 : -1;
      if (!left.dueDate) return 1;
      if (!right.dueDate) return -1;
      return left.dueDate.localeCompare(right.dueDate);
    }
    return left.order - right.order || left.id.localeCompare(right.id);
  });
}
