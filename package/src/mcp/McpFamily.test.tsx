import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, within } from '@testing-library/react';
import { IMPORT_CANDIDATES } from './discovery-fixtures';
import { FILESYSTEM_SERVER, GIT_SERVER } from './fixtures';
import { McpImportDialog } from './McpImportDialog';
import { McpServerDetail } from './McpServerDetail';
import { McpServerWizard } from './McpServerWizard';
import { McpSettingsPanel } from './McpSettingsPanel';
import { McpToolAnnotationBadges } from './McpToolAnnotationBadges';
import { McpDiscoveredServers } from './McpDiscoveredServers';
import type { McpServer } from './types';

const TWIN: McpServer = {
  ...GIT_SERVER,
  id: 'git-mirror',
  name: 'git-mirror',
  tools: GIT_SERVER.tools?.map((tool) => ({ ...tool, description: `Mirror: ${tool.description}` })),
};

function Switcher<P extends object>({
  first,
  second,
  render: renderWith,
}: {
  first: P;
  second: P;
  render: (props: P) => React.ReactNode;
}) {
  const [props, setProps] = useState(first);
  return (
    <>
      <button type="button" onClick={() => setProps(second)}>
        switch
      </button>
      {renderWith(props)}
    </>
  );
}

const flip = () => userEvent.click(screen.getByRole('button', { name: 'switch' }));

describe('mcp family', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('closes the open tool when a controlled selection moves to another server', async () => {
    render(
      <Switcher
        first={{ selectedId: 'git' }}
        second={{ selectedId: 'git-mirror' }}
        render={(props) => <McpSettingsPanel servers={[GIT_SERVER, TWIN]} {...props} />}
      />
    );

    await userEvent.click(screen.getByText('Create issue'));
    expect(screen.getByRole('heading', { name: 'Create issue' })).toBeInTheDocument();

    await flip();
    expect(screen.getByRole('heading', { name: 'git-mirror' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Create issue' })).not.toBeInTheDocument();
  });

  it('starts a new server with its own tab, search and open schemas', async () => {
    render(
      <Switcher
        first={{ server: FILESYSTEM_SERVER }}
        second={{ server: GIT_SERVER }}
        render={(props) => <McpServerDetail {...props} expandableTools />}
      />
    );

    await userEvent.click(
      screen.getByRole('button', {
        name: `Show schema: ${FILESYSTEM_SERVER.tools?.[0].title ?? FILESYSTEM_SERVER.tools?.[0].name}`,
      })
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Configuration' }));
    expect(screen.getByRole('tab', { name: 'Configuration' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await flip();
    expect(screen.getByRole('tab', { name: /Tools/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('button', { name: /^Hide schema/ })).not.toBeInTheDocument();
  });

  it('renames and selects servers that arrive while the import dialog is open', async () => {
    const props = {
      opened: true,
      onClose: jest.fn(),
      sourceLabel: 'Desktop client',
      existingNames: ['git'],
      onImport: jest.fn(),
    };
    render(
      <Switcher
        first={{ servers: IMPORT_CANDIDATES.slice(1, 2) }}
        second={{ servers: IMPORT_CANDIDATES.slice(0, 2) }}
        render={(next) => <McpImportDialog {...props} {...next} />}
      />
    );
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Import 1' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'switch', hidden: true }));
    const updated = screen.getByRole('dialog');
    expect(within(updated).getByRole('textbox', { name: 'Server name: git' })).toHaveValue('git_1');
    expect(within(updated).getByRole('checkbox', { name: 'git' })).toBeChecked();
    expect(within(updated).getByRole('button', { name: 'Import 2' })).toBeEnabled();
  });

  it('replaces the arguments when a full command line is pasted over the command', async () => {
    const onSubmit = jest.fn();
    render(<McpServerWizard initialServer={FILESYSTEM_SERVER} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /Connection/ }));
    const command = screen.getByRole('textbox', { name: /Command/ });
    (command as HTMLInputElement).setSelectionRange(0, (command as HTMLInputElement).value.length);
    fireEvent.paste(command, {
      clipboardData: { getData: () => 'uvx mcp-server-fs --root /tmp' },
    });

    expect(command).toHaveValue('uvx');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ command: 'uvx', args: ['mcp-server-fs', '--root', '/tmp'] })
    );
  });

  it('marks every annotation badge with its kind for the look to tint', () => {
    render(
      <McpToolAnnotationBadges
        annotations={{ readOnlyHint: true, idempotentHint: true, openWorldHint: true }}
      />
    );
    expect(screen.getByText('read-only').closest('[data-annotation]')).toHaveAttribute(
      'data-annotation',
      'read-only'
    );
    expect(screen.getByText('open world').closest('[data-annotation]')).toHaveAttribute(
      'data-annotation',
      'open-world'
    );
  });

  it('announces the number of selected discovered servers', async () => {
    render(
      <McpDiscoveredServers
        servers={[
          { id: 'a', name: 'alpha', transport: 'stdio', command: 'npx', source: '.mcp.json' },
          {
            id: 'b',
            name: 'beta',
            transport: 'http',
            url: 'https://b.example.com',
            source: '.mcp.json',
          },
        ]}
        onApprove={jest.fn()}
      />
    );
    const count = screen.getByText('2 selected');
    expect(count).toHaveAttribute('aria-live', 'polite');
    await userEvent.click(screen.getByRole('checkbox', { name: 'beta' }));
    expect(count).toHaveTextContent('1 selected');
  });
});
