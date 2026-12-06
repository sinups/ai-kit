# ModelPicker

ModelPicker is a standalone dropdown for switching between LLM models (Llama, Qwen, Mistral, or your own). Drop it into InputBar via leftActions, a header, or a settings sheet.

- Page: https://sinups.github.io/ai-kit/docs/model-picker
- Group: Input
- Import: `import { ModelPicker } from "@sinups/ai-kit";`

### When to use

- A model switch in the composer toolbar, next to the attach button
- Up to about ten models that people tell apart by name, a one-line description and relative speed, quality and cost
- Options that belong to the model, such as a thinking switch, placed in `settings` under the list

### When not to use

- Dozens of models: the menu has no search – use `CommandPalette` or a Mantine `Select` with `searchable`
- A full settings page for model, effort and limits – use `ModelSettingsPanel`
- Reasoning effort on its own – use `EffortSelector`
- Showing the active model without letting people change it – use `ModelBadge`
- Switching agent modes such as Agent and Plan – use `ModeSelector`

### Usage

```tsx
import { useState, type ReactNode } from "react";
import { Stack, Switch } from "@mantine/core";
import { IconSparkles } from "@tabler/icons-react";
import { InputBar, ModelPicker, type ChatStatus, type ModelOption } from "@sinups/ai-kit";

const models: ModelOption[] = [
  { id: "llama-3.3-70b", name: "Llama 3.3", description: "Hardest problems", speed: 2, quality: 5, cost: 4 },
  { id: "qwen-2.5-coder-32b", name: "Qwen Coder", description: "Everyday coding", speed: 4, quality: 4, cost: 2 },
  { id: "mistral-small-24b", name: "Mistral Small", description: "Quick and light", speed: 5, quality: 3, cost: 1 },
  { id: "auto", name: "Auto", description: "Picks per message", icon: <IconSparkles /> },
];

const prices: Record<string, ReactNode> = {
  "llama-3.3-70b": <><b>~1.8s</b> first token · <b>$0.88</b> / M tokens</>,
  "qwen-2.5-coder-32b": <><b>~0.9s</b> first token · <b>$0.40</b> / M tokens</>,
  "mistral-small-24b": <><b>~0.4s</b> first token · <b>$0.10</b> / M tokens</>,
};

export function Composer({
  status,
  send,
  stop,
}: {
  status: ChatStatus;
  send: (message: { role: "user"; content: string }) => void;
  stop: () => void;
}) {
  const [model, setModel] = useState("qwen-2.5-coder-32b");
  const [thinking, setThinking] = useState(false);
  const [search, setSearch] = useState(true);
  return (
    <InputBar
      placeholder="Ask anything..."
      status={status}
      onSend={send}
      onStop={stop}
      leftActions={
        <ModelPicker
          models={models}
          value={model}
          onChange={setModel}
          side="bottom"
          footer={(option) => prices[option.id] ?? "Latency and price depend on the routed model"}
          settings={
            <Stack gap={0}>
              <Switch size="xs" labelPosition="left" label="Extended thinking" checked={thinking} onChange={(event) => setThinking(event.currentTarget.checked)} />
              <Switch size="xs" labelPosition="left" label="Web search" checked={search} onChange={(event) => setSearch(event.currentTarget.checked)} />
            </Stack>
          }
        />
      }
    />
  );
}
```

### Notes

