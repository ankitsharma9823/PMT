'use client';

import { useMemo, useState } from 'react';
import type { Project, ProjectStatus } from '@/types';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { filterProjects } from '@/lib/filters';
import { getProjectProgress } from '@/lib/metrics';
import { useAppStore } from '@/store';
import { ProjectCard } from './ProjectCard';
import { ProjectDialogs } from './ProjectDialogs';
import { ProjectFilters } from './ProjectFilters';
import { ProjectList } from './ProjectList';
import type { ProjectFormValues } from './ProjectForm';

/** Projects index with grid/list layouts and local project management. */
export function ProjectsScreen() {
  const projects = useAppStore((state) => state.projects);
  const columns = useAppStore((state) => state.columns);
  const tasks = useAppStore((state) => state.tasks);
  const createProject = useAppStore((state) => state.createProject);
  const updateProject = useAppStore((state) => state.updateProject);
  const setProjectStatus = useAppStore((state) => state.setProjectStatus);
  const deleteProject = useAppStore((state) => state.deleteProject);
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ProjectStatus | 'all'>('active');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | undefined>(undefined);
  const [deleting, setDeleting] = useState<Project | null>(null);

  const visible = useMemo(
    () => filterProjects(projects, search, status),
    [projects, search, status],
  );

  function handleEdit(project: Project) {
    setEditing(project);
    setFormOpen(true);
  }

  function handleArchive(project: Project) {
    const next = project.status === 'active' ? 'archived' : 'active';
    setProjectStatus(project.id, next);
    notify({ message: `${project.name} ${next}`, tone: 'success' });
  }

  function handleSubmit(values: ProjectFormValues) {
    const dueDate = values.dueDate || undefined;
    if (editing) {
      updateProject(editing.id, { ...values, dueDate });
      notify({ message: `${values.name} updated`, tone: 'success' });
    } else {
      createProject({ ...values, dueDate });
      notify({ message: `${values.name} created`, tone: 'success' });
    }
    setFormOpen(false);
    setEditing(undefined);
  }

  return (
    <div className="mx-auto max-w-7xl p-5 md:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps">Workspace</p>
          <h1 className="mt-1 text-2xl font-semibold text-text">Projects</h1>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setEditing(undefined);
            setFormOpen(true);
          }}
        >
          + New project
        </Button>
      </div>
      <ProjectFilters
        search={search}
        onSearch={setSearch}
        status={status}
        onStatus={setStatus}
        view={view}
        onView={setView}
      />
      {visible.length === 0 ? (
        <EmptyState
          className="mt-6"
          title={projects.length === 0 ? 'No projects yet' : 'No projects match these filters'}
          description="Create a project to start a board with tasks, labels, and deadlines."
          action={
            <Button
              variant="primary"
              onClick={() => {
                setEditing(undefined);
                setFormOpen(true);
              }}
            >
              Create your first project
            </Button>
          }
        />
      ) : view === 'grid' ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              progress={getProjectProgress(project.id, tasks, columns)}
              onEdit={handleEdit}
              onArchive={handleArchive}
              onDelete={setDeleting}
            />
          ))}
        </div>
      ) : (
        <ProjectList
          projects={visible}
          tasks={tasks}
          columns={columns}
          onEdit={handleEdit}
          onArchive={handleArchive}
          onDelete={setDeleting}
        />
      )}
      <ProjectDialogs
        formOpen={formOpen}
        editing={editing}
        deleting={deleting}
        onCloseForm={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        onConfirmDelete={(project) => {
          deleteProject(project.id);
          notify({ message: `${project.name} deleted`, tone: 'danger' });
        }}
        onCloseDelete={() => setDeleting(null)}
      />
    </div>
  );
}
