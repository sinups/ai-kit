# InputBar

InputBar is the agent composer: multiline input, file attachments, suggestions, send/stop controls, and slot overrides. Hook it up to the Vercel AI SDK in one line.

- Page: https://sinups.github.io/ai-kit/docs/input-bar
- Group: Input
- Import: `import { InputBar } from "@sinups/ai-kit";`

### When to use

- The composer at the bottom of an agent chat – text, attachments, toolbar pickers and the send/stop button in one field
- Chats that need slash commands or mentions (`completions`), prompt history (`history`) or a queue of messages typed while the agent answers (`onQueue`)
- A one-line entry point that unfolds on focus, with `collapsible`

### When not to use

- Editing a message that was already sent – use `EditMessageComposer`
- Answering a question the agent asked inside a tool call – use `QuestionTool`, or pass `questionBar` to dock it above the field
- A whole chat with list, header and composer wired together – use `AgentChat`

### Usage

```tsx
import { InputBar } from "@sinups/ai-kit";

export function Example() {
  return (
    <InputBar
      onSend={({ content }) => console.log(content)}
      status="ready"
      onStop={() => {}}
    />
  );
}
```

### Notes

Collect prompts and attachments in the composer. Supports controlled mode (value/onChange), drag/paste handling, info bar, typing animation, multi-question navigation, and free-form toolbar slots (leftActions/rightActions) for composing model/mode pickers or any custom controls. `collapsible` turns the composer into one line while it is empty and not focused, and unfolds it on a click or a focus — a place to start a conversation that costs a single row on a landing page or next to a page of its own; `collapsedAction` replaces the button at the end of that line, `collapsedWidth` narrows it, and `onExpand` tells the host it opened. `glow` lights colour under the composer while the agent works — three soft bands that drift beneath the card, which turns translucent so they bleed through it; `glow="always"` keeps it burning, the colours are the `--ae-glow-1`…`--ae-glow-4` tokens, and `prefers-reduced-motion` stops the drift. The folded line is its own shape, not the usual composer: it takes `--ae-input-radius-collapsed` so it reads as a pill, keeps one filled button in the corner for both states, and springs open over `--ae-duration-unfold` with `--ae-ease-spring`. The folded line keeps the same field, so attachments, completions and history work the moment it unfolds.

### Examples

#### Basic input

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
/>
```

#### Folded to one line

```tsx
<InputBar
  collapsible
  collapsedWidth={320}
  placeholder="Ask anything"
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
  leftActions={<ModelPicker models={models} value={model} onChange={setModel} />}
/>
```

#### Colour while the agent works

```tsx
<InputBar
  glow
  status={status}
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
/>
```

#### With attachments

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  onAttach={onAttach}
  attachedImages={images}
  attachedFiles={files}
  onRemoveImage={onRemoveImage}
  onRemoveFile={onRemoveFile}
/>
```

#### Focus outline

```tsx
<div style={{ "--ae-input-focus-outline": "var(--mantine-color-cyan-5)" } as React.CSSProperties }>
  <InputBar
    onSend={handleSend}
    status="ready"
    onStop={handleStop}
    autoFocus
  />
</div>
```

#### Info bar

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  infoBar={{
    title: "Syncing workspace",
    description: "We will keep watching for changes.",
    onClose: () => {},
  }}
/>
```

#### Info bar (bottom)

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  infoBar={{
    title: "Syncing workspace",
    description: "We will keep watching for changes.",
    onClose: () => {},
    position: "bottom",
  }}
/>
```

#### Question bar

```tsx
const questions = [
  {
    kind: "single",
    title: "Which direction should I take?",
    options: [
      { id: "small", label: "Small patch" },
      { id: "full", label: "Full refactor" },
    ],
    allowCustom: true,
  },
  {
    kind: "single",
    title: "How cautious should the rollout be?",
    options: [
      { id: "safe", label: "Safe and incremental" },
      { id: "fast", label: "Fast rollout" },
    ],
    allowCustom: true,
  },
];

<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  questionBar={{
    id: "question-1",
    questions,
    submitLabel: "Submit",
    skipLabel: "Skip",
    onSubmit: (answer, { questionIndex }) => console.log(questionIndex, answer),
    onSkip: ({ questionIndex }) => console.log("skipped", questionIndex),
  }}
/>
```

