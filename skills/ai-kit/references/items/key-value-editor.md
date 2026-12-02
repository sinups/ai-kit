# KeyValueEditor

KeyValueEditor edits environment variables and HTTP headers with key validation, secret masking and .env paste support.

- Page: https://sinups.github.io/ai-kit/docs/key-value-editor
- Group: Primitives
- Import: `import { KeyValueEditor } from "@sinups/ai-kit";`

### When to use

- Environment variables of an MCP server or a hook
- HTTP headers and other name–value pairs, some of them secret

### When not to use

- Showing values read-only – use `SchemaValues`
- Fields described by a JSON schema – use `ElicitationForm`

### Usage

```tsx
"use client";

import { useState } from "react";
import { KeyValueEditor, headerKeyValidator, type KeyValuePair } from "@sinups/ai-kit";

export function Example() {
  const [env, setEnv] = useState<KeyValuePair[]>([
    { id: "1", key: "DATABASE_URL", value: "postgres://localhost:5432/app" },
    { id: "2", key: "API_KEY", value: "sk-live-123", secret: true },
  ]);
  const [headers, setHeaders] = useState<KeyValuePair[]>([]);
  return (
    <>
      <KeyValueEditor value={env} onChange={setEnv} addLabel="Add variable" allowSecrets />
      <KeyValueEditor value={headers} onChange={setHeaders} keyPlaceholder="Header" validateKey={headerKeyValidator} allowSecrets />
    </>
  );
}
```

### Notes

Edit environment variables or HTTP headers. Keys are validated as you type (empty, duplicate and `validateKey`, `envKeyValidator` by default), secret values use a password field, and pasting `.env` text or `Header: value` lines into a key field expands into rows. Key and value stack when the editor is narrower than 440px. `parseKeyValueText` is exported for imports from files.

### Examples

#### Environment variables

```tsx
<KeyValueEditor value={env} onChange={setEnv} keyPlaceholder="Name" addLabel="Add variable" allowSecrets />
```

#### Headers

```tsx
<KeyValueEditor
  value={headers}
  onChange={setHeaders}
  keyPlaceholder="Header"
  addLabel="Add header"
  validateKey={headerKeyValidator}
  allowSecrets
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `KeyValuePair[]` |  | Rows in display order |
| onChange (required) | `(pairs: KeyValuePair[]) => void` |  | Called with the full list of rows after every edit |
| keyPlaceholder | `string` | `'Key'` | Key input placeholder and accessible label prefix, `Key` by default |
| valuePlaceholder | `string` | `'Value'` | Value input placeholder and accessible label prefix, `Value` by default |
| addLabel | `string` | `'Add'` | Add button label, `Add` by default |
| allowSecrets | `boolean` | `false` | Shows a button on every row that masks or unmasks its value |
| validateKey | `KeyValidator` | `envKeyValidator` | Returns an error message for an invalid key; empty and duplicate keys are always reported, `envKeyValidator` by default |
| disabled | `boolean` | `false` | Disables every input and button |
| maxRows | `number` |  | Maximum number of rows, the add button is disabled once reached |
| labels | `Partial<KeyValueEditorLabels>` |  | Accessible labels and built-in error messages |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through key, value, secret and remove controls row by row
- Enter / Space: On Add: adds a row and moves focus to its key field

### Accessibility

- Each input is labeled with its placeholder and row number, for example `Key 2`
- The secret toggle has `aria-pressed`; secret values use a password input
- Key errors are shown under the field through the input `error`

### Motion

- It has no motion of its own

### Responsive behavior

- Key and value sit side by side in wide containers and stack in narrow ones (container grid)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `value` is `{ id, key, value, secret? }[]` and `onChange` gets the full list; create rows with `createKeyValuePair`
- Pasting `.env` text into a key field expands it into rows
- Empty and duplicate keys are always reported; the default `validateKey` is `envKeyValidator` – pass your own for headers
