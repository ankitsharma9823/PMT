'use client';

import Link from 'next/link';
import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';
import type { Project } from '@/types';
import type { ProjectProgress } from '@/lib/metrics';
import { Badge } from '@/components/ui/Badge';
import { Dropdown } from '@/components/ui/Dropdown';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDueDate } from '@/lib/dates';

export interface ProjectCardProps {
  project: Project;
  progress: ProjectProgress;
  onEdit: (project: Project) => void;
  onArchive: (project: Project) => void;
  onDelete: (project: Project) => void;
}

/** Compact project summary card. */
export function ProjectCard({ project, progress, onEdit, onArchive, onDelete }: ProjectCardProps) {
  const archived = project.status === 'archived';
  return (
    <article className="surface-card flex flex-col p-4 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <Link
            href={`/projects/${project.id}`}
            className="truncate text-base font-semibold text-text hover:text-accent hover:underline"
          >
            {project.name}
          </Link>
        </div>
        <Dropdown
          label={`Actions for ${project.name}`}
          items={[
            {
              label: 'Edit project',
              icon: <Pencil className="size-4" />,
              onSelect: () => onEdit(project),
            },
            {
              label: archived ? 'Restore project' : 'Archive project',
              icon: archived ? (
                <ArchiveRestore className="size-4" />
              ) : (
                <Archive className="size-4" />
              ),
              onSelect: () => onArchive(project),
            },
            {
              label: 'Delete project',
              icon: <Trash2 className="size-4" />,
              tone: 'danger',
              onSelect: () => onDelete(project),
            },
          ]}
        />
      </div>
      <p className="mt-2 line-clamp-2 min-h-10 text-sm text-muted">{project.description}</p>
      <div className="mt-3 flex items-center gap-2">
        <Badge tone={archived ? 'neutral' : 'success'}>
          {archived ? '○ Archived' : '● Active'}
        </Badge>
        <span className="text-xs text-muted">{progress.total} open tasks</span>
      </div>
      <div className="mt-auto pt-4">
        <ProgressBar value={progress.percent} label={`${project.name} progress`} />
        <p className="mt-2 text-xs text-muted">
          {project.dueDate ? `Due ${formatDueDate(project.dueDate, 'short')}` : 'No due date'}
        </p>
      </div>
    </article>
  );
}
