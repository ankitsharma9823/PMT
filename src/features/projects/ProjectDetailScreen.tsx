'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toast';
import { BoardView } from '@/features/board/BoardView';
import { QuickTaskForm } from '@/features/tasks/QuickTaskForm';
import { formatDueDate } from '@/lib/dates';
import { getProjectProgress } from '@/lib/metrics';
import { useAppStore } from '@/store';
import { useColumnsByProject, useProject, useTasksByProject } from '@/store/hooks';

export interface ProjectDetailScreenProps {
  projectId: string;
}

/** Project header and view tabs with the kanban board as the default view. */
export function ProjectDetailScreen({ projectId }: ProjectDetailScreenProps) {
  const { notify } = useToast();
  const project = useProject(projectId);
  const columns = useColumnsByProject(projectId);
  const tasks = useTasksByProject(projectId);
  const dateFormat = useAppStore((state) => state.settings.dateFormat);
  const createTask = useAppStore((state) => state.createTask);
  const [view, setView] = useState('board');
  const [quickOpen, setQuickOpen] = useState(false);
  const progress = useMemo(
    () => getProjectProgress(projectId, tasks, columns),
    [projectId, tasks, columns],
  );

  if (!project) {
    return (
      <div className="p-5 md:p-8">
        <EmptyState
          title="Project not found"
          description="It may have been deleted from this device."
          action={
            <Link href="/projects" className="text-sm font-semibold text-accent hover:underline">
              Back to projects
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] p-5 md:p-8">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-text"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            All projects
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-full"
              style={{ backgroundColor: project.color }}
            />
            <h1 className="text-2xl font-semibold text-text">{project.name}</h1>
            <Badge>{project.status === 'active' ? '● Active' : '○ Archived'}</Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted">{project.description}</p>
          <ProgressBar
            className="mt-3 max-w-md"
            value={progress.percent}
            label={`${project.name} completion`}
          />
          <p className="mt-1 text-xs text-muted">
            {progress.done} of {progress.total} tasks done ·{' '}
            {project.dueDate ? `due ${formatDueDate(project.dueDate, dateFormat)}` : 'no due date'}
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            if (columns.length === 0) {
              notify({ message: 'Add a column before creating tasks', tone: 'warning' });
              return;
            }
            setQuickOpen(true);
          }}
        >
          <Plus aria-hidden="true" className="size-4" />
          New task
        </Button>
      </div>
      <Tabs
        label="Project views"
        value={view}
        onChange={setView}
        items={[
          { value: 'board', label: 'Board' },
          { value: 'list', label: 'List' },
          { value: 'calendar', label: 'Calendar' },
          { value: 'overview', label: 'Overview' },
        ]}
      />
      <div
        role="tabpanel"
        id={`panel-${view}`}
        aria-labelledby={`tab-${view}`}
        className="pt-4"
        tabIndex={0}
      >
        {view === 'board' ? (
          <BoardView
            projectId={projectId}
            onOpenTask={() =>
              notify({ message: 'Full task details arrive in the next phase', tone: 'info' })
            }
          />
        ) : (
          <EmptyState
            title={`${view[0]?.toUpperCase() ?? ''}${view.slice(1)} view is next`}
            description="The board is ready in this release; the remaining views arrive in the following phase."
          />
        )}
      </div>
      <QuickTaskForm
        open={quickOpen}
        columns={columns}
        onClose={() => setQuickOpen(false)}
        onSubmit={(values) => {
          if (createTask({ projectId, ...values })) {
            notify({ message: `${values.title} added`, tone: 'success' });
            setQuickOpen(false);
          }
        }}
      />
    </div>
  );
}
