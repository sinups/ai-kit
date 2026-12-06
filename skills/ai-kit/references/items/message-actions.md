# MessageActions

MessageActions adds copy, edit, retry, rewind, branch and feedback actions under chat messages, built into MessageList through messageActions.

- Page: https://sinups.github.io/ai-kit/docs/message-actions
- Group: Messages
- Import: `import { MessageActions } from "@sinups/ai-kit";`

### When to use

- Copy, edit, retry, rewind, branch and rating under chat messages
- Switching between regenerated versions of an answer
- A custom message renderer that needs the same toolbar

### When not to use

- Actions on a tool call – use the tool's own controls or `ToolApprovalFooter`
- Inside `MessageList` – pass `messageActions` instead of rendering it yourself
- One extra button in the bar – use `MessageActionButton` through `actions`
- A rating outside a message, such as a survey or a review score – use Mantine `Rating` or a form

### Usage

```tsx
import { IconVolume } from "@tabler/icons-react";
import {
  MessageActionButton,
  MessageActions,
  MessageList,
  type ChatMessage,
  type ChatStatus,
  type FeedbackDetails,
  type MessageFeedbackValue,
  type MessageListActions,
} from "@sinups/ai-kit";

declare function speak(text: string): void;

type ChatApi = {
  resend: (messageId: string, text: string) => Promise<void>;
  regenerate: (messageId: string) => Promise<void>;
  branch: (messageId: string) => Promise<void>;
  sendFeedback: (
    messageId: string,
    value: MessageFeedbackValue,
    details?: FeedbackDetails
  ) => Promise<void>;
};

export function Chat({
  messages,
  status,
  api,
  openRewind,
}: {
  messages: ChatMessage[];
  status: ChatStatus;
  api: ChatApi;
  openRewind: (messageId: string) => void;
}) {
  const messageActions: MessageListActions = {
    onEdit: api.resend,
    onRetry: api.regenerate,
    onRewind: openRewind,
    onBranch: api.branch,
    onFeedback: api.sendFeedback,
  };
  return <MessageList messages={messages} status={status} messageActions={messageActions} />;
}

export function AnswerActions({ text, api }: { text: string; api: ChatApi }) {
  return (
    <MessageActions
      messageRole="assistant"
      text={text}
      visibility="always"
      onRetry={() => api.regenerate("a1")}
      onFeedback={(value, details) => api.sendFeedback("a1", value, details)}
      feedbackReasons={[
        { value: "inaccurate", label: "Not accurate" },
        { value: "too-long", label: "Too long" },
        { value: "ignored", label: "Didn't follow instructions" },
        { value: "other", label: "Other" },
      ]}
      actions={
        <MessageActionButton
          label="Read aloud"
          icon={<IconVolume size={16} stroke={1.5} />}
          solidIcon={<IconVolume size={14} stroke={2.25} />}
          onClick={() => speak(text)}
        />
      }
    />
  );
}
```

### Notes

Add a toolbar under chat messages: copy for every message, edit and rewind for user messages, retry, branch and thumbs up or down for assistant messages. Pass `messageActions` to `MessageList` to get it on every message: edit swaps the message for `EditMessageComposer`, and actions are off while the turn is streaming. A thumbs down unfolds a feedback row under the bar, inside the message: reasons as quiet buttons, Send on the same line, a text field only for Other. From two `versions` a `‹ 2 / 3 ›` switcher unfolds next to Retry. A promise returned from Retry, Rewind or Branch keeps its button busy, and a rejection shows its message as one line under the bar. With `visibility="hover"` (default) the toolbar lights up on hover and focus of the toolbar or of an ancestor with `data-message-actions-host`; touch devices always see it. `defaultFeedbackOpen` starts with the thumbs down picked and the row open, and `defaultFeedbackReason` picks a reason in it, for a demo or a restored draft: nothing is reported until Send or close. `actions` adds your buttons after the built-in ones, for example Read aloud, and `MessageActionButton` (`label`, `icon`, `solidIcon`, `onClick`, `active`, `expanded`, `controls`, `loading`, `busy`, `disabled`) gives them the same size, tooltip and `aria-pressed`; the Modern look draws the toolbar with solid 14px glyphs (filled copy, thumbs and pencil, heavier arrows), and `solidIcon` is the glyph of your button there; in `MessageList` pass them through `messageActions.actions(messageId, role)`.

