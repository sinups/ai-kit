import React from 'react';
import { MantineProvider } from '@mantine/core';
import { act, render as renderPlain } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { summarizeChanges } from '../file-tree';
import { DIFF_FIXTURES } from '../fixtures';
import { DiffFileList } from './DiffFileList';

describe('diff/DiffFileList', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('lists files with directory, status, counts and a summary', () => {
    render(
      <DiffFileList
        changes={DIFF_FIXTURES}
        selectedPath="packages/billing/src/types.ts"
        viewedPaths={['packages/billing/src/invoice.ts']}
        decisions={{ 'packages/billing/package.json': 'rejected' }}
      />
    );

    expect(screen.getAllByRole('option')).toHaveLength(7);
    expect(screen.getByRole('option', { name: /types\.ts/ })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText('7 files changed')).toBeInTheDocument();
    expect(screen.getByText('docs/billing.md → docs/billing/')).toBeInTheDocument();
    expect(screen.getByLabelText('Deleted')).toHaveTextContent('D');
    expect(screen.getByLabelText('Viewed')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
    const { additions, deletions } = summarizeChanges(DIFF_FIXTURES);
    expect(screen.getAllByText(`+${additions}`)).not.toHaveLength(0);
    expect(screen.getAllByText(`−${deletions}`)).not.toHaveLength(0);
  });

  it('filters by path and selects a file', async () => {
    const onSelect = jest.fn();
    render(<DiffFileList changes={DIFF_FIXTURES} onSelect={onSelect} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Filter files' }), 'legacy');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.click(screen.getByRole('option'));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ status: 'deleted' }));

    await userEvent.type(screen.getByRole('textbox', { name: 'Filter files' }), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No matching files');
  });

  it('drops the status filter when no file with that status is left', async () => {
    const { rerender } = render(<DiffFileList changes={DIFF_FIXTURES} />);

    await userEvent.click(screen.getByRole('combobox', { name: 'Change status' }));
    await userEvent.click(screen.getByRole('option', { name: /^Deleted \(/ }));
    expect(screen.getAllByRole('option')).toHaveLength(1);

    const remaining = DIFF_FIXTURES.filter((change) => change.status !== 'deleted');
    rerender(<DiffFileList changes={remaining} />);
    expect(screen.getAllByRole('option')).toHaveLength(remaining.length);
  });

  it('marks a file that arrives later as new only while its entrance plays', () => {
    jest.useFakeTimers();
    try {
      const [first, second] = DIFF_FIXTURES;
      const { rerender, container } = renderPlain(<DiffFileList changes={[first]} />, {
        wrapper: MantineProvider,
      });
      expect(container.querySelector('[data-new]')).toBeNull();

      rerender(<DiffFileList changes={[first, second]} />);
      const fresh = container.querySelectorAll('[data-new]');
      expect(fresh).toHaveLength(1);
      expect(fresh[0].closest('[role="option"]') ?? fresh[0]).toHaveTextContent(
        second.path.split('/').pop()!
      );

      act(() => {
        jest.advanceTimersByTime(420);
      });
      expect(container.querySelector('[data-new]')).toBeNull();

      rerender(<DiffFileList changes={[first]} />);
      rerender(<DiffFileList changes={[first, second]} />);
      expect(container.querySelector('[data-new]')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('shows a folder tree with collapsible folders', async () => {
    const onSelect = jest.fn();
    render(<DiffFileList changes={DIFF_FIXTURES} onSelect={onSelect} defaultView="tree" />);

    expect(screen.getByRole('tree')).toBeInTheDocument();
    expect(screen.getByText('packages/billing')).toBeInTheDocument();
    expect(screen.getByText('legacy')).toBeInTheDocument();

    await userEvent.click(screen.getByText('packages/billing'));
    expect(screen.queryByText('invoice.ts')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('packages/billing'));
    await userEvent.click(screen.getByText('invoice.ts'));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'packages/billing/src/invoice.ts' })
    );
  });

  it('switches the view and reports it', async () => {
    const onViewChange = jest.fn();
    render(<DiffFileList changes={DIFF_FIXTURES} onViewChange={onViewChange} />);
    await userEvent.click(screen.getByText('Tree'));
    expect(onViewChange).toHaveBeenCalledWith('tree');
    expect(screen.getByRole('tree')).toBeInTheDocument();
  });

  it('renders empty, loading and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<DiffFileList changes={[]} />);
    expect(screen.getByText('No changes')).toBeInTheDocument();

    rerender(<DiffFileList changes={[]} loading />);
    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<DiffFileList changes={[]} error="Could not load the diff" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('keeps one ghost toolbar row when compact', async () => {
    const onViewChange = jest.fn();
    render(
      <DiffFileList changes={DIFF_FIXTURES} compact searchAutofocus onViewChange={onViewChange} />
    );

    const searchButton = screen.getByRole('button', { name: 'Filter files' });
    expect(searchButton).not.toHaveAttribute('data-autofocus');
    const focusTarget = document.querySelector('[data-autofocus="true"]');
    expect(focusTarget).toHaveAttribute('tabindex', '-1');
    expect(focusTarget).toContainElement(searchButton);
    expect(screen.getByText('7 files changed')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Tree' }));
    expect(onViewChange).toHaveBeenCalledWith('tree');
    expect(screen.getByRole('button', { name: 'Tree' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(searchButton);
    await userEvent.type(screen.getByRole('textbox', { name: 'Filter files' }), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No matching files');
    await userEvent.click(screen.getByRole('button', { name: 'Close search' }));
    expect(screen.queryByRole('textbox', { name: 'Filter files' })).not.toBeInTheDocument();
    expect(screen.getByRole('tree')).toBeInTheDocument();
  });

  it('sizes each row bar against the largest change', () => {
    const { container } = render(
      <DiffFileList
        changes={[
          { path: 'a.ts', status: 'modified', additions: 3, deletions: 1 },
          { path: 'b.ts', status: 'modified', additions: 1, deletions: 0 },
        ]}
      />
    );
    const widths = [...container.querySelectorAll('[aria-hidden="true"] > span')].map(
      (bar) => (bar as HTMLElement).style.width
    );
    expect(widths).toEqual(['75%', '25%', '25%', '0%']);
  });
  it('gives tree rows their level, open state and one tab stop on the selected file', () => {
    render(
      <DiffFileList
        changes={DIFF_FIXTURES}
        defaultView="tree"
        selectedPath="packages/billing/src/types.ts"
      />
    );
    const folder = screen.getByText('packages/billing').closest('[role="treeitem"]')!;
    expect(folder).toHaveAttribute('aria-level', '1');
    expect(folder).toHaveAttribute('aria-expanded', 'true');
    const file = screen.getByText('types.ts').closest('[role="treeitem"]')!;
    expect(file).not.toHaveAttribute('aria-expanded');
    expect(Number(file.getAttribute('aria-level'))).toBeGreaterThan(1);
    expect(file).toHaveAttribute('tabindex', '0');
    const stops = [...document.querySelectorAll('[role="treeitem"]')].filter(
      (item) => item.getAttribute('tabindex') === '0'
    );
    expect(stops).toEqual([file]);
    expect(screen.getByRole('tree').getAttribute('style')).toContain(
      '--level-offset: var(--dfl-level)'
    );
    expect(screen.getByRole('tree').getAttribute('style')).toContain('--dfl-depth: 3');
  });

  it('selects with Enter and Space, toggles folders and jumps with Home, End and letters', async () => {
    const onSelect = jest.fn();
    render(<DiffFileList changes={DIFF_FIXTURES} defaultView="tree" onSelect={onSelect} />);
    const items = () => [...document.querySelectorAll<HTMLElement>('[role="treeitem"]')];

    const file = screen.getByText('types.ts').closest<HTMLElement>('[role="treeitem"]')!;
    file.focus();
    await userEvent.keyboard(' ');
    expect(onSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ path: 'packages/billing/src/types.ts' })
    );

    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(items()[items().length - 1]);
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(items()[0]);

    await userEvent.keyboard('i');
    expect(document.activeElement).toHaveTextContent('invoice');

    const folder = screen.getByText('packages/billing').closest<HTMLElement>('[role="treeitem"]')!;
    folder.focus();
    await userEvent.keyboard('{Enter}');
    expect(folder).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('types.ts')).not.toBeInTheDocument();
    await userEvent.keyboard(' ');
    expect(folder).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps the tree row of a binary file without counts and shows long names in full', () => {
    render(<DiffFileList changes={DIFF_FIXTURES} defaultView="tree" />);
    expect(screen.queryByText('Binary file')).not.toBeInTheDocument();
    expect(screen.getByText('invoice-logo.png')).toHaveAttribute('title', 'invoice-logo.png');
  });

  it('names the decision of a tree row in its badge and in the compact mark for narrow rows', () => {
    const { container } = render(
      <DiffFileList
        changes={DIFF_FIXTURES}
        defaultView="tree"
        decisions={{ 'packages/billing/package.json': 'rejected' }}
      />
    );
    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Rejected' })).toHaveAttribute(
      'data-decision',
      'rejected'
    );
    expect(container.querySelectorAll('[data-diff-stats-bar]').length).toBeGreaterThan(0);
  });

  it('names the view switch and follows a controlled view and custom labels', async () => {
    const onViewChange = jest.fn();
    const { rerender } = render(
      <DiffFileList
        changes={DIFF_FIXTURES}
        view="list"
        onViewChange={onViewChange}
        labels={{ viewList: 'Flat', viewTree: 'Folders', noMatchingFiles: 'Nothing here' }}
      />
    );
    expect(screen.getByRole('radiogroup', { name: 'Flat / Folders' })).toBeInTheDocument();
    await userEvent.click(screen.getByText('Folders'));
    expect(onViewChange).toHaveBeenCalledWith('tree');
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();

    rerender(
      <DiffFileList
        changes={DIFF_FIXTURES}
        view="tree"
        onViewChange={onViewChange}
        labels={{ viewList: 'Flat', viewTree: 'Folders', noMatchingFiles: 'Nothing here' }}
      />
    );
    expect(screen.getByRole('tree')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: 'Filter files' }), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing here');
  });

  it('marks a file that arrives later as new in the tree too', () => {
    const [first, second] = DIFF_FIXTURES;
    const { rerender, container } = renderPlain(
      <DiffFileList changes={[first]} defaultView="tree" />,
      { wrapper: MantineProvider }
    );
    rerender(<DiffFileList changes={[first, second]} defaultView="tree" />);
    const fresh = container.querySelectorAll('[data-new]');
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toHaveTextContent(second.path.split('/').pop()!);
  });
});
