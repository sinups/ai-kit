# EntityList

EntityList renders searchable, filterable, grouped lists with loading, error and empty states, keyboard navigation and per-item action menus.

- Page: https://sinups.github.io/ai-kit/docs/entity-list
- Group: Primitives
- Import: `import { EntityList } from "@sinups/ai-kit";`

### When to use

- A selectable list of servers, agents, skills or sessions with search, filters, groups and loading, empty and error states
- The list pane of a `MasterDetail` layout
- A few rows without a list around them: `EntityListItem` with `onClick` is a button row on its own

### When not to use

- Sessions with previews – use `SessionList`
- Background tasks – use `TaskList`
- MCP servers with their statuses and actions – use `McpServerList`
- Running commands by name – use `CommandPalette`
- Tabular data with columns and sorting – use Mantine `Table`
- Navigation between pages of settings – use `SettingsLayout`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import { IconPlus, IconServer } from "@tabler/icons-react";
import { EntityList, EntityListItem } from "@sinups/ai-kit";

type Server = { id: string; name: string; description: string; tools: number };

export function Example({
  servers,
  loading,
  error,
  onReload,
  onAdd,
  onRemove,
}: {
  servers: Server[];
  loading: boolean;
  error?: string;
  onReload: () => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <EntityList<Server>
      items={servers}
      getId={(server) => server.id}
      ariaLabel="MCP servers"
      loading={loading}
      error={error}
      onRetry={onReload}
      selectedId={selectedId}
      onSelect={(server) => setSelectedId(server.id)}
      search={{
        value: query,
        onChange: setQuery,
        filter: (server, q) => server.name.toLowerCase().includes(q.toLowerCase()),
      }}
      empty={{
        title: "No servers",
        description: "Connect an MCP server to give the agent tools.",
        icon: <IconServer />,
        action: (
          <Button size="xs" leftSection={<IconPlus size={14} />} onClick={onAdd}>
            Add server
          </Button>
        ),
      }}
      renderItem={(server, { selected }) => (
        <EntityListItem
          title={server.name}
          description={server.description}
          icon={<IconServer />}
          iconTile
          meta={`${server.tools} tools`}
          selected={selected}
          actions={[{ id: "remove", label: "Remove", color: "red", onClick: () => onRemove(server.id) }]}
        />
      )}
    />
  );
}
```

### Notes

Render any collection of entities (servers, agents, skills, sessions) with the four data states: `loading` skeleton rows, `error` with a retry button, `empty` with a first step, and data. Add `search`, a `filters` control (segments from 480px wide with at most four options, a select otherwise), `groupBy` headers with `withGroupCount`, and a `toolbar`. Selection, the search query and the filter value are controlled: keep `selectedId`, `search.value` and `filters.value` in your state. The list is a keyboard listbox: arrows, Home, End, Enter and Space; ArrowDown in the search field moves into the list and Escape clears the query. `EntityListItem` is the matching row with icon, status, badges, meta and an actions menu that does not select the row; `iconTile` puts the icon on a 26px grey tile in Default and the 24px look tile in Modern; `iconTile="look"` uses the kit tile of the look instead (a bare glyph in Default, the same 24px tile in Modern), as the settings lists `McpServerList`, `SkillCatalog` and `HooksPanel` do. It also works on its own with `onClick`. `EntityListCreateButton` is the create button of a list (light in Default, raised surface in Modern through `--ae-entity-list-create-*`); put it in `toolbar`. `hideControlsWhenEmpty` hides the search field and the filter while `items` is empty and the query is blank, so the empty state holds the only first step; the `toolbar` stays, so leave your create button out of it while the list is empty. `rowProps` adds your own `data-*` and `aria-*` attributes, an `id` or a class to the row, for example `data-cy`; an action's `id` is published as `data-action` on its menu item. `isItemDisabled` marks rows that the keyboard skips and that cannot be selected; pass the same flag to `disabled` of the row so it looks dimmed. `labels` (`EntityListLabels`, defaults in `DEFAULT_ENTITY_LIST_LABELS`) translates Retry, No results, the search placeholder, the filter name, Clear search and Loading; `EntityListItem` takes `labels.actions` (`DEFAULT_ENTITY_LIST_ITEM_LABELS`). Badges never truncate: the title does, and in rows narrower than 320px the badges move under the title. Give the list a height (`className` or `style`) inside a panel and the empty, no results and error states sit in the middle of it.

### Examples

#### Search and actions

```tsx
<EntityList<Server>
  items={servers}
  getId={(server) => server.id}
  isItemDisabled={(server) => !!server.disabled}
  selectedId={selectedId}
  onSelect={(server) => setSelectedId(server.id)}
  ariaLabel="MCP servers"
  search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
  toolbar={addButton}
  empty={{ title: "No servers", description: "Connect an MCP server to give the agent tools.", icon: <IconServer /> }}
  renderItem={(server, { selected }) => (
    <EntityListItem
      title={server.name}
      description={server.description}
      icon={<IconServer />}
      iconTile
      meta={`${server.tools} tools`}
      selected={selected}
      disabled={server.disabled}
      actions={[
        { id: "reconnect", label: "Reconnect", onClick: () => reconnect(server.id) },
        { id: "remove", label: "Remove", color: "red", onClick: () => remove(server.id) },
      ]}
    />
  )}
