# ChatInspectorLayout

The chat-with-an-inspector shape as a component: the chat area is `children`, the panel beside it is `inspector` or a list of `panels` rendered as tabs (`activePanelId`, `onActivePanelIdChange`).

- Page: https://sinups.github.io/ai-kit/docs/chat-inspector-layout
- Group: Primitives
- Import: `import { ChatInspectorLayout } from "@sinups/ai-kit";`

### When to use

- A chat with a side panel for diffs, tasks or files that people open and close while they talk
- Several inspector panels switched by tabs next to one chat

### When not to use

- A list with a detail pane – use `MasterDetail`
- A single artifact beside a message – use `ArtifactPanel`

### Usage

```tsx
import { useState } from "react";
import { AgentChat, BackgroundTasksPanel, ChatInspectorLayout, DiffReview } from "@sinups/ai-kit";

export function Example() {
  const [opened, setOpened] = useState(true);

  return (
    <ChatInspectorLayout
      style={{ height: "100dvh" }}
      opened={opened}
      onOpenedChange={setOpened}
      panels={[
        { id: "changes", label: "Changes", content: <DiffReview changes={changes} /> },
        { id: "tasks", label: "Tasks", content: <BackgroundTasksPanel tasks={tasks} /> },
      ]}
    >
      <AgentChat {...chat} contentWidth={760} alignComposer topFade />
    </ChatInspectorLayout>
  );
}
```

### Notes

The chat-with-an-inspector shape as a component: the chat area is `children`, the panel beside it is `inspector` or a list of `panels` rendered as tabs (`activePanelId`, `onActivePanelIdChange`). The pane is resizable and collapsible; `opened` and `onOpenedChange` drive the toggle in your header, and dragging the pane shut reports back through the same callback. Below `breakpoint` (900px of the layout width, or forced with `compact`) the inspector moves into a drawer — `drawerPosition` and `drawerSize` shape it, and `drawerProps` passes anything else to the Mantine `Drawer`, such as `withinPortal={false}` to keep it inside a framed preview or `zIndex` above your own overlays. `defaultSize`, `minChatWidth` and `minInspectorWidth` control the split. The layout fills its parent, so give it a height — `style={{ height: '100dvh' }}` for a full-page chat — or the panes grow with the longest panel and the page scrolls instead of the transcript.

### Examples

#### Beside the chat

```tsx
<ChatInspectorLayout
  style={{ height: "100%" }}
  opened={opened}
  onOpenedChange={setOpened}
  panels={[
    { id: "changes", label: "Changes", content: <DiffReview changes={changes} decisions={decisions} onAccept={accept} onReject={reject} /> },
    { id: "tasks", label: "Tasks", content: <BackgroundTasksPanel tasks={tasks} /> },
  ]}
>
  <AgentChat {...chat} contentWidth="100%" wrapLines alignComposer />
</ChatInspectorLayout>
```

#### Drawer on narrow screens

```tsx
<ChatInspectorLayout style={{ height: "100%" }} compact opened={opened} onOpenedChange={setOpened} panels={panels}>
  <AgentChat {...chat} contentWidth="100%" wrapLines />
</ChatInspectorLayout>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| children (required) | `React.ReactNode` |  | Chat area, usually `AgentChat` with a header above it |
| inspector | `React.ReactNode` |  | Inspector content; ignored when `panels` is set |
| panels | `ChatInspectorPanel[]` |  | Inspector panels rendered as tabs |
| activePanelId | `string` |  | Controlled active panel id |
| onActivePanelIdChange | `(id: string) => void` |  | Called when the user switches panels |
| opened | `boolean` |  | Controlled open state of the inspector |
| onOpenedChange | `(opened: boolean) => void` |  | Called when the inspector is opened or closed, including by dragging the pane shut |
| defaultOpened | `boolean` | `true` | Open state before the first change, `true` by default |
| breakpoint | `number` | `900` | Width in px below which the inspector moves into a drawer, `900` by default |
| compact | `boolean` |  | Forces the drawer instead of measuring the layout width |
| defaultSize | `number` | `38` | Share of the width taken by the inspector pane in percent, `38` by default |
| minChatWidth | `SplitterPaneSize` | `'420px'` | Minimum width of the chat pane, `420px` by default |
| minInspectorWidth | `SplitterPaneSize` | `'360px'` | Minimum width of the inspector pane, `360px` by default |
| drawerPosition | `'bottom' \| 'right'` | `'bottom'` | Edge the drawer slides in from in compact mode, `bottom` by default |
| drawerSize | `string` | `'92%'` | Drawer size in compact mode, `92%` by default |
| drawerProps | `Partial<Omit<DrawerProps, 'opened' \| 'onClose' \| 'children' \| 'classNames'>>` |  | Other props of the compact-mode `Drawer`, for example `withinPortal={false}` to keep it inside a framed preview or `zIndex` |
| labels | `Partial<ChatInspectorLayoutLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ArrowLeft / ArrowRight: On the panel tabs: moves between panels
- Escape: In compact mode: closes the inspector drawer

### Accessibility

- The inspector is a `section` labeled by `labels.inspector`; the compact drawer has the same label
- With more than one panel, panels are Mantine `Tabs` with tab roles and selection state
- Inactive tab panels are unmounted, so their content is not read or focused

### Motion

- In compact mode the drawer slides in from `drawerPosition`; the kit theme turns the transition off under `prefers-reduced-motion`

### Responsive behavior

- Measures its own width: below `breakpoint` (900 px), or with `compact`, the inspector moves into a drawer
- When wide, the inspector takes `defaultSize` percent of the width and can be dragged; dragging it below 240 px closes it
- The tab line and the splitter follow the theme divider, like the chat header border: 1 px `--ae-border` in Default, a 0.5 px `--ae-divider` hairline in Modern
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Give the root or its flex parent a height, such as `100dvh`; the panes take theirs from it
- Control `opened` with `onOpenedChange` – it also fires when someone drags the pane shut
- Use `panels` for tabs; `inspector` is ignored when `panels` is set
