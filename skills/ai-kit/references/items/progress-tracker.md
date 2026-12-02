# ProgressTracker

ProgressTracker is a light onboarding checklist: a title, a counter, a progress bar and steps that tick with a check and a strike-through, with an optional auto play.

- Page: https://sinups.github.io/ai-kit/docs/progress-tracker
- Group: Onboarding
- Import: `import { ProgressTracker } from "@sinups/ai-kit";`

### When to use

- A short getting-started checklist where every step can be ticked in any order
- A landing or empty-state card that shows progress at a glance – `autoPlay` ticks the steps by itself as a demo

### When not to use

- Steps that must be done in order or fall into groups – use `SetupGuide`
- Progress of a running agent task – use `TodoTool` or `AgentStatus`

### Usage

```tsx
"use client";

import { useState } from "react";
import { ProgressTracker, type ProgressTrackerStep } from "@sinups/ai-kit";
import { IconKey, IconPlug, IconRobot } from "@tabler/icons-react";

const steps: ProgressTrackerStep[] = [
  { id: "mcp", label: "Add an MCP server", icon: <IconPlug size={16} /> },
  { id: "key", label: "Add an API key", icon: <IconKey size={16} /> },
  { id: "agent", label: "Create your first agent", icon: <IconRobot size={16} /> },
];

export function Example() {
  const [done, setDone] = useState<string[]>(["mcp"]);
  return <ProgressTracker steps={steps} done={done} onChange={(next) => setDone(next)} />;
}
```

### Notes

A lighter checklist than `SetupGuide`: a title with a `done/total` counter, a progress bar and one flat list of steps, all of them open at any time. Each step is a checkbox; ticking it fills the circle, draws the check and strikes the label through, and the counter and the bar follow. `onChange` receives the ids of the ticked steps in step order and the steps with their new `done` flags. Pass `done` to own the state, or let the tracker start from `defaultDone` or the `done` flags of the steps; a step that appears later brings its own `done` flag. `icon` puts a small mark at the end of a row. `autoPlay` ticks the open steps one by one every `interval` ms and starts over when all are done — useful on a landing page — and stops as soon as someone clicks or presses a key inside it. The title and the spoken value of the bar are in `labels`.

### Examples

#### Checklist

```tsx
<ProgressTracker
  steps={[
    { id: "mcp", label: "Add an MCP server", done: true },
    { id: "key", label: "Add an API key" },
    { id: "agent", label: "Create your first agent" },
  ]}
/>
```

#### Auto play

```tsx
<ProgressTracker
  steps={[
    { id: "mcp", label: "Add an MCP server" },
    { id: "key", label: "Add an API key" },
    { id: "agent", label: "Create your first agent" },
  ]}
  autoPlay
  interval={1600}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| steps (required) | `ProgressTrackerStep[]` |  | Steps of the checklist, in order |
| done | `string[]` |  | Controlled ids of the ticked steps |
| defaultDone | `string[]` |  | Ids ticked at mount when `done` is not given, the steps with `done: true` by default |
| onChange | `(done: string[], steps: ProgressTrackerStep[]) => void` |  | Called with the ids of the ticked steps and the steps with their new `done` flags |
| autoPlay | `boolean` | `false` | Ticks the open steps one after another and starts over when all are done; stops at the first click or key press |
| interval | `number` | `2200` | Pause between two automatic ticks in ms, `2200` by default |
| locale | `string` |  | Locale of the numbers, the locale of the runtime by default |
| labels | `Partial<ProgressTrackerLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves from step to step
- Space / Enter: Ticks or unticks the focused step

### Accessibility

- The card is a `group` named by its title; each step is a `checkbox` with `aria-checked`
- The bar is a `progressbar` with the percentage as its value and `labels.progress` ("1 of 4 done") as its spoken value; the visible counter is hidden from screen readers to avoid reading it twice
- Auto play stops at the first click or key press inside the card, so it never ticks a step under someone's hand

### Motion

- A tick pops the circle, draws the check and strikes the label through; the counter rolls in and the bar grows to the new value
- With `prefers-reduced-motion` every animation and transition is off

### Responsive behavior

- Fills its container up to the kit's `--ae-max-width`; long labels are cut with an ellipsis and keep the full text as a tooltip
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark and in both looks

### Notes for AI

- `onChange` receives the ticked ids in step order and the steps with their new `done` flags
- Pass `done` with `onChange` to own the state; a step added later brings its own `done` flag only when the tracker owns it