### Examples

#### Answer card rated down, solid icons in Modern

```tsx
const [rating, setRating] = useState<MessageFeedbackValue | null>("down");
const [speaking, setSpeaking] = useState(false);
const toggleSpeech = () => {
  if (speaking) {
    speechSynthesis.cancel();
    setSpeaking(false);
    return;
  }
  const utterance = new SpeechSynthesisUtterance(answer);
  utterance.onend = () => setSpeaking(false);
  speechSynthesis.speak(utterance);
  setSpeaking(true);
};

<Paper withBorder radius="lg" p="sm" data-message-actions-host>
  <UserMessage message={question} />
  <Group gap={6} mt="sm" wrap="nowrap">
    <ColorSwatch color="var(--mantine-color-orange-6)" size={8} radius="xs" withShadow={false} />
    <Text size="xs" c="dimmed">Sonnet 5.5</Text>
  </Group>
  <Text size="sm" mt={4}>{answer}</Text>
  <Divider my="xs" mx="calc(var(--mantine-spacing-sm) * -1)" />
  <MessageActions
    messageRole="assistant"
    text={answer}
    visibility="always"
    onRetry={retry}
    feedback={rating}
    onFeedback={async (value, details) => {
      await sendFeedback(value, details);
      setRating(value);
    }}
    feedbackReasons={[
      { value: "inaccurate", label: "Not accurate" },
      { value: "too-long", label: "Too long" },
      { value: "ignored", label: "Didn't follow instructions" },
      { value: "other", label: "Other" },
    ]}
    actions={
      <MessageActionButton
        label={speaking ? "Stop reading" : "Read aloud"}
        active={speaking}
        icon={<IconVolume size={16} stroke={1.5} />}
        solidIcon={<IconVolume size={14} stroke={2.25} />}
        onClick={toggleSpeech}
      />
    }
  />
</Paper>
```

#### Toolbar

```tsx
<>
  <MessageActions messageRole="user" align="end" text={text} timestamp="10:42 AM" onEdit={edit} onRewind={rewind} />
  <MessageActions
    messageRole="assistant"
    text={answer}
    versions={versions}
    version={version}
    onVersionChange={setVersion}
    onRetry={retry}
    onBranch={branch}
    onFeedback={sendFeedback}
  />
</>
```

#### States

```tsx
<>
  <MessageActions messageRole="assistant" text={answer} onRetry={retry} onFeedback={rate} />
  <MessageActions
    messageRole="assistant"
    text={answer}
    feedback="up"
    versions={3}
    version={1}
    onRetry={retry}
    onFeedback={rate}
    actions={<MessageActionButton label="Pin" icon={<IconPin size={16} />} onClick={pin} />}
  />
  <MessageActions messageRole="assistant" text={answer} onRetry={() => regenerate()} onFeedback={rate} />
  <MessageActions messageRole="assistant" text={answer} disabled onRetry={retry} onFeedback={rate} />
</>
```

#### Feedback row

```tsx
<MessageActions
  messageRole="assistant"
  text={answer}
  onFeedback={(value, details) => api.sendFeedback(messageId, value, details)}
/>
```

#### Errors

```tsx
<MessageActions
  messageRole="assistant"
  text={answer}
  onRetry={() => regenerate()}
  onBranch={() => branchFrom(messageId)}
  onFeedback={(value, details) => api.sendFeedback(messageId, value, details)}
/>
```

#### Long and narrow

