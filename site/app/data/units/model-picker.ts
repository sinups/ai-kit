import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ModelPicker",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { useState, type ReactNode } from "react";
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
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A toolbar button that names the active model and opens a menu of models. A model is `{ id, name, version? }`; that is enough for a one-line row. Add `description` for a second line, `icon` (a `ReactNode`, such as a 16px icon) for a mark in front of the name, and `speed`, `quality` and `cost` from 1 to 5 for three rating bars with column names above the list; a model without ratings in a rated list shows `labels.unrated`. `settings` puts your own controls under the list, for options that travel with the model. `footer` is a function of the model that returns one line for the bottom of the menu; it follows the row under the pointer or the keyboard focus and falls back to the active model. Use `value` with `onChange` when the model lives in your state, or `defaultValue`. `side` (`'top'`, `'bottom'`, `'left'` or `'right'`), `align` (`'start'`, `'center'` or `'end'`) and `sideOffset` in px place the menu; it opens above the button, aligned to its start, because the composer sits at the bottom. `open`, `defaultOpen` and `onOpenChange` control the menu. `disabled` dims the button to half opacity, takes it out of the Tab order and keeps the menu closed, even while `open` is `true`. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. Opening moves the focus to the selected model and keeps Tab inside the menu; `trapFocus={false}` leaves the focus where it is, for a menu the page holds open without the person asking. `labels` replaces every English string; the defaults in `DEFAULT_MODEL_PICKER_LABELS` are `trigger` `Select model`, `placeholder` `Auto`, `list` `Models`, `empty` `No models available`, `model` `Model`, `speed` `Speed`, `quality` `Quality`, `cost` `Cost` and `unrated` `Varies`. Without a matching `value` the first model is shown; with an empty `models` the button shows `placeholder` and the menu says so. `ModelBadge` takes the same `models` and `value` and shows the active model without a menu: its `icon` in front when it has one, as on the button, then the name and version; `placeholder` when `models` is empty; `ref` and other `div` props go to its root.",
      },
      {
        type: "example",
        title: "In a composer, opening below",
        previewId: "ModelPicker/composer",
        code: `<InputBar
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
/>`,
      },
      {
        type: "example",
        title: "Descriptions, ratings, settings and a footer",
        previewId: "ModelPicker/basic",
        code: `const [model, setModel] = useState("qwen-2.5-coder-32b");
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
/>`,
      },
      {
        type: "example",
        title: "Names only",
        previewId: "ModelPicker/plain",
        code: `<ModelPicker
  models={[
    { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
    { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
    { id: "mistral-small-24b", name: "Mistral Small", version: "24B" },
  ]}
  defaultValue="llama-3.3-70b"
  side="bottom"
/>`,
      },
      {
        type: "example",
        title: "Inside InputBar",
        previewId: "ModelPicker/in-input-bar",
        code: `<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  leftActions={
    <ModelPicker models={models} defaultValue="llama-3.3-70b" />
  }
/>`,
      },
      {
        type: "example",
        title: "Ten models: the list scrolls",
        previewId: "ModelPicker/many",
        code: `<ModelPicker
  models={tenModels}
  defaultValue="mistral-small-24b"
  side="bottom"
  footer={(model) => prices[model.id]}
/>`,
      },
      {
        type: "example",
        title: "Long name in a 260px column",
        previewId: "ModelPicker/long",
        code: `<ModelPicker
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
/>`,
      },
      {
        type: "example",
        title: "No models",
        previewId: "ModelPicker/empty",
        code: `<ModelPicker models={[]} side="bottom" />`,
      },
      {
        type: "example",
        title: "Read-only badge",
        previewId: "ModelPicker/badge",
        code: `<ModelBadge models={models} value="qwen-2.5-coder-32b" />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ModelPicker: {
    whenToUse: [
      "A model switch in the composer toolbar, next to the attach button",
      "Up to about ten models that people tell apart by name, a one-line description and relative speed, quality and cost",
      "Options that belong to the model, such as a thinking switch, placed in `settings` under the list",
    ],
    whenNotToUse: [
      "Dozens of models: the menu has no search – use `CommandPalette` or a Mantine `Select` with `searchable`",
      "A full settings page for model, effort and limits – use `ModelSettingsPanel`",
      "Reasoning effort on its own – use `EffortSelector`",
      "Showing the active model without letting people change it – use `ModelBadge`",
      "Switching agent modes such as Agent and Plan – use `ModeSelector`",
    ],
    keyboard: [
      {
        keys: ["Enter", "Space"],
        action:
          "On the button: opens the menu and moves focus to the selected model; on a menu the page holds open with `trapFocus={false}`, moves the focus into it instead of closing it. In the list: picks the focused model, closes the menu and returns focus to the button",
      },
      {
        keys: ["↓", "↑"],
        action:
          "On the button: opens the menu. In the list: moves to the next or previous model, in a loop",
      },
      { keys: ["Home", "End"], action: "In the list: moves to the first or last model" },
      {
        keys: ["Tab"],
        action:
          "Moves from the focused model to the controls in `settings` and back; focus stays inside the open menu, also when the list is all it holds",
      },
      {
        keys: ["Escape"],
        action:
          "In the menu or on the button: closes the menu and returns focus to the button, also for a menu the page holds open",
      },
    ],
    accessibility: [
      "The button is named `labels.trigger` followed by the active model, for example `Select model: Qwen 2.5 Coder 32B`, so the visible text is part of the name",
      "The menu is a `dialog` that holds a `listbox`; every model is an `option` with `aria-selected`. Only the focused model is in the Tab order, the selected one before any move",
      "Rating bars are hidden from assistive technology and read as text: `Speed 4/5, Quality 4/5, Cost 2/5`; the column names come from `labels`",
      "The footer line describes the focused model through `aria-describedby`",
      "The check, the chevron and the letter tile are decorative and `aria-hidden`",
      "The selected model is marked with a check, not only by color; in forced colors the filled segments of the bars use the text color",
      "Text of the button and of the badge keeps a contrast of 4.5:1 at rest in both color schemes",
    ],
    motion: [
      "The menu scales in from the button over 220 ms",
      "The chevron turns 180° in 300 ms on `--ae-ease` while the menu is open",
      "The name on the button fades in over 220 ms after the model changes, without moving, so the turn of the chevron stays the only movement",
      "The bars of a rated row fill segment by segment under the pointer or the keyboard focus, 200 ms each with a 30 ms step; in the Modern look that row gets a background, its bars turn to the accent, the selected row's bars go grey and the other rows fade to 55 %",
      "With `prefers-reduced-motion` the menu appears at once, the chevron flips without a turn and the bars change without movement",
    ],
    responsive: [
      "A menu with descriptions, ratings, `settings` or `footer` is 320 px wide and never wider than the viewport minus 32 px; a plain menu is 180 to 320 px. Near the edge of the screen the menu moves in so 16 px stay free on that side, the same gutter its width leaves",
      "Names and descriptions are cut with an ellipsis in the list and on the button, and the full text is in `title`; the button shrinks inside a crowded toolbar instead of wrapping",
      "The list scrolls after about seven rows",
      "On a touch screen the button and every row are at least 40 px high and the key hints in the footer are hidden; below 340 px the tile in a row is hidden",
      "Inside `InputBar` in the Modern look, below 36em, the button shows only the tile and the chevron (`--ae-model-picker-trigger-text-display: none`); the name stays in the accessible label",
      "In the Modern look the button is 28 px high with a letter tile and 13 px text, the selected row shows a blue check next to the name and blue bars. The Default look keeps the gray check at the end of the row and has no letter tile; a model with `icon` shows it in both looks",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`models` is `ModelOption[]`: `{ id, name, version?, description?, icon?, speed?, quality?, cost? }`; ratings are whole numbers from 1 to 5 and `cost` 5 is the most expensive",
      "Leave out `description` and the ratings for a plain one-line menu; do not pass empty strings or zeros",
      "Use `value` with `onChange` when the model lives in your chat state, or `defaultValue` for an uncontrolled picker; the first model is shown when `value` matches none, so keep `value` in sync with `models`",
      "`footer` is `(model) => ReactNode` and is called for the row under the pointer or the focus; wrap numbers in `<b>` to make them stand out. Take latency and price from your own data, the kit has no such fields",
      '`settings` takes ready controls – Mantine `Switch` with `labelPosition="left"` so the whole row toggles, a compact `SegmentedControl`; keep their state in the host and send it with the next message',
      'Pass it to `leftActions` or `rightActions` of `InputBar`; the menu opens above the button by default, set `side="bottom"` when the picker sits at the top of the screen',
      "Translate with `labels`: `trigger`, `placeholder`, `list`, `empty`, `model`, `speed`, `quality`, `cost`, `unrated`; the English defaults are `DEFAULT_MODEL_PICKER_LABELS`",
      "`className` and `style` go to the trigger button, not to the menu; the menu follows the theme and the `--ae-model-picker-*` tokens",
      "There is no `disabled` prop: while the agent runs and the model must not change, render `ModelBadge` with the same `models` and `value` instead of the picker",
      "Opening the menu, also through `open` or `defaultOpen`, moves the focus into it and keeps Tab inside. When the page opens it without the person asking, for example to show it once the button scrolls into view, pass `trapFocus={false}` so the page keeps its focus and shortcuts; set it back to `true` (the default) once the person opens the menu themselves. While it is `false`, Enter or Space on the button moves the focus into the open menu and Escape on the button closes it; a click on the button closes it",
      "Without a reason to control the menu, leave out `open` and `onOpenChange`; the picker opens and closes itself",
      "The menu picks its side when it opens and keeps it while open: opened while the button is off screen, it may stay above the button although there is room below. Open it when the button is visible",
    ],
  },
  ModeSelector: {
    keyboard: [
      {
        keys: ["Enter", "Space"],
        action: "On the trigger: opens the menu and moves focus to the active mode",
      },
      {
        keys: ["↓", "↑"],
        action:
          "On the trigger: opens the menu. In the menu: moves to the next or previous mode, in a loop",
      },
      { keys: ["Home", "End"], action: "In the menu: moves to the first or last mode" },
      {
        keys: ["1–9"],
        action: "With `shortcuts` and the menu open: picks the mode with that number",
      },
      { keys: ["Tab"], action: "Stays inside the open menu" },
      { keys: ["Escape"], action: "Closes the menu and returns focus to the trigger" },
    ],
    accessibility: [
      "The trigger is a button named `labels.trigger` followed by the active mode, for example `Select mode: Agent`, in both shapes of the trigger",
      "The active mode carries `aria-current` and a check icon, not only color",
      "With `shortcuts` each option carries `aria-keyshortcuts`; the visible digit is `aria-hidden`",
      "With a single mode it renders a static label instead of a button",
    ],
    motion: [
      "The menu scales in from the trigger over 220 ms; the chevron turns 180° in 300 ms on `--ae-ease` while the menu is open",
      "With `prefers-reduced-motion` the menu appears and the chevron flips without animation",
    ],
    responsive: [
      '`trigger="icon"` shrinks the button to the size of the toolbar icon buttons and shows a dot when the mode differs from the first',
      "Inside `InputBar` in the Modern look, below 36em, a mode with an icon shows only the icon and the chevron, like the model picker shows only its tile, so a long name such as Request approval is not cut to Requ…; the name stays in the accessible label. A mode without an icon keeps its name. Elsewhere the same happens when a container sets `--ae-model-picker-trigger-text-display: none`",
      "Labels and descriptions in the menu are cut with an ellipsis; the menu is never wider than the viewport minus 32 px and keeps 16 px from the edge of the screen",
      "On a touch screen the trigger is at least 40 px high and every mode row has 12 px of padding above and below",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  InputPopover: {
    keyboard: [
      {
        keys: ["Enter", "Space"],
        action:
          "On a button trigger: opens or closes the panel; focus moves into the panel when it opens. On a panel that is already open while the focus is outside it (`trapFocus={false}`), moves the focus into it instead of closing it",
      },
      {
        keys: ["↓", "↑"],
        action:
          "On the trigger: opens the panel. On a row marked with `data-popover-item`: moves to the next or previous row, in a loop",
      },
      { keys: ["Home", "End"], action: "On a marked row: moves to the first or last row" },
      { keys: ["Tab"], action: "Cycles through the controls of the open panel" },
      {
        keys: ["Escape"],
        action: "In the panel or on the trigger: closes the panel without closing a modal around it",
      },
    ],
    accessibility: [
      "Built on Mantine `Popover` with `trapFocus` and `returnFocus`: focus moves into the panel when it opens, to the element with `data-autofocus` or the first control, and goes back to the trigger on close. `trapFocus={false}` leaves the focus where it is, for a panel the page opens on its own",
      "The panel is a `dialog` labelled by its trigger",
      "Pass a real button as `trigger`; a non-element trigger is wrapped in a `span` that can't be focused",
    ],
    responsive: [
      "At least 180 px wide and never wider than the viewport minus 32 px; `side` (`'top'`, `'bottom'`, `'left'`, `'right'`), `align` (`'start'`, `'center'`, `'end'`) and `sideOffset` place it around the trigger. Near the left or right edge of the screen it moves in so 16 px stay free; near the top or bottom edge, which matters for `side` `'left'` or `'right'`, it keeps Mantine's 5 px",
      "Rendered in a portal, with colors, radius and density of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Control it with `open` and `onOpenChange` and close it yourself after a pick",
      "Pass `trapFocus={false}` only while the page, not the person, holds the panel open; otherwise the page loses its focus and keyboard shortcuts to the panel",
      "Put `data-popover-item` on every row of a list inside it to get arrow keys, Home and End; put `data-autofocus` on the row that should take focus first",
      "The trigger's own `onClick` and `onKeyDown` still run; the popover adds its toggle after them",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "InputPopover",
      description:
        "New: `disabled` prop keeps the dropdown closed; clicks and arrow keys on the trigger do nothing. Nothing changes without it",
    },
    {
      name: "ModeSelector",
      description:
        "New: `disabled` prop dims it to half opacity, takes it out of the Tab order and keeps the menu closed. Default change: inside a disabled InputBar the selector is now disabled unless it gets `disabled={false}` (see the InputBar entry). Elsewhere nothing changes without the prop",
    },
    {
      name: "ModelPicker",
      description:
        "New: `disabled` prop dims it to half opacity, takes it out of the Tab order and keeps the menu closed, even while `open` is true. Default change: inside a disabled InputBar the picker is now disabled unless it gets `disabled={false}` (see the InputBar entry). Elsewhere nothing changes without the prop",
    },
    {
      name: "ModelPicker",
      description:
        "New: A row can now carry a description, an icon and speed, quality and cost ratings (new optional fields of ModelOption), with column names above the list. New props: settings for controls under the list, footer for a line about the highlighted model, side, align, open, defaultOpen and onOpenChange. In the Modern look the button gets a letter tile, 13px text and a blue check next to the name. In both looks: the list is reachable from the keyboard (focus moves into the menu, arrows, Home and End walk the models, Tab stays inside); the button is named with the active model (Select model: Llama 3.3 70B) and the models are options of a listbox; the secondary text (button, versions, descriptions, column names, footer, ModelBadge) reaches 4.5:1 in both schemes, so it is darker in light and lighter in dark; long names are cut with an ellipsis and the menu never leaves the viewport; a long list scrolls; an empty list says No models available; touch targets are 40px; the chevron turns while the menu is open and the name fades in after a change Hover and color changes of the button and the rows run on the kit curve instead of the browser ease.",
    },
    {
      name: "ModelBadge",
      description:
        "New: A model with an icon shows it in front of the name, as the ModelPicker button does, so a toolbar that swaps the picker for the badge while the agent runs keeps the mark; models without an icon look as before. The badge takes ref and any div prop (data-*, aria-*) on its root.",
    },
    {
      name: "ModeSelector",
      description:
        "Fix: Focus moves into the menu when it opens and arrows, Home and End walk the modes; the trigger is named with the active mode in both shapes (Select mode: Agent) and the active mode carries aria-current; touch targets are 40px; the chevron turns while the menu is open. In the Modern look the trigger and the rows follow the model picker and read its tokens (--ae-model-picker-*): 28px trigger with 0 6px padding, 13px text and 20px line, the selected row without a background and a blue check",
    },
    {
      name: "ModeSelector",
      description:
        "Fix in the Modern look: below 36em inside InputBar the trigger of a mode with an icon shows the icon and the chevron without the name, the same as the model picker, instead of cutting the name to Requ…; the name stays in the accessible label. The trigger reads --ae-model-picker-trigger-text-display for this. A mode without an icon and a single static mode keep their name. Default is unchanged: InputBar sets the token only in Modern",
    },
    {
      name: "InputPopover",
      description:
        "Fix: Traps focus while open, opens on the arrow keys, walks rows marked with data-popover-item with arrows, Home and End, and is never wider than the viewport minus 32px",
    },
    {
      name: "InputPopover",
      description:
        "Fix: near the left or right edge of the screen the panel now keeps 16px free, the gutter its maximum width leaves; before it stopped 5px from the edge, so at 360px a 320px ModelPicker or ModeSelector menu ran 11px past the page padding. Above and below, as with side left or right, it keeps Mantine's 5px. Placement elsewhere is unchanged",
    },
    {
      name: "InputPopover",
      description:
        "New optional prop trapFocus, true by default: false opens the panel without moving the focus into it, for a panel the page opens on its own. ModelPicker passes the same prop on",
    },
    {
      name: "InputPopover",
      description:
        "Fix: Enter or Space on the trigger of a panel that is open while the focus is outside it (trapFocus false) now moves the focus into the panel, to data-autofocus, the first data-popover-item row or the first control, instead of closing it and needing a second press. A click still closes it. ModelPicker gets the same behaviour. Nothing changes visually",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "model-picker": "580px",
  "ModelPicker/composer": "580px",
  "ModelPicker/basic": "500px",
  "ModelPicker/plain": "220px",
  "ModelPicker/in-input-bar": "300px",
  "ModelPicker/many": "540px",
  "ModelPicker/long": "300px",
  "ModelPicker/empty": "180px",
  "ModelPicker/badge": "140px",
};
