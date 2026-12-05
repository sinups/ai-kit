# FeedbackForm

FeedbackForm collects reasons and a comment for a thumbs down on an AI answer and shows a thank-you note after sending.

- Page: https://sinups.github.io/ai-kit/docs/feedback-form
- Group: Messages
- Import: `import { FeedbackForm } from "@sinups/ai-kit";`

### When to use

- Collecting reasons and a comment after a negative rating
- A thank-you note after a positive rating

### When not to use

- Under a chat message – `MessageActions` unfolds its own inline feedback row after a thumbs down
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

Collect details for a rating. For `down` the form offers reason chips (Inaccurate, Not helpful, Too slow, Unsafe, Other by default) and a comment, and shows a thank-you note once `onSubmit` resolves; `up` renders only the note. A standalone form; `MessageActions` has its own inline feedback row. In the Modern look the reasons are quiet 28px pills with a thin ring that tint under the pointer, and a picked reason is a light fill without a check mark; Skip and Send are 28px, and Skip is a raised secondary button with a hairline ring (a quiet text button in the Default look). On touch screens every reason is at least 40px high. Once the details are sent, focus moves to the thank-you note so keyboard and screen reader users hear the result; `submitted` shows the note without moving focus.

### Examples

#### Thumbs down and up

```tsx
<>
  <FeedbackForm value="down" onSubmit={sendDetails} onSkip={skip} />
  <FeedbackForm value="up" />
</>
```

#### Failed send and already sent

```tsx
<FeedbackForm value="down" onSubmit={sendThatFails} onSkip={skip} />
<FeedbackForm value="down" submitted />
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
- Mod / Enter: In the comment: sends the feedback; a comment of only spaces without a reason is not sent
- Enter / Space: On Skip or Send: activates it

### Accessibility

- Reasons are Mantine chips – checkbox inputs – so their checked state is announced
- The comment is named by `labels.commentLabel`
- The thank-you note is a `role="status"` region and takes focus after a send or skip, so focus does not drop to the page; send errors show in an alert

### Motion

- No motion in the Default look
- In the Modern look a reason pill fades its fill and text over 140 ms on the kit curve when it is hovered or picked; with `prefers-reduced-motion` the change is instant

### Responsive behavior

- Reason chips wrap; the form fits a 300px popover or panel
- On touch screens each reason is at least 40px high
- In the Modern look reasons are 28px pills with a hairline ring and muted 13px labels that take the hover tint and the primary text color under the pointer; a picked reason is a 6% fill in the primary text color without a check mark; Skip and Send are 28px and Skip is a raised secondary button with a hairline ring (new tokens `--ae-feedback-form-skip-*`)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `value="up"` renders only the thank-you note
- Send stays disabled until a reason is picked or a comment is typed; `onSubmit` gets `{ reasons, comment }`
- Without `onSkip` there is no Skip button
