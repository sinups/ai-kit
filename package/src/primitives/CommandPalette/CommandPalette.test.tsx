import React, { useState } from 'react';
import { fireEvent, renderHook, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { PaletteCommand } from './command-palette';
import { CommandPalette } from './CommandPalette';
import { useFuzzySearch } from './use-fuzzy-search';

function commands(onRun: (id: string) => void): PaletteCommand[] {
  return [
    {
      id: 'new-chat',
      label: 'New chat',
      group: 'Chat',
      shortcut: 'mod+N',
      onSelect: () => onRun('new-chat'),
    },
    { id: 'archive', label: 'Archive chat', group: 'Chat', disabled: true },
    { id: 'theme', label: 'Toggle theme', group: 'Appearance', onSelect: () => onRun('theme') },
  ];
}

function Harness() {
  const [opened, setOpened] = useState(true);
  const [, setTick] = useState(0);
  return (
    <>
      <button type="button" data-testid="rerender" onClick={() => setTick((tick) => tick + 1)} />
      <button type="button" data-testid="toggle" onClick={() => setOpened((value) => !value)} />
      <CommandPalette opened={opened} onClose={() => {}} commands={commands(() => {})} />
    </>
  );
}

describe('primitives/CommandPalette', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('runs the active command with Enter, skipping disabled ones, and closes', async () => {
    const onRun = jest.fn();
    const onSelect = jest.fn();
    const onClose = jest.fn();
    render(
      <CommandPalette opened onClose={onClose} commands={commands(onRun)} onSelect={onSelect} />
    );

    const input = await screen.findByRole('combobox', { name: 'Search commands' });
    expect(screen.getByRole('group', { name: 'Chat' })).toBeInTheDocument();
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');

    await userEvent.type(input, '{ArrowDown}');
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', options[2].id);

    await userEvent.type(input, '{Enter}');
    expect(onRun).toHaveBeenCalledWith('theme');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'theme' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('never scrolls the page to the highlighted row, only its own list', async () => {
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(
      <CommandPalette
        opened
        onClose={() => {}}
        commands={commands(() => {})}
        modalProps={{ withinPortal: false, trapFocus: false }}
      />
    );
    const input = await screen.findByRole('combobox', { name: 'Search commands' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true');
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('renders the footer under the results only when it is given', async () => {
    const { unmount } = render(
      <CommandPalette opened onClose={() => {}} commands={commands(() => {})} />
    );
    await screen.findByRole('listbox');
    expect(screen.queryByText('↑↓ to move')).not.toBeInTheDocument();
    unmount();

    render(
      <CommandPalette opened onClose={() => {}} commands={commands(() => {})} footer="↑↓ to move" />
    );
    const listbox = await screen.findByRole('listbox');
    const footer = screen.getByText('↑↓ to move');
    expect(listbox.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('scrolls the results only vertically so a long name cannot widen the list', async () => {
    render(<CommandPalette opened onClose={() => {}} commands={commands(() => {})} />);

    const listbox = await screen.findByRole('listbox');
    const viewport = listbox.closest('[data-scrollarea-viewport]');
    expect(viewport).toHaveAttribute('data-scrollbars', 'y');
    expect(
      document.querySelector('.mantine-ScrollArea-scrollbar[data-orientation="horizontal"]')
    ).toBeNull();
  });

  it('filters with fuzzy search and highlights matched characters', async () => {
    render(<CommandPalette opened onClose={() => {}} commands={commands(() => {})} />);

    const input = await screen.findByRole('combobox', { name: 'Search commands' });
    await userEvent.type(input, 'tgth');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent('Toggle theme');
    expect(options[0].querySelectorAll('mark').length).toBeGreaterThan(0);

    await userEvent.clear(input);
    await userEvent.type(input, 'qqq');
    expect(screen.getByRole('status')).toHaveTextContent('No commands found');
  });

  it('names the dialog and keeps the combobox consistent when nothing matches', async () => {
    render(<CommandPalette opened onClose={() => {}} commands={commands(() => {})} />);

    expect(await screen.findByRole('dialog', { name: 'Command palette' })).toBeInTheDocument();
    const input = screen.getByRole('combobox', { name: 'Search commands' });
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(input.getAttribute('aria-controls')!)).toHaveAttribute(
      'role',
      'listbox'
    );
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(screen.getByRole('dialog')).toHaveTextContent('↵');

    await userEvent.type(input, 'qqq');
    expect(screen.getByRole('dialog')).not.toHaveTextContent('↵');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No commands found');
  });

  it('applies custom labels and placeholder', async () => {
    render(
      <CommandPalette
        opened
        onClose={() => {}}
        commands={commands(() => {})}
        placeholder="Type a command"
        labels={{
          title: 'Actions',
          search: 'Find action',
          results: 'Actions list',
          empty: 'Nothing',
        }}
      />
    );

    expect(await screen.findByRole('dialog', { name: 'Actions' })).toBeInTheDocument();
    const input = screen.getByRole('combobox', { name: 'Find action' });
    expect(input).toHaveAttribute('placeholder', 'Type a command');
    expect(screen.getByRole('listbox', { name: 'Actions list' })).toBeInTheDocument();
    await userEvent.type(input, 'qqq');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing');
  });

  it('shows a close button in full screen only', async () => {
    const onClose = jest.fn();
    const { rerender } = render(
      <CommandPalette opened onClose={onClose} commands={commands(() => {})} />
    );
    await screen.findByRole('combobox');
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();

    rerender(
      <CommandPalette
        opened
        onClose={onClose}
        commands={commands(() => {})}
        modalProps={{ fullScreen: true }}
        labels={{ close: 'Close palette' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Close palette' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('stops at the ends of the list with the arrow keys', async () => {
    render(<CommandPalette opened onClose={() => {}} commands={commands(() => {})} />);

    const input = await screen.findByRole('combobox');
    const options = screen.getAllByRole('option');
    await userEvent.type(input, '{ArrowUp}');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    await userEvent.type(input, '{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('follows the pointer, but not onto disabled commands', async () => {
    render(<CommandPalette opened onClose={() => {}} commands={commands(() => {})} />);

    await screen.findByRole('combobox');
    const options = screen.getAllByRole('option');
    fireEvent.mouseMove(options[1]);
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.mouseMove(options[2]);
    expect(options[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('runs the command, then onSelect, then onClose', async () => {
    const calls: string[] = [];
    render(
      <CommandPalette
        opened
        onClose={() => calls.push('close')}
        onSelect={() => calls.push('select')}
        commands={commands(() => calls.push('command'))}
      />
    );

    await userEvent.type(await screen.findByRole('combobox'), '{Enter}');
    expect(calls).toEqual(['command', 'select', 'close']);
  });

  it('does not run a command while an IME composition is active', async () => {
    const onClose = jest.fn();
    render(<CommandPalette opened onClose={onClose} commands={commands(() => {})} />);

    const input = await screen.findByRole('combobox');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps the highlighted command when the parent re-renders with equal commands', async () => {
    render(<Harness />);

    const input = await screen.findByRole('combobox');
    await userEvent.type(input, '{ArrowDown}');
    fireEvent.click(screen.getByTestId('rerender'));
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true');
  });

  it('clears the query when it opens again', async () => {
    render(<Harness />);

    await userEvent.type(await screen.findByRole('combobox'), 'theme');
    expect(screen.getAllByRole('option')).toHaveLength(1);

    fireEvent.click(screen.getByTestId('toggle'));
    fireEvent.click(screen.getByTestId('toggle'));
    expect(await screen.findByRole('combobox')).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('highlights the first command again when it opens with the same results', async () => {
    render(<Harness />);

    await screen.findByRole('combobox');
    fireEvent.mouseMove(screen.getAllByRole('option')[2]);
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByTestId('toggle'));
    fireEvent.click(screen.getByTestId('toggle'));
    await screen.findByRole('combobox');
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('renders a shortcut given as an array of keys', async () => {
    render(
      <CommandPalette
        opened
        onClose={() => {}}
        commands={[{ id: 'send', label: 'Send', shortcut: ['shift', 'enter'] }]}
      />
    );

    const option = await screen.findByRole('option', { name: /Send/ });
    expect(option.querySelectorAll('kbd kbd')).toHaveLength(2);
  });

  it('opens with the hotkey and closes with Escape', async () => {
    function Controlled() {
      const [opened, setOpened] = useState(false);
      return (
        <CommandPalette
          opened={opened}
          onOpen={() => setOpened(true)}
          onClose={() => setOpened(false)}
          hotkey="mod+K"
          commands={commands(() => {})}
        />
      );
    }
    render(<Controlled />);

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    fireEvent.keyDown(document.documentElement, { key: 'k', code: 'KeyK', ctrlKey: true });
    const input = await screen.findByRole('combobox', { name: 'Search commands' });

    await userEvent.type(input, '{Escape}');
    await waitFor(() => expect(screen.queryByRole('combobox')).not.toBeInTheDocument());
  });
  it('toggles with the hotkey and only closes without onOpen', async () => {
    const onOpen = jest.fn();
    const onClose = jest.fn();
    const pressHotkey = () =>
      fireEvent.keyDown(document.documentElement, { key: 'k', code: 'KeyK', ctrlKey: true });
    const { rerender } = render(
      <CommandPalette
        opened={false}
        onOpen={onOpen}
        onClose={onClose}
        hotkey="mod+K"
        commands={commands(() => {})}
      />
    );

    pressHotkey();
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <CommandPalette opened onClose={onClose} hotkey="mod+K" commands={commands(() => {})} />
    );
    await screen.findByRole('combobox', { name: 'Search commands' });
    pressHotkey();
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <CommandPalette
        opened={false}
        onClose={onClose}
        hotkey="mod+K"
        commands={commands(() => {})}
      />
    );
    pressHotkey();
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('primitives/useFuzzySearch', () => {
  it('filters, sorts and limits results', () => {
    const items = [{ name: 'Reset layout' }, { name: 'Settings' }, { name: 'Sort by date' }];
    const keys = ['name' as const];
    const { result } = renderHook(() => useFuzzySearch({ items, keys, query: 'set', limit: 2 }));
    expect(result.current.map((entry) => entry.item.name)).toEqual(['Settings', 'Reset layout']);
  });
});
