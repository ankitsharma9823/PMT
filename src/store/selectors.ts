import type { AppState } from './types';

/** Selects all projects. */
export const selectProjects = (state: AppState) => state.projects;

/** Selects all columns. */
export const selectColumns = (state: AppState) => state.columns;

/** Selects all tasks. */
export const selectTasks = (state: AppState) => state.tasks;

/** Selects all labels. */
export const selectLabels = (state: AppState) => state.labels;

/** Selects user settings. */
export const selectSettings = (state: AppState) => state.settings;

/** Selects the current schema version. */
export const selectSchemaVersion = (state: AppState) => state.schemaVersion;

/** Selects one project by id. */
export const selectProjectById = (id: string) => (state: AppState) =>
  state.projects.find((project) => project.id === id);

/** Selects one task by id. */
export const selectTaskById = (id: string) => (state: AppState) =>
  state.tasks.find((task) => task.id === id);
