import React from 'react';
import { IconEye, IconSearch } from '@tabler/icons-react';
import { render, screen } from '@mantine-tests/core';
import { GenericTool } from './GenericTool';
import { McpTool } from './McpTool';
import { ToolRenderer } from './ToolRenderer';

describe('tools/GenericTool', () => {
  it('renders the icon it is given in the leading column', () => {
    const { container } = render(
      <GenericTool icon={IconSearch} title="Searched" isPending={false} />
    );
    expect(container.querySelector('.tabler-icon-search')).toHaveClass('icon');
    expect(container.querySelector('.fallbackIcon')).toBeNull();
  });

  it('keeps a look-only tool icon for a row without an icon', () => {
    const { container } = render(<GenericTool title="Deploy" isPending={false} />);
    expect(container.querySelector('.tabler-icon-tool')).toHaveClass('fallbackIcon');
  });

  it('takes the look-only icon from fallbackIcon', () => {
    const { container } = render(
      <GenericTool title="Read" fallbackIcon={IconEye} isPending={false} />
    );
    expect(container.querySelector('.tabler-icon-eye')).toHaveClass('fallbackIcon');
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
    expect(container.querySelector('.fallbackIcon')).toHaveClass('tabler-icon-eye');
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
});