```tsx
<div style={{ width: 360 }}>
  <MessageActions messageRole="user" align="end" text={text} timestamp="Yesterday at 10:42 AM, edited" onEdit={edit} onRewind={rewind} />
  <MessageActions
    messageRole="assistant"
    text={answer}
    versions={12}
    version={11}
    onRetry={retry}
    onBranch={branch}
    onFeedback={rate}
    feedbackReasons={[
      { value: "ignored", label: "Ignored the instructions I gave in the system prompt" },
      { value: "outdated", label: "Used an outdated API" },
      { value: "other", label: "Other" },
    ]}
  />
</div>
```

#### Empty

```tsx
<>
  <MessageActions messageRole="assistant" />
  <MessageActions messageRole="assistant" text={answer} />
</>
```

#### In MessageList

```tsx
<>
  <MessageList messages={messages} status="ready" messageActions={actions} commands={commands} />
  <RewindDialog opened={rewindTarget !== null} onClose={closeRewind} messages={messages} defaultMessageId={rewindTarget} onRewind={rewind} />
</>
```

#### Narrow widget

```tsx
<div style={{ width: 360, height: 520 }}>
  <MessageList messages={messages} status="ready" messageActions={actions} commands={commands} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| messageRole (required) | `'user' \| 'assistant'` |  | Author of the message: user messages get edit and rewind, assistant messages get retry, feedback and branch |
| text | `string` |  | Text copied by the copy action, the action is hidden when empty |
| timestamp | `string` |  | Time label rendered before the actions |
| onEdit | `() => void` |  | Opens inline editing of a user message |
| onRetry | `() => void \| Promise<void>` |  | Regenerates an assistant message; the arrow keeps turning until the promise settles |
| onRewind | `() => void \| Promise<void>` |  | Returns the conversation to this message |
| onBranch | `() => void \| Promise<void>` |  | Starts a new branch from this message |
| onFeedback | `(value: MessageFeedbackValue, details?: FeedbackDetails) => void \| Promise<void>` |  | Rates an assistant message, adds the thumbs up and thumbs down buttons |
| feedback | `MessageFeedbackValue \| null` |  | Controlled rating of the shown version; uncontrolled, each version keeps its own rating and a new one starts without |
| feedbackReasons | `FeedbackReason[]` |  | Reasons offered after a thumbs down |
| defaultFeedbackOpen | `boolean` | `false` | Starts with the thumbs down picked and the feedback row open, for a demo or a restored draft; nothing is reported until Send or close, `false` by default |
| defaultFeedbackReason | `string` |  | Reason picked in the row that `defaultFeedbackOpen` opens, a `value` of `feedbackReasons`; ignored without `defaultFeedbackOpen` or when no reason has that value |
| versions | `number` | `1` | Number of versions of an assistant message, rounded down; from two on a `‹ 2 / 3 ›` switcher unfolds next to retry, or in its place without `onRetry` |
| version | `number` |  | Controlled version, 0-based and capped at the newest; uncontrolled, the switcher jumps to each new version |
| onVersionChange | `(version: number) => void` |  | Called with the version picked in the switcher |
| disabled | `boolean` | `false` | Disables every action except copy, for example while the agent is responding |
| visibility | `'hover' \| 'always'` | `'hover'` | `hover` reveals the actions on hover and focus of the toolbar or of an ancestor with `data-message-actions-host`, touch devices always see them; `always` keeps them visible, `hover` by default |
| align | `'start' \| 'end'` | `'start'` | Horizontal placement of the actions, `start` by default |
| actions | `React.ReactNode` |  | Host buttons after the built-in actions, usually `MessageActionButton`s |
| labels | `Partial<MessageActionsLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves into the toolbar and out of it; the toolbar is one stop that returns to the last focused action
- ← / →: Moves the focus to the previous or next action, wrapping around
- Home / End: Moves the focus to the first or last action
- Enter / Space: Activates the focused action; on a reason, picks it
- Enter: In the Other field: sends the feedback
- Escape: In the feedback row: folds it away, keeps the plain thumbs down and gives the focus back to Bad response

