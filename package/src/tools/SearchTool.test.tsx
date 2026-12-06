import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { ToolCallStep } from '../types/timeline';
import { SearchGroupRich, SearchTool } from './SearchTool';

const toolSteps: ToolCallStep[] = [
  {
    id: 's1',
    type: 'tool-call',
    toolName: 'Search',
    toolDetail: 'ToolRowBase',
    duration: 0,
    toolVariant: 'search',
    searchQuery: 'ToolRowBase',
  },
];

describe('tools/SearchTool', () => {
  it('counts the results in English by default', () => {
    render(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        results={[{ source: 'web', title: 'A result' }]}
      />
    );
    expect(screen.getByText('Found 1 result')).toBeInTheDocument();
  });

  it('takes the row label from labels', () => {
    render(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        results={[{ source: 'web', title: 'A result' }]}
        labels={{ found: (count) => `${count} Treffer` }}
      />
    );
    expect(screen.getByText('1 Treffer')).toBeInTheDocument();
  });

  it('counts several results in the plural', () => {
    render(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        results={[
          { source: 'web', title: 'A result' },
          { source: 'web', title: 'Another result' },
        ]}
      />
    );
    expect(screen.getByText('Found 2 results')).toBeInTheDocument();
  });

  it('lists the files of a Grep with the pattern after the label', async () => {
    render(
      <SearchTool
        part={{
          type: 'tool-Grep',
          toolCallId: 'g1',
          state: 'output-available',
          input: { pattern: 'refreshToken', path: 'src' },
          output: { numFiles: 2, filenames: ['src/upload/client.ts', 'src/auth/session.ts'] },
        }}
      />
    );
    expect(screen.getByText('Grepped 2 files')).toBeInTheDocument();
    expect(screen.getByTitle('refreshToken in src')).toBeInTheDocument();
    const row = screen.getByRole('button', { name: /Grepped 2 files/ });
    expect(row).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(row);
    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('src/upload/client.ts')).toBeInTheDocument();
    expect(screen.getByText('src/auth/session.ts')).toBeInTheDocument();
  });

  it('does not open a Glob that found nothing', () => {
    render(
      <SearchTool
        part={{
          type: 'tool-Glob',
          toolCallId: 'gl1',
          state: 'output-available',
          input: { pattern: '**/*.snap' },
          output: { numFiles: 0, filenames: [] },
        }}
      />
    );
    expect(screen.getByText('No files found')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /No files found/ })).not.toBeInTheDocument();
  });

  it('prefers the files prop over the output', () => {
    render(
      <SearchTool
        part={{
          type: 'tool-Glob',
          toolCallId: 'gl2',
          state: 'output-available',
          input: { pattern: '*.ts' },
          output: { numFiles: 1, filenames: ['a.ts'] },
        }}
        files={['b.ts']}
        defaultOpen
      />
    );
    expect(screen.getByText('b.ts')).toBeInTheDocument();
    expect(screen.queryByText('a.ts')).not.toBeInTheDocument();
  });

  it('leaves web search rows without files', () => {
    render(
      <SearchTool
        part={{
          type: 'tool-WebSearch',
          toolCallId: 'w1',
          state: 'output-available',
          input: { query: 'mantine' },
          output: { filenames: ['x.ts'] },
        }}
      />
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows a repeated file path once', () => {
    const errors = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        files={['src/a.ts', 'src/a.ts', 'src/b.ts']}
        defaultOpen
      />
    );
    expect(screen.getAllByText('src/a.ts')).toHaveLength(1);
    expect(screen.getByText('src/b.ts')).toBeInTheDocument();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('keeps the full Grep pattern in the panel when the row detail is shortened', () => {
    const pattern = 'refreshToken|withRetry|DEFAULT_RETRY|sessionRefreshTimeoutMs';
    render(
      <SearchTool
        part={{
          type: 'tool-Grep',
          toolCallId: 'g2',
          state: 'output-available',
          input: { pattern, path: 'src/auth' },
          output: { numFiles: 1, filenames: ['src/a.ts'] },
        }}
        defaultOpen
      />
    );
    expect(screen.getByText('Searched for')).toBeInTheDocument();
    expect(screen.getByTitle(pattern)).toHaveTextContent(pattern);
    expect(screen.getByText('Grepped 1 file')).toBeInTheDocument();
  });

  it('marks a failed search for the look status mark', () => {
    const { container } = render(
      <SearchTool
        part={{
          type: 'tool-Grep',
          toolCallId: 'g3',
          state: 'output-error',
          input: { pattern: 'x' },
          errorText: 'boom',
        }}
      />
    );
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'error');
  });

  it('draws a look-only search icon when no icon is passed and keeps the given one', () => {
    const { container, rerender } = render(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        results={[{ source: 'web', title: 'A result' }]}
      />
    );
    expect(container.querySelector('.tabler-icon-search')).toHaveClass('lookIcon');
    rerender(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        results={[{ source: 'web', title: 'A result' }]}
        icon={<span data-testid="own-icon" />}
      />
    );
    expect(container.querySelector('.lookIcon')).toBeNull();
    expect(screen.getByTestId('own-icon')).toBeInTheDocument();
  });

  it('keeps the query header of a web search', () => {
    render(
      <SearchGroupRich
        toolSteps={toolSteps}
        stepStates={{ s1: 'complete' }}
        onStepComplete={() => {}}
        results={[{ source: 'web', title: 'A result' }]}
        defaultOpen
      />
    );
    expect(screen.getByText('Searched for')).toBeInTheDocument();
  });

  it('prints the finished time of a Grep search after the mark', () => {
    render(
      <SearchTool
        part={{
          type: 'tool-Grep',
          toolCallId: 'g-time',
          state: 'output-available',
          input: { pattern: 'ToolRowBase' },
          output: { numFiles: 2 },
          durationMs: 1500,
        }}
      />
    );
    expect(screen.getByText('1.5s')).toBeInTheDocument();
  });
});
