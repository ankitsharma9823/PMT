import type { StateCreator } from 'zustand';
import type { Column, Project } from '@/types';
import { uid } from '@/lib/utils';
import type { AppState, ProjectActions } from './types';

const defaultTitles = ['To do', 'In progress', 'Review', 'Done'];

/** Project lifecycle actions, including default column creation. */
export const createProjectsSlice: StateCreator<AppState, [], [], ProjectActions> = (set) => ({
  createProject(input) {
    const id = uid('project');
    const columnOrder = defaultTitles.map(() => uid('col'));
    const project: Project = {
      id,
      name: input.name.trim(),
      description: input.description.trim(),
      color: input.color,
      status: 'active',
      ...(input.dueDate ? { dueDate: input.dueDate } : {}),
      columnOrder,
      createdAt: new Date().toISOString(),
    };
    const columns: Column[] = columnOrder.map((columnId, order) => ({
      id: columnId,
      projectId: id,
      title: defaultTitles[order] ?? `Column ${order + 1}`,
      order,
    }));
    set((state) => ({
      projects: [...state.projects, project],
      columns: [...state.columns, ...columns],
    }));
    return project;
  },
  updateProject(id, patch) {
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === id ? { ...project, ...patch } : project,
      ),
    }));
  },
  setProjectStatus(id, status) {
    set((state) => ({
      projects: state.projects.map((project) =>
        project.id === id ? { ...project, status } : project,
      ),
    }));
  },
  deleteProject(id) {
    set((state) => ({
      projects: state.projects.filter((project) => project.id !== id),
      columns: state.columns.filter((column) => column.projectId !== id),
      tasks: state.tasks.filter((task) => task.projectId !== id),
      labels: state.labels.filter((label) => label.projectId !== id),
    }));
  },
});