### Accessibility

- A `role="toolbar"` named by `labels.toolbar`; every icon button has an `aria-label` and a tooltip that also shows on keyboard focus
- Thumbs up and down carry `aria-pressed`; in Default the picked one switches to a filled icon, in Modern every icon is solid and the picked one stands on a filled square with an edge, so the rating is not only a color
- Bad response carries `aria-expanded` and `aria-controls`; the feedback row is a `role="group"` named by its question, and while folded it is `inert` and hidden
- The focus stays on Send while the feedback is sent and goes back to Bad response when the row folds away
- A polite live region announces Copied, Marked as bad response, Regenerating, the version, every thanks and every error
- Retry keeps its arrow turning with `aria-busy`; Rewind and Branch show a loader; while one runs the others are off
- Error lines and the Thanks! label reach 4.5:1 in light and dark

### Motion

- With `visibility="hover"` the toolbar sits at 60% opacity and fades to full over 240ms on hover or focus
- Buttons change their background in 150ms, as every kit control does, and their icon shrinks to 90% in 160ms while pressed
- The copy icon blurs into a check in 200–300ms; in the Modern look the check is green
- Retry turns its arrow once per press in 640ms and keeps turning, 900ms a turn, while the new answer is written
- A vote pops the thumb in 420ms; a rating that was already there does not move
- The version switcher unfolds sideways in 420ms and fades in over 320ms; a new number fades in over 300ms
- The feedback row unfolds downward in 420ms and fades in over 320ms; the Other field unfolds in 360ms and folds away after thanks
- Everything runs on the kit curve; with reduced motion nothing moves or turns, colors still change

### Responsive behavior

- The buttons wrap to a second row when the message is too narrow, for example five actions with the version switcher at 360px
- Reasons wrap; Send stays on their line while it fits and takes its own row below 20rem
- `align="end"` puts the toolbar under a right-aligned user bubble
- On touch screens the toolbar is always fully visible, icon buttons are 38px, reasons, Send and the Other field 40px, and the close button answers in a 40px area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Each action renders only when its callback is set; `onEdit`, `onRewind` show for user messages, `onRetry`, `onBranch`, `onFeedback` for answers
- Return a promise from `onRetry`, `onRewind` or `onBranch` that settles when the work is done: the button stays busy until then, and a rejection shows its message under the bar
- `onFeedback("up")` is called at once; a thumbs down opens the row and calls `onFeedback("down", { reasons, comment })` on Send, or `onFeedback("down")` once when the row is closed without sending
- Pass `feedback` to control the rating of the shown version; uncontrolled, each version keeps its own rating and a new version starts without one
- Pass `versions` and, if you keep it, `version` with `onVersionChange`; the switcher shows from two versions on, also without `onRetry`. `versions` is rounded down and `version` is kept between 0 and the newest, so a stale index never shows `0 / 3`
- With `visibility="hover"` put `data-message-actions-host` on the message element so hovering the message lights the toolbar
- `defaultFeedbackOpen` and `defaultFeedbackReason` only set the first render and only for an answer with `onFeedback`; closing that row still sends a plain `onFeedback("down")`, so do not use them to show a past rating – pass `feedback` for that
- Give every host button in `actions` both `icon` (16px outline, stroke 1.5) and `solidIcon` (14px, filled or stroke 2.25), so it matches the built-in actions in Modern; without `solidIcon` the outline icon shows in both looks
- To show a rating that was given earlier (thumbs down picked, row closed) pass `feedback="down"` and update it from `onFeedback`; `defaultFeedbackOpen` is only for a demo or a restored draft with the row open
- There is no built-in Read aloud or model label: add Read aloud as a `MessageActionButton` in `actions` (with `active` while it speaks) and render the model name above the answer yourself
