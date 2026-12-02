'use client';

import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface FieldExtras {
  label?: string;
  hint?: string;
  error?: string;
}

const controlClass =
  'w-full rounded border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60';

function useFieldIds(provided?: string) {
  const generated = useId();
  const id = provided ?? generated;
  return { id, helpId: `${id}-help` };
}

function FieldHelp({ helpId, hint, error }: FieldExtras & { helpId: string }) {
  if (!hint && !error) return null;
  return (
    <p id={helpId} className={cn('mt-1 text-xs', error ? 'text-danger' : 'text-muted')}>
      {error ?? hint}
    </p>
  );
}

/** Labelled single-line text control. */
export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FieldExtras
>(function Input({ label, hint, error, className, id, ...props }, ref) {
  const ids = useFieldIds(id);
  return (
    <div>
      {label && (
        <label htmlFor={ids.id} className="label-caps mb-1.5 block">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? ids.helpId : undefined}
        className={cn(controlClass, error ? 'border-danger' : 'border-border', className)}
        {...props}
      />
      <FieldHelp helpId={ids.helpId} hint={hint} error={error} />
    </div>
  );
});

/** Labelled multiline text control. */
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FieldExtras
>(function Textarea({ label, hint, error, className, id, ...props }, ref) {
  const ids = useFieldIds(id);
  return (
    <div>
      {label && (
        <label htmlFor={ids.id} className="label-caps mb-1.5 block">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? ids.helpId : undefined}
        className={cn(
          controlClass,
          'min-h-24 resize-y',
          error ? 'border-danger' : 'border-border',
          className,
        )}
        {...props}
      />
      <FieldHelp helpId={ids.helpId} hint={hint} error={error} />
    </div>
  );
});

/** Labelled select control. */
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & FieldExtras
>(function Select({ label, hint, error, className, id, children, ...props }, ref) {
  const ids = useFieldIds(id);
  return (
    <div>
      {label && (
        <label htmlFor={ids.id} className="label-caps mb-1.5 block">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? ids.helpId : undefined}
        className={cn(controlClass, 'pr-8', error ? 'border-danger' : 'border-border', className)}
        {...props}
      >
        {children}
      </select>
      <FieldHelp helpId={ids.helpId} hint={hint} error={error} />
    </div>
  );
});

/** Labelled checkbox with a visible focus target. */
export const Checkbox = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { label: string }
>(function Checkbox({ label, className, ...props }, ref) {
  return (
    <label
      className={cn('inline-flex cursor-pointer items-center gap-2 text-sm text-text', className)}
    >
      <input
        ref={ref}
        type="checkbox"
        className="size-4 rounded border-border-strong accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
});
