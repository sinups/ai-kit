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
- A single-line search or filter field – use a Mantine `TextInput`; the composer is for prompts that are sent

### Usage

```tsx
import { useState } from "react";
import { Button, Group, Text } from "@mantine/core";
import {
  IconBrandGmail,
  IconBrandNotion,
  IconBrandSlack,
  IconFolderFilled,
  IconHandStop,
  IconSparkles,
} from "@tabler/icons-react";
import {
  InputBar,
  MicButton,
  ModeSelector,
  ModelPicker,
  type ChatStatus,
  type MicState,
  type ModeOption,
  type ModelOption,
} from "@sinups/ai-kit";

const modes: ModeOption[] = [
  { id: "ask", label: "Request approval", icon: IconHandStop, description: "Asks before every edit and command" },
  { id: "edits", label: "Accept edits", description: "Edits files, asks before commands" },
  { id: "auto", label: "Full access", description: "Runs without asking" },
];

const models: ModelOption[] = [
  { id: "auto", name: "Auto", description: "Picks per message", icon: <IconSparkles /> },
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
];

export function Composer({
  status,
  send,
  stop,
  attach,
}: {
  status: ChatStatus;
  send: (message: { role: "user"; content: string }) => void;
  stop: () => void;
  attach: () => void;
}) {
  const [mic, setMic] = useState<MicState>("idle");
  return (
    <InputBar
      contentWidth={560}
      placeholder="Start by typing..."
      status={status}
      onSend={send}
      onStop={stop}
      onAttach={attach}
      leftActions={<ModeSelector modes={modes} defaultValue="ask" />}
      rightActions={
        <>
          <ModelPicker models={models} defaultValue="auto" />
          <MicButton state={mic} onToggle={() => setMic((state) => (state === "listening" ? "idle" : "listening"))} />
        </>
      }
      footer={
        <Group justify="space-between" gap={0} wrap="nowrap" w="100%" miw={0}>
          <Button variant="subtle" color="gray" size="compact-sm" c="inherit" fw={400} leftSection={<IconFolderFilled size={14} />}>
            <Text span inherit truncate="end" miw={0}>Work in a folder</Text>
          </Button>
          <Button
            variant="subtle"
            color="gray"
            size="compact-sm"
            c="inherit"
            fw={400}
            rightSection={
              <Group gap={4} wrap="nowrap" aria-hidden>
                <IconBrandGmail size={14} />
                <IconBrandSlack size={14} />
                <IconBrandNotion size={14} />
              </Group>
            }
          >
            <Text span inherit truncate="end" miw={0}>Connect apps</Text>
          </Button>
        </Group>
      }
    />
  );
}
```

### Notes

Collect prompts and attachments in the composer. Supports controlled mode (value/onChange), drag/paste handling, info bar, typing animation, multi-question navigation, and free-form toolbar slots (leftActions/rightActions) for composing model/mode pickers or any custom controls. `collapsible` turns the composer into one line while it is empty and not focused, and unfolds it on a click or a focus — a place to start a conversation that costs a single row on a landing page or next to a page of its own; `collapsedAction` replaces the button at the end of that line, `collapsedWidth` narrows it, and `onExpand` tells the host it opened. `glow` lights colour under the composer while the agent works — three soft bands that drift beneath the card, which turns translucent so they bleed through it; `glow="always"` keeps it burning, the colours are the `--ae-glow-1`…`--ae-glow-4` tokens, and `prefers-reduced-motion` stops the drift. The folded line is its own shape, not the usual composer: it takes `--ae-input-radius-collapsed` so it reads as a pill, keeps one filled button in the corner for both states, and springs open over `--ae-duration-unfold` with `--ae-ease-spring`. The folded line keeps the same field, so attachments, completions and history work the moment it unfolds. Messages typed while the agent answers go to `onQueue`; pass them back as `queuedMessages` and they stand above the field on one tray, the next one marked, four rows tall before the list scrolls. `disabled` turns off the field, the attach button and Send; Stop stays available. The field is named by its placeholder, or by `labels.message` when you set it. `footer` puts a tray under the field for the working folder, connected apps or any other context that belongs to the next message.

### Examples

#### Composer with a mode, a model, a mic and a tray

