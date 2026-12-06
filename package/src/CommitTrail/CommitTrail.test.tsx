import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, within } from '@testing-library/react';
import type { TrailCommit } from './commit-trail';
import { CommitTrail } from './CommitTrail';
import {
  COMMIT_TRAIL_FIXTURE,
  COMMIT_TRAIL_NOW,
  COMMIT_TRAIL_PENDING,
  COMMIT_TRAIL_REFS,
} from './fixtures';

function trail() {
  return screen.getByRole('list', { name: 'Commits – main' });
}

function rowButton(name: RegExp) {
  return within(trail()).getByRole('button', { name });
}

function setup(props: Partial<React.ComponentProps<typeof CommitTrail>> = {}) {
  return render(
    <CommitTrail
      commits={COMMIT_TRAIL_FIXTURE}
      branches={['main', 'invoice-pdf', 'tax-rates']}
      refs={COMMIT_TRAIL_REFS}
      now={COMMIT_TRAIL_NOW}
      {...props}
    />
  );
}

describe('CommitTrail', () => {
  it('shows the branch, the count and one row per commit', () => {
    setup();
    const section = screen.getByRole('region', { name: 'main' });
    expect(section).toHaveTextContent('5 commits');
    const rows = within(trail()).getAllByRole('button');
    expect(rows).toHaveLength(5);
    expect(rows[0]).toHaveAccessibleName(
      'Bump version in package.json v3.1.0 – Mara Lind Release 26m'
    );
    expect(rows[0]).toHaveTextContent('Release');
    expect(rows[0]).toHaveTextContent('26m');
    expect(rows[2]).toHaveTextContent('Fix');
  });

  it('keeps the full message as a title on its text but not on its chips', () => {
    setup();
    const bump = rowButton(/^Bump version/);
    const chip = within(bump).getByText('package.json');
    expect(chip.closest('[title]')).toBeNull();
    expect(within(bump).getByText(/^Bump version in/)).toHaveAttribute(
      'title',
      'Bump version in package.json'
    );
  });

  it('opens one commit at a time with its author, date, hash, files, counts and body', async () => {
    setup();
    const bump = rowButton(/^Bump version/);
    expect(bump).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(bump);
    expect(bump).toHaveAttribute('aria-expanded', 'true');
    const details = document.getElementById(bump.getAttribute('aria-controls')!)!;
    expect(details).not.toHaveAttribute('inert');
    expect(details).toHaveTextContent('Mara Lind');
    expect(details).toHaveTextContent('a41c7e2');
    expect(details).toHaveTextContent('2 files');
    expect(details).toHaveTextContent('+14');
    expect(details).toHaveTextContent('−3');
    expect(details).toHaveTextContent('Bumps the version and closes the 3.1 milestone.');
    expect(within(details).getByRole('button', { name: 'Copy hash' })).toBeInTheDocument();

    const fix = rowButton(/^Fix rounding/);
    await userEvent.click(fix);
    expect(fix).toHaveAttribute('aria-expanded', 'true');
    expect(bump).toHaveAttribute('aria-expanded', 'false');
    expect(bump.closest('li')).toHaveAttribute('data-dim');
  });

  it('folds and unfolds the commits a merge brought in', async () => {
    const onExpandedChange = jest.fn();
    setup({ onExpandedChange });
    const merge = rowButton(/^Merge invoice-pdf into main.*3 commits/);
    const panel = document.getElementById(merge.getAttribute('aria-controls')!)!;
    expect(merge).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    await userEvent.click(merge);
    expect(onExpandedChange).toHaveBeenLastCalledWith(['9b7e01c3aa52']);
    expect(merge).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');
    const embed = within(panel).getByRole('button', {
      name: /Embed fonts.*Tomás Reyes with Claude/,
    });
    await userEvent.click(embed);
    expect(embed).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(merge);
    expect(merge).toHaveAttribute('aria-expanded', 'false');
    expect(embed).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves between rows with the arrow keys, Home and End, and closes with Escape', async () => {
    setup({ defaultExpanded: ['9b7e01c3aa52'] });
    const rows = within(trail()).getAllByRole('button', { hidden: false });
    expect(rows.filter((row) => row.tabIndex === 0)).toHaveLength(1);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Switch branch: main' })).toHaveFocus();
    await userEvent.tab();
    expect(rows[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await act(() => new Promise((resolve) => window.requestAnimationFrame(resolve)));
    expect(rowButton(/^Merge invoice-pdf/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await act(() => new Promise((resolve) => window.requestAnimationFrame(resolve)));
    expect(rowButton(/^Render line items/)).toHaveFocus();
    await userEvent.keyboard('{End}');
    await act(() => new Promise((resolve) => window.requestAnimationFrame(resolve)));
    const last = rowButton(/^Document the webhook/);
    expect(last).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(last).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    expect(last).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Home}');
    await act(() => new Promise((resolve) => window.requestAnimationFrame(resolve)));
    expect(rows[0]).toHaveFocus();
  });

  it('folds the merge of a focused branch commit with Escape', async () => {
    setup({ defaultExpanded: ['9b7e01c3aa52'] });
    const child = rowButton(/^Embed fonts/);
    act(() => child.focus());
    await userEvent.keyboard('{Escape}');
    await act(() => new Promise((resolve) => window.requestAnimationFrame(resolve)));
    const merge = rowButton(/^Merge invoice-pdf/);
    expect(merge).toHaveAttribute('aria-expanded', 'false');
    expect(merge).toHaveFocus();
  });

  it('works controlled', async () => {
    function Controlled() {
      const [open, setOpen] = useState<string | null>('e02c6d9f4a17');
      return (
        <>
          <span data-testid="open">{open ?? 'none'}</span>
          <CommitTrail
            commits={COMMIT_TRAIL_FIXTURE}
            branch="main"
            now={COMMIT_TRAIL_NOW}
            open={open}
            onOpenChange={setOpen}
          />
        </>
      );
    }
    render(<Controlled />);
    const fix = rowButton(/^Fix rounding/);
    expect(fix).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(fix);
    expect(screen.getByTestId('open')).toHaveTextContent('none');
  });

  it('shows a commit that is still being written and announces it when it lands', async () => {
    const landedCommit: TrailCommit = {
      ...COMMIT_TRAIL_PENDING,
      pending: false,
      at: COMMIT_TRAIL_NOW,
    };
    function Live() {
      const [commits, setCommits] = useState([COMMIT_TRAIL_PENDING, ...COMMIT_TRAIL_FIXTURE]);
      return (
        <>
          <button type="button" onClick={() => setCommits([landedCommit, ...COMMIT_TRAIL_FIXTURE])}>
            land
          </button>
          <CommitTrail commits={commits} branch="main" now={COMMIT_TRAIL_NOW} />
        </>
      );
    }
    render(<Live />);
    const group = screen.getByRole('group', {
      name: 'Claude: Committing – Retry failed webhooks in queue.ts',
    });
    expect(group).toHaveTextContent('Committing');
    expect(group).not.toHaveTextContent('Fix');
    expect(screen.getByRole('region', { name: 'main' })).toHaveTextContent('5 commits');

    await userEvent.click(screen.getByRole('button', { name: 'land' }));
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    const row = rowButton(/^Retry failed webhooks/);
    expect(row.querySelector('[data-landed]')).not.toBeNull();
    expect(row).toHaveTextContent('Fix');
    expect(row).toHaveTextContent('now');
    expect(
      screen.getByText('Claude committed: Retry failed webhooks in queue.ts')
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'main' })).toHaveTextContent('6 commits');
  });

  it('switches branches from the title menu', async () => {
    const onBranchChange = jest.fn();
    setup({ onBranchChange });
    await userEvent.click(screen.getByRole('button', { name: 'Switch branch: main' }));
    const menu = await screen.findByRole('menu');
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'tax-rates' }));
    expect(onBranchChange).toHaveBeenCalledWith('tax-rates');
    expect(screen.getByRole('button', { name: 'Switch branch: tax-rates' })).toBeInTheDocument();
  });

  it('renders kinds of its own and renamed labels', () => {
    render(
      <CommitTrail
        commits={[{ id: 'x1', message: 'Polish the header', author: { name: 'Ines' }, kind: 'ui' }]}
        kinds={{ ui: { label: 'UI', color: 'pink' } }}
        title="Release 3.1"
        now={COMMIT_TRAIL_NOW}
        labels={{ commits: (count) => `${count} Commits`, branchCommits: (name) => `Log ${name}` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Release 3.1' })).toHaveTextContent('1 Commits');
    expect(screen.getByRole('list', { name: 'Log Release 3.1' })).toHaveTextContent('UI');
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<CommitTrail commits={[]} branch="main" loading />);
    expect(screen.getByRole('list', { name: 'Loading commits' })).toHaveAttribute('aria-busy');

    rerender(<CommitTrail commits={[]} branch="main" />);
    expect(screen.getByText('No commits yet')).toBeInTheDocument();
    expect(
      screen.getByText('Commits the agent makes on this branch show up here.')
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'main' })).not.toHaveTextContent('0 commits');

    rerender(
      <CommitTrail
        commits={[]}
        branch="main"
        error="Could not load the history."
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Could not load the history.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('marks a trail with older commits', () => {
    setup({ hasMore: true, total: 120 });
    expect(trail()).toHaveAttribute('data-more');
    expect(screen.getByRole('region', { name: 'main' })).toHaveTextContent('120 commits');
    expect(screen.getByText('Older commits follow')).toBeInTheDocument();
  });

  it('shows an untitled commit and a free-form age', () => {
    render(
      <CommitTrail
        commits={[{ id: 'z9', message: '  ', author: { name: 'Ines' }, at: 'yesterday' }]}
        branch="main"
        now={COMMIT_TRAIL_NOW}
      />
    );
    const row = rowButton(/^Untitled commit – Ines/);
    expect(row).toHaveTextContent('yesterday');
  });
});
