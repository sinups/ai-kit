import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { StatusPanel } from './StatusPanel';

describe('model-settings/StatusPanel', () => {
  it('summarizes the environment and counts MCP servers per status', () => {
    render(
      <StatusPanel
        version="2.1.0"
        model="Qwen 2.5 Coder 32B"
        account={{ email: 'dev@example.com', plan: 'Max' }}
        cwd="/home/dev/project"
        mcpServers={[
          { name: 'git', status: 'success' },
          { name: 'issues', status: 'success' },
          { name: 'errors', status: 'error' },
        ]}
        memoryFiles={[{ path: 'AGENTS.md', tokens: 1200 }]}
        context={{ used: 45_000, total: 200_000 }}
      />
    );

    expect(screen.getByText('2.1.0')).toBeInTheDocument();
    expect(screen.getByText('dev@example.com')).toBeInTheDocument();
    expect(screen.getByText('2 connected')).toBeInTheDocument();
    expect(screen.getByText('1 failed')).toBeInTheDocument();
    expect(screen.getByText('1.2k tokens')).toBeInTheDocument();
    expect(screen.getByText('45k / 200k tokens')).toBeInTheDocument();
  });

  it('runs actions and shows their errors', async () => {
    const onClick = jest.fn().mockRejectedValue(new Error('Doctor crashed'));
    render(<StatusPanel version="1" actions={[{ label: 'Run doctor', onClick }]} />);

    await userEvent.click(screen.getByRole('button', { name: 'Run doctor' }));
    expect(onClick).toHaveBeenCalled();
    expect(await screen.findByText('Doctor crashed')).toBeInTheDocument();
  });

  it('separates rows with the DataList line and keeps the header and footer rules decorative', () => {
    render(
      <StatusPanel version="1" model="Qwen" actions={[{ label: 'Log out', onClick: () => {} }]} />
    );

    expect(screen.getByText('Version').closest('dl')).toHaveAttribute('data-with-divider');
    expect(screen.getAllByRole('separator', { hidden: true })).toHaveLength(2);
  });

  it('drops the header rule with the title and the footer rule without actions', () => {
    render(<StatusPanel version="1" withTitle={false} />);

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('separator', { hidden: true })).toHaveLength(0);
  });

  it('locks the other actions while one runs', async () => {
    let finish: () => void = () => {};
    const slow = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(
      <StatusPanel
        version="1"
        actions={[
          { label: 'Run doctor', onClick: slow },
          { label: 'Log out', onClick: () => {} },
        ]}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Run doctor' }));
    expect(screen.getByRole('button', { name: 'Log out' })).toBeDisabled();
    finish();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Log out' })).toBeEnabled());
  });
});
