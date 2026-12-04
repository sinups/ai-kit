# ChatHeader

Top bar of a chat surface, above `AgentChat`.

- Page: https://sinups.github.io/ai-kit/docs/chat-header
- Group: Chat
- Import: `import { ChatHeader } from "@sinups/ai-kit";`

### When to use

- The top bar of a chat panel: conversation name, model or workspace, and the panel buttons
- Layouts where several panels sit side by side and their headers must line up

### When not to use

- Status of a running turn – use `AgentStatus` in the transcript
- Headers of settings screens – use `SettingsLayout`
- A header for an artifact next to the chat – `ArtifactPanel` has its own

### Usage

```tsx
import { ChatHeader, ContextUsage } from "@sinups/ai-kit";
import { ActionIcon, Badge, Group } from "@mantine/core";
import { IconLayoutSidebar, IconLayoutSidebarRight } from "@tabler/icons-react";

export function Example({ toggleSidebar, toggleInspector }: { toggleSidebar: () => void; toggleInspector: () => void }) {
  return (
    <ChatHeader
      title="Flaky upload test in the release pipeline"
      subtitle="claude-opus-5 · acme workspace"
      leftSection={
        <ActionIcon variant="subtle" color="gray" aria-label="Toggle the sidebar" onClick={toggleSidebar}>
          <IconLayoutSidebar size={18} />
        </ActionIcon>
      }
      secondarySection={<Badge size="sm">3 servers</Badge>}
      rightSection={
        <Group gap="sm" wrap="nowrap">
          <ContextUsage used={128_000} total={200_000} />
          <ActionIcon variant="subtle" color="gray" aria-label="Toggle the inspector" onClick={toggleInspector}>
            <IconLayoutSidebarRight size={18} />
          </ActionIcon>
        </Group>
      }
    />
  );
}
```

### Notes

Top bar of a chat surface, above `AgentChat`. `title` is the conversation name and truncates instead of wrapping; `subtitle` is the quiet second line, for example the model and the workspace. `leftSection` holds the leading controls (a sidebar toggle, a back button), `secondarySection` a quiet count or the connection state, `rightSection` the panel buttons, menus and a `ContextUsage`. Use the kit's neutral `Badge` for a count; keep colored badges for a state that needs attention. In a container narrower than 30rem the subtitle and the secondary section are hidden so the title and the right section keep their room; pass `collapseSecondary={false}` to keep them. The header takes its height from `--ae-panel-header-height`, so it lines up with the other panel headers of a layout. The line under it is the kit divider: 1px in the Default look, a 0.5px hairline in the Modern look; `withBorder={false}` removes it. `titleOrder` sets the heading level (`2` by default). Not for the header of a card or a settings section inside the chat: that is a heading in the block itself.

### Examples

#### Wide

```tsx
<ChatHeader
  title="Flaky upload test in the release pipeline"
  subtitle="claude-opus-5 · acme workspace"
  leftSection={sidebarToggle}
  secondarySection={<Badge size="sm">3 servers</Badge>}
  rightSection={<Group gap="sm" wrap="nowrap"><ContextUsage used={128_000} total={200_000} />{inspectorToggle}</Group>}
/>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <ChatHeader
    title="Flaky upload test in the release pipeline"
    subtitle="claude-opus-5 · acme workspace"
    leftSection={sidebarToggle}
    secondarySection={<Badge size="sm">3 servers</Badge>}
    rightSection={inspectorToggle}
  />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| title (required) | `React.ReactNode` |  | Name of the conversation, truncated instead of wrapping |
| subtitle | `React.ReactNode` |  | Second line under the title, for example the model or the workspace; dropped when narrow |
| leftSection | `React.ReactNode` |  | Before the title: a back button, a sidebar toggle, an avatar |
| secondarySection | `React.ReactNode` |  | Next to the title: badges, connection state, context usage; dropped when narrow |
| rightSection | `React.ReactNode` |  | At the end: panel buttons, menus, anything that must stay reachable at any width |
| titleOrder | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | Heading level of the title, `2` by default |
| withBorder | `boolean` | `true` | Draws the line under the header, `true` by default |
| collapseSecondary | `boolean` | `true` | Hides the subtitle and the secondary section in a narrow container, `true` by default |
| labels | `Partial<ChatHeaderLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- Renders a `header` element named by `labels.header` (`Chat header` by default)
- The title is a real heading, `h2` by default; set `titleOrder` to fit the page outline
- Truncation is visual only – screen readers still get the full title and subtitle; a string title or subtitle also gets its full text as a `title` tooltip for pointer users

### Motion

- No motion of its own

### Responsive behavior

- In a container narrower than 30rem the subtitle and `secondarySection` are hidden; `collapseSecondary={false}` keeps them
- The title truncates instead of wrapping; `rightSection` always stays at the end
- Height comes from `--ae-panel-header-height`; `withBorder` draws the kit divider under the header: 1px in the Default look, a 0.5px hairline in the Modern look
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Put controls that must stay reachable at any width in `rightSection`, never in `secondarySection`
- `leftSection` is for a sidebar toggle or a back button; `secondarySection` for badges and connection state
- A `ContextUsage` ring fits in `rightSection`
