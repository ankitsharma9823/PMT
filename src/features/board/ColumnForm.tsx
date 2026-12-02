'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Column } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';

const schema = z.object({
  title: z.string().trim().min(1, 'Column name is required'),
  wipLimit: z
    .string()
    .trim()
    .refine((value) => value === '' || (/^\d+$/.test(value) && Number(value) > 0), {
      message: 'Use a positive whole number',
    }),
});

type FormValues = z.infer<typeof schema>;

export interface ColumnFormProps {
  open: boolean;
  column?: Column;
  onClose: () => void;
  onSubmit: (values: { title: string; wipLimit?: number }) => void;
}

/** Create/edit dialog for a board column. */
export function ColumnForm({ open, column, onClose, onSubmit }: ColumnFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', wipLimit: '' },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      title: column?.title ?? '',
      wipLimit: column?.wipLimit ? String(column.wipLimit) : '',
    });
  }, [open, column, form]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={column ? 'Edit column' : 'Add column'}
      size="sm"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" form="column-form" type="submit">
            Save column
          </Button>
        </>
      }
    >
      <form
        id="column-form"
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => {
          onSubmit({
            title: values.title,
            ...(values.wipLimit ? { wipLimit: Number(values.wipLimit) } : {}),
          });
          onClose();
        })}
      >
        <Input
          label="Title"
          autoFocus
          error={form.formState.errors.title?.message}
          {...form.register('title')}
        />
        <Input
          label="WIP limit (optional)"
          inputMode="numeric"
          hint="Shown as a warning when the column is full."
          error={form.formState.errors.wipLimit?.message}
          {...form.register('wipLimit')}
        />
      </form>
    </Modal>
  );
}