A toolbar button that names the active model and opens a menu of models. A model is `{ id, name, version? }`; that is enough for a one-line row. Add `description` for a second line, `icon` (a `ReactNode`, such as a 16px icon) for a mark in front of the name, and `speed`, `quality` and `cost` from 1 to 5 for three rating bars with column names above the list; a model without ratings in a rated list shows `labels.unrated`. `settings` puts your own controls under the list, for options that travel with the model. `footer` is a function of the model that returns one line for the bottom of the menu; it follows the row under the pointer or the keyboard focus and falls back to the active model. Use `value` with `onChange` when the model lives in your state, or `defaultValue`. `side` (`'top'`, `'bottom'`, `'left'` or `'right'`), `align` (`'start'`, `'center'` or `'end'`) and `sideOffset` in px place the menu; it opens above the button, aligned to its start, because the composer sits at the bottom. `open`, `defaultOpen` and `onOpenChange` control the menu. `disabled` dims the button to half opacity, takes it out of the Tab order and keeps the menu closed, even while `open` is `true`. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. Opening moves the focus to the selected model and keeps Tab inside the menu; `trapFocus={false}` leaves the focus where it is, for a menu the page holds open without the person asking. `labels` replaces every English string; the defaults in `DEFAULT_MODEL_PICKER_LABELS` are `trigger` `Select model`, `placeholder` `Auto`, `list` `Models`, `empty` `No models available`, `model` `Model`, `speed` `Speed`, `quality` `Quality`, `cost` `Cost` and `unrated` `Varies`. Without a matching `value` the first model is shown; with an empty `models` the button shows `placeholder` and the menu says so. `ModelBadge` takes the same `models` and `value` and shows the active model without a menu: its `icon` in front when it has one, as on the button, then the name and version; `placeholder` when `models` is empty; `ref` and other `div` props go to its root.

### Examples

#### In a composer, opening below

```tsx
<InputBar
  contentWidth="100%"
  placeholder="Ask anything..."
  status={status}
  onSend={send}
  onStop={stop}
  leftActions={
    <ModelPicker
      models={models}
      value={model}
      onChange={setModel}
      side="bottom"
      footer={modelFooter}
      settings={settings}
    />
  }
/>
```

#### Descriptions, ratings, settings and a footer

```tsx
const [model, setModel] = useState("qwen-2.5-coder-32b");
const [thinking, setThinking] = useState(false);
const [effort, setEffort] = useState("Medium");
const facts: Record<string, { latency: string; price: string }> = {
  "llama-3.3-70b": { latency: "1.8s", price: "$0.88" },
  "qwen-2.5-coder-32b": { latency: "0.9s", price: "$0.40" },
  "mistral-small-24b": { latency: "0.4s", price: "$0.10" },
};

<ModelPicker
  models={[
    { id: "llama-3.3-70b", name: "Llama 3.3", description: "Hardest problems", speed: 2, quality: 5, cost: 4 },
    { id: "qwen-2.5-coder-32b", name: "Qwen Coder", description: "Everyday coding", speed: 4, quality: 4, cost: 2 },
    { id: "mistral-small-24b", name: "Mistral Small", description: "Quick and light", speed: 5, quality: 3, cost: 1 },
    { id: "auto", name: "Auto", description: "Picks per message", icon: <IconSparkles /> },
  ]}
  value={model}
  onChange={setModel}
  side="bottom"
  footer={(option) =>
    facts[option.id] ? (
      <>
        <b>~{facts[option.id].latency}</b> first token · <b>{facts[option.id].price}</b> / M tokens
      </>
    ) : (
      "Latency and price depend on the routed model"
    )
  }
  settings={
    <Stack gap={0}>
      <Switch
        size="xs"
        labelPosition="left"
        label="Extended thinking"
        checked={thinking}
        onChange={(event) => setThinking(event.currentTarget.checked)}
        classNames={{ root: "w-full px-2", body: "min-h-8 items-center pointer-coarse:min-h-10", labelWrapper: "flex-1" }}
      />
      {thinking && (
        <Group justify="space-between" wrap="nowrap" ps={34} pe={8} className="min-h-8 pointer-coarse:min-h-10">
          <Text id="effort-label" fz="var(--ae-model-picker-font-size, var(--ae-font-size-xs))">Effort</Text>
          <SegmentedControl size="xs" aria-labelledby="effort-label" data={["Low", "Medium", "High"]} value={effort} onChange={setEffort} />
        </Group>
      )}
    </Stack>
  }
/>
```

#### Names only

```tsx
<ModelPicker
  models={[
    { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
    { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
    { id: "mistral-small-24b", name: "Mistral Small", version: "24B" },
  ]}
  defaultValue="llama-3.3-70b"
  side="bottom"
/>
```

#### Inside InputBar

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  leftActions={
    <ModelPicker models={models} defaultValue="llama-3.3-70b" />
  }
