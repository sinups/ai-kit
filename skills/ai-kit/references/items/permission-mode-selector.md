# PermissionModeSelector

PermissionModeSelector switches the agent permission mode between Default, Accept edits, Plan and Bypass with descriptions and a danger warning.

- Page: https://sinups.github.io/ai-kit/docs/permission-mode-selector
- Group: Permissions & hooks
- Import: `import { PermissionModeSelector } from "@sinups/ai-kit";`

### When to use

- Letting people pick how freely the agent runs tools in this session: default, accept edits, plan or bypass
- A settings row or a composer toolbar popover that needs the mode with its explanation

### When not to use

- Rules for specific tools or commands – use `PermissionRulesPanel`
- A chat mode that is not about permissions, such as agent or ask – use `ModeSelector`

### Usage

```tsx
"use client";

import { useState } from "react";
import { PermissionModeSelector, type PermissionMode } from "@sinups/ai-kit";

export function Example() {
  const [mode, setMode] = useState<PermissionMode>("default");
  return <PermissionModeSelector value={mode} onChange={setMode} />;
}
```

### Notes

Switch the agent permission mode: Default, Accept edits, Plan or Bypass. The description of the selected mode is shown under the control and announced to screen readers, and a dangerous mode (Bypass, or any mode marked `dangerous` in `labels.modes`) adds a warning in words. `variant="auto"` renders a segmented control from `breakpoint` (440 px of its own width by default) and a select below that; `segmented` and `select` force one of them. Props: `value` and `onChange` (controlled, a `PermissionMode`: `default`, `acceptEdits`, `plan`, `bypass`), `modes` (the offered modes, in order), `label` (`Permission mode`), `variant`, `breakpoint`, `disabled`, `labels` (`PermissionModeSelectorLabels`: `modes` – per-mode `label`, `description` and `dangerous`, and `dangerWarning`; English defaults in `DEFAULT_PERMISSION_MODE_SELECTOR_LABELS`, mode defaults in `PERMISSION_MODES`), `className`, `style`. The selector has no card or header of its own: the main preview puts it in a 470 px card under the agent's name, keeps `variant="auto"` and lowers `breakpoint` to 400 so the segments fit the card's 436 px inner width and a narrow screen gets the select and lists what the agent runs on its own and what it asks about in the chosen mode – that list is your data, built from your tools and the mode. In the Modern look the segments sit in a grey tray and the selected one is raised in white with a shadow.

### Examples

#### Segmented

```tsx
<PermissionModeSelector value={mode} onChange={setMode} variant="segmented" />
```

#### Select

```tsx
<PermissionModeSelector value={mode} onChange={setMode} variant="select" />
```

#### Dangerous mode

```tsx
<PermissionModeSelector value="bypass" onChange={setMode} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `PermissionMode` |  | Selected mode |
| onChange (required) | `(mode: PermissionMode) => void` |  | Called with the mode the user picked |
| modes | `PermissionMode[]` | `PERMISSION_MODE_ORDER` | Modes offered, all modes by default |
| label | `React.ReactNode` | `'Permission mode'` | Field label, `Permission mode` by default |
| variant | `'auto' \| 'segmented' \| 'select'` | `'auto'` | `segmented` shows all modes at once, `select` a dropdown, `auto` picks by component width, `auto` by default |
| breakpoint | `number` | `440` | Component width in px from which `variant="auto"` shows the segmented control instead of the select, `440` by default |
| disabled | `boolean` | `false` | Disables the control |
| labels | `Partial<PermissionModeSelectorLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right: In the segmented control: moves to the next or previous mode
- Up / Down: In the select: moves through modes while the dropdown is open
- Enter: In the select: opens the dropdown or picks the highlighted mode

### Accessibility

- The segmented control is labelled by the visible `label` through `aria-labelledby`; the select uses it as its label
- The description of the selected mode is an `aria-live="polite"` region, so a change is announced
- A dangerous mode adds a warning `Alert` in words, not only a red control

### Motion

- The segmented control's indicator slides to the selected mode over 320 ms on the kit curve; with `prefers-reduced-motion` it moves instantly

### Responsive behavior

- With `variant="auto"` it is a segmented control from `breakpoint` (440 px of its own width by default) and a select below that; lower `breakpoint` in a narrow card when your mode labels are short
- On touch screens the segments and the select are at least 40 px tall
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Controlled only: `value` is a `PermissionMode` and `onChange` returns the new one
- Limit the offered modes with `modes`, for example drop `bypass` outside a sandbox
- Rename modes or change their descriptions through `labels.modes`; set `dangerous` there to show the warning for your own risky mode
- It has no card, header or list of capabilities: compose them around it (a `Paper variant="card"` about 470 px wide, the agent name, then the selector and what runs without asking in the chosen mode), as the main preview does
- The four default modes need about 440 px of width as segments, or `Accept edits` is cut; in a narrower card keep `auto` (it shows the select), offer fewer `modes`, or lower `breakpoint` only when your labels are shorter
- While `auto` measures its width on the first render the control is hidden for one frame; pass `variant` when the width is known
