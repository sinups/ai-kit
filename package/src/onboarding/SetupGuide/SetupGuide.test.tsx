import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { SetupGuide, type SetupGuideGroup } from './SetupGuide';

const GROUPS: SetupGuideGroup[] = [
  {
    id: 'tools',
    title: 'Connect your tools',
    tasks: [
      { id: 'mcp', label: 'Add an MCP server', done: true },
      { id: 'key', label: 'Add an API key' },
    ],
  },
  {
    id: 'agent',
    title: 'Create your first agent',
    tasks: [
      { id: 'name', label: 'Name the agent' },
      { id: 'prompt', label: 'Write the instructions' },
    ],
  },
  {
    id: 'team',
    title: 'Invite your team',
    tasks: [{ id: 'invite', label: 'Send an invite' }],
  },
];

const groupButton = (name: string) => screen.getByRole('button', { name });

describe('onboarding/SetupGuide', () => {
  it('opens the first unfinished group and reports the progress', () => {
    render(<SetupGuide groups={GROUPS} />);

    expect(screen.getByRole('region', { name: 'Setup guide' })).toBeInTheDocument();
    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'true');
    expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'false');
    const bar = screen.getByRole('progressbar', { name: 'Setup guide progress' });
    expect(bar).toHaveAttribute('aria-valuenow', '20');
    expect(bar).toHaveAttribute('aria-valuetext', '1 of 5 tasks done');
    expect(screen.getByText('1/5')).toBeInTheDocument();
  });

  it('unlocks the tasks in order', async () => {
    render(<SetupGuide groups={GROUPS} defaultOpened={['tools', 'agent']} />);

    expect(screen.getByRole('button', { name: 'Add an MCP server' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Add an API key' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Name the agent' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Add an API key' }));
    expect(screen.getByRole('button', { name: 'Name the agent' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Write the instructions' })).toBeDisabled();
  });

  it('folds a finished group and opens the next one', async () => {
    const onChange = jest.fn();
    render(<SetupGuide groups={GROUPS} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add an API key' }));
    expect(onChange).toHaveBeenLastCalledWith(['mcp', 'key']);
    expect(groupButton('Connect your tools')).toHaveAttribute('data-done');

    await waitFor(() =>
      expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'true')
    );
    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'false');
  });

  it('unticks a finished task', async () => {
    const onChange = jest.fn();
    render(<SetupGuide groups={GROUPS} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add an MCP server' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole('button', { name: 'Add an MCP server' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(screen.getByRole('button', { name: 'Add an API key' })).toBeDisabled();
  });

  it('opens and closes a group from the keyboard and keeps a closed group inert', async () => {
    render(<SetupGuide groups={GROUPS} />);

    const header = groupButton('Create your first agent');
    expect(document.getElementById(header.getAttribute('aria-controls')!)).toHaveAttribute('inert');
    header.focus();
    await userEvent.keyboard('{Enter}');
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(header.getAttribute('aria-controls')!)).not.toHaveAttribute(
      'inert'
    );
    await userEvent.keyboard(' ');
    expect(header).toHaveAttribute('aria-expanded', 'false');
  });

  it('follows the done ids of the host', async () => {
    function Host() {
      const [done, setDone] = useState<string[]>(['mcp', 'key']);
      return <SetupGuide groups={GROUPS} done={done} onChange={setDone} />;
    }
    render(<Host />);

    expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Name the agent' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
  });

  it('minimizes the panel to its header', async () => {
    const onMinimizedChange = jest.fn();
    render(<SetupGuide groups={GROUPS} onMinimizedChange={onMinimizedChange} />);

    const toggle = screen.getByRole('button', { name: 'Minimize' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    expect(onMinimizedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Expand' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByRole('region')).toHaveAttribute('data-minimized');
  });

  it('shows Edit and close only when the host handles them', async () => {
    const onEdit = jest.fn();
    const onClose = jest.fn();
    const { rerender } = render(<SetupGuide groups={GROUPS} withMinimize={false} />);
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Minimize' })).toBeNull();

    rerender(<SetupGuide groups={GROUPS} onEdit={onEdit} onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('speaks the labels of the host', () => {
    render(
      <SetupGuide
        groups={GROUPS}
        labels={{ title: 'Настройка', progress: 'Готово {done} из {total}', minimize: 'Свернуть' }}
      />
    );

    expect(screen.getByRole('region', { name: 'Настройка' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Настройка' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'Готово 1 из 5');
    expect(screen.getByRole('button', { name: 'Свернуть' })).toBeInTheDocument();
  });

  it('moves focus to the next open task when a finished group folds', async () => {
    render(<SetupGuide groups={GROUPS} />);

    const last = screen.getByRole('button', { name: 'Add an API key' });
    last.focus();
    await userEvent.keyboard(' ');

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Name the agent' })).toHaveFocus()
    );
    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves focus to the folded header when nothing is left to open', async () => {
    render(<SetupGuide groups={[GROUPS[2]]} defaultOpened={['team']} />);

    screen.getByRole('button', { name: 'Send an invite' }).focus();
    await userEvent.keyboard(' ');

    await waitFor(() => expect(groupButton('Invite your team')).toHaveFocus());
    expect(groupButton('Invite your team')).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the group open when the last task is unticked before it folds', async () => {
    const onChange = jest.fn();
    render(<SetupGuide groups={GROUPS} onChange={onChange} />);

    const last = screen.getByRole('button', { name: 'Add an API key' });
    await userEvent.click(last);
    await userEvent.click(last);
    expect(onChange).toHaveBeenLastCalledWith(['mcp']);

    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'true');
    expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('1/5')).toBeInTheDocument();
  });

  it('folds a group finished by the host without a click', async () => {
    function Host() {
      const [done, setDone] = useState<string[]>(['mcp']);
      return (
        <>
          <button type="button" onClick={() => setDone(['mcp', 'key'])}>
            Server connected
          </button>
          <SetupGuide groups={GROUPS} done={done} />
        </>
      );
    }
    render(<Host />);

    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Server connected' }));
    expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'false');

    await waitFor(() =>
      expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'true')
    );
    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not fold groups that were finished at mount', async () => {
    render(<SetupGuide groups={GROUPS} done={['mcp', 'key']} defaultOpened={['tools', 'agent']} />);

    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'true');
  });

  it('folds at once with reduced motion', async () => {
    const matchMedia = window.matchMedia;
    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
      ...matchMedia(query),
      matches: query.includes('reduce'),
    }));
    try {
      render(<SetupGuide groups={GROUPS} />);
      await userEvent.click(screen.getByRole('button', { name: 'Add an API key' }));
      expect(groupButton('Connect your tools')).toHaveAttribute('aria-expanded', 'false');
      expect(groupButton('Create your first agent')).toHaveAttribute('aria-expanded', 'true');
    } finally {
      window.matchMedia = matchMedia;
    }
  });

  it('clears the fold timer on unmount', async () => {
    jest.useFakeTimers();
    try {
      const { unmount } = render(<SetupGuide groups={GROUPS} />);
      fireEvent.click(screen.getByRole('button', { name: 'Add an API key' }));
      unmount();
      expect(jest.getTimerCount()).toBe(0);
    } finally {
      jest.useRealTimers();
    }
  });

  it('keeps a minimized body inert and its bar hidden from the tree in the default look', async () => {
    render(<SetupGuide groups={GROUPS} minimized />);

    const toggle = screen.getByRole('button', { name: 'Expand' });
    const body = document.getElementById(toggle.getAttribute('aria-controls')!);
    expect(body).toHaveAttribute('inert');
    expect(
      screen.getByRole('progressbar', { hidden: true }).closest('[data-folded]')
    ).not.toBeNull();
  });

  it('starts from defaultDone and formats numbers in the given locale', () => {
    const many: SetupGuideGroup[] = [
      {
        id: 'bulk',
        title: 'Import',
        tasks: Array.from({ length: 1200 }, (_, index) => ({
          id: `t${index}`,
          label: `Task ${index}`,
        })),
      },
    ];
    render(<SetupGuide groups={many} defaultDone={['t0']} locale="de-DE" />);

    expect(screen.getByText('1/1.200')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      '1 of 1.200 tasks done'
    );
  });

  it('shows an empty guide as 0 of 0 and never finishes a group without tasks', () => {
    const { rerender } = render(<SetupGuide groups={[]} />);
    expect(screen.getByText('0/0')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');

    rerender(<SetupGuide groups={[{ id: 'empty', title: 'Nothing yet', tasks: [] }]} />);
    expect(groupButton('Nothing yet')).not.toHaveAttribute('data-done');
    expect(screen.getByRole('region')).not.toHaveAttribute('data-complete');
  });

  it('shows the full text of a cut label as a tooltip', () => {
    render(<SetupGuide groups={GROUPS} />);

    const label = screen.getByText('Add an API key').parentElement!;
    Object.defineProperty(label, 'scrollWidth', { configurable: true, value: 300 });
    Object.defineProperty(label, 'clientWidth', { configurable: true, value: 120 });
    fireEvent.pointerEnter(label);
    expect(label).toHaveAttribute('title', 'Add an API key');

    Object.defineProperty(label, 'scrollWidth', { configurable: true, value: 120 });
    fireEvent.pointerEnter(label);
    expect(label).not.toHaveAttribute('title');
  });
});
