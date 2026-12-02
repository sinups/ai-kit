# EntityList

EntityList renders searchable, filterable, grouped lists with loading, error and empty states, keyboard navigation and per-item action menus.

- Page: https://sinups.github.io/ai-kit/docs/entity-list
- Group: Primitives
- Import: `import { EntityList } from "@sinups/ai-kit";`

### When to use

- A selectable list of servers, agents, skills or sessions with search, filters, groups and loading and error states
- The list pane of a `MasterDetail` layout

### When not to use

- Sessions with previews – use `SessionList`
- Background tasks – use `TaskList`
- Running commands by name – use `CommandPalette`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import { EntityList, EntityListItem } from "@sinups/ai-kit";

type Server = { id: string; name: string; description: string; tools: number };

export function Example({ servers, loading, error }: { servers: Server[]; loading: boolean; error?: string }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <EntityList<Server>
      items={servers}
      getId={(server) => server.id}
      loading={loading}
      error={error}
      selectedId={selectedId}
      onSelect={(server) => setSelectedId(server.id)}
      search={{ value: query, onChange: setQuery, filter: (server, q) => server.name.includes(q) }}
      empty={{ title: "No servers", action: <Button size="xs">Add server</Button> }}
      renderItem={(server, { selected }) => (
        <EntityListItem
          title={server.name}
          description={server.description}
          meta={`${server.tools} tools`}
          selected={selected}
          actions={[{ label: "Remove", color: "red", onClick: () => removeServer(server.id) }]}
        />
      )}
    />
  );
}
```

### Notes

Render any collection of entities (servers, agents, skills, sessions) with the four data states: `loading` skeleton rows, `error` alert with retry, `empty` state with a call to action, and data. Add `search`, a `filters` control (segmented when wide and at most four options, a select otherwise), `groupBy` headers and a `toolbar`. The list is a keyboard-navigable listbox: arrows, Home/End and Enter. `EntityListItem` is the matching row with icon, status, badges, meta and an actions menu that does not select the row. Badges never truncate: the title does, and in rows narrower than 320px the badges move under the title.

### Examples

#### Search and actions

```tsx
<EntityList<Server>
  items={servers}
  getId={(server) => server.id}
  isItemDisabled={(server) => !!server.disabled}
  selectedId={selectedId}
  onSelect={(server) => setSelectedId(server.id)}
  search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
  toolbar={addButton}
  renderItem={renderServer}
/>
```

#### Filters and groups

```tsx
<EntityList<Server>
  items={servers}
  getId={(server) => server.id}
  groupBy={(server) => server.scope}
  filters={{
    value: transport,
    onChange: setTransport,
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

#### Loading, empty and error

```tsx
<>
  <EntityList items={[]} loading getId={getId} renderItem={renderServer} />
  <EntityList items={[]} getId={getId} renderItem={renderServer} empty={{ title: "No servers", action: addButton }} />
  <EntityList items={[]} getId={getId} renderItem={renderServer} error="Could not read ~/.agent/config.json" onRetry={reload} />
</>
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
| groupBy | `(item: T) => string` |  | Returns the group of an item, groups get headers |
| groupOrder | `string[]` |  | Group keys rendered first in this order, other groups follow in order of appearance |
| toolbar | `React.ReactNode` |  | Content rendered to the right of the search input, for example an add button |
| ariaLabel | `string` |  | Accessible label of the list |
| labels | `Partial<EntityListLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ArrowUp / ArrowDown: Moves to the previous or next item, skipping disabled ones
- Home / End: Moves to the first or last item
- Enter / Space: Selects the focused item

### Accessibility

- Items form a `listbox` with `option` roles, `aria-selected` and `aria-disabled`
- Only one item is in the Tab order at a time; arrows move focus between items
- Groups are `group` roles labeled by their header; loading rows sit in an `aria-busy` container
- Search and filter controls are labeled by `labels.search` and `labels.filter`

### Motion

- It has no motion of its own; loading uses Mantine `Skeleton` rows

### Responsive behavior

- From 480 px wide, up to four filter options show as a segmented control; otherwise as a select
- Item titles are cut to one line by default; in narrow containers the title row wraps its badges
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `getId` and `renderItem`; render rows with `EntityListItem` and use its `selected` from the item state
- `search` and `filters` are controlled; give them a `filter` function to filter inside the list, or filter `items` yourself
- Show `empty` for no items at all; a search with no hits shows `labels.noResults` instead
