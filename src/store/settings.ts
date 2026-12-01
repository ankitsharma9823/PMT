import type { StateCreator } from 'zustand';
import type { AppState, SettingsActions } from './types';

/** Preference update actions. */
export const createSettingsSlice: StateCreator<AppState, [], [], SettingsActions> = (set) => ({
  updateSettings(patch) {
    set((state) => ({ settings: { ...state.settings, ...patch } }));
  },
});
