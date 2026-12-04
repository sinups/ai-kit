# TodoTool

TodoTool displays the agent's running checklist with in-progress, completed, and pending states - perfect for long-running tasks and plans.

- Page: https://sinups.github.io/ai-kit/docs/todo-tool
- Group: Tools
- Import: `import { TodoTool } from "@sinups/ai-kit";`

### When to use

- `tool-TodoWrite` parts – the agent's checklist with pending, in-progress and done items
- Long-running work where people want to see what is left without reading the whole transcript
- Plans with dependencies or owners – `blockedBy` and `owner` render next to each item
- One pinned list for the whole run: pass the latest part, `chatStatus` and a `title`

### When not to use

- A plan document waiting for approval – use `PlanTool`
- Background jobs with their own lifecycle – use `TaskList`
- Steps of an onboarding or a setup the person completes themselves – use `ProgressTracker` or `SetupGuide`
- A run with sub-steps, timings per step or a step that needs approval – the list has no such data; show the calls with `ToolGroup` and ask with `ToolApprovalCard`

### Usage

```tsx
import { TodoTool, type ToolPart } from "@sinups/ai-kit";

export function Example({ part, status }: { part: ToolPart; status: string }) {
  return <TodoTool part={part} chatStatus={status} title="Fix the checkout crash" />;
}

const part = {
  type: "tool-TodoWrite",
  toolCallId: "todo-1",
  state: "output-available",
  input: {
    todos: [
      { id: "read", content: "Read the bug report", status: "completed" },
      { id: "patch", content: "Patch the checkout form", status: "in_progress", activeForm: "Editing" },
      { id: "pr", content: "Open a pull request", status: "pending" },
    ],
  },
  output: { oldTodos: [] },
};
```

### Notes

Render a `tool-TodoWrite` part as the agent's checklist. Todos come from `part.input.todos` (or `part.output.newTodos`) as `{ content, status, id?, activeForm?, blockedBy?, owner? }` with `status` of `pending`, `in_progress` or `completed`. Every todo gets a status mark, the marks are joined by a line in the Modern look, and the todo in progress shows its `activeForm` on the right. `title` adds a header with the name of the work and a counter of finished todos. `maxVisible` keeps a long list short: todos in progress stay, the rest is summarised next to a Show all button, which `expanded` and `onExpandedChange` control from outside. Pass `chatStatus` from `useChat()`: with it the component tells a list that is still being written from a call that was interrupted, stops the spinner once the turn is over, and plays the check of a todo that has just been finished. A failed call (`state: "output-error"`) shows `part.errorText` under the list. Put the previous list in `part.output.oldTodos` so an update is told from a new list. All text comes from `labels` or `ChatLabelsProvider` (`todoTool`).

### Examples

#### With a title and a counter

```tsx
const todos = [
  { id: "read", content: "Read the bug report", status: "completed" },
  { id: "repro", content: "Reproduce the crash", status: "completed" },
  { id: "patch", content: "Patch the checkout form", status: "in_progress", activeForm: "Editing" },
  { id: "note", content: "Write the release note", status: "pending" },
  { id: "pr", content: "Open a pull request", status: "pending" },
];

<TodoTool
  title="Fix the checkout crash"
  part={{ type: "tool-TodoWrite", toolCallId: "todo-1", state: "output-available", input: { todos }, output: { oldTodos: [] } }}
/>
```

#### Without a title

```tsx
<TodoTool part={{ type: "tool-TodoWrite", toolCallId: "todo-1", state: "output-available", input: { todos } }} />
```

#### Running: a todo is finished while the answer streams

```tsx
const { messages, status } = useChat();

<TodoTool title="Fix the checkout crash" part={latestTodoPart} chatStatus={status} />
```

#### Single update

```tsx
<TodoTool
  part={{
    type: "tool-TodoWrite",
    toolCallId: "todo-2",
    state: "output-available",
    input: { todos: after },
    output: { oldTodos: before },
  }}
/>
```

#### Everything done

```tsx
<TodoTool
  part={{
    type: "tool-TodoWrite",
    toolCallId: "todo-3",
    state: "output-available",
    input: { todos: todos.map((todo) => ({ ...todo, status: "completed" })) },
    output: { oldTodos: todos },
  }}
/>
```

#### Owners and blockers

```tsx
const todos = [
  { id: "brief", content: "Read the brief", status: "completed", owner: { name: "lead", color: "blue" } },
  { id: "api", content: "Add the discounts API", status: "in_progress", activeForm: "Writing the handler", owner: { name: "backend", color: "teal" } },
  { id: "ui", content: "Discount field in the invoice form", status: "in_progress", owner: { name: "ui", color: "grape" } },
  { id: "tests", content: "Integration tests", status: "pending", blockedBy: ["api", "ui"] },
  { id: "docs", content: "Update API docs", status: "pending", blockedBy: ["api"] },
];

<TodoTool title="Discounts in invoices" part={{ type: "tool-TodoWrite", state: "output-available", input: { todos } }} />
```

