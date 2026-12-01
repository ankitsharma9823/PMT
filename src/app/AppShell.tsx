'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ChartNoAxesCombined, FolderKanban, House, Settings2 } from 'lucide-react';
import { CommandPalette } from '@/components/ui/CommandPalette';
import type { CommandItem } from '@/components/ui/CommandPalette';
import { useHasHydrated } from '@/store/hooks';
import { AppSkeleton } from './AppSkeleton';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/** Application frame shared by all routes. */
export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openCommand = useCallback(() => setPaletteOpen(true), []);

  useEffect(() => {
    window.addEventListener('taskboard:open-command', openCommand);
    return () => window.removeEventListener('taskboard:open-command', openCommand);
  }, [openCommand]);

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'home',
        label: 'Go to Overview',
        group: 'Navigate',
        icon: <House aria-hidden="true" className="size-4" />,
        onSelect: () => router.push('/'),
      },
      {
        id: 'projects',
        label: 'Go to Projects',
        group: 'Navigate',
        icon: <FolderKanban aria-hidden="true" className="size-4" />,
        onSelect: () => router.push('/projects'),
      },
      {
        id: 'reports',
        label: 'Go to Reports',
        group: 'Navigate',
        icon: <ChartNoAxesCombined aria-hidden="true" className="size-4" />,
        onSelect: () => router.push('/reports'),
      },
      {
        id: 'settings',
        label: 'Go to Settings',
        group: 'Navigate',
        icon: <Settings2 aria-hidden="true" className="size-4" />,
        onSelect: () => router.push('/settings'),
      },
    ],
    [router],
  );

  if (!hydrated) return <AppSkeleton />;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenCommand={openCommand} />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
      </div>
      <MobileNav />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={items} />
    </div>
  );
}
