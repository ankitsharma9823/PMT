'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChartNoAxesCombined, FolderKanban, House, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { href: '/', label: 'Overview', icon: House },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/reports', label: 'Reports', icon: ChartNoAxesCombined },
  { href: '/settings', label: 'Settings', icon: Settings2 },
];

/** Desktop navigation rail. */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-56 shrink-0 border-r border-border bg-surface md:flex md:flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-border px-5">
        <span className="grid size-7 place-items-center rounded bg-accent text-xs font-bold text-on-accent">
          T
        </span>
        <span className="text-sm font-bold tracking-tight text-text">Taskboard</span>
      </div>
      <nav aria-label="Primary" className="flex-1 space-y-1 p-3">
        {navigation.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded px-3 py-2 text-sm font-medium',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active
                  ? 'bg-accent-soft text-accent'
                  : 'text-muted hover:bg-surface-alt hover:text-text',
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border px-5 py-4 text-[11px] leading-relaxed text-muted">
        Local-first workspace
        <br />
        Data stays on this device
      </div>
    </aside>
  );
}
