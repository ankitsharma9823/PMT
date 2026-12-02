'use client';

import { useMemo, useState } from 'react';
import { KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Column, Task } from '@/types';
import { sortByOrder } from '@/lib/order';

interface DragData {
  type: 'column' | 'task';
  columnId: string;
}

function readDragData(value: unknown): DragData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as { type?: unknown; columnId?: unknown };
  if (typeof data.type !== 'string' || typeof data.columnId !== 'string') return null;
  if (data.type !== 'column' && data.type !== 'task') return null;
  return { type: data.type, columnId: data.columnId };
}

export interface UseBoardDndOptions {
  columns: Column[];
  tasks: Task[];
  onReorderColumns: (orderedIds: string[]) => void;
  onMoveTask: (taskId: string, columnId: string, index: number) => void;
}

export interface BoardDnd {
  sensors: ReturnType<typeof useSensors>;
  announcement: string;
  tasksByColumn: Map<string, Task[]>;
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
  handleDragCancel: () => void;
}

/** Wires @dnd-kit sensors to board reorder/move actions with live announcements. */
export function useBoardDnd({
  columns,
  tasks,
  onReorderColumns,
  onMoveTask,
}: UseBoardDndOptions): BoardDnd {
  const [announcement, setAnnouncement] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const tasksByColumn = useMemo(() => {
    const grouped = new Map<string, Task[]>();
    for (const column of columns) grouped.set(column.id, []);
    for (const task of sortByOrder(tasks)) {
      grouped.set(task.columnId, [...(grouped.get(task.columnId) ?? []), task]);
    }
    return grouped;
  }, [columns, tasks]);

  function handleDragStart(event: DragStartEvent) {
    const data = readDragData(event.active.data.current);
    setAnnouncement(`${data?.type === 'column' ? 'Column' : 'Task'} picked up.`);
  }

  function handleDragEnd(event: DragEndEvent) {
    const active = readDragData(event.active.data.current);
    const over = event.over ? readDragData(event.over.data.current) : null;
    if (!active || !over) {
      setAnnouncement('Drag cancelled.');
      return;
    }
    if (active.type === 'column' && over.type === 'column') {
      const ids = columns.map((column) => column.id);
      const from = ids.indexOf(active.columnId);
      const to = ids.indexOf(over.columnId);
      if (from >= 0 && to >= 0 && from !== to) {
        onReorderColumns(arrayMove(ids, from, to));
        setAnnouncement(`${columns[from]?.title} moved to position ${to + 1}.`);
      }
      return;
    }
    if (active.type === 'task') {
      const target = sortByOrder(tasks.filter((task) => task.columnId === over.columnId));
      const overId = String(event.over?.id ?? '');
      const index =
        over.type === 'task' ? target.findIndex((task) => task.id === overId) : target.length;
      onMoveTask(String(event.active.id), over.columnId, Math.max(0, index));
      const title = tasks.find((task) => task.id === String(event.active.id))?.title ?? 'Task';
      const column = columns.find((item) => item.id === over.columnId)?.title ?? 'column';
      setAnnouncement(`${title} moved to ${column}.`);
    }
  }

  function handleDragCancel() {
    setAnnouncement('Drag cancelled.');
  }

  return {
    sensors,
    announcement,
    tasksByColumn,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  };
}