#### Toolbar actions (model + mode)

```tsx
import { InputBar } from "@sinups/ai-kit";
import { ModelPicker } from "@sinups/ai-kit";
import { ModeSelector } from "@sinups/ai-kit";
import { IconPointer, IconBulb } from "@tabler/icons-react";

const models = [
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
];

const modes = [
  { id: "agent", label: "Agent", icon: IconPointer },
  { id: "plan", label: "Plan", icon: IconBulb },
];

<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  leftActions={
    <>
      <ModeSelector modes={modes} defaultValue="agent" />
      <ModelPicker models={models} defaultValue="llama-3.3-70b" />
    </>
  }
/>
```

#### Commands and mentions

```tsx
const completions: CompletionSource[] = [
  {
    trigger: "/",
    items: [
      { value: "review", label: "/review", description: "Review the current diff", group: "Commands" },
      { value: "compact", label: "/compact", description: "Summarize the conversation", group: "Commands" },
    ],
  },
  { trigger: "@", items: async (query) => searchPeople(query) },
];

<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  completions={completions}
/>
```

#### Message queue

```tsx
<InputBar
  status="streaming"
  onSend={handleSend}
  onStop={handleStop}
  onQueue={({ content }) => setQueue((prev) => [...prev, { id: crypto.randomUUID(), content }])}
  queuedMessages={queue}
  onRemoveQueued={(id) => setQueue((prev) => prev.filter((item) => item.id !== id))}
/>
```

