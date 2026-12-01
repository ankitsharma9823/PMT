'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, Info, Undo2, X, AlertTriangle } from 'lucide-react';
import { uid } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface ToastInput {
  message: string;
  tone?: 'success' | 'info' | 'warning' | 'danger';
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface Toast extends ToastInput {
  id: string;
}

interface ToastContextValue {
  notify: (toast: ToastInput) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** Provides transient notifications with optional undo actions. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback((toast: ToastInput) => {
    setToasts((current) => [...current.slice(-2), { ...toast, id: uid('toast') }]);
  }, []);

  useEffect(() => {
    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismiss(toast.id), toast.duration ?? (toast.action ? 7000 : 4000)),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [toasts, dismiss]);

  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-3 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'danger' || toast.tone === 'warning'
              ? AlertTriangle
              : toast.tone === 'info'
                ? Info
                : Check;
          return (
            <div
              key={toast.id}
              className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-card border border-border bg-surface px-3 py-2.5 text-sm text-text shadow-overlay sm:w-auto"
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  'size-4 shrink-0',
                  toast.tone === 'danger'
                    ? 'text-danger'
                    : toast.tone === 'warning'
                      ? 'text-warning'
                      : toast.tone === 'info'
                        ? 'text-info'
                        : 'text-success',
                )}
              />
              <span className="min-w-0 flex-1">{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismiss(toast.id);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                >
                  <Undo2 aria-hidden="true" className="size-3.5" />
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toast.id)}
                className="rounded p-0.5 text-muted hover:text-text"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns notification helpers; must be used inside `ToastProvider`. */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
