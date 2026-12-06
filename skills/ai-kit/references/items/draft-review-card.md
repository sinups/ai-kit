# DraftReviewCard

Use DraftReviewCard when an agent has written something that goes out to people – an email, a chat reply, a ticket comment – and a person approves it first.

- Page: https://sinups.github.io/ai-kit/docs/draft-review-card
- Group: Messages
- Import: `import { DraftReviewCard } from "@sinups/ai-kit";`

### When to use

- Human-in-the-loop flows where an agent drafts an outgoing message and a person approves it – renewals, reminders, follow-ups, replies to customers
- Queues of pending outreach: one card per record in a `Stack`, each with its own Send and Undo
- Replies an agent wants to post in a chat or a ticket, where the person may switch the recipient or the tone before it goes

### When not to use

- Writing a long message from scratch – give the person a full editor or the `InputBar` composer
- Messages that go out without review – a line in the transcript (`ToolRowBase`, `ActionRow`) is enough
- An action of the agent with parameters, such as a tool call – use `ToolApprovalCard` or `ApprovalQueue`
- A plan the agent wants to follow – use `PlanApproval`
- A finished document or file the agent produced, with nothing to send – use `ArtifactCard`
- One suggested option among a few, without a text to send – use `RecommendationCard`

### Usage

```tsx
"use client";

import { DraftReviewCard, type DraftRecipient, type DraftTone } from "@sinups/ai-kit";

const contacts: DraftRecipient[] = [
  { id: "jonas", name: "Jonas Weber", address: "jonas@northwind.io" },
  { id: "lena", name: "Lena Hart", address: "lena@northwind.io" },
];

const tones: DraftTone[] = [
  {
    id: "friendly",
    label: "Friendly",
    body: (to) => `Hi ${to?.name.split(" ")[0]}, a heads-up that your Growth plan renews on October 9 for $8,900 a year. You can review the quote here:`,
  },
  { id: "short", label: "Short", body: (to) => `Hi ${to?.name.split(" ")[0]}, your plan renews on October 9 ($8,900/year). Quote:` },
  { id: "formal", label: "Formal", body: (to) => `Dear ${to?.name}, your Growth plan renews on October 9 at $8,900 per year. Please review the quote:` },
];

export function RenewalReview() {
  return (
    <DraftReviewCard
      title="SUB-1182"
      subtitle="Northwind Logistics"
      value="$8,900"
      badge={{ label: "Renews in 5 days", tone: "warning" }}
      recipients={contacts}
      tones={tones}
      attachment={{ name: "Renewal-quote.pdf" }}
      link={{ label: "Review quote", href: "/quotes/1182" }}
      author="Renewal agent"
      labels={{ send: "Send email" }}
      onSend={(draft) => api.sendEmail(draft)}
      onDiscard={() => api.discardDraft("SUB-1182")}
      onUndo={(phase) => (phase === "sent" ? api.cancelEmail("SUB-1182") : api.restoreDraft("SUB-1182"))}
    />
  );
}
```

### Data model

```tsx
type DraftReviewPhase = "draft" | "sending" | "sent" | "discarded";

interface DraftRecipient {
  id: string;
  name: string;          // "Jonas Weber"
  address?: string;      // email, channel or handle
  avatarUrl?: string;    // initials of name without one
}

interface DraftTone {
  id: string;
  label: string;         // "Friendly"
  body: string | ((recipient?: DraftRecipient) => string);
}

interface DraftAttachment { name: string; size?: number; href?: string }
interface DraftReviewLink { label: string; href: string }
interface DraftReviewBadge { label: string; tone?: "neutral" | "info" | "success" | "warning" | "danger" }

interface DraftReviewResult {  // what onSend gets
  body: string;
  recipient?: DraftRecipient;
  toneId?: string;             // undefined once edited by hand
  attachment?: DraftAttachment; // undefined when removed
  edited: boolean;
}

interface DraftReviewCardLabels {
  title: string;                          // "Draft for review" – name without a title
  to: string;                             // "To"
  recipient: string;                      // name of the recipient list
  tone: string;                           // name of the tone switch
  edit: string;                           // "Edit text"
  bodyLabel: string;                      // "Draft text" – name of the field
  removeAttachment: (name: string) => string; // "Remove Renewal-quote.pdf"
  attach: (name: string) => string;       // "Attach Renewal-quote.pdf"
  send: string;                           // "Send"
  sending: string;                        // "Sending"
  discard: string;                        // "Discard"
  undo: string;                           // "Undo"
  ready: string;                          // "Ready for review"
  sent: string;                           // "Sent"
  discarded: string;                      // "Discarded"
  sentTo: (name?: string) => string;      // "Sent to Lena Hart" – the name is bold
  discardedReceipt: string;               // "Draft discarded"
  restored: string;                       // announced after Undo
  sendShortcut: string;                   // "to send" after ⌘ Enter
  empty: string;                          // "The draft is empty"
  actionError: string;                    // when a callback rejects without a message
  loading: string;                        // announced while loading
}
```

