import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor, within } from '@testing-library/react';
import { MCP_SERVERS } from './fixtures';
import { McpServerList } from './McpServerList';

const CONNECTED = MCP_SERVERS.find((server) => server.id === 'git')!;
const FAILED = MCP_SERVERS.find((server) => server.id === 'errors')!;

function filterInput(name = 'Filter servers') {
  return screen.getAllByLabelText(name).find((element) => element.tagName === 'INPUT')!;
}

describe('mcp/McpServerList', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('renders servers grouped by scope with status and tool counts', () => {
    render(<McpServerList servers={MCP_SERVERS} />);

    expect(screen.getByRole('group', { name: 'Project' })).toHaveTextContent('filesystem');
    expect(screen.getByRole('group', { name: 'User' })).toHaveTextContent('git');
    expect(screen.getByRole('group', { name: 'Local' })).toHaveTextContent('postgres');
    expect(screen.getByText('Needs auth')).toBeInTheDocument();
    expect(screen.getAllByText('4 tools')).toHaveLength(2);
    expect(screen.getByText('16 tools')).toBeInTheDocument();
    expect(screen.getByText(/502 Bad Gateway/)).toBeInTheDocument();
  });

  it('searches by name and command', async () => {
    render(<McpServerList servers={MCP_SERVERS} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Search servers' }), 'uvx');
    expect(screen.getByText('postgres')).toBeInTheDocument();
    expect(screen.queryByText('git')).not.toBeInTheDocument();

    await userEvent.clear(screen.getByRole('textbox', { name: 'Search servers' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Search servers' }), 'nothing');
    expect(screen.getByRole('status')).toHaveTextContent('No servers match “nothing”');
  });

  it('shows every server when the controlled filter matches none of them', () => {
    render(<McpServerList servers={[CONNECTED, FAILED]} filter="disabled" />);

    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('lets the host own the query and the filter', async () => {
    const onQueryChange = jest.fn();
    const onFilterChange = jest.fn();
    render(
      <McpServerList
        servers={MCP_SERVERS}
        query="post"
        onQueryChange={onQueryChange}
        filter="disabled"
        onFilterChange={onFilterChange}
      />
    );

    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: 'Search servers' })).toHaveValue('post');

    await userEvent.type(screen.getByRole('textbox', { name: 'Search servers' }), 'g');
    expect(onQueryChange).toHaveBeenLastCalledWith('postg');
    expect(screen.getByRole('textbox', { name: 'Search servers' })).toHaveValue('post');

    await userEvent.click(filterInput());
    await userEvent.click(await screen.findByRole('option', { name: /^Connected/ }));
    expect(onFilterChange).toHaveBeenLastCalledWith('connected');
    expect(screen.getAllByText('postgres').length).toBeGreaterThan(0);
  });

  it('starts from defaultQuery and defaultFilter', () => {
    render(<McpServerList servers={MCP_SERVERS} defaultQuery="e" defaultFilter="attention" />);

    expect(screen.getByRole('textbox', { name: 'Search servers' })).toHaveValue('e');
    expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual([
      expect.stringContaining('errors'),
      expect.stringContaining('issues'),
    ]);
  });

  it('filters by scope and falls back to all when the option is gone', async () => {
    const { rerender } = render(<McpServerList servers={MCP_SERVERS} />);

    await userEvent.click(filterInput());
    await userEvent.click(await screen.findByRole('option', { name: /^Local/ }));
    expect(screen.getByText('postgres')).toBeInTheDocument();
    expect(screen.queryByText('git')).not.toBeInTheDocument();

    rerender(<McpServerList servers={MCP_SERVERS.filter((server) => server.scope !== 'local')} />);
    expect(screen.getByText('git')).toBeInTheDocument();
    expect(filterInput()).toHaveValue('All (4)');
  });

  it('lists servers without group headers when groupByScope is off', () => {
    render(<McpServerList servers={MCP_SERVERS} groupByScope={false} />);

    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(MCP_SERVERS.length);
  });

  it('puts the transport icon on a tile and keeps long text in title', () => {
    const name = 'analytics-warehouse-read-replica-eu-central-1.internal.example';
    const error =
      'Connection closed: 502 Bad Gateway from https://warehouse.example/mcp after 3 tries';
    render(<McpServerList servers={[{ ...FAILED, name, error }]} />);

    const row = document.querySelector('[data-part="row"]') as HTMLElement;
    expect(row.querySelector('[data-part="icon-tile"][data-tile="look"] svg')).toBeInTheDocument();
    expect(within(row).getByText(name)).toHaveAttribute('data-truncate', 'end');
    expect(within(row).getByText(error)).toHaveAttribute('title', error);
    expect(within(row).getByText('16 tools')).toHaveAttribute('data-part', 'tools');
  });

  it('counts connected servers under the list only when asked', () => {
    const { rerender } = render(<McpServerList servers={MCP_SERVERS} />);
    expect(document.querySelector('[data-part="summary"]')).not.toBeInTheDocument();

    rerender(<McpServerList servers={MCP_SERVERS} withSummary />);
    expect(document.querySelector('[data-part="summary"]')).toHaveTextContent('2 of 5 connected');
    expect(document.querySelector('[data-part="summary"] [data-status]')).toHaveAttribute(
      'data-status',
      'success'
    );

    rerender(
      <McpServerList
        servers={[FAILED]}
        withSummary
        labels={{ summary: '{connected}/{total} online' }}
      />
    );
    expect(document.querySelector('[data-part="summary"]')).toHaveTextContent('0/1 online');
    expect(document.querySelector('[data-part="summary"] [data-status]')).toHaveAttribute(
      'data-status',
      'idle'
    );

    rerender(<McpServerList servers={MCP_SERVERS} withSummary loading />);
    expect(document.querySelector('[data-part="summary"]')).not.toBeInTheDocument();
    rerender(<McpServerList servers={[]} withSummary />);
    expect(document.querySelector('[data-part="summary"]')).not.toBeInTheDocument();
  });

  it('keeps one actions button in the Tab order', async () => {
    render(<McpServerList servers={MCP_SERVERS} selectedId="git" onRemove={jest.fn()} />);

    const buttons = screen.getAllByRole('button', { name: /Server actions/ });
    expect(buttons.filter((button) => button.tabIndex !== -1)).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Server actions: git' })).not.toHaveAttribute(
      'tabindex',
      '-1'
    );

    filterInput().focus();
    await userEvent.tab();
    expect(screen.getByRole('option', { name: /git/ })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Server actions: git' })).toHaveFocus();
  });

  it('shows a connecting server and blocks a second connect', async () => {
    render(
      <McpServerList
        servers={[{ ...CONNECTED, status: 'connecting' }]}
        onReconnect={jest.fn()}
        onDisable={jest.fn()}
        onRemove={jest.fn()}
      />
    );

    expect(screen.getByText('Connecting')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Server actions: git' }));
    expect(await screen.findByRole('menuitem', { name: 'Reconnect' })).toBeDisabled();
    expect(screen.getByRole('menuitem', { name: 'Disable' })).toBeEnabled();
    expect(screen.getByRole('menuitem', { name: 'Remove' })).toBeEnabled();
  });

  it('blocks the other actions of a server while one is running', async () => {
    let finish = () => {};
    const onReconnect = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    render(
      <McpServerList
        servers={[CONNECTED, FAILED]}
        onReconnect={onReconnect}
        onDisable={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: git' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Reconnect' }));
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: git' }));
    expect(await screen.findByRole('menuitem', { name: 'Disable' })).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: errors' }));
    expect(await screen.findByRole('menuitem', { name: 'Disable' })).toBeEnabled();
    await userEvent.keyboard('{Escape}');

    finish();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: 'Server actions: git' }));
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Disable' })).toBeEnabled());
  });

  it('takes its texts from labels', async () => {
    render(
      <McpServerList
        servers={MCP_SERVERS}
        onAdd={jest.fn()}
        onRemove={jest.fn()}
        defaultQuery="zzz"
        labels={{
          addServer: 'Connect',
          list: 'Servers',
          search: 'Find a server',
          filter: 'Show',
          noResultsFor: 'Nothing for {query}',
          clearSearch: 'Reset',
          actions: 'More',
        }}
      />
    );

    expect(screen.getByRole('button', { name: 'Connect' })).toBeInTheDocument();
    expect(filterInput('Show')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Nothing for zzz');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('textbox', { name: 'Find a server' })).toHaveValue('');
    expect(screen.getByRole('listbox', { name: 'Servers' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'More: git' })).toBeInTheDocument();
  });

  it('gives every row stable handles for tests of the host', async () => {
    render(
      <McpServerList
        servers={MCP_SERVERS}
        onRemove={jest.fn()}
        onReconnect={jest.fn()}
        onDisable={jest.fn()}
        getRowProps={(server) => ({ 'data-cy': `server-${server.id}` })}
      />
    );

    const row = document.querySelector('[data-cy="server-git"]') as HTMLElement;
    expect(row).toHaveAttribute('data-part', 'row');

    await userEvent.click(within(row).getByRole('button', { name: /Server actions: git/ }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'Remove' })).toHaveAttribute(
      'data-action',
      'remove'
    );
    expect(within(row).getByRole('button', { name: /Server actions/ })).toHaveAttribute(
      'data-part',
      'actions'
    );
  });

  it('hides search and filter when turned off', () => {
    render(<McpServerList servers={MCP_SERVERS} withSearch={false} withFilter={false} />);

    expect(screen.queryByRole('textbox', { name: 'Search servers' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Filter servers')).not.toBeInTheDocument();
    expect(screen.getByText('postgres')).toBeInTheDocument();
  });

  it('selects a server and adds a new one', async () => {
    const onSelect = jest.fn();
    const onAdd = jest.fn();
    render(<McpServerList servers={MCP_SERVERS} onSelect={onSelect} onAdd={onAdd} />);

    await userEvent.click(screen.getByText('issues'));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'issues' }));
    const add = screen.getByRole('button', { name: 'Add server' });
    expect(add).toHaveAttribute('data-part', 'create');
    await userEvent.click(add);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('offers actions that match the server status', async () => {
    const onAuthenticate = jest.fn();
    const onEnable = jest.fn();
    render(
      <McpServerList
        servers={MCP_SERVERS}
        onAuthenticate={onAuthenticate}
        onEnable={onEnable}
        onDisable={jest.fn()}
        onReconnect={jest.fn()}
        onRemove={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: issues' }));
    expect(await screen.findByRole('menuitem', { name: 'Reconnect' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Disable' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Authenticate' }));
    expect(onAuthenticate).toHaveBeenCalledWith(expect.objectContaining({ id: 'issues' }));

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: postgres' }));
    expect(await screen.findByRole('menuitem', { name: 'Enable' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Reconnect' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Enable' }));
    expect(onEnable).toHaveBeenCalledWith(expect.objectContaining({ id: 'postgres' }));
  });

  it('shows a rejected action in an alert', async () => {
    render(
      <McpServerList
        servers={MCP_SERVERS}
        onDisable={() => Promise.reject(new Error('Server is locked by policy'))}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: git' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Disable' }));
    expect(await screen.findByText('Server is locked by policy')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('Server is locked by policy')).not.toBeInTheDocument();
  });

  it('confirms removal in a dialog', async () => {
    const onRemove = jest
      .fn()
      .mockRejectedValueOnce(new Error('Project servers live in .mcp.json'))
      .mockResolvedValueOnce(undefined);
    render(<McpServerList servers={MCP_SERVERS} onRemove={onRemove} />);

    await userEvent.click(screen.getByRole('button', { name: 'Server actions: git' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    const dialog = await screen.findByRole('dialog', { name: 'Remove server' });
    expect(dialog).toHaveTextContent('git and its tools will no longer be available');
    expect(onRemove).not.toHaveBeenCalled();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    expect(
      await within(dialog).findByText('Project servers live in .mcp.json')
    ).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onRemove).toHaveBeenCalledTimes(2);
    expect(onRemove).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'git' }));
  });

  it('renders loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender, container } = render(<McpServerList servers={[]} loading />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<McpServerList servers={[]} error="Cannot read config" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<McpServerList servers={[]} onAdd={() => {}} />);
    expect(screen.getByText('No MCP servers')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add server' })).not.toHaveAttribute('data-part');
  });
});
