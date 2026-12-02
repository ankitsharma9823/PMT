'use client';

import Link from 'next/link';
import { ArchiveRestore, Pencil, Trash2 } from 'lucide-react';
import type { Column, Project, Task } from '@/types';
import { Dropdown } from '@/components/ui/Dropdown';
import { getProjectProgress } from '@/lib/metrics';

export interface ProjectListProps {
  projects: Project[];
  tasks: Task[];
  columns: Column[];
  onEdit: (project: Project) => void;
  onArchive: (project: Project) => void;
  onDelete: (project: Project) => void;
}

/** Dense list layout for scanning many projects. */
export function ProjectList({
  projects,
  tasks,
  columns,
  onEdit,
  onArchive,
  onDelete,
}: ProjectListProps) {
  return (
    <div className="surface-card mt-6 divide-y divide-border overflow-hidden">
      {projects.map((project) => (
        <div key={project.id} className="flex items-center gap-3 px-4 py-3">
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <Link
            href={`/projects/${project.id}`}
            className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
          >
            {project.name}
          </Link>
          <span className="hidden w-24 text-xs text-muted sm:block">
            {getProjectProgress(project.id, tasks, columns).percent}% done
          </span>
          <span className="text-xs text-muted">{project.status}</span>
          <Dropdown
            label={`Actions for ${project.name}`}
            items={[
              {
                label: 'Edit',
                icon: <Pencil className="size-4" />,
                onSelect: () => onEdit(project),
              },
              {
                label: project.status === 'active' ? 'Archive' : 'Restore',
                icon: <ArchiveRestore className="size-4" />,
                onSelect: () => onArchive(project),
              },
              {
                label: 'Delete',
                icon: <Trash2 className="size-4" />,
                tone: 'danger',
                onSelect: () => onDelete(project),
              },
            ]}
          />
        </div>
      ))}
    </div>
  );
}
