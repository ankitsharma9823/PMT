import { renderHook } from '@testing-library/react';
import { createSeedState } from '@/lib/seed';
import { useAppStore } from '@/store';
import {
  useColumnsByProject,
  useHasHydrated,
  useLabelsByProject,
  useProject,
  useTask,
  useTasksByProject,
} from '@/store/hooks';
import {
  selectColumns,
  selectLabels,
  selectProjects,
  selectSchemaVersion,
  selectSettings,
  selectTasks,
} from '@/store/selectors';

describe('store actions', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState(createSeedState());
  });

  it('creates a project with four default columns', () => {
    const project = useAppStore.getState().createProject({
      name: 'Mobile app',
      description: 'Offline-first companion app',
      color: '#A4471F',
    });
    const state = useAppStore.getState();
    expect(project.columnOrder).toHaveLength(4);
    expect(state.columns.filter((column) => column.projectId === project.id)).toHaveLength(4);
  });

  it('archives and deletes a project with its related data', () => {
    const state = useAppStore.getState();
    state.setProjectStatus('atlas-api', 'archived');
    expect(useAppStore.getState().projects.find((p) => p.id === 'atlas-api')?.status).toBe(
      'archived',
    );
    useAppStore.getState().deleteProject('atlas-api');
    const after = useAppStore.getState();
    expect(after.tasks.some((task) => task.projectId === 'atlas-api')).toBe(false);
    expect(after.columns.some((column) => column.projectId === 'atlas-api')).toBe(false);
    expect(after.labels.some((label) => label.projectId === 'atlas-api')).toBe(false);
  });

  it('reorders columns and moves tasks when a column is deleted', () => {
    const store = useAppStore.getState();
    store.reorderColumns('atlas-api', [
      'atlas-api-review',
      'atlas-api-todo',
      'atlas-api-done',
      'atlas-api-progress',
    ]);
    expect(useAppStore.getState().projects[0]?.columnOrder[0]).toBe('atlas-api-review');
    const moved = useAppStore
      .getState()
      .tasks.filter((task) => task.columnId === 'atlas-api-todo').length;
    useAppStore.getState().deleteColumn('atlas-api-todo');
    const after = useAppStore.getState();
    expect(after.columns.some((column) => column.id === 'atlas-api-todo')).toBe(false);
    expect(after.tasks.filter((task) => task.columnId === 'atlas-api-todo')).toHaveLength(0);
    expect(after.tasks.some((task) => task.columnId === 'atlas-api-progress')).toBe(true);
    expect(moved).toBeGreaterThan(0);
  });

  it('creates, updates, moves, duplicates, archives, deletes, and restores tasks', () => {
    const created = useAppStore.getState().createTask({
      projectId: 'atlas-api',
      columnId: 'atlas-api-todo',
      title: 'Add audit log filters',
      priority: 'high',
    });
    expect(created).not.toBeNull();
    expect(
      useAppStore.getState().createTask({
        projectId: 'atlas-api',
        columnId: 'missing-column',
        title: 'Invalid',
      }),
    ).toBeNull();
    if (!created) return;

    useAppStore.getState().updateTask(created.id, { title: 'Add audit log date filter' });
    useAppStore.getState().moveTask(created.id, 'atlas-api-done', 0);
    const task = useAppStore.getState().tasks.find((item) => item.id === created.id);
    expect(task?.columnId).toBe('atlas-api-done');
    expect(task?.order).toBe(0);

    const copy = useAppStore.getState().duplicateTask(created.id);
    expect(copy?.title).toBe('Add audit log date filter (copy)');

    useAppStore.getState().archiveTask(created.id, true);
    expect(useAppStore.getState().tasks.find((item) => item.id === created.id)?.archived).toBe(
      true,
    );

    useAppStore.getState().deleteTask(created.id);
    expect(useAppStore.getState().tasks.some((item) => item.id === created.id)).toBe(false);
    if (task) {
      useAppStore.getState().restoreTask(task);
      expect(useAppStore.getState().tasks.some((item) => item.id === created.id)).toBe(true);
    }
  });

  it('manages subtasks and comments', () => {
    useAppStore.getState().addSubtask('task-atlas-01', 'Add dashboard alert');
    let task = useAppStore.getState().tasks.find((item) => item.id === 'task-atlas-01');
    const subtask = task?.subtasks.at(-1);
    expect(subtask?.title).toBe('Add dashboard alert');
    if (!subtask) return;

    useAppStore.getState().toggleSubtask('task-atlas-01', subtask.id);
    expect(
      useAppStore
        .getState()
        .tasks.find((item) => item.id === 'task-atlas-01')
        ?.subtasks.find((item) => item.id === subtask.id)?.done,
    ).toBe(true);
    useAppStore.getState().updateSubtask('task-atlas-01', subtask.id, 'Add queue alert');
    useAppStore.getState().addComment('task-atlas-01', 'Ready for review.');
    expect(
      useAppStore.getState().tasks.find((item) => item.id === 'task-atlas-01')?.comments.length,
    ).toBe(2);
    useAppStore.getState().removeComment('task-atlas-01', 'task-atlas-01-comment-1');
    useAppStore.getState().removeSubtask('task-atlas-01', subtask.id);
    task = useAppStore.getState().tasks.find((item) => item.id === 'task-atlas-01');
    expect(task?.subtasks.some((item) => item.id === subtask.id)).toBe(false);
  });

  it('manages labels and removes references on delete', () => {
    const label = useAppStore.getState().createLabel('atlas-api', 'Observability', '#265D81');
    expect(label).not.toBeNull();
    if (!label) return;
    useAppStore.getState().updateTask('task-atlas-01', { labelIds: [label.id] });
    useAppStore.getState().updateLabel(label.id, { name: 'Telemetry' });
    expect(useAppStore.getState().labels.find((item) => item.id === label.id)?.name).toBe(
      'Telemetry',
    );
    useAppStore.getState().deleteLabel(label.id);
    expect(
      useAppStore.getState().tasks.find((item) => item.id === 'task-atlas-01')?.labelIds,
    ).toEqual([]);
  });

  it('updates settings and validates imports', () => {
    useAppStore.getState().updateSettings({ theme: 'dark', density: 'compact' });
    expect(useAppStore.getState().settings.theme).toBe('dark');
    expect(useAppStore.getState().importState({ projects: [] })).toBe(false);
    expect(useAppStore.getState().importState(createSeedState())).toBe(true);
    expect(useAppStore.getState().settings.density).toBe('comfortable');
    useAppStore.getState().resetToDemo();
    expect(useAppStore.getState().projects).toHaveLength(3);
  });

  it('creates and edits columns', () => {
    const column = useAppStore.getState().createColumn('atlas-api', 'QA', 2);
    expect(column?.wipLimit).toBe(2);
    expect(useAppStore.getState().createColumn('missing', 'QA')).toBeNull();
    if (!column) return;
    useAppStore.getState().updateColumn(column.id, { title: 'QA review', wipLimit: 5 });
    expect(useAppStore.getState().columns.find((item) => item.id === column.id)?.title).toBe(
      'QA review',
    );
    expect(useAppStore.getState().columns.find((item) => item.id === column.id)?.wipLimit).toBe(5);
  });

  it('updates projects and replaces state', () => {
    useAppStore.getState().updateProject('atlas-api', { name: 'Atlas API v2' });
    expect(useAppStore.getState().projects[0]?.name).toBe('Atlas API v2');
    useAppStore.getState().setHasHydrated(true);
    expect(useAppStore.getState().hasHydrated).toBe(true);
    const seed = createSeedState();
    useAppStore.getState().replaceState(seed);
    expect(useAppStore.getState().projects[0]?.name).toBe('Atlas API');
  });

  it('exposes stable selectors and hooks', () => {
    const state = useAppStore.getState();
    expect(selectProjects(state)).toHaveLength(3);
    expect(selectColumns(state)).toHaveLength(12);
    expect(selectTasks(state).length).toBeGreaterThanOrEqual(35);
    expect(selectLabels(state)).toHaveLength(11);
    expect(selectSettings(state).theme).toBe('system');
    expect(selectSchemaVersion(state)).toBe(1);

    expect(renderHook(() => useHasHydrated()).result.current).toBeTypeOf('boolean');
    expect(renderHook(() => useProject('atlas-api')).result.current?.name).toBe('Atlas API');
    expect(renderHook(() => useTask('task-atlas-01')).result.current?.title).toBe(
      'Fix billing retry storm',
    );
    expect(renderHook(() => useColumnsByProject('atlas-api')).result.current).toHaveLength(4);
    expect(renderHook(() => useTasksByProject('atlas-api')).result.current.length).toBeGreaterThan(
      0,
    );
    expect(renderHook(() => useLabelsByProject('atlas-api')).result.current).toHaveLength(4);
  });
});
