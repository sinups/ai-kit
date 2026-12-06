import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, within } from '@testing-library/react';
import { HOOKS_FIXTURE } from './fixtures';
import { HooksPanel } from './HooksPanel';

const user = userEvent.setup({ delay: null });

describe('hooks-config/HooksPanel', () => {
  it('groups hooks by event with counters and expands events that have hooks', () => {
    render(<HooksPanel hooks={HOOKS_FIXTURE} />);

    const preToolUse = screen.getByRole('button', { name: /Before tool use/ });
    expect(within(preToolUse).getByText('2')).toBeInTheDocument();
    expect(preToolUse).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /Before compaction/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByText('Bash')).toBeInTheDocument();
    expect(screen.getByText('Tools matching Edit|Write')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add hook' })).not.toBeInTheDocument();
  });

  it('uses overridden event, scope and matcher texts', () => {
    render(
      <HooksPanel
        hooks={HOOKS_FIXTURE}
        labels={{
          events: { PreToolUse: { label: 'Avant un outil' } },
          scopes: { project: { label: 'Projet' } },
          messages: { toolsMatching: (pattern) => `Outils ${pattern}` },
        }}
      />
    );

    expect(screen.getByRole('button', { name: /Avant un outil/ })).toBeInTheDocument();
    expect(screen.getByText('Outils Edit|Write')).toBeInTheDocument();
    expect(screen.getAllByText('Projet').length).toBeGreaterThan(0);
  });

  it('toggles and deletes hooks', async () => {
    const onToggle = jest.fn();
    const onDelete = jest.fn(() => Promise.reject(new Error('Policy hooks cannot be removed')));
    render(
      <HooksPanel hooks={HOOKS_FIXTURE.slice(0, 1)} onToggle={onToggle} onDelete={onDelete} />
    );

    await user.click(screen.getByRole('switch', { name: /^Enabled/ }));
    expect(onToggle).toHaveBeenCalledWith(HOOKS_FIXTURE[0], false);

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).not.toHaveBeenCalled();
    const dialog = await screen.findByRole('dialog', { name: 'Delete hook' });
    expect(within(dialog).getByText(/will no longer run on/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(HOOKS_FIXTURE[0]);
    expect(await within(dialog).findByText('Policy hooks cannot be removed')).toBeInTheDocument();
  });

  it('disables the switch while a toggle is pending and shows its error', async () => {
    let reject: (error: Error) => void = () => {};
    const onToggle = jest.fn(() => new Promise<void>((_, fail) => (reject = fail)));
    render(<HooksPanel hooks={HOOKS_FIXTURE.slice(0, 1)} onToggle={onToggle} />);

    await user.click(screen.getByRole('switch', { name: /^Enabled/ }));
    expect(screen.getByRole('switch', { name: /^Enabled/ })).toBeDisabled();
    expect(screen.getByLabelText('Saving')).toBeInTheDocument();

    await act(async () => reject(new Error('Hooks file is read-only')));
    expect(await screen.findByText('Hooks file is read-only')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /^Enabled/ })).not.toBeDisabled();
  });

  it('opens the wizard to edit a hook and reports the save mode', async () => {
    const onSave = jest.fn();
    render(<HooksPanel hooks={[HOOKS_FIXTURE[4]]} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    expect(await screen.findByText('Edit hook', { selector: 'h2' })).toBeInTheDocument();

    for (let step = 0; step < 3; step++) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }
    await user.click(screen.getByRole('button', { name: 'Save hook' }));
    expect(onSave).toHaveBeenCalledWith({ ...HOOKS_FIXTURE[4], enabled: true }, 'edit');
  });

  it('publishes the edit and delete actions of a hook as data-action', async () => {
    render(<HooksPanel hooks={HOOKS_FIXTURE} onSave={jest.fn()} onDelete={jest.fn()} />);

    await userEvent.click(screen.getAllByRole('button', { name: 'Actions' })[0]);
    expect(await screen.findByRole('menuitem', { name: 'Edit' })).toHaveAttribute(
      'data-action',
      'edit'
    );
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute(
      'data-action',
      'delete'
    );
  });

  it('names each Add hook button of an event by that event and opens the wizard for it', async () => {
    render(<HooksPanel hooks={HOOKS_FIXTURE} onSave={jest.fn()} />);

    const addButtons = screen.getAllByRole('button', { name: /^Add hook/ });
    expect(addButtons[0]).toHaveAccessibleName('Add hook');
    expect(addButtons[0]).toHaveAttribute('data-part', 'create');
    expect(
      document.querySelector('[data-part="icon-tile"][data-tile="look"] svg')
    ).toHaveAccessibleName('command');
    expect(new Set(addButtons.map((button) => button.getAttribute('aria-label'))).size).toBe(
      addButtons.length
    );

    await user.click(screen.getByRole('button', { name: 'Add hook: After tool use' }));
    expect(await screen.findByText('Add hook', { selector: 'h2' })).toBeInTheDocument();
  });

  it('shows empty, loading and error states', async () => {
    const onRetry = jest.fn();
    const { container, rerender } = render(<HooksPanel hooks={[]} onSave={jest.fn()} />);
    expect(screen.getByText('No hooks yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add hook' }));
    expect(await screen.findByText('Add hook', { selector: 'h2' })).toBeInTheDocument();

    rerender(<HooksPanel hooks={[]} loading />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(container.querySelector('.skeletonSlabs')).toBeInTheDocument();
    expect(container.querySelector('.skeletonRows')).toBeInTheDocument();

    rerender(<HooksPanel hooks={[]} error="Could not read settings" onRetry={onRetry} />);
    expect(screen.getByText('Could not read settings')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('summarizes hooks and dismisses the error of a failed toggle', async () => {
    const onToggle = jest.fn(() => Promise.reject(new Error('Settings are locked')));
    render(<HooksPanel hooks={HOOKS_FIXTURE} onToggle={onToggle} />);

    const disabled = HOOKS_FIXTURE.filter((hook) => hook.enabled === false).length;
    const summary = document.querySelector('.summaryText');
    expect(summary).toHaveTextContent(`${HOOKS_FIXTURE.length} hooks`);
    expect(summary).toHaveTextContent(`${disabled} off`);

    await user.click(screen.getAllByRole('switch')[0]);
    expect(await screen.findByText('Settings are locked')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('Settings are locked')).not.toBeInTheDocument();
  });

  it('moves Add hook into the empty state as its only action', async () => {
    const onSave = jest.fn();
    const { rerender } = render(<HooksPanel hooks={[]} onSave={onSave} />);
    const add = screen.getAllByRole('button', { name: 'Add hook' });
    expect(add).toHaveLength(1);
    expect(add[0]).not.toHaveAttribute('data-variant', 'light');

    rerender(<HooksPanel hooks={HOOKS_FIXTURE} onSave={onSave} />);
    expect(screen.getByRole('button', { name: 'Add hook' })).toHaveAttribute(
      'data-variant',
      'light'
    );
  });
});