### Notes

Use DraftReviewCard when an agent has written something that goes out to people – an email, a chat reply, a ticket comment – and a person approves it first. The header says what the draft is about: `title` (SUB-1182, it also names the card), `subtitle` (the account), `value` on the right ($8,900) and a `badge` – `{ label, tone }` with a status tone: neutral, info, success, warning or danger. Pass who it can go to in `recipients` (`DraftRecipient`: `id`, `name`, optional `address` and `avatarUrl`); the first is picked, more than one turns the To button into a menu with initials, and `recipientId` / `defaultRecipientId` / `onRecipientChange(id, recipient)` control it. Pass the text in `tones` (`DraftTone`: `id`, `label`, `body` – a string or a function of the picked recipient, so the greeting follows the recipient) and the card shows a tone switch; picking a tone replaces the text, `toneId` / `defaultToneId` / `onToneChange(id)` control it. Without tones give the text in `defaultBody`, or control it with `body` and `onBodyChange`. The text is edited in place: a click on it or the pencil turns it into a field at the same spot, Esc leaves; an edit by hand clears the picked tone (`onToneChange(null)`). `link` (`{ label, href }`) is added after the text and is not editable. `attachment` (`{ name, size?, href? }`) shows with a remove button and comes back with Attach; `attached` / `defaultAttached` / `onAttachedChange` control it. The footer shows `author` (the agent) and the status – Ready for review, Sent, Discarded – and Discard and Send. Send calls `onSend(result)` with `{ body, recipient, toneId, attachment, edited }`: return a promise and the card shows Sending until it settles; a rejection keeps the draft and writes the error in the footer. After Send or Discard (`onDiscard`) the draft folds into a one-line receipt – Sent to **Lena Hart** or Draft discarded – with Undo (`onUndo(phase)`; hide it with `withUndo={false}`). The phase is uncontrolled (`defaultPhase`) or controlled (`phase` – draft, sending, sent, discarded – with `onPhaseChange`); `onPhaseChange` reports `sending` when Send starts, then `sent`, or `draft` again when the send fails, so a host that mirrors it into `phase` follows the whole send. ⌘ Enter or Ctrl Enter sends from anywhere in the card (`withShortcut={false}` turns it and the hint off). `loading` shows placeholders while the agent writes, `error` with `onRetry` replaces the text with the error, an empty text disables Send; `editable={false}` locks the text, `disabled` every control, `withCard={false}` drops the surface inside a host card and `labels` change every word.

### Examples

#### Chat reply

```tsx
<DraftReviewCard
  title="Incident #2291"
  subtitle="Deploy failed on staging"
  badge={{ label: "Reply waiting", tone: "info" }}
  recipients={[
    { id: "eng", name: "#eng-deploys", address: "Slack" },
    { id: "mira", name: "Mira Chen", address: "@mira" },
  ]}
  tones={replyTones}
  author="On-call agent"
  labels={{ send: "Post reply", to: "In" }}
  onSend={(draft) => slack.post(draft.recipient!.id, draft.body)}
  onUndo={() => slack.deleteLast()}
/>
```

#### Edited by hand, attachment removed

```tsx
<DraftReviewCard
  {...renewal}
  defaultToneId={null}
  defaultBody={"Hi Jonas,\n\nquick one before Friday: your Growth plan renews on October 9."}
  defaultAttached={false}
  onSend={send}
/>
```

#### Sending

```tsx
<DraftReviewCard {...renewal} phase="sending" onSend={send} />
```

#### Sent and discarded

```tsx
<DraftReviewCard {...renewal} defaultRecipientId="lena" defaultPhase="sent" onUndo={cancelSend} />
<DraftReviewCard {...renewal} defaultPhase="discarded" onUndo={restoreDraft} />
```

