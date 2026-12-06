# AgentCommentThread

Use AgentCommentThread for one conversation pinned to a place – a selected sentence, a table cell, a line of code – where people write and an assistant answers.

- Page: https://sinups.github.io/ai-kit/docs/agent-comment-thread
- Group: Chat
- Import: `import { AgentCommentThread } from "@sinups/ai-kit";`

### When to use

- One conversation attached to a selection, a table cell, a design layer or a line of code
- Showing what an assistant did after someone asked for a change – one status line, details one click away
- Asking an assistant in place with @mentions and /commands instead of opening a chat

### When not to use

- A feed of many comments with filters and resolve – use `CommentsPanel`
- A chat with an agent – use `AgentChat` or `MessageList` with `InputBar`
- Messages between agents – use `AgentMessage`
- The full record of a tool run with input and output – use `ToolCallCard`

### Usage

```tsx
"use client";

import { useState } from "react";
import { AgentCommentThread, type CommentAuthor, type ThreadMessage } from "@sinups/ai-kit";

const atlas: CommentAuthor = { id: "atlas", name: "Atlas", agent: true, color: "blue" };
const me: CommentAuthor = { id: "sofia", name: "Sofia Marin" };

export function SelectionComment({ initial, ask }: { initial: ThreadMessage[]; ask: (text: string) => Promise<ThreadMessage> }) {
  const [messages, setMessages] = useState(initial);

  return (
    <AgentCommentThread
      messages={messages}
      assistant={atlas}
      onClose={() => {}}
      onReply={async (text) => {
        const id = crypto.randomUUID();
        setMessages((m) => [...m, { id, author: me, createdAt: Date.now(), text }]);
        if (!text.includes("@Atlas")) return;
        setMessages((m) => [...m, { id: id + "-a", author: atlas, pending: true }]);
        const answer = await ask(text);
        setMessages((m) => m.map((x) => (x.id === id + "-a" ? answer : x)));
      }}
    />
  );
}
```

### Data model

```tsx
type CommentDate = number | Date | string;   // ms, Date or ISO text

interface CommentAuthor {
  id?: string;           // stable id, used to tell your own comments from others
  name: string;          // shown and used for @mentions
  displayName?: string;  // shown instead of name
  avatar?: string;       // image of a person, 20px round; initials without one
  agent?: boolean;       // an assistant: AgentAvatar before the name
  color?: MantineColor;  // colour of the agent mark
  icon?: string;         // emoji or short text of the agent mark
}

interface CommentReport {          // what the assistant did
  status: "running" | "success" | "error";
  label: string;                   // "Edit completed"
  details?: string[];              // lines shown when the status line is opened
}

interface ThreadMessage {
  id: string;
  author: CommentAuthor;
  createdAt?: CommentDate;
  text?: string;          // "/edit Rename …" → command chip; "@Atlas" → mention
  markdown?: boolean;     // render text with Markdown
  report?: CommentReport;
  pending?: boolean;      // the assistant is answering: shows "Thinking…"
}

interface AgentCommentThreadLabels {
  title: string;                                   // "Comment"
  count: (count: number) => string;                // "2 messages"
  placeholder: (assistant?: string) => string;     // "Reply, or ask @Atlas…"
  thinking: string;                                // "Thinking…"
  showDetails: (label: string) => string;          // "Show details: Edit completed"
  emptyTitle: string;                              // "No messages yet"
  emptyDescription: string;
  announceMessage: (name: string, agent: boolean) => string; // "Atlas replied"
  announceThinking: (name: string) => string;      // "Atlas is thinking"
  field: string;                                   // "Reply" – name of the field
  send: string;                                    // "Send reply"
  sendFailed: string;                              // line when onReply rejects
  close: string;                                   // "Close comment"
  loading: string;                                 // "Loading the thread"
  retry: string;                                   // "Retry" – button of the load error
}
```

### Notes

