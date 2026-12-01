import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CURRENT_SCHEMA_VERSION, migrate } from '@/lib/migrate';
import { createSeedState } from '@/lib/seed';
import { createSafeStorage, STORAGE_KEY } from '@/lib/storage';
import { createColumnsSlice } from './columns';
import { createLabelsSlice } from './labels';
import { createProjectsSlice } from './projects';
import { createSettingsSlice } from './settings';
import { createSystemSlice } from './system';
import { createTasksSlice } from './tasks';
import type { AppState } from './types';

/** Single persisted store composed from domain slices. */
export const useAppStore = create<AppState>()(
  persist(
    (...args) => ({
      ...createSeedState(),
      ...createProjectsSlice(...args),
      ...createColumnsSlice(...args),
      ...createTasksSlice(...args),
      ...createLabelsSlice(...args),
      ...createSettingsSlice(...args),
      ...createSystemSlice(...args),
    }),
    {
      name: STORAGE_KEY,
      version: CURRENT_SCHEMA_VERSION,
      storage: createJSONStorage(() => createSafeStorage()),
      migrate: (persisted, version) => migrate(persisted, version),
      merge: (persisted, current) => ({
        ...current,
        ...migrate(persisted, CURRENT_SCHEMA_VERSION),
      }),
      partialize: (state) => ({
        projects: state.projects,
        columns: state.columns,
        tasks: state.tasks,
        labels: state.labels,
        settings: state.settings,
        schemaVersion: state.schemaVersion,
      }),
      onRehydrateStorage: () => () => {
        useAppStore.setState({ hasHydrated: true });
      },
    },
  ),
);
