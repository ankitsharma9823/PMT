import { createSeedState } from '@/lib/seed';
import { parseState } from '@/lib/schema';
import { CURRENT_SCHEMA_VERSION, migrate } from '@/lib/migrate';
import { clearRawState, readRawState, STORAGE_KEY, writeRawState } from '@/lib/storage';
import { moveTaskInList, reorderByIds, sortByOrder } from '@/lib/order';
import { formatDueDate, getDueState, parseDate } from '@/lib/dates';
import { defaultTaskFilter, filterProjects, filterTasks, sortTasks } from '@/lib/filters';
import { getDashboardMetrics, getProjectProgress } from '@/lib/metrics';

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

describe('date helpers', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');

  it('parses valid dates and rejects malformed values', () => {
    expect(parseDate('2026-12-01')).not.toBeNull();
    expect(parseDate('not-a-date')).toBeNull();
    expect(parseDate(undefined)).toBeNull();
  });

  it('classifies overdue, today, week, later, and done dates', () => {
    expect(getDueState('2026-11-30', false, now)).toBe('overdue');
    expect(getDueState('2026-12-01', false, now)).toBe('today');
    expect(getDueState('2026-12-05', false, now)).toBe('week');
    expect(getDueState('2027-01-20', false, now)).toBe('later');
    expect(getDueState('2026-11-30', true, now)).toBe('none');
    expect(getDueState(undefined, false, now)).toBe('none');
  });

  it('formats dates in every configured style', () => {
    expect(formatDueDate(undefined, 'short')).toBe('No due date');
    expect(formatDueDate('2026-12-01', 'iso')).toBe('2026-12-01');
    expect(formatDueDate('2026-12-01', 'short')).toBe('Dec 1');
    expect(formatDueDate('2026-12-02', 'relative', now)).toBe('Tomorrow');
    expect(formatDueDate('2026-11-30', 'relative', now)).toBe('Yesterday');
    expect(formatDueDate('2026-12-20', 'relative', now)).toBe('Dec 20');
  });
});

describe('filters and sorting', () => {
  const seed = createSeedState();
  const doneIds = new Set(['atlas-api-done']);
  const now = new Date('2026-12-01T12:00:00.000Z');

  it('filters projects by status and text', () => {
    expect(filterProjects(seed.projects, 'atlas', 'active')).toHaveLength(1);
    expect(filterProjects(seed.projects, 'planning', 'active')).toHaveLength(1);
    expect(filterProjects(seed.projects, '', 'all')).toHaveLength(3);
    const archived = seed.projects.map((project) =>
      project.id === 'atlas-api' ? { ...project, status: 'archived' as const } : project,
    );
    expect(filterProjects(archived, '', 'archived')).toHaveLength(1);
  });

  it('filters tasks by priority, label, assignee, and search', () => {
    const urgent = filterTasks(
      seed.tasks,
      { ...defaultTaskFilter, priority: 'urgent' },
      doneIds,
      now,
    );
    expect(urgent.length).toBeGreaterThan(0);
    expect(urgent.every((task) => task.priority === 'urgent')).toBe(true);
    const labeled = filterTasks(
      seed.tasks,
      { ...defaultTaskFilter, labelId: 'label-atlas-bug' },
      doneIds,
      now,
    );
    expect(labeled.every((task) => task.labelIds.includes('label-atlas-bug'))).toBe(true);
    const assigned = filterTasks(
      seed.tasks,
      { ...defaultTaskFilter, assignee: 'Alex' },
      doneIds,
      now,
    );
    expect(assigned.every((task) => task.assignee === 'Alex')).toBe(true);
    const searched = filterTasks(
      seed.tasks,
      { ...defaultTaskFilter, search: 'billing' },
      doneIds,
      now,
    );
    expect(searched.some((task) => task.title.includes('billing'))).toBe(true);
  });

  it('filters due dates and archived tasks', () => {
    const overdue = filterTasks(seed.tasks, { ...defaultTaskFilter, due: 'overdue' }, doneIds, now);
    expect(overdue.every((task) => task.dueDate && task.dueDate < '2026-12-01')).toBe(true);
    const week = filterTasks(seed.tasks, { ...defaultTaskFilter, due: 'week' }, doneIds, now);
    expect(week.length).toBeGreaterThan(0);
    const none = filterTasks(seed.tasks, { ...defaultTaskFilter, due: 'none' }, doneIds, now);
    expect(none.length).toBeGreaterThan(0);
    expect(none.every((task) => !task.dueDate)).toBe(true);
    const archived = seed.tasks.map((task) => ({ ...task, archived: true }));
    expect(filterTasks(archived, defaultTaskFilter, doneIds, now)).toHaveLength(0);
    expect(
      filterTasks(archived, { ...defaultTaskFilter, includeArchived: true }, doneIds, now),
    ).toHaveLength(archived.length);
  });

  it('sorts tasks by title, due date, priority, and stored order', () => {
    const sample = seed.tasks.filter((task) => task.projectId === 'atlas-api').slice(0, 5);
    const byTitle = sortTasks(sample, 'title', doneIds);
    expect(byTitle[0]?.title.localeCompare(byTitle[1]?.title ?? '')).toBeLessThanOrEqual(0);
    const byPriority = sortTasks(sample, 'priority', doneIds);
    expect(byPriority[0]?.priority).toBe('urgent');
    const byDue = sortTasks(sample, 'due', new Set<string>());
    expect(byDue.at(-1)?.dueDate).toBeUndefined();
    const byOrder = sortTasks(sample, 'order', doneIds);
    expect(byOrder[0]?.order).toBeLessThanOrEqual(byOrder[1]?.order ?? 0);
  });
});

describe('metrics', () => {
  it('computes project completion and handles an empty project', () => {
    const seed = createSeedState();
    const progress = getProjectProgress('atlas-api', seed.tasks, seed.columns);
    expect(progress.total).toBeGreaterThan(0);
    expect(progress.done).toBeGreaterThan(0);
    expect(progress.percent).toBeGreaterThan(0);
    expect(progress.percent).toBeLessThanOrEqual(100);
    expect(getProjectProgress('unknown', seed.tasks, seed.columns)).toEqual({
      total: 0,
      done: 0,
      percent: 0,
    });
  });

  it('computes dashboard counts from active tasks', () => {
    const seed = createSeedState();
    const metrics = getDashboardMetrics(
      seed.tasks,
      seed.columns,
      new Date('2026-12-01T12:00:00.000Z'),
    );
    expect(metrics.open).toBeGreaterThan(0);
    expect(metrics.dueThisWeek).toBeGreaterThan(0);
    expect(metrics.overdue).toBeGreaterThan(0);
    expect(metrics.completed).toBeGreaterThan(0);
  });
});
