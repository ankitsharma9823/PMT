'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MessageSquare, CheckSquare } from 'lucide-react';
import type { DateFormat, Label, Task } from '@/types';
import { formatDueDate, getDueState } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { PriorityBadge } from '@/features/tasks/TaskBadges';

export interface TaskCardProps {
  task: Task;
  labels: Label[];
  done: boolean;
  dateFormat: DateFormat;
  onOpen: (taskId: string) => void;
}

/** Sortable kanban card with compact status, priority, and progress cues. */
export function TaskCard({ task, labels, done, dateFormat, onOpen }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', columnId: task.columnId },
  });
  const dueState = getDueState(task.dueDate, done);
  const completed = task.subtasks.filter((subtask) => subtask.done).length;

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'surface-card group p-3',
        isDragging && 'z-20 opacity-70 shadow-overlay',
        dueState === 'overdue' && 'border-danger/60',
      )}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          aria-label={`Drag ${task.title}`}
          className="-ml-1 cursor-grab rounded p-1 text-muted hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical aria-hidden="true" className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onOpen(task.id)}
          className="min-w-0 flex-1 text-left text-sm font-semibold leading-snug text-text hover:text-accent hover:underline"
        >
          {task.title}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-5">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span
            className={cn(
              'text-[11px] font-medium',
              dueState === 'overdue' ? 'text-danger' : 'text-muted',
            )}
            title={`Due ${task.dueDate}`}
          >
            {dueState === 'overdue' ? '! ' : '· '}
            {formatDueDate(task.dueDate, dateFormat)}
          </span>
        )}
      </div>
      {task.labelIds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 pl-5">
          {task.labelIds.map((id) => {
            const label = labels.find((item) => item.id === id);
            if (!label) return null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-medium text-muted"
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: label.color }}
                />
                {label.name}
              </span>
            );
          })}
        </div>
      )}
      <div className="mt-3 flex items-center gap-3 pl-5 text-[11px] text-muted">
        {task.subtasks.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <CheckSquare aria-hidden="true" className="size-3" />
            {completed}/{task.subtasks.length}
          </span>
        )}
        {task.comments.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <MessageSquare aria-hidden="true" className="size-3" />
            {task.comments.length}
          </span>
        )}
        {task.assignee && <span className="ml-auto truncate">{task.assignee}</span>}
      </div>
    </article>
  );
}
