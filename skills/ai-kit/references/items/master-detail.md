# MasterDetail

MasterDetail shows a list and the selected item's details side by side when wide and as one pane with a back action in narrow widgets, with an optional resizable splitter.

- Page: https://sinups.github.io/ai-kit/docs/master-detail
- Group: Primitives
- Import: `import { MasterDetail } from "@sinups/ai-kit";`

### When to use

- A list of items with the details of the selected one – servers, agents, skills, sessions
- Panels that should show both panes when wide and one pane with a back button when narrow

### When not to use

- A chat beside a tool panel – use `ChatInspectorLayout`
- Settings sections with a navigation – use `SettingsLayout`
- Reviewing changed files – use `DiffReview`, which is built on it

### Usage

```tsx
"use client";

import { useState } from "react";
import { MasterDetail, McpServerList, McpServerDetail, type McpServer } from "@sinups/ai-kit";

export function Example({ servers }: { servers: McpServer[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = servers.find((server) => server.id === selectedId);
  return (
    <div style={{ height: 600 }}>
      <MasterDetail
        list={<McpServerList servers={servers} selectedId={selectedId} onSelect={(server) => setSelectedId(server.id)} />}
        detail={selected ? <McpServerDetail server={selected} /> : null}
        onBack={() => setSelectedId(null)}
        resizable
      />
    </div>
  );
}
```

### Notes

Show a list and the details of the selected item. From `breakpoint` (720px of the component width) both panes sit side by side, with `resizable` the border can be dragged; below it the detail replaces the list and `onBack` renders a back button. When nothing is selected the wide layout shows `emptyDetail`. The component fills its parent height and each pane scrolls on its own.

### Examples

#### Wide

```tsx
<MasterDetail list={serverList} detail={detail} onBack={clearSelection} />
```

#### Narrow

```tsx
<div style={{ width: 360, height: 460 }}>
  <MasterDetail list={serverList} detail={detail} onBack={clearSelection} labels={{ back: "Servers" }} />
</div>
```

#### Resizable

```tsx
<MasterDetail resizable listWidth={280} list={serverList} detail={detail} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| list (required) | `React.ReactNode` |  | List pane content |
| detail (required) | `React.ReactNode \| null` |  | Detail of the selected item, `null` when nothing is selected |
| detailOpened | `boolean` |  | When narrow, shows the detail instead of the list, `true` whenever `detail` is set by default |
| onBack | `() => void` |  | Called by the back button shown above the detail when narrow, the button is rendered only when set |
| listWidth | `number` | `320` | List pane width in px when wide, `320` by default |
| breakpoint | `number` | `DEFAULT_BREAKPOINT` | Component width in px from which list and detail sit side by side, `720` by default |
| resizable | `boolean` | `false` | Lets the user drag the border between the panes when wide |
| emptyDetail | `React.ReactNode` |  | Shown in the detail pane when wide and `detail` is `null`, an empty state with `labels.emptyTitle` and `labels.emptyDescription` by default |
| labels | `Partial<MasterDetailLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves from the list pane to the detail pane
- ArrowLeft / ArrowRight: With `resizable`, on the focused divider: resizes the panes

### Accessibility

- The pane that is not shown when narrow gets the `hidden` attribute, so it leaves the reading order
- The back button is a real button with `labels.back`; it is rendered only when `onBack` is set
- With `resizable` the divider is a focusable `separator` with its value in `aria-valuenow`

### Motion

- It has no motion of its own

### Responsive behavior

- Measures its own width: from `breakpoint` (720 px) list and detail sit side by side, below it one pane shows at a time
- Fills the parent height; each pane scrolls on its own
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `null` as `detail` when nothing is selected; wide layouts then show `emptyDetail` or a default empty state
- Pass `onBack` that clears the selection, or narrow screens have no way back to the list
- Give the parent a height – the panes take theirs from it