#### Narrow

```tsx
<div style={{ width: 336 }}>
  <DraftReviewCard {...renewal} onSend={send} />
</div>
```

#### Loading, error and empty

```tsx
<DraftReviewCard title="SUB-1183" subtitle="Acme Corp" author="Renewal agent" loading />
<DraftReviewCard title="SUB-1184" subtitle="Globex" author="Renewal agent" error="The agent could not write this draft: the account has no billing contact." onRetry={regenerate} />
<DraftReviewCard title="SUB-1185" subtitle="Initech" recipients={[jonas]} defaultBody="" author="Renewal agent" onSend={send} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| title | `React.ReactNode` |  | What the draft is about, for example a record number `SUB-1182`; names the card |
| subtitle | `React.ReactNode` |  | Line under the title, for example the account `Northwind Logistics` |
| value | `React.ReactNode` |  | Value on the right of the header, for example `$8,900` |
| badge | `DraftReviewBadge` |  | Tag next to the title, for example `{ label: 'Renews in 5 days', tone: 'warning' }` |
| recipients | `DraftRecipient[]` | `[]` | People or places the draft can go to; the first is picked unless `defaultRecipientId` names another |
| recipientId | `string` |  | Id of the picked recipient when controlled; pair it with `onRecipientChange` |
| defaultRecipientId | `string` |  | Id of the picked recipient when uncontrolled, the first recipient by default |
| onRecipientChange | `(id: string, recipient: DraftRecipient) => void` |  | Called when another recipient is picked |
| tones | `DraftTone[]` | `[]` | Variants of the text, for example Friendly, Short and Formal; picking one replaces the text |
| toneId | `string \| null` |  | Id of the picked tone when controlled, `null` once the text was edited by hand; pair it with `onToneChange` |
| defaultToneId | `string \| null` |  | Id of the picked tone when uncontrolled, the first tone by default |
| onToneChange | `(id: string \| null) => void` |  | Called when a tone is picked, with `null` when an edit by hand leaves every tone |
| body | `string` |  | Text of the draft when controlled; pair it with `onBodyChange` |
| defaultBody | `string` |  | Text of the draft when uncontrolled, the text of the picked tone by default |
| onBodyChange | `(body: string) => void` |  | Called when the text changes by an edit, a tone or a recipient the tone text follows |
| link | `DraftReviewLink` |  | Link added after the text, outside the editable part |
| attachment | `DraftAttachment` |  | File that goes with the draft; it can be removed and added back |
| attached | `boolean` |  | Whether the attachment goes with the draft when controlled; pair it with `onAttachedChange` |
| defaultAttached | `boolean` | `true` | Whether the attachment goes with the draft when uncontrolled, `true` by default |
| onAttachedChange | `(attached: boolean) => void` |  | Called when the attachment is removed or added back |
| author | `React.ReactNode` |  | Who wrote the draft, shown in the footer, for example `Renewal agent` |
| phase | `DraftReviewPhase` |  | Phase when controlled; pair it with `onPhaseChange` |
| defaultPhase | `DraftReviewPhase` | `'draft'` | Phase when uncontrolled, `draft` by default |
| onPhaseChange | `(phase: DraftReviewPhase) => void` |  | Called when the draft moves to another phase: `sending` when Send starts, then `sent`, or `draft` again when it fails; `discarded` after Discard and `draft` after Undo |
| onSend | `(result: DraftReviewResult) => void \| Promise<void>` |  | Sends the draft; a returned promise keeps the card in `sending`, a rejection keeps the draft and shows the error |
| onDiscard | `() => void \| Promise<void>` |  | Throws the draft away; a rejection keeps the draft and shows the error |
| onUndo | `(phase: 'sent' \| 'discarded') => void \| Promise<void>` |  | Takes Send or Discard back from the receipt, with the phase being undone |
| withUndo | `boolean` | `true` | Shows Undo in the receipt, `true` by default |
| editable | `boolean` | `true` | Lets the text be edited in place, `true` by default |
| withShortcut | `boolean` | `true` | Sends with ⌘ Enter or Ctrl Enter anywhere in the card and shows the hint, `true` by default |
| loading | `boolean` | `false` | Shows placeholders while the agent writes the draft |
| error | `string` |  | Message shown instead of the text when the draft could not be written |
| onRetry | `() => void` |  | Adds Retry to `error` |
| disabled | `boolean` | `false` | Locks every control |
| withCard | `boolean` | `true` | Draws the card surface, `true` by default; turn it off inside a host card |
| labels | `Partial<DraftReviewCardLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the recipient, the attachment button, the tones, the pencil, Discard and Send; in the receipt to Undo
- Enter / Space: On the recipient opens the list; on the pencil turns the text into a field and focuses it; on a button runs it
- ← / →: Move between the tones
- ↑ / ↓: Move between recipients in the open list; Enter picks one
- ⌘ Enter / Ctrl Enter: Sends the draft from anywhere in the card, the text field included
- Esc: Leaves editing and returns focus to the pencil, or closes the recipient list

