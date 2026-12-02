import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { Tabs } from '@/components/ui/Tabs';

describe('UI primitives', () => {
  it('calls a button action', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders text-first badges', () => {
    render(<Badge tone="danger">!! Urgent</Badge>);
    expect(screen.getByText('!! Urgent')).toHaveClass('text-danger');
  });

  it('supports arrow-key navigation in tabs', async () => {
    function Wrapper() {
      const [value, setValue] = useState('board');
      return (
        <Tabs
          label="Project views"
          value={value}
          onChange={setValue}
          items={[
            { value: 'board', label: 'Board' },
            { value: 'list', label: 'List' },
          ]}
        />
      );
    }
    render(<Wrapper />);
    const board = screen.getByRole('tab', { name: 'Board' });
    board.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'List' })).toHaveAttribute('aria-selected', 'true');
  });

  it('closes a modal on Escape', async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Delete task">
        <p>Are you sure?</p>
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'Delete task' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('confirms destructive actions before closing', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Delete column?"
        description="Tasks will move elsewhere."
        confirmLabel="Delete column"
        destructive
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete column' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
