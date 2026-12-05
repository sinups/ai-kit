import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, within } from '@testing-library/react';
import type { PanelComment } from './comments';
import { CommentsPanel } from './CommentsPanel';

const NOW = new Date('2026-12-05T12:00:00Z').getTime();
const min = (n: number) => NOW - n * 60000;

const COMMENTS: PanelComment[] = [
  {
    id: 'c1',
    author: { id: 'mara', name: 'Mara' },
    createdAt: min(2),
    text: '/edit Rename customers',
  },
  {
    id: 'c2',
    author: { id: 'jonas', name: 'Jonas' },
    createdAt: min(5),
    text: 'Launch discount too?',
  },
  { id: 'c3', author: { id: 'lena', name: 'Lena' }, createdAt: min(11), text: 'Looks great.' },
  {
    id: 'c4',
    author: { id: 'theo', name: 'Theo' },
    createdAt: min(18),
    text: '/edit Shorten the FAQ',
  },
];

const names = () =>
  [...document.querySelectorAll('li[class*="item"]')].map(
    (item) => item.querySelector('[class~="name"]')?.textContent
  );

describe('CommentsPanel', () => {
  it('lists the comments newest first with the count of edits to run', () => {
    render(<CommentsPanel comments={COMMENTS} now={NOW} />);
    expect(screen.getByRole('region', { name: 'Comments' })).toBeInTheDocument();
    expect(names()).toEqual(['Mara', 'Jonas', 'Lena', 'Theo']);
    expect(screen.getByRole('radiogroup', { name: 'Filter comments' })).toBeInTheDocument();
    expect(screen.getByText('2 edits to run', { exact: false })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Run edit' })).not.toBeInTheDocument();
  });

  it('filters and reports the filter', async () => {
    const onFilterChange = jest.fn();
    render(<CommentsPanel comments={COMMENTS} now={NOW} onFilterChange={onFilterChange} />);
    await userEvent.click(screen.getByRole('radio', { name: /Edits/ }));
    expect(onFilterChange).toHaveBeenCalledWith('edits');
    expect(names()).toEqual(['Mara', 'Theo']);
    await userEvent.click(screen.getByRole('radio', { name: 'Questions' }));
    expect(names()).toEqual(['Jonas']);
  });

  it('offers Show all when a filter finds nothing', async () => {
    render(<CommentsPanel comments={COMMENTS.slice(2)} now={NOW} defaultFilter="questions" />);
    expect(screen.getByText('No questions')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(names()).toEqual(['Lena', 'Theo']);
    expect(screen.getByRole('radio', { name: 'All' })).toHaveFocus();
  });

  it('sorts oldest first from the menu', async () => {
    const onSortChange = jest.fn();
    render(<CommentsPanel comments={COMMENTS} now={NOW} onSortChange={onSortChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sort comments' }));
    expect(await screen.findByRole('menuitemradio', { name: 'Newest first' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Oldest first' }));
    expect(onSortChange).toHaveBeenCalledWith('oldest');
    expect(names()).toEqual(['Theo', 'Lena', 'Jonas', 'Mara']);
  });

  it('runs an edit: Running…, then Edit applied and Undo', async () => {
    let finish: () => void = () => {};
    const onRunEdit = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    const onUndoEdit = jest.fn();
    render(
      <CommentsPanel comments={COMMENTS} now={NOW} onRunEdit={onRunEdit} onUndoEdit={onUndoEdit} />
    );
    await userEvent.click(screen.getAllByRole('button', { name: 'Run edit' })[0]);
    expect(onRunEdit).toHaveBeenCalledWith(COMMENTS[0]);
    const running = screen.getByRole('button', { name: 'Running…' });
    expect(running).toHaveAttribute('aria-disabled', 'true');
    expect(running).toHaveFocus();
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Edit applied');
    expect(screen.getAllByText('Edit applied')).toHaveLength(2);
    expect(screen.getByText('1 edit to run', { exact: false })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndoEdit).toHaveBeenCalledWith(COMMENTS[0]);
    expect(screen.getAllByRole('button', { name: 'Run edit' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Run edit' })[0]).toHaveFocus();
  });

  it('shows a failed edit with its message and Retry', async () => {
    const onRunEdit = jest.fn(() => Promise.reject(new Error('Page is locked')));
    render(<CommentsPanel comments={COMMENTS} now={NOW} onRunEdit={onRunEdit} />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Run edit' })[0]);
    expect(await screen.findByText('Edit failed: Page is locked')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRunEdit).toHaveBeenCalledTimes(2);
  });

  it('follows editStatus from the host', () => {
    render(
      <CommentsPanel
        now={NOW}
        onRunEdit={() => {}}
        comments={[
          { ...COMMENTS[0], editStatus: 'running' },
          { ...COMMENTS[3], editStatus: 'failed', editError: 'Locked' },
        ]}
      />
    );
    expect(screen.getByRole('button', { name: 'Running…' })).toBeInTheDocument();
    expect(screen.getByText('Edit failed: Locked')).toBeInTheDocument();
  });

  it('resolves and reopens a comment', async () => {
    const onResolvedChange = jest.fn();
    render(<CommentsPanel comments={COMMENTS} now={NOW} onResolvedChange={onResolvedChange} />);
    const item = screen.getByText('Launch discount too?').closest('li')!;
    const resolve = within(item).getByRole('button', { name: 'Resolve comment' });
    expect(resolve).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(resolve);
    expect(onResolvedChange).toHaveBeenCalledWith(COMMENTS[1], true);
    expect(item).toHaveAttribute('data-resolved', 'true');
    await userEvent.click(within(item).getByRole('button', { name: 'Reopen comment' }));
    expect(onResolvedChange).toHaveBeenLastCalledWith(COMMENTS[1], false);
  });

  it('adds a comment with the current user and announces comments from others', async () => {
    function Live() {
      const [comments, setComments] = useState(COMMENTS);
      return (
        <>
          <button
            type="button"
            onClick={() =>
              setComments((c) => [
                ...c,
                { id: 'x', author: { id: 'sofia', name: 'Sofia' }, createdAt: NOW, text: 'Hi' },
              ])
            }
          >
            arrive
          </button>
          <CommentsPanel
            comments={comments}
            now={NOW}
            currentUser={{ id: 'noah', name: 'Noah' }}
            onAdd={(text) =>
              setComments((c) => [
                ...c,
                { id: `n${c.length}`, author: { id: 'noah', name: 'Noah' }, createdAt: NOW, text },
              ])
            }
          />
        </>
      );
    }
    render(<Live />);
    const field = screen.getByRole('textbox', { name: 'Add a comment' });
    expect(field).toHaveAttribute('placeholder', 'Add a comment or /edit…');
    await userEvent.type(field, '/edit Make it green{Enter}');
    expect(names()[0]).toBe('Noah');
    await userEvent.type(field, 'Thanks');
    await userEvent.click(screen.getByRole('button', { name: 'Send comment' }));
    expect(names()[0]).toBe('Noah');
    expect(field).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('');
    await userEvent.click(screen.getByRole('button', { name: 'arrive' }));
    expect(screen.getByRole('status')).toHaveTextContent('New comment from Sofia');
  });

  it('shows loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { unmount } = render(<CommentsPanel comments={[]} loading />);
    expect(screen.getByRole('region', { name: 'Comments' })).toHaveAttribute('aria-busy', 'true');
    unmount();
    const second = render(<CommentsPanel comments={[]} error="Offline" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
    second.unmount();
    render(<CommentsPanel comments={[]} onAdd={() => {}} />);
    expect(screen.getByText('No comments yet')).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });
});
