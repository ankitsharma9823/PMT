'use client';

import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Column, DateFormat, Label, Task } from '@/types';
import { Button } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { QuickAddTask } from './QuickAddTask';
import { TaskCard } from './TaskCard';
import { cn } from '@/lib/utils';

export interface BoardColumnProps {
  column: Column;
  tasks: Task[];
  labels: Label[];
  doneColumnIds: Set<string>;
  dateFormat: DateFormat;
  onAddTask: (title: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenTask: (taskId: string) => void;
}

/** Sortable kanban column with WIP indicator and quick-add control. */
export function BoardColumn({
  column,
  tasks,
  labels,
  doneColumnIds,
  dateFormat,
  onAddTask,
  onEdit,
  onDelete,
  onOpenTask,
}: BoardColumnProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
  });
  const atLimit = column.wipLimit !== undefined && tasks.length >= column.wipLimit;

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-label={`${column.title} column`}
      className={cn(
        'flex max-h-full w-[82vw] shrink-0 snap-start flex-col rounded-panel border border-border bg-surface-alt p-2 sm:w-72',
        isDragging && 'opacity-70 shadow-overlay',
      )}
    >
      <header className="mb-2 flex items-center gap-1 px-1">
        <button
          type="button"
          aria-label={`Drag ${column.title} column`}
          className="cursor-grab rounded p-1 text-muted hover:bg-surface hover:text-text active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical aria-hidden="true" className="size-4" />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-xs font-bold uppercase tracking-[0.08em] text-text">
          {column.title}
        </h2>
        <span className="text-xs font-semibold text-muted">{tasks.length}</span>
        <Dropdown
          label={`Actions for ${column.title} column`}
          items={[
            { label: 'Rename / WIP limit', icon: <Pencil className="size-4" />, onSelect: onEdit },
            {
              label: 'Delete column',
              icon: <Trash2 className="size-4" />,
              tone: 'danger',
              onSelect: onDelete,
            },
          ]}
        />
      </header>
      {atLimit && (
        <p className="mb-2 rounded border border-warning/40 bg-surface px-2 py-1 text-[11px] font-semibold text-warning">
          ! WIP limit reached {tasks.length}/{column.wipLimit}
        </p>
      )}
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto p-0.5">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              labels={labels}
              done={doneColumnIds.has(task.columnId)}
              dateFormat={dateFormat}
              onOpen={onOpenTask}
            />
          ))}
          {tasks.length === 0 && (
            <p className="rounded-card border border-dashed border-border px-3 py-4 text-center text-xs text-muted">
              Drop a task here or add one below.
            </p>
          )}
        </div>
      </SortableContext>
      <div className="pt-2">
        <QuickAddTask columnTitle={column.title} onAdd={onAddTask} />
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-1 hidden text-muted sm:inline-flex"
        onClick={onEdit}
      >
        <Plus aria-hidden="true" className="size-3.5" />
        Column settings
      </Button>
    </section>
  );
}
