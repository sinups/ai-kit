# ModelPicker

ModelPicker is a standalone dropdown for switching between LLM models (Llama, Qwen, Mistral, or your own). Drop it into InputBar via leftActions, a header, or a settings sheet.

- Page: https://sinups.github.io/ai-kit/docs/model-picker
- Group: Input
- Import: `import { ModelPicker } from "@sinups/ai-kit";`

### When to use

- A model switch in the composer toolbar, next to the attach button
- Short lists of models where name and version are enough to choose

### When not to use

- A full settings page for model, effort and limits – use `ModelSettingsPanel`
- Showing the active model without letting people change it – use `ModelBadge`
- Switching agent modes such as Agent and Plan – use `ModeSelector`

### Usage

```tsx
import { ModelPicker } from "@sinups/ai-kit";
import { useState } from "react";

const models = [
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
  { id: "mistral-small-24b", name: "Mistral Small", version: "24B" },
];

export function Example() {
  const [model, setModel] = useState("llama-3.3-70b");
  return (
    <ModelPicker
      models={models}
      value={model}
      onChange={setModel}
    />
  );
}
```

### Notes

Standalone model picker. Drop it into InputBar via leftActions/rightActions, a header, a settings sheet, or anywhere else. It does not depend on InputBar. Supports controlled and uncontrolled modes. Use ModelBadge for a read-only variant.

### Examples

#### Uncontrolled

```tsx
<ModelPicker models={models} defaultValue="llama-3.3-70b" />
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

#### Read-only badge

```tsx
<ModelBadge models={models} value="qwen-2.5-coder-32b" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| models (required) | `ModelOption[]` |  |  |
| value | `string` |  | Controlled selected model id |
| defaultValue | `string` |  | Initial selected model id in uncontrolled mode |
| onChange | `(modelId: string) => void` |  |  |
| placeholder | `string` |  | Label shown when no model matches, `labels.placeholder` by default |
| labels | `Partial<ModelPickerLabels>` |  | Overrides of the default English labels |
| sideOffset | `number` |  | Distance between the button and the list in px, `8` by default |
| className | `string` |  |  |
| style | `React.CSSProperties` |  |  |

### Keyboard

- Enter / Space: On the trigger: opens or closes the list
- Escape: Closes the list and returns focus to the trigger

### Accessibility

- The trigger is a button labeled by `labels.trigger`
- The active model is marked with a check icon as well as the active row style

### Motion

- The list scales in from the trigger over 220 ms; with `prefers-reduced-motion` it appears without animation

### Responsive behavior

- Long model names are cut with an ellipsis in the list
- The list opens above the trigger, aligned to its start; `sideOffset` sets the gap
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `models` is `{ id, name, version? }[]`; the first model is shown when `value` matches none
- Use `value` with `onChange` when the model lives in your chat state, or `defaultValue` for an uncontrolled picker
- Pass it to `leftActions` or `rightActions` of `InputBar` to place it in the toolbar
