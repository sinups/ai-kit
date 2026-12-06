import React from 'react';
import { IconEye, IconSearch } from '@tabler/icons-react';
import { render, screen } from '@mantine-tests/core';
import { GenericTool } from './GenericTool';
import { McpTool } from './McpTool';
import { ToolRenderer } from './ToolRenderer';

describe('tools/GenericTool', () => {
  it('puts the time of a finished call after the status mark', () => {
    const { container } = render(
      <GenericTool
        title="Searched"
        isPending={false}
        lookStatusMark
        duration={1_500}
        trailingContent={<span data-testid="activity">2s</span>}
      />
    );
    const duration = container.querySelector('.duration');
    expect(duration).toHaveTextContent('1.5s');
    expect(duration?.previousElementSibling).toHaveClass('statusMark');
    expect(screen.getByTestId('activity').parentElement).toHaveClass('settledTrail');
  });

  it('shows no time while running, after a failure or without the status mark', () => {
    const { container, rerender } = render(
      <GenericTool title="Searching" isPending lookStatusMark duration={1_500} />
    );
    expect(container.querySelector('.duration')).toBeNull();
    rerender(
      <GenericTool title="Failed" isPending={false} isError lookStatusMark duration={1_500} />
    );
    expect(container.querySelector('.duration')).toBeNull();
    rerender(<GenericTool title="Searched" isPending={false} duration={1_500} />);
    expect(container.querySelector('.duration')).toBeNull();
  });

  it('reads the time of a finished part in ToolRenderer and McpTool', () => {
    const { container } = render(
      <>
        <ToolRenderer
          part={{
            type: 'tool-search_web',
            toolCallId: 's1',
            state: 'output-available',
            startedAt: new Date(1_000),
            finishedAt: new Date(3_500),
          }}
        />
        <ToolRenderer
          part={{
            type: 'tool-mcp__crm__list_deals',
            toolCallId: 'm1',
            state: 'output-available',
            output: { content: [{ type: 'text', text: 'ok' }] },
            durationMs: 700,
          }}
        />
      </>
    );
    expect(
      Array.from(container.querySelectorAll('.duration')).map((node) => node.textContent)
    ).toEqual(['2.5s', '700ms']);
  });

  it('renders the icon it is given in the leading column', () => {
    const { container } = render(
      <GenericTool icon={IconSearch} title="Searched" isPending={false} />
    );
    expect(container.querySelector('.tabler-icon-search')).toHaveClass('icon');
    expect(container.querySelector('.lookIcon')).toBeNull();
  });

  it('keeps a look-only tool icon for a row without an icon', () => {
    const { container } = render(<GenericTool title="Deploy" isPending={false} />);
    expect(container.querySelector('.tabler-icon-tool')).toHaveClass('lookIcon');
  });

  it('takes the look-only icon from lookIcon', () => {
    const { container } = render(<GenericTool title="Read" lookIcon={IconEye} isPending={false} />);
    expect(container.querySelector('.tabler-icon-eye')).toHaveClass('lookIcon');
  });

  it('passes the registry icon of a known tool as the look-only icon', () => {
    const { container } = render(
      <ToolRenderer
        part={{
          type: 'tool-Read',
          toolCallId: 'r1',
          state: 'output-available',
          input: { file_path: 'src/a.ts' },
          output: 'x',
        }}
      />
    );
    expect(container.querySelector('.lookIcon')).toHaveClass('tabler-icon-eye');
  });

  it('adds a look-only status mark only when asked', () => {
    const { container, rerender } = render(<GenericTool title="Read" isPending={false} />);
    expect(container.querySelector('.statusMark')).toBeNull();
    rerender(<GenericTool title="Read" isPending lookStatusMark />);
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'running');
    rerender(<GenericTool title="Read" isPending={false} isError lookStatusMark />);
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'error');
    rerender(<GenericTool title="Read" isPending={false} lookStatusMark tone="quiet" />);
    expect(container.querySelector('.statusMark')).toBeNull();
  });

  it('gives a ToolRenderer row a look-only status mark', () => {
    const { container } = render(
      <ToolRenderer
        part={{
          type: 'tool-Read',
          toolCallId: 'r2',
          state: 'output-available',
          input: { file_path: 'src/a.ts' },
          output: 'x',
        }}
      />
    );
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'success');
  });

  it('keeps the server icon on an interrupted MCP row', () => {
    const { container } = render(
      <McpTool
        part={{
          type: 'tool-mcp__db__query',
          toolCallId: 'm2',
          state: 'input-available',
          input: { sql: 'select 1' },
        }}
        mcpInfo={{ serverName: 'db', toolName: 'query', displayName: 'query', category: 'mcp' }}
        chatStatus="ready"
      />
    );
    expect(screen.getByText(/query interrupted/i)).toBeInTheDocument();
    expect(container.querySelector('.interruptedIcon .tabler-icon-plug')).toHaveClass('icon');
  });

  it('gives an MCP row a look-only server icon', () => {
    const { container } = render(
      <McpTool
        part={{
          type: 'tool-mcp__db__query',
          toolCallId: 'm1',
          state: 'output-available',
          input: { sql: 'select 1' },
          output: { content: [{ type: 'text', text: '1' }] },
        }}
        mcpInfo={{ serverName: 'db', toolName: 'query', displayName: 'query', category: 'mcp' }}
      />
    );
    expect(screen.getByText(/query/i)).toBeInTheDocument();
    expect(container.querySelector('.tabler-icon-plug')).toHaveClass('icon');
  });

  it('keeps the trailing content and the status mark together at the end of the row', () => {
    const { container } = render(
      <GenericTool title="Read" isPending lookStatusMark trailingContent={<span>3s</span>} />
    );
    const trail = container.querySelector('.trail');
    expect(trail).toHaveTextContent('3s');
    expect(trail?.lastElementChild).toHaveClass('statusMark');
  });

  it('marks an interrupted MCP row as cancelled for the look status mark', () => {
    const { container } = render(
      <McpTool
        part={{
          type: 'tool-mcp__db__query',
          toolCallId: 'm3',
          state: 'input-available',
          input: { sql: 'select 1' },
        }}
        mcpInfo={{ serverName: 'db', toolName: 'query', displayName: 'query', category: 'mcp' }}
        chatStatus="ready"
      />
    );
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'cancelled');
  });
});
