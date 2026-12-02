# FeedbackForm

FeedbackForm collects reasons and a comment for a thumbs down on an AI answer and shows a thank-you note after sending.

- Page: https://sinups.github.io/ai-kit/docs/feedback-form
- Group: Messages
- Import: `import { FeedbackForm } from "@sinups/ai-kit";`

### When to use

- Collecting reasons and a comment after a negative rating
- A thank-you note after a positive rating

### When not to use

- Inside `MessageList` – `MessageActions` opens it after a thumbs down
- A general survey or settings form – build it with Mantine inputs

### Usage

```tsx
import { FeedbackForm } from "@sinups/ai-kit";

export function Example() {
  return (
    <FeedbackForm
      value="down"
      onSubmit={({ reasons, comment }) => api.sendFeedback(messageId, "down", { reasons, comment })}
      onSkip={() => api.sendFeedback(messageId, "down")}
    />
  );
}
```

### Notes

Collect details for a rating. For `down` the form offers reason chips (Inaccurate, Not helpful, Too slow, Unsafe, Other by default) and a comment, and shows a thank-you note once `onSubmit` resolves; `up` renders only the note. `MessageActions` opens it after a thumbs down.

### Examples

#### Thumbs down and up

```tsx
<>
  <FeedbackForm value="down" onSubmit={sendDetails} onSkip={skip} />
  <FeedbackForm value="up" />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `MessageFeedbackValue` |  | Rating the form belongs to: `up` renders only the thank-you note, `down` renders reasons and a comment |
| onSubmit | `(details: FeedbackDetails) => void \| Promise<void>` |  | Sends the negative feedback details; the form shows the thank-you note once the promise resolves |
| onSkip | `() => void \| Promise<void>` |  | Adds a skip button that sends the rating without details |
| reasons | `FeedbackReason[]` | `DEFAULT_FEEDBACK_REASONS` | Reasons rendered as chips, `Inaccurate`, `Not helpful`, `Too slow`, `Unsafe`, `Other` by default |
| submitted | `boolean` | `false` | Renders the thank-you note, for feedback that was already sent |
| labels | `Partial<FeedbackFormLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Space: On a reason chip: toggles it
- Mod / Enter: In the comment: sends the feedback
- Enter / Space: On Skip or Send: activates it

### Accessibility

- Reasons are Mantine chips – checkbox inputs – so their checked state is announced
- The comment is named by `labels.commentLabel`
- The thank-you note is a `role="status"` region; send errors show in an alert

### Motion

- No motion of its own

### Responsive behavior

- Reason chips wrap; the form fits the 300px popover `MessageActions` opens
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `value="up"` renders only the thank-you note
- Send stays disabled until a reason is picked or a comment is typed; `onSubmit` gets `{ reasons, comment }`
- Without `onSkip` there is no Skip button
