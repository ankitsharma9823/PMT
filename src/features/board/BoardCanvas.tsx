'use client';

import { DndContext, closestCorners } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import type { Column, DateFormat, Label, Task } from '@/types';
import { Button } from '@/components/ui/Button';
import { BoardColumn } from './BoardColumn';
import { useBoardDnd } from './useBoardDnd';

export interface BoardCanvasProps {
  columns: Column[];
  tasks: Task[];
  labels: Label[];
  doneColumnIds: Set<string>;
  dateFormat: DateFormat;
  onAddTask: (columnId: string, title: string) => void;
  onEditColumn: (column: Column) => void;
  onDeleteColumn: (column: Column) => void;
  onOpenTask: (taskId: string) => void;
  onAddColumn: () => void;
  onReorderColumns: (orderedIds: string[]) => void;
  onMoveTask: (taskId: string, columnId: string, index: number) => void;
}

/** Responsive drag-and-drop canvas for board columns and task cards. */
export function BoardCanvas({
  columns,
  tasks,
  labels,
  doneColumnIds,
  dateFormat,
  onAddTask,
  onEditColumn,
  onDeleteColumn,
  onOpenTask,
  onAddColumn,
  onReorderColumns,
  onMoveTask,
}: BoardCanvasProps) {
  const { sensors, announcement, tasksByColumn, handleDragStart, handleDragEnd, handleDragCancel } =
    useBoardDnd({ columns, tasks, onReorderColumns, onMoveTask });

  return (
    <div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={columns.map((column) => column.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3">
            {columns.map((column) => (
              <BoardColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn.get(column.id) ?? []}
                labels={labels}
                doneColumnIds={doneColumnIds}
                dateFormat={dateFormat}
                onAddTask={(title) => onAddTask(column.id, title)}
                onEdit={() => onEditColumn(column)}
                onDelete={() => onDeleteColumn(column)}
                onOpenTask={onOpenTask}
              />
            ))}
            <Button
              variant="secondary"
              className="h-11 w-40 shrink-0 snap-start"
              onClick={onAddColumn}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add column
            </Button>
          </div>
        </SortableContext>
      </DndContext>
      <p aria-live="assertive" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
