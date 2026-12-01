import { z } from 'zod';
import type { PersistedState } from '@/types';

export const projectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  color: z.string().min(1),
  status: z.enum(['active', 'archived']),
  dueDate: z.string().optional(),
  columnOrder: z.array(z.string()),
  createdAt: z.string(),
});

export const columnSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  title: z.string().min(1),
  wipLimit: z.number().int().positive().optional(),
  order: z.number().int().nonnegative(),
});

export const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  done: z.boolean(),
});

export const commentSchema = z.object({
  id: z.string().min(1),
  body: z.string(),
  createdAt: z.string(),
});

export const taskSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  columnId: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  assignee: z.string().optional(),
  labelIds: z.array(z.string()),
  dueDate: z.string().optional(),
  subtasks: z.array(subtaskSchema),
  comments: z.array(commentSchema),
  order: z.number().int().nonnegative(),
  archived: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const labelSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  name: z.string().min(1),
  color: z.string().min(1),
});

export const settingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  density: z.enum(['comfortable', 'compact']),
  dateFormat: z.enum(['iso', 'short', 'relative']),
});

export const persistedStateSchema = z.object({
  projects: z.array(projectSchema),
  columns: z.array(columnSchema),
  tasks: z.array(taskSchema),
  labels: z.array(labelSchema),
  settings: settingsSchema,
  schemaVersion: z.number().int().positive(),
});

/** Strictly validates imported or restored state; returns null for invalid data. */
export function parseState(input: unknown): PersistedState | null {
  const result = persistedStateSchema.safeParse(input);
  return result.success ? result.data : null;
}
