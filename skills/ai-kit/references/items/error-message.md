# ErrorMessage

ErrorMessage renders a failed assistant turn with an optional live retry countdown, a retry button, and a warning variant for usage limits.

- Page: https://sinups.github.io/ai-kit/docs/error-message
- Group: Messages
- Import: `import { ErrorMessage } from "@sinups/ai-kit";`

### When to use

- A failed assistant turn, in place of the answer
- Rate limits and usage limits with an automatic retry countdown or a known reset time

### When not to use

- One tool call that failed – use `ToolResultNotice`
- A tool server that went away – use `ToolUnavailableNotice`
- A form field error – use the field's own `error`

### Usage

```tsx
import { ErrorMessage } from "@sinups/ai-kit";

export function Example() {
  return (
    <ErrorMessage
      title="API overloaded"
      message="The provider is temporarily overloaded."
      retry={{ attempt: 2, maxAttempts: 10, retryAt: nextRetryAt }}
      onRetry={retryNow}
    />
  );
}
```

### Notes

Render a failed assistant turn. retry shows a live countdown to the next automatic attempt, onRetry adds a button to retry right away, and variant="warning" with resetsAt fits usage limits that lift at a known time. Inside a transcript the button follows the `onRetry` of `AgentChat` and `MessageList`, which replays the last turn, so only the error of the last answer gets one; an error part decides for itself with `retryable: true` or `false`.

### Examples

#### Basic

```tsx
<ErrorMessage
  title="Request failed"
  message="Network error: failed to fetch (status 502 Bad Gateway)"
/>
```

#### Retry countdown

```tsx
<ErrorMessage
  title="API overloaded"
  message="The provider is temporarily overloaded."
  retry={{ attempt: 2, maxAttempts: 10, retryAt: Date.now() + 8000 }}
  onRetry={retryNow}
/>
```

#### Usage limit

```tsx
<ErrorMessage
  variant="warning"
  title="Usage limit reached"
  message="You have used all requests available on your plan."
  resetsAt={Date.now() + 45 * 60 * 1000}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| title | `string` |  | Card title, `labels.title` by default |
| message (required) | `string` |  | Error details shown under the title |
| variant | `'error' \| 'warning'` | `'error'` | Visual tone: `error` for failures, `warning` for rate limits and transient problems |
| retry | `ErrorMessageRetry` |  | Automatic retry schedule, renders a live countdown |
| resetsAt | `number \| Date` |  | When a usage limit resets; rendered as a local time |
| collapsible | `boolean` | `false` | Collapses a message longer than 6 lines or 600 characters behind "Show more", `false` by default |
| onRetry | `() => void` |  | Renders a retry button |
| fullWidth | `boolean` | `false` | Stretches the card to the width of its container, `false` by default |
| layout | `'card' \| 'row'` | `'card'` | `row` drops the title and puts a status mark, the message and the retry button on one line, for an error inside a card that already names it; `card` by default |
| labels | `Partial<ErrorMessageLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |

### Keyboard

- Enter / Space: On Retry: calls `onRetry`; on Show more: expands or collapses the message

### Accessibility

- The title states the failure in text (`Something went wrong` by default), so it is not carried by color
- The countdown is not read every second; a hidden polite region announces only when the next attempt starts
- The Show more toggle has `aria-expanded`

### Motion

- No motion of its own

### Responsive behavior

- With `collapsible`, a message over 6 lines or 600 characters is cut behind Show more and long tokens break
- `resetsAt` is shown in the local time format; an invalid date is left out instead of breaking the card
- In the Modern look the card drops its 1px border for a hairline edge in the danger tint, a 5% danger fill, 12px × 14px padding and a 28px Retry; the row layout inside tool cards is unchanged
- On touch screens Retry keeps a 40px target
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "error", title?, message, retryable? }` or pass `error` to `AgentChat` – don't render the card yourself
- By default only the error of the last answer gets a Retry button; `retryable` overrides that per part
- `retry.retryAt` is a timestamp or `Date`, not a number of seconds; use `variant="warning"` for limits
