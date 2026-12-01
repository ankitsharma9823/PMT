import type { StateCreator } from 'zustand';
import { uid } from '@/lib/utils';
import type { AppState, LabelActions } from './types';

/** Project label management actions. */
export const createLabelsSlice: StateCreator<AppState, [], [], LabelActions> = (set, get) => ({
  createLabel(projectId, name, color) {
    const project = get().projects.find((item) => item.id === projectId);
    if (!project || !name.trim()) return null;
    const label = { id: uid('label'), projectId, name: name.trim(), color };
    set((state) => ({ labels: [...state.labels, label] }));
    return label;
  },
  updateLabel(id, patch) {
    set((state) => ({
      labels: state.labels.map((label) => (label.id === id ? { ...label, ...patch } : label)),
    }));
  },
  deleteLabel(id) {
    set((state) => ({
      labels: state.labels.filter((label) => label.id !== id),
      tasks: state.tasks.map((task) =>
        task.labelIds.includes(id)
          ? { ...task, labelIds: task.labelIds.filter((labelId) => labelId !== id) }
          : task,
      ),
    }));
  },
});
