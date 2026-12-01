import type { StateCreator } from 'zustand';
import { uid } from '@/lib/utils';
import type { AppState, ColumnActions } from './types';

/** Column creation, editing, deletion, and ordering actions. */
export const createColumnsSlice: StateCreator<AppState, [], [], ColumnActions> = (set, get) => ({
  createColumn(projectId, title, wipLimit) {
    const project = get().projects.find((item) => item.id === projectId);
    if (!project) return null;
    const column = {
      id: uid('col'),
      projectId,
      title: title.trim() || 'Untitled column',
      order: project.columnOrder.length,
      ...(wipLimit && wipLimit > 0 ? { wipLimit } : {}),
    };
    set((state) => ({
      columns: [...state.columns, column],
      projects: state.projects.map((item) =>
        item.id === projectId ? { ...item, columnOrder: [...item.columnOrder, column.id] } : item,
      ),
    }));
    return column;
  },
  updateColumn(id, patch) {
    set((state) => ({
      columns: state.columns.map((column) => (column.id === id ? { ...column, ...patch } : column)),
    }));
  },
  deleteColumn(id) {
    set((state) => {
      const target = state.columns.find((column) => column.id === id);
      if (!target) return state;
      const fallback = state.columns.find(
        (column) => column.projectId === target.projectId && column.id !== id,
      );
      const fallbackColumn = fallback ?? {
        id: uid('col'),
        projectId: target.projectId,
        title: 'To do',
        order: 0,
      };
      const remaining = state.columns
        .filter((column) => column.id !== id)
        .map((column, index) => ({ ...column, order: index }));
      const columns = fallback === undefined ? [...remaining, fallbackColumn] : remaining;
      let movedCount = state.tasks.filter((task) => task.columnId === id).length;
      const tasks = state.tasks.map((task) =>
        task.projectId === target.projectId && task.columnId === id
          ? { ...task, columnId: fallbackColumn.id, order: movedCount++ }
          : task,
      );
      return {
        columns,
        tasks,
        projects: state.projects.map((project) =>
          project.id === target.projectId
            ? {
                ...project,
                columnOrder: project.columnOrder
                  .filter((columnId) => columnId !== id)
                  .concat(fallback === undefined ? [fallbackColumn.id] : []),
              }
            : project,
        ),
      };
    });
  },
  reorderColumns(projectId, orderedIds) {
    set((state) => ({
      columns: state.columns.map((column) => {
        const index = orderedIds.indexOf(column.id);
        return column.projectId === projectId && index >= 0 ? { ...column, order: index } : column;
      }),
      projects: state.projects.map((project) =>
        project.id === projectId ? { ...project, columnOrder: orderedIds } : project,
      ),
    }));
  },
});