Use AgentCommentThread for one conversation pinned to a place – a selected sentence, a table cell, a line of code – where people write and an assistant answers. Pass the messages in the order they were written in `messages`; each `ThreadMessage` has a stable `id`, an `author` (`CommentAuthor`: `name`, optional `avatar` for people, `agent: true` with `color`/`icon` for the assistant) and `createdAt`. `text` is plain text: a leading `/command` shows as a `CommandChip` and `@Name` as a mention; set `markdown: true` to render an assistant answer with `Markdown`. What the assistant did goes into `report` (`{ status: 'running' | 'success' | 'error', label, details? }`): one status line with a `StatusMark`, and when `details` are given the line is a button that folds them open (`openReportIds` / `defaultOpenReportIds` / `onOpenReportIdsChange`). While the assistant is still answering, add its message with `pending: true` – the line reads Thinking… – and replace it with the answer when it arrives; the arrival is announced. `onReply(text)` shows the reply field (Enter sends, Shift+Enter breaks the line) and receives the trimmed text; the component never adds messages itself, so append them in your state. If `onReply` returns a promise that rejects, the text goes back into the field with a short error line. The draft can be controlled with `draft` / `onDraftChange`. `assistant` puts its name into the placeholder (`Reply, or ask @Atlas…`); `composer` replaces the built-in field, for example with `InputBar` and its `completions` for @mention suggestions. `onClose` shows a close button. `loading`, `error` with `onRetry` and an empty `messages` have their own states. Times are compact and relative to `now` (`3min ago`, `2h ago`; now by default) and can be formatted with `formatTime`; `titleOrder` sets the heading level of the title (h3 by default); `labels` change every word; `withSurface={false}` drops the card inside a popover that already has one.

### Examples

#### Failed, running, markdown and thinking

```tsx
<AgentCommentThread
  title="Docs review"
  assistant={atlas}
  defaultOpenReportIds={["w2"]}
  onReply={reply}
  messages={[
    { id: "w1", author: lena, createdAt: t1, text: "@Atlas the links in the docs sidebar are broken." },
    { id: "w3", author: atlas, createdAt: t2, markdown: true, text: "Changelog fixed:\n\n- **3** entries renamed" },
    { id: "w4", author: atlas, createdAt: t3, report: { status: "running", label: "Checking 48 links…" } },
    {
      id: "w2",
      author: atlas,
      createdAt: t4,
      text: "I could not change the sidebar.",
      report: { status: "error", label: "Edit failed", details: ["The docs sidebar is read-only for assistants"] },
    },
    { id: "w5", author: atlas, pending: true },
  ]}
/>
```

#### Loading, error and empty

```tsx
<AgentCommentThread messages={[]} loading />
<AgentCommentThread messages={[]} error="The thread could not be loaded." onRetry={reload} />
<AgentCommentThread messages={[]} assistant={atlas} onReply={reply} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| messages (required) | `ThreadMessage[]` |  | Messages in the order they were written: `{ id, author, createdAt?, text?, markdown?, report?, pending? }` |
| title | `React.ReactNode` |  | Title of the card, `labels.title` (`Comment`) by default |
| titleOrder | `2 \| 3 \| 4 \| 5 \| 6` | `3` | Heading level of the title, `3` (`h3`) by default |
| onClose | `() => void` |  | Shows a close button in the header |
| onReply | `(text: string) => void \| Promise<unknown>` |  | Shows the reply field; called with the trimmed text on Enter or Send. A rejected promise puts the text back and shows `labels.sendFailed` |
| draft | `string` |  | Text of the reply field when controlled |
| defaultDraft | `string` |  | Text of the reply field when uncontrolled |
| onDraftChange | `(draft: string) => void` |  | Called on every change of the reply field and with `''` after a send |
| assistant | `CommentAuthor` |  | Assistant people can ask; its name goes into the placeholder, `Reply, or ask @Atlas…` |
| openReportIds | `string[]` |  | Ids of messages whose report details are open, when controlled |
| defaultOpenReportIds | `string[]` |  | Ids of messages whose report details are open at first |
| onOpenReportIdsChange | `(ids: string[]) => void` |  | Called when a report is opened or closed, with every open id |
| loading | `boolean` | `false` | Shows placeholders while the thread loads |
| error | `string` |  | Message shown instead of the messages when the thread failed to load |
| onRetry | `() => void` |  | Adds Retry to `error` |
| composer | `React.ReactNode` |  | Replaces the built-in reply field, for example with `InputBar` and its `completions` for @mentions |
| withSurface | `boolean` | `true` | Draws the card around the thread; turn it off inside a host surface such as a popover, `true` by default |
| now | `CommentDate` |  | Moment the relative times count from, now by default |
| formatTime | `(date: Date, now: Date) => string` | `defaultFormatCommentTime` | Formats the time of a message, compact relative (`3min ago`) by default |
| labels | `Partial<AgentCommentThreadLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the close button, the status lines that have details and the reply field
- Enter / Space: On a status line: folds its details open or closed
- Enter: In the reply field: sends the reply
- Shift / Enter: In the reply field: starts a new line

