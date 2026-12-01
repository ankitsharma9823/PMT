export type ThemeMode = 'light' | 'dark' | 'system';
export type Density = 'comfortable' | 'compact';
export type DateFormat = 'iso' | 'short' | 'relative';
export type ProjectStatus = 'active' | 'archived';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  status: ProjectStatus;
  dueDate?: string;
  columnOrder: string[];
  createdAt: string;
}

export interface Column {
  id: string;
  projectId: string;
  title: string;
  wipLimit?: number;
  order: number;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Comment {
  id: string;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  columnId: string;
  title: string;
  description: string;
  priority: Priority;
  assignee?: string;
  labelIds: string[];
  dueDate?: string;
  subtasks: Subtask[];
  comments: Comment[];
  order: number;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Label {
  id: string;
  projectId: string;
  name: string;
  color: string;
}

export interface Settings {
  theme: ThemeMode;
  density: Density;
  dateFormat: DateFormat;
}

export interface PersistedState {
  projects: Project[];
  columns: Column[];
  tasks: Task[];
  labels: Label[];
  settings: Settings;
  schemaVersion: number;
}

export interface TaskFilter {
  search: string;
  priority: Priority | 'all';
  labelId: string | 'all';
  assignee: string | 'all';
  due: 'all' | 'overdue' | 'week' | 'none';
  includeArchived: boolean;
}

export interface UndoEntry {
  message: string;
  restore: () => void;
}
