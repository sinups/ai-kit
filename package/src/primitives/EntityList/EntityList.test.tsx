import React, { useState } from 'react';
import { act, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { EntityList, type EntityListProps } from './EntityList';
import { EntityListCreateButton } from './EntityListCreateButton';
import { EntityListItem } from './EntityListItem';

interface Server {
  id: string;
  name: string;
  transport: string;
  disabled?: boolean;
}

const SERVERS: Server[] = [
  { id: 'repo', name: 'Repository', transport: 'remote' },
  { id: 'files', name: 'Filesystem', transport: 'local' },
  { id: 'tracker', name: 'Tracker', transport: 'remote', disabled: true },
  { id: 'db', name: 'Postgres', transport: 'local' },
];

function renderList(props: Partial<EntityListProps<Server>> = {}) {
  return render(
    <EntityList<Server>
      items={SERVERS}
      getId={(server) => server.id}
      isItemDisabled={(server) => !!server.disabled}
      renderItem={(server, { selected }) => (
        <EntityListItem
          title={server.name}
          selected={selected}
          disabled={server.disabled}
          actions={[{ label: 'Remove', onClick: () => {} }]}
        />
      )}
      ariaLabel="Servers"
      {...props}
    />
  );
}

describe('primitives/EntityList', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('wraps the body in a scroll region under the toolbar when scrollable', () => {
    const { container } = renderList({
      scrollable: true,
      search: { value: '', onChange: () => {} },
      classNames: { toolbar: 'hostToolbar', body: 'hostBody' },
    });
    const root = container.querySelector('[data-scrollable]')!;
    const toolbar = root.querySelector(':scope > [data-part="toolbar"]');
    const body = root.querySelector(':scope > [data-part="body"]');
    expect(toolbar).toHaveClass('hostToolbar');
    expect(body).toHaveClass('hostBody');
    expect(body).toContainElement(screen.getByRole('listbox', { name: 'Servers' }));
  });

  it('keeps the body unwrapped by default', () => {
    const { container } = renderList();
    expect(container.querySelector('[data-scrollable]')).toBeNull();
    expect(container.querySelector('[data-part="body"]')).toBeNull();
  });

  it('renders options and marks the selected one', () => {
    renderList({ selectedId: 'files' });
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(4);
    expect(options[1]).toHaveAttribute('aria-selected', 'true');
    expect(options[1]).toHaveAttribute('tabindex', '0');
    expect(options[0]).toHaveAttribute('tabindex', '-1');
  });

  it('selects on click but not when the actions menu is used', async () => {
    const onSelect = jest.fn();
    const onRemove = jest.fn();
    render(
      <EntityList<Server>
        items={SERVERS.slice(0, 1)}
        getId={(server) => server.id}
        onSelect={onSelect}
        renderItem={(server) => (
          <EntityListItem title={server.name} actions={[{ label: 'Remove', onClick: onRemove }]} />
        )}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();

    await userEvent.click(screen.getByText('Repository'));
    expect(onSelect).toHaveBeenCalledWith(SERVERS[0]);
  });

  it('does not turn an item with onClick into a nested button', async () => {
    const onSelect = jest.fn();
    const onClick = jest.fn();
    render(
      <EntityList<Server>
        items={SERVERS.slice(0, 1)}
        getId={(server) => server.id}
        onSelect={onSelect}
        renderItem={(server) => <EntityListItem title={server.name} onClick={onClick} />}
      />
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('Repository'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('moves focus with arrows, skips disabled items and selects with Enter', async () => {
    const onSelect = jest.fn();
    renderList({ onSelect });
    const options = screen.getAllByRole('option');

    act(() => options[0].focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(options[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(options[3]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(options[3]).toHaveFocus();
    await userEvent.keyboard('{Home}{Enter}');
    expect(options[0]).toHaveFocus();
    expect(onSelect).toHaveBeenCalledWith(SERVERS[0]);
  });

  it('filters with the search filter and shows no results', async () => {
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <EntityList<Server>
          items={SERVERS}
          getId={(server) => server.id}
          renderItem={(server) => <EntityListItem title={server.name} />}
          search={{
            value,
            onChange: setValue,
            placeholder: 'Search servers',
            filter: (server, query) => server.name.toLowerCase().includes(query.toLowerCase()),
          }}
          labels={{ noResults: 'Nothing matches' }}
        />
      );
    }
    render(<Controlled />);

    await userEvent.type(screen.getByPlaceholderText('Search servers'), 'repo');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.type(screen.getByPlaceholderText('Search servers'), 'zzz');
    expect(screen.getByText('Nothing matches', { selector: 'p' })).toBeInTheDocument();
  });

  it('renders group headers in groupOrder', () => {
    renderList({ groupBy: (server) => server.transport, groupOrder: ['local'] });
    const groups = screen.getAllByRole('group');
    expect(groups[0]).toHaveAccessibleName('local');
    expect(groups[1]).toHaveAccessibleName('remote');
  });

  it('renders loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender } = renderList({ loading: true });
    expect(screen.queryByRole('option')).not.toBeInTheDocument();

    rerender(
      <EntityList<Server>
        items={SERVERS}
        getId={(server) => server.id}
        renderItem={(server) => <EntityListItem title={server.name} />}
        error="Failed to load"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Failed to load')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <EntityList<Server>
        items={[]}
        getId={(server) => server.id}
        renderItem={(server) => <EntityListItem title={server.name} />}
        empty={{
          title: 'No servers',
          description: 'Add one',
          action: <button type="button">Add</button>,
        }}
      />
    );
    expect(screen.getByText('No servers')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('reports filter changes through the select on a narrow list', async () => {
    const onChange = jest.fn();
    renderList({
      filters: {
        value: 'all',
        onChange,
        options: [
          { value: 'all', label: 'All', count: 4 },
          { value: 'local', label: 'Local', count: 2 },
        ],
      },
    });

    await userEvent.click(screen.getByRole('combobox', { name: 'Filter' }));
    await userEvent.click(await screen.findByText('Local (2)'));
    expect(onChange).toHaveBeenCalledWith('local');
  });

  it('shows the filter as segments on a wide list', async () => {
    const original = window.ResizeObserver;
    window.ResizeObserver = class {
      private readonly callback: ResizeObserverCallback;

      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }

      observe() {
        this.callback(
          [{ contentRect: { width: 640, height: 200 } } as ResizeObserverEntry],
          this as unknown as ResizeObserver
        );
      }

      unobserve() {}

      disconnect() {}
    } as unknown as typeof ResizeObserver;
    const onChange = jest.fn();
    try {
      renderList({
        filters: {
          value: 'all',
          onChange,
          label: 'Transport',
          options: [
            { value: 'all', label: 'All', count: 4 },
            { value: 'local', label: 'Local', count: 2 },
          ],
        },
      });
      const segments = await screen.findByRole('radiogroup', { name: 'Transport' });
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('radio', { name: /Local/ }));
      expect(onChange).toHaveBeenCalledWith('local');
      expect(segments).toBeInTheDocument();
    } finally {
      window.ResizeObserver = original;
    }
  });

  it('keeps the actions button of every row but the current one out of the Tab order', async () => {
    renderList({ selectedId: 'files' });
    const options = screen.getAllByRole('option');
    const actions = screen.getAllByRole('button', { name: 'Actions' });
    expect(actions[0]).toHaveAttribute('tabindex', '-1');
    expect(actions[1]).not.toHaveAttribute('tabindex', '-1');
    expect(actions[3]).toHaveAttribute('tabindex', '-1');

    act(() => options[1].focus());
    await userEvent.tab();
    expect(actions[1]).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();

    act(() => options[1].focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(options[3]).toHaveFocus();
    expect(actions[3]).not.toHaveAttribute('tabindex', '-1');
    expect(actions[1]).toHaveAttribute('tabindex', '-1');
  });

  it('selects with Space, moves with ArrowUp and End, and stops at the ends without loop', async () => {
    const onSelect = jest.fn();
    renderList({ onSelect });
    const options = screen.getAllByRole('option');

    act(() => options[0].focus());
    await userEvent.keyboard('{End}');
    expect(options[3]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(options[1]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(options[0]).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onSelect).toHaveBeenCalledWith(SERVERS[0]);
  });

  it('wraps around the ends with loop', async () => {
    renderList({ loop: true });
    const options = screen.getAllByRole('option');

    act(() => options[3].focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(options[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(options[3]).toHaveFocus();
  });

  it('does not select a disabled item and keeps it out of the Tab order when it is the selected one', async () => {
    const onSelect = jest.fn();
    renderList({ onSelect, selectedId: 'tracker' });
    const options = screen.getAllByRole('option');
    expect(options[2]).toHaveAttribute('aria-disabled', 'true');
    expect(options[2]).toHaveAttribute('tabindex', '-1');
    expect(options[0]).toHaveAttribute('tabindex', '0');

    await userEvent.click(options[2]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('follows the order of the groups with the arrow keys', async () => {
    renderList({ groupBy: (server) => server.transport, groupOrder: ['local'] });
    const names = () => document.activeElement?.textContent;

    act(() => screen.getAllByRole('option')[0].focus());
    expect(names()).toContain('Filesystem');
    await userEvent.keyboard('{ArrowDown}');
    expect(names()).toContain('Postgres');
    await userEvent.keyboard('{ArrowDown}');
    expect(names()).toContain('Repository');
  });

  it('shows the number of items in a group with withGroupCount', () => {
    const { container, rerender } = renderList({ groupBy: (server) => server.transport });
    expect(container.querySelector('[data-part="group-count"]')).not.toBeInTheDocument();

    rerender(
      <EntityList<Server>
        items={SERVERS}
        getId={(server) => server.id}
        renderItem={(server) => <EntityListItem title={server.name} />}
        groupBy={(server) => server.transport}
        withGroupCount
      />
    );
    const counts = [...container.querySelectorAll('[data-part="group-count"]')];
    expect(counts.map((count) => count.textContent)).toEqual(['2', '2']);
    expect(screen.getAllByRole('group')[0]).toHaveAccessibleName('remote');
  });

  function SearchableList({ onSelect }: { onSelect?: (server: Server) => void }) {
    const [value, setValue] = useState('');
    return (
      <EntityList<Server>
        items={SERVERS}
        getId={(server) => server.id}
        onSelect={onSelect}
        renderItem={(server) => <EntityListItem title={server.name} />}
        search={{
          value,
          onChange: setValue,
          filter: (server, query) => server.name.toLowerCase().includes(query.toLowerCase()),
        }}
      />
    );
  }

  it('moves from the search field to the list with ArrowDown and clears the query with Escape', async () => {
    render(<SearchableList />);
    const input = screen.getByRole('textbox', { name: 'Search' });

    await userEvent.type(input, 'post');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: /Postgres/ })).toHaveFocus();

    act(() => input.focus());
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('announces no results and clears the query with the button, keeping focus in the search field', async () => {
    render(<SearchableList />);
    const input = screen.getByRole('textbox', { name: 'Search' });

    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    await userEvent.type(input, 'zzz');
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('No results');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('shows no results without the clear button when the host filters the items itself', () => {
    renderList({ items: [], labels: { noResults: 'Nothing matches' } });
    expect(screen.getByRole('status')).toHaveTextContent('Nothing matches');
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  describe('hideControlsWhenEmpty', () => {
    const controls = (
      items: Server[],
      query = '',
      hide = true,
      state: { loading?: boolean; error?: string } = {}
    ) => {
      const filters = {
        value: 'all',
        onChange: () => {},
        options: [
          { value: 'all', label: 'All' },
          { value: 'local', label: 'Local' },
        ],
      };
      return renderList({
        items,
        hideControlsWhenEmpty: hide,
        search: { value: query, onChange: () => {}, placeholder: 'Search servers' },
        filters,
        toolbar: <button type="button">Add server</button>,
        empty: { title: 'No servers' },
        ...state,
      });
    };

    it('hides the search and the filter while there are no items and no query', () => {
      controls([]);
      expect(screen.getByText('No servers')).toBeInTheDocument();
      expect(screen.queryByRole('textbox', { name: 'Search servers' })).not.toBeInTheDocument();
      expect(screen.queryByRole('textbox', { name: 'Filter' })).not.toBeInTheDocument();
      expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Add server' })).toBeInTheDocument();
    });

    it('keeps the search while a query is typed so it can be cleared', () => {
      controls([], 'git');
      expect(screen.getByRole('textbox', { name: 'Search servers' })).toHaveValue('git');
      expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
    });

    it('treats a blank query as no query', () => {
      controls([], '   ');
      expect(screen.queryByRole('textbox', { name: 'Search servers' })).not.toBeInTheDocument();
    });

    it('keeps the controls when there are items', () => {
      controls(SERVERS);
      expect(screen.getByRole('textbox', { name: 'Search servers' })).toBeInTheDocument();
    });

    it.each([
      ['loading', { loading: true }],
      ['failed', { error: 'Could not load servers' }],
    ])('keeps the controls while the list is %s', (_, state) => {
      controls([], '', true, state);
      expect(screen.getByRole('textbox', { name: 'Search servers' })).toBeInTheDocument();
    });

    it('keeps the controls of an empty list by default', () => {
      controls([], '', false);
      expect(screen.getByRole('textbox', { name: 'Search servers' })).toBeInTheDocument();
    });
  });

  it('names the skeleton rows and renders no retry button without onRetry', () => {
    const { rerender } = renderList({ loading: true, labels: { loading: 'Loading servers' } });
    const status = screen.getByRole('status', { name: 'Loading servers' });
    expect(status).toHaveAttribute('aria-busy', 'true');

    rerender(
      <EntityList<Server>
        items={SERVERS}
        getId={(server) => server.id}
        renderItem={(server) => <EntityListItem title={server.name} />}
        error="Failed to load"
        labels={{ retry: 'Try again' }}
      />
    );
    expect(screen.getByText('Failed to load')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('moves focus to the neighbouring row when an action removes the focused one', async () => {
    function Removable() {
      const [items, setItems] = useState(SERVERS.filter((server) => !server.disabled));
      return (
        <EntityList<Server>
          items={items}
          getId={(server) => server.id}
          ariaLabel="Servers"
          renderItem={(server) => (
            <EntityListItem
              title={server.name}
              actions={[
                {
                  label: 'Remove',
                  onClick: () => setItems((current) => current.filter((item) => item !== server)),
                },
              ]}
            />
          )}
        />
      );
    }
    render(<Removable />);

    await userEvent.click(screen.getAllByRole('button', { name: 'Actions' })[1]);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));

    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(2));
    await waitFor(() => expect(screen.getByRole('option', { name: /Postgres/ })).toHaveFocus());

    await userEvent.click(screen.getAllByRole('button', { name: 'Actions' })[1]);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    await waitFor(() => expect(screen.getByRole('option', { name: /Repository/ })).toHaveFocus());
  });
});

describe('primitives/EntityListItem', () => {
  it('is a button on its own: click, Enter and Space call onClick', async () => {
    const onClick = jest.fn();
    render(<EntityListItem title="Repository" onClick={onClick} />);
    const row = screen.getByRole('button', { name: /Repository/ });
    expect(row).toHaveAttribute('tabindex', '0');

    await userEvent.click(row);
    act(() => row.focus());
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('is not interactive when disabled', () => {
    render(<EntityListItem title="Repository" onClick={() => {}} disabled />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the actions button in the Tab order outside a list', () => {
    render(
      <EntityListItem
        title="Repository"
        actions={[{ label: 'Remove', onClick: () => {} }]}
        labels={{ actions: 'Server actions' }}
      />
    );
    expect(screen.getByRole('button', { name: 'Server actions' })).not.toHaveAttribute('tabindex');
  });

  it('passes rowProps to the row and publishes the id of an action', async () => {
    const { container } = render(
      <EntityListItem
        title="Repository"
        rowProps={{ 'data-cy': 'server-row', id: 'row-1' }}
        actions={[{ id: 'remove', label: 'Remove', onClick: () => {} }]}
      />
    );
    const row = container.querySelector('[data-part="row"]');
    expect(row).toHaveAttribute('data-cy', 'server-row');
    expect(row).toHaveAttribute('id', 'row-1');

    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(await screen.findByRole('menuitem', { name: 'Remove' })).toHaveAttribute(
      'data-action',
      'remove'
    );
  });

  it('cuts a one-line title and description by width', () => {
    render(
      <EntityListItem
        title="A very long server name"
        description="npx -y @scope/server --root ."
        descriptionLines={1}
      />
    );
    const title = screen.getByText('A very long server name');
    expect(title).toHaveAttribute('data-truncate', 'end');
    expect(title).not.toHaveAttribute('title');
    const description = screen.getByText('npx -y @scope/server --root .');
    expect(description).toHaveAttribute('data-truncate', 'end');
    expect(description).not.toHaveAttribute('data-line-clamp');
  });

  it('clamps a multi-line title and description instead of cutting them', () => {
    render(<EntityListItem title="Long name" description="Long text" titleLines={2} />);
    const title = screen.getByText('Long name');
    expect(title).toHaveAttribute('data-lines', '2');
    expect(title).toHaveAttribute('data-line-clamp');
    expect(title).not.toHaveAttribute('data-truncate');
    expect(screen.getByText('Long text')).toHaveAttribute('data-line-clamp');
  });

  it('wraps the icon in a tile only with iconTile', () => {
    const { container, rerender } = render(
      <EntityListItem title="Repository" icon={<svg data-testid="icon" />} />
    );
    expect(container.querySelector('[data-part="icon-tile"]')).not.toBeInTheDocument();

    rerender(<EntityListItem title="Repository" icon={<svg data-testid="icon" />} iconTile />);
    const tile = container.querySelector('[data-part="icon-tile"]');
    expect(tile).toHaveAttribute('data-variant', 'tile');
    expect(tile).toContainElement(screen.getByTestId('icon'));
    expect(tile).not.toHaveAttribute('data-tile');

    rerender(
      <EntityListItem title="Repository" icon={<svg data-testid="icon" />} iconTile="look" />
    );
    expect(container.querySelector('[data-part="icon-tile"]')).toHaveAttribute('data-tile', 'look');
  });
});

describe('primitives/EntityListCreateButton', () => {
  it('is a light button with a plus icon that keeps the host class and handler', async () => {
    const onClick = jest.fn();
    render(
      <EntityListCreateButton onClick={onClick} className="host" data-cy="create">
        Add server
      </EntityListCreateButton>
    );
    const button = screen.getByRole('button', { name: 'Add server' });
    expect(button).toHaveAttribute('data-variant', 'light');
    expect(button).toHaveAttribute('data-part', 'create');
    expect(button).toHaveAttribute('data-cy', 'create');
    expect(button).toHaveClass('host');
    expect(button.querySelector('[data-position="left"] svg')).toBeInTheDocument();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('takes another variant and left section from the host', () => {
    render(
      <EntityListCreateButton variant="filled" leftSection={<span data-testid="mark" />}>
        New skill
      </EntityListCreateButton>
    );
    const button = screen.getByRole('button', { name: 'New skill' });
    expect(button).toHaveAttribute('data-variant', 'filled');
    expect(screen.getByTestId('mark')).toBeInTheDocument();
  });
});