#### Full-width composer

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  contentWidth="100%"
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| onSend (required) | `(message: { role: 'user'; content: string }) => void` |  |  |
| status (required) | `ChatStatus` |  |  |
| onStop (required) | `() => void` |  |  |
| placeholder | `string` |  |  |
| className | `string` |  |  |
| style | `React.CSSProperties` |  |  |
| contentWidth | `ContentWidth` |  | Max width of the composer: a number in px or any CSS width, `420px` by default. Pass `'100%'` for a full-width chat |
| onAttach | `() => void` |  | Renders the attach button when provided |
| attachedImages | `AttachedImage[]` | `[]` |  |
| attachedFiles | `AttachedFile[]` | `[]` |  |
| onRemoveImage | `(id: string) => void` |  |  |
| onRemoveFile | `(id: string) => void` |  |  |
| onCancelFile | `(id: string) => void` |  | Stops the upload of a staged image or file |
| onRetryFile | `(id: string) => void` |  | Starts a failed upload of a staged image or file again |
| blockSendWhileUploading | `boolean` | `true` | Keeps Send off while an attachment has `status: 'uploading'`, `true` by default |
| onPaste | `(e: React.ClipboardEvent) => void` |  |  |
| contextItems | `InputContextItem[]` | `[]` | Context chips above the text, for example the open document; the host keeps `removed` |
| onRemoveContext | `(id: string) => void` |  | Renders a remove button on every context chip |
| onRestoreContext | `(id: string) => void` |  | Shows removed context items as a line that brings them back |
| isDragOver | `boolean` |  | Highlights the field border while files are dragged over it |
| enableImagePreview | `boolean` | `true` | Opens a staged image attachment in a fullscreen lightbox on click, `true` by default |
| value | `string` |  | Controlled input value |
| onChange | `(value: string) => void` |  |  |
| disabled | `boolean` |  |  |
| autoFocus | `boolean` |  |  |
| suggestions | `InputSuggestions` | `[]` | Suggestion pills rendered above the field, never below it |
| typingAnimation | `{ text: string; duration: number; image?: string; isActive: boolean; onComplete: () => void; }` |  | Simulated typing shown in place of the textarea, for demos |
| infoBar | `{ title?: string; description?: string; onClose?: () => void; position?: 'top' \| 'bottom'; action?: { label: string; onClick: () => void; }; }` |  | Dismissible message strip above or below the field |
| questionBar | `{ id: string; questions: QuestionConfig[]; questionIndex?: number; totalQuestions?: number; onPreviousQuestion?: () => void; onNextQuestion?: () => void; submitLabel?: string; skipLabel?: string; allowSkip?: boolean; onSubmit: (answer: QuestionAnswer, meta: { questionIndex: number }) => void; onSkip?: (meta: { questionIndex: number }) => void; }` |  | Inline question panel docked above the field. Changing `id` starts a new question set: the active index and stored answers are reset. |
| completions | `CompletionSource[]` |  | Trigger-based autocomplete lists, for example slash commands on `/` and mentions on `@` |
| queuedMessages | `QueuedMessage[]` | `[]` | Messages waiting to be sent after the current response, shown above the field |
| onRemoveQueued | `(id: string) => void` |  | Renders a remove button on every queued message |
| onQueue | `(message: { role: 'user'; content: string }) => void` |  | When set, submitting while the response is streaming queues the message instead of ignoring it |
| collapsible | `boolean` | `false` | Shrinks the composer to one line while it is empty and not focused, and unfolds it on a click or a focus: a place to start a conversation that costs one row until it is needed. |
| collapsedAction | `React.ReactNode` |  | Button shown at the end of the collapsed line, the send button by default |
| collapsedWidth | `number \| string` |  | Width of the collapsed line, for example `420` or `'60%'`; the full width by default |
| glow | `boolean \| 'always'` | `false` | Colour drifting under the composer while the agent works, `false` by default; `'always'` keeps it burning. The colours are the `--ae-glow-*` tokens, so they can be the ones of the host. |
| onExpand | `() => void` |  | Called when the collapsed composer unfolds |
| leftActions | `React.ReactNode` |  | Content rendered on the left of the toolbar, next to the attachment button |
| rightActions | `React.ReactNode` |  | Content rendered on the right of the toolbar, before the send button |
| pasteCollapseThreshold | `PasteCollapseThreshold \| false` |  | Pastes at or above the threshold collapse into an attachment chip and are expanded again in `onSend`; `false` turns collapsing off. 10000 characters or 50 lines by default |
| history | `string[]` |  | Previously sent prompts, oldest first: ArrowUp in an empty field or at the start of the text shows older ones, ArrowDown returns to the draft |
| historySearchHotkey | `string \| null` | `'mod+R'` | Hotkey that opens the prompt history search over `history`, `mod+R` by default; `null` turns it off |
| onHistorySearch | `() => void` |  | Called by the history search hotkey instead of opening the built-in dialog |
| labels | `Partial<InputBarLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter: Sends the message; while the agent answers it queues it when `onQueue` is set
- Shift / Enter: Inserts a new line
- ArrowUp / ArrowDown: With `history`: in an empty field or with the caret at the start, walks through older prompts and back to the draft
- Mod / R: Opens the prompt history search; the hotkey is `historySearchHotkey`, `null` turns it off
- ArrowUp / ArrowDown: While the completion list is open: moves through the items
- Enter / Tab: While the completion list is open: inserts the highlighted item
- Escape: Closes the completion list for the current token

### Accessibility

- The send button is a real button whose `aria-label` follows the state – `labels.send`, `labels.stop` or `labels.waitForUploads`
- With `completions` the textarea carries `aria-haspopup="listbox"` and `aria-expanded`; keys pressed during IME composition are ignored
- A collapsed composer makes its toolbar `inert`, so hidden controls are not reachable by Tab
- Remove buttons of context chips, queued messages and pasted text have their own labels in `labels`

### Motion

- The context and attachment row unfolds by animating its height; the info bar fades in over 150 ms
- With `collapsible`, the field widens and grows when focused, using `--ae-duration-unfold`
- With `glow`, colored bands drift under the field while the agent works; `glow="always"` keeps them on
- With `prefers-reduced-motion` the glow stops drifting and the unfold and width changes switch instantly

### Responsive behavior

- Centered and capped at `contentWidth`; pass `'100%'` for a full-width chat; `collapsedWidth` sets the width of the folded line
- The textarea grows from one to five rows and then scrolls
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `status` from `useChat()` and wire `onStop`; `onSend` receives `{ role: 'user', content }` with collapsed pastes already expanded
- The host owns uploads: give `attachedImages`/`attachedFiles` a `status` of `uploading`, `done` or `error`; Send stays off while one uploads unless `blockSendWhileUploading` is `false`
- `history` is oldest first; without `onHistorySearch` the built-in `PromptHistorySearch` dialog is used
- A `/` completion trigger only fires at the start of a line; `items` can be an array or an async resolver of the query