```tsx
<InputBar
  contentWidth={560}
  placeholder="Start by typing..."
  status={status}
  onSend={send}
  onStop={stop}
  onAttach={attach}
  leftActions={<ModeSelector modes={modes} defaultValue="ask" />}
  rightActions={
    <>
      <ModelPicker models={models} defaultValue="auto" />
      <MicButton state={mic} onToggle={toggleMic} />
    </>
  }
  footer={
    <Group justify="space-between" gap={0} wrap="nowrap" w="100%" miw={0}>
      <Button variant="subtle" color="gray" size="compact-sm" c="inherit" fw={400} leftSection={<IconFolderFilled size={14} />}>
        <Text span inherit truncate="end" miw={0}>Work in a folder</Text>
      </Button>
      <Button variant="subtle" color="gray" size="compact-sm" c="inherit" fw={400} rightSection={
        <Group gap={4} wrap="nowrap" aria-hidden visibleFrom="xs">
          <IconBrandGmail size={14} />
          <IconBrandSlack size={14} />
          <IconBrandNotion size={14} />
        </Group>
      }>
        <Text span inherit truncate="end" miw={0}>Connect apps</Text>
      </Button>
    </Group>
  }
/>
```

#### Full toolbar

```tsx
<InputBar
  placeholder="Ask, / for commands, @ to mention"
  status={status}
  onSend={send}
  onStop={stop}
  onAttach={attach}
  leftActions={<ModeSelector modes={modes} defaultValue="ask" />}
  rightActions={
    <>
      <Group gap={4} wrap="nowrap" visibleFrom="xs">
        <ContextUsage used={usage.used} total={usage.total} />
        <EffortSelector variant="inline" value={effort} onChange={setEffort} />
      </Group>
      <ModelPicker models={models} defaultValue="auto" />
      <MicButton state={mic} onToggle={toggleMic} />
    </>
  }
/>
```

#### Basic input

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
/>
```

#### While the agent answers

```tsx
<InputBar
  status="streaming"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
/>
```

#### Long text: grows, then scrolls

```tsx
<InputBar
  value={draft}
  onChange={setDraft}
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
/>
```

#### Upload failed

```tsx
<InputBar
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
  attachedFiles={[
    { id: "report", filename: "quarterly-report.pdf", size: 482000, status: "error", error: "Upload failed" },
  ]}
  onRetryFile={retry}
  onRemoveFile={remove}
/>
```

#### Disabled

```tsx
// The mode and model pickers turn off with the composer; pass disabled={false} to keep one on
<InputBar
  disabled
  placeholder="Sign in to send messages"
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
  leftActions={<ModeSelector modes={modes} defaultValue="ask" />}
  rightActions={<ModelPicker models={models} defaultValue="auto" />}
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

#### Footer tray

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  onAttach={onAttach}
  footer={
    <Group gap={4} wrap="nowrap">
      <Button variant="subtle" color="gray" size="compact-sm" c="inherit" leftSection={<IconFolder size={14} />}>
        Work in a folder
      </Button>
      <Button variant="subtle" color="gray" size="compact-sm" c="inherit" leftSection={<IconPlug size={14} />}>
        Connect apps
      </Button>
    </Group>
  }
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
import { IconBulb, IconPointer } from "@tabler/icons-react";
import {
  InputBar,
  ModeSelector,
  ModelPicker,
  type InputBarProps,
  type ModeOption,
  type ModelOption,
} from "@sinups/ai-kit";

const models: ModelOption[] = [
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
];

const modes: ModeOption[] = [
  { id: "agent", label: "Agent", icon: IconPointer },
  { id: "plan", label: "Plan", icon: IconBulb },
];

