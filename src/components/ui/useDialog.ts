'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { getFocusableElements, trapFocus } from '@/lib/focus';

/** Shared dialog behavior: portal readiness, focus trap, Escape, and focus restore. */
export function useDialog(open: boolean, onClose: () => void) {
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || !mounted) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = dialogRef.current;
    const active = document.activeElement;
    // Keep focus on an autofocused control inside the dialog instead of the
    // close button, but still grab focus when the dialog opens unfocused.
    const alreadyInside = dialog !== null && active !== null && dialog.contains(active);
    if (dialog && !alreadyInside) {
      getFocusableElements(dialog)[0]?.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (dialog) trapFocus(event, dialog);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open, mounted, onClose]);

  return { mounted, dialogRef, titleId };
}
