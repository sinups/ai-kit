import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { ToolGroup } from './ToolGroup';

const nestedTools = [
  { type: 'tool-Read', toolCallId: 'r1', state: 'output-available' as const },
  { type: 'tool-Grep', toolCallId: 'g1', state: 'output-available' as const },
];

const part = {
  type: 'tool-Task',
  toolCallId: 'task-1',
  state: 'output-available' as const,
  input: { description: 'Explore the repository' },
};

describe('tools/ToolGroup', () => {
  it('summarizes the nested tools in English by default', () => {
    render(
      <ToolGroup
        part={part}
        nestedTools={nestedTools}
        chatStatus="ready"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
      />
    );
    expect(screen.getByText('1 file and 1 search')).toBeInTheDocument();
  });

  it('takes the summary from labels', () => {
    render(
      <ToolGroup
        part={part}
        nestedTools={nestedTools}
        chatStatus="ready"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
        labels={{
          files: (count) => `${count} файл`,
          searches: (count) => `${count} поиск`,
          summary: (parts) => parts.join(' и '),
        }}
      />
    );
    expect(screen.getByText('1 файл и 1 поиск')).toBeInTheDocument();
  });

  it('shows a nested tool without a registry entry by its name instead of dropping it', () => {
    render(
      <ToolGroup
        part={part}
        nestedTools={[
          ...nestedTools,
          { type: 'tool-mcp__github__list_issues', toolCallId: 'm1', state: 'output-available' },
          { type: 'tool-Deploy', toolCallId: 'd1', state: 'output-available' },
        ]}
        chatStatus="ready"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
        defaultOpen
      />
    );
    expect(screen.getByText('Deploy')).toBeInTheDocument();
    expect(screen.getByText(/list issues/i)).toBeInTheDocument();
  });

  it('counts commands while the group streams, as the finished summary does', () => {
    render(
      <ToolGroup
        part={{ ...part, state: 'input-available' as const }}
        nestedTools={[{ type: 'tool-Bash', toolCallId: 'b1', state: 'output-available' as const }]}
        chatStatus="streaming"
        completeLabel="Task completed"
        shimmerLabel="Running task"
        interruptedLabel="Task interrupted"
      />
    );
    expect(screen.getByText('1 command')).toBeInTheDocument();
  });

  it('counts the MCP and custom calls it lists, so the summary matches the rows', () => {
    render(
      <ToolGroup
        part={part}
        nestedTools={[
          ...nestedTools,
          { type: 'tool-mcp__github__list_issues', toolCallId: 'm1', state: 'output-available' },
          { type: 'tool-Deploy', toolCallId: 'd1', state: 'output-available' },
        ]}
        chatStatus="ready"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
      />
    );
    expect(screen.getByText('1 file, 1 search, and 2 other tools')).toBeInTheDocument();
  });

  it('names other calls plainly when they are the only kind', () => {
    render(
      <ToolGroup
        part={part}
        nestedTools={[{ type: 'tool-Deploy', toolCallId: 'd1', state: 'output-available' }]}
        chatStatus="ready"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
      />
    );
    expect(screen.getByText('1 tool')).toBeInTheDocument();
  });

  it('gives the nested rows a look status mark only once the group has finished', () => {
    const { container, rerender } = render(
      <ToolGroup
        part={{ ...part, state: 'input-available' as const }}
        nestedTools={nestedTools}
        chatStatus="streaming"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
        defaultOpen
      />
    );
    expect(container.querySelectorAll('.list .root').length).toBeGreaterThan(0);
    expect(container.querySelector('.statusMark')).toBeNull();
    rerender(
      <ToolGroup
        part={part}
        nestedTools={nestedTools}
        chatStatus="ready"
        completeLabel="Task completed"
        interruptedLabel="Task interrupted"
        defaultOpen
      />
    );
    expect(container.querySelectorAll('.statusMark')).toHaveLength(2);
  });
});
