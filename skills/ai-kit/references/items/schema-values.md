# SchemaValues

Show the arguments of a tool call the way its schema describes them, instead of a blob of JSON.

- Page: https://sinups.github.io/ai-kit/docs/schema-values
- Group: Primitives
- Import: `import { SchemaValues } from "@sinups/ai-kit";`

### When to use

- The arguments of a tool call shown against the tool's schema
- Configuration values with types, required marks and keys the schema doesn't describe

### When not to use

- The schema alone, without values – use `SchemaView`
- Editing name–value pairs – use `KeyValueEditor`

### Usage

```tsx
import { SchemaValues } from "@sinups/ai-kit";

const args = {
  repo: "sinups/ai-kit",
  title: "Retry the token refresh",
  assignee: { login: "sinups", notify: true },
  apiToken: "ghp_exampleexampleexample",
  draft: true,
};

export function Example() {
  return <SchemaValues schema={createIssueSchema} values={args} />;
}
```

### Notes

Show the arguments of a tool call the way its schema describes them, instead of a blob of JSON. Every field keeps its type, required badge and description; nested objects and array items become collapsible rows; optional fields that were not sent read `Not set` (`hideMissing` drops them); keys the schema does not mention are listed with an `extra` badge. Values of fields that read like credentials — `token`, `password`, `apiKey` — are masked behind a reveal button (`maskSecrets`, `isSecret`), and long values are truncated at `maxValueLength` with a "Show more" toggle. From 560px of width it is a table, narrower it becomes stacked rows. `flattenSchemaValues` returns the rows for custom renderers. For the arguments of a single call, use `SchemaValues` next to your tool card rather than inside an MCP settings screen, so it lands only in the bundle that needs it.

### Examples

#### Wide

```tsx
<SchemaValues schema={createIssueSchema} values={args} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <SchemaValues schema={createIssueSchema} values={args} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| schema (required) | `JsonSchema` |  | JSON Schema that describes the values, for example a tool `inputSchema` |
| values (required) | `unknown` |  | Values to render, usually the arguments of a tool call; revealed secrets and open rows reset only when the rendered content changes |
| defaultExpandedDepth | `number` | `2` | Nesting levels expanded initially, `2` by default |
| breakpoint | `number` | `560` | Component width in px from which values are shown as a table, `560` by default |
| maxValueLength | `number` | `160` | Characters after which a value is truncated behind a "Show more" button, `160` by default |
| maskSecrets | `boolean` | `true` | Masks values of fields that read like credentials behind a reveal button, `true` by default |
| isSecret | `(name: string, path: string) => boolean` | `defaultIsSecret` | Decides which fields are masked, by default field names such as `token` or `password` |
| hideMissing | `boolean` | `false` | Hides rows of optional fields that are missing from `values`, `false` by default |
| labels | `Partial<SchemaValuesLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On a chevron, reveal or Show more button: toggles it

### Accessibility

- Expand buttons carry `aria-expanded`; reveal buttons are labeled `Show value: <name>` or `Hide value: <name>` and carry `aria-pressed`
- Show more and Show less carry `aria-expanded` and answer in a 40 px area on touch screens
- Missing optional fields read `labels.notSet`; extra keys get an `extra` badge

### Motion

- The chevron turns over 360 ms on the kit curve when a row opens; it turns instantly under `prefers-reduced-motion`

### Responsive behavior

- Measures its own width: from `breakpoint` (560 px) a table, below it stacked rows
- Values longer than `maxValueLength` (160 characters) are cut behind Show more
- In the table a field name wraps only between words; in stacked rows a long type moves under the name instead of squeezing it
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Fields that look like credentials are masked by default; tune with `maskSecrets` and `isSecret`
- Revealed secrets, open rows and unfolded long values are reset only when the rendered content changes (another field or another value); passing an equal object inline on every render keeps them
- Use `hideMissing` to drop optional fields the call didn't set
