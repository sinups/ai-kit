import type { ComponentGuide } from "@/app/data/component-guides";

export const INPUT_GUIDES: Record<string, ComponentGuide> = {
  InputBar: {
    whenToUse: [
      "The composer at the bottom of an agent chat – text, attachments, toolbar pickers and the send/stop button in one field",
      "Chats that need slash commands or mentions (`completions`), prompt history (`history`) or a queue of messages typed while the agent answers (`onQueue`)",
      "A one-line entry point that unfolds on focus, with `collapsible`",
    ],
    whenNotToUse: [
      "Editing a message that was already sent – use `EditMessageComposer`",
      "Answering a question the agent asked inside a tool call – use `QuestionTool`, or pass `questionBar` to dock it above the field",
      "A whole chat with list, header and composer wired together – use `AgentChat`",
    ],
    keyboard: [
      { keys: ["Enter"], action: "Sends the message; while the agent answers it queues it when `onQueue` is set" },
      { keys: ["Shift", "Enter"], action: "Inserts a new line" },
      { keys: ["ArrowUp", "ArrowDown"], action: "With `history`: in an empty field or with the caret at the start, walks through older prompts and back to the draft" },
      { keys: ["Mod", "R"], action: "Opens the prompt history search; the hotkey is `historySearchHotkey`, `null` turns it off" },
      { keys: ["ArrowUp", "ArrowDown"], action: "While the completion list is open: moves through the items" },
      { keys: ["Enter", "Tab"], action: "While the completion list is open: inserts the highlighted item" },
      { keys: ["Escape"], action: "Closes the completion list for the current token" },
    ],
    accessibility: [
      "The send button is a real button whose `aria-label` follows the state – `labels.send`, `labels.stop` or `labels.waitForUploads`",
      "With `completions` the textarea carries `aria-haspopup=\"listbox\"` and `aria-expanded`; keys pressed during IME composition are ignored",
      "A collapsed composer makes its toolbar `inert`, so hidden controls are not reachable by Tab",
      "Remove buttons of context chips, queued messages and pasted text have their own labels in `labels`",
    ],
    motion: [
      "The context and attachment row unfolds by animating its height; the info bar fades in over 150 ms",
      "With `collapsible`, the field widens and grows when focused, using `--ae-duration-unfold`",
      "With `glow`, colored bands drift under the field while the agent works; `glow=\"always\"` keeps them on",
      "With `prefers-reduced-motion` the glow stops drifting and the unfold and width changes switch instantly",
    ],
    responsive: [
      "Centered and capped at `contentWidth`; pass `'100%'` for a full-width chat; `collapsedWidth` sets the width of the folded line",
      "The textarea grows from one to five rows and then scrolls",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `status` from `useChat()` and wire `onStop`; `onSend` receives `{ role: 'user', content }` with collapsed pastes already expanded",
      "The host owns uploads: give `attachedImages`/`attachedFiles` a `status` of `uploading`, `done` or `error`; Send stays off while one uploads unless `blockSendWhileUploading` is `false`",
      "`history` is oldest first; without `onHistorySearch` the built-in `PromptHistorySearch` dialog is used",
      "A `/` completion trigger only fires at the start of a line; `items` can be an array or an async resolver of the query",
    ],
  },

  Suggestions: {
    whenToUse: [
      "A few starter prompts in the empty state of a chat",
      "Follow-up ideas above the composer that fill in a prompt on click",
    ],
    whenNotToUse: [
      "Grouped starters with categories and descriptions – use `StarterCategories`",
      "Commands that stay pinned and toggle on and off – use `CommandToggles`",
      "Inside the composer – pass the items to `suggestions` of `InputBar` instead of rendering them yourself",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between the chips" },
      { keys: ["Enter", "Space"], action: "Picks the focused chip" },
    ],
    accessibility: [
      "Every chip is a real button whose name is its `label`; icons are decorative",
      "`disabled` disables every chip, so they are skipped by Tab",
    ],
    motion: [
      "Hover fades the background and text color over 150 ms; nothing moves",
    ],
    responsive: [
      "Chips wrap onto new lines when the row runs out of width",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`onSelect` gets the whole item; insert `item.value ?? item.label` into the composer or send it directly",
      "Give every item a stable `id`; it is the React key",
      "Nothing is rendered when `items` is empty, so no wrapper check is needed",
    ],
  },

  ModelPicker: {
    whenToUse: [
      "A model switch in the composer toolbar, next to the attach button",
      "Short lists of models where name and version are enough to choose",
    ],
    whenNotToUse: [
      "A full settings page for model, effort and limits – use `ModelSettingsPanel`",
      "Showing the active model without letting people change it – use `ModelBadge`",
      "Switching agent modes such as Agent and Plan – use `ModeSelector`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the trigger: opens or closes the list" },
      { keys: ["Escape"], action: "Closes the list and returns focus to the trigger" },
    ],
    accessibility: [
      "The trigger is a button labeled by `labels.trigger`",
      "The active model is marked with a check icon as well as the active row style",
    ],
    motion: [
      "The list scales in from the trigger over 220 ms; with `prefers-reduced-motion` it appears without animation",
    ],
    responsive: [
      "Long model names are cut with an ellipsis in the list",
      "The list opens above the trigger, aligned to its start; `sideOffset` sets the gap",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`models` is `{ id, name, version? }[]`; the first model is shown when `value` matches none",
      "Use `value` with `onChange` when the model lives in your chat state, or `defaultValue` for an uncontrolled picker",
      "Pass it to `leftActions` or `rightActions` of `InputBar` to place it in the toolbar",
    ],
  },

  ModeSelector: {
    whenToUse: [
      "Switching how the agent works – for example Agent, Plan or Ask – from the composer toolbar",
      "Modes that need an icon, a short description or a `Default` badge to tell apart",
    ],
    whenNotToUse: [
      "Choosing a model – use `ModelPicker`",
      "Permission modes in settings – use `PermissionModeSelector`",
      "Commands that are added to one message – use `CommandToggles`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the trigger: opens or closes the menu" },
      { keys: ["1–9"], action: "With `shortcuts` and the menu open: picks the mode with that number" },
      { keys: ["Escape"], action: "Closes the menu and returns focus to the trigger" },
    ],
    accessibility: [
      "The trigger is a button labeled by `labels.trigger`; with `trigger=\"icon\"` the label also names the active mode",
      "With `shortcuts` each option carries `aria-keyshortcuts`; the visible digit is `aria-hidden`",
      "The active mode is marked with a check icon, not only by color",
      "With a single mode it renders a static label instead of a button",
    ],
    motion: [
      "The menu scales in from the trigger over 220 ms; with `prefers-reduced-motion` it appears without animation",
    ],
    responsive: [
      "`trigger=\"icon\"` shrinks the button to the size of the toolbar icon buttons and shows a dot when the mode differs from the first",
      "Labels and descriptions in the menu are cut with an ellipsis",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`icon` is a component, not an element – pass `IconBolt`, not `<IconBolt />`",
      "Keep the default mode first: the compact trigger marks every other mode as changed",
      "Use `value` with `onChange` and send the mode with the next message; the kit does not apply it",
    ],
  },

  SendButton: {
    whenToUse: [
      "A custom composer that needs the same send and stop look as `InputBar`",
      "The visual inside your own button, for example in `collapsedAction`",
    ],
    whenNotToUse: [
      "Inside `InputBar` – it renders the send button already",
      "A voice input control – use `MicButton`",
    ],
    accessibility: [
      "It is a visual only, not a button – wrap it in a button with an `aria-label` that says Send or Stop",
      "State is shown by shape too: an up arrow to send, a filled square to stop",
    ],
    motion: [
      "It has no motion of its own",
    ],
    responsive: [
      "Fixed at the control height of the kit, round",
      "Colors follow the nearest `AiKitProvider` – `--ae-send-button-bg` and `--ae-send-button-color` – in light and dark",
    ],
    notesForAi: [
      "Map `state` from the chat: `streaming` while the response is in flight, `typing` when the field has text, `idle` otherwise",
      "Use `solid` when it is the only control on a line, so it keeps the filled look while idle",
    ],
  },

  AttachmentButton: {
    whenToUse: [
      "Your own toolbar that needs the same attach button as `InputBar`",
      "Opening the file dialog from `useFileIntake().open`",
    ],
    whenNotToUse: [
      "Inside `InputBar` – pass `onAttach` and it renders this button",
      "Dropping files onto the chat – use `ChatDropZone`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "Calls `onClick`" },
    ],
    accessibility: [
      "A real button labeled by `labels.attach`, `Attach` by default",
      "The icon carries no text, so translate `labels.attach` with the rest of the UI",
    ],
    motion: [
      "Hover fades the background over 150 ms; nothing moves",
    ],
    responsive: [
      "Round, at the control height of the kit",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`icon` takes `'plus'`, `'paperclip'` or any node; a custom node gets no built-in size or color",
      "The button does not open a file dialog itself – connect `onClick` to `useFileIntake().open` and render its `input`",
    ],
  },

  FileAttachment: {
    whenToUse: [
      "A staged file or image above the composer, before the message is sent",
      "Showing upload progress, a failed upload with retry, or a cancel button while the host uploads",
    ],
    whenNotToUse: [
      "Files and images inside a sent message – use `MediaPart`",
      "A large paste folded out of the field – use `PastedTextAttachment`",
      "A fullscreen image on its own – use `ImageLightbox`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the image preview, retry and remove buttons" },
      { keys: ["Enter", "Space"], action: "On the image: opens the fullscreen preview; on × removes the file, or cancels it while uploading" },
    ],
    accessibility: [
      "The image thumbnail is a button labeled by `labels.preview`; the image has the file name as `alt`",
      "Upload progress is a `progressbar` with `aria-valuenow` when `progress` is known",
      "A failed upload is announced once through a polite live region with `labels.uploadFailedStatus`",
      "The × button reads `labels.cancelUpload` while uploading and `labels.remove` otherwise",
    ],
    motion: [
      "The remove button fades in on hover or keyboard focus and is always shown on touch screens",
      "An upload of unknown size shows an animated bar or spinner; a known `progress` fills a bar or ring",
    ],
    responsive: [
      "Chips are capped at 200 px and cut the file name with an ellipsis; the full name is in `title`",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`display=\"image-only\"` needs `isImage` and `url`; without them it falls back to a chip",
      "`status`, `progress` (0–100) and `error` come from your uploader; the kit uploads nothing",
      "Pass `onCancel` to stop an upload and `onRetry` to restart a failed one; without them only `onRemove` is offered",
    ],
  },

  ChatDropZone: {
    whenToUse: [
      "Taking files dropped anywhere on the chat, not only on the composer",
      "Filtering dropped files by type, size and count with one `policy`",
    ],
    whenNotToUse: [
      "Opening the file dialog – use `AttachmentButton` with `useFileIntake`",
      "Highlighting only the composer field – pass `isDragOver` to `InputBar`",
    ],
    accessibility: [
      "While files are dragged over it, `labels.drop` is announced through a polite live region",
      "The visual overlay is `aria-hidden`, so it adds nothing to the reading order",
      "Dragging is mouse-only – keep an attach button for keyboard and touch users",
    ],
    motion: [
      "The overlay appears and disappears without a transition",
    ],
    responsive: [
      "Wraps the chat in a flex column; the overlay covers the whole wrapped area",
      "Colors and radius follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `useFileIntake().onDrop` or your own handler to `onFiles`; only accepted files reach it",
      "`policy` takes `accept`, `maxFiles`, `maxFileSize` and `current`; rejected files go to `onReject` with a reason",
      "Pass a function as `children` to get `isDragOver` and forward it to `InputBar`",
    ],
  },

  CommandToggles: {
    whenToUse: [
      "Pinned commands in the composer toolbar – for example Search, Think or Image – where one can be on at a time",
      "Commands that change how the next message is handled and that people want to see at a glance",
    ],
    whenNotToUse: [
      "Switching the agent's mode for the whole session – use `ModeSelector`",
      "Prompts that fill in the field – use `Suggestions`",
      "A command already sent in a message – use `CommandChip`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between the commands" },
      { keys: ["Enter", "Space"], action: "Turns the command on, or off when it is already active" },
    ],
    accessibility: [
      "The row is a `group` named by `labels.group`",
      "Each command is a button with `aria-pressed`, so the active one is read as pressed",
      "`description` is shown in a tooltip on hover and on keyboard focus",
    ],
    motion: [
      "Hover fades the background and text color over 150 ms; nothing moves",
    ],
    responsive: [
      "The row stays on one line and scrolls sideways without a visible scrollbar when it doesn't fit",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`onChange` gets the picked id, or `null` when the active command is clicked again",
      "The kit does not change the message: read the active id in `onSend` and add the command yourself",
      "Use `value` to clear the command after a send",
    ],
  },

  PastedTextAttachment: {
    whenToUse: [
      "A long paste folded out of the composer into a chip, with a read-only preview",
      "Custom composers that collapse pastes the way `InputBar` does",
    ],
    whenNotToUse: [
      "Inside `InputBar` – it collapses pastes and renders these chips itself; tune it with `pasteCollapseThreshold`",
      "Files picked from disk – use `FileAttachment`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the chip: opens the preview" },
      { keys: ["Escape"], action: "Closes the preview" },
    ],
    accessibility: [
      "The chip is a button with `aria-haspopup=\"dialog\"` and the paste name as its text",
      "The preview is a Mantine `Modal` titled with the paste name; the remove button is labeled by `labels.remove`",
    ],
    motion: [
      "The remove button fades in on hover or keyboard focus and is always shown on touch screens",
    ],
    responsive: [
      "Uses the chip layout of `FileAttachment`; the preview scrolls past 70% of the viewport height",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`paste` is `{ id, text, lines }`; `labels.name` and `labels.lines` replace `{id}` and `{lines}`",
      "Leave out `onRemove` to show the chip without a remove button, for example while the composer is disabled",
    ],
  },

  PromptHistorySearch: {
    whenToUse: [
      "Finding a prompt sent earlier by typing part of it",
      "A history search opened from your own hotkey or menu, outside `InputBar`",
    ],
    whenNotToUse: [
      "Inside `InputBar` – pass `history` and it opens this dialog on `historySearchHotkey`",
      "Searching the messages of the open chat – use `TranscriptSearch`",
      "Running app commands – use `CommandPalette`",
    ],
    keyboard: [
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves through the matching prompts" },
      { keys: ["Enter"], action: "Picks the highlighted prompt and closes the dialog" },
      { keys: ["Escape"], action: "Closes the dialog" },
    ],
    accessibility: [
      "The search field is a `combobox` with `aria-activedescendant` pointing at the highlighted option",
      "Results are a `listbox` labeled by `labels.results`; matched characters are marked",
      "Multi-line prompts say how many lines they have in their description",
    ],
    motion: [
      "Opens with the Mantine modal transition; the kit theme turns it off under `prefers-reduced-motion`",
    ],
    responsive: [
      "Full screen below 36em; long first lines are cut at 160 characters",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`history` is oldest first, like in `InputBar`; the dialog lists it newest first and drops duplicates",
      "`onSelect` gets the full prompt text; put it into the composer and move the caret to the end",
    ],
  },

  InputPopover: {
    whenToUse: [
      "A custom picker in the composer toolbar that should look like `ModelPicker` and `ModeSelector`",
      "Small panels opened from a toolbar button – a list of options, a short form",
    ],
    whenNotToUse: [
      "Choosing a model or a mode – use `ModelPicker` or `ModeSelector`",
      "A searchable list of many commands – use `CommandPalette`",
      "A panel with a form and a confirm step – use `ConfirmDialog` or a Mantine `Modal`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On a button trigger: opens or closes the panel" },
      { keys: ["Escape"], action: "Closes the panel without closing a modal around it" },
    ],
    accessibility: [
      "Built on Mantine `Popover` with `returnFocus`, so focus goes back to the trigger on close",
      "Pass a real button as `trigger`; a non-element trigger is wrapped in a `span` that can't be focused",
    ],
    motion: [
      "The panel scales in from the trigger over 220 ms, from below when it opens above; with `prefers-reduced-motion` it appears without animation",
    ],
    responsive: [
      "At least 180 px wide; `side`, `align` and `sideOffset` place it around the trigger",
      "Rendered in a portal, with colors, radius and density of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Control it with `open` and `onOpenChange` and close it yourself after a pick",
      "The trigger's own `onClick` and `onKeyDown` still run; the popover adds its toggle after them",
    ],
  },

  QuestionPrompt: {
    whenToUse: [
      "One question to the user with lettered options, checkboxes or a free-text answer",
      "A custom question panel outside a tool call, with your own navigation between questions",
    ],
    whenNotToUse: [
      "A question that comes from an agent tool call – use `QuestionTool`",
      "Docking questions above the composer – pass `questionBar` to `InputBar`",
      "A form generated from a JSON schema – use `ElicitationForm`",
      "Several yes / no decisions that wait on a person – use `DecisionInbox`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the options, the custom answer, notes and the buttons" },
      { keys: ["Enter", "Space"], action: "On a lettered option: picks or toggles it" },
      { keys: ["Space"], action: "With `control=\"checkbox\"`: checks the focused box" },
    ],
    accessibility: [
      "Lettered options are buttons with `aria-pressed`; the letter badge and the pressed state both mark the choice",
      "`control=\"checkbox\"` renders native radio buttons for `single` and checkboxes for `multi`",
      "The notes field is labeled by its placeholder; the primary button stays disabled until the answer is valid",
    ],
    motion: [
      "Skip and Send shrink slightly while pressed; colors fade over 150 ms",
    ],
    responsive: [
      "From 640 px wide, option previews sit beside the options; narrower, the preview opens under the chosen option",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`onSubmit` gets `{ kind, selectedIds?, text?, notes? }`; a custom answer arrives as text",
      "When there are more questions, advance `questionIndex` after `onSubmit`; the button reads `labels.next` until the last one",
      "`initialAnswer` is read on mount only – give the prompt a `key` per question when you revisit answers",
      "Without `onSkip`, Skip calls `onSubmit({ kind: 'skip' })`",
    ],
  },

  Wizard: {
    whenToUse: [
      "Setup that takes several steps with validation between them – adding a server, creating an agent, onboarding a workspace",
      "Steps that appear or disappear depending on earlier answers, ending in a review before anything is created",
    ],
    whenNotToUse: [
      "Two or three fields – a single form is faster",
      "A single confirmation – use `ConfirmDialog`",
      "Settings people edit in any order and save per section – use `SettingsLayout`",
      "A checklist of tasks people finish over days – use `SetupGuide` or `ProgressTracker`",
      "Ready-made flows already built on it – use `McpServerWizard`, `AgentCreateWizard` or `HookWizard`",
    ],
    keyboard: [
      { keys: ["Enter"], action: "In a field: continues to the next step, or finishes on the last one. A chip field or an open option list handles Enter first" },
      { keys: ["Tab"], action: "Moves through the step row, the fields, then Back, Cancel and the main button" },
      { keys: ["←", "→", "↑", "↓"], action: "In `WizardChoiceCards`: moves between the cards and selects; Enter selects the focused card and continues" },
      { keys: [",", "Space"], action: "In `WizardTagsInput`: adds the typed entry as a chip; Backspace in the empty field removes the last chip" },
    ],
    accessibility: [
      "The steps are an ordered list; the current one has `aria-current=\"step\"`, reachable ones are buttons that jump back, the rest are disabled",
      "In the compact layout the list stays for screen readers while \"Step 2 of 4\" shows on screen",
      "When the step changes, focus moves to the first field of the new step, or to its heading, and \"Step 2 of 4: Team\" is announced in a polite status region",
      "After a failed Continue, focus moves to the first field with `aria-invalid`; its message is linked by `aria-describedby`",
      "The step content is a `group` labeled by the step title; a failed `onComplete` is shown in an alert",
      "While `busy` or saving, the step fields sit in a disabled `Fieldset` and the buttons are locked",
    ],
    motion: [
      "A new step slides in from the side you are heading to with a short fade",
      "The content glides to the height of each step; the row with Back and Continue is never clipped",
      "A field that failed validation shakes once; chips of `WizardTagsInput` pop in",
      "In the Modern style each step's thin bar fills in blue as you reach it and a finished step's number turns into a check that draws itself",
      "The outline of `WizardChoiceCards` moves between cards; the `WizardSuccess` check pops in",
      "With `prefers-reduced-motion` the animations are off and changes are instant",
    ],
    responsive: [
      "With `orientation=\"auto\"` it shows the step row from 420 px wide and a compact \"Step 2 of 4 · Team\" header with step bars below that",
      "`orientation=\"vertical\"` lists the steps beside the content",
      "`scrollContent` keeps the steps and buttons fixed and scrolls only the step; the parent must limit the height, as `WizardModal` does",
      "The default style puts a white card on a gray tray with the step row above it; the Modern style is one card with step bars on top and a line above the buttons",
    ],
    notesForAi: [
      "Each step is `{ id, label, heading?, description?, render, validate?, when?, optional? }`; `validate` returns field errors by name or `null` and may be async",
      "Inside `render`, `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` take a `name` and read the value and the error for it from the wizard; use them instead of wiring `value`, `onChange` and `error` by hand",
      "`WizardReview` rows with `step` get an Edit link that returns to that step; `success` with `WizardSuccess` replaces the steps after `onComplete` succeeds",
      "`onComplete` may return a promise; the main button shows `labels.submitting` until it settles and a rejection is shown in the wizard",
      "`step` and `onStepChange` control the active step by id; `initialStep` only sets the first one",
      "Use `WizardModal` for the modal version",
    ],
  },

  ConfirmDialog: {
    whenToUse: [
      "Confirming a destructive or irreversible action – deleting a rule, a server, a session",
      "Actions that run a request, where the dialog should wait and show the error if it fails",
    ],
    whenNotToUse: [
      "Approving a tool call the agent wants to run – use `ToolApprovalCard` or `ToolApprovalFooter`",
      "Approving a plan – use `PlanApproval`",
      "Undoing chat turns – use `RewindDialog`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On the focused button: confirms or cancels" },
      { keys: ["Escape"], action: "Closes the dialog, unless the confirm action is still running" },
    ],
    accessibility: [
      "With `danger`, Cancel gets the initial focus, so Enter doesn't confirm a destructive action by accident",
      "Without `danger`, the confirm button gets the initial focus",
      "A failed `onConfirm` shows its message in an alert inside the dialog; the confirm button shows a loader while pending",
    ],
    motion: [
      "The dialog fades in and rises 6 px over 240 ms, and closes in 150 ms; the kit theme turns modal transitions off under `prefers-reduced-motion`",
    ],
    responsive: [
      "A small modal, centered; long `message` text wraps",
      "Colors, radius and scrim follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Return the promise from `onConfirm`: the dialog closes when it resolves and stays open with the error when it rejects",
      "Name the affected thing in `title` and `message` – \"Delete rule `Bash(rm *)`\", not \"Are you sure?\"",
      "Outside clicks and Escape are ignored while pending, so don't close it yourself in `onConfirm`",
    ],
  },

  SettingsLayout: {
    whenToUse: [
      "A settings screen with several sections and a navigation beside them",
      "Settings embedded in a page or panel, where the width decides between a side navigation and a section picker",
    ],
    whenNotToUse: [
      "Settings in a modal – use `SettingsModal`",
      "A list of items with a detail pane – use `MasterDetail`",
      "One section with a few rows – use `SettingsSection` and `SettingRow` without the layout",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the search field, the sections and the content" },
      { keys: ["Enter", "Space"], action: "On a section: opens it" },
      { keys: ["ArrowUp", "ArrowDown"], action: "In the narrow section picker: moves through the sections" },
    ],
    accessibility: [
      "The wide navigation is a `nav` landmark labeled by `labels.nav`; the active section has `aria-current=\"page\"`",
      "The narrow section picker is a `Select` with the same label",
      "Disabled sections carry `aria-disabled` and can't be picked",
    ],
    motion: [
      "It has no motion of its own",
    ],
    responsive: [
      "Measures its own width: from `breakpoint` (720 px) the navigation sits beside the content, below it becomes a picker above the content",
      "It stays hidden until the first measurement, so the layout doesn't jump",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "It is controlled: keep `activeId` in state and render the active section's content as `children`",
      "Sections are `{ id, label, icon?, description?, badge?, group?, disabled?, fill? }`; `group` adds headings",
      "Use `fill` for sections that scroll themselves, such as a `MasterDetail` list",
    ],
  },

  SettingsModal: {
    whenToUse: [
      "App settings opened from a menu or a gear button, over the chat",
      "The same sections as `SettingsLayout`, in a large modal with a fixed height",
    ],
    whenNotToUse: [
      "Settings that live on their own page or panel – use `SettingsLayout`",
      "A short question or confirmation – use `ConfirmDialog`",
    ],
    keyboard: [
      { keys: ["Escape"], action: "Closes the modal" },
      { keys: ["Tab"], action: "Moves through the navigation and the content; focus stays inside the modal" },
      { keys: ["Enter", "Space"], action: "On a section: opens it" },
    ],
    accessibility: [
      "A Mantine `Modal` titled by `title`, `Settings` by default, with its focus trap",
      "Inside, the navigation is a labeled `nav` landmark with `aria-current` on the active section",
    ],
    motion: [
      "Opens with the Mantine modal transition; the kit theme turns it off under `prefers-reduced-motion`",
    ],
    responsive: [
      "`70rem` wide by default; full screen below `fullScreenQuery`, `(max-width: 48em)` by default",
      "Inside, the layout switches between side navigation and section picker by its own width",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Takes every `SettingsLayout` prop plus `opened`, `onClose`, `size` and `fullScreenQuery`",
      "Keep `activeId` outside the modal if the last opened section should survive closing it",
    ],
  },

  MasterDetail: {
    whenToUse: [
      "A list of items with the details of the selected one – servers, agents, skills, sessions",
      "Panels that should show both panes when wide and one pane with a back button when narrow",
    ],
    whenNotToUse: [
      "A chat beside a tool panel – use `ChatInspectorLayout`",
      "Settings sections with a navigation – use `SettingsLayout`",
      "Reviewing changed files – use `DiffReview`, which is built on it",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves from the list pane to the detail pane" },
      { keys: ["ArrowLeft", "ArrowRight"], action: "With `resizable`, on the focused divider: resizes the panes" },
    ],
    accessibility: [
      "The pane that is not shown when narrow gets the `hidden` attribute, so it leaves the reading order",
      "The back button is a real button with `labels.back`; it is rendered only when `onBack` is set",
      "With `resizable` the divider is a focusable `separator` with its value in `aria-valuenow`",
    ],
    motion: [
      "It has no motion of its own",
    ],
    responsive: [
      "Measures its own width: from `breakpoint` (720 px) list and detail sit side by side, below it one pane shows at a time",
      "Fills the parent height; each pane scrolls on its own",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `null` as `detail` when nothing is selected; wide layouts then show `emptyDetail` or a default empty state",
      "Pass `onBack` that clears the selection, or narrow screens have no way back to the list",
      "Give the parent a height – the panes take theirs from it",
    ],
  },

  ChatInspectorLayout: {
    whenToUse: [
      "A chat with a side panel for diffs, tasks or files that people open and close while they talk",
      "Several inspector panels switched by tabs next to one chat",
    ],
    whenNotToUse: [
      "A list with a detail pane – use `MasterDetail`",
      "A single artifact beside a message – use `ArtifactPanel`",
    ],
    keyboard: [
      { keys: ["ArrowLeft", "ArrowRight"], action: "On the panel tabs: moves between panels" },
      { keys: ["Escape"], action: "In compact mode: closes the inspector drawer" },
    ],
    accessibility: [
      "The inspector is a `section` labeled by `labels.inspector`; the compact drawer has the same label",
      "With more than one panel, panels are Mantine `Tabs` with tab roles and selection state",
      "Inactive tab panels are unmounted, so their content is not read or focused",
    ],
    motion: [
      "In compact mode the drawer slides in from `drawerPosition`; the kit theme turns the transition off under `prefers-reduced-motion`",
    ],
    responsive: [
      "Measures its own width: below `breakpoint` (900 px), or with `compact`, the inspector moves into a drawer",
      "When wide, the inspector takes `defaultSize` percent of the width and can be dragged; dragging it below 240 px closes it",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Give the root or its flex parent a height, such as `100dvh`; the panes take theirs from it",
      "Control `opened` with `onOpenedChange` – it also fires when someone drags the pane shut",
      "Use `panels` for tabs; `inspector` is ignored when `panels` is set",
    ],
  },

  EntityList: {
    whenToUse: [
      "A selectable list of servers, agents, skills or sessions with search, filters, groups and loading and error states",
      "The list pane of a `MasterDetail` layout",
    ],
    whenNotToUse: [
      "Sessions with previews – use `SessionList`",
      "Background tasks – use `TaskList`",
      "Running commands by name – use `CommandPalette`",
    ],
    keyboard: [
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves to the previous or next item, skipping disabled ones" },
      { keys: ["Home", "End"], action: "Moves to the first or last item" },
      { keys: ["Enter", "Space"], action: "Selects the focused item" },
    ],
    accessibility: [
      "Items form a `listbox` with `option` roles, `aria-selected` and `aria-disabled`",
      "Only one item is in the Tab order at a time; arrows move focus between items",
      "Groups are `group` roles labeled by their header; loading rows sit in an `aria-busy` container",
      "Search and filter controls are labeled by `labels.search` and `labels.filter`",
    ],
    motion: [
      "It has no motion of its own; loading uses Mantine `Skeleton` rows",
    ],
    responsive: [
      "From 480 px wide, up to four filter options show as a segmented control; otherwise as a select",
      "Item titles are cut to one line by default; in narrow containers the title row wraps its badges",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `getId` and `renderItem`; render rows with `EntityListItem` and use its `selected` from the item state",
      "`search` and `filters` are controlled; give them a `filter` function to filter inside the list, or filter `items` yourself",
      "Show `empty` for no items at all; a search with no hits shows `labels.noResults` instead",
    ],
  },

  CommandPalette: {
    whenToUse: [
      "A searchable list of app commands opened with a hotkey such as `mod+K`",
      "Commands with icons, shortcuts and recent items listed first",
    ],
    whenNotToUse: [
      "Slash commands typed in the composer – use `completions` of `InputBar`",
      "Searching previous prompts – use `PromptHistorySearch`",
      "A reference of available commands – use `CommandsHelp`",
    ],
    keyboard: [
      { keys: ["Mod", "K"], action: "With `hotkey` and `onOpen`: opens or closes the palette" },
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves through the results, skipping disabled ones" },
      { keys: ["Enter"], action: "Runs the highlighted command and closes the palette" },
      { keys: ["Escape"], action: "Closes the palette" },
    ],
    accessibility: [
      "The search field is a `combobox` with `aria-controls` and `aria-activedescendant` pointing at the highlighted option",
      "Results are a `listbox` of `option`s with `aria-selected`; sections are labeled groups",
      "Matched characters are marked; shortcuts beside a command are hidden from screen readers",
    ],
    motion: [
      "Opens with the Mantine modal transition; the kit theme turns it off under `prefers-reduced-motion`",
    ],
    responsive: [
      "Full screen below 36em; otherwise the results list is capped at `maxHeight`, 400 px by default",
      "Descriptions are cut to one line",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Commands are `{ id, label, description?, group?, icon?, shortcut?, keywords?, disabled?, onSelect? }`",
      "Without `onOpen` the `hotkey` can only close the palette; set `opened` to `true` in `onOpen`",
      "Keep `recentIds` yourself and add the id in `onSelect`",
    ],
  },

  StatusBadge: {
    whenToUse: [
      "The state of a server, agent, task or tool from one shared set: idle, pending, running, success, warning, error, disabled, needs-auth",
      "Status in lists and headers where all entities should read the same way",
    ],
    whenNotToUse: [
      "Background task counts – use `TaskStatusPill`; elapsed time – `TaskElapsed`",
      "The agent's live activity in the chat – use `AgentStatus`",
    ],
    accessibility: [
      "The status is always written out as text, not only shown by color",
      "Icons and loaders are `aria-hidden`; the text carries the meaning",
    ],
    motion: [
      "`pending` and `running` show a spinning Mantine `Loader`; turn it off with `withIcon={false}`",
    ],
    responsive: [
      "The `dot` variant cuts long labels with an ellipsis",
      "Colors follow the Mantine theme of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Map your own states to the shared `status` values instead of passing colors",
      "Use `label` to translate or rename a status; the color and icon stay",
      "Use `variant=\"dot\"` in dense rows and the default `badge` in headers",
    ],
  },

  ShortcutHint: {
    whenToUse: [
      "Showing a keyboard shortcut next to a command, in a tooltip or in a menu",
      "Shortcuts that use `mod`, which must read ⌘ on macOS and Ctrl elsewhere",
    ],
    whenNotToUse: [
      "A full list of commands and their shortcuts – use `CommandsHelp`",
      "Inline code in text – use `Markdown`",
    ],
    accessibility: [
      "Keys are rendered as `Kbd` elements; the `+` between them is `aria-hidden`",
      "When it sits next to a labeled control, hide it from screen readers and put the shortcut in `aria-keyshortcuts` instead",
    ],
    motion: [
      "It has no motion",
    ],
    responsive: [
      "Stays on one line",
      "Colors and type size follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`keys` takes `\"mod+K\"` or `[\"shift\", \"enter\"]`",
      "The platform is detected after hydration; server rendering uses the non-Mac form, so pass `platform` when it must match on first paint",
    ],
  },

  KeyValueEditor: {
    whenToUse: [
      "Environment variables of an MCP server or a hook",
      "HTTP headers and other name–value pairs, some of them secret",
    ],
    whenNotToUse: [
      "Showing values read-only – use `SchemaValues`",
      "Fields described by a JSON schema – use `ElicitationForm`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through key, value, secret and remove controls row by row" },
      { keys: ["Enter", "Space"], action: "On Add: adds a row and moves focus to its key field" },
    ],
    accessibility: [
      "Each input is labeled with its placeholder and row number, for example `Key 2`",
      "The secret toggle has `aria-pressed`; secret values use a password input",
      "Key errors are shown under the field through the input `error`",
    ],
    motion: [
      "It has no motion of its own",
    ],
    responsive: [
      "Key and value sit side by side in wide containers and stack in narrow ones (container grid)",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`value` is `{ id, key, value, secret? }[]` and `onChange` gets the full list; create rows with `createKeyValuePair`",
      "Pasting `.env` text into a key field expands it into rows",
      "Empty and duplicate keys are always reported; the default `validateKey` is `envKeyValidator` – pass your own for headers",
    ],
  },

  SchemaView: {
    whenToUse: [
      "The parameters of a tool from its JSON schema `inputSchema`",
      "Any object schema people need to read – names, types, required marks, defaults, allowed values",
    ],
    whenNotToUse: [
      "Actual values of a tool call checked against the schema – use `SchemaValues`",
      "A form people fill in from a schema – use `ElicitationForm`",
      "A full MCP tool page – use `McpToolDetail`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On a nested parameter's chevron: expands or collapses it" },
    ],
    accessibility: [
      "Expand buttons are labeled `Expand <name>` or `Collapse <name>` and carry `aria-expanded`",
      "Wide layouts use a real table with column headers",
      "Required parameters show a `required` badge, not only a color",
    ],
    motion: [
      "The chevron turns over 150 ms when a row opens; this has no `prefers-reduced-motion` override",
    ],
    responsive: [
      "Measures its own width: from `breakpoint` (560 px) a table, below it stacked rows",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the schema object as is; `defaultExpandedDepth` (1) decides how deep it opens",
      "A schema without properties shows `labels.empty`",
    ],
  },

  SchemaValues: {
    whenToUse: [
      "The arguments of a tool call shown against the tool's schema",
      "Configuration values with types, required marks and keys the schema doesn't describe",
    ],
    whenNotToUse: [
      "The schema alone, without values – use `SchemaView`",
      "Editing name–value pairs – use `KeyValueEditor`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On a chevron, reveal or Show more button: toggles it" },
    ],
    accessibility: [
      "Expand buttons carry `aria-expanded`; reveal buttons are labeled `Show value <name>` or `Hide value <name>`",
      "Missing optional fields read `labels.notSet`; extra keys get an `extra` badge",
    ],
    motion: [
      "The chevron turns over 150 ms when a row opens; this has no `prefers-reduced-motion` override",
    ],
    responsive: [
      "Measures its own width: from `breakpoint` (560 px) a table, below it stacked rows",
      "Values longer than `maxValueLength` (160 characters) are cut behind Show more",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Fields that look like credentials are masked by default; tune with `maskSecrets` and `isSecret`",
      "Use `hideMissing` to drop optional fields the call didn't set",
    ],
  },

  ValidationErrorsList: {
    whenToUse: [
      "Problems found in one or more settings files, grouped by file",
      "Errors with a path, a suggestion and a link to the docs",
    ],
    whenNotToUse: [
      "A banner that a file is invalid with recovery actions – use `InvalidSettingsNotice`, which embeds this list",
      "Problems in MCP config files – use `McpConfigWarnings`",
      "A chat error – use `ErrorMessage`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through Open file, Docs links and Show more" },
      { keys: ["Enter"], action: "Activates the focused button or link" },
    ],
    accessibility: [
      "Each file is a `section` labeled with the file name",
      "Errors and warnings have different icons, not only colors; icons are `aria-hidden`",
      "Show more carries `aria-expanded`; docs links open in a new tab with `noopener`",
    ],
    motion: [
      "It has no motion of its own",
    ],
    responsive: [
      "Long file names are cut from the start, so the file name stays visible; the full path is in `title`",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Errors are `{ file, message, path?, suggestion?, docsUrl?, severity?, id? }`; identical errors are shown once",
      "Only http and https `docsUrl` values become links",
      "Turn off `withFileHeaders` when the file is already named nearby",
    ],
  },

  InvalidSettingsNotice: {
    whenToUse: [
      "Telling people a settings file was ignored because it failed validation",
      "Offering a way out – open the file or continue without it",
    ],
    whenNotToUse: [
      "Listing the problems on their own – use `ValidationErrorsList`",
      "A failed agent turn – use `ErrorMessage`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through Open file, Continue without this file, Show details and the close button" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
    ],
    accessibility: [
      "Rendered as a Mantine `Alert`, which has the `alert` role",
      "Show details carries `aria-expanded`; the close button is labeled by `labels.close`",
      "A failed `onContinueWithout` shows its message with `role=\"alert\"`",
    ],
    motion: [
      "The details unfold with Mantine `Collapse`; the kit theme turns it off under `prefers-reduced-motion`",
    ],
    responsive: [
      "Buttons wrap under the description when the alert is narrow",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `errors` to get the count, the severity and the details list; pass `count` alone when you only know the number",
      "`onContinueWithout` may return a promise; its button shows a loader until it settles",
      "`severity` is derived from `errors` – any `error` makes the alert red",
    ],
  },

  DiffReview: {
    whenToUse: [
      "Reviewing every file an agent changed, with accept and reject per file or for all",
      "Switching between change sets – uncommitted changes, each agent turn – with `sources`",
    ],
    whenNotToUse: [
      "One file's diff inside a tool call – use `DiffView` or `EditTool`",
      "Only the list of changed files – use `DiffFileList`",
      "One file outside a review – use `DiffFileView`",
    ],
    keyboard: [
      { keys: ["J"], action: "With focus inside the review: opens the next file" },
      { keys: ["K"], action: "With focus inside the review: opens the previous file" },
      { keys: ["ArrowUp", "ArrowDown"], action: "In the file list: moves between files" },
      { keys: ["Enter"], action: "In the file list: opens the focused file" },
    ],
    accessibility: [
      "`j`/`k` are ignored while typing in a field; turn them off with `withHotkeys={false}`",
      "The file counter is a polite live region and the viewed progress bar is labeled with the count",
      "Accept and Reject show the decision by filled versus light buttons and by a text badge in the list",
    ],
    motion: [
      "It has no motion of its own; loading uses skeleton rows",
    ],
    responsive: [
      "From `breakpoint` (900 px) the list and diff sit side by side; below it one pane shows with a back button",
      "Below the breakpoint, or with `compact`, controls turn into ghost buttons and the search hides behind an icon",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Changes are `{ path, status, oldContent?, newContent?, previousPath?, binary?, language? }`; line counts are computed when omitted",
      "`decisions` is a map of path to `accepted` or `rejected` – the kit only shows it, your handlers change the files",
      "`onAccept`, `onReject` and the bulk handlers may return promises; buttons show loaders while they run",
      "Use `DiffReviewModal` to open it over the chat",
    ],
  },

  DiffTimeline: {
    whenToUse: [
      "Showing what a coding agent did to a pull request – live while it works, or as a replay afterwards",
      "Review screens where people want to see when the big changes happened and which files they touched",
    ],
    whenNotToUse: [
      "Reviewing the changes line by line with accept and reject – use `DiffReview`",
      "Hundreds of edits or files – the rows get too thin; group them by folder first",
      "Comparing more than one agent – it shows one run",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Focuses the chart" },
      { keys: ["ArrowLeft", "ArrowRight"], action: "Opens the previous or next edit" },
      { keys: ["Home", "End"], action: "Opens the first or last edit" },
      { keys: ["Escape"], action: "Closes the edit" },
      { keys: ["Enter", "Space"], action: "On a file row: marks its edits on the chart, again to clear" },
    ],
    accessibility: [
      "The chart is one focusable group, readable edit by edit with the arrow keys; a tap opens the nearest edit and a second tap closes it",
      "Each file row is a toggle button with `aria-pressed`: hover, tap or Enter marks its edits on the baseline",
      "The open edit is a polite live region: file, time, totals and the changed lines are read out",
      "The status line is live too, so the file the agent is on is announced while it works",
      "The file list is a labeled list; the bars are decorative and the counts carry the numbers",
    ],
    motion: [
      "While live, the line ends breathe out a soft ring and the agent mark twinkles",
      "Each file's row rises in out of a soft blur when the agent first touches it, its bar grows and every new edit's piece widens into it",
      "A soft wash glides to the row of the file being edited now; the open edit's card fades in at the edit",
      "With `prefers-reduced-motion` every animation and transition is off",
    ],
    responsive: [
      "Default: plain lines on a solid grid, monospace figures, 4px bars. Modern: filled areas, totals on soft pills, a dashed grid, 6px bars",
      "Fills its container; the chart is drawn in pixels of its own width, so the lines stay crisp",
      "Below 440px the totals move under the name, folders hide and counts shorten (4.8K)",
      "`maxRows` rows are shown before the list scrolls, so the card keeps one height however many files the run touches",
      "Colors follow the `--ae-diff-*` tokens of the nearest `AiKitProvider`, in light and dark and in both looks",
    ],
    notesForAi: [
      "Build `edits` from the agent's real file writes: one entry per write with the seconds since the run started, the path and the added and removed line counts",
      "Drive `elapsed` from the run's clock while it works and set `live` until the run ends; leave `elapsed` out for a finished run",
      "Keep the whole list of edits in `edits` and move `elapsed` to replay; do not slice the array, or the scales jump",
      "Pass `diff` with a few changed lines per edit so the edit card shows what changed",
    ],
  },

  DiffFileList: {
    whenToUse: [
      "A list or folder tree of changed files with status, line counts, search and a status filter",
      "The file pane of a custom review layout",
    ],
    whenNotToUse: [
      "A full review with diff and accept/reject – use `DiffReview`",
      "A generic selectable list – use `EntityList`",
    ],
    keyboard: [
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves between files, or between rows of the tree" },
      { keys: ["Home", "End"], action: "In the list view: moves to the first or last file" },
      { keys: ["ArrowRight", "ArrowLeft"], action: "In the tree view: opens or closes a folder" },
      { keys: ["Enter"], action: "Opens the focused file" },
    ],
    accessibility: [
      "The list view is a `listbox`; the tree view is a labeled `tree` named by the file count",
      "Status letters A, M, D, R and U are labeled with the full status name",
      "Viewed files carry a labeled check; decisions are written out in a badge",
      "List and tree toggles carry `aria-pressed`",
    ],
    motion: [
      "Folder chevrons turn over 150 ms",
      "Each row has a bar of its added and removed lines against the largest change in the list; the bars grow from the left when they appear and glide when the counts change",
      "A file that joins the list after the first render rises in out of a soft blur",
      "With `prefers-reduced-motion` every animation and transition is off",
    ],
    responsive: [
      "File names and folders are cut with an ellipsis; deleted files are struck through",
      "`compact` puts search, filter and view toggles in one row",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `selectedPath` and `onSelect` for the selection; `viewedPaths` and `decisions` only show state",
      "The status filter appears only when the files have more than one status",
    ],
  },

  DiffFileView: {
    whenToUse: [
      "The diff of one changed file, unified or side by side, with word changes highlighted",
      "The detail pane of a custom review layout",
    ],
    whenNotToUse: [
      "A diff inside a tool call in the transcript – use `DiffView` or `EditTool`",
      "Reviewing many files – use `DiffReview`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to Copy path, the layout switch and the Show unchanged lines buttons" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
    ],
    accessibility: [
      "Added and removed lines carry hidden `Added line` and `Removed line` text, so the change is read, not only colored",
      "Word changes use `ins` and `del` elements",
      "The Copy path button changes its label to `labels.pathCopied` after copying",
    ],
    motion: [
      "It has no motion of its own",
    ],
    responsive: [
      "The split layout is offered only from `splitMinWidth` (720 px) of its own width; narrower it falls back to unified",
      "Long lines wrap instead of scrolling sideways",
      "Colors follow the `--ae-diff-*` tokens of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `oldContent` and `newContent`; leave one out for added or deleted files and set `binary` for binary files",
      "Files over `maxBytes` (500 KB) show a stub with a Show anyway button",
      "Pass a `highlighter` for syntax colors; the language comes from `change.language` or the file extension",
    ],
  },

  DiffStats: {
    whenToUse: [
      "`+N −M` line counts next to a file name, a turn summary or a review header",
    ],
    whenNotToUse: [
      "The full diff – use `DiffFileView` or `DiffView`",
      "A summary of what an agent turn did – use `TurnSummary`",
    ],
    accessibility: [
      "The `+` and `−` signs carry the meaning, not only the green and red colors",
      "It renders plain text, so give it a nearby label when the numbers alone are unclear",
    ],
    motion: [
      "Without `max` it has no motion; with `max` the bar grows from the left on mount and glides to new counts, and stands still under `prefers-reduced-motion`",
    ],
    responsive: [
      "Stays on one line, in a monospace font in the Default look and the body font in Modern; the bar hides when its list is narrower than 18rem",
      "In Modern a zero count is grey, so a file that only adds or only removes reads at a glance",
      "Colors follow the `--ae-diff-added-text` and `--ae-diff-removed-text` tokens of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass numbers for `additions` and `deletions`; it doesn't compute them from contents",
    ],
  },
};