/>
```

#### Groups, filter as a select

```tsx
<EntityList<Server>
  items={servers}
  getId={(server) => server.id}
  groupBy={(server) => server.scope}
  loop
  search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
  toolbar={<EntityListCreateButton size="sm">Add</EntityListCreateButton>}
  filters={{
    value: transport,
    onChange: setTransport,
    label: "Transport",
    filter: (server, value) => value === "all" || server.transport === value,
    options: [
      { value: "all", label: "All", count: 4 },
      { value: "stdio", label: "stdio", count: 2 },
      { value: "http", label: "HTTP", count: 2 },
    ],
  }}
  renderItem={renderServer}
/>
```

#### Filter as segments in a wide list

```tsx
<EntityList<Server>
  items={servers}
  getId={(server) => server.id}
  search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
  filters={{
    value: transport,
    onChange: setTransport,
    label: "Transport",
    filter: (server, value) => value === "all" || server.transport === value,
    options: [
      { value: "all", label: "All", count: 4 },
      { value: "stdio", label: "stdio", count: 2 },
      { value: "http", label: "HTTP", count: 2 },
    ],
  }}
  groupBy={(server) => server.scope}
  withGroupCount
  renderItem={renderServer}
/>
```

#### Loading, empty and error

```tsx
<>
  <EntityList items={servers} loading={loading} skeletonCount={3} getId={getId} renderItem={renderServer} />
  <EntityList
    items={[]}
    getId={getId}
    renderItem={renderServer}
    empty={{
      title: "No servers",
      description: "Connect an MCP server to give the agent tools.",
      icon: <IconServer />,
      action: (
        <Button size="xs" leftSection={<IconPlus size={14} />}>
          Add server
        </Button>
      ),
    }}
  />
  <EntityList items={[]} getId={getId} renderItem={renderServer} error="Could not read ~/.agent/config.json" onRetry={reload} />
</>
```

#### No results

```tsx
<EntityList<Server>
  items={servers}
  getId={(server) => server.id}
  search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
  labels={{ noResults: "No servers match the search", clearSearch: "Clear search" }}
  renderItem={renderServer}
/>
```

#### Long names and one-line descriptions

```tsx
<EntityListItem
  title={server.name}
  titleLines={twoLines ? 2 : 1}
  description={server.command}
  descriptionLines={1}
  icon={<IconServer />}
  iconTile
  status={server.failed ? <StatusBadge status="error" label="Failed" size="xs" /> : undefined}
  meta={`${server.tools} tools`}
  selected={selected}
/>
```

#### Rows on their own

```tsx
<Stack gap={4}>
  {servers.map((server) => (
    <EntityListItem
      key={server.id}
      title={server.name}
      description={server.description}
      descriptionLines={1}
      icon={<IconServer />}
      iconTile
      onClick={() => open(server.id)}
    />
  ))}
