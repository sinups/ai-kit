# SettingsModal

Use SettingsModal when settings open over the current screen instead of on their own route.

- Page: https://sinups.github.io/ai-kit/docs/settings-modal
- Group: Primitives
- Import: `import { SettingsModal } from "@sinups/ai-kit";`

### When to use

- App settings opened from a menu or a gear button, over the chat
- The same sections as `SettingsLayout`, in a large modal with a fixed height

### When not to use

- Settings that live on their own page or panel – use `SettingsLayout`
- A short question or confirmation – use `ConfirmDialog`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button, Switch } from "@mantine/core";
import { SettingRow, SettingsModal, SettingsSection, type SettingsNavItem } from "@sinups/ai-kit";

const sections: SettingsNavItem[] = [
  { id: "general", label: "General" },
  { id: "models", label: "Models", description: "Default model and limits", group: "Agent" },
  { id: "mcp", label: "MCP servers", group: "Integrations", fill: true },
];

export function Example() {
  const [opened, setOpened] = useState(false);
  const [activeId, setActiveId] = useState("general");

  return (
    <>
      <Button onClick={() => setOpened(true)}>Settings</Button>
      <SettingsModal
        opened={opened}
        onClose={() => setOpened(false)}
        sections={sections}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        withSearch
      >
        <SettingsSection title="Conversations">
          <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
        </SettingsSection>
      </SettingsModal>
    </>
  );
}
```

### Notes

Use SettingsModal when settings open over the current screen instead of on their own route. It renders SettingsLayout inside a Mantine Modal with a fixed height, so switching sections does not resize the dialog. It accepts every SettingsLayout prop except `title`, which becomes the modal title (`Settings` by default). `size` sets the width (`70rem` by default); below `fullScreenQuery` (`(max-width: 48em)` by default) the modal goes full screen and the layout switches to its narrow form with a section picker. Sections with `fill: true` get the full height without the layout scroll area, which suits panels that scroll themselves, such as McpSettingsPanel or MemoryPanel. The navigation already names the open section, so a `SettingsSection` title inside names the group of rows (`Conversations`), not the section again.

### Examples

#### Modal

```tsx
<SettingsModal
  opened={opened}
  onClose={close}
  sections={sections}
  activeId={activeId}
  onActiveIdChange={setActiveId}
  withSearch
>
  <SettingsSection title="Defaults">
    <SettingRow label="Default model" description="Used for new conversations" control={<Select data={models} />} />
    <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
  </SettingsSection>
</SettingsModal>
```

#### Whole settings area: agents, skills, MCP, permissions, hooks, memory and usage

```tsx
const LIST_WIDTH = 300;

const sections: SettingsNavItem[] = [
  { id: "general", label: "General" },
  { id: "agents", label: "Agents", group: "Agent", fill: true },
  { id: "skills", label: "Skills", group: "Agent", fill: true },
  { id: "mcp", label: "MCP servers", group: "Integrations", fill: true },
  { id: "permissions", label: "Permissions", group: "Agent" },
  { id: "hooks", label: "Hooks", group: "Agent" },
  { id: "memory", label: "Memory", group: "Agent", fill: true },
  { id: "usage", label: "Usage", group: "Account" },
];

<SettingsModal opened={opened} onClose={close} sections={sections} activeId={activeId} onActiveIdChange={setActiveId}>
  {activeId === "general" && (
    <SettingsSection title="Conversations">
      <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
    </SettingsSection>
  )}
  {activeId === "agents" && (
    <AgentsSettingsPanel
      listWidth={LIST_WIDTH}
      agents={agents}
      catalog={toolCatalog}
      models={models}
      onCreate={createAgent}
      onUpdate={updateAgent}
      onDelete={deleteAgent}
    />
  )}
  {activeId === "skills" && <SkillsSettingsPanel listWidth={LIST_WIDTH} skills={skills} onToggle={toggleSkill} />}
  {activeId === "mcp" && <McpSettingsPanel listWidth={LIST_WIDTH} servers={servers} onAdd={addServer} />}
  {activeId === "permissions" && (
    <Stack gap="lg">
      <PermissionModeSelector value={mode} onChange={setMode} />
      <PermissionRulesPanel rules={rules} denials={denials} directories={directories} onSaveRule={saveRule} onDeleteRule={deleteRule} />
    </Stack>
  )}
  {activeId === "hooks" && <HooksPanel hooks={hooks} onSave={saveHook} onDelete={deleteHook} onToggle={toggleHook} />}
  {activeId === "memory" && <MemoryPanel files={files} onSave={saveFile} onCreate={createFile} style={{ height: "100%" }} />}
  {activeId === "usage" && <UsagePanel withSurface={false} period={period} onPeriodChange={setPeriod} summary={summary} limits={limits} models={usage} daily={daily} />}
