# StatusMark

StatusMark is a 12 or 14px status sign without a badge: done, failed, running, waiting, queued and cancelled, with an optional word next to it.

- Page: https://sinups.github.io/ai-kit/docs/status-mark
- Group: Primitives
- Import: `import { StatusMark } from "@sinups/ai-kit";`

### When to use

- The outcome of a step, a tool call or a task at the end of its row, where a badge with a background would be too heavy
- A duration or a short word next to that outcome: `12s`, `Failed`, `Needs approval`
- Lists where many rows finish one after another and each one should confirm it quietly

### When not to use

- The state of a server or an agent in a list or a header – use `StatusBadge`
- Only a sign of work with no outcome to follow – use `Spinner`
- A background task with a stop button and elapsed time – use `TaskStatusPill`
- The assistant is thinking – use `AgentStatus`
- An error that needs a message and a retry – use `ErrorMessage`

### Usage

```tsx
import { StatusMark } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      <StatusMark status="running" label="12s" />
      <StatusMark status="success" label="2m 3s" />
      <StatusMark status="error" label="Failed" />
    </>
  );
}
```

### Notes

A small sign for the end of a row: a step of a plan, a tool call, a task. Seven statuses: `running` (a ring that turns), `waiting` (a person has to act), `queued`, `success`, `error`, `cancelled` and `declined` (a red cross for a request a person refused). `size` is 14 by default and 12 for dense rows. `label` puts a word or a duration after the sign, without a background; the row keeps its own text color and only a failure turns red. In the Modern look done is a filled disc in the accent color and a failure is a filled disc. `still` stops the ring when a parent row already shows one. Without `label` the mark is decorative; pass `aria-label` when it is the only sign of the status.

### Examples

#### All statuses

```tsx
<StatusMark status="running" />
<StatusMark status="waiting" size={12} />
<StatusMark status="success" label="2m 3s" />
<StatusMark status="error" label="Failed" />
```

#### At the end of a row

```tsx
<Group justify="space-between" wrap="nowrap" gap="sm">
  <Text size="sm" truncate>Run the test suite</Text>
  <StatusMark status="error" label="Failed" />
</Group>
```

#### A status that changes

```tsx
<Group role="status" aria-live="polite">
  <StatusMark status={status} label={word} />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| status (required) | `StatusMarkStatus` |  | What happened to the step, call or task the mark stands next to; `declined` is a request a person refused |
| size | `12 \| 14` | `14` | Side of the mark in pixels, `14` by default |
| label | `React.ReactNode` |  | Word shown after the mark, such as `Failed` or `2m 3s`. Without it the mark is decorative unless `aria-label` is set |
| still | `boolean` | `false` | Stops the ring of `running`, for a row inside a group that already shows one spinner |
| ref | `React.Ref<HTMLSpanElement>` |  | Ref of the root element |

### Accessibility

- The sign is `aria-hidden`; the word in `label` carries the meaning
- Without `label` pass `aria-label`: the mark becomes `role="img"` with that name
- The mark is not interactive and never takes focus
- A change of status is not announced by the mark: announce it in the row or with `VisuallyHiddenStatus`
- In forced colors the discs lose their fill and the signs are drawn in the text color of the system

### Motion

- `running` is a `Spinner`: one turn in 800ms, linear
- A mark whose status has changed after mount appears with a swap: 2px up and a fade, 160ms on `--ae-ease`
- Done draws its check in 320ms; in the Modern look the disc also pops from 60% in 420ms
- A mark that is already done when it mounts does not animate, so a long list does not flash
- With `prefers-reduced-motion` the ring stops and the swap, the pop and the draw are off
- `still` stops the ring when the group above already shows a spinner

### Responsive behavior

- The sign is 14px, or 12px with `size={12}`; the word is 12px and never wraps
- A long word is cut with an ellipsis when the parent limits the width of the mark
- Digits are tabular, so a running duration does not shift the row

### Notes for AI

- Pass the duration or the word through `label`; format durations with `formatDuration`
- Use `waiting` when a person has to act and `queued` when the work has not started
- Set `still` on the rows of a group that already shows one spinner
- Drive `status` from real events; the mark animates only when the status changes after mount
- Sign colors: `error` and `declined` use `--ae-danger`, `waiting` uses `--ae-warning-mark` (the warning color when the look does not set it), `success` uses `--ae-success` in Default and an accent disc in Modern, `running` takes the text color in Default and `--ae-accent` in Modern, `queued` and `cancelled` take the text color
