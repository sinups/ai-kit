# StatusPanel

StatusPanel summarizes the agent environment: version, model, account, working directory, MCP servers, memory files and context usage.

- Page: https://sinups.github.io/ai-kit/docs/status-panel
- Group: Settings
- Import: `import { StatusPanel } from "@sinups/ai-kit";`

### When to use

- An environment summary: version, model, account, working directory, MCP servers, memory files and context usage
- A status screen with maintenance actions such as Doctor or Log out – pass `actions`

### When not to use

- The full MCP server list with details – use `McpServerList` or `McpSettingsPanel`
- Editing memory files – use `MemoryPanel`
- A detailed view of what fills the context – use `ContextBreakdown`

### Usage

```tsx
import { StatusPanel } from "@sinups/ai-kit";

export function Example() {
  return (
    <StatusPanel
      version="2.1.4"
      model="Qwen 2.5 Coder 32B"
      account={{ email: "dev@example.com", plan: "Max" }}
      cwd="/Users/dev/projects/acme-web"
      mcpServers={[{ name: "git", status: "success" }, { name: "errors", status: "error" }]}
      memoryFiles={[{ path: "AGENTS.md", tokens: 2_400 }]}
      context={{ used: 142_000, total: 200_000 }}
      actions={[{ label: "Run doctor", onClick: runDoctor }]}
    />
  );
}
```

### Notes

Summarize the agent environment, like a `/status` command: version, model, account and organization, working directory, MCP servers counted by status, loaded memory files and context window usage with `ContextUsage`. Add rows with `items` and buttons with `actions`; an action that returns a promise shows a loader until it settles.

### Examples

#### Wide

```tsx
<StatusPanel version="2.1.4" model="Qwen 2.5 Coder 32B" account={account} organization="Acme" cwd={cwd} mcpServers={mcpServers} memoryFiles={memoryFiles} context={context} actions={actions} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <StatusPanel version="2.1.4" model="Qwen 2.5 Coder 32B" cwd={cwd} mcpServers={mcpServers} context={context} />
</div>
```

#### Nothing connected; press Run doctor to see a failed action

```tsx
<StatusPanel
  version="2.1.4"
  model="Qwen 2.5 Coder 32B"
  mcpServers={[]}
  memoryFiles={[]}
  actions={[
    {
      label: "Run doctor",
      onClick: async () => {
        throw new Error("Doctor could not reach the MCP registry");
      },
    },
  ]}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| version | `string` |  | Agent or app version |
| model | `React.ReactNode` |  | Name of the active model |
| account | `{ email?: string; name?: string; plan?: string }` |  | Signed-in account |
| organization | `string` |  | Organization of the account |
| cwd | `string` |  | Working directory of the session |
| mcpServers | `StatusMcpServer[]` |  | MCP servers, summarized as counters per status |
| memoryFiles | `StatusMemoryFile[]` |  | Memory files loaded into the context |
| context | `{ used: number; total: number; segments?: ContextUsageSegment[]; onCompact?: () => void; }` |  | Context window usage |
| items | `{ label: React.ReactNode; value: React.ReactNode }[]` | `[]` | Extra rows appended after the built-in ones |
| actions | `StatusAction[]` | `[]` | Buttons under the summary, for example `Doctor` or `Log out` |
| withTitle | `boolean` | `true` | Shows the heading, `true` by default |
| labels | `Partial<StatusPanelLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On an action button: runs it

### Accessibility

- Rows are a Mantine `DataList`, so each label is paired with its value
- MCP server counts are status badges with text, such as "2 running", not only colored dots
- A running action shows a loader on its button and disables the others; a failure shows an `Alert`

### Motion

- No motion of its own

### Responsive behavior

- Labels sit beside values, 160 px wide; below 400 px of the panel's width they stack above them
- Long paths wrap instead of overflowing
- In the Modern look the title is 15px with a `Divider` under it, rows are separated by the DataList line from the kit theme, actions sit in a 44px footer on the right (52px on touch screens), version and paths are plain monospace text without a chip, and numbers use tabular figures; every row is the same height, and the first line of a list value such as Memory or the context control sits level with its label
- The panel has no surface of its own: put it inside a settings page, a card or `SettingsModal`
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Every row is optional and appears only when its prop is set; add your own rows with `items`
- `context` takes `used`, `total`, optional `segments` and `onCompact`, the same data as `ContextUsage`
- `actions` handlers can return promises – the button shows a loader until they settle
