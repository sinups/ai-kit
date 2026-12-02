# ModelSettingsPanel

ModelSettingsPanel assembles model, reasoning effort, output style, usage and status sections into one responsive settings screen.

- Page: https://sinups.github.io/ai-kit/docs/model-settings-panel
- Group: Settings
- Import: `import { ModelSettingsPanel } from "@sinups/ai-kit";`

### When to use

- A model settings screen: default model, reasoning effort, output style, usage and status in one layout
- Building the screen from the sections you have – each section appears only when its prop is passed

### When not to use

- Switching models from the composer – use `ModelPicker`
- Reasoning effort in a toolbar – use `EffortSelector` with `variant="inline"`
- A settings dialog with your own sections – use `SettingsLayout` or `SettingsModal`

### Usage

```tsx
"use client";

import { useState } from "react";
import { ModelSettingsPanel, type EffortLevelValue, type UsagePeriod } from "@sinups/ai-kit";

export function ModelSettings() {
  const [model, setModel] = useState("qwen-2.5-coder-32b");
  const [effort, setEffort] = useState<EffortLevelValue>("high");
  const [style, setStyle] = useState("default");
  const [period, setPeriod] = useState<UsagePeriod>("week");

  return (
    <div style={{ height: 600 }}>
      <ModelSettingsPanel
        models={[{ id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" }, { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" }]}
        model={model}
        onModelChange={setModel}
        effort={{ value: effort, onChange: setEffort }}
        outputStyle={{ styles: outputStyles, value: style, onChange: setStyle }}
        usage={{ period, onPeriodChange: setPeriod, withTitle: false, summary, limits }}
        status={{ withTitle: false, version: "2.1.4", model: "Qwen 2.5 Coder 32B", mcpServers }}
      />
    </div>
  );
}
```

### Notes

Assemble a model settings screen in `SettingsLayout`: Model (model select and `EffortSelector`), Output style (`OutputStylePicker`), Usage (`UsagePanel`) and Status (`StatusPanel`). A section appears only when its prop is passed, so the same panel works for a model picker alone or a full settings page. The active section can be controlled with `activeSection` and `onActiveSectionChange`. Navigation sits beside the content when wide and turns into a section picker in a narrow widget.

### Examples

#### Wide

```tsx
<ModelSettingsPanel
  models={models}
  model={model}
  onModelChange={setModel}
  effort={{ value: effort, onChange: setEffort, thinking, onThinkingChange: setThinking }}
  outputStyle={{ styles: outputStyles, value: style, onChange: setStyle }}
  usage={{ period, onPeriodChange: setPeriod, withTitle: false, summary, limits, models: modelUsage, daily }}
  status={{ withTitle: false, version: "2.1.4", model: "Qwen 2.5 Coder 32B", mcpServers, context }}
/>
```

#### Narrow

```tsx
<div style={{ width: 360, height: 600 }}>
  <ModelSettingsPanel models={models} model={model} onModelChange={setModel} effort={effortProps} usage={usageProps} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| models | `ModelOption[]` |  | Models offered in the model select |
| model | `string \| null` |  | Id of the selected model |
| onModelChange | `(modelId: string) => void` |  | Called with the id of the picked model |
| effort | `Omit<EffortSelectorProps, 'variant'>` |  | Reasoning effort control, rendered in the model section |
| outputStyle | `Omit<OutputStylePickerProps, 'label' \| 'description' \| 'labelledBy'>` |  | Output style section |
| usage | `UsagePanelProps` |  | Usage section |
| status | `StatusPanelProps` |  | Status section |
| activeSection | `ModelSettingsSection` |  | Controlled active section |
| onActiveSectionChange | `(section: ModelSettingsSection) => void` |  | Called with the picked section |
| defaultActiveSection | `ModelSettingsSection` |  | Section shown first in uncontrolled mode, the first available one by default |
| labels | `Partial<ModelSettingsPanelLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves from the section navigation into the active section
- Enter / Space: On a section in the navigation: opens it

### Accessibility

- Sections are a navigation of `NavLink`s with `aria-current="page"` on the active one; when narrow it becomes a labelled `Select`
- The model select is tied to its row label through `htmlFor`
- The output style group is labelled by the section heading

### Motion

- No motion of its own; controls inside use Mantine transitions, which switch instantly with `prefers-reduced-motion`

### Responsive behavior

- The section navigation sits beside the content from 720 px of the panel's width and turns into a select below that
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the child components' props as objects: `effort` for `EffortSelector`, `outputStyle` for `OutputStylePicker`, `usage` for `UsagePanel`, `status` for `StatusPanel`
- The Model section appears when `models` is non-empty or `effort` is set
- Pass `withTitle: false` in `usage` and `status` so their headings don't repeat the section name from the navigation
- Control the open section with `activeSection` and `onActiveSectionChange`, for example to open Usage from a link
