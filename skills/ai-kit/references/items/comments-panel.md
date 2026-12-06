# CommentsPanel

Use CommentsPanel as the comments sidebar of a document, a design or a record, where people leave comments and an assistant can apply the edits they ask for.

- Page: https://sinups.github.io/ai-kit/docs/comments-panel
- Group: Chat
- Import: `import { CommentsPanel } from "@sinups/ai-kit";`

### When to use

- A comments sidebar next to a document, a design or a record
- Collaboration with an assistant that applies the edits people suggest with /edit
- Triage of feedback: filter questions or edits, resolve what is done

### When not to use

- One conversation with replies – use `AgentCommentThread`
- Findings an agent reports – use `FindingsFeed`
- Approving tool calls an agent wants to make – use `ApprovalQueue` or `ToolApprovalCard`
- Agent activity over time – use `ToolCallLog`

### Usage

```tsx
"use client";

import { useState } from "react";
import { CommentsPanel, type PanelComment } from "@sinups/ai-kit";

export function PageComments({ me, initial, applyEdit, revertEdit }: Props) {
  const [comments, setComments] = useState<PanelComment[]>(initial);

  return (
    <CommentsPanel
      comments={comments}
      currentUser={me}
      onAdd={(text) =>
        setComments((c) => [...c, { id: crypto.randomUUID(), author: me, createdAt: Date.now(), text }])
      }
      onRunEdit={(comment) => applyEdit(comment.text)}   // a promise: Running… → Edit applied / Edit failed
      onUndoEdit={(comment) => revertEdit(comment.id)}
      onResolvedChange={(comment, resolved) =>
        setComments((c) => c.map((x) => (x.id === comment.id ? { ...x, resolved } : x)))
      }
      onClose={() => {}}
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

type CommentKind = "comment" | "question" | "edit";
type CommentEditStatus = "idle" | "running" | "applied" | "failed";
type CommentsFilter = "all" | "questions" | "edits";
type CommentsSort = "newest" | "oldest";

interface PanelComment {
  id: string;
  author: CommentAuthor;
  createdAt?: CommentDate;
  text: string;                    // "/edit …" is a runnable edit
  kind?: CommentKind;              // worked out from the text when left out
  resolved?: boolean;              // controls resolve when given
  editStatus?: CommentEditStatus;  // host-owned edit state, wins over the promise of onRunEdit
  editError?: string;              // shown with "Edit failed"
}

interface CommentsPanelLabels {
  title: string; filter: string; all: string; questions: string; edits: string;
  editsCount: (count: number) => string;   // "2 edits to run", read after Edits
  sort: string; newest: string; oldest: string;
  resolve: string; reopen: string;
  runEdit: string; running: string; applied: string; failed: string; retry: string; undo: string;
  placeholder: (editCommand: string) => string;  // "Add a comment or /edit…"
  emptyTitle: string; emptyDescription: string;
  emptyFilter: (filter: "questions" | "edits") => string;  // "No questions"
  showAll: string;
  announceApplied: string; announceFailed: string;
  announceComment: (name: string) => string;     // "New comment from Mara Lindqvist"
  field: string; send: string; sendFailed: string; close: string; loading: string;
  // retry is the Retry of a failed edit and of the load error
}
```

### Notes