</Stack>
```

#### Inside a panel with a height

```tsx
<EntityList<Server>
  items={[]}
  getId={(server) => server.id}
  renderItem={renderServer}
  className="h-full"
  toolbar={addButton}
  error={error}
  onRetry={reload}
  empty={{
    title: "No servers yet",
    description: "Servers you connect show up here with their tools.",
    icon: <IconServer />,
  }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items (required) | `T[]` |  | Items to render |
| getId (required) | `(item: T) => string` |  | Returns a stable unique id of an item |
| renderItem (required) | `(item: T, state: EntityListItemState) => React.ReactNode` |  | Renders an item, usually with `EntityListItem` |
| selectedId | `string \| null` |  | Id of the selected item |
| onSelect | `(item: T) => void` |  | Called when an item is clicked or chosen with Enter |
| isItemDisabled | `(item: T) => boolean` |  | Returns whether an item is disabled, disabled items are skipped by the keyboard and cannot be selected |
| loading | `boolean` |  | Shows skeleton rows instead of items |
| skeletonCount | `number` |  | Number of skeleton rows, `4` by default |
| error | `React.ReactNode` |  | Error message, shown instead of items |
| onRetry | `() => void` |  | Called by the retry button of the error alert, the button is rendered only when set |
| empty | `EntityListEmpty` |  | Empty state shown when there are no items and no search query |
| search | `EntityListSearch<T>` |  | Search input above the list |
| filters | `EntityListFilters<T>` |  | Filter control above the list |
| hideControlsWhenEmpty | `boolean` |  | Hides the search field and the filter control while `items` is empty and the query is blank, so the empty state holds the only first step; `toolbar` stays; `false` by default |
| groupBy | `(item: T) => string` |  | Returns the group of an item, groups get headers |
| groupOrder | `string[]` |  | Group keys rendered first in this order, other groups follow in order of appearance |
| withGroupCount | `boolean` |  | Shows the number of items next to each group header, `false` by default |
| loop | `boolean` |  | Arrow keys wrap from the last item to the first and back, `false` by default |
| toolbar | `React.ReactNode` |  | Content rendered to the right of the search input, for example an add button |
| ariaLabel | `string` |  | Accessible label of the list |
| labels | `Partial<EntityListLabels>` |  | Overrides of the default English labels |
| scrollable | `boolean` |  | The list fills the height of its flex parent and scrolls under a fixed toolbar, `false` by default |
| classNames | `Partial<Record<'toolbar' \| 'body', string>>` |  | Class names added to inner parts: `toolbar` (search, toolbar and filter), `body` (the scroll region of a `scrollable` list) |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Stops at the search field, the filter, one row of the list – the selected one, or the first enabled – and then at the actions button of that row
- ArrowUp / ArrowDown: Moves to the previous or next row, skipping disabled ones; with `loop` wraps around the ends
- Home / End: Moves to the first or last enabled row
- Enter / Space: Selects the focused row; on the actions button opens the menu
- ArrowDown: In the search field: moves focus to the list
- Escape: In the search field: clears the query. In an open actions menu: closes it and returns focus to its button

### Accessibility

- Rows form a `listbox` with `option` roles, `aria-selected` and `aria-disabled`; pass `ariaLabel` – without it the listbox has no name
- One row is in the Tab order at a time, and only its actions button; the buttons of other rows get `tabindex="-1"` until their row becomes current
- When an action removes or moves the focused row, focus goes to the same row or its neighbour instead of the page; when the list becomes empty it goes to the search field
- Groups are `group` roles labeled by their header; the count from `withGroupCount` is not part of the name
- Skeleton rows are a `status` named by `labels.loading` with `aria-busy`; the no results text is a `status` too, so a search with no hits is announced
- Search and filter controls are labeled by `labels.search` and `labels.filter`, the actions button by `labels.actions` of `EntityListItem`
- A title or description cut by width stays whole in the DOM, so screen readers read all of it; there is no tooltip, so show the full text in the detail view
- The actions button sits inside an `option`; screen readers differ in how they expose it, so keep the same actions reachable from the detail view
- In forced colors the selected row is outlined, because its fill is not drawn

### Motion

- Rows don't move. In the Modern look the row background fades in 150 ms under the pointer; in Default it switches at once
- Skeleton rows pulse while `loading`; the pulse stops under `prefers-reduced-motion`
- The actions menu grows from its button in 220 ms, a motion of the kit theme that also stops under `prefers-reduced-motion`
- The filter segments slide their selection in 320 ms, from the kit theme

### Responsive behavior

- From 480 px wide, up to four filter options show as segments; otherwise as a select
- Titles are cut to one line by default, `titleLines={2}` wraps long names; in rows narrower than 320 px the badges move under the title
- A description with `descriptionLines={1}` is cut by width, not by word
- On touch screens a row is at least 40 px high (48 px in Modern), the actions button takes a 40 px target without growing on screen, and Retry and Clear search grow to 40 px
- With a height on the list, the empty, no results and error states are centered in it
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `getId`, `renderItem` and `ariaLabel`; render rows with `EntityListItem` and pass it `selected` from the item state
- Selection, `search` and `filters` are controlled – there is no `defaultSelectedId`. Keep `selectedId`, the query and the filter value in state and update them in `onSelect` and `onChange`
- Give `search` and `filters` a `filter` function to filter inside the list, or filter `items` yourself and omit it
- Pass `empty` for a collection with no items at all. Without it, and after any search or filter with no hits, the list shows `labels.noResults`
- `empty.action` is yours to render: the first step as a small filled button, `<Button size="xs" leftSection={<IconPlus size={14} />}>`, like the empty states of `McpServerList`, `AgentList`, `SkillCatalog` and `HooksPanel`. Don't pick a variant per look
- Modern draws a filled empty-state action as a secondary button through `--ae-empty-action-*`; don't pick a variant per look
- Pass `hideControlsWhenEmpty` instead of hiding `search` and `filters` yourself when the collection is empty. It looks at `items`: if you narrow `items` with your own filter, an empty result hides the filter too and the user cannot undo it – then keep the prop off
- Wire `actions[].onClick` to real mutations. If the action removes the row, just update `items` – the list moves focus to the neighbour itself
- Use `iconTile` with a plain icon; pass an `Avatar` or a logo without it. Use `iconTile="look"` for rows of a settings list next to `McpServerList`, `SkillCatalog` or `HooksPanel`, so its icons match theirs; color the glyph through `--ae-entity-list-icon-tile-color`, not a class on the tile
- Inside a panel give the list a height through `className` or `style` so its empty, no results and error states are centered
- A look changes the geometry of rows only through `--ae-entity-list-*` tokens; don't restyle rows with selectors
