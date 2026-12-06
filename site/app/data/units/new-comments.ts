import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

const COMMENT_DATA_MODEL = `type CommentDate = number | Date | string;   // ms, Date or ISO text

interface CommentAuthor {
  id?: string;           // stable id, used to tell your own comments from others
  name: string;          // shown and used for @mentions
  displayName?: string;  // shown instead of name
  avatar?: string;       // image of a person, 20px round; initials without one
  agent?: boolean;       // an assistant: AgentAvatar before the name
  color?: MantineColor;  // colour of the agent mark
  icon?: string;         // emoji or short text of the agent mark
}`;

export const docs: UnitDocs = [
  {
    name: "AgentCommentThread",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use AgentCommentThread for one conversation pinned to a place – a selected sentence, a table cell, a line of code – where people write and an assistant answers. Pass the messages in the order they were written in `messages`; each `ThreadMessage` has a stable `id`, an `author` (`CommentAuthor`: `name`, optional `avatar` for people, `agent: true` with `color`/`icon` for the assistant) and `createdAt`. `text` is plain text: a leading `/command` shows as a `CommandChip` and `@Name` as a mention; set `markdown: true` to render an assistant answer with `Markdown`. What the assistant did goes into `report` (`{ status: 'running' | 'success' | 'error', label, details? }`): one status line with a `StatusMark`, and when `details` are given the line is a button that folds them open (`openReportIds` / `defaultOpenReportIds` / `onOpenReportIdsChange`). While the assistant is still answering, add its message with `pending: true` – the line reads Thinking… – and replace it with the answer when it arrives; the arrival is announced. `onReply(text)` shows the reply field (Enter sends, Shift+Enter breaks the line) and receives the trimmed text; the component never adds messages itself, so append them in your state. If `onReply` returns a promise that rejects, the text goes back into the field with a short error line. The draft can be controlled with `draft` / `onDraftChange`. `assistant` puts its name into the placeholder (`Reply, or ask @Atlas…`); `composer` replaces the built-in field, for example with `InputBar` and its `completions` for @mention suggestions. `onClose` shows a close button. `loading`, `error` with `onRetry` and an empty `messages` have their own states. Times are compact and relative to `now` (`3min ago`, `2h ago`; now by default) and can be formatted with `formatTime`; `titleOrder` sets the heading level of the title (h3 by default); `labels` change every word; `withSurface={false}` drops the card inside a popover that already has one.",
      },
      {
        type: "code",
        title: "Data model",
        content: `${COMMENT_DATA_MODEL}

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
}`,
      },
      {
        type: "example",
        title: "Failed, running, markdown and thinking",
        previewId: "AgentCommentThread/working",
        code: `<AgentCommentThread
  title="Docs review"
  assistant={atlas}
  defaultOpenReportIds={["w2"]}
  onReply={reply}
  messages={[
    { id: "w1", author: lena, createdAt: t1, text: "@Atlas the links in the docs sidebar are broken." },
    { id: "w3", author: atlas, createdAt: t2, markdown: true, text: "Changelog fixed:\\n\\n- **3** entries renamed" },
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
/>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "AgentCommentThread/states",
        code: `<AgentCommentThread messages={[]} loading />
<AgentCommentThread messages={[]} error="The thread could not be loaded." onRetry={reload} />
<AgentCommentThread messages={[]} assistant={atlas} onReply={reply} />`,
      },
    ],
  },
  {
    name: "CommentsPanel",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use CommentsPanel as the comments sidebar of a document, a design or a record, where people leave comments and an assistant can apply the edits they ask for. Pass `comments` (`PanelComment`: `id`, `author`, `createdAt`, `text`); a comment whose text starts with `/edit` is a runnable edit (the command is `editCommand`, `edit` by default), one ending with `?` is a question, and `kind` overrides both. The filters All / Questions / Edits sit above the list (`filter` / `defaultFilter` / `onFilterChange`) and Edits shows how many edits are still to run; the sort menu orders newest or oldest first by `createdAt` (`sort` / `defaultSort` / `onSortChange`). `onRunEdit(comment)` adds Run edit to every edit. Return a promise and the panel tracks it on its own: Running… while it is pending, then Edit applied (with Undo when `onUndoEdit` is given) or Edit failed with the error message and Retry. If your backend owns the state, set `editStatus` (`idle`, `running`, `applied`, `failed`) and `editError` on the comment instead – they win. `onResolvedChange(comment, resolved)` gets the resolve button (shown on hover and focus, always on touch); a resolved comment recedes: its name and text turn muted and its avatar fades. Give `resolved` on the comment to control it, leave it out to let the panel keep it. `onAdd(text)` shows the comment field with the avatar of `currentUser`; append the comment in your state – a rejected promise puts the text back with an error line. `composer` replaces the field (for example `InputBar` with `completions`). `loading`, `error` with `onRetry`, no comments and a filter that finds nothing (with Show all) have their own states. `titleOrder` sets the heading level of the title (h3 by default); times are compact (`5min ago`) and `formatTime` replaces them; `labels` change every word, Retry included; `withSurface={false}` drops the card inside a sidebar that already has a surface.",
      },
      {
        type: "code",
        title: "Data model",
        content: `${COMMENT_DATA_MODEL}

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
}`,
      },
      {
        type: "example",
        title: "Edit state from the host, controlled filter and sort",
        previewId: "CommentsPanel/host-status",
        code: `const [filter, setFilter] = useState<CommentsFilter>("edits");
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
/>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "CommentsPanel/states",
        code: `<CommentsPanel comments={[]} loading />
<CommentsPanel comments={[]} error="Comments could not be loaded." onRetry={reload} />
<CommentsPanel comments={[]} currentUser={me} onAdd={add} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  AgentCommentThread: {
    whenToUse: [
      "One conversation attached to a selection, a table cell, a design layer or a line of code",
      "Showing what an assistant did after someone asked for a change – one status line, details one click away",
      "Asking an assistant in place with @mentions and /commands instead of opening a chat",
    ],
    whenNotToUse: [
      "A feed of many comments with filters and resolve – use `CommentsPanel`",
      "A chat with an agent – use `AgentChat` or `MessageList` with `InputBar`",
      "Messages between agents – use `AgentMessage`",
      "The full record of a tool run with input and output – use `ToolCallCard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the close button, the status lines that have details and the reply field" },
      { keys: ["Enter", "Space"], action: "On a status line: folds its details open or closed" },
      { keys: ["Enter"], action: "In the reply field: sends the reply" },
      { keys: ["Shift", "Enter"], action: "In the reply field: starts a new line" },
    ],
    accessibility: [
      "The thread is a `section` named by its title; the messages are an ordered list; every time is a `time` element with the full date in `title`",
      "A status line with details is a button with `aria-expanded` and `aria-controls`; closed details are `inert` and hidden from screen readers. Closed, its name is `Show details: Edit completed`",
      "New messages are announced once in a polite live region – `Atlas is thinking`, then `Atlas replied` – instead of making the whole list live",
      "The reply field is named by `labels.field`; a failed send shows an `alert` line and keeps the text; Send returns focus to the field, so a click on Send does not drop focus to the page",
      "Times, counts, details and placeholders use `--ae-fg-muted` and keep 4.5:1 in both looks and schemes (affectUI draws times at 27%)",
      "Forced colours draw the card with a real border",
    ],
    motion: [
      "A message that arrives after the thread is shown comes in from 4px below in 260ms on `--ae-ease`; the messages already there do not move",
      "Opening details unfolds their height (`Unfold`, 380ms) while the chevron turns in 260ms and the lines come in one after another, 30ms apart",
      "Thinking… shimmers (`TextShimmer`) and a running report turns a `Spinner` – one moving thing per message",
      "When a message arrives while the list is scrolled to the end, it scrolls to the new message smoothly; the first scroll is instant",
      "Reduced motion: messages and details appear at once, the shimmer and the spinner stand still",
    ],
    responsive: [
      "Fills its container up to `--ae-comment-thread-max-width` (420px); the messages scroll inside after `--ae-comment-thread-body-max-height` (320px)",
      "In Modern a card with messages keeps a fixed height (`--ae-comment-thread-height`, 381px as in affectUI): the messages scroll inside and the field stays at the bottom, so the card does not jump when an answer arrives; loading, error and empty keep their own height",
      "The 28px indent under the name stays down to 360px screens; only a container narrower than 260px lines the text, details and status lines up with the avatar",
      "Long names end in … with the full name on hover; long words and links wrap",
      "Touch screens get 40px status lines, close and send buttons, and the field takes the kit's touch text size (`--ae-font-size-md`) as every other kit field",
    ],
    notesForAi: [
      "The component does not add messages: append the reply in `onReply` and, when the assistant is asked, add its message with `pending: true` and replace it with the answer when your request returns – do not fake it with timers",
      "Put what the assistant did into `report` (`status`, `label`, `details`), not into `text`: the status line is the summary and the details fold away",
      "A command is only recognised at the start of `text` (`/edit …`); mentions are `@Name` anywhere. Set `markdown: true` only for answers that are Markdown",
      "Give `author.agent: true` to the assistant so it gets `AgentAvatar`; give people `avatar` or let them get initials",
      "Pass `now` when you render on the server or in tests so relative times do not differ between renders",
      "For @mention suggestions while typing pass `<InputBar completions={…} />` as `composer`; the built-in field has none",
      "Restyle through the `--ae-comment-*` and `--ae-comment-thread-*` tokens rather than class overrides",
    ],
  },
  CommentsPanel: {
    whenToUse: [
      "A comments sidebar next to a document, a design or a record",
      "Collaboration with an assistant that applies the edits people suggest with /edit",
      "Triage of feedback: filter questions or edits, resolve what is done",
    ],
    whenNotToUse: [
      "One conversation with replies – use `AgentCommentThread`",
      "Findings an agent reports – use `FindingsFeed`",
      "Approving tool calls an agent wants to make – use `ApprovalQueue` or `ToolApprovalCard`",
      "Agent activity over time – use `ToolCallLog`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through close, the filters, sort, each comment's resolve and edit buttons, and the comment field" },
      { keys: ["←", "→"], action: "Move between the filters" },
      { keys: ["Enter", "Space"], action: "On sort: opens the menu; arrows move between Newest first and Oldest first" },
      { keys: ["Enter"], action: "In the comment field: adds the comment; Shift+Enter starts a new line" },
      { keys: ["Esc"], action: "Closes the sort menu" },
    ],
    accessibility: [
      "The panel is a `section` named by its title; the filters are a radio group named `Filter comments`, and Edits reads its count – `Edits, 2 edits to run`",
      "Sort is a menu of radio items; resolve is a toggle button with `aria-pressed`, named Resolve comment or Reopen comment",
      "Running… keeps the button focusable with `aria-disabled`; Edit applied, Edit failed and comments from other people are announced once in a polite live region",
      "Focus never falls to the page: when Run edit settles it moves to Undo or Retry (or to the Edit applied / Edit failed line when there is no button), Undo hands it back to Run edit, Send returns it to the comment field, and Show all moves it to the All filter",
      "A resolved comment recedes as in affectUI, without a strikethrough, but its name and text turn `--ae-fg-muted` (4.5:1) instead of fading with opacity; only the avatar fades (`--ae-comment-muted-avatar-opacity`)",
      "The resolve button is hidden until the row is hovered or focused only on devices that hover; touch screens always show it",
      "Forced colours draw the card with a real border",
    ],
    motion: [
      "A comment that arrives comes in from 4px above in 260ms on `--ae-ease`",
      "The count next to Edits pops in (220ms) when it changes; Edit applied and Edit failed swap in from 2px below (220ms)",
      "Running… turns a `Spinner`; the filter pill slides between filters (theme, 320ms)",
      "The resolve button fades in on hover in 150ms on `--ae-control-ease`",
      "Reduced motion: nothing moves, the spinner stands still",
    ],
    responsive: [
      "Fills its container; set `--ae-comments-panel-max-width` or wrap it to keep a sidebar width",
      "The list scrolls inside after `--ae-comments-panel-list-max-height` (360px in Default, 260px in Modern as in affectUI); header, filters and the field stay",
      "The 28px indent under the name stays down to 360px screens; only a container narrower than 260px lines the text and the edit actions up with the avatar",
      "Edit actions wrap under each other when the row is narrow; long names end in …",
      "Touch screens get 40px buttons, the resolve button always shown and the field at the kit's touch text size (`--ae-font-size-md`)",
    ],
    notesForAi: [
      "Wire `onRunEdit` to the real edit and return its promise – the panel shows Running…, then Edit applied or Edit failed with `error.message`. If the edit runs elsewhere (a queue, another tab), set `editStatus` and `editError` on the comment instead",
      "The panel does not add comments: append them in `onAdd`, with `author: currentUser` and `createdAt`",
      "Only text starting with `/edit` (or your `editCommand`) gets Run edit; set `kind` when you classify comments yourself",
      "Keep `resolved` on the comment when resolve is saved on the server; leave it out for a local-only resolve",
      "Undo appears only with `onUndoEdit`; resolve only with `onResolvedChange` or uncontrolled `resolved`",
      "Pass `now` on the server and in tests so relative times stay stable",
      "Restyle through the `--ae-comments-panel-*` tokens and the shared `--ae-comment-*` tokens",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "AgentCommentThread",
      description:
        "Modern: the header is 44px high like the headers of RecommendationCard and DecisionInbox (was 48px). Default unchanged",
    },
    {
      name: "AgentCommentThread",
      description:
        "New comment thread: one comment with replies where an assistant reports what it did – a status line with a `StatusMark` that folds open to its details, a Thinking line while it answers, /commands as `CommandChip` and @mentions in the text, Markdown answers, a reply field that sends on Enter and keeps the text when the send fails, controlled draft and open reports, announcements of new replies, loading, error and empty states, labels for every word and 24 component tokens. Modern follows the affectUI comment thread: 420px card, 49px header with a 13/500 title and the count, 20px avatars, text under the name at 28px, 28px status line with a 3% hover and a borderless reply field",
    },
    {
      name: "CommentsPanel",
      description:
        "New comments panel: a comment feed with All / Questions / Edits filters and a count of edits to run, a Newest / Oldest sort menu, resolve on hover, runnable /edit comments with Run edit → Running… → Edit applied and Undo or Edit failed and Retry (from a promise or from `editStatus`), a comment field with the current user's avatar, controlled filter, sort and draft, loading, error, empty and empty-filter states, labels for every word and 18 component tokens. Modern follows the affectUI comments panel: 15/24 title, pill filters with a count chip, 12/16/14 rows divided by lines, a raised Run edit button and a green-tinted Edit applied mark",
    },
  ],
  components: ["AgentCommentThread", "CommentsPanel"],
};

export const heights: UnitHeights = {
  "agent-comment-thread": "540px",
  "AgentCommentThread/working": "540px",
  "AgentCommentThread/states": "700px",
  "comments-panel": "680px",
  "CommentsPanel/host-status": "720px",
  "CommentsPanel/states": "760px",
};
