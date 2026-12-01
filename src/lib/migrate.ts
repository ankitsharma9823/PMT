import type { PersistedState } from '@/types';
import { createSeedState } from './seed';
import { parseState } from './schema';

export const CURRENT_SCHEMA_VERSION = 1;

type LegacyData = Record<string, unknown>;

const migrations: Record<number, (data: LegacyData) => LegacyData> = {
  0: (data) => ({
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    settings: data.settings ?? { theme: 'system', density: 'comfortable', dateFormat: 'short' },
  }),
};

/** Normalizes persisted data to the current schema, falling back to seed data. */
export function migrate(raw: unknown, fromVersion = 0): PersistedState {
  let data: LegacyData =
    raw !== null && typeof raw === 'object' && !Array.isArray(raw)
      ? { ...(raw as LegacyData) }
      : {};
  let version = Number.isFinite(fromVersion) ? Math.max(0, Math.floor(fromVersion)) : 0;

  while (version < CURRENT_SCHEMA_VERSION) {
    const step = migrations[version];
    data = step ? step(data) : { ...data, schemaVersion: version + 1 };
    version += 1;
  }

  const candidate = { ...data, schemaVersion: CURRENT_SCHEMA_VERSION };
  return parseState(candidate) ?? createSeedState();
}
