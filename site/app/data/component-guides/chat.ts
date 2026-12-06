import type { ComponentGuide } from "@/app/data/component-guides";

export const CHAT_GUIDES: Record<string, ComponentGuide> = {
  AgentChat: {
    whenToUse: [
      "A complete chat surface – transcript, composer, suggestions and the question bar – driven by `useChat()` state",
      "The same chat as a narrow side widget and as a full page, switched with `contentWidth`",
      "An empty chat that should greet people with an avatar, a greeting and starter actions through `emptyState`",
    ],
    whenNotToUse: [
      "A layout where the composer lives apart from the transcript – combine `MessageList` and `InputBar`",
      "One rendered answer outside a conversation – use `Markdown`",
      "A floating button that opens the chat – use `ChatLauncher` around this component",
    ],
    keyboard: [
      { keys: ["Mod", "F"], action: "With `withSearch`: opens the transcript search bar and focuses its input" },
      { keys: ["ArrowDown", "ArrowUp"], action: "In the welcome screen: moves between the starter actions, wrapping at the ends" },
      { keys: ["Home", "End"], action: "In the welcome screen: jumps to the first or the last starter action" },
      { keys: ["Enter", "Space"], action: "On a starter action: puts its text in the composer and focuses it" },
    ],
    accessibility: [
      "The transcript is a `log` with `aria-busy` while an answer streams; the end of an answer is announced once through a polite hidden status (`answerReady`, `answerFailed`, `answerStopped`)",
      "The stop button marks the turn as stopped, so a cancelled answer is announced as stopped instead of finished",
      "Welcome actions sit in a `role=\"group\"` named by `labels.welcome.actions`; the empty-state title is an `h2`",
      "`error` is rendered as an error card titled `labels.errorTitle`, so the failure is stated in text, not only by color",
    ],
    motion: [
      "`animateAppearance` fades a newly arrived message or part in over 150 ms; the transcript on screen at mount never animates",
      "`frameBatched` types the streaming answer out in whole words once per frame, and the newest words fade in over 100 ms",
      "With `prefers-reduced-motion` the fade-ins are off and buffered text is committed at once",
    ],
    responsive: [
      "Fills its container; `contentWidth` sets the transcript and composer column, for example `760` or `'100%'`",
      "The welcome layout lifts the greeting less in containers narrower than 600px, keeping it close to the composer",
      "`alignComposer` puts the composer edges on the text edges of the transcript at any width and follows its scrollbar; without it the composer keeps its own 12px inset, 4px off the messages in a narrow container. Full-page chats, side panels and widgets set it",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `messages`, `status`, `onSend` and `onStop` straight from `useChat()`; messages use the AI SDK v5 `UIMessage` shape",
      "Pass request failures through `error` – the chat appends the error card itself, so don't push an error message into `messages` as well",
      "An unanswered `tool-Question` part after the last user message docks in the composer; answers arrive in `questionTool.onAnswer` with its `toolCallId`",
      "Create `toolRenderers` and `partRenderers` once (module scope or `useMemo`); a new object on every render re-renders finished messages",
    ],
  },

  ChatHeader: {
    whenToUse: [
      "The top bar of a chat panel: conversation name, model or workspace, and the panel buttons",
      "Layouts where several panels sit side by side and their headers must line up",
    ],
    whenNotToUse: [
      "Status of a running turn – use `AgentStatus` in the transcript",
      "Headers of settings screens – use `SettingsLayout`",
      "A header for an artifact next to the chat – `ArtifactPanel` has its own",
    ],
    accessibility: [
      "Renders a `header` element named by `labels.header` (`Chat header` by default)",
      "The title is a real heading, `h2` by default; set `titleOrder` to fit the page outline",
      "Truncation is visual only – screen readers still get the full title and subtitle",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "In a container narrower than 30rem the subtitle and `secondarySection` are hidden; `collapseSecondary={false}` keeps them",
      "The title truncates instead of wrapping; `rightSection` always stays at the end",
      "Height comes from `--ae-panel-header-height`; colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Put controls that must stay reachable at any width in `rightSection`, never in `secondarySection`",
      "`leftSection` is for a sidebar toggle or a back button; `secondarySection` for badges and connection state",
      "A `ContextUsage` ring fits in `rightSection`",
    ],
  },

  MessageList: {
    whenToUse: [
      "The transcript alone, when the composer is custom or lives elsewhere",
      "Read-only views of stored conversations, such as a session preview or a shared link",
    ],
    whenNotToUse: [
      "A complete chat with a composer – use `AgentChat`",
      "One user bubble – use `UserMessage`",
      "One block of answer text – use `Markdown`",
    ],
    keyboard: [
      { keys: ["Mod", "F"], action: "With `withSearch` and focus inside the list: opens the search bar" },
      { keys: ["Enter"], action: "In the search bar: next match" },
      { keys: ["Shift", "Enter"], action: "In the search bar: previous match" },
      { keys: ["Escape"], action: "In the search bar: closes it and returns focus to the list" },
    ],
    accessibility: [
      "The list is a `log` with `aria-live=\"off\"` and `aria-busy` while streaming, so tokens are not read one by one",
      "When an answer ends, one polite hidden status reads `labels.answerReady`, `answerFailed` or, after `stopped`, `answerStopped`",
      "The copy toolbar under a message is a `toolbar` named by `labels.messageActions`",
    ],
    motion: [
      "`animateAppearance` fades new messages and parts in over 150 ms; the transcript present at mount does not animate",
      "`frameBatched` releases streamed text in whole words once per frame",
      "Both are off in a standalone `MessageList` until you pass `true`; with `prefers-reduced-motion` the fade is off and text commits at once",
    ],
    responsive: [
      "`contentWidth` sets the column: the 420px default suits a side widget, `720` or `'100%'` a full page",
      "`lazyTurns` skips layout and paint of finished turns out of view in long transcripts",
      "The answer starts 36px under its question whether or not the question has a toolbar row (`--ae-message-list-prompt-room`); the last message ends 36px above the composer (`--ae-message-list-end-space`), and while more of the transcript is below, the bottom edge fades out over 24px (`--ae-message-list-end-fade-size`) instead of cutting lines at the composer",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Standalone, wrap it in `ChatLabelsProvider` and `ToolApprovalsProvider` if rows need translated labels or approvals – `AgentChat` does this for you",
      "Pass `stopped` after the user cancels so the end is announced correctly",
      "Keep message ids stable across renders; finished messages are memoized by id",
      "Unknown part types stay hidden until a `partRenderers` entry for that `type` exists",
    ],
  },

  TranscriptSearch: {
    whenToUse: [
      "A find bar over a custom transcript that is not `MessageList`",
      "Hosts that run the search themselves and only need the bar, the counter and the navigation",
    ],
    whenNotToUse: [
      "Search inside a kit transcript – set `withSearch` on `AgentChat` or `MessageList`",
      "Finding an earlier prompt to send again – use `PromptHistorySearch`",
      "Searching commands or actions – use `CommandPalette`",
    ],
    keyboard: [
      { keys: ["Enter"], action: "Calls `onNext`" },
      { keys: ["Shift", "Enter"], action: "Calls `onPrevious`" },
      { keys: ["Escape"], action: "Calls `onClose`" },
    ],
    accessibility: [
      "The bar has `role=\"search\"` and the input is named by `labels.input`",
      "The `3/12` counter is a polite live region, so moving between matches is announced",
      "Previous, next and close are icon buttons with `aria-label`s; previous and next are disabled without matches",
      "The bar carries `data-search-ignore`, so its own text is never counted as a match",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "One row that never wraps; the input shrinks first, so the bar fits a 360px widget",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Fully controlled: you own `value`, `activeIndex`, `total` and what `onNext`, `onPrevious` and `onClose` do",
      "`activeIndex` is 0-based and `-1` when there is no match",
      "Use the exported `findDomMatches` and `stepMatchIndex` instead of writing match and wrap-around logic",
      "The input has `autoFocus`, so mount the bar only when search opens",
    ],
  },

  StarterCategories: {
    whenToUse: [
      "An empty chat with many starter questions that read better grouped by topic",
      "The `emptyState.content` of `AgentChat`, under the greeting",
    ],
    whenNotToUse: [
      "A short flat list of starters – use `Suggestions` or `emptyState.suggestions`",
      "Choosing a mode or a model – use `ModeSelector` or `ModelPicker`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the category buttons, then the starters" },
      { keys: ["Enter", "Space"], action: "On a category: picks it, or clears it when it is already picked; on a starter: calls `onSelect`" },
    ],
    accessibility: [
      "The category row is a `role=\"group\"` named by `labels.categories`",
      "Each category button has `aria-pressed` and `aria-controls` pointing at the starter list, so the picked state is not carried by color alone",
    ],
    motion: ["Category buttons fade their background and text color over 150 ms; nothing moves"],
    responsive: [
      "Takes the full width; the category row and the starter chips wrap onto more lines",
      "`align=\"center\"` centers both rows for the centered empty-state layout",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Fill the composer from `onSelect` through the `draft` prop of `AgentChat`",
      "`value` and `onChange` control the picked category; `null` means none is picked",
      "The first category is picked by default; pass `defaultValue={null}` to start with none",
    ],
  },

  IdleReturnPrompt: {
    whenToUse: [
      "A person comes back to a long conversation after a pause and may be better off starting fresh",
      "Nudging toward a new chat when the conversation already holds many tokens",
    ],
    whenNotToUse: [
      "A failed turn – use `ErrorMessage`",
      "A decision that must block the screen – use `ConfirmDialog`",
      "Spending above a limit – use `SpendThresholdNotice`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through Continue, New chat and Stop asking" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
    ],
    accessibility: [
      "The notice is a `role=\"status\"` region, so it is announced politely when it appears",
      "All text is real text with plain buttons; nothing relies on color",
    ],
    motion: ["The notice appears without animation; buttons fade their background on hover and shrink slightly when pressed"],
    responsive: [
      "Text and buttons share one row; in narrow containers the buttons wrap below the text",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Your app decides when to show it – the component has no timer; pass `awayMs` in milliseconds and `tokens` as a number",
      "Continue is always shown; New chat and Stop asking render only when `onNewChat` and `onDontAskAgain` are set",
      "Place it above the composer through the `statusBar` prop of `AgentChat`",
    ],
  },

  SpendThresholdNotice: {
    whenToUse: [
      "Telling people that spending in the session passed a threshold they care about",
      "Offering a next step at that moment, such as View usage or Set a limit, through `actions`",
    ],
    whenNotToUse: [
      "A full view of spending and limits – use `UsagePanel`",
      "A usage limit that already stopped the turn – use `ErrorMessage` with `variant=\"warning\"` and `resetsAt`",
      "A returning user with a long chat – use `IdleReturnPrompt`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the action buttons and the close button" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
    ],
    accessibility: [
      "The notice is a `role=\"status\"` region and is announced politely",
      "The close button is an icon button named by `labels.close` (`Dismiss` by default)",
      "Amounts are formatted text, not color",
    ],
    motion: ["The notice appears without animation; buttons fade their background on hover and shrink slightly when pressed"],
    responsive: [
      "Actions wrap below the text in narrow containers",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `amount` and `limit` as numbers; `currency` (ISO 4217) and `locale` drive `Intl.NumberFormat`",
      "Track which threshold was passed and dismissed in your own state – the component only renders",
      "Without `onDismiss` there is no close button",
    ],
  },

  ToolUnavailableNotice: {
    whenToUse: [
      "A tool or the MCP server behind it stopped answering, and the answer should continue without an error card",
      "Offering a reconnect with `onRetry` right in the transcript",
    ],
    whenNotToUse: [
      "One tool call that failed – use `ToolResultNotice` with `variant=\"error\"`",
      "The whole turn failed – use `ErrorMessage`",
      "Problems in server configuration – use `McpConfigWarnings`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the retry and close buttons" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
    ],
    accessibility: [
      "The notice is a `role=\"status\"` region and is announced politely",
      "The title names the server in text (`{server} is unavailable.`), so the problem is not carried by color",
      "The close button is named by `labels.close`",
    ],
    motion: ["The notice appears without animation; buttons fade their background on hover and shrink slightly when pressed"],
    responsive: [
      "Actions wrap below the text in narrow containers",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`message` is required and says what went wrong; `server` is optional and only changes the title",
      "With neither `onRetry` nor `onDismiss` the notice is read-only",
      "Remove the notice from your state once the server answers again",
    ],
  },

  UserMessage: {
    whenToUse: [
      "One user bubble with text, attached images and file chips",
      "A custom transcript that renders messages one by one",
    ],
    whenNotToUse: [
      "A whole transcript – `MessageList` already renders user messages with this component",
      "Answer text – use `Markdown`; user text is shown as plain text, not parsed",
      "Files waiting in the composer – use `FileAttachment` through `InputBar`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On an attached image: opens it in `ImageLightbox`; on the expand button: shows or hides the full text" },
    ],
    accessibility: [
      "Clickable images are buttons named by `labels.openImage`; their `alt` comes from the file name through `labels.imageAlt`",
      "The expand button of a long message has `aria-expanded`",
      "A known slash command renders as a `CommandChip` with its arguments as text",
    ],
    motion: ["No motion of its own beyond hover color fades; the lightbox opens without animation"],
    responsive: [
      "The bubble is right-aligned and takes up to 95% of the column; long words break",
      "Thumbnails are capped at 184 × 120px",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass a `ChatMessage` with `text` and `file` parts; legacy `experimental_attachments` images are read too",
      "`longMessageThreshold` collapses long pasted text to its head and tail; `true` uses 2000 characters or 30 lines",
      "Pass `commands` so `/review src/auth` shows as a chip; unknown `/…` text stays plain",
      "Renders nothing when the message has no text, images or files",
    ],
  },

  Markdown: {
    whenToUse: [
      "Answer text, including while it streams",
      "Markdown inside panels, such as a plan, a memory entry or a compaction summary",
    ],
    whenNotToUse: [
      "Code on its own – use `CodeBlock`",
      "Text the person typed – use `UserMessage`",
      "Changes to a file – use `DiffView`",
    ],
    accessibility: [
      "Renders real headings, lists, tables and blockquotes, so the structure reaches screen readers",
      "External links open in a new tab with `rel=\"noopener noreferrer\"`; `javascript:`, `data:`, `blob:` and `file:` links render as plain text",
      "With `responsiveTables`, a stacked table is one vertical table per row with header cells, not a grid of divs",
    ],
    motion: [
      "`streamingCaret` blinks a caret after the growing text; `prefers-reduced-motion` stops the blink",
      "With `frameBatched`, the newest words fade in; with `prefers-reduced-motion` they appear at once and buffered text commits immediately",
    ],
    responsive: [
      "Long words break; wide tables scroll horizontally inside their frame",
      "`responsiveTables` turns a table with too many columns for the width into one card per row",
      "`wrapLines` wraps code lines instead of scrolling them; colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the whole text so far as `content`, not the delta, and `streaming` while it grows",
      "Create `highlighter` once; results are cached per code and language",
      "For your own link schemes such as `artifact:` set `linkSchemes` and `onLinkClick`, or wrap the chat in `MarkdownLinksProvider`",
    ],
  },

  CodeBlock: {
    whenToUse: [
      "Code someone will copy: an install command, a config file, an API example, a snippet an agent wrote",
      "Tool inputs and outputs, logs or JSON that must keep their exact spacing – `maxHeight` keeps a long payload inside its card",
      "Pointing at a few lines – `highlightLines` marks them, `withLineNumbers` lets people refer to them",
    ],
    whenNotToUse: [
      "Code inside answer text – `Markdown` renders fenced code with this component already",
      "A whole tool call with its arguments and result – use `ToolCallCard`",
      "Terminal output – use `ShellOutput`",
      "Changes between two versions – use `DiffView`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the copy button, then into the code when it scrolls" },
      { keys: ["Enter", "Space"], action: "On the copy button: copies the code; on Show N more lines: expands or collapses" },
      { keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"], action: "Scroll the code when it has the focus" },
    ],
    accessibility: [
      "A `figure` with the header as its `figcaption`; the code is a real `pre` and `code` with a `lang-*` class",
      "The copy button is named `Copy code`, then `Copied`; a polite status announces the copy",
      "When the code scrolls it becomes a focusable region named after the file, so keyboard users can scroll it; when it fits it is not a tab stop",
      "Line numbers are hidden from screen readers and cannot be selected, so copying by hand gives clean code",
      "Code always runs left to right, also on right-to-left pages; the expand toggle has `aria-expanded`",
    ],
    motion: [
      "On copy the icon blurs into a green check and turns back after 1.4s",
      "With `prefers-reduced-motion` it switches instantly",
    ],
    responsive: [
      "Never wider than its container: long lines scroll inside the card, or wrap with `wrapLines`",
      "Line numbers stay in place while long lines scroll sideways; the gutter grows with the number of digits",
      "Touch screens get a 36px copy button",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; a shiki highlighter uses its light and dark theme",
    ],
    notesForAi: [
      "Without `highlighter` the code is plain text; build one once with `createShikiHighlighter` and pass it everywhere",
      "`highlightLines` counts from `startLineNumber`, like the visible numbers",
      "Prefer `maxHeight` for tool output people scan, `collapsedLines` for code people read from the top",
      "Set `streaming` while code arrives – highlighting and collapsing wait until it is complete",
      "`collapsedLines` only collapses when at least 5 lines would be hidden",
    ],
  },

  ImageLightbox: {
    whenToUse: [
      "Showing an image fullscreen from tool output, an artifact or a custom gallery",
      "Several images that people step through with buttons, dots or arrow keys",
    ],
    whenNotToUse: [
      "Images attached to a user message – `UserMessage` opens this viewer already",
      "Images that come with an answer – the list and `MediaPart` open it already",
      "Non-image files – use `FileAttachment`",
    ],
    keyboard: [
      { keys: ["Escape"], action: "Closes the viewer" },
      { keys: ["ArrowLeft", "ArrowRight"], action: "With more than one image: previous or next, wrapping around" },
      { keys: ["Tab"], action: "Cycles through the controls; focus stays inside the viewer" },
    ],
    accessibility: [
      "A `role=\"dialog\"` with `aria-modal`, rendered into `document.body`; focus is trapped and returns to the opener on close",
      "Close, previous and next are buttons whose names include the key hint (`Close fullscreen (Esc)`)",
      "Each dot is named `Go to image N`, and a text counter shows the position besides the active dot",
    ],
    motion: ["Opens and changes images without animation; only the controls fade their background on hover"],
    responsive: [
      "The image fits within 90% of the viewport width and 85% of its height",
      "Page scroll is locked while it is open",
    ],
    notesForAi: [
      "Controlled: keep `open` in state and set it to `false` in `onClose`",
      "Each image needs a stable `id` and a `url`; the viewer renders nothing when the active image has no `url`",
      "`initialIndex` is applied every time the viewer opens",
    ],
  },

  MediaPart: {
    whenToUse: [
      "`file` parts of an answer that need a larger image, the native audio or video player, or `onOpenFile`",
      "A custom message layout that renders file parts itself",
    ],
    whenNotToUse: [
      "Files attached by the person – `UserMessage` handles them",
      "Files waiting in the composer – use `FileAttachment`",
      "A document or code the answer produced – use `ArtifactPanel`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On an image: opens the fullscreen preview; on a file chip: opens or downloads it" },
    ],
    accessibility: [
      "An image is a button named by `labels.openImage`, with `alt` from the file name",
      "Audio and video players are named `Audio: {name}` and `Video: {name}`; a `captions` WebVTT address adds a default captions track",
      "A file chip is named `Open {name}` or `Download {name}`",
    ],
    motion: ["Audio and video never autoplay; nothing else animates beyond hover fades"],
    responsive: [
      "Images are at most 360px wide and 320px high, audio 420px, video 560px, never wider than the column",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Use `createMediaPartRenderers()` once, outside the component, and spread it into `partRenderers`",
      "The part is routed by `mediaType`; only `http(s)` and `data:` image, audio and video addresses reach the page",
      "A file with an unsafe or missing `url` and no `onOpenFile` renders as a plain chip",
    ],
  },

  ArtifactPanel: {
    whenToUse: [
      "Opening a document, code file, table or image that an answer produced next to the chat",
      "The `inspector` of `ChatInspectorLayout`, which turns it into a drawer on narrow screens",
    ],
    whenNotToUse: [
      "Code inside an answer – `Markdown` renders it inline",
      "Reviewing file changes – use `DiffReview`",
      "A fullscreen image – use `ImageLightbox`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves from the title to your `actions` and the close button" },
      { keys: ["Enter", "Space"], action: "On close: calls `onClose`" },
    ],
    accessibility: [
      "A `section` labelled by its `h2` title",
      "When a new artifact opens, focus moves to the title, so screen readers announce it",
      "The close button is an icon button with `aria-label` and a tooltip",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Title and `kind · vN` line truncate; the content scrolls inside the panel",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "With `artifact={null}` the panel renders nothing; load `children` by `artifact.id`",
      "`useArtifactPanel` keeps the open artifact, gives `layoutProps` to the layout and returns focus to the opener on close",
      "Render artifact parts with `createArtifactPartRenderer({ onOpen })`, and `artifact:` links through `MarkdownLinksProvider`",
    ],
  },

  ErrorMessage: {
    whenToUse: [
      "A failed assistant turn, in place of the answer",
      "Rate limits and usage limits with an automatic retry countdown or a known reset time",
    ],
    whenNotToUse: [
      "One tool call that failed – use `ToolResultNotice`",
      "A tool server that went away – use `ToolUnavailableNotice`",
      "A form field error – use the field's own `error`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Retry: calls `onRetry`; on Show more: expands or collapses the message" },
    ],
    accessibility: [
      "The title states the failure in text (`Something went wrong` by default), so it is not carried by color",
      "The countdown is not read every second; a hidden polite region announces only when the next attempt starts",
      "The Show more toggle has `aria-expanded`",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "With `collapsible`, a message over 6 lines or 600 characters is cut behind Show more and long tokens break",
      "`resetsAt` is shown in the local time format",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "In a chat, emit `{ type: \"error\", title?, message, retryable? }` or pass `error` to `AgentChat` – don't render the card yourself",
      "By default only the error of the last answer gets a Retry button; `retryable` overrides that per part",
      "`retry.retryAt` is a timestamp or `Date`, not a number of seconds; use `variant=\"warning\"` for limits",
    ],
  },

  MessageActions: {
    whenToUse: [
      "Copy, edit, retry, rewind, branch and rating under chat messages",
      "A custom message renderer that needs the same toolbar",
    ],
    whenNotToUse: [
      "Actions on a tool call – use the tool's own controls or `ToolApprovalFooter`",
      "Inside `MessageList` – pass `messageActions` instead of rendering it yourself",
      "One extra button – use `MessageActionButton` through `actions`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the buttons; there is no arrow-key navigation" },
      { keys: ["Enter", "Space"], action: "Activates the focused action" },
      { keys: ["Escape"], action: "Closes the feedback popover" },
    ],
    accessibility: [
      "A `role=\"toolbar\"` named by `labels.toolbar`; every icon button has an `aria-label` and a tooltip",
      "Thumbs up and down carry `aria-pressed` and switch to a filled icon, so the rating is not only a color",
      "After a thumbs down the feedback popover traps focus until it closes",
      "Async actions show a loader in their button and disable retry, rewind and branch until they settle",
    ],
    motion: [
      "With `visibility=\"hover\"` the toolbar sits at 60% opacity and fades to full over 240 ms on hover or focus",
      "The copy icon turns into a check; with `prefers-reduced-motion` it switches instantly",
    ],
    responsive: [
      "One row that never wraps; `align=\"end\"` puts it under a right-aligned user bubble",
      "On touch devices the toolbar is always fully visible",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Each action renders only when its callback is set; `onEdit`, `onRewind` show for user messages, `onRetry`, `onBranch`, `onFeedback` for answers",
      "Return a promise from an action to get the loader and the error state",
      "Pass `feedback` to control the rating; otherwise it is kept inside the component",
    ],
  },

  EditMessageComposer: {
    whenToUse: [
      "Editing a sent user message in place and sending it again",
      "A custom transcript that needs the same inline editor",
    ],
    whenNotToUse: [
      "Writing a new message – use `InputBar`",
      "Inside `MessageList` – set `messageActions.onEdit` and the list swaps it in",
    ],
    keyboard: [
      { keys: ["Enter"], action: "Sends the trimmed text" },
      { keys: ["Shift", "Enter"], action: "Adds a line" },
      { keys: ["Escape"], action: "Cancels, unless a send is in progress" },
    ],
    accessibility: [
      "The textarea is named by `labels.input` and the key hint is visible text",
      "While sending, the textarea is read-only and Cancel is disabled",
      "A failed send shows an error alert inside the composer",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "The textarea grows up to `maxRows` (10 by default); the hint truncates first in narrow widths",
      "`withHint={false}` drops the hint entirely",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`defaultValue` is read once; the composer keeps its own text after that",
      "`onSubmit` receives the trimmed text; keep the promise pending until the resend starts",
      "Enter is ignored while an IME composition is active",
    ],
  },

  FeedbackForm: {
    whenToUse: [
      "Collecting reasons and a comment after a negative rating",
      "A thank-you note after a positive rating",
    ],
    whenNotToUse: [
      "Under a chat message – `MessageActions` unfolds its own inline feedback row after a thumbs down",
      "A general survey or settings form – build it with Mantine inputs",
    ],
    keyboard: [
      { keys: ["Space"], action: "On a reason chip: toggles it" },
      { keys: ["Mod", "Enter"], action: "In the comment: sends the feedback" },
      { keys: ["Enter", "Space"], action: "On Skip or Send: activates it" },
    ],
    accessibility: [
      "Reasons are Mantine chips – checkbox inputs – so their checked state is announced",
      "The comment is named by `labels.commentLabel`",
      "The thank-you note is a `role=\"status\"` region; send errors show in an alert",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Reason chips wrap; the form fits a 300px popover or panel",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`value=\"up\"` renders only the thank-you note",
      "Send stays disabled until a reason is picked or a comment is typed; `onSubmit` gets `{ reasons, comment }`",
      "Without `onSkip` there is no Skip button",
    ],
  },

  RewindDialog: {
    whenToUse: [
      "Returning the conversation to an earlier user message",
      "Restoring code along with the conversation, when the host can do that",
      "Summarizing part of the conversation from a chosen point with `onSummarize`",
    ],
    whenNotToUse: [
      "Editing one message – use `EditMessageComposer`",
      "Starting over completely – start a new session from `SessionList`",
      "A plain yes or no – use `ConfirmDialog`",
    ],
    keyboard: [
      { keys: ["ArrowDown", "ArrowUp"], action: "Moves between rewind points" },
      { keys: ["Home", "End"], action: "Jumps to the first or last point" },
      { keys: ["Enter", "Space"], action: "Selects the focused point" },
      { keys: ["Escape"], action: "Closes the dialog, unless an action is in progress" },
    ],
    accessibility: [
      "A Mantine `Modal` titled by `labels.title`",
      "Points are a `listbox` of `option`s with `aria-selected`, grouped by time with labelled groups",
      "The restore mode is a radio group with a label and a description per option",
      "Errors from `onRewind` or `onSummarize` show in an alert inside the dialog",
    ],
    motion: ["Opens with the Mantine `Modal` transition; under the kit theme `prefers-reduced-motion` makes it instant"],
    responsive: [
      "A large modal; a search field appears above the list when there are more than five points",
      "Each point shows one line of the message and the number of later messages",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the full `messages`; user messages become rewind points",
      "`onRewind` receives `{ messageId, mode }`; the dialog closes when it resolves and shows the error when it rejects",
      "Pass `defaultMessageId` when opening from a message's rewind action; pass `modes={[\"conversation\"]}` if code cannot be restored",
    ],
  },

  PlanApproval: {
    whenToUse: [
      "Reviewing a plan before the agent starts working, for example after plan mode",
      "Approving with edits or rejecting with feedback that goes back to the agent",
    ],
    whenNotToUse: [
      "Approving one tool call – use `ToolApprovalFooter` or `ToolApprovalCard`",
      "Showing a plan without a decision – use `PlanTool`",
      "Tracking steps as they finish – use `TodoTool`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
      { keys: ["ArrowDown", "ArrowUp"], action: "In the approve options menu: moves between options" },
      { keys: ["Escape"], action: "In the edits or feedback field: returns to the buttons" },
    ],
    accessibility: [
      "The final decision is a `role=\"status\"` region with a status badge that names it in text",
      "The edits and feedback fields have visible labels",
      "The approve options button is named by `labels.moreApproveOptions`; errors show in an alert",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "The plan is cut to `collapsedLines` (8 by default) with a Show full plan control; the file name truncates",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`plan` uses the same shape as `PlanTool`; `summary` is Markdown",
      "Return promises from `onApprove`, `onApproveWithEdits` and `onReject` – they show a loader and an error on reject",
      "Pass `decision` to render a settled plan, for example after a reload",
      "With `approveOptions`, the main button approves with the first option's `value`",
    ],
  },

  CommandChip: {
    whenToUse: [
      "Showing a slash command invocation as a badge followed by its arguments",
      "Custom message renderers that recognize commands themselves",
    ],
    whenNotToUse: [
      "User messages in `MessageList` or `UserMessage` – pass `commands` and they render the chip",
      "A list of available commands – use `CommandsHelp`",
      "Picking a command while typing – use `InputPopover`",
    ],
    accessibility: [
      "Name and arguments are plain text, so the invocation reads naturally",
      "`description` is only a hover tooltip on the badge – keep anything essential in `args`",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Arguments wrap below the badge when space runs out",
      "`size` is `xs`, `sm` or `md`; colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`name` works with or without the leading slash",
      "Unknown `/…` text such as a file path is not turned into a chip by the list",
    ],
  },

  ToolResultNotice: {
    whenToUse: [
      "A compact trace of a tool call that did not complete: rejected, cancelled, failed or interrupted",
      "Keeping the user's rejection feedback or the error output one click away",
    ],
    whenNotToUse: [
      "A tool server that stopped answering – use `ToolUnavailableNotice`",
      "A failed turn – use `ErrorMessage`",
      "A call waiting for a decision – use `ToolApprovalFooter`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the row when it has details" },
      { keys: ["Enter", "Space"], action: "Expands or collapses the details" },
    ],
    accessibility: [
      "The row is a button with `aria-expanded` and `aria-controls`; closed details are `inert` and `aria-hidden`",
      "The outcome is in the label text (`Rejected`, `Failed`, …) with an icon, not color alone",
    ],
    motion: [
      "The details unfold and the chevron turns; with `prefers-reduced-motion` both switch instantly",
    ],
    responsive: [
      "One row; the tool name and detail are clamped",
      "Error output sits in a code block inside the details",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`feedback` is shown only for `rejected`, `errorText` only for `error`; `reason` works for every variant",
      "The row is expandable only when there is something to show",
    ],
  },

  MemoryNotice: {
    whenToUse: [
      "Telling people that the agent saved something to memory",
      "Offering Open and Undo right where the save happened",
    ],
    whenNotToUse: [
      "Browsing and editing memory files – use `MemoryPanel`",
      "Showing that memory was loaded into context – use `ContextEventRow` with `kind=\"memory\"`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the row: shows or hides the saved text; on Open or Undo: runs it" },
    ],
    accessibility: [
      "The row is a button with `aria-expanded`",
      "After Undo the title changes to `Removed from memory`; an undo error is a `role=\"alert\"`",
    ],
    motion: [
      "The saved text unfolds over 150 ms with Mantine `Collapse` and the chevron turns; under the kit theme `prefers-reduced-motion` makes the unfold instant",
    ],
    responsive: [
      "One row; title and preview truncate",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`content` is Markdown; the collapsed preview strips the markers",
      "`target` names where it was saved, for example a memory file",
      "Open and Undo render only when `onOpen` and `onUndo` are set; a resolved `onUndo` switches to the removed state",
    ],
  },

  AgentStatus: {
    whenToUse: [
      "The working line while the agent thinks or streams: label, elapsed time and tokens",
      "Walking through real phases of a turn – thinking, a tool call, reading, writing – and settling on a check",
      "Telling people when nothing has arrived for a while, with Stop and your own actions",
    ],
    whenNotToUse: [
      "The summary after a turn – use `TurnSummary`",
      "A label that only needs to shimmer – use `TextShimmer`",
      "Status of background tasks – use `TaskStatusPill`",
      "Progress with known steps the person should see all at once – use `ProgressTracker`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Stop: calls `onStop`" },
    ],
    accessibility: [
      "The label sits in a polite `role=\"status\"`: each new phase and the done label are read once; the label rolling out is `aria-hidden`",
      "The spinner and the check are `aria-hidden`; elapsed time and tokens too, so ticking seconds are not read",
      "The stalled state shows a warning icon, a tinted plate and its own text in `labels.stalled`, not color alone",
    ],
    motion: [
      "Eight rays fade one after another, so the spinner turns without rotating",
      "A light sweeps over the label while it works; several shimmers on screen share one phase",
      "A new label rolls up and blurs out the old one in 320–460ms on `--ae-ease`, and the line glides to its new width",
      "Done: the spinner shrinks away, the check grows in and draws itself, the shimmer stops",
      "The plate fades its background when the status stalls",
      "With `prefers-reduced-motion` labels switch instantly, the spinner and shimmer stand still and the check appears drawn",
    ],
    responsive: [
      "Keeps the height of `--ae-status-row-height`, so swapping the working line and the stalled plate doesn't move the transcript",
      "Labels stay on one line and are cut with the full text in a tooltip; keep phases to two to four words",
      "The pill sizes to its label and never grows past its container",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Map `label` to real events – tool calls, retrieval, the first token – not to a timer",
      "Set `done` when the first token arrives, then swap the line for the streamed message shortly after",
      "Update `lastActivityAt` on every streamed chunk; `stallAfterMs` (3000 by default) is measured from it",
      "Set `paused` while tools run, since silence is expected then",
      "Pass it as `workingRow` of `AgentChat` to replace the default working line",
    ],
  },

  SpiralLoader: {
    whenToUse: [
      "A small loader next to text while the assistant processes",
      "Rows where a spinner would be too heavy",
    ],
    whenNotToUse: [
      "Animated label text – use `TextShimmer`",
      "A full working line with time and tokens – use `AgentStatus`",
      "Loading a page or panel – use Mantine `Skeleton`",
    ],
    accessibility: [
      "The SVG is `aria-hidden`; pair it with visible or screen-reader text that says what is loading",
    ],
    motion: [
      "The squiggle slides in four fast cycles, then two slow ones, and repeats",
      "With `prefers-reduced-motion` it stays still",
    ],
    responsive: [
      "`size` sets the square in px, 16 by default",
      "Drawn in `--ae-fg` of the nearest `AiKitProvider`, in light and dark; set `color` on it to recolor",
    ],
    notesForAi: [
      "It has no label of its own – never use it as the only sign of loading",
    ],
  },

  TextShimmer: {
    whenToUse: [
      "In-progress labels such as `Thinking` or `Running task`",
      "Any short text that should read as live",
    ],
    whenNotToUse: [
      "A full working line with time, tokens and stall detection – use `AgentStatus`",
      "A standalone loader – use `SpiralLoader`",
      "Finished states – render plain text",
    ],
    accessibility: [
      "The text stays real text; the highlight is a background clip, so screen readers read it normally",
      "It does not announce itself – wrap it in a status region if the change should be heard",
    ],
    motion: [
      "A highlight sweeps across the text every `duration` seconds (2 by default); `spread` sets its width",
      "Shimmers on screen share one phase unless `delay` is set",
      "With `prefers-reduced-motion` the sweep stops and the text shows in the muted color",
    ],
    responsive: [
      "Inline, sized by its text",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Use `as` to render a different element, for example inside a heading",
      "Keep the shimmering text short; long text sweeps slowly and reads worse",
    ],
  },

  TurnSummary: {
    whenToUse: [
      "Closing a turn with one muted line: time taken, tokens and background tasks still running",
    ],
    whenNotToUse: [
      "The status while the turn runs – use `AgentStatus`",
      "Context window usage – use `ContextUsage`",
      "Full session usage – use `UsagePanel`",
    ],
    accessibility: [
      "The line is a `role=\"status\"` region with the summary as text",
      "The clock and loader icons are `aria-hidden`",
    ],
    motion: ["While `backgroundTasks` are running, the clock icon becomes a small Mantine loader"],
    responsive: [
      "The line does not wrap – keep labels short in narrow widgets",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "In a chat, emit `{ type: \"turn-summary\", durationMs, tokens?, tokenBudget?, backgroundTasks? }` and the list renders it",
      "Labels are functions, so wording and plurals are yours; durations follow `durationUnits` of the chat labels",
    ],
  },

  ContextUsage: {
    whenToUse: [
      "A small ring by the composer showing how full the context window is",
      "Offering to compact the conversation once usage is high",
    ],
    whenNotToUse: [
      "A full page of what fills the context – use `ContextBreakdown`",
      "Spending and plan limits – use `UsagePanel`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "Opens or closes the details; opened this way, focus is trapped inside" },
      { keys: ["Escape"], action: "Closes the details and returns focus to the ring" },
    ],
    accessibility: [
      "The ring is a button named `Context usage: 64%` with `aria-expanded`",
      "Warning and danger levels change the ring color; the percentage is always in the button name and the details text",
      "Pass `withLabel` to show the percentage next to the ring for sighted users too",
    ],
    motion: ["The details open with the kit's popover animation; with `prefers-reduced-motion` they appear at once"],
    responsive: [
      "Sized to sit in `InputBar` `rightActions`; the details are at most 340px wide and stay inside the viewport",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `used` and `total` in tokens; `warnAt` and `dangerAt` are ratios (0.8 and 0.95)",
      "Pass `breakdown` and `suggestions` to show `ContextBreakdown` in the details; `segments` is the simpler flat list",
      "`onCompact` adds a compact button once usage reaches `warnAt`",
    ],
  },

  ContextBreakdown: {
    whenToUse: [
      "A settings or usage page that shows what fills the context, group by group",
      "Suggestions to free space, each with an action",
    ],
    whenNotToUse: [
      "Inside a chat – pass `breakdown` to `ContextUsage` and the ring shows this in its details",
      "Spending and plan limits – use `UsagePanel`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On a group with items: expands or collapses it; on a suggestion action: runs it" },
    ],
    accessibility: [
      "The usage bar is named by `labels.bar`",
      "Expandable groups are buttons with `aria-expanded` and `aria-controls`",
      "A suggestion's severity is a color dot hidden from screen readers – say the urgency in its `title`",
    ],
    motion: ["Groups unfold with Mantine `Collapse` and the chevron turns; under the kit theme `prefers-reduced-motion` makes the unfold instant"],
    responsive: [
      "A single column that fits a 360px widget",
      "`variant=\"compact\"` hides item and suggestion descriptions and bar tooltips for popovers",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`used` defaults to the sum of the groups; `total` is the window size",
      "Suggestions are sorted critical first, then by `savings`",
      "Use `defaultExpanded` with group ids to open groups on the first render",
    ],
  },

  CompactBoundary: {
    whenToUse: [
      "Marking where earlier history was replaced by a summary",
      "Letting people read the summary that replaced it",
    ],
    whenNotToUse: [
      "Choosing where to summarize – use `RewindDialog` with `onSummarize`",
      "Showing context usage – use `ContextUsage`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the divider label: shows or hides the summary" },
    ],
    accessibility: [
      "When there is a summary, the label is a button with `aria-expanded`",
      "Token change is written as text (`182k → 12.3k tokens`)",
    ],
    motion: ["The summary unfolds over 150 ms with Mantine `Collapse` and the chevron turns; under the kit theme `prefers-reduced-motion` makes the unfold instant"],
    responsive: [
      "The divider label truncates in narrow widths",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "In a chat, emit `{ type: \"compaction\", summary, tokensBefore, tokensAfter }` – the list renders it, also inside a system message",
      "`direction` picks the label (`Summarized from here`, `Summarized up to here`); `userContext` shows what the summary was asked to keep",
    ],
  },

  ContextEventRow: {
    whenToUse: [
      "Recording what the agent pulled into its context: a file, a directory, memory, an MCP resource, a skill or diagnostics",
    ],
    whenNotToUse: [
      "Calls that do work – use the tool components such as `SearchTool` or `GenericTool`",
      "A saved memory – use `MemoryNotice`",
      "Context window usage – use `ContextUsage`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "With `items`: expands or collapses the list" },
    ],
    accessibility: [
      "The verb (`Read`, `Listed`, `Loaded skill`, …) is text, and the kind icon is `aria-hidden`",
      "With `items`, the row is a button with `aria-expanded`; closed items are `inert` and `aria-hidden`",
    ],
    motion: ["The items unfold and the chevron turns; with `prefers-reduced-motion` both switch instantly"],
    responsive: [
      "One line at any width; the detail is clamped",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "In a chat, emit `{ type: \"context-event\", kind, label, detail?, items? }`",
      "Override verbs per kind with `labels`, for example `{ file: \"Opened\" }`",
    ],
  },

  HookActivity: {
    whenToUse: [
      "Showing the hooks that ran for an event such as `PreToolUse` or `Stop`",
      "Explaining why a hook blocked an action or failed",
    ],
    whenNotToUse: [
      "Configuring hooks – use `HooksPanel`",
      "A tool call that was rejected – use `ToolResultNotice`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "When finished and with details: expands or collapses them" },
    ],
    accessibility: [
      "The outcome is in the title text (`Blocked by PreToolUse hook`), with an icon, not color alone",
      "The row is a button with `aria-expanded` when it has details; closed details are `inert`",
    ],
    motion: [
      "While `running`, a spiral loader turns and the title shimmers",
      "Details unfold and the chevron turns",
      "With `prefers-reduced-motion` the loader stays still, the shimmer stops and the unfold is instant",
    ],
    responsive: [
      "One row; hook names truncate in the details",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "In a chat, emit `{ type: \"hook-activity\", event, status, hooks?, reason? }`",
      "`blocked` and `error` rows start expanded; `running` rows cannot be expanded",
      "Titles come from function labels; `getHookActivityTitle` returns the same text for use elsewhere",
    ],
  },
};
