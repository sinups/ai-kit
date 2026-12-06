# ArtifactPanel

Opens a document, code file, table or image the answer produced next to the chat.

- Page: https://sinups.github.io/ai-kit/docs/artifact-panel
- Group: Messages
- Import: `import { ArtifactPanel } from "@sinups/ai-kit";`

### When to use

- Opening a document, code file, table or image that an answer produced next to the chat
- The `inspector` of `ChatInspectorLayout`, which turns it into a drawer on narrow screens

### When not to use

- Code inside an answer – `Markdown` renders it inline
- Reviewing file changes – use `DiffReview`
- A fullscreen image – use `ImageLightbox`

### Usage

```tsx
import {
  AgentChat,
  ArtifactPanel,
  ChatInspectorLayout,
  createArtifactPartRenderer,
  Markdown,
  MarkdownLinksProvider,
  useArtifactPanel,
} from "@sinups/ai-kit";

export function Chat(props: ChatProps) {
  const artifacts = useArtifactPanel();
  const cards = useMemo(() => createArtifactPartRenderer({ onOpen: artifacts.open }), [artifacts.open]);

  return (
    <ChatInspectorLayout
      {...artifacts.layoutProps}
      inspector={
        <ArtifactPanel artifact={artifacts.current} onClose={artifacts.close}>
          {artifacts.current && <Markdown content={loadArtifact(artifacts.current.id)} />}
        </ArtifactPanel>
      }
    >
      <MarkdownLinksProvider linkSchemes={["artifact"]} onLinkClick={(href) => artifacts.open(findArtifact(href))}>
        <AgentChat {...props} partRenderers={cards} />
      </MarkdownLinksProvider>
    </ChatInspectorLayout>
  );
}
```

### Notes

Opens a document, code file, table or image the answer produced next to the chat. `ArtifactPanel` is a region with the title, `kind · vN`, your `actions` and a close button over the `children` you load by `artifact.id`; put it in the `inspector` of `ChatInspectorLayout`, which turns it into a drawer on narrow screens. The panel moves the focus to its title when it opens or switches to another artifact after its first render, so a panel shown with the page leaves the focus alone; `autoFocus` also takes it on the first render; `useArtifactPanel` keeps the open artifact, gives `layoutProps` to the layout and returns the focus to the card or link on close when nothing else took it. `createArtifactPartRenderer({ onOpen })` renders `{ type: "artifact", id, title, kind, version, status }` parts as `ArtifactCard`, one button with `Writing…` in place of the kind while `status` is `streaming`. A link such as `[notes](artifact:notes)` reaches the panel through `MarkdownLinksProvider`.

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| artifact (required) | `ArtifactRef \| null` |  | Artifact on screen; the panel renders nothing without one |
| children | `React.ReactNode` |  | Content of the artifact: `Markdown`, `CodeBlock`, `DiffReview` or your own viewer |
| actions | `React.ReactNode` |  | Buttons in the header before close, for example copy or download |
| onClose (required) | `() => void` |  | Called by the close button |
| labels | `Partial<ArtifactPanelLabels>` |  | Overrides of the default English labels |
| autoFocus | `boolean` | `false` | Moves the focus to the title when the panel first renders with an artifact, `false` by default; a panel that opens or switches to another artifact later always takes the focus |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves from the title to your `actions` and the close button
- Enter / Space: On close: calls `onClose`

### Accessibility

- A `section` labelled by its `h2` title
- When a new artifact opens, focus moves to the title, so screen readers announce it
- The close button is an icon button with `aria-label` and a tooltip

### Motion

- No motion of its own

### Responsive behavior

- Title and `kind · vN` line truncate; the content scrolls inside the panel
- In the Modern look the line under the header is a 0.5px divider and the title's focus ring takes the kit focus color; in both looks the ring stays inside the title
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- With `artifact={null}` the panel renders nothing; load `children` by `artifact.id`
- `useArtifactPanel` keeps the open artifact, gives `layoutProps` to the layout and returns focus to the opener on close
- Render artifact parts with `createArtifactPartRenderer({ onOpen })`, and `artifact:` links through `MarkdownLinksProvider`
