import type { StateCreator } from 'zustand';
import { moveTaskInList } from '@/lib/order';
import { uid } from '@/lib/utils';
import type { AppState, TaskActions } from './types';

/** Task CRUD, movement, checklist, and comment actions. */
export const createTasksSlice: StateCreator<AppState, [], [], TaskActions> = (set, get) => ({
  createTask(input) {
    const column = get().columns.find((item) => item.id === input.columnId);
    const project = get().projects.find((item) => item.id === input.projectId);
    if (!column || !project || column.projectId !== project.id) return null;
    const now = new Date().toISOString();
    const order = get()
      .tasks.filter((task) => task.columnId === input.columnId)
      .reduce((max, task) => Math.max(max, task.order), -1);
    const task = {
      id: uid('task'),
      projectId: input.projectId,
      columnId: input.columnId,
      title: input.title.trim() || 'Untitled task',
      description: input.description ?? '',
      priority: input.priority ?? 'medium',
      ...(input.assignee ? { assignee: input.assignee } : {}),
      labelIds: [...(input.labelIds ?? [])],
      ...(input.dueDate ? { dueDate: input.dueDate } : {}),
      subtasks: (input.subtasks ?? []).map((subtask) => ({ ...subtask, id: uid('sub') })),
      comments: [],
      order: order + 1,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ tasks: [...state.tasks, task] }));
    return task;
  },
  updateTask(id, patch) {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...patch, updatedAt: new Date().toISOString() } : task,
      ),
    }));
  },
  moveTask(id, columnId, index = Number.MAX_SAFE_INTEGER) {
    set((state) => ({
      tasks: moveTaskInList(state.tasks, id, columnId, index, new Date().toISOString()),
    }));
  },
  duplicateTask(id) {
    const source = get().tasks.find((task) => task.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy = {
      ...source,
      id: uid('task'),
      title: `${source.title} (copy)`,
      labelIds: [...source.labelIds],
      subtasks: source.subtasks.map((subtask) => ({ ...subtask, id: uid('sub') })),
      comments: source.comments.map((comment) => ({ ...comment, id: uid('comment') })),
      order: source.order + 1,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ tasks: [...state.tasks, copy] }));
    return copy;
  },
  archiveTask(id, archived) {
    get().updateTask(id, { archived });
  },
  deleteTask(id) {
    set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) }));
  },
  restoreTask(task) {
    set((state) => ({ tasks: [...state.tasks, task] }));
  },
  addSubtask(taskId, title) {
    get().updateTask(taskId, {
      subtasks: [
        ...(get().tasks.find((task) => task.id === taskId)?.subtasks ?? []),
        { id: uid('sub'), title: title.trim(), done: false },
      ],
    });
  },
  toggleSubtask(taskId, subtaskId) {
    const task = get().tasks.find((item) => item.id === taskId);
    if (!task) return;
    get().updateTask(taskId, {
      subtasks: task.subtasks.map((subtask) =>
        subtask.id === subtaskId ? { ...subtask, done: !subtask.done } : subtask,
      ),
    });
  },
  updateSubtask(taskId, subtaskId, title) {
    const task = get().tasks.find((item) => item.id === taskId);
    if (!task) return;
    get().updateTask(taskId, {
      subtasks: task.subtasks.map((subtask) =>
        subtask.id === subtaskId ? { ...subtask, title: title.trim() } : subtask,
      ),
    });
  },
  removeSubtask(taskId, subtaskId) {
    const task = get().tasks.find((item) => item.id === taskId);
    if (!task) return;
    get().updateTask(taskId, {
      subtasks: task.subtasks.filter((subtask) => subtask.id !== subtaskId),
    });
  },
  addComment(taskId, body) {
    const task = get().tasks.find((item) => item.id === taskId);
    if (!task || !body.trim()) return;
    get().updateTask(taskId, {
      comments: [
        ...task.comments,
        { id: uid('comment'), body: body.trim(), createdAt: new Date().toISOString() },
      ],
    });
  },
  removeComment(taskId, commentId) {
    const task = get().tasks.find((item) => item.id === taskId);
    if (!task) return;
    get().updateTask(taskId, {
      comments: task.comments.filter((comment) => comment.id !== commentId),
    });
  },
});
