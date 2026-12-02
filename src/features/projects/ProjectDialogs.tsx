'use client';

import type { Project } from '@/types';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ProjectForm } from './ProjectForm';
import type { ProjectFormValues } from './ProjectForm';

export interface ProjectDialogsProps {
  formOpen: boolean;
  editing?: Project;
  deleting: Project | null;
  onCloseForm: () => void;
  onSubmit: (values: ProjectFormValues) => void;
  onConfirmDelete: (project: Project) => void;
  onCloseDelete: () => void;
}

/** Create/edit and destructive-delete dialogs for the projects screen. */
export function ProjectDialogs({
  formOpen,
  editing,
  deleting,
  onCloseForm,
  onSubmit,
  onConfirmDelete,
  onCloseDelete,
}: ProjectDialogsProps) {
  return (
    <>
      <ProjectForm open={formOpen} project={editing} onClose={onCloseForm} onSubmit={onSubmit} />
      <ConfirmDialog
        open={deleting !== null}
        onClose={onCloseDelete}
        onConfirm={() => {
          if (deleting) onConfirmDelete(deleting);
        }}
        title="Delete project?"
        description={`${deleting?.name ?? 'This project'} and all of its tasks will be removed locally.`}
        confirmLabel="Delete project"
        destructive
      />
    </>
  );
}