Use CommentsPanel as the comments sidebar of a document, a design or a record, where people leave comments and an assistant can apply the edits they ask for. Pass `comments` (`PanelComment`: `id`, `author`, `createdAt`, `text`); a comment whose text starts with `/edit` is a runnable edit (the command is `editCommand`, `edit` by default), one ending with `?` is a question, and `kind` overrides both. The filters All / Questions / Edits sit above the list (`filter` / `defaultFilter` / `onFilterChange`) and Edits shows how many edits are still to run; the sort menu orders newest or oldest first by `createdAt` (`sort` / `defaultSort` / `onSortChange`). `onRunEdit(comment)` adds Run edit to every edit. Return a promise and the panel tracks it on its own: Running… while it is pending, then Edit applied (with Undo when `onUndoEdit` is given) or Edit failed with the error message and Retry. If your backend owns the state, set `editStatus` (`idle`, `running`, `applied`, `failed`) and `editError` on the comment instead – they win. `onResolvedChange(comment, resolved)` gets the resolve button (shown on hover and focus, always on touch); a resolved comment recedes: its name and text turn muted and its avatar fades. Give `resolved` on the comment to control it, leave it out to let the panel keep it. `onAdd(text)` shows the comment field with the avatar of `currentUser`; append the comment in your state – a rejected promise puts the text back with an error line. `composer` replaces the field (for example `InputBar` with `completions`). `loading`, `error` with `onRetry`, no comments and a filter that finds nothing (with Show all) have their own states. `titleOrder` sets the heading level of the title (h3 by default); times are compact (`5min ago`) and `formatTime` replaces them; `labels` change every word, Retry included; `withSurface={false}` drops the card inside a sidebar that already has a surface.

### Examples

#### Edit state from the host, controlled filter and sort

```tsx
const [filter, setFilter] = useState<CommentsFilter>("edits");
const [sort, setSort] = useState<CommentsSort>("oldest");

<CommentsPanel
  filter={filter}
  onFilterChange={setFilter}
  sort={sort}
  onSortChange={setSort}
  onRunEdit={runEdit}
  onUndoEdit={undoEdit}
  onResolvedChange={setResolved}
  comments={[
    { id: "h1", author: mara, createdAt: t1, text: "/edit Make the call to action green", editStatus: "applied" },
    { id: "h2", author: theo, createdAt: t2, text: "/edit Translate the hero to German", editStatus: "failed", editError: "The page is locked by Jonas" },
    { id: "h3", author: sofia, createdAt: t3, text: "/edit Add the Friday release date", editStatus: "running" },
    { id: "h4", author: jonas, createdAt: t4, text: "Looks good to me", resolved: true },
  ]}
/>
```

#### Loading, error and empty

```tsx
<CommentsPanel comments={[]} loading />
<CommentsPanel comments={[]} error="Comments could not be loaded." onRetry={reload} />
<CommentsPanel comments={[]} currentUser={me} onAdd={add} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| comments (required) | `PanelComment[]` |  | Comments: `{ id, author, createdAt?, text, kind?, resolved?, editStatus?, editError? }`; `text` starting with `/edit` is a runnable edit |
| title | `React.ReactNode` |  | Title of the panel, `labels.title` (`Comments`) by default |
| titleOrder | `2 \| 3 \| 4 \| 5 \| 6` | `3` | Heading level of the title, `3` (`h3`) by default |
| currentUser | `CommentAuthor` |  | Author of new comments; their avatar stands before the field |
| onAdd | `(text: string) => void \| Promise<unknown>` |  | Shows the comment field; called with the trimmed text on Enter or Send. A rejected promise puts the text back and shows `labels.sendFailed` |
| onRunEdit | `(comment: PanelComment) => void \| Promise<unknown>` |  | Shows Run edit on edits. A returned promise shows Running… until it settles, then Edit applied or Edit failed with its message, unless the comment has `editStatus` |
| onUndoEdit | `(comment: PanelComment) => void \| Promise<unknown>` |  | Shows Undo next to Edit applied; a returned promise puts the edit back to Run edit when it resolves |
| onResolvedChange | `(comment: PanelComment, resolved: boolean) => void` |  | Called when a comment is resolved or reopened; `comment.resolved` controls the state when it is given |
| filter | `CommentsFilter` |  | Shown filter when controlled: `all`, `questions` or `edits` |
| defaultFilter | `CommentsFilter` | `'all'` | Shown filter when uncontrolled, `all` by default |
| onFilterChange | `(filter: CommentsFilter) => void` |  | Called when a filter is picked |
| sort | `CommentsSort` |  | Order when controlled: `newest` or `oldest` first |
| defaultSort | `CommentsSort` | `'newest'` | Order when uncontrolled, `newest` by default |
| onSortChange | `(sort: CommentsSort) => void` |  | Called when an order is picked |
| editCommand | `string` | `'edit'` | Command that makes a comment a runnable edit, without the slash, `edit` by default |
| onClose | `() => void` |  | Shows a close button in the header |
| loading | `boolean` | `false` | Shows placeholders while the comments load |
| error | `string` |  | Message shown instead of the comments when they failed to load |
| onRetry | `() => void` |  | Adds Retry to `error` |
| draft | `string` |  | Text of the comment field when controlled |
| defaultDraft | `string` |  | Text of the comment field when uncontrolled |
| onDraftChange | `(draft: string) => void` |  | Called on every change of the comment field and with `''` after a send |
| composer | `React.ReactNode` |  | Replaces the built-in comment field, for example with `InputBar` and its `completions` |
| withSurface | `boolean` | `true` | Draws the card around the panel; turn it off inside a sidebar that already has a surface, `true` by default |
| now | `CommentDate` |  | Moment the relative times count from, now by default |
| formatTime | `(date: Date, now: Date) => string` | `defaultFormatCommentTime` | Formats the time of a comment, compact relative (`5min ago`) by default |
| labels | `Partial<CommentsPanelLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through close, the filters, sort, each comment's resolve and edit buttons, and the comment field
- ← / →: Move between the filters
- Enter / Space: On sort: opens the menu; arrows move between Newest first and Oldest first
- Enter: In the comment field: adds the comment; Shift+Enter starts a new line
- Esc: Closes the sort menu

