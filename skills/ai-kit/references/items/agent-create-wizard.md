# AgentCreateWizard

AgentCreateWizard creates a subagent step by step or generates a draft from a task description, with a review that warns about destructive tools.

- Page: https://sinups.github.io/ai-kit/docs/agent-create-wizard
- Group: Agents & skills
- Import: `import { AgentCreateWizard } from "@sinups/ai-kit";`

### When to use

- Creating an agent in a modal, step by step: identity, prompt, tools, model, then a review
- Letting people describe a task and start from an AI-generated draft

### When not to use

- Editing an agent that already exists – use `AgentEditor`
- A generic multi-step flow for something else – use `Wizard`
- Adding an MCP server – use `McpServerWizard`

### Usage

```tsx
import { useState } from "react";
import { Button } from "@mantine/core";
import {
  AgentCreateWizard,
  type AgentDraft,
  type ModelOption,
  type ToolCatalogItem,
} from "@sinups/ai-kit";

export function NewAgent({
  catalog,
  models,
  existingNames,
  generateDraft,
  createAgent,
}: {
  catalog: ToolCatalogItem[];
  models: ModelOption[];
  existingNames: string[];
  generateDraft: (task: string) => Promise<Partial<AgentDraft>>;
  createAgent: (draft: AgentDraft) => Promise<void>;
}) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Button onClick={() => setOpened(true)}>New agent</Button>
      <AgentCreateWizard
        opened={opened}
        onClose={() => setOpened(false)}
        catalog={catalog}
        models={models}
        existingNames={existingNames}
        onGenerate={generateDraft}
        onCreate={createAgent}
      />
    </>
  );
}
```

### Notes

Create a subagent step by step in a modal: Method, Identity, Prompt, Tools and Model, then a review. With `onGenerate` the first step offers Generate with AI, which turns a task description into a draft to adjust on the next steps; otherwise the wizard starts from an empty agent. The review warns when the agent can call destructive tools. A rejected `onCreate` is shown in the wizard, success closes it. `catalog` is `ToolCatalogItem[]`: `{ name, group, title?, description?, readOnly?, destructive? }`; `destructive` tools are named in the review warning. `onCreate` receives an `AgentDraft`: `{ name, displayName, description, systemPrompt, model ('inherit' or a model id), tools (string[] or 'all'), disallowedTools, skills, color?, icon?, maxTurns? }`. `onGenerate(task)` resolves with a `Partial<AgentDraft>`. `initialDraft` pre-fills the fields, `skills` and `colors` fill the pickers of the Model step, and `labels` overrides `DEFAULT_AGENT_CREATE_WIZARD_LABELS`, including the nested `validation`, `toolSelector` and `toolSummary`.

### Examples

#### Generate with AI

```tsx
<AgentCreateWizard opened={opened} onClose={close} catalog={catalog} models={models} existingNames={names} onGenerate={generateDraft} onCreate={createAgent} />
```

#### Manual configuration

```tsx
<AgentCreateWizard opened={opened} onClose={close} catalog={catalog} models={models} skills={skills} onCreate={createAgent} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the wizard modal is open |
| onClose (required) | `() => void` |  | Called when the wizard is dismissed and after a successful `onCreate` |
| onCreate (required) | `(draft: AgentDraft) => void \| Promise<void>` |  | Called with a valid draft on the last step; a rejected promise is shown in an alert |
| onGenerate | `(task: string) => Promise<Partial<AgentDraft>>` |  | Generates a draft from a task description, the Generate with AI method is offered only when set |
| catalog (required) | `ToolCatalogItem[]` |  | Tools that can be picked |
| models | `ModelOption[]` | `[]` | Models offered in addition to `inherit` |
| skills | `string[]` |  | Skills offered in the skills picker |
| colors | `MantineColor[]` |  | Colors offered in the color picker |
| existingNames | `string[]` | `[]` | Names of existing agents, used to check that the name is unique |
| initialDraft | `Partial<AgentDraft>` |  | Values the wizard starts from |
| labels | `Partial<AgentCreateWizardLabels>` |  | Overrides of the default English labels |

### Keyboard

- Tab: Moves through the step fields, then Back, Next or Create agent
- Enter / Space: On a reachable step in the stepper: jumps to it
- Esc: Closes the wizard, except while the agent is being created

### Accessibility

- On every step change focus moves to the first field of the new step; when that field opens an option list on focus, the step heading takes the focus instead
- The step body is a `group` labelled with the step name; in the compact layout the header reads "Step 2 of 5" above the step bars
- Every step opens with a heading (`labels.*Heading`) and a line under it; the review rows have Edit buttons named with the row, "Edit: Tools"
- The review lists destructive tools by name in a warning alert before the agent is created

### Motion

- The modal opens with Mantine's transition and the tool groups unfold; under `prefers-reduced-motion` both are instant
- Generate draft shows a loader in the button and locks the wizard until the draft arrives

### Responsive behavior

- The step row from 420 px of wizard width, a compact header with a counter and step bars below
- Full screen below 36 em of viewport width; only the step content scrolls, the stepper and buttons stay
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Control it with `opened` and `onClose`; `onClose` also fires after a successful `onCreate`
- The method step appears only when `onGenerate` is set; it must resolve with a partial `AgentDraft`
- Pass `existingNames` so a taken slug fails on the identity step, not on the server
- A rejected `onCreate` keeps the wizard open and shows the message
- While a draft is generating, Next, Back, Cancel and the method choice are disabled, but Escape and the close button still close the wizard; a draft that arrives after closing is dropped
- The Model step is optional and has a Skip button; Create agent validates every step again and jumps to the first invalid one
- Step headings and lines are labels: `methodHeading`, `identityHeading`, `promptHeading`, `toolsHeading`, `appearanceHeading`, `reviewHeading` and the matching `*Description`; translate them together
