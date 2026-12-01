'use client';

import { useId } from 'react';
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
export function Input({
  label,
  hint,
  error,
  className,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & FieldExtras) {
  const ids = useFieldIds(id);
  return (
    <div>
      {label && (
        <label htmlFor={ids.id} className="label-caps mb-1.5 block">
          {label}
        </label>
      )}
      <input
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? ids.helpId : undefined}
        className={cn(controlClass, error ? 'border-danger' : 'border-border', className)}
        {...props}
      />
      <FieldHelp helpId={ids.helpId} hint={hint} error={error} />
    </div>
  );
}

/** Labelled multiline text control. */
export function Textarea({
  label,
  hint,
  error,
  className,
  id,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldExtras) {
  const ids = useFieldIds(id);
  return (
    <div>
      {label && (
        <label htmlFor={ids.id} className="label-caps mb-1.5 block">
          {label}
        </label>
      )}
      <textarea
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
}

/** Labelled select control. */
export function Select({
  label,
  hint,
  error,
  className,
  id,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & FieldExtras) {
  const ids = useFieldIds(id);
  return (
    <div>
      {label && (
        <label htmlFor={ids.id} className="label-caps mb-1.5 block">
          {label}
        </label>
      )}
      <select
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
}

/** Labelled checkbox with a visible focus target. */
export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label
      className={cn('inline-flex cursor-pointer items-center gap-2 text-sm text-text', className)}
    >
      <input
        type="checkbox"
        className="size-4 rounded border-border-strong accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
