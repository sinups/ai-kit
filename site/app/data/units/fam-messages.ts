import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "EditMessageComposer",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { EditMessageComposer } from "@sinups/ai-kit";

export function Example() {
  return (
    <EditMessageComposer
      defaultValue={message.text}
      onSubmit={(text) => resendEdited(message.id, text)}
      onCancel={stopEditing}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Edit a sent user message in place. Enter resends the trimmed text, Shift+Enter adds a line and Escape cancels; the composer stays open with a loader until `onSubmit` settles. `MessageList` renders it automatically when `messageActions.onEdit` is set and passes its `labels.editMessage` to it. The footer hint is quiet. In the Default look it is the sentence `labels.hint` in small dimmed text, cut with an ellipsis when the row is short. In the Modern look it is one combination, the Enter key followed by `labels.hintSend` (\"to send\"), and it is hidden when less than 80px is left for it beside the buttons, so the composer keeps its own width in a right-aligned or shrink-to-fit parent. Screen readers hear `labels.hint` in both looks, so translate `hint` and `hintSend` together. In the Modern look the editor is a card with the kit card shadow, 10px corners and 28px buttons, and Cancel is a raised secondary button with a hairline ring like every secondary button of the kit; in the Default look Cancel stays a quiet text button. On touch screens the hint is hidden but keeps its place, because there is no keyboard to press. A failed `onSubmit` keeps the text and shows the error inside the composer.",
      },
      {
        type: "example",
        title: "Inline edit",
        previewId: "EditMessageComposer/basic",
        code: `<EditMessageComposer defaultValue={text} onSubmit={resend} onCancel={cancel} />`,
      },
      {
        type: "example",
        title: "In a conversation with the other message parts",
        previewId: "EditMessageComposer/conversation",
        code: `<Stack gap="lg" maw={560} data-message-actions-host>
  <Stack gap={6} align="flex-end">
    <UserMessage message={question} />
    <PastedTextAttachment paste={paste} />
  </Stack>
  <Stack gap="xs">
    <Text size="sm">{answer}</Text>
    <MediaPart messageId="a1" index={0} part={chartPart} />
    <TurnSummary durationMs={14_200} tokens={3_400} />
    <MessageActions messageRole="assistant" text={answer} visibility="always" onRetry={retry} feedback={rating} onFeedback={rate} />
  </Stack>
  <EditMessageComposer defaultValue={draft} onSubmit={resend} onCancel={cancel} />
  <ErrorMessage title="Rate limit reached" message="The model is busy. Your message is kept and will be sent again." variant="warning" onRetry={retry} />
</Stack>`,
      },
      {
        type: "example",
        title: "Failed save, no hint",
        previewId: "EditMessageComposer/states",
        code: `<EditMessageComposer defaultValue={text} onSubmit={resendThatFails} onCancel={cancel} />
<EditMessageComposer defaultValue={text} withHint={false} onSubmit={resend} onCancel={cancel} />`,
      },
    ],
  },
  {
    name: "FeedbackForm",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { FeedbackForm } from "@sinups/ai-kit";

export function Example() {
  return (
    <FeedbackForm
      value="down"
      onSubmit={({ reasons, comment }) => api.sendFeedback(messageId, "down", { reasons, comment })}
      onSkip={() => api.sendFeedback(messageId, "down")}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Collect details for a rating. For `down` the form offers reason chips (Inaccurate, Not helpful, Too slow, Unsafe, Other by default) and a comment, and shows a thank-you note once `onSubmit` resolves; `up` renders only the note. A standalone form; `MessageActions` has its own inline feedback row. In the Modern look the reasons are quiet 28px pills with a thin ring that tint under the pointer, and a picked reason is a light fill without a check mark; Skip and Send are 28px, and Skip is a raised secondary button with a hairline ring (a quiet text button in the Default look). On touch screens every reason is at least 40px high. Once the details are sent, focus moves to the thank-you note so keyboard and screen reader users hear the result; `submitted` shows the note without moving focus.",
      },
      {
        type: "example",
        title: "Thumbs down and up",
        previewId: "FeedbackForm/basic",
        code: `<>
  <FeedbackForm value="down" onSubmit={sendDetails} onSkip={skip} />
  <FeedbackForm value="up" />
</>`,
      },
      {
        type: "example",
        title: "Failed send and already sent",
        previewId: "FeedbackForm/states",
        code: `<FeedbackForm value="down" onSubmit={sendThatFails} onSkip={skip} />
<FeedbackForm value="down" submitted />`,
      },
    ],
  },
  {
    name: "RewindDialog",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { RewindDialog } from "@sinups/ai-kit";

export function Example() {
  return (
    <RewindDialog
      opened={opened}
      onClose={close}
      messages={messages}
      defaultMessageId={rewindTarget}
      onRewind={({ messageId, mode }) => agent.rewind(messageId, { restoreCode: mode === "conversation-and-code" })}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Return the conversation to an earlier user message. User messages become rewind points with their time and the number of messages that will be removed; the user chooses whether to restore only the conversation or the conversation and code (`modes`). The dialog closes when `onRewind` resolves and shows the error when it rejects. In the Modern look the dialog has a 15px title, a quiet 28px close cross in line with it and tighter padding, and on touch screens it opens as a bottom sheet. In both looks the close cross, Escape and Cancel close the dialog, and in the Modern look a click outside does too. While an action is in progress the dialog cannot be closed. On touch screens the Default close button keeps the kit's 40px touch area around its 28px box.",
      },
      {
        type: "example",
        title: "Rewind",
        previewId: "RewindDialog/basic",
        code: `<RewindDialog opened={opened} onClose={close} messages={messages} onRewind={rewind} />`,
      },
    ],
  },
  {
    name: "ToolResultNotice",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { ToolResultNotice } from "@sinups/ai-kit";

export function Example() {
  return (
    <ToolResultNotice
      variant="rejected"
      toolName="Edit"
      detail="src/auth/session.ts"
      feedback="Add the retry in the client instead."
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Leave a compact trace of a tool call that did not complete: rejected by the user, cancelled, failed or interrupted. The row names the tool and its subject and expands to the user's feedback, the error output or an explanation. In the Modern look the quoted feedback of a rejected call sits in a quiet well with a thin ring instead of a colored bar.",
      },
      {
        type: "example",
        title: "Variants",
        previewId: "ToolResultNotice/variants",
        code: `<>
  <ToolResultNotice variant="rejected" toolName="Edit" detail="src/auth/session.ts" feedback={feedback} />
  <ToolResultNotice variant="cancelled" toolName="Bash" detail="yarn test --watch" />
  <ToolResultNotice variant="error" toolName="Bash" detail="yarn build" errorText={stderr} />
  <ToolResultNotice variant="interrupted" toolName="git_search" reason="The conversation was stopped." />
</>`,
      },
      {
        type: "example",
        title: "Opened",
        previewId: "ToolResultNotice/opened",
        code: `<ToolResultNotice variant="rejected" toolName="Edit" detail="src/auth/session.ts" feedback={feedback} defaultExpanded />
<ToolResultNotice variant="error" toolName="Bash" detail="yarn build" errorText={stderr} defaultExpanded />`,
      },
    ],
  },
  {
    name: "MemoryNotice",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { MemoryNotice } from "@sinups/ai-kit";

export function Example() {
  return (
    <MemoryNotice
      content="Use **yarn**, not npm, in this repository."
      target="AGENTS.md"
      onOpen={() => openFile("AGENTS.md")}
      onUndo={() => api.removeMemory(memoryId)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Tell the user that the agent saved something to memory. The collapsed row previews the first line as plain text, without Markdown markers, and expands to the saved text rendered as Markdown and names where it was saved; Open and Undo buttons appear when their callbacks are set, and the notice switches to the removed state once `onUndo` resolves. It starts closed unless `defaultExpanded`, or is controlled with `expanded` and `onExpandedChange`. In the Modern look the title takes the primary text color and the bookmark icon the idle icon color, so the row reads like a memory entry. When `onUndo` rejects, the notice stays saved and shows the error.",
      },
      {
        type: "example",
        title: "Saved memories",
        previewId: "MemoryNotice/basic",
        code: `<>
  <MemoryNotice content={memory} target="AGENTS.md" onOpen={open} onUndo={undo} />
  <MemoryNotice content="Prefers answers in Russian" />
</>`,
      },
      {
        type: "example",
        title: "Opened, removed, undo failed",
        previewId: "MemoryNotice/opened",
        code: `<MemoryNotice content={memory} target="AGENTS.md" onOpen={open} onUndo={undo} defaultExpanded />
<MemoryNotice content="Prefers answers in Russian" onUndo={undo} />
<MemoryNotice content={rule} target="AGENTS.md" onUndo={undoThatFails} />`,
      },
    ],
  },
  {
    name: "CommandChip",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { CommandChip } from "@sinups/ai-kit";

export function Example() {
  return <CommandChip name="review" args="src/auth --staged" description="Review changes in a path" />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Show a slash command invocation as a badge followed by its arguments, with the description in a tooltip. Pass `commands` to `MessageList` or `UserMessage` and user messages that start with a known command render this chip automatically. In the Modern look the badge is an 18px chip (22px for `md`) in the interface font with the slash as text instead of an icon; a custom `icon` is still shown. The Default look keeps the monospace badge.",
      },
      {
        type: "example",
        title: "Sizes",
        previewId: "CommandChip/basic",
        code: `<>
  <CommandChip name="review" args="src/auth --staged" description="Review changes in a path" />
  <CommandChip name="compact" size="xs" />
  <CommandChip name="/model" args="qwen-2.5-coder-32b" size="md" />
</>`,
      },
      {
        type: "example",
        title: "In a user message",
        previewId: "CommandChip/in-message",
        code: `<UserMessage message={{ id: "u1", role: "user", parts: [{ type: "text", text: "/review src/auth --staged" }] }} commands={[{ name: "review", description: "Review changes in a path" }]} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  UserMessage: {
    responsive: [
      "The bubble is right-aligned and takes up to 95% of the column; long words break",
      "Thumbnails are capped at 184 × 120px",
      "In the Modern look the bubble is a quiet well: 8px corners, 6px × 10px padding and a hairline ring; attached images lose the grey frame and sit on the card shadow with 8px corners",
      "In forced colors the bubble keeps an outline, so it stays visible without its fill",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass a `ChatMessage` with `text` and `file` parts; legacy `experimental_attachments` images are read too",
      "`longMessageThreshold` collapses long pasted text to its head and tail; `true` uses 2000 characters or 30 lines",
      "Pass `commands` so `/review src/auth` shows as a chip; unknown `/…` text stays plain",
      "Renders nothing when the message has no text, images or files; text of only spaces counts as no text",
    ],
  },
  MediaPart: {
    responsive: [
      "Images are at most 360px wide and 320px high, audio 420px, video 560px, never wider than the column",
      "In the Modern look a video sits on the card shadow instead of a 1px border, a file chip answers hover with a 3% tint and its focus ring takes the kit focus color",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  ArtifactPanel: {
    responsive: [
      "Title and `kind · vN` line truncate; the content scrolls inside the panel",
      "In the Modern look the line under the header is a 0.5px divider and the title's focus ring takes the kit focus color; in both looks the ring stays inside the title",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  ErrorMessage: {
    responsive: [
      "With `collapsible`, a message over 6 lines or 600 characters is cut behind Show more and long tokens break",
      "`resetsAt` is shown in the local time format; an invalid date is left out instead of breaking the card",
      "In the Modern look the card drops its 1px border for a hairline edge in the danger tint, a 5% danger fill, 12px × 14px padding and a 28px Retry; the row layout inside tool cards is unchanged",
      "On touch screens Retry keeps a 40px target",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  EditMessageComposer: {
    accessibility: [
      "The textarea is named by `labels.input`",
      "In the Modern look the key hint is a `note` that holds `labels.hint` as visually hidden text while the key cap and `labels.hintSend` are hidden from screen readers, so they read the full sentence; in the Default look the same sentence is plain text",
      "While sending, the textarea is read-only and Cancel is disabled",
      "A failed send shows an error alert inside the composer",
      "The hint text and the key cap keep at least 4.5:1 contrast in both looks, light and dark",
    ],
    responsive: [
      "The textarea grows up to `maxRows` (10 by default). In the Default look a long hint is cut with an ellipsis; in the Modern look the key hint is hidden when less than 80px is left for it beside the buttons",
      "`withHint={false}` drops the hint entirely; on touch screens the hint is hidden but keeps its place",
      "In the Modern look the editor is a card on the card shadow with the tool radius, 10px × 12px padding and 28px buttons; Cancel is a raised secondary button with a hairline ring; the hint is one Enter key chip followed by \"to send\" in the muted text color",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  FeedbackForm: {
    keyboard: [
      { keys: ["Space"], action: "On a reason chip: toggles it" },
      {
        keys: ["Mod", "Enter"],
        action:
          "In the comment: sends the feedback; a comment of only spaces without a reason is not sent",
      },
      { keys: ["Enter", "Space"], action: "On Skip or Send: activates it" },
    ],
    accessibility: [
      "Reasons are Mantine chips – checkbox inputs – so their checked state is announced",
      "The comment is named by `labels.commentLabel`",
      'The thank-you note is a `role="status"` region and takes focus after a send or skip, so focus does not drop to the page; send errors show in an alert',
    ],
    motion: [
      "No motion in the Default look",
      "In the Modern look a reason pill fades its fill and text over 140 ms on the kit curve when it is hovered or picked; with `prefers-reduced-motion` the change is instant",
    ],
    responsive: [
      "Reason chips wrap; the form fits a 300px popover or panel",
      "On touch screens each reason is at least 40px high",
      "In the Modern look reasons are 28px pills with a hairline ring and muted 13px labels that take the hover tint and the primary text color under the pointer; a picked reason is a 6% fill in the primary text color without a check mark; Skip and Send are 28px and Skip is a raised secondary button with a hairline ring (new tokens `--ae-feedback-form-skip-*`)",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  RewindDialog: {
    accessibility: [
      "A Mantine `Modal` titled by `labels.title`",
      "The header close button is named by `labels.close` (`Close`), so it does not share the name of the footer Cancel button",
      "On open, focus goes to the start of the dialog body rather than the close button; Tab moves to the list",
      "Points are a `listbox` of `option`s with `aria-selected`, grouped by time with labelled groups",
      "The restore mode is a radio group with a label and a description per option",
      "Errors from `onRewind` or `onSummarize` show in an alert inside the dialog",
    ],
    responsive: [
      "A large modal; a search field appears above the list when there are more than five points",
      "Each point shows one line of the message and the number of later messages",
      "On touch screens the close button keeps the kit's 40px touch area around its 28px box",
      "In the Modern look the title is 15px and the close cross is a 28px button with a 15px icon in subtle ink, 6px corners and a 3% fill under the pointer, centred on the title line 13px from the top and 12px from the right edge; the header padding is 13px top, 12px right and 20px left, and the body padding is 1px top, 20px sides and 16px bottom, so the description still starts 4px under the title",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  CommandChip: {
    responsive: [
      "Arguments wrap below the badge when space runs out",
      "`size` is `xs`, `sm` or `md`; colors follow the nearest `AiKitProvider`, in light and dark",
      "In the Modern look sizes `xs` and `sm` are an 18px chip in the interface font with a 6% fill, 5px corners and the slash as text; `md` is a 22px chip with a 13px name, and its arguments are 13px too",
    ],
  },
  ToolResultNotice: {
    responsive: [
      "One row; the tool name and detail are clamped. In the Modern look the row is a 44px card on the tool surface with a 16px icon and a chevron pointing down at the end, like the tool call cards next to it; the details open inside the card, lined up with the label",
      "Error output sits in a code block inside the details",
      "In the Modern look the quoted feedback of a rejected call is a 3% well with a hairline ring and 8px corners instead of a 2px warning bar",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  MemoryNotice: {
    motion: [
      'In the Default look the saved text unfolds and fades in over 150 ms and the chevron turns over 150 ms',
      'In the Modern look the saved text unfolds over 380 ms and fades in over 260 ms after an 80 ms pause, and the chevron turns over 360 ms, all on the kit curve',
      'With `prefers-reduced-motion` the text opens and the chevron turns instantly',
    ],
    responsive: [
      "One row; title and preview truncate",
      "On touch screens the row is at least 40px high, so the toggle is a full touch target",
      "When the row is narrower than 280px the preview is hidden and the title takes the whole row; the saved text is still shown when the notice is opened",
      "In the Modern look the title is in the primary text color and the bookmark icon in the idle icon color",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "UserMessage",
      description:
        "Modern change: the bubble fill is 3% in light and 4% in dark (was 4% and 6%), the same quiet fill as `--ae-muted` and the affectUI user bubble. Fix: its hover and Show more color fades run on `--ae-ease`; Default unchanged",
    },
    {
      name: "MediaPart",
      description:
        "Fix: the hover fill of a file chip fades on `--ae-ease` instead of `ease-out`; looks the same",
    },
    {
      name: "EditMessageComposer",
      description:
        "Docs: new example \"In a conversation with the other message parts\": UserMessage, PastedTextAttachment, an answer with MediaPart, TurnSummary and MessageActions, the editor and ErrorMessage together, to judge the family as one",
    },
    {
      name: "ToolResultNotice",
      description: "Modern look: the notice is a 44px card with a 16px icon and a down chevron, like the tool cards around it, and the rejected hand uses `--ae-warning-mark`. Default unchanged",
    },
    {
      name: "UserMessage",
      description:
        "Modern look: the bubble is a quiet well with 8px corners, 6px × 10px padding and a hairline ring, and attached images sit on the card shadow without the grey frame. In both looks a message of only spaces no longer draws an empty bubble, and in forced colors the bubble keeps an outline",
    },
    {
      name: "CommandChip",
      description:
        "Modern look: an 18px chip (22px for `md`) in the interface font with a 6% fill, 5px corners and the slash as text instead of the icon; a custom `icon` stays; arguments of a `md` chip are 13px. The Default look is unchanged",
    },
    {
      name: "ErrorMessage",
      description:
        "Modern look: the card has a hairline edge in the danger tint instead of a 1px border, a 5% danger fill, 12px × 14px padding and a 28px Retry. In both looks an invalid `resetsAt` no longer breaks the render, and Retry keeps its 40px touch target",
    },
    {
      name: "EditMessageComposer",
      description:
        "Modern look: a card on the card shadow with the tool radius, 10px × 12px padding and 28px buttons. In both looks the key hint is hidden on touch screens, and in forced colors the border stays visible. In the Modern look the footer hint is one quiet combination, the Enter key and `labels.hintSend` (new label, \"to send\"), hidden when less than 80px is left for it beside the buttons; Cancel is a raised secondary button with a hairline ring through the new `--ae-edit-message-composer-cancel-*` tokens; the Default look keeps its sentence hint and quiet Cancel. Screen readers read `labels.hint` from visually hidden text inside the note",
    },
    {
      name: "FeedbackForm",
      description:
        "Modern look: reasons are 28px pills with a hairline ring and muted labels, a picked reason is a 6% fill without a check mark, and Skip and Send are 28px; Skip is a raised secondary button with a hairline ring through the new `--ae-feedback-form-skip-*` tokens. In both looks the thank-you note takes focus after a send or skip, and reasons are at least 40px high on touch screens",
    },
    {
      name: "RewindDialog",
      description:
        "Modern look: a 15px title with a quiet 28px close cross in line with it (15px icon, subtle ink, 6px corners, a 3% fill under the pointer; new tokens `--ae-rewind-dialog-close-radius`, `--ae-rewind-dialog-close-hover-bg`, `--ae-rewind-dialog-close-hover-color` and `--ae-rewind-dialog-close-transition`), header padding 13px 12px 0 20px and body padding 1px 20px 16px. In both looks the close button is named by the new `labels.close` (Close) instead of sharing the name Cancel with the footer button",
    },
    {
      name: "ToolResultNotice",
      description:
        "Modern look: the quoted feedback of a rejected call is a quiet well with a hairline ring instead of a warning bar. In forced colors the bar stays visible",
    },
    {
      name: "MemoryNotice",
      description:
        "Modern look: the title is in the primary text color, the icon in the idle icon color, and the saved text unfolds over 380 ms on the kit curve together with the 360 ms chevron, fading in over 260 ms after an 80 ms pause. New `expanded` and `onExpandedChange` props control the notice. In both looks a row narrower than 280px hides the preview instead of cutting the title, the row is at least 40px high on touch screens, and the folded text is hidden from screen readers and keyboard focus",
    },
    {
      name: "MediaPart",
      description:
        "Modern look: a video sits on the card shadow, a file chip has a 3% hover and the kit focus color",
    },
    {
      name: "ArtifactPanel",
      description:
        "Modern look: a 0.5px divider under the header and the kit focus color on the title. Fix: in both looks a panel rendered with an artifact from the start no longer takes the focus from the page; it moves the focus to its title only when it opens or switches artifact later, and the new `autoFocus` prop also focuses on the first render. Fix: in both looks the title's focus ring is drawn inside the title instead of covering the line under it",
    },
  ],
  components: [
    "UserMessage",
    "CommandChip",
    "ErrorMessage",
    "EditMessageComposer",
    "FeedbackForm",
    "RewindDialog",
    "ToolResultNotice",
    "MemoryNotice",
    "MediaPart",
    "ArtifactPanel",
  ],
};

export const heights: UnitHeights = {
  "EditMessageComposer/states": "470px",
  "EditMessageComposer/conversation": "820px",
  "media-part": "720px",
  "MediaPart/shared-images": "720px",
  "MediaPart/players": "620px",
  "FeedbackForm/states": "520px",
  "ToolResultNotice/opened": "400px",
  "MemoryNotice/opened": "420px",
  "CommandChip/in-message": "300px",
};