### Accessibility

- The thread is a `section` named by its title; the messages are an ordered list; every time is a `time` element with the full date in `title`
- A status line with details is a button with `aria-expanded` and `aria-controls`; closed details are `inert` and hidden from screen readers. Closed, its name is `Show details: Edit completed`
- New messages are announced once in a polite live region – `Atlas is thinking`, then `Atlas replied` – instead of making the whole list live
- The reply field is named by `labels.field`; a failed send shows an `alert` line and keeps the text; Send returns focus to the field, so a click on Send does not drop focus to the page
- Times, counts, details and placeholders use `--ae-fg-muted` and keep 4.5:1 in both looks and schemes (affectUI draws times at 27%)
- Forced colours draw the card with a real border

### Motion

- A message that arrives after the thread is shown comes in from 4px below in 260ms on `--ae-ease`; the messages already there do not move
- Opening details unfolds their height (`Unfold`, 380ms) while the chevron turns in 260ms and the lines come in one after another, 30ms apart
- Thinking… shimmers (`TextShimmer`) and a running report turns a `Spinner` – one moving thing per message
- When a message arrives while the list is scrolled to the end, it scrolls to the new message smoothly; the first scroll is instant
- Reduced motion: messages and details appear at once, the shimmer and the spinner stand still

### Responsive behavior

- Fills its container up to `--ae-comment-thread-max-width` (420px); the messages scroll inside after `--ae-comment-thread-body-max-height` (320px)
- In Modern a card with messages keeps a fixed height (`--ae-comment-thread-height`, 381px as in affectUI): the messages scroll inside and the field stays at the bottom, so the card does not jump when an answer arrives; loading, error and empty keep their own height
- The 28px indent under the name stays down to 360px screens; only a container narrower than 260px lines the text, details and status lines up with the avatar
- Long names end in … with the full name on hover; long words and links wrap
- Touch screens get 40px status lines, close and send buttons, and the field takes the kit's touch text size (`--ae-font-size-md`) as every other kit field

### Notes for AI

- The component does not add messages: append the reply in `onReply` and, when the assistant is asked, add its message with `pending: true` and replace it with the answer when your request returns – do not fake it with timers
- Put what the assistant did into `report` (`status`, `label`, `details`), not into `text`: the status line is the summary and the details fold away
- A command is only recognised at the start of `text` (`/edit …`); mentions are `@Name` anywhere. Set `markdown: true` only for answers that are Markdown
- Give `author.agent: true` to the assistant so it gets `AgentAvatar`; give people `avatar` or let them get initials
- Pass `now` when you render on the server or in tests so relative times do not differ between renders
- For @mention suggestions while typing pass `<InputBar completions={…} />` as `composer`; the built-in field has none
- Restyle through the `--ae-comment-*` and `--ae-comment-thread-*` tokens rather than class overrides
