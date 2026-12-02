import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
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
    const bar = screen.getByRole('progressbar', { name: 'Setup guide' });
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
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'Готово 1 из 5');
    expect(screen.getByRole('button', { name: 'Свернуть' })).toBeInTheDocument();
  });
});
