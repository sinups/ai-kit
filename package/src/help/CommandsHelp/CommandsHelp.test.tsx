import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { CommandHelpItem, ShortcutHelpItem } from '../types';
import { CommandsHelp } from './CommandsHelp';

const commands: CommandHelpItem[] = [
  { name: 'review', description: 'Review changes', args: '<path>', group: 'Git' },
  { name: 'compact', description: 'Summarize the conversation', group: 'Session' },
  { name: 'clear', description: 'Start over', group: 'Session' },
];

const shortcuts: ShortcutHelpItem[] = [
  { keys: 'mod+K', description: 'Open command palette', group: 'General' },
  { keys: ['shift', 'enter'], description: 'New line', group: 'Composer' },
];

describe('help/CommandsHelp', () => {
  it('lists grouped commands and filters them with fuzzy search', async () => {
    render(<CommandsHelp commands={commands} shortcuts={shortcuts} />);

    expect(screen.getByRole('group', { name: 'Session' })).toBeInTheDocument();
    expect(screen.getByText('/review <path>')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('textbox'), 'cmpct');
    expect(screen.getByText('/compact')).toBeInTheDocument();
    expect(screen.queryByText('/review <path>')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Commands/ })).toHaveTextContent(/^Commands \(1\)$/);

    await userEvent.clear(screen.getByRole('textbox'));
    await userEvent.type(screen.getByRole('textbox'), 'zzzz');
    expect(screen.getAllByText('Nothing found').length).toBeGreaterThan(0);
  });

  it('shows shortcuts and selects commands', async () => {
    const onCommandSelect = jest.fn();
    render(
      <CommandsHelp commands={commands} shortcuts={shortcuts} onCommandSelect={onCommandSelect} />
    );

    await userEvent.click(screen.getByRole('button', { name: /\/clear/ }));
    expect(onCommandSelect).toHaveBeenCalledWith(expect.objectContaining({ name: 'clear' }));

    await userEvent.click(screen.getByRole('tab', { name: /Shortcuts/ }));
    expect(screen.getByText('Open command palette')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Composer' })).toBeInTheDocument();
  });

  it('hides the tabs without shortcuts', () => {
    render(<CommandsHelp commands={commands} />);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('keeps focus in the search field after clearing it', async () => {
    render(<CommandsHelp commands={commands} shortcuts={shortcuts} />);

    const search = screen.getByRole('textbox', { name: 'Search commands and shortcuts' });
    await userEvent.type(search, 'clear');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('shows the shortcut of a command and keeps the counts in the tab names', () => {
    render(
      <CommandsHelp
        commands={[...commands, { name: 'model', description: 'Switch model', shortcut: 'mod+M' }]}
        shortcuts={shortcuts}
      />
    );

    expect(screen.getByRole('tab', { name: /Commands/ })).toHaveTextContent(/^Commands \(4\)$/);
    expect(screen.getByRole('tab', { name: /Shortcuts/ })).toHaveTextContent(/^Shortcuts \(2\)$/);
    expect(screen.getByText('/model').closest('div')).toHaveTextContent('/model');
    expect(screen.getAllByText('M').length).toBeGreaterThan(0);
  });
});
