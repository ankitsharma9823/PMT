import { differenceInCalendarDays, format, isValid, parseISO, startOfDay } from 'date-fns';
import type { DateFormat } from '@/types';

export type DueState = 'none' | 'overdue' | 'today' | 'week' | 'later';

/** Parses an ISO date string without throwing on malformed values. */
export function parseDate(value: string | undefined): Date | null {
  if (!value) return null;
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

/** Classifies a due date relative to today for text and token selection. */
export function getDueState(
  dueDate: string | undefined,
  done: boolean,
  now = new Date(),
): DueState {
  const due = parseDate(dueDate);
  if (!due || done) return 'none';
  const days = differenceInCalendarDays(startOfDay(due), startOfDay(now));
  if (days < 0) return 'overdue';
  if (days === 0) return 'today';
  if (days <= 7) return 'week';
  return 'later';
}

/** Formats a due date according to the user's preferred style. */
export function formatDueDate(
  dueDate: string | undefined,
  dateFormat: DateFormat,
  now = new Date(),
): string {
  const due = parseDate(dueDate);
  if (!due) return 'No due date';
  if (dateFormat === 'iso') return format(due, 'yyyy-MM-dd');
  if (dateFormat === 'short') return format(due, 'MMM d');
  const days = differenceInCalendarDays(startOfDay(due), startOfDay(now));
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return format(due, 'MMM d');
}
