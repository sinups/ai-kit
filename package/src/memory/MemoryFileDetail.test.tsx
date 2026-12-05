import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { MEMORY_FILES_FIXTURE, MEMORY_NOW } from './fixtures';
import { MemoryFileDetail, type MemoryFileDetailProps } from './MemoryFileDetail';
import type { MemoryFile } from './types';

const FILE = MEMORY_FILES_FIXTURE.find((file) => file.content.trim().length > 0)!;

function Host({ onSave, ...props }: Partial<MemoryFileDetailProps>) {
  const [file, setFile] = useState<MemoryFile>(FILE);
  const [editing, setEditing] = useState(false);
  return (
    <MemoryFileDetail
      file={file}
      editing={editing}
      now={MEMORY_NOW}
      onEdit={() => setEditing(true)}
      onCancelEdit={() => setEditing(false)}
      onSaved={() => setEditing(false)}
      onSave={
        onSave ??
        ((_, content) => {
          setFile((current) => ({ ...current, content }));
        })
      }
      {...props}
    />
  );
}

describe('memory/MemoryFileDetail', () => {
  it('moves focus into the editor and back to Edit after saving', async () => {
    render(<Host />);

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const editor = screen.getByRole('textbox', { name: 'Content' });
    expect(editor).toHaveFocus();

    await userEvent.type(editor, ' more');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Edit' })).toHaveFocus());
    expect(screen.queryByRole('textbox', { name: 'Content' })).not.toBeInTheDocument();
  });

  it('returns focus to Edit after Cancel and starts the next edit from the file', async () => {
    const onDirtyChange = jest.fn();
    render(<Host onDirtyChange={onDirtyChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Content' }), ' draft');
    expect(onDirtyChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Edit' })).toHaveFocus();
    expect(onDirtyChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByRole('textbox', { name: 'Content' })).toHaveValue(FILE.content);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('clears a failed save message when the editor opens again', async () => {
    render(<Host onSave={() => Promise.reject(new Error('Read-only file'))} />);

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Content' }), '!');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Read-only file')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Content' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.queryByText('Read-only file')).not.toBeInTheDocument();
  });

  it('shows the empty message and hides Edit without onSave', () => {
    render(
      <MemoryFileDetail file={{ ...FILE, content: '  ' }} onEdit={() => {}} now={MEMORY_NOW} />
    );

    expect(screen.getByText('This file is empty.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('names the file heading in full for a name cut with an ellipsis', () => {
    const path = '.agent/memory/agents/a-very-long-agent-name-for-the-test-runner.md';
    render(<MemoryFileDetail file={{ ...FILE, path }} now={MEMORY_NOW} />);

    expect(screen.getByRole('heading', { level: 3 })).toHaveAttribute(
      'title',
      'a-very-long-agent-name-for-the-test-runner.md'
    );
  });

  it('marks the path line that only repeats the file name', () => {
    const { rerender } = render(
      <MemoryFileDetail file={{ ...FILE, path: 'AGENTS.md' }} now={MEMORY_NOW} />
    );
    expect(screen.getByText('AGENTS.md', { selector: 'p' })).toHaveAttribute('data-repeats-name');

    rerender(<MemoryFileDetail file={{ ...FILE, path: '~/.agent/AGENTS.md' }} now={MEMORY_NOW} />);
    expect(screen.getByText('~/.agent/AGENTS.md')).not.toHaveAttribute('data-repeats-name');
  });
});