### Accessibility

- The panel is a `section` named by its title; the filters are a radio group named `Filter comments`, and Edits reads its count – `Edits, 2 edits to run`
- Sort is a menu of radio items; resolve is a toggle button with `aria-pressed`, named Resolve comment or Reopen comment
- Running… keeps the button focusable with `aria-disabled`; Edit applied, Edit failed and comments from other people are announced once in a polite live region
- Focus never falls to the page: when Run edit settles it moves to Undo or Retry (or to the Edit applied / Edit failed line when there is no button), Undo hands it back to Run edit, Send returns it to the comment field, and Show all moves it to the All filter
- A resolved comment recedes as in affectUI, without a strikethrough, but its name and text turn `--ae-fg-muted` (4.5:1) instead of fading with opacity; only the avatar fades (`--ae-comment-muted-avatar-opacity`)
- The resolve button is hidden until the row is hovered or focused only on devices that hover; touch screens always show it
- Forced colours draw the card with a real border

### Motion

- A comment that arrives comes in from 4px above in 260ms on `--ae-ease`
- The count next to Edits pops in (220ms) when it changes; Edit applied and Edit failed swap in from 2px below (220ms)
- Running… turns a `Spinner`; the filter pill slides between filters (theme, 320ms)
- The resolve button fades in on hover in 150ms on `--ae-control-ease`
- Reduced motion: nothing moves, the spinner stands still

### Responsive behavior

- Fills its container; set `--ae-comments-panel-max-width` or wrap it to keep a sidebar width
- The list scrolls inside after `--ae-comments-panel-list-max-height` (360px in Default, 260px in Modern as in affectUI); header, filters and the field stay
- The 28px indent under the name stays down to 360px screens; only a container narrower than 260px lines the text and the edit actions up with the avatar
- Edit actions wrap under each other when the row is narrow; long names end in …
- Touch screens get 40px buttons, the resolve button always shown and the field at the kit's touch text size (`--ae-font-size-md`)

### Notes for AI

- Wire `onRunEdit` to the real edit and return its promise – the panel shows Running…, then Edit applied or Edit failed with `error.message`. If the edit runs elsewhere (a queue, another tab), set `editStatus` and `editError` on the comment instead
- The panel does not add comments: append them in `onAdd`, with `author: currentUser` and `createdAt`
- Only text starting with `/edit` (or your `editCommand`) gets Run edit; set `kind` when you classify comments yourself
- Keep `resolved` on the comment when resolve is saved on the server; leave it out for a local-only resolve
- Undo appears only with `onUndoEdit`; resolve only with `onResolvedChange` or uncontrolled `resolved`
- Pass `now` on the server and in tests so relative times stay stable
- Restyle through the `--ae-comments-panel-*` tokens and the shared `--ae-comment-*` tokens