#### Long list: maxVisible and Show all

```tsx
<TodoTool maxVisible={3} part={part} />

const [expanded, setExpanded] = useState(false);
<TodoTool maxVisible={3} expanded={expanded} onExpandedChange={setExpanded} part={part} />
```

#### Empty: the list is still being written

```tsx
<TodoTool
  chatStatus="streaming"
  part={{ type: "tool-TodoWrite", toolCallId: "todo-4", state: "input-streaming", input: {} }}
/>
```

#### Error

```tsx
<TodoTool
  part={{
    type: "tool-TodoWrite",
    toolCallId: "todo-5",
    state: "output-error",
    input: { todos },
    errorText: "Could not write .agent/todos.json: the file is locked by another session",
  }}
/>
```

#### Interrupted

```tsx
<TodoTool
  chatStatus="ready"
  part={{ type: "tool-TodoWrite", toolCallId: "todo-6", state: "input-available", input: { todos } }}
/>
```

#### Long text in a narrow column

```tsx
<TodoTool title="Fix the checkout crash for customers with an empty cart" part={longPart} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| title | `React.ReactNode` |  | Name of the work the list belongs to. Adds a header with the name and a `2/5` counter of finished todos, and names the list for assistive tech |
| maxVisible | `number` | `0` | Shows at most this many todos, in-progress first, with a summary of the rest |
| expanded | `boolean` |  | Whether the todos hidden by `maxVisible` are shown, controlled |
| defaultExpanded | `boolean` |  | Whether the todos hidden by `maxVisible` are shown at first, `false` by default |
| onExpandedChange | `(expanded: boolean) => void` |  | Called when Show all or Show less is pressed |
| labels | `Partial<TodoToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the Show all button (with `maxVisible`); the todos themselves are not focusable
- Enter / Space: On Show all: shows or hides the rest of the list; focus stays on the button

### Accessibility

- The todos are an ordered list named by `title` (or `labels.listLabel`); each item ends with its status in hidden text – `labels.statusCompleted`, `statusInProgress`, `statusPending`
- The todo in progress has `aria-current="step"`; the counter reads as `labels.progress` (`2 of 5 done`)
- A todo that changes status while the list is on screen is announced in a polite live region
- Show all has `aria-expanded`; blocked items say so in text (`labels.blockedBy` followed by the blocking items)
- Status is never color alone: each status has its own mark, and in the Default look done items are struck through
- Modern look: text keeps 4.5:1, so finished and pending todos share one muted color and differ by the mark; the Default look keeps its earlier colors for todo text, blocker notes and the Show all summary

### Motion

- When a todo becomes done, its mark pops in (380ms) and the check is drawn (320ms); only the todo that changed moves
- Text, mark and line colors change in 300ms
- Modern look: the todo in progress has a spinner (800ms a turn) while the turn is live; it stands still once `chatStatus` is no longer `streaming`
- While the list has no items yet, a shimmer line holds its place
- With `prefers-reduced-motion` the pop, the draw, the spinner and the shimmer are off; colors still change

### Responsive behavior

- Items wrap onto several lines and long words break; owner badges and blocker notes flow under the text
- `activeForm` takes at most 40% of the row and is cut with an ellipsis; the title is cut the same way
- Modern look: rows are 32px and 40px on touch screens; Show all is 40px tall on touch screens in both looks
- `maxVisible` keeps long lists short and shows in-progress items first
- The list takes the width of its container – in a wide transcript give it a column of 360–420px

### Notes for AI

- Items come from `part.input.todos` or `part.output.newTodos` as `{ content, status: 'pending' | 'in_progress' | 'completed', id?, activeForm?, blockedBy?, owner? }`
- Put the previous list in `part.output.oldTodos` so the card can tell a new list from an update
- Give items a stable `id` – it is the React key, what `blockedBy` refers to and how changes are matched after a reorder
- Pass `chatStatus` from `useChat().status`; do not drive the spinner or the check with timers – they follow the statuses in the part
- `activeForm` is shown only for the todo in progress; keep it to one or two words (`Editing`, `Running tests`)
- Use `title` for the name of the task, not for a status; the counter is computed from the statuses
- Translate through `labels` or `ChatLabelsProvider` `todoTool`: `creating`, `updating`, `listLabel`, the three `status*` labels, `progress(completed, total)`, `error`, `interrupted`, `blockedBy`, `showAll`, `showLess` and the `hidden*` words
