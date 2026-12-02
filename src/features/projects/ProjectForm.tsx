'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Project } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';

const colors = ['#A4471F', '#265D81', '#276749', '#8F5B0A', '#7B4D8F', '#A52828'];
const schema = z.object({
  name: z.string().trim().min(2, 'Use at least 2 characters'),
  description: z.string().trim(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  dueDate: z.string(),
});

type FormValues = z.infer<typeof schema>;

/** Validated field values produced by the project dialog. */
export type ProjectFormValues = FormValues;

export interface ProjectFormProps {
  open: boolean;
  project?: Project;
  onClose: () => void;
  onSubmit: (values: FormValues) => void;
}

/** Create/edit dialog for project metadata. */
export function ProjectForm({ open, project, onClose, onSubmit }: ProjectFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '', color: colors[0] ?? '#A4471F', dueDate: '' },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      name: project?.name ?? '',
      description: project?.description ?? '',
      color: project?.color ?? colors[0] ?? '#A4471F',
      dueDate: project?.dueDate ?? '',
    });
  }, [open, project, form]);

  const selectedColor = form.watch('color');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      description="Projects keep their own board, labels, and due date."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" form="project-form" type="submit">
            {project ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form id="project-form" className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <Input
          label="Name"
          autoFocus
          error={form.formState.errors.name?.message}
          {...form.register('name')}
        />
        <Textarea label="Description" rows={3} {...form.register('description')} />
        <fieldset>
          <legend className="label-caps mb-2">Color</legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use ${color} project color`}
                aria-pressed={selectedColor === color}
                onClick={() => form.setValue('color', color)}
                className={cn(
                  'size-7 rounded-full border-2 transition-transform',
                  selectedColor === color ? 'scale-110 border-text' : 'border-transparent',
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </fieldset>
        <Input label="Due date" type="date" {...form.register('dueDate')} />
      </form>
    </Modal>
  );
}