/>
```

#### Ten models: the list scrolls

```tsx
<ModelPicker
  models={tenModels}
  defaultValue="mistral-small-24b"
  side="bottom"
  footer={(model) => prices[model.id]}
/>
```

#### Long name in a 260px column

```tsx
<ModelPicker
  models={[
    {
      id: "long",
      name: "Qwen 2.5 Coder Instruct Turbo Preview With Extended Context Window",
      version: "32B-Q4",
      description: "A fine-tune for the monorepo with a description that does not fit either",
      speed: 3,
      quality: 4,
      cost: 2,
    },
    { id: "mistral-small-24b", name: "Mistral Small", description: "Quick and light", speed: 5, quality: 3, cost: 1 },
  ]}
  defaultValue="long"
  side="bottom"
/>
```

#### No models

```tsx
<ModelPicker models={[]} side="bottom" />
```

#### Read-only badge

```tsx
<ModelBadge models={models} value="qwen-2.5-coder-32b" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| models (required) | `ModelOption[]` |  | Models to choose from; `description`, `icon`, `speed`, `quality` and `cost` of a model add a second line, a tile and rating bars to its row |
| value | `string` |  | Controlled selected model id |
| defaultValue | `string` |  | Initial selected model id in uncontrolled mode |
| onChange | `(modelId: string) => void` |  | Called with the id of the model the person picked |
| placeholder | `string` |  | Label shown on the trigger when `models` is empty, `labels.placeholder` by default |
| labels | `Partial<ModelPickerLabels>` |  | Overrides of the default English labels, `DEFAULT_MODEL_PICKER_LABELS`: `trigger`, `placeholder`, `list`, `empty`, `model`, `speed`, `quality`, `cost`, `unrated` |
| side | `PopoverSide` | `'top'` | Side of the button the menu opens on: `'top'`, `'bottom'`, `'left'` or `'right'`; `'top'` by default |
| align | `PopoverAlign` | `'start'` | Alignment of the menu along that side: `'start'`, `'center'` or `'end'`; `'start'` by default |
| sideOffset | `number` |  | Distance between the button and the list in px, `8` by default |
| open | `boolean` |  | Controlled opened state of the menu |
| defaultOpen | `boolean` |  | Initial opened state of the menu in uncontrolled mode, `false` by default |
| onOpenChange | `(open: boolean) => void` |  | Called when the menu opens or closes |
| trapFocus | `boolean` | `true` | Moves focus to the selected model when the menu opens and keeps Tab inside the menu, `true` by default; pass `false` while the page, not the person, holds the menu open |
| settings | `React.ReactNode` |  | Controls that travel with the model, such as a thinking switch, shown under the list |
| footer | `(model: ModelOption) => React.ReactNode` |  | Line under the menu for the model under the pointer or the keyboard focus, the active model otherwise; for latency and price |
| disabled | `boolean` |  | Turns the trigger off: it is dimmed, skipped by Tab and the menu does not open. Inside a disabled `InputBar` it is on by default; pass `false` to keep the picker working there. |
| className | `string` |  | Class name added to the trigger button |
| style | `React.CSSProperties` |  | Inline styles added to the trigger button |

### Keyboard

- Enter / Space: On the button: opens the menu and moves focus to the selected model; on a menu the page holds open with `trapFocus={false}`, moves the focus into it instead of closing it. In the list: picks the focused model, closes the menu and returns focus to the button
- ↓ / ↑: On the button: opens the menu. In the list: moves to the next or previous model, in a loop
- Home / End: In the list: moves to the first or last model
- Tab: Moves from the focused model to the controls in `settings` and back; focus stays inside the open menu, also when the list is all it holds
- Escape: In the menu or on the button: closes the menu and returns focus to the button, also for a menu the page holds open

### Accessibility

