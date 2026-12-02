# McpServerWizard

McpServerWizard adds or edits MCP servers: stdio command and arguments or HTTP/SSE URL, environment variables or headers with secrets, and a review step.

- Page: https://sinups.github.io/ai-kit/docs/mcp-server-wizard
- Group: MCP
- Import: `import { McpServerWizard } from "@sinups/ai-kit";`

### When to use

- Adding an MCP server step by step: name and scope, transport and connection, environment or headers, review
- Editing a configured server – pass `initialServer` and every step can be reached directly

### When not to use

- Copying many servers from another client – use `McpImportDialog`
- Approving servers found in a project – use `McpDiscoveredServers`

### Usage

```tsx
import { McpServerWizardModal } from "@sinups/ai-kit";

export function Example() {
  return (
    <McpServerWizardModal
      opened={opened}
      onClose={close}
      initialServer={editedServer}
      existingNames={servers.map((server) => server.name)}
      onSubmit={(draft) => (draft.id ? api.updateServer(draft.id, draft) : api.addServer(draft))}
    />
  );
}
```

### Notes

Add or edit an MCP server in four steps: Basics (unique name, scope, transport), Connection (command and arguments for stdio, validated URL for HTTP and SSE), Environment or Headers with secrets, and Review. Pasting a full command line splits it into command and arguments. `onSubmit` receives a normalized `McpServerDraft`; a rejected promise is shown in the wizard. With `initialServer` the wizard edits: every step can be opened directly and Save validates them all. Use `McpServerWizard` inline or `McpServerWizardModal`, which closes after a successful submit.

### Examples

#### Add a server

```tsx
<McpServerWizard existingNames={names} onSubmit={addServer} onCancel={close} />
```

#### Edit a server

```tsx
<McpServerWizard initialServer={git} existingNames={names} onSubmit={updateServer} />
```

#### Modal

```tsx
<McpServerWizardModal opened={opened} onClose={close} defaultTransport="http" existingNames={names} onSubmit={addServer} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| onSubmit (required) | `McpServerWizardSubmitHandler` |  | Called with the normalized draft after the review step, a rejected promise is shown in an alert |
| onCancel | `() => void` |  | Called by the cancel button |
| initialServer | `McpServer` |  | Server to edit, the wizard adds a new server when omitted |
| defaultTransport | `McpTransport` |  | Transport preselected for a new server, `stdio` by default |
| existingNames | `string[]` |  | Names already in use, compared case-insensitively; the edited server's own name is ignored |
| labels | `Partial<McpServerWizardLabels>` |  | Step, field and message overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ← / →: On the transport control: switches between stdio, HTTP and SSE
- Enter: In Arguments: adds the typed argument
- Enter / Space: On Back, Next or Add server

### Accessibility

- Focus moves to the first field of every new step
- The text under Transport describes the selected transport
- Values marked secret use a password input and stay masked on the review step

### Motion

- The modal variant `McpServerWizardModal` animates in; under `prefers-reduced-motion` it appears instantly

### Responsive behavior

- A vertical stepper from 640 px of wizard width, a compact header with a progress bar below
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Transports are the MCP ones: `stdio` asks for a command, `http` (Streamable HTTP) and `sse` for an http(s) URL
- Pasting a whole command line into an empty Command field splits it into the command and its arguments
- `onSubmit` receives a normalized draft: stdio keeps `env` and drops `url` and headers, remote transports the reverse
- Pass `existingNames` – names are compared without case, the edited server's own name is ignored