</SettingsModal>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the modal is open |
| onClose (required) | `() => void` |  | Called when the modal is dismissed |
| title | `React.ReactNode` | `'Settings'` | Modal title, `Settings` by default |
| size | `ModalProps['size']` | `'70rem'` | Modal width when not full screen, `70rem` by default |
| fullScreenQuery | `string` | `'(max-width: 48em)'` | Media query that switches the modal to full screen, `(max-width: 48em)` by default |
| closeLabel | `string` | `'Close settings'` | Accessible name of the close button, `Close settings` by default |
| sections (required) | `SettingsNavItem[]` |  | Sections listed in the navigation, in display order |
| activeId (required) | `string` |  | Id of the section whose content is rendered in `children` |
| onActiveIdChange (required) | `(id: string) => void` |  | Called with the id of the section the user picked |
| children | `React.ReactNode` |  | Content of the active section, usually one or more `SettingsSection` |
| withSearch | `boolean` |  | Adds a search field that filters the navigation by label and description, `false` by default |
| navWidth | `number` |  | Navigation column width in px when wide, `240` by default |
| fillContent | `boolean` |  | Renders the content without its own scroll area and padding, stretched to the full height, for panels that scroll themselves such as master-detail lists; `SettingsNavItem.fill` overrides it per section |
| breakpoint | `number` |  | Component width in px from which navigation and content sit side by side, `720` by default |
| labels | `Partial<SettingsLayoutLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Escape: Closes the modal; focus returns to the button that opened it
- Tab: Moves through the close button, the navigation and the content; focus stays inside the modal
- Enter / Space: On a section: opens it

### Accessibility

- A Mantine `Modal` titled by `title`, `Settings` by default, with its focus trap
- The close button is named by `closeLabel`, `Close settings` by default
- Inside, the navigation is a labeled `nav` landmark with `aria-current` on the active section

### Motion

- Opens with the Mantine modal transition; the kit theme turns it off under `prefers-reduced-motion`

### Responsive behavior

- `70rem` wide by default; full screen below `fullScreenQuery`, `(max-width: 48em)` by default
- Inside, the layout switches between side navigation and section picker by its own width
- A line separates the modal header from the layout: 1 px in Default, a 0.5 px hairline in Modern
- The modal title is 14/20 medium in Default and a 15/22 medium dialog title in Modern
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Takes every `SettingsLayout` prop plus `opened`, `onClose`, `size`, `fullScreenQuery` and `closeLabel`
- For the whole settings area put `AgentsSettingsPanel`, `SkillsSettingsPanel` and `McpSettingsPanel` in sections with `fill: true`: each brings its own list and detail, draws no card and fills the modal body; give them one `listWidth` so the divider stays in place between sections. Below 720px of panel width, and full screen on a phone, each shows one pane with a back button. `MemoryPanel` is a list and detail too and takes `fill: true`; `PermissionModeSelector` with `PermissionRulesPanel`, `HooksPanel` and `UsagePanel` go in ordinary sections and scroll with the body – pass `withSurface={false}` to `UsagePanel` so it does not draw a card inside the modal. In the Modern look every list here adds items with the same raised create button (New agent, Add server, Add rule, Add hook, New file)
- Do not nest `ModelSettingsPanel` in a section: it is a `SettingsLayout` with its own navigation; put `EffortSelector`, `OutputStylePicker`, `UsagePanel` or `StatusPanel` into plain sections instead
- Keep `activeId` outside the modal if the last opened section should survive closing it
