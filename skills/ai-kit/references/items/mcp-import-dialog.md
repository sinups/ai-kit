# McpImportDialog

Import MCP servers found in another client's configuration.

- Page: https://sinups.github.io/ai-kit/docs/mcp-import-dialog
- Group: MCP
- Import: `import { McpImportDialog } from "@sinups/ai-kit";`

### When to use

- Importing MCP servers configured in another client in one go
- Imports where some names already exist and need a suffix the person can edit

### When not to use

- Adding one server by hand – use `McpServerWizard`
- Approving servers found in project config – use `McpDiscoveredServers`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import { McpImportDialog, type McpServerCandidate } from "@sinups/ai-kit";

const candidates: McpServerCandidate[] = [
  { id: "git", name: "git", transport: "stdio", command: "uvx", args: ["mcp-server-git"] },
  { id: "issues", name: "issues", transport: "http", url: "https://issues.example.com/mcp" },
];

export function Example({ save }: { save: (servers: McpServerCandidate[]) => Promise<void> }) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Button onClick={() => setOpened(true)}>Import servers</Button>
      <McpImportDialog
        opened={opened}
        onClose={() => setOpened(false)}
        sourceLabel="Desktop client"
        servers={candidates}
        existingNames={["git", "filesystem"]}
        onImport={save}
      />
    </>
  );
}
```

### Notes

Import MCP servers found in another client's configuration. Every candidate is selected initially and shows its transport and target (command or URL). Names that collide with `existingNames` (case-insensitive) get a `_1`, `_2` suffix, marked Renamed, and stay editable; invalid, taken or duplicate names block the Import button with a message under the field. `onImport` receives the selected servers with their final names. While its promise is pending the button shows a loader and the inputs are disabled; a rejection keeps the dialog open with the message in an alert; on success the dialog closes. With an empty `servers` list the dialog shows an empty state. When `servers` changes while the dialog is open, names and selection are worked out again for the new list. The rename and validation rules are exported as `resolveImportNames` and `validateImportNames`, so you can apply the same rules on the server side. The modal, fields and buttons take both looks from the theme.

### Examples

#### Import with renames

```tsx
<McpImportDialog
  opened={opened}
  onClose={close}
  sourceLabel="Desktop client"
  servers={candidates}
  existingNames={["git", "filesystem"]}
  onImport={save}
/>
```

#### Empty

```tsx
<McpImportDialog opened={opened} onClose={close} sourceLabel="Desktop client" servers={[]} onImport={save} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the dialog is open |
| onClose (required) | `() => void` |  | Called when the dialog is dismissed, cancelled or after a successful import |
| sourceLabel (required) | `string` |  | Name of the client the servers come from, for example `Desktop client` |
| servers (required) | `McpServerCandidate[]` |  | Servers found in the other client |
| existingNames | `string[]` | `[]` | Names of configured servers, compared case-insensitively; colliding imports are renamed `name_1`, `name_2` |
| onImport (required) | `(servers: McpServerCandidate[]) => void \| Promise<void>` |  | Called with the selected servers carrying their final names; a rejected promise keeps the dialog open and shows the message |
| labels | `Partial<McpImportDialogLabels>` |  | Title, button and validation message overrides |

### Keyboard

- Space: On a checkbox: includes or excludes the server
- Esc: Closes the dialog

### Accessibility

- Each checkbox and name input is labelled with the server's original name
- Renamed servers carry a Renamed badge; invalid names show their message under the input
- A rejected `onImport` keeps the dialog open and shows the message in an alert

### Motion

- The modal animates in; under `prefers-reduced-motion` it appears instantly

### Responsive behavior

- The server list scrolls past half the viewport height
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Every server starts selected; names that collide with `existingNames` become `name_1`, `name_2`
- `onImport` receives the selected candidates with their final names
- `sourceLabel` names the other client in the title and description
- A new `servers` list while the dialog is open resets names and selection for that list
