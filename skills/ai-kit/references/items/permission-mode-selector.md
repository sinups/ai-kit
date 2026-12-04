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

Switch the agent permission mode: Default, Accept edits, Plan or Bypass. The description of the selected mode is shown under the control and announced to screen readers, and a dangerous mode (Bypass, or any mode marked `dangerous` in `labels.modes`) adds a warning in words. `variant="auto"` renders a segmented control from 440 px of its own width and a select below that; `segmented` and `select` force one of them.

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

- The segmented control's indicator slides to the selected mode; with `prefers-reduced-motion` it moves instantly

### Responsive behavior

- With `variant="auto"` it is a segmented control from 440 px of its own width and a select below that
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Controlled only: `value` is a `PermissionMode` and `onChange` returns the new one
- Limit the offered modes with `modes`, for example drop `bypass` outside a sandbox
- Rename modes or change their descriptions through `labels.modes`; set `dangerous` there to show the warning for your own risky mode
