import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '@/components/ui/Toast';
import { ProjectsScreen } from '@/features/projects/ProjectsScreen';
import { useAppStore } from '@/store';

function renderProjects() {
  return render(<ProjectsScreen />, { wrapper: ToastProvider });
}

describe('project creation flow', () => {
  it('opens the dialog and creates a project', async () => {
    const before = useAppStore.getState().projects.length;
    renderProjects();
    await userEvent.click(screen.getByRole('button', { name: '+ New project' }));
    const dialog = await screen.findByRole('dialog', { name: 'New project' });
    const name = within(dialog).getByLabelText('Name');
    await userEvent.type(name, 'Side project');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create project' }));
    expect(screen.queryByRole('dialog', { name: 'New project' })).toBeNull();
    expect(useAppStore.getState().projects.length).toBe(before + 1);
  });
});
