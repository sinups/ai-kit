# SchemaView

SchemaView renders a JSON Schema as a parameter table with types, required badges, defaults, enums and collapsible nested objects.

- Page: https://sinups.github.io/ai-kit/docs/schema-view
- Group: Primitives
- Import: `import { SchemaView } from "@sinups/ai-kit";`

### When to use

- The parameters of a tool from its JSON schema `inputSchema`
- Any object schema people need to read – names, types, required marks, defaults, allowed values

### When not to use

- Actual values of a tool call checked against the schema – use `SchemaValues`
- A form people fill in from a schema – use `ElicitationForm`
- A full MCP tool page – use `McpToolDetail`

### Usage

```tsx
import { SchemaView, type JsonSchema } from "@sinups/ai-kit";

const inputSchema: JsonSchema = {
  type: "object",
  required: ["repo", "title"],
  properties: {
    repo: { type: "string", description: "Repository in owner/name form" },
    title: { type: "string" },
    labels: { type: "array", items: { type: "string" }, default: [] },
    assignee: { type: "object", properties: { login: { type: "string" } } },
  },
};

export function Example() {
  return <SchemaView schema={inputSchema} />;
}
```

### Notes

Show a JSON Schema, such as an MCP tool `inputSchema`, as a parameter reference. From 560px of width it is a table with name, type, description and default; narrower it becomes stacked rows. Required parameters get a badge, enums and `const` unions list allowed values, ranges and formats are shown, and nested objects, arrays of objects and `oneOf`/`anyOf` variants collapse (`defaultExpandedDepth`). `flattenSchema` returns the rows for custom renderers.

### Examples

#### Wide

```tsx
<SchemaView schema={createIssueSchema} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <SchemaView schema={createIssueSchema} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| schema (required) | `JsonSchema` |  | JSON Schema of an object, for example a tool `inputSchema` |
| defaultExpandedDepth | `number` | `1` | Nesting levels expanded initially, `1` by default (top-level objects open, deeper ones closed) |
| breakpoint | `number` | `560` | Component width in px from which parameters are shown as a table, `560` by default |
| labels | `Partial<SchemaViewLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On a nested parameter's chevron: expands or collapses it

### Accessibility

- Expand buttons are labeled `Expand <name>` or `Collapse <name>` and carry `aria-expanded`
- Wide layouts use a real table with column headers
- Required parameters show a `required` badge, not only a color
- On touch the expand buttons get a 40 px target from the theme

### Motion

- The chevron turns over 360 ms on the kit curve when a row opens; it turns instantly under `prefers-reduced-motion`

### Responsive behavior

- Measures its own width: from `breakpoint` (560 px) a table, below it stacked rows
- In the table a parameter name wraps only between words; in stacked rows a long type moves under the name instead of squeezing it, so short names never break letter by letter
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the schema object as is; `defaultExpandedDepth` (1) decides how deep it opens
- A schema without properties shows `labels.empty`
