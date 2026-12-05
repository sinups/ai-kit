# SettingsLayout

SettingsLayout, SettingsSection and SettingRow build responsive settings screens: grouped section navigation, searchable sections and label/control rows that stack in narrow widgets.

- Page: https://sinups.github.io/ai-kit/docs/settings-layout
- Group: Primitives
- Import: `import { SettingsLayout } from "@sinups/ai-kit";`

### When to use

- A settings screen with several sections and a navigation beside them
- Settings embedded in a page or panel, where the width decides between a side navigation and a section picker

### When not to use

- Settings in a modal – use `SettingsModal`
- A list of items with a detail pane – use `MasterDetail`
- One section with a few rows – use `SettingsSection` and `SettingRow` without the layout

### Usage

```tsx
"use client";

import { useState } from "react";
import { Switch } from "@mantine/core";
import { SettingRow, SettingsLayout, SettingsSection, type SettingsNavItem } from "@sinups/ai-kit";

const sections: SettingsNavItem[] = [
  { id: "general", label: "General" },
  { id: "models", label: "Models", description: "Default model and limits", group: "Agent" },
  { id: "mcp", label: "MCP servers", group: "Integrations" },
];

export function Example() {
  const [activeId, setActiveId] = useState("general");
  return (
    <div style={{ height: 560 }}>
      <SettingsLayout title="Settings" sections={sections} activeId={activeId} onActiveIdChange={setActiveId} withSearch>
        <SettingsSection title="Appearance" description="How the assistant looks">
          <SettingRow
            label="Compact messages"
            description="Reduce spacing between messages"
            control={<Switch aria-label="Compact messages" />}
          />
        </SettingsSection>
      </SettingsLayout>
    </div>
  );
}
```

### Notes

Build a settings screen from three pieces. `SettingsLayout` shows grouped `NavLink` navigation beside the content from 720px of its own width and a section picker above the content when narrower; `withSearch` filters sections by label and description. `SettingsSection` is a borderless group with a title, description, actions and dividers between rows, set apart by spacing; `danger` marks destructive settings. `SettingRow` places the control beside the label from 480px of row width and under it when narrower (`layout` forces either). The layout fills the parent height and scrolls navigation and content separately.

### Examples

#### Wide

```tsx
<SettingsLayout title="Settings" sections={sections} activeId={activeId} onActiveIdChange={setActiveId} withSearch>
  {sectionContent}
</SettingsLayout>
```

#### Narrow

```tsx
<div style={{ width: 360, height: 520 }}>
  <SettingsLayout title="Settings" sections={sections} activeId={activeId} onActiveIdChange={setActiveId} withSearch>
    {sectionContent}
  </SettingsLayout>
</div>
```

#### Row layouts

```tsx
import { Switch, TextInput } from "@mantine/core";
import { SettingRow, SettingsSection } from "@sinups/ai-kit";

export function Example() {
  return (
    <SettingsSection title="Row layouts">
      <SettingRow label="Auto" description="Inline from 480px of row width" control={<Switch aria-label="Auto" />} />
      <SettingRow label="Stacked" layout="stacked" control={<TextInput aria-label="Stacked" />} />
    </SettingsSection>
  );
}
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sections (required) | `SettingsNavItem[]` |  | Sections listed in the navigation, in display order |
| activeId (required) | `string` |  | Id of the section whose content is rendered in `children` |
| onActiveIdChange (required) | `(id: string) => void` |  | Called with the id of the section the user picked |
| children | `React.ReactNode` |  | Content of the active section, usually one or more `SettingsSection` |
| title | `React.ReactNode` |  | Heading above the navigation |
| withSearch | `boolean` | `false` | Adds a search field that filters the navigation by label and description, `false` by default |
| navWidth | `number` | `240` | Navigation column width in px when wide, `240` by default |
| fillContent | `boolean` | `false` | Renders the content without its own scroll area and padding, stretched to the full height, for panels that scroll themselves such as master-detail lists; `SettingsNavItem.fill` overrides it per section |
| breakpoint | `number` | `720` | Component width in px from which navigation and content sit side by side, `720` by default |
| labels | `Partial<SettingsLayoutLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the search field, the sections and the content
- Enter / Space: On a section: opens it
- ArrowUp / ArrowDown: In the narrow section picker: moves through the sections

### Accessibility

- The wide navigation is a `nav` landmark labeled by `labels.nav`; the active section has `aria-current="page"`
- The narrow section picker is a `Select` with the same label
- Disabled sections carry `aria-disabled` and can't be picked

### Motion

- It has no motion of its own; the narrow section picker opens with the theme's menu motion

### Responsive behavior

- Measures its own width: from `breakpoint` (720 px) the navigation sits beside the content, below it becomes a picker above the content
- It stays hidden until the first measurement, so the layout doesn't jump
- `SettingRow` puts the control beside the label from 480 px of row width and under it when narrower; on touch the theme makes controls 40 px tall
- Modern: the title and the navigation group labels become uppercase eyebrows, a section that stands alone is a 15/24 medium block title, while sections that share a page are labels of their group of rows at 13/20 medium, so a page has one heading, every section after the first starts 24 px lower so its heading reads as a new group (the gap and the heading size see `SettingsSection` elements only as direct siblings: a section wrapped in its own `div` gets no extra gap and counts as standing alone, so every wrapped section gets the 15/24 title), and the description sits right under each row label; Default keeps its sizes
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- It is controlled: keep `activeId` in state and render the active section's content as `children`
- Sections are `{ id, label, icon?, description?, badge?, group?, disabled?, fill? }`; `group` adds headings
- Use `fill` for sections that scroll themselves, such as a `MasterDetail` list
- The layout draws no card of its own – put it in a page, a `SettingsModal` or a host panel; give the parent a height
- One heading per section: don't add a `SettingsSection` title that repeats the navigation label of a section with a single group
- Render `SettingsSection` elements as direct siblings; for conditional sections use `{cond && <SettingsSection …/>}` instead of wrapping each in a `div`, or Modern loses the gap between groups and gives every section the 15/24 heading of a section that stands alone
