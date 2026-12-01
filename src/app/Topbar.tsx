'use client';

import { useState } from 'react';
import { CircleHelp, Command, Monitor, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '@/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useTheme } from './theme-provider';

const nextTheme: Record<ThemeMode, ThemeMode> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
};

const themeIcons = { light: Sun, dark: Moon, system: Monitor };

/** Global header with search, help, and theme controls. */
export function Topbar({ onOpenCommand }: { onOpenCommand: () => void }) {
  const { theme, setTheme } = useTheme();
  const [helpOpen, setHelpOpen] = useState(false);
  const ThemeIcon = themeIcons[theme];

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-bg/95 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-2 md:hidden">
        <span className="grid size-7 place-items-center rounded bg-accent text-xs font-bold text-on-accent">
          T
        </span>
        <span className="text-sm font-bold text-text">Taskboard</span>
      </div>
      <div className="hidden text-xs text-muted md:block">Offline workspace · saved locally</div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={onOpenCommand} aria-label="Open command palette">
          <Command aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Jump to…</span>
          <kbd className="hidden rounded border border-border px-1 text-[10px] text-muted sm:inline">
            ⌘K
          </kbd>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(nextTheme[theme])}
          aria-label={`Theme: ${theme}. Switch to ${nextTheme[theme]}`}
        >
          <ThemeIcon aria-hidden="true" className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setHelpOpen(true)}
          aria-label="Keyboard shortcuts"
        >
          <CircleHelp aria-hidden="true" className="size-4" />
        </Button>
      </div>
      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Keyboard shortcuts"
        description="Everything you need to move around Taskboard."
      >
        <dl className="space-y-3 text-sm">
          {[
            ['⌘ / Ctrl + K', 'Open command palette'],
            ['C', 'Create a new task'],
            ['/', 'Focus search'],
            ['?', 'Show this help'],
            ['Space', 'Pick up a focused task for dragging'],
          ].map(([key, description]) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <dt>{description}</dt>
              <dd>
                <kbd className="rounded border border-border bg-surface-alt px-2 py-1 text-xs text-muted">
                  {key}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </Modal>
    </header>
  );
}
