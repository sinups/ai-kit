import React from 'react';
import { act, fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { BashTool } from './BashTool';

describe('tools/BashTool', () => {
  it('renders the command and output when finished', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b1',
          state: 'output-available',
          input: { command: 'ls -la | grep src' },
          output: { stdout: 'src/', exitCode: 0 },
        }}
      />
    );
    expect(screen.getByText('Ran command: ls, grep')).toBeInTheDocument();
    expect(screen.getByText('ls -la | grep src')).toBeInTheDocument();
    expect(screen.getByText('src/')).toBeInTheDocument();
  });

  it('prints plain output without ANSI escape codes', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-ansi',
          state: 'output-available',
          input: { command: 'pnpm test' },
          output: {
            stdout: '\x1b[32m✓\x1b[39m src/client.test.ts \x1b[2m(12 tests)\x1b[22m',
            exitCode: 0,
          },
        }}
      />
    );
    expect(screen.getByText('✓ src/client.test.ts (12 tests)')).toBeInTheDocument();
  });

  it('shows the running label while pending and hides output', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b2',
          state: 'input-available',
          input: { command: 'yarn build' },
        }}
      />
    );
    expect(screen.getByText('Running command: yarn')).toBeInTheDocument();
  });

  it('shows the whole command on one line with commandSummary full', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b8',
          state: 'input-available',
          input: { command: 'yarn build\n  --filter web | tee log' },
        }}
        commandSummary="full"
      />
    );
    expect(
      screen.getByText('Running command: yarn build --filter web | tee log')
    ).toBeInTheDocument();
  });

  it('keeps the decided approval footer under a finished command by default', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b9',
          state: 'output-available',
          input: { command: 'rm -rf dist', approval: { labels: { approve: 'Run' } } },
          output: { stdout: '', exitCode: 0 },
        }}
      />
    );
    expect(screen.getByRole('button', { name: 'Run' })).toBeInTheDocument();
  });

  it('removes the approval footer once the approved command finishes with hideWhenComplete', async () => {
    const approval = {
      labels: { approve: 'Run' },
      reason: 'Deletes the build output',
      hideWhenComplete: true,
    };
    const input = { command: 'rm -rf dist', approval };
    const { rerender } = render(
      <BashTool part={{ type: 'tool-Bash', toolCallId: 'b4', state: 'input-available', input }} />
    );
    expect(screen.getByText('Deletes the build output')).toBeInTheDocument();
    expect(screen.queryByText('Starting')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(screen.getByText('Starting')).toBeInTheDocument();

    rerender(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b4',
          state: 'output-available',
          input,
          output: { stdout: '', exitCode: 0 },
        }}
      />
    );
    expect(screen.getByText('Ran command: rm')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Run' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Waiting|Starting/)).not.toBeInTheDocument();
  });

  it('streams the output tail while running and shows the exit code when done', () => {
    const tail = Array.from({ length: 20 }, (_, index) => `step ${index + 1}`).join('\n');
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b5',
          state: 'input-available',
          input: { command: 'yarn build', timeout: 60000 },
          output: { outputTail: tail },
        }}
        withOutputMeta
        formatOutput
      />
    );
    expect(screen.getByText('step 20')).toBeInTheDocument();
    expect(screen.getByText('+12 more lines')).toBeInTheDocument();
    expect(screen.getByText('Running')).toBeInTheDocument();
    expect(screen.getByText('timeout 1m')).toBeInTheDocument();
  });

  it('shows exit code and duration of a finished command', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b6',
          state: 'output-available',
          input: { command: 'yarn test' },
          output: { stdout: 'FAIL src/a.test.ts', exitCode: 1, durationMs: 4500 },
        }}
        withOutputMeta
      />
    );
    expect(screen.getByText('exit 1')).toBeInTheDocument();
    expect(screen.getByText('4s')).toBeInTheDocument();
    expect(screen.queryByText('Running')).not.toBeInTheDocument();
  });

  it('hides the streamed output by default until the command finishes', () => {
    const tail = Array.from({ length: 12 }, (_, index) => `step ${index + 1}`).join('\n');
    const { rerender } = render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b7',
          state: 'input-available',
          input: { command: 'yarn build' },
          output: { outputTail: tail },
        }}
      />
    );
    expect(screen.queryByText(/step 12/)).not.toBeInTheDocument();

    rerender(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b7',
          state: 'output-available',
          input: { command: 'yarn build' },
          output: { stdout: 'Built in 2.1s', exitCode: 0 },
        }}
      />
    );
    expect(screen.getByText('Built in 2.1s')).toBeInTheDocument();
    expect(screen.queryByText('exit 0')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy output' })).not.toBeInTheDocument();
  });

  it('renders the approval footer when approval is provided', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b3',
          state: 'input-available',
          input: { command: 'rm -rf dist', approval: { labels: { approve: 'Run' } } },
        }}
      />
    );
    expect(screen.getByRole('button', { name: 'Run' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Skip' })).toBeInTheDocument();
  });

  it('marks plain output that is cut at its maximum height', () => {
    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.textContent?.startsWith('line') ? 200 : 0;
      });
    const clientHeight = jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.textContent?.startsWith('line') ? 80 : 0;
      });
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-long',
          state: 'output-available',
          input: { command: 'seq 20' },
          output: { stdout: Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n') },
        }}
      />
    );
    const output = screen.getByText(/line 0/);
    expect(output).toHaveAttribute('data-clipped', 'true');
    expect(output).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('region', { name: 'Command output' })).toBe(output);
    scrollHeight.mockRestore();
    clientHeight.mockRestore();
  });

  it('drops the fade once a cut output is scrolled to its end', () => {
    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.textContent?.startsWith('line') ? 200 : 0;
      });
    const clientHeight = jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.textContent?.startsWith('line') ? 80 : 0;
      });
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-scroll',
          state: 'output-available',
          input: { command: 'seq 20' },
          output: { stdout: Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n') },
        }}
      />
    );
    const output = screen.getByText(/line 0/);
    act(() => {
      output.scrollTop = 120;
      fireEvent.scroll(output);
    });
    expect(output).not.toHaveAttribute('data-clipped');
    expect(output).toHaveAttribute('tabindex', '0');
    scrollHeight.mockRestore();
    clientHeight.mockRestore();
  });

  it('leaves short plain output unmarked', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-short',
          state: 'output-available',
          input: { command: 'pwd' },
          output: { stdout: '/repo' },
        }}
      />
    );
    expect(screen.getByText('/repo')).not.toHaveAttribute('data-clipped');
    expect(screen.getByText('/repo')).not.toHaveAttribute('tabindex');
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('marks a finished command as done or failed by its exit code, and none while it runs', () => {
    const part = (state: 'input-available' | 'output-available', exitCode?: number) => ({
      type: 'tool-Bash',
      toolCallId: 'b-mark',
      state,
      input: { command: 'yarn test' },
      output: state === 'output-available' ? { stdout: 'ok', exitCode } : undefined,
    });
    const { container, rerender } = render(<BashTool part={part('output-available', 0)} />);
    expect(container.querySelector('[data-status]')).toHaveAttribute('data-status', 'success');
    rerender(<BashTool part={part('output-available', 2)} />);
    expect(container.querySelector('[data-status]')).toHaveAttribute('data-status', 'error');
    rerender(<BashTool part={part('input-available')} />);
    expect(container.querySelector('[data-status]')).toBeNull();
    rerender(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-mark',
          state: 'output-error',
          input: { command: 'yarn test' },
          errorText: 'Command timed out',
        }}
      />
    );
    expect(container.querySelector('[data-status]')).toHaveAttribute('data-status', 'error');
  });

  it('shows the error text of a failed call that returned no output', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-error',
          state: 'output-error',
          input: { command: 'yarn build' },
          errorText: 'Command failed: permission denied',
        }}
      />
    );
    expect(screen.getByText('Command failed: permission denied')).toBeInTheDocument();
  });

  it('prints the finished time of a successful command after the mark', () => {
    render(
      <BashTool
        part={{
          type: 'tool-Bash',
          toolCallId: 'b-time',
          state: 'output-available',
          input: { command: 'yarn tsc' },
          output: { stdout: 'ok', exitCode: 0 },
          durationMs: 4200,
        }}
      />
    );
    expect(screen.getByText('4.2s')).toBeInTheDocument();
  });
});
