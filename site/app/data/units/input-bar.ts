import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: 'InputBar',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { useState } from "react";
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
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Collect prompts and attachments in the composer. Supports controlled mode (value/onChange), drag/paste handling, info bar, typing animation, multi-question navigation, and free-form toolbar slots (leftActions/rightActions) for composing model/mode pickers or any custom controls. `collapsible` turns the composer into one line while it is empty and not focused, and unfolds it on a click or a focus — a place to start a conversation that costs a single row on a landing page or next to a page of its own; `collapsedAction` replaces the button at the end of that line, `collapsedWidth` narrows it, and `onExpand` tells the host it opened. `glow` lights colour under the composer while the agent works — three soft bands that drift beneath the card, which turns translucent so they bleed through it; `glow="always"` keeps it burning, the colours are the `--ae-glow-1`…`--ae-glow-4` tokens, and `prefers-reduced-motion` stops the drift. The folded line is its own shape, not the usual composer: it takes `--ae-input-radius-collapsed` so it reads as a pill, keeps one filled button in the corner for both states, and springs open over `--ae-duration-unfold` with `--ae-ease-spring`. The folded line keeps the same field, so attachments, completions and history work the moment it unfolds. Messages typed while the agent answers go to `onQueue`; pass them back as `queuedMessages` and they stand above the field on one tray, the next one marked, four rows tall before the list scrolls. `disabled` turns off the field, the attach button and Send; Stop stays available. The field is named by its placeholder, or by `labels.message` when you set it. `footer` puts a tray under the field for the working folder, connected apps or any other context that belongs to the next message.',
      },
      {
        type: 'example',
        title: 'Composer with a mode, a model, a mic and a tray',
        previewId: 'InputBar/composer',
        code: `<InputBar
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
/>`,
      },
      {
        type: 'example',
        title: 'Full toolbar',
        previewId: 'InputBar/full-toolbar',
        code: `<InputBar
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
/>`,
      },
      {
        type: 'example',
        title: 'Basic input',
        previewId: 'InputBar/basic',
        code: `<InputBar\n  onSend={handleSend}\n  status="ready"\n  onStop={handleStop}\n/>`,
      },
      {
        type: 'example',
        title: 'While the agent answers',
        previewId: 'InputBar/running',
        code: `<InputBar
  status="streaming"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
/>`,
      },
      {
        type: 'example',
        title: 'Long text: grows, then scrolls',
        previewId: 'InputBar/long',
        code: `<InputBar
  value={draft}
  onChange={setDraft}
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
/>`,
      },
      {
        type: 'example',
        title: 'Upload failed',
        previewId: 'InputBar/upload-error',
        code: `<InputBar
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
  attachedFiles={[
    { id: "report", filename: "quarterly-report.pdf", size: 482000, status: "error", error: "Upload failed" },
  ]}
  onRetryFile={retry}
  onRemoveFile={remove}
/>`,
      },
      {
        type: 'example',
        title: 'Disabled',
        previewId: 'InputBar/disabled',
        code: `// The mode and model pickers turn off with the composer; pass disabled={false} to keep one on
<InputBar
  disabled
  placeholder="Sign in to send messages"
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  onAttach={onAttach}
  leftActions={<ModeSelector modes={modes} defaultValue="ask" />}
  rightActions={<ModelPicker models={models} defaultValue="auto" />}
/>`,
      },
      {
        type: 'example',
        title: 'Folded to one line',
        previewId: 'InputBar/collapsible',
        code: `<InputBar\n  collapsible\n  collapsedWidth={320}\n  placeholder="Ask anything"\n  status="ready"\n  onSend={handleSend}\n  onStop={handleStop}\n  onAttach={onAttach}\n  leftActions={<ModelPicker models={models} value={model} onChange={setModel} />}\n/>`,
      },
      {
        type: 'example',
        title: 'Colour while the agent works',
        previewId: 'InputBar/glow',
        code: `<InputBar\n  glow\n  status={status}\n  onSend={handleSend}\n  onStop={handleStop}\n  onAttach={onAttach}\n/>`,
      },
      {
        type: 'example',
        title: 'With attachments',
        previewId: 'InputBar/attachments',
        code: `<InputBar\n  onSend={handleSend}\n  status="ready"\n  onStop={handleStop}\n  onAttach={onAttach}\n  attachedImages={images}\n  attachedFiles={files}\n  onRemoveImage={onRemoveImage}\n  onRemoveFile={onRemoveFile}\n/>`,
      },
      {
        type: 'example',
        title: 'Focus outline',
        previewId: 'InputBar/outline',
        code: `<div style={{ "--ae-input-focus-outline": "var(--mantine-color-cyan-5)" } as React.CSSProperties }>\n  <InputBar\n    onSend={handleSend}\n    status="ready"\n    onStop={handleStop}\n    autoFocus\n  />\n</div>`,
      },
      {
        type: 'example',
        title: 'Info bar',
        previewId: 'InputBar/info',
        code: `<InputBar\n  onSend={handleSend}\n  status="ready"\n  onStop={handleStop}\n  infoBar={{\n    title: "Syncing workspace",\n    description: "We will keep watching for changes.",\n    onClose: () => {},\n  }}\n/>`,
      },
      {
        type: 'example',
        title: 'Info bar (bottom)',
        previewId: 'InputBar/info-bottom',
        code: `<InputBar\n  onSend={handleSend}\n  status="ready"\n  onStop={handleStop}\n  infoBar={{\n    title: "Syncing workspace",\n    description: "We will keep watching for changes.",\n    onClose: () => {},\n    position: "bottom",\n  }}\n/>`,
      },
      {
        type: 'example',
        title: 'Footer tray',
        previewId: 'InputBar/footer',
        code: `<InputBar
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
/>`,
      },
      {
        type: 'example',
        title: 'Question bar',
        previewId: 'InputBar/question',
        code: `const questions = [\n  {\n    kind: "single",\n    title: "Which direction should I take?",\n    options: [\n      { id: "small", label: "Small patch" },\n      { id: "full", label: "Full refactor" },\n    ],\n    allowCustom: true,\n  },\n  {\n    kind: "single",\n    title: "How cautious should the rollout be?",\n    options: [\n      { id: "safe", label: "Safe and incremental" },\n      { id: "fast", label: "Fast rollout" },\n    ],\n    allowCustom: true,\n  },\n];\n\n<InputBar\n  onSend={handleSend}\n  status="ready"\n  onStop={handleStop}\n  questionBar={{\n    id: "question-1",\n    questions,\n    submitLabel: "Submit",\n    skipLabel: "Skip",\n    onSubmit: (answer, { questionIndex }) => console.log(questionIndex, answer),\n    onSkip: ({ questionIndex }) => console.log("skipped", questionIndex),\n  }}\n/>`,
      },
      {
        type: 'example',
        title: 'Toolbar actions (model + mode)',
        previewId: 'InputBar/toolbar-actions',
        code: `import { IconBulb, IconPointer } from "@tabler/icons-react";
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
}`,
      },
      {
        type: 'example',
        title: 'Commands and mentions',
        previewId: 'InputBar/completions',
        code: `const completions: CompletionSource[] = [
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
/>`,
      },
      {
        type: 'example',
        title: 'Message queue',
        previewId: 'InputBar/queue',
        code: `<InputBar
  status="streaming"
  onSend={handleSend}
  onStop={handleStop}
  onQueue={({ content }) => setQueue((prev) => [...prev, { id: crypto.randomUUID(), content }])}
  queuedMessages={queue}
  onRemoveQueued={(id) => setQueue((prev) => prev.filter((item) => item.id !== id))}
/>`,
      },
      {
        type: 'example',
        title: 'Full-width composer',
        previewId: 'InputBar/full-width',
        code: `<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  contentWidth="100%"
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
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
      "A single-line search or filter field – use a Mantine `TextInput`; the composer is for prompts that are sent",
    ],
    keyboard: [
      { keys: ["Enter"], action: "Sends the message; while the agent answers it queues it when `onQueue` is set" },
      { keys: ["Shift", "Enter"], action: "Inserts a new line" },
      { keys: ["ArrowUp", "ArrowDown"], action: "While the completion list is open: moves through the items. Otherwise, with `history`, in an empty field or with the caret at the start: walks through older prompts and back to the draft" },
      { keys: ["Mod", "R"], action: "Opens the prompt history search; the hotkey is `historySearchHotkey`, `null` turns it off" },
      { keys: ["Enter", "Tab"], action: "While the completion list is open: inserts the highlighted item" },
      { keys: ["Escape"], action: "Closes the completion list for the current token; it does not stop the agent – wire Stop to your own shortcut if you need one" },
      { keys: ["Enter", "Space"], action: "On × of a queued message: removes it and moves focus to the next ×, the previous one, or back to the field" },
    ],
    accessibility: [
      "The field is named by `labels.message` when it is set, and by its placeholder otherwise",
      "The send button is a real button whose `aria-label` follows the state – `labels.send`, `labels.stop` or `labels.waitForUploads`; with nothing to send it is `aria-disabled` and stays in the Tab order. The button of a folded line follows the same names; with text it is `aria-disabled` while files upload, and on an empty line it focuses the field",
      "With `completions` the field carries `aria-haspopup=\"listbox\"`, `aria-expanded`, `aria-autocomplete=\"list\"`, `aria-controls` and `aria-activedescendant`, so the highlighted item is read while focus stays in the text; keys pressed during IME composition are ignored",
      "Queued messages are a list named by `labels.queued`; their number is announced through a polite live region with `labels.queuedCount`. Removing one never drops focus on the page",
      "`disabled` turns off the field, the attach button and Send; Stop stays available while the agent answers. The kit controls in `leftActions` and `rightActions` – `ModeSelector`, `ModelPicker`, `EffortSelector`, `ContextUsage` and `MicButton` – turn off with it; a control that should stay usable gets `disabled={false}`. Pass the same `disabled` to controls of your own",
      "A collapsed composer and a closed info bar are `inert`, so hidden controls are not reachable by Tab",
      "Remove buttons of context chips, queued messages and pasted text have their own labels in `labels`; the focus ring of Send is round like the button",
    ],
    motion: [
      "The context and attachment row unfolds by animating its height over 200 ms on `--ae-ease`; the info bar fades in over 150 ms",
      "In the Modern look a new queued message rises 4 px and fades in over 260 ms (`--ae-input-queue-in-duration`); in Default it appears at once",
      "Send fades between empty and ready over 150 ms; in the Modern look Stop scales in from 85 % over 220 ms and Send and the attach button press to 97 % over 120 ms on `--ae-ease` (`--ae-input-stop-in-duration`, `--ae-input-press-scale`)",
      "With `collapsible`, the field widens and grows when focused, using `--ae-duration-unfold`",
      "With `glow`, colored bands drift under the field while the agent works; `glow=\"always\"` keeps them on",
      "With `prefers-reduced-motion` nothing moves: the glow, the unfold, the width, the padding, the info bar, the context row, the queue, the press and the typing caret stand still; colors still change",
    ],
    responsive: [
      "Centered and capped at `contentWidth`; pass `'100%'` for a full-width chat; `collapsedWidth` sets the width of the folded line",
      "The text grows from one to five rows and then scrolls; in the Modern look it starts at two rows and scrolls after four",
      "Modern sizes, like the affectUI chat composer: 15px text on 24px lines (`--ae-input-text-font-size`, `--ae-input-text-line-height`), 16px around the text, 32px attach, mic and send buttons, a 32px context ring and 15px mode, model and effort pickers in the toolbar, all with the 8px field radius; a folded `collapsible` line keeps 20px lines (`--ae-input-collapsed-line-height`). For a centered start screen 680px is the width of their composer",
      "On touch screens the toolbar stays one row: the attach and send buttons keep their size and answer in a 40 px area around them, pickers shrink and cut their labels before anything wraps",
      "Below 36em, in both looks, the pickers in the toolbar show only their picture and the chevron – the model tile, the mode icon – and the name stays in the accessible label; a mode without an icon keeps its name",
      "The queue grows to four messages and then scrolls inside its tray",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "A full composer is `InputBar` plus parts of the kit, not a new component: `ModeSelector` in `leftActions`; in `rightActions`, left to right, `ContextUsage`, `EffortSelector variant=\"inline\"`, `ModelPicker` and `MicButton` (Send is built in, attach comes from `onAttach`); the working folder and connected apps in `footer`. The toolbar sizes them, so do not pass `size` to them. In Modern every control there is 32px with the 8px field radius, pickers with 15/22 text. In Default attach, the mode and model pickers, the context ring, the mic and Send are 28px, and the inline `EffortSelector` stays a compact 20px button with 12px medium text. Below 36em a 280px composer holds attach, one picker, the model, the mic and Send: wrap `ContextUsage` and `EffortSelector` in `<Group gap={4} wrap=\"nowrap\" visibleFrom=\"xs\">` as in the Full toolbar example, or the left pickers end up under the right ones. Set `contentWidth` to the width of your column (`420px` by default), for example `560` for a centered start screen or `'100%'` in a chat",
      "Pass `status` from `useChat()` and wire `onStop`; `onSend` receives `{ role: 'user', content }` with collapsed pastes already expanded and the text trimmed; an empty or whitespace-only field is never sent, so staged attachments alone do not send – read them from your own state in `onSend`",
      "In controlled mode pass both `value` and `onChange`: the composer clears itself by calling `onChange('')` after a send",
      "The host owns uploads: give `attachedImages`/`attachedFiles` a `status` of `uploading`, `done` or `error`; Send stays off while one uploads unless `blockSendWhileUploading` is `false`",
      "For a queue keep the messages in state: append in `onQueue`, pass them as `queuedMessages`, drop one in `onRemoveQueued`, and send the first when the response finishes",
      "`history` is oldest first; without `onHistorySearch` the built-in `PromptHistorySearch` dialog is used",
      "A `/` completion trigger only fires at the start of a line; `items` can be an array or an async resolver of the query",
      "Translate `labels.message`, `labels.queued`, `labels.queuedNext` and `labels.queuedCount` with the rest of the UI",
    ],
  },

  SendButton: {
    keyboard: [
      {
        keys: ['Enter', 'Space'],
        action: 'Handled by the button you wrap it in; the indicator itself takes no focus',
      },
    ],
    accessibility: [
      "It is a visual only, not a button – wrap it in a button with an `aria-label` that says Send or Stop, and give that button `border-radius: 50%` so the focus ring is round",
      "State is shown by shape too: an up arrow to send, a filled square to stop",
      "Empty is not a disabled look you can miss: in dark it keeps a visible fill; mark the wrapping button `aria-disabled` while there is nothing to send",
    ],
    motion: [
      "The fill and the arrow fade between empty and ready over 150 ms on `--ae-ease`; in the Modern look the stop square scales in over 220 ms",
      "With `prefers-reduced-motion` the stop square appears without scaling",
    ],
    responsive: [
      "Round, at the control height of the kit; in the Modern look Send is a 32 px square with 8 px corners inside `InputBar` and Stop stays round",
      "Colors follow the nearest `AiKitProvider` – `--ae-send-button-bg` and `--ae-send-button-color` – in light and dark",
    ],
  },

  AttachmentButton: {
    accessibility: [
      "A real button labeled by `labels.attach`, `Attach` by default",
      "The icon carries no text, so translate `labels.attach` with the rest of the UI",
      "`disabled` turns it off and takes it out of the Tab order",
    ],
    motion: [
      "Hover fades the background over 150 ms; in the Modern look pressing scales it to 97 % over 120 ms on `--ae-ease`, which stops with `prefers-reduced-motion`",
    ],
    responsive: [
      "Round in Default, a rounded square of the field radius in the Modern look, at the control height of the kit",
      "On touch screens it answers in a 40 px area while keeping its size",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "InputBar",
      description:
        "Default change: inside a disabled InputBar the kit controls in `leftActions` and `rightActions` – ModeSelector, ModelPicker, EffortSelector, ContextUsage and MicButton – now turn off too, in both looks; before they stayed usable. Pass `disabled={false}` to keep one on. An enabled InputBar changes nothing",
    },
    {
      name: "InputBar",
      description:
        "Modern look: one size for every control in the toolbar – a `MicButton` takes the 32px of the attach and send buttons, an inline `EffortSelector` the 32px and 15/22 text of the mode and model pickers. Every toolbar control has the 8px field radius, like the affectUI composer: the mode, model and effort pickers there no longer use the 6px control radius. Fix: below 36em an inline `EffortSelector` in the toolbar shows only its icon and chevron in both looks, like the other pickers. Docs: new Full toolbar example with the mode, context ring, effort, model and mic in one composer, and how many controls fit at 360px",
    },
    {
      name: "InputBar",
      description:
        "New `footer` prop: a tray under the field for the working folder or connected apps. In the Modern look the composer takes the density of a chat composer: 13/20 text that starts at two lines and scrolls after four, 14 px around the text and before the toolbar, 28 px attach and send buttons with 8 px corners (the folded line keeps a round button), an accent caret, a field that keeps its resting edge while focused, a round Stop, and queued messages on one tray with the field – a row per message with an icon, the text and a Next mark, four rows before the list scrolls. In both looks: the queue stops growing after four messages and scrolls; the focus ring of Send follows its shape; the focus outline set through `--ae-input-focus-outline` is drawn instead of being cut off; removing a queued message moves focus to the next one or back to the field; an empty Send is `aria-disabled`; `disabled` also turns off the attach button; the field gets `labels.message`, and completions point at the highlighted item through `aria-activedescendant`; queued messages are a list with a live count (`labels.queuedCount`); a closed info bar is out of the Tab order; on touch screens the toolbar stays one row and small buttons answer in a 40 px area instead of growing to 44 px; the empty Send is visible in dark; the info bar and the context row move on `--ae-ease` with their old durations, and with reduced motion nothing in the composer moves. The button of a folded line is named `Wait for uploads to finish` and is `aria-disabled` while files upload, like the full Send; every prop of the composer is described in the API table. Later, closer to the affectUI chat composer in the Modern look: 15px text and placeholder on 24px lines in a two-line area (48px) with 16px around it, an 18px gap before the toolbar, 32px attach and send buttons and 15px ModeSelector and ModelPicker triggers inside the toolbar; the folded `collapsible` line keeps its 20px line; new tokens `--ae-input-text-font-size` and `--ae-input-collapsed-line-height`; the main example is 680px wide in Modern. Default is unchanged, with one defect fix: on screens narrower than 36em a ModeSelector or ModelPicker trigger with an icon in the toolbar shows only its icon and chevron, as in Modern, because the mode name was cut to `Re…` at 360 px; the name stays in the accessible name of the button and in the open list, and wider screens are unchanged",
    },
    {
      name: "SendButton",
      description:
        "Modern look: The fill fades between empty and ready over 150 ms; in the Modern look the stop square scales in, Send is 28 px with a 6 % empty fill and 8 px corners, and Stop stays round. The empty fill is visible in the dark Default",
    },
    {
      name: "AttachmentButton",
      description:
        "New `disabled` prop. In the Modern look pressing scales it to 97 %; on touch screens it answers in a 40 px area. In the Modern look it is a 28 px rounded square whose icon darkens on hover",
    },
  ],
  components: ["InputBar", "SendButton", "AttachmentButton"],
};

export const heights: UnitHeights = {
  "input-bar": "360px",
  "InputBar/composer": "360px",
  "InputBar/full-toolbar": "300px",
  "InputBar/running": "220px",
  "InputBar/long": "280px",
  "InputBar/upload-error": "280px",
  "InputBar/question": "440px",
  "ai-kit-provider": "clamp(450px, calc((768px - 100vw) * 1000), 690px)",
  "AiKitProvider/settings": "clamp(450px, calc((768px - 100vw) * 1000), 690px)",
  "InputBar/disabled": "220px",
  "InputBar/footer": "240px",
};
