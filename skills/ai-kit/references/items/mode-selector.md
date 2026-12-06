# ModeSelector

ModeSelector is a standalone toggle for agent modes (Agent, Plan, or your own set). Composable into InputBar via leftActions or used anywhere else.

- Page: https://sinups.github.io/ai-kit/docs/mode-selector
- Group: Input
- Import: `import { ModeSelector } from "@sinups/ai-kit";`

### When to use

- Switching how the agent works – for example Agent, Plan or Ask – from the composer toolbar
- Modes that need an icon, a short description or a `Default` badge to tell apart

### When not to use

- Choosing a model – use `ModelPicker`
- Permission modes in settings – use `PermissionModeSelector`
- Commands that are added to one message – use `CommandToggles`

### Usage

```tsx
import { ModeSelector, type ModeOption } from "@sinups/ai-kit";
import { IconPointer, IconBulb } from "@tabler/icons-react";
import { useState } from "react";

const modes: ModeOption[] = [
  { id: "agent", label: "Agent", icon: IconPointer },
  { id: "plan", label: "Plan", icon: IconBulb, description: "Think before acting" },
];

export function Example() {
  const [mode, setMode] = useState("agent");
  return <ModeSelector modes={modes} value={mode} onChange={setMode} />;
}
```

### Notes

Standalone mode selector: agent mode, plan mode, or any custom set. Bring your own icons or omit them. `trigger="icon"` shrinks the button to the icon of the current mode, the size of the neighbouring toolbar icons, and leaves the names and descriptions to the menu — the accessible name and the tooltip still say which mode is on, and a dot marks a mode other than the first. A mode without an icon keeps its name on the button. With a single mode the selector renders a non-interactive label. `disabled` dims the button to half opacity, takes it out of the Tab order and keeps the menu closed. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`.

### Examples

#### Uncontrolled

```tsx
<ModeSelector modes={modes} defaultValue="agent" />
```

#### Inside InputBar

```tsx
<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  leftActions={<ModeSelector modes={modes} defaultValue="agent" />}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| modes (required) | `ModeOption[]` |  | Modes to choose from; with one mode the selector renders a static label |
| value | `string` |  | Controlled selected mode id |
| defaultValue | `string` |  | Initial selected mode id in uncontrolled mode |
| onChange | `(modeId: string) => void` |  | Called with the id of the picked mode |
| shortcuts | `boolean` | `false` | Shows the digits `1`…`N` next to the modes and picks a mode by its digit while the menu is open, `false` by default |
| labels | `Partial<ModeSelectorLabels>` |  | Overrides of the default English labels |
| trigger | `'label' \| 'icon'` | `'label'` | Shape of the button: `label` shows the icon and the name of the mode, `icon` only the icon of the mode, the size of the neighbouring icon buttons. `label` by default; a mode without an icon keeps its name either way. |
| sideOffset | `number` |  | Distance between the button and the panel in px, `8` by default |
| disabled | `boolean` |  | Turns the button off: it is dimmed, skipped by Tab and the menu does not open. Inside a disabled `InputBar` it is on by default; pass `false` to keep the selector working there. |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the trigger: opens the menu and moves focus to the active mode
- ↓ / ↑: On the trigger: opens the menu. In the menu: moves to the next or previous mode, in a loop
- Home / End: In the menu: moves to the first or last mode
- 1–9: With `shortcuts` and the menu open: picks the mode with that number
- Tab: Stays inside the open menu
- Escape: Closes the menu and returns focus to the trigger

### Accessibility

- The trigger is a button named `labels.trigger` followed by the active mode, for example `Select mode: Agent`, in both shapes of the trigger
- The active mode carries `aria-current` and a check icon, not only color
- With `shortcuts` each option carries `aria-keyshortcuts`; the visible digit is `aria-hidden`
- With a single mode it renders a static label instead of a button

### Motion

- The menu scales in from the trigger over 220 ms; the chevron turns 180° in 300 ms on `--ae-ease` while the menu is open
- With `prefers-reduced-motion` the menu appears and the chevron flips without animation

### Responsive behavior

- `trigger="icon"` shrinks the button to the size of the toolbar icon buttons and shows a dot when the mode differs from the first
- Inside `InputBar` in the Modern look, below 36em, a mode with an icon shows only the icon and the chevron, like the model picker shows only its tile, so a long name such as Request approval is not cut to Requ…; the name stays in the accessible label. A mode without an icon keeps its name. Elsewhere the same happens when a container sets `--ae-model-picker-trigger-text-display: none`
- Labels and descriptions in the menu are cut with an ellipsis; the menu is never wider than the viewport minus 32 px and keeps 16 px from the edge of the screen
- On a touch screen the trigger is at least 40 px high and every mode row has 12 px of padding above and below
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `icon` is a component, not an element – pass `IconBolt`, not `<IconBolt />`
- Keep the default mode first: the compact trigger marks every other mode as changed
- Use `value` with `onChange` and send the mode with the next message; the kit does not apply it
