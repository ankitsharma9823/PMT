import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from './index';
import { selectProjectById, selectTaskById } from './selectors';
import { sortByOrder } from '@/lib/order';

/** Reports whether persisted state has finished loading. */
export function useHasHydrated(): boolean {
  return useAppStore((state) => state.hasHydrated);
}

/** Selects one project by id. */
export function useProject(id: string) {
  return useAppStore(selectProjectById(id));
}

/** Selects one task by id. */
export function useTask(id: string) {
  return useAppStore(selectTaskById(id));
}

/** Selects a project's columns in stored order. */
export function useColumnsByProject(projectId: string) {
  const selector = useCallback(
    (state: ReturnType<typeof useAppStore.getState>) =>
      state.columns
        .filter((column) => column.projectId === projectId)
        .sort((a, b) => a.order - b.order),
    [projectId],
  );
  return useAppStore(useShallow(selector));
}

/** Selects a project's non-archived tasks. */
export function useTasksByProject(projectId: string) {
  const selector = useCallback(
    (state: ReturnType<typeof useAppStore.getState>) =>
      sortByOrder(state.tasks.filter((task) => task.projectId === projectId && !task.archived)),
    [projectId],
  );
  return useAppStore(useShallow(selector));
}

/** Selects labels belonging to a project. */
export function useLabelsByProject(projectId: string) {
  const selector = useCallback(
    (state: ReturnType<typeof useAppStore.getState>) =>
      state.labels.filter((label) => label.projectId === projectId),
    [projectId],
  );
  return useAppStore(useShallow(selector));
}
