import { createSeedState } from '@/lib/seed';
import { parseState } from '@/lib/schema';
import { CURRENT_SCHEMA_VERSION, migrate } from '@/lib/migrate';
import { clearRawState, readRawState, STORAGE_KEY, writeRawState } from '@/lib/storage';
import { moveTaskInList, reorderByIds, sortByOrder } from '@/lib/order';

describe('seed and migration', () => {
  beforeEach(() => localStorage.clear());

  it('creates three projects and at least 35 tasks', () => {
    const seed = createSeedState();
    expect(seed.projects).toHaveLength(3);
    expect(seed.columns).toHaveLength(12);
    expect(seed.tasks.length).toBeGreaterThanOrEqual(35);
    expect(seed.tasks.some((task) => task.dueDate === '2026-11-28')).toBe(true);
  });

  it('returns independent copies', () => {
    const first = createSeedState();
    const second = createSeedState();
    if (first.tasks[0]) first.tasks[0].title = 'Changed';
    expect(second.tasks[0]?.title).not.toBe('Changed');
  });

  it('falls back to seed for empty or invalid data', () => {
    expect(migrate(null).projects).toHaveLength(3);
    expect(migrate({ projects: 'broken' }).tasks.length).toBeGreaterThanOrEqual(35);
  });

  it('migrates version-zero data by adding settings and schema version', () => {
    const seed = createSeedState();
    const legacy: Record<string, unknown> = {
      projects: seed.projects,
      columns: seed.columns,
      tasks: seed.tasks,
      labels: seed.labels,
    };
    const migrated = migrate(legacy, 0);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.settings.theme).toBe('system');
    expect(migrated.projects).toHaveLength(3);
  });

  it('rejects malformed imports', () => {
    expect(parseState({ projects: [] })).toBeNull();
    expect(parseState(createSeedState())).not.toBeNull();
  });
});

describe('safe storage', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips JSON state', () => {
    writeRawState({ value: 1 });
    expect(readRawState()).toEqual({ value: 1 });
  });

  it('returns null for corrupted JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(readRawState()).toBeNull();
  });

  it('survives storage exceptions', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readRawState()).toBeNull();
    expect(() => writeRawState({ value: 1 })).not.toThrow();
    expect(() => clearRawState()).not.toThrow();
    getItem.mockRestore();
    setItem.mockRestore();
  });
});

describe('order helpers', () => {
  const tasks = createSeedState().tasks;

  it('sorts by order with a stable id tiebreaker', () => {
    const sorted = sortByOrder(tasks);
    expect(sorted[0]?.order).toBeLessThanOrEqual(sorted[1]?.order ?? 0);
  });

  it('reorders items by id and keeps unknown items', () => {
    const reordered = reorderByIds(tasks.slice(0, 3), ['task-atlas-03', 'task-atlas-01']);
    expect(reordered.map((task) => task.id)).toEqual([
      'task-atlas-03',
      'task-atlas-01',
      'task-atlas-02',
    ]);
  });

  it('moves a task into a column and normalizes order', () => {
    const moved = moveTaskInList(
      tasks,
      'task-atlas-01',
      'atlas-api-done',
      0,
      '2026-12-01T12:00:00.000Z',
    );
    const task = moved.find((item) => item.id === 'task-atlas-01');
    expect(task?.columnId).toBe('atlas-api-done');
    expect(task?.order).toBe(0);
    const doneOrders = moved
      .filter((item) => item.columnId === 'atlas-api-done')
      .map((item) => item.order)
      .sort((a, b) => a - b);
    expect(doneOrders).toEqual(doneOrders.map((_, index) => index));
  });
});
