'use client';

import { useMemo, useState } from 'react';
import type { Column } from '@/types';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { useAppStore } from '@/store';
import { useColumnsByProject, useLabelsByProject, useTasksByProject } from '@/store/hooks';
import { BoardCanvas } from './BoardCanvas';
import { ColumnForm } from './ColumnForm';

export interface BoardViewProps {
  projectId: string;
  onOpenTask: (taskId: string) => void;
}

/** Board feature container wiring local store actions to the drag-and-drop canvas. */
export function BoardView({ projectId, onOpenTask }: BoardViewProps) {
  const { notify } = useToast();
  const columns = useColumnsByProject(projectId);
  const tasks = useTasksByProject(projectId);
  const labels = useLabelsByProject(projectId);
  const dateFormat = useAppStore((state) => state.settings.dateFormat);
  const createTask = useAppStore((state) => state.createTask);
  const createColumn = useAppStore((state) => state.createColumn);
  const updateColumn = useAppStore((state) => state.updateColumn);
  const deleteColumn = useAppStore((state) => state.deleteColumn);
  const reorderColumns = useAppStore((state) => state.reorderColumns);
  const moveTask = useAppStore((state) => state.moveTask);
  const [columnFormOpen, setColumnFormOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<Column | undefined>(undefined);
  const [deletingColumn, setDeletingColumn] = useState<Column | null>(null);

  const doneColumnIds = useMemo(
    () =>
      new Set(
        columns
          .filter((column) => column.title.toLowerCase() === 'done')
          .map((column) => column.id),
      ),
    [columns],
  );

  return (
    <div>
      <BoardCanvas
        columns={columns}
        tasks={tasks}
        labels={labels}
        doneColumnIds={doneColumnIds}
        dateFormat={dateFormat}
        onAddTask={(columnId, title) => {
          const column = columns.find((item) => item.id === columnId);
          if (!createTask({ projectId, columnId, title })) return;
          notify({ message: `Task added to ${column?.title ?? 'board'}`, tone: 'success' });
        }}
        onEditColumn={(column) => {
          setEditingColumn(column);
          setColumnFormOpen(true);
        }}
        onDeleteColumn={setDeletingColumn}
        onOpenTask={onOpenTask}
        onAddColumn={() => {
          setEditingColumn(undefined);
          setColumnFormOpen(true);
        }}
        onReorderColumns={(orderedIds) => reorderColumns(projectId, orderedIds)}
        onMoveTask={(taskId, columnId, index) => moveTask(taskId, columnId, index)}
      />
      <ColumnForm
        open={columnFormOpen}
        column={editingColumn}
        onClose={() => setColumnFormOpen(false)}
        onSubmit={(values) => {
          if (editingColumn) {
            updateColumn(editingColumn.id, values);
            notify({ message: `${values.title} column updated`, tone: 'success' });
          } else {
            createColumn(projectId, values.title, values.wipLimit);
            notify({ message: `${values.title} column added`, tone: 'success' });
          }
        }}
      />
      <ConfirmDialog
        open={deletingColumn !== null}
        onClose={() => setDeletingColumn(null)}
        onConfirm={() => {
          if (!deletingColumn) return;
          deleteColumn(deletingColumn.id);
          notify({
            message: `${deletingColumn.title} deleted; tasks moved to the first remaining column`,
            tone: 'danger',
          });
        }}
        title="Delete column?"
        description="Its tasks will move to the first remaining column instead of being deleted."
        confirmLabel="Delete column"
        destructive
      />
    </div>
  );
}
