import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor, within } from '@testing-library/react';
import { setElementWidth } from '../primitives/_testing/element-width';
import { MemoryPanel } from './MemoryPanel';
import type { MemoryFact } from './types';

const NOW = new Date('2026-12-06T12:00:00').getTime();

const FACTS: MemoryFact[] = [
  {
    id: 'short',
    text: 'Likes short answers first',
    source: 'You added',
    createdAt: '2026-10-02T12:00:00',
    category: 'Preferences',
    paused: true,
  },
  {
    id: 'inter',
    text: 'Designs with Inter and a 4px grid',
    source: 'From Figma',
    createdAt: '2026-10-07T12:00:00',
    category: 'Preferences',
  },
  {
    id: 'role',
    text: 'Product designer at a small studio',
    source: 'From chat',
    createdAt: '2026-09-28T12:00:00',
    category: 'Work',
  },
];

function Host({
  onAdd,
  onEdit,
  withAdd = true,
}: {
  onAdd?: jest.Mock;
  onEdit?: jest.Mock;
  withAdd?: boolean;
}) {
  const [facts, setFacts] = useState(FACTS);
  return (
    <MemoryPanel
      facts={facts}
      now={NOW}
      locale="en"
      onAddFact={
        withAdd
          ? async (text) => {
              await onAdd?.(text);
              setFacts((items) => [...items, { id: text, text, source: 'You added' }]);
            }
          : undefined
      }
      onEditFact={async (fact, text) => {
        await onEdit?.(fact, text);
        setFacts((items) => items.map((item) => (item.id === fact.id ? { ...item, text } : item)));
      }}
      onForgetFact={(fact) => setFacts((items) => items.filter((item) => item.id !== fact.id))}
      onRestoreFact={(fact, index) =>
        setFacts((items) => [...items.slice(0, index), fact, ...items.slice(index)])
      }
      onPauseFact={(fact, paused) =>
        setFacts((items) => items.map((item) => (item.id === fact.id ? { ...item, paused } : item)))
      }
    />
  );
}

const openMenu = async (text: string) =>
  userEvent.click(screen.getByRole('button', { name: `Memory actions: ${text}` }));

describe('memory/MemoryPanel facts mode', () => {
  it('lists facts with source and date, grouped by category, and marks paused ones', () => {
    render(<Host />);
    expect(screen.getByRole('listbox', { name: 'Memories' })).toBeInTheDocument();
    expect(screen.getByText('From chat · Sep 28')).toBeInTheDocument();
    expect(within(screen.getByRole('listbox')).getByText('Preferences')).toBeInTheDocument();
    expect(screen.getByText('Paused')).toBeInTheDocument();
    expect(screen.getByText('Likes short answers first').closest('[data-paused]')).not.toBeNull();
  });

  it('filters by category with counts', async () => {
    const restore = setElementWidth(600);
    try {
      render(<Host />);
      expect(await screen.findByRole('radio', { name: /All\s*3/ })).toBeChecked();
      await userEvent.click(screen.getByRole('radio', { name: /Work\s*1/ }));
      expect(screen.queryByText('Likes short answers first')).not.toBeInTheDocument();
      expect(screen.getByText('Product designer at a small studio')).toBeInTheDocument();
      expect(within(screen.getByRole('listbox')).queryByText('Work')).not.toBeInTheDocument();
    } finally {
      restore();
    }
  });

  it('adds a memory from the New memory row', async () => {
    const onAdd = jest.fn();
    render(<Host onAdd={onAdd} />);
    await userEvent.click(screen.getByRole('button', { name: 'New memory' }));
    const editor = screen.getByRole('textbox', { name: 'Memory' });
    expect(editor).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await userEvent.type(editor, '  Deploys on Vercel ');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onAdd).toHaveBeenCalledWith('Deploys on Vercel');
    expect(await screen.findByText('Deploys on Vercel')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Memory' })).not.toBeInTheDocument();
  });

  it('edits a fact by clicking its row and keeps the editor open when saving fails', async () => {
    const onEdit = jest.fn().mockRejectedValueOnce(new Error('Memory is read-only'));
    render(<Host onEdit={onEdit} />);
    await userEvent.click(screen.getByText('Product designer at a small studio'));
    const editor = screen.getByRole('textbox', { name: 'Memory' });
    expect(editor).toHaveValue('Product designer at a small studio');
    await userEvent.type(editor, ' in Berlin');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Memory is read-only')).toBeInTheDocument();
    expect(editor).toHaveValue('Product designer at a small studio in Berlin');

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      await screen.findByText('Product designer at a small studio in Berlin')
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Memory' })).not.toBeInTheDocument();
  });

  it('cancels the editor with Escape', async () => {
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: 'New memory' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Memory' })).not.toBeInTheDocument();
  });

  it('forgets a fact and brings it back with Undo', async () => {
    render(<Host />);
    await openMenu('Designs with Inter and a 4px grid');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Forget' }));
    await waitFor(() =>
      expect(screen.queryByText('Designs with Inter and a 4px grid')).not.toBeInTheDocument()
    );
    expect(screen.getByText('Forgot “Designs with Inter and a 4px grid”')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    const rows = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(rows[1]).toHaveTextContent('Designs with Inter and a 4px grid');
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  });

  it('resumes a paused fact from its menu', async () => {
    render(<Host />);
    await openMenu('Likes short answers first');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Resume' }));
    await waitFor(() => expect(screen.queryByText('Paused')).not.toBeInTheDocument());
  });

  it('shows the empty state and only the actions it has callbacks for', () => {
    render(<MemoryPanel facts={[]} now={NOW} />);
    expect(screen.getByText('Nothing remembered yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New memory' })).not.toBeInTheDocument();
  });

  it('returns focus to the edited row, with or without New memory', async () => {
    for (const withAdd of [true, false]) {
      const { unmount } = render(<Host withAdd={withAdd} />);
      await userEvent.click(screen.getByText('Product designer at a small studio'));
      await userEvent.keyboard('{Escape}');
      await waitFor(() =>
        expect(
          screen.getByText('Product designer at a small studio').closest('[role="option"]')
        ).toHaveFocus()
      );
      unmount();
    }
  });

  it('returns focus to New memory after adding', async () => {
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: 'New memory' }));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'New memory' })).toHaveFocus());
  });
});
