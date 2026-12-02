# TodoTool

TodoTool displays the agent's running checklist with in-progress, completed, and pending states - perfect for long-running tasks and plans.

- Page: https://sinups.github.io/ai-kit/docs/todo-tool
- Group: Tools
- Import: `import { TodoTool } from "@sinups/ai-kit";`

### When to use

- `tool-TodoWrite` parts – the agent's checklist with pending, in-progress and done items
- Long-running tasks where people want to see what is left without reading the whole transcript
- Plans with dependencies or owners – `blockedBy` and `owner` render under each item

### When not to use

- A plan document waiting for approval – use `PlanTool`
- Background jobs with their own lifecycle – use `TaskList`

### Usage

```tsx
import { TodoTool } from "@sinups/ai-kit";

const part = {
  type: "tool-TodoWrite",
  toolCallId: "todo-1",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "in_progress", activeForm: "Tightening spacing" },
      { content: "Ship updates", status: "pending" },
    ],
  },
  output: { oldTodos: [] },
};

export function Example() {
  return <TodoTool part={part} />;
}
```

### Notes

Render task list changes from input.todos, optionally diffed against output.oldTodos.

### Examples

#### New list

```tsx
const newListPart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-1",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "in_progress", activeForm: "Tightening spacing" },
      { content: "Ship updates", status: "pending" },
    ],
  },
  output: { oldTodos: [] },
};

<TodoTool part={newListPart} />
```

#### Single update

```tsx
const singleUpdatePart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-2",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "completed" },
      { content: "Ship updates", status: "pending" },
    ],
  },
  output: {
    oldTodos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "in_progress" },
      { content: "Ship updates", status: "pending" },
    ],
  },
};

<TodoTool part={singleUpdatePart} />
```

#### Multiple updates

```tsx
const multipleUpdatePart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-3",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "completed" },
      { content: "Ship updates", status: "in_progress" },
    ],
  },
  output: {
    oldTodos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "pending" },
      { content: "Ship updates", status: "pending" },
    ],
  },
};

<TodoTool part={multipleUpdatePart} />
```

#### Pending update

```tsx
const pendingPart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-4",
  state: "input-streaming",
  input: { todos: [{ content: "Ship updates", status: "in_progress" }] },
  output: { oldTodos: [{ content: "Ship updates", status: "pending" }] },
};

<TodoTool part={pendingPart} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| maxVisible | `number` | `0` | Shows at most this many todos, in-progress first, with a summary of the rest |
| labels | `Partial<TodoToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the Show all button (with `maxVisible`): shows or hides the rest of the list

### Accessibility

- Each status has its own glyph – a check for done, an arrow for in progress, an empty circle for pending – and done items are struck through, so status is not color alone
- Blocked items say so in text (`labels.blockedBy` followed by the blocking items)

### Motion

- While the list is being written and has no items yet, a shimmer line holds its place; with `prefers-reduced-motion` it is plain text

### Responsive behavior

- Items wrap onto several lines; owner badges and blocker notes flow under the text
- `maxVisible` keeps long lists short and shows in-progress items first
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Items come from `part.input.todos` or `part.output.newTodos` as `{ content, status: 'pending' | 'in_progress' | 'completed', id?, blockedBy?, owner? }`
- Put the previous list in `part.output.oldTodos` so the card can tell a new list from an update
- Give items a stable `id` – it is the React key and what `blockedBy` refers to
