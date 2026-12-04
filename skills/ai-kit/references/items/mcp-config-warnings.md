# McpConfigWarnings

List problems found while reading MCP configuration files, usually above McpServerList.

- Page: https://sinups.github.io/ai-kit/docs/mcp-config-warnings
- Group: MCP
- Import: `import { McpConfigWarnings } from "@sinups/ai-kit";`

### When to use

- Problems found while reading MCP configuration files: duplicate names, unknown fields, invalid values
- Pointing people to the file and field to fix, with an Open file button

### When not to use

- A server that failed to connect – `McpServerDetail` shows its error
- Validation errors of settings in general – use `ValidationErrorsList`

### Usage

```tsx
import { McpConfigWarnings, type McpConfigWarning } from "@sinups/ai-kit";

const warnings: McpConfigWarning[] = [
  { file: ".mcp.json", path: "mcpServers.git", kind: "duplicate-name", message: "Also defined in ~/.agent/mcp.json; the project entry wins" },
  { file: ".mcp.json", path: "mcpServers.postgres.timeout", kind: "unknown-field", message: "Field is ignored" },
  { file: "~/.agent/mcp.json", path: "mcpServers.issues.url", kind: "invalid-value", message: "Expected an http or https URL" },
];

export function Example({ openFile }: { openFile: (file: string) => void }) {
  return <McpConfigWarnings warnings={warnings} onOpenFile={openFile} />;
}
```

### Notes

List problems found while reading MCP configuration files, usually above McpServerList. Warnings are grouped by file with the field path, a kind badge and the message; exact duplicates are shown once. Known kinds are `duplicate-name`, `unknown-field` and `invalid-value`; any other string is accepted and shown as is unless you add a label for it in `labels.kinds`. With no warnings nothing renders. `onOpenFile` adds an Open file button to each group; on narrow widths it moves under the file name. In Default each file group has a warning-colored edge and the count line is warning-colored; in Modern the count line reads in the text color next to the warning icon, each file group sits in a light well with a hairline ring, and the count and kind badges take the warning tone of the kit at 4.5:1 or more. The grouping is exported as `groupConfigWarnings`.

### Examples

#### Wide

```tsx
<McpConfigWarnings warnings={warnings} onOpenFile={openFile} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <McpConfigWarnings warnings={warnings} onOpenFile={openFile} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| warnings (required) | `McpConfigWarning[]` |  | Warnings produced while reading MCP configuration files; nothing renders when empty, exact duplicates are shown once |
| onOpenFile | `(file: string) => void` |  | Adds an "Open file" button to every file group |
| labels | `Partial<McpConfigWarningsLabels>` |  | Title, button and warning kind overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Open file

### Accessibility

- Each file is a `section` labelled with the file path
- The kind of every warning is written in a badge; icons are `aria-hidden`
- In Modern the badge text keeps at least 4.5:1 against its tint in light and dark
- The warning is carried by the icon and the words, not by color alone

### Motion

- No motion of its own

### Responsive behavior

- When the file name and Open file do not fit on one line, Open file moves under the name on the right, in both looks
- Very long paths wrap anywhere instead of running out of the group
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Renders nothing for an empty `warnings` array; exact duplicates are shown once
- Unknown `kind` values are shown as they are; add readable names through `labels.kinds`
