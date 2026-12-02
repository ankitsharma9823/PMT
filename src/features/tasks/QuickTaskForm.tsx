'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Column, Priority } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';

const schema = z.object({
  title: z.string().trim().min(2, 'Use at least 2 characters'),
  columnId: z.string().min(1, 'Choose a column'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
});

type FormValues = z.infer<typeof schema>;

export interface QuickTaskFormProps {
  open: boolean;
  columns: Column[];
  onClose: () => void;
  onSubmit: (values: FormValues) => void;
}

/** Fast task creation from a project header. */
export function QuickTaskForm({ open, columns, onClose, onSubmit }: QuickTaskFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', columnId: '', priority: 'medium' as Priority },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({ title: '', columnId: columns[0]?.id ?? '', priority: 'medium' });
  }, [open, columns, form]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New task"
      description="Add the essentials now; full details open in the task drawer."
      size="sm"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            form="quick-task-form"
            type="submit"
            disabled={columns.length === 0}
          >
            Add task
          </Button>
        </>
      }
    >
      <form id="quick-task-form" className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <Input
          label="Title"
          autoFocus
          error={form.formState.errors.title?.message}
          {...form.register('title')}
        />
        <Select
          label="Column"
          error={form.formState.errors.columnId?.message}
          {...form.register('columnId')}
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.title}
            </option>
          ))}
        </Select>
        <Select label="Priority" {...form.register('priority')}>
          <option value="low">◆ Low</option>
          <option value="medium">◆◆ Medium</option>
          <option value="high">▲ High</option>
          <option value="urgent">!! Urgent</option>
        </Select>
      </form>
    </Modal>
  );
}
