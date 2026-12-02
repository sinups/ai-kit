# ElicitationForm

ElicitationForm answers MCP elicitation requests: it builds a validated Mantine form from the server's JSON Schema or asks the user to open a link.

- Page: https://sinups.github.io/ai-kit/docs/elicitation-form
- Group: Tools
- Import: `import { ElicitationForm } from "@sinups/ai-kit";`

### When to use

- An MCP server asks the user for input mid-call (`elicitation/create`) – a form built from the requested schema
- URL-mode elicitation, where the server asks the user to open a link (`mode="url"`)

### When not to use

- Questions the agent itself asks – use `QuestionTool`
- Permission to run a tool – use `ToolApprovalCard`
- A multi-step setup flow – use `Wizard`

### Usage

```tsx
import { ElicitationForm } from "@sinups/ai-kit";

export function Example() {
  return (
    <ElicitationForm
      serverName="deploy-server"
      message="Choose where to deploy the new build."
      requestedSchema={{
        type: "object",
        properties: {
          environment: {
            type: "string",
            title: "Environment",
            oneOf: [
              { const: "staging", title: "Staging" },
              { const: "production", title: "Production" },
            ],
          },
          replicas: { type: "integer", title: "Replicas", minimum: 1, maximum: 10, default: 2 },
          notify: { type: "string", title: "Notify email", format: "email" },
          dryRun: { type: "boolean", title: "Dry run", default: true },
        },
        required: ["environment"],
      }}
      onAccept={(content) => respond({ action: "accept", content })}
      onDecline={() => respond({ action: "decline" })}
      onCancel={() => respond({ action: "cancel" })}
    />
  );
}
```

### Notes

Answer MCP elicitation requests. Pass the server's requestedSchema and the form builds Mantine fields for strings (email, uri, date, date-time), numbers, booleans, single and multi-select enums, validates required fields and bounds, and calls onAccept with only the filled values. A string that expects more than a line takes `multiline: true`, and then the field is a text area that grows from three lines to eight (`rows` sets where it starts); it never shares a row with another field, and its label, limit and required mark work as they do on a one-line field. Use mode="url" when the server asks the user to open a link. Short fields go into two columns once the form itself is wider than 520px, so the same component fits a narrow widget and a full-page chat.

### Examples

#### Form request

```tsx
<ElicitationForm
  serverName="deploy-server"
  message="Choose where to deploy the new build."
  requestedSchema={deploySchema}
  onAccept={(content) => respond({ action: "accept", content })}
  onDecline={() => respond({ action: "decline" })}
  onCancel={() => respond({ action: "cancel" })}
/>
```

#### URL request

```tsx
<ElicitationForm
  mode="url"
  serverName="git"
  message="Authorize access to your repositories to continue."
  url="https://git.example.com/login/oauth/authorize"
  onAccept={() => respond({ action: "accept" })}
  onDecline={() => respond({ action: "decline" })}
/>
```

#### Disabled

```tsx
<ElicitationForm
  disabled
  message="Waiting for the previous request."
  requestedSchema={deploySchema}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| message (required) | `string` |  | Message from the server explaining what is requested |
| requestedSchema | `ElicitationRequestedSchema` | `EMPTY_SCHEMA` | Flat object schema of the requested fields, used in `form` mode |
| mode | `'form' \| 'url'` | `'form'` | `form` collects values, `url` asks to open an external link, `form` by default |
| url | `string` |  | Link opened in `url` mode, only `http` and `https` links are shown |
| serverName | `string` |  | Name of the MCP server that sent the request, shown in the header |
| onAccept | `(content: ElicitationContent) => void` |  | Called with the collected values, `{}` in `url` mode after the link is opened |
| onDecline | `() => void` |  | Called when the user explicitly refuses to answer |
| onCancel | `() => void` |  | Called when the user dismisses the request, the cancel button is rendered only when set |
| title | `string` | `'Input requested'` | Header title when `serverName` is not set, `Input requested` by default |
| disabled | `boolean` | `false` | Disables all fields and actions |
| labels | `Partial<ElicitationFormLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the fields and the Cancel, Decline and Submit buttons
- Enter: In a single-line field: submits the form
- Arrow keys: In a select or radio group: moves between options

### Accessibility

- Renders a real `<form>` with Mantine inputs, so every field has a label, description and error tied to it
- Required fields carry an asterisk and are validated on blur and on submit, with the message shown under the field
- After an answer the footer states it in text (`labels.accepted`, `labels.declined`, `labels.canceled`) and every control is disabled

### Motion

- No motion of its own

### Responsive behavior

- Fields sit in a container-query `Grid`: short fields (numbers, emails, dates, selects with many options) pair up from 520px of card width and stack below it
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the request's `message` and `requestedSchema` as they arrive – a flat object schema of string, number, integer, boolean, enum and enum-array properties, as the MCP spec allows
- Answer the server with `{ action: 'accept', content }` from `onAccept`, `{ action: 'decline' }` from `onDecline`, `{ action: 'cancel' }` from `onCancel`
- In `url` mode only `http` and `https` links are shown, and `onAccept` gets `{}` after the link opens
