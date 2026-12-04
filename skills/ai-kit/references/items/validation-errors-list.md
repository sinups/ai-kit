# ValidationErrorsList

Show the problems found while validating settings files.

- Page: https://sinups.github.io/ai-kit/docs/validation-errors-list
- Group: Primitives
- Import: `import { ValidationErrorsList } from "@sinups/ai-kit";`

### When to use

- Problems found in one or more settings files, grouped by file
- Errors with a path, a suggestion and a link to the docs

### When not to use

- A banner that a file is invalid with recovery actions – use `InvalidSettingsNotice`, which embeds this list
- Problems in MCP config files – use `McpConfigWarnings`
- A chat error – use `ErrorMessage`

### Usage

```tsx
import { ValidationErrorsList, type SettingsValidationError } from "@sinups/ai-kit";

const errors: SettingsValidationError[] = [
  {
    file: ".agent/settings.json",
    path: "permissions.allow[2]",
    message: 'Unknown tool "Shell(npm test)"',
    suggestion: 'Did you mean "Bash(npm test)"?',
    docsUrl: "https://example.com/docs/permissions",
  },
  { file: ".agent/settings.json", path: "model", message: "Expected a string, received a number" },
  {
    file: ".agent/settings.local.json",
    path: "env.EDITOR",
    message: "Overrides the value from the project settings",
    severity: "warning",
  },
];

export function Example({ openFile }: { openFile: (file: string) => void }) {
  return <ValidationErrorsList errors={errors} maxItems={5} onOpenFile={openFile} />;
}
```

### Notes

Show the problems found while validating settings files. Errors are grouped by `file`; each group has a header with the file name, a problem count (red when the group has errors, yellow when it has only warnings) and an Open file button when `onOpenFile` is set. Each row shows the field `path`, the `message`, an optional `suggestion` and a Docs link for `docsUrl`. Identical errors (same file, path and message) are shown once. `maxItems` limits rows per file and adds a Show more button. Set `withFileHeaders={false}` when the file is already named nearby, as InvalidSettingsNotice does. With no errors nothing renders, or `emptyLabel` if you pass one. File names are truncated from the start, so the file name stays visible in a narrow column. The grouping logic is exported as pure functions: `groupValidationErrors`, `dedupeValidationErrors`, `getValidationSeverity`, `getValidationErrorKey` and `fillValidationTemplate`.

### Examples

#### Wide

```tsx
<ValidationErrorsList errors={errors} maxItems={2} onOpenFile={openFile} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <ValidationErrorsList errors={errors} maxItems={2} onOpenFile={openFile} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| errors (required) | `SettingsValidationError[]` |  | Errors of one or more settings files; identical errors are shown once |
| onOpenFile | `(file: string) => void` |  | Adds an open button to each file header |
| maxItems | `number` |  | Rows shown per file before a "Show more" button, all rows by default |
| withFileHeaders | `boolean` | `true` | Renders file headers, `true` by default; hide them when the file is already named nearby |
| emptyLabel | `React.ReactNode` |  | Shown when there are no errors, nothing is rendered by default |
| labels | `Partial<ValidationErrorsListLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Open file, Docs links and Show more
- Enter: Activates the focused button or link

### Accessibility

- Each file is a `section` labeled with the file name
- Errors and warnings have different icons, not only colors; icons are `aria-hidden`
- Show more carries `aria-expanded`; docs links open in a new tab with `noopener`

### Motion

- It has no motion of its own

### Responsive behavior

- Long file names are cut from the start, so the file name stays visible; the full path is in `title`
- Modern: each file is a card with the kit card shadow instead of a bordered box, rows are split by the theme hairline, and the counter next to the file name is a neutral chip; the severity stays on each row's icon
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Errors are `{ file, message, path?, suggestion?, docsUrl?, severity?, id? }`; identical errors are shown once
- Only http and https `docsUrl` values become links
- Turn off `withFileHeaders` when the file is already named nearby
