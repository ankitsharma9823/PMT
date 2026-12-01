export const STORAGE_KEY = 'taskboard-storage-v1';

export interface SafeStorage {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => void;
  removeItem: (name: string) => void;
}

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Returns a storage adapter that never throws on blocked or unavailable localStorage. */
export function createSafeStorage(): SafeStorage {
  return {
    getItem(name) {
      try {
        return storage()?.getItem(name) ?? null;
      } catch {
        return null;
      }
    },
    setItem(name, value) {
      try {
        storage()?.setItem(name, value);
      } catch {
        return;
      }
    },
    removeItem(name) {
      try {
        storage()?.removeItem(name);
      } catch {
        return;
      }
    },
  };
}

/** Reads and parses raw persisted state, returning null when storage is unusable. */
export function readRawState(name = STORAGE_KEY): unknown {
  try {
    const value = createSafeStorage().getItem(name);
    return value === null ? null : (JSON.parse(value) as unknown);
  } catch {
    return null;
  }
}

/** Serializes state to storage, ignoring quota or privacy-mode failures. */
export function writeRawState(state: unknown, name = STORAGE_KEY): void {
  try {
    createSafeStorage().setItem(name, JSON.stringify(state));
  } catch {
    return;
  }
}

/** Removes saved state, ignoring storage failures. */
export function clearRawState(name = STORAGE_KEY): void {
  createSafeStorage().removeItem(name);
}
