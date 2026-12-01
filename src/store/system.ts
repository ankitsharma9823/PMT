import type { StateCreator } from 'zustand';
import { createSeedState } from '@/lib/seed';
import { parseState } from '@/lib/schema';
import type { AppState, SystemActions } from './types';

/** Hydration, import, and demo-reset actions. */
export const createSystemSlice: StateCreator<AppState, [], [], SystemActions> = (set) => ({
  hasHydrated: false,
  setHasHydrated(value) {
    set({ hasHydrated: value });
  },
  replaceState(state) {
    set({ ...state });
  },
  importState(input) {
    const parsed = parseState(input);
    if (!parsed) return false;
    set({ ...parsed });
    return true;
  },
  resetToDemo() {
    set({ ...createSeedState() });
  },
});