export function Composer({ onSend, onStop }: Pick<InputBarProps, "onSend" | "onStop">) {
  return (
    <InputBar
      onSend={onSend}
      status="ready"
      onStop={onStop}
      leftActions={
        <>
          <ModeSelector modes={modes} defaultValue="agent" />
          <ModelPicker models={models} defaultValue="llama-3.3-70b" />
        </>
      }
    />
  );
}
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
| onSend (required) | `(message: { role: 'user'; content: string }) => void` |  | Called on Enter or Send with the trimmed text, collapsed pastes expanded; not called for an empty or whitespace-only field |
| status (required) | `ChatStatus` |  | Chat status from `useChat()`: `submitted` and `streaming` turn Send into Stop, `ready` and `error` allow sending |
| onStop (required) | `() => void` |  | Called by Stop while `status` is `submitted` or `streaming` |
| placeholder | `string` |  | Placeholder of the empty field, `Send a message...` by default; names the field when `labels.message` is empty |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| contentWidth | `ContentWidth` |  | Max width of the composer: a number in px or any CSS width, `420px` by default. Pass `'100%'` for a full-width chat |
| onAttach | `() => void` |  | Renders the attach button when provided |
| attachedImages | `AttachedImage[]` | `[]` | Staged images shown as chips above the text; the host owns them and their upload `status` |
| attachedFiles | `AttachedFile[]` | `[]` | Staged files shown as chips above the text; the host owns them and their upload `status` |
| onRemoveImage | `(id: string) => void` |  | Renders a remove button on every staged image |
| onRemoveFile | `(id: string) => void` |  | Renders a remove button on every staged file |
| onCancelFile | `(id: string) => void` |  | Stops the upload of a staged image or file |
| onRetryFile | `(id: string) => void` |  | Starts a failed upload of a staged image or file again |
| blockSendWhileUploading | `boolean` | `true` | Keeps Send off while an attachment has `status: 'uploading'`, `true` by default |
| onPaste | `(e: React.ClipboardEvent) => void` |  | Called on every paste into the field, before a long paste is collapsed into a chip; read files from `clipboardData` here |
| contextItems | `InputContextItem[]` | `[]` | Context chips above the text, for example the open document; the host keeps `removed` |
| onRemoveContext | `(id: string) => void` |  | Renders a remove button on every context chip |
| onRestoreContext | `(id: string) => void` |  | Shows removed context items as a line that brings them back |
| isDragOver | `boolean` |  | Highlights the field border while files are dragged over it |
| enableImagePreview | `boolean` | `true` | Opens a staged image attachment in a fullscreen lightbox on click, `true` by default |
| value | `string` |  | Controlled input value |
| onChange | `(value: string) => void` |  | Called with the new text on every change, and with `''` after a send; required with `value` |
| disabled | `boolean` |  | Turns off the field, the attach button and Send; Stop stays available while the agent answers. Kit controls in `leftActions` and `rightActions` (ModeSelector, ModelPicker, EffortSelector, ContextUsage, MicButton) turn off with it unless they get `disabled={false}` |
| autoFocus | `boolean` |  | Focuses the field on mount |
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
| footer | `React.ReactNode` |  | Content of a tray under the field, for example the working folder or connected apps |
| pasteCollapseThreshold | `PasteCollapseThreshold \| false` |  | Pastes at or above the threshold collapse into an attachment chip and are expanded again in `onSend`; `false` turns collapsing off. 10000 characters or 50 lines by default |
| history | `string[]` |  | Previously sent prompts, oldest first: ArrowUp in an empty field or at the start of the text shows older ones, ArrowDown returns to the draft |
| historySearchHotkey | `string \| null` | `'mod+R'` | Hotkey that opens the prompt history search over `history`, `mod+R` by default; `null` turns it off |
| onHistorySearch | `() => void` |  | Called by the history search hotkey instead of opening the built-in dialog |
| labels | `Partial<InputBarLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter: Sends the message; while the agent answers it queues it when `onQueue` is set
- Shift / Enter: Inserts a new line
- ArrowUp / ArrowDown: While the completion list is open: moves through the items. Otherwise, with `history`, in an empty field or with the caret at the start: walks through older prompts and back to the draft
- Mod / R: Opens the prompt history search; the hotkey is `historySearchHotkey`, `null` turns it off
- Enter / Tab: While the completion list is open: inserts the highlighted item
- Escape: Closes the completion list for the current token; it does not stop the agent – wire Stop to your own shortcut if you need one
- Enter / Space: On × of a queued message: removes it and moves focus to the next ×, the previous one, or back to the field

### Accessibility

- The field is named by `labels.message` when it is set, and by its placeholder otherwise
- The send button is a real button whose `aria-label` follows the state – `labels.send`, `labels.stop` or `labels.waitForUploads`; with nothing to send it is `aria-disabled` and stays in the Tab order. The button of a folded line follows the same names; with text it is `aria-disabled` while files upload, and on an empty line it focuses the field
- With `completions` the field carries `aria-haspopup="listbox"`, `aria-expanded`, `aria-autocomplete="list"`, `aria-controls` and `aria-activedescendant`, so the highlighted item is read while focus stays in the text; keys pressed during IME composition are ignored
- Queued messages are a list named by `labels.queued`; their number is announced through a polite live region with `labels.queuedCount`. Removing one never drops focus on the page
- `disabled` turns off the field, the attach button and Send; Stop stays available while the agent answers. The kit controls in `leftActions` and `rightActions` – `ModeSelector`, `ModelPicker`, `EffortSelector`, `ContextUsage` and `MicButton` – turn off with it; a control that should stay usable gets `disabled={false}`. Pass the same `disabled` to controls of your own
- A collapsed composer and a closed info bar are `inert`, so hidden controls are not reachable by Tab
- Remove buttons of context chips, queued messages and pasted text have their own labels in `labels`; the focus ring of Send is round like the button

### Motion

- The context and attachment row unfolds by animating its height over 200 ms on `--ae-ease`; the info bar fades in over 150 ms
- In the Modern look a new queued message rises 4 px and fades in over 260 ms (`--ae-input-queue-in-duration`); in Default it appears at once
- Send fades between empty and ready over 150 ms; in the Modern look Stop scales in from 85 % over 220 ms and Send and the attach button press to 97 % over 120 ms on `--ae-ease` (`--ae-input-stop-in-duration`, `--ae-input-press-scale`)
- With `collapsible`, the field widens and grows when focused, using `--ae-duration-unfold`
- With `glow`, colored bands drift under the field while the agent works; `glow="always"` keeps them on
- With `prefers-reduced-motion` nothing moves: the glow, the unfold, the width, the padding, the info bar, the context row, the queue, the press and the typing caret stand still; colors still change

### Responsive behavior

- Centered and capped at `contentWidth`; pass `'100%'` for a full-width chat; `collapsedWidth` sets the width of the folded line
- The text grows from one to five rows and then scrolls; in the Modern look it starts at two rows and scrolls after four
- Modern sizes, like the affectUI chat composer: 15px text on 24px lines (`--ae-input-text-font-size`, `--ae-input-text-line-height`), 16px around the text, 32px attach, mic and send buttons, a 32px context ring and 15px mode, model and effort pickers in the toolbar, all with the 8px field radius; a folded `collapsible` line keeps 20px lines (`--ae-input-collapsed-line-height`). For a centered start screen 680px is the width of their composer
- On touch screens the toolbar stays one row: the attach and send buttons keep their size and answer in a 40 px area around them, pickers shrink and cut their labels before anything wraps
- Below 36em, in both looks, the pickers in the toolbar show only their picture and the chevron – the model tile, the mode icon – and the name stays in the accessible label; a mode without an icon keeps its name
- The queue grows to four messages and then scrolls inside its tray
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- A full composer is `InputBar` plus parts of the kit, not a new component: `ModeSelector` in `leftActions`; in `rightActions`, left to right, `ContextUsage`, `EffortSelector variant="inline"`, `ModelPicker` and `MicButton` (Send is built in, attach comes from `onAttach`); the working folder and connected apps in `footer`. The toolbar sizes them, so do not pass `size` to them. In Modern every control there is 32px with the 8px field radius, pickers with 15/22 text. In Default attach, the mode and model pickers, the context ring, the mic and Send are 28px, and the inline `EffortSelector` stays a compact 20px button with 12px medium text. Below 36em a 280px composer holds attach, one picker, the model, the mic and Send: wrap `ContextUsage` and `EffortSelector` in `<Group gap={4} wrap="nowrap" visibleFrom="xs">` as in the Full toolbar example, or the left pickers end up under the right ones. Set `contentWidth` to the width of your column (`420px` by default), for example `560` for a centered start screen or `'100%'` in a chat
- Pass `status` from `useChat()` and wire `onStop`; `onSend` receives `{ role: 'user', content }` with collapsed pastes already expanded and the text trimmed; an empty or whitespace-only field is never sent, so staged attachments alone do not send – read them from your own state in `onSend`
- In controlled mode pass both `value` and `onChange`: the composer clears itself by calling `onChange('')` after a send
- The host owns uploads: give `attachedImages`/`attachedFiles` a `status` of `uploading`, `done` or `error`; Send stays off while one uploads unless `blockSendWhileUploading` is `false`
- For a queue keep the messages in state: append in `onQueue`, pass them as `queuedMessages`, drop one in `onRemoveQueued`, and send the first when the response finishes
- `history` is oldest first; without `onHistorySearch` the built-in `PromptHistorySearch` dialog is used
- A `/` completion trigger only fires at the start of a line; `items` can be an array or an async resolver of the query
- Translate `labels.message`, `labels.queued`, `labels.queuedNext` and `labels.queuedCount` with the rest of the UI