- The button is named `labels.trigger` followed by the active model, for example `Select model: Qwen 2.5 Coder 32B`, so the visible text is part of the name
- The menu is a `dialog` that holds a `listbox`; every model is an `option` with `aria-selected`. Only the focused model is in the Tab order, the selected one before any move
- Rating bars are hidden from assistive technology and read as text: `Speed 4/5, Quality 4/5, Cost 2/5`; the column names come from `labels`
- The footer line describes the focused model through `aria-describedby`
- The check, the chevron and the letter tile are decorative and `aria-hidden`
- The selected model is marked with a check, not only by color; in forced colors the filled segments of the bars use the text color
- Text of the button and of the badge keeps a contrast of 4.5:1 at rest in both color schemes

### Motion

- The menu scales in from the button over 220 ms
- The chevron turns 180° in 300 ms on `--ae-ease` while the menu is open
- The name on the button fades in over 220 ms after the model changes, without moving, so the turn of the chevron stays the only movement
- The bars of a rated row fill segment by segment under the pointer or the keyboard focus, 200 ms each with a 30 ms step; in the Modern look that row gets a background, its bars turn to the accent, the selected row's bars go grey and the other rows fade to 55 %
- With `prefers-reduced-motion` the menu appears at once, the chevron flips without a turn and the bars change without movement

### Responsive behavior

- A menu with descriptions, ratings, `settings` or `footer` is 320 px wide and never wider than the viewport minus 32 px; a plain menu is 180 to 320 px. Near the edge of the screen the menu moves in so 16 px stay free on that side, the same gutter its width leaves
- Names and descriptions are cut with an ellipsis in the list and on the button, and the full text is in `title`; the button shrinks inside a crowded toolbar instead of wrapping
- The list scrolls after about seven rows
- On a touch screen the button and every row are at least 40 px high and the key hints in the footer are hidden; below 340 px the tile in a row is hidden
- Inside `InputBar` in the Modern look, below 36em, the button shows only the tile and the chevron (`--ae-model-picker-trigger-text-display: none`); the name stays in the accessible label
- In the Modern look the button is 28 px high with a letter tile and 13 px text, the selected row shows a blue check next to the name and blue bars. The Default look keeps the gray check at the end of the row and has no letter tile; a model with `icon` shows it in both looks
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `models` is `ModelOption[]`: `{ id, name, version?, description?, icon?, speed?, quality?, cost? }`; ratings are whole numbers from 1 to 5 and `cost` 5 is the most expensive
- Leave out `description` and the ratings for a plain one-line menu; do not pass empty strings or zeros
- Use `value` with `onChange` when the model lives in your chat state, or `defaultValue` for an uncontrolled picker; the first model is shown when `value` matches none, so keep `value` in sync with `models`
- `footer` is `(model) => ReactNode` and is called for the row under the pointer or the focus; wrap numbers in `<b>` to make them stand out. Take latency and price from your own data, the kit has no such fields
- `settings` takes ready controls – Mantine `Switch` with `labelPosition="left"` so the whole row toggles, a compact `SegmentedControl`; keep their state in the host and send it with the next message
- Pass it to `leftActions` or `rightActions` of `InputBar`; the menu opens above the button by default, set `side="bottom"` when the picker sits at the top of the screen
- Translate with `labels`: `trigger`, `placeholder`, `list`, `empty`, `model`, `speed`, `quality`, `cost`, `unrated`; the English defaults are `DEFAULT_MODEL_PICKER_LABELS`
- `className` and `style` go to the trigger button, not to the menu; the menu follows the theme and the `--ae-model-picker-*` tokens
- There is no `disabled` prop: while the agent runs and the model must not change, render `ModelBadge` with the same `models` and `value` instead of the picker
- Opening the menu, also through `open` or `defaultOpen`, moves the focus into it and keeps Tab inside. When the page opens it without the person asking, for example to show it once the button scrolls into view, pass `trapFocus={false}` so the page keeps its focus and shortcuts; set it back to `true` (the default) once the person opens the menu themselves. While it is `false`, Enter or Space on the button moves the focus into the open menu and Escape on the button closes it; a click on the button closes it
- Without a reason to control the menu, leave out `open` and `onOpenChange`; the picker opens and closes itself
- The menu picks its side when it opens and keeps it while open: opened while the button is off screen, it may stay above the button although there is room below. Open it when the button is visible