### Accessibility

- The card is a `section` named by `title`, or by `labels.title` without one; it is `aria-busy` while it loads or sends
- The recipient is a button that opens a menu of radio items (`menuitemradio`, `aria-checked` on the picked one, the check on the right of the row); the menu stays inside the card width; with one recipient it is plain text
- The tones are a `radiogroup` named by `labels.tone`; the pencil is a toggle with `aria-pressed`; the field is named by `labels.bodyLabel`. A click on the text also opens the field – a mouse shortcut for the pencil
- While Send runs the button keeps focus, reads Sending and is `aria-disabled`; the draft is `inert`. A failed send is announced with `role="alert"` next to the buttons
- After Send or Discard focus moves to Undo (to the receipt when `withUndo` is off) and the receipt is announced in a polite live region; after Undo focus returns to Send and Draft restored is announced
- Text keeps 4.5:1 – the recipient address, the subtitle and the receipt at `--ae-fg-muted`, the tags from the status tones; touch screens get 40px targets and no shortcut hint; forced colours draw the card, the recipient button, the field and the receipt tile with real borders

### Motion

- Picking a tone swaps the text in (swap, 220ms: opacity, 2px and a 2px blur)
- The recipient list grows from its button (theme menu); the chevron turns in 220ms
- Sending dims the draft to 60% in 220ms and turns the spinner in the Send button; Discard keeps its ink and is `aria-disabled` until the send settles
- After Send or Discard only the content glides to the height of the receipt (360ms on `--ae-ease`) while the receipt fades in (220ms); the header and footer stay put. Undo glides back the same way
- Hover fills of the text, the recipient and the buttons change in 150ms on `--ae-ease`, mouse only
- Reduced motion: the swap, the fade and the height change happen at once; the spinner stands still

### Responsive behavior

- Fills its container; the Modern look stops it at 480px
- From 400px of its own width everything sits in rows: recipient and attachment, text, tones with the shortcut hint, author and status with the buttons
- When the row is short of room the file name gives way before the recipient. Narrower than 400px the recipient address, the shortcut hint and the author hide (the author comes back in the receipt); the status takes its own row and the buttons the next one, on the right
- Long names, addresses, file names and titles end in … with the full text on hover; the text wraps, words without spaces too
- Touch screens keep 40px buttons, tones and recipient button (the attachment × keeps a 40px hit area around its small face), and 16px text in the field so the phone does not zoom on focus

### Notes for AI

- Wire `onSend` to the real delivery and return its promise: the card shows Sending, folds into the receipt on success and keeps the draft with the error on failure. Do not fake a delay with a timer
- Wire `onUndo(phase)` to the real reversal – cancel the scheduled message for `sent`, restore the draft for `discarded`; pass `withUndo={false}` when a sent message cannot be taken back
- Write tones as functions of the recipient when the text greets them, so switching the recipient keeps the greeting right; keep `label` to one word
- Put links in `link`, not in the text – the text is edited as plain text
- Use `title` for the record the draft belongs to (it names the card for screen readers), `subtitle` for the account and `value` for one number; keep `badge` short and pick its tone by urgency
- For several drafts render a `Stack` of cards, one per record; inside another card pass `withCard={false}` and do not wrap it in `Paper`
- Control `phase` when the server decides the state (scheduled sends, a draft discarded elsewhere); otherwise leave it uncontrolled. A controlled host gets `sending`, then `sent` or `draft` from `onPhaseChange` and should set them back into `phase`
- Use `labels` for other languages and other channels – `send: "Post reply"`, `to: "In"`; `sentTo` and the attachment labels are functions of the name
- Restyle through the `--ae-draft-review-*` tokens rather than class overrides
