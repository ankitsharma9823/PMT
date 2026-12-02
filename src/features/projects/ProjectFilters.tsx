'use client';

import { LayoutGrid, List } from 'lucide-react';
import type { ProjectStatus } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { cn } from '@/lib/utils';

export interface ProjectFiltersProps {
  search: string;
  onSearch: (value: string) => void;
  status: ProjectStatus | 'all';
  onStatus: (value: ProjectStatus | 'all') => void;
  view: 'grid' | 'list';
  onView: (value: 'grid' | 'list') => void;
}

/** Search, status, and layout controls for the projects screen. */
export function ProjectFilters({
  search,
  onSearch,
  status,
  onStatus,
  view,
  onView,
}: ProjectFiltersProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-56 flex-1">
        <Input
          label="Search projects"
          type="search"
          placeholder="Find a project…"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
      <div className="w-36">
        <Select
          label="Status"
          value={status}
          onChange={(event) => onStatus(event.target.value as ProjectStatus | 'all')}
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </Select>
      </div>
      <div className="flex gap-1" role="group" aria-label="Layout">
        {(
          [
            ['grid', LayoutGrid, 'Grid view'],
            ['list', List, 'List view'],
          ] as const
        ).map(([value, Icon, label]) => (
          <Button
            key={value}
            variant={view === value ? 'primary' : 'secondary'}
            size="icon"
            aria-label={label}
            aria-pressed={view === value}
            onClick={() => onView(value)}
            className={cn(view === value && 'border-accent')}
          >
            <Icon aria-hidden="true" className="size-4" />
          </Button>
        ))}
      </div>
    </div>
  );
}
