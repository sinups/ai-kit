import React from 'react';
import { act } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { setElementWidth } from '../../primitives/_testing/element-width';
import { createTaskFixtures } from '../fixtures';
import { BackgroundTasksDrawer } from './BackgroundTasksDrawer';
import { BackgroundTasksPanel } from './BackgroundTasksPanel';

const NOW = new Date('2026-09-17T12:00:00Z').getTime();
const tasks = createTaskFixtures(NOW);

describe('tasks/BackgroundTasksPanel', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('opens a task when narrow and goes back through subtasks', async () => {
    const onSelectedIdChange = jest.fn();
    render(<BackgroundTasksPanel tasks={tasks} onSelectedIdChange={onSelectedIdChange} />);

    await userEvent.click(screen.getByText('Review pull request #482'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Output' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: /Subtasks/ }));
    await userEvent.click(screen.getByText('Security scan'));
    expect(onSelectedIdChange).toHaveBeenLastCalledWith('security-agent');
    expect(screen.getByText('No findings')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'All tasks' }));
    expect(onSelectedIdChange).toHaveBeenLastCalledWith('review-agent');
    await userEvent.click(screen.getByRole('button', { name: 'All tasks' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  describe('wide', () => {
    let restore: () => void;
    beforeEach(() => {
      restore = setElementWidth(1000);
    });
    afterEach(() => restore());

    it('draws renderIcon in the list and in the header of the detail', async () => {
      render(
        <BackgroundTasksPanel
          tasks={tasks}
          defaultSelectedId="tests-shell"
          renderIcon={(task) => <svg data-testid={`icon-${task.id}`} />}
        />
      );
      expect(await screen.findByRole('listbox')).toBeInTheDocument();
      const detail = document.querySelector('[data-column="detail"]')!;
      expect(detail.querySelector('[data-testid="icon-tests-shell"]')).not.toBeNull();
      expect(
        screen.getByRole('listbox').querySelectorAll(`[data-testid="icon-${tasks[0].id}"]`).length
      ).toBeGreaterThan(0);
    });

    it('shows the list and the detail side by side', async () => {
      render(<BackgroundTasksPanel tasks={tasks} defaultSelectedId="tests-shell" />);

      expect(await screen.findByRole('listbox')).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^Review pull request/ })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getAllByText('yarn jest src/billing').length).toBeGreaterThan(0);
    });
  });

  it('renders inside a drawer with a status pill and marks the search for autofocus', async () => {
    render(<BackgroundTasksDrawer opened onClose={jest.fn()} tasks={tasks} />);
    expect(await screen.findByText('Background tasks')).toBeInTheDocument();
    expect(document.querySelector('.mantine-Drawer-inner')).toHaveClass('ae-overlay-inner');
    expect(document.querySelector('[data-autofocus="true"]')).toContainElement(
      screen.getByRole('button', { name: 'Search tasks' })
    );
    expect(
      screen.getAllByRole('status').find((node) => node.dataset.part !== 'announcer')
    ).toHaveTextContent('4 running · 1 queued · 1 failed');
  });

  it('renders a header on the inner edge and a compact search toggle', async () => {
    render(<BackgroundTasksPanel tasks={tasks} header={<h2>Background tasks</h2>} compact />);
    expect(screen.getByRole('heading', { name: 'Background tasks' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Search tasks' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Search tasks' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Search tasks' }), 'lint');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Search tasks' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('option').length).toBeGreaterThan(1);
  });

  it('keeps keyboard focus through list, detail, subtask and back when narrow', async () => {
    render(<BackgroundTasksPanel tasks={tasks} />);

    const row = screen.getByRole('option', { name: /^Review pull request/ });
    act(() => row.focus());
    await userEvent.keyboard('{Enter}');
    const back = screen.getByRole('button', { name: 'All tasks' });
    expect(back).toHaveFocus();

    await userEvent.click(screen.getByRole('tab', { name: /Subtasks/ }));
    await userEvent.click(screen.getByText('Security scan'));
    expect(screen.getByText('No findings')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All tasks' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('tab', { name: /Subtasks/ })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('option', { name: /^Review pull request/ })).toHaveFocus();
  });

  it('follows a controlled selectedId and reports the next one', async () => {
    const onSelectedIdChange = jest.fn();
    const { rerender } = render(
      <BackgroundTasksPanel
        tasks={tasks}
        selectedId="lint"
        onSelectedIdChange={onSelectedIdChange}
      />
    );
    expect(screen.getByText('Fixed 4 problems in 3 files')).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'All tasks' }));
    expect(onSelectedIdChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    rerender(
      <BackgroundTasksPanel
        tasks={tasks}
        selectedId={null}
        onSelectedIdChange={onSelectedIdChange}
      />
    );
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('shows the loading, error and empty states of the list', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<BackgroundTasksPanel tasks={[]} loading />);
    expect(screen.getByRole('status', { name: 'Loading' })).toHaveAttribute('aria-busy', 'true');

    rerender(<BackgroundTasksPanel tasks={[]} error="Could not load tasks" onRetry={onRetry} />);
    expect(screen.getByText('Could not load tasks')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(<BackgroundTasksPanel tasks={[]} />);
    expect(screen.getByText('No background tasks')).toBeInTheDocument();
  });

  it('announces the counts in the panel and leaves it to the pill in the drawer', async () => {
    const { unmount } = render(<BackgroundTasksPanel tasks={tasks} />);
    expect(document.querySelector('[data-part="summary"]')).toHaveTextContent(
      '2 running, 1 queued, 1 failed'
    );
    unmount();

    render(<BackgroundTasksDrawer opened onClose={jest.fn()} tasks={tasks} />);
    expect(
      (await screen.findAllByRole('status')).find((node) => node.dataset.part !== 'announcer')
    ).toBeInTheDocument();
    expect(document.querySelector('[data-part="summary"]')).not.toBeInTheDocument();
  });

  it('limits the list with maxVisible', () => {
    render(<BackgroundTasksPanel tasks={tasks} maxVisible={2} />);
    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Show all' })).toBeInTheDocument();
  });

  describe('wide focus', () => {
    let restore: () => void;
    beforeEach(() => {
      restore = setElementWidth(1000);
    });
    afterEach(() => restore());

    it('moves focus to the detail when a subtask replaces it', async () => {
      render(<BackgroundTasksPanel tasks={tasks} defaultSelectedId="review-agent" />);

      await userEvent.click(await screen.findByRole('tab', { name: /Subtasks/ }));
      await userEvent.click(screen.getByText('Security scan'));
      expect(screen.getByText('No findings')).toBeInTheDocument();
      expect(document.querySelector('[data-column="detail"]')).toHaveFocus();
    });
  });
});
