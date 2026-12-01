import type {
  Column,
  Label,
  PersistedState,
  Priority,
  Project,
  Settings,
  Subtask,
  Task,
} from '@/types';

export interface ProjectInput {
  name: string;
  description: string;
  color: string;
  dueDate?: string;
}

export interface TaskInput {
  projectId: string;
  columnId: string;
  title: string;
  description?: string;
  priority?: Priority;
  assignee?: string;
  labelIds?: string[];
  dueDate?: string;
  subtasks?: Subtask[];
}

export interface ProjectActions {
  createProject: (input: ProjectInput) => Project;
  updateProject: (id: string, patch: Partial<Omit<Project, 'id' | 'createdAt'>>) => void;
  setProjectStatus: (id: string, status: Project['status']) => void;
  deleteProject: (id: string) => void;
}

export interface ColumnActions {
  createColumn: (projectId: string, title: string, wipLimit?: number) => Column | null;
  updateColumn: (id: string, patch: Partial<Pick<Column, 'title' | 'wipLimit'>>) => void;
  deleteColumn: (id: string) => void;
  reorderColumns: (projectId: string, orderedIds: string[]) => void;
}

export interface TaskActions {
  createTask: (input: TaskInput) => Task | null;
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'projectId' | 'createdAt'>>) => void;
  moveTask: (id: string, columnId: string, index?: number) => void;
  duplicateTask: (id: string) => Task | null;
  archiveTask: (id: string, archived: boolean) => void;
  deleteTask: (id: string) => void;
  restoreTask: (task: Task) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, title: string) => void;
  removeSubtask: (taskId: string, subtaskId: string) => void;
  addComment: (taskId: string, body: string) => void;
  removeComment: (taskId: string, commentId: string) => void;
}

export interface LabelActions {
  createLabel: (projectId: string, name: string, color: string) => Label | null;
  updateLabel: (id: string, patch: Partial<Pick<Label, 'name' | 'color'>>) => void;
  deleteLabel: (id: string) => void;
}

export interface SettingsActions {
  updateSettings: (patch: Partial<Settings>) => void;
}

export interface SystemActions {
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  replaceState: (state: PersistedState) => void;
  importState: (input: unknown) => boolean;
  resetToDemo: () => void;
}

export type AppState = PersistedState &
  ProjectActions &
  ColumnActions &
  TaskActions &
  LabelActions &
  SettingsActions &
  SystemActions;
