# EditTool

EditTool shows file edits as a proper diff: old vs new, structured patches, line numbers, and collapsible hunks - with an optional approve/reject footer.

- Page: https://sinups.github.io/ai-kit/docs/edit-tool
- Group: Tools
- Import: `import { EditTool } from "@sinups/ai-kit";`

### When to use

- `tool-Edit` and `tool-Write` parts – one card per changed file with a `+`/`-` count and a unified diff
- Reviewing a change inline in the conversation before or after it is written
- Long diffs in a busy transcript – `isCollapsible` clamps the body to 260px with a toggle

### When not to use

- A change across many files that people review as a whole – use `DiffReview`
- A diff outside a tool call – use `DiffView`
- Reading a file without changing it – let `ToolRenderer` show it as a `GenericTool` row

### Usage

```tsx
import { EditTool } from "@sinups/ai-kit";

const part = {
  type: "tool-Edit",
  toolCallId: "edit-1",
  state: "output-available",
  durationMs: 300,
  input: { file_path: "/app/page.tsx" },
  output: {
    old_content: "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return <div>Old content</div>;\n}\n",
    content: "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Release notes</h1>\n      <p>New layout applied.</p>\n    </div>\n  );\n}\n",
  },
};

export function Example() {
  return <EditTool part={part} />;
}
```

### Notes

Render a diff card for file edits. Supply input.file_path plus diff content (old/new or structuredPatch); use input.approval for the footer.

### Examples

#### Diff card

```tsx
<EditTool
  part={part}
/>
```

#### Approval footer

```tsx
const approvalPart = {
  type: "tool-Edit",
  toolCallId: "edit-7",
  state: "output-available",
  input: {
    file_path: "/app/page.tsx",
    approval: { labels: { approve: "Apply", reject: "Skip" } },
  },
  output: {
    old_content: "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return <div>Old content</div>;\n}\n",
    content: "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return <div>New content</div>;\n}\n",
  },
};

<EditTool part={approvalPart} />
```

#### Collapsible diff

```tsx
const longPart = {
  type: "tool-Edit",
  toolCallId: "edit-1b",
  state: "output-available",
  input: { file_path: "/app/page.tsx" },
  output: {
    old_content: "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Dashboard</h1>\n      <p>Old copy here.</p>\n      <section>\n        <h2>Highlights</h2>\n        <ul>\n          <li>Shipping ETA</li>\n          <li>Billing status</li>\n          <li>Support inbox</li>\n        </ul>\n      </section>\n      <section>\n        <h2>Activity</h2>\n        <p>Recent items...</p>\n      </section>\n    </div>\n  );\n}\n",
    content: "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <header>\n        <h1>Release notes</h1>\n        <p>New layout applied.</p>\n      </header>\n      <section>\n        <h2>Highlights</h2>\n        <ul>\n          <li>Sync latency improvements</li>\n          <li>Workspace search redesign</li>\n          <li>Billing transparency</li>\n        </ul>\n      </section>\n      <section>\n        <h2>Activity</h2>\n        <p>Recent items with timestamps...</p>\n      </section>\n      <section>\n        <h2>More</h2>\n        <p>Additional details and links.</p>\n      </section>\n    </div>\n  );\n}\n",
  },
};

<EditTool part={longPart} isCollapsible />
```

#### Pending edit

```tsx
const pendingPart = {
  type: "tool-Edit",
  toolCallId: "edit-2",
  state: "input-streaming",
  input: {
    file_path: "/app/page.tsx",
    old_string: "const title = 'Old';\n",
    new_string: "const title = 'Updated';\n",
  },
};

<EditTool part={pendingPart} />
```

#### Waiting for diff

```tsx
const placeholderPart = {
  type: "tool-Edit",
  toolCallId: "edit-2b",
  state: "input-streaming",
  input: {},
};

<EditTool part={placeholderPart} />
```

#### Structured patch

```tsx
const patchPart = {
  type: "tool-Edit",
  toolCallId: "edit-3",
  state: "output-available",
  input: { file_path: "/app/page.tsx" },
  output: {
    structuredPatch: [
      {
        lines: [
          "-const title = 'Old';",
          "+const title = 'Updated';",
        ],
      },
    ],
  },
};

<EditTool part={patchPart} />
```

#### Write tool

```tsx
const writePart = {
  type: "tool-Write",
  toolCallId: "write-1",
  state: "output-available",
  input: { file_path: "/app/new.tsx" },
  output: { content: "export const Demo = () => null\n" },
};

<EditTool part={writePart} />
```

#### Missing file path

```tsx
const noPathPart = {
  type: "tool-Edit",
  toolCallId: "edit-4",
  state: "output-available",
  input: { old_string: "foo", new_string: "bar" },
};

<EditTool part={noPathPart} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| isCollapsible | `boolean` | `false` | Clamp the diff to 260px with a "Show more" toggle, `false` by default |
| wordHighlight | `boolean` | `false` | Highlights the changed words inside replaced lines, `false` by default |
| wrapLines | `boolean` | `false` | Wraps long diff lines instead of scrolling horizontally, `false` by default |
| highlighter | `SyntaxHighlighter` |  | Colors the diff with this highlighter, the language comes from the file extension |
| labels | `Partial<EditToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: With `isCollapsible`: moves to the expand toggle under the diff
- Enter / Space: Expands or clamps the diff

### Accessibility

- The header text names the action and the file ("Editing app.ts", "Created app.ts"), so the state is not carried by the shimmer
- The expand toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`; its chevron shows on keyboard focus and is always visible on touch screens
- Diff stats keep their `+` and `-` signs as text; the diff reads out every added and removed line and marks them with a bar in Default and a `+`/`−` in Modern

### Motion

- While the edit streams the header shimmers; the expand chevron fades in on hover or focus in 150ms on the kit curve
- With `prefers-reduced-motion` the shimmer becomes plain muted text

### Responsive behavior

- Long lines scroll sideways inside the card; `wrapLines` wraps them instead, which suits narrow side panels
- The file name is cut with an ellipsis; the stats stay at the end of the header
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The file comes from `part.input.file_path`; the diff from `part.output.old_content` / `content` when present, otherwise `input.old_string` / `new_string`, falling back to `output.structuredPatch`
- For `tool-Write` the whole `content` is shown as added lines
- Pass a `highlighter` for syntax colors – the language is taken from the file extension
- Modern draws a status mark at the end of the header (spinner while the edit streams, check, or error for `output-error` and `output.success === false`) and, once done, the time from `part.durationMs` or `startedAt`/`finishedAt` after the check, as `1.5s` or `300ms`. Default shows neither
