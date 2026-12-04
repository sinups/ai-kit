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
- A single secret such as an API key – use a Mantine `PasswordInput`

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

Edit environment variables or HTTP headers. The editor is controlled: `value` is the list of `{ id, key, value, secret? }` rows and `onChange` gets the whole new list after every edit. Keys are validated as you type – a value without a key, a key used twice (exact match) and whatever `validateKey` rejects (`envKeyValidator` by default, `headerKeyValidator` for headers) show an error under the key. With `allowSecrets` every row gets a lock button that switches the value to a password field. Pasting `.env` text or `Header: value` lines into a key field expands into rows, up to `maxRows`. Adding a row moves focus to its key; removing a row moves focus to the Remove button of the next row, of the previous one, or to the add button when the list becomes empty, so a touch screen does not open the keyboard after a delete. Key and value stack when the editor is narrower than 440px. In the Modern look the rows sit in a light well and the add action is a quiet full-width row; Default is unchanged. `parseKeyValueText` is exported for imports from files.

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

#### Empty, errors, limit and disabled

```tsx
<KeyValueEditor
  value={headers}
  onChange={setHeaders}
  keyPlaceholder="Header"
  addLabel="Add header"
  validateKey={headerKeyValidator}
  allowSecrets
  maxRows={2}
  disabled={readOnly}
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
- Enter / Space: On Add: adds a row and moves focus to its key field. On Remove: removes the row and moves focus to the Remove button of the next row, of the previous one, or to Add when the list is empty

### Accessibility

- Each input is labeled with its placeholder and row number, for example `Key 2`
- The secret toggle has `aria-pressed`; secret values use a password input
- Key errors are shown under the field through the input `error`
- Focus never falls back to the page after a row is removed: it lands on a neighbouring Remove button, never in a field, so a touch screen does not open its keyboard

### Motion

- It has no motion of its own; errors appear with the theme's field message motion

### Responsive behavior

- Key and value sit side by side from 440 px of container width and stack below it (container grid)
- Modern: the rows sit in a 3% well with a hairline edge, 12 px apart so stacked pairs stay distinct, and the add action is a quiet full-width row; an empty editor drops the well and shows only that row; Default keeps the tinted add button
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `value` is `{ id, key, value, secret? }[]` and `onChange` gets the full list; create rows with `createKeyValuePair`
- Pasting `.env` text into a key field expands it into rows
- Empty and duplicate keys are always reported; duplicates are compared exactly, so `Accept` and `accept` are two keys; the default `validateKey` is `envKeyValidator` – pass `headerKeyValidator` for headers
