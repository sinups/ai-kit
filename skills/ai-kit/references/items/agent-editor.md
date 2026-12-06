# AgentEditor

AgentEditor edits a subagent: identity, system prompt, allowed and disallowed tools, model, skills and color, with validation and unsaved changes protection.

- Page: https://sinups.github.io/ai-kit/docs/agent-editor
- Group: Agents & skills
- Import: `import { AgentEditor } from "@sinups/ai-kit";`

### When to use

- Editing an existing agent or creating one on a full page or in a detail pane
- Duplicating an agent – pass the source values as `initialDraft` so they count as unsaved changes

### When not to use

- Guided creation step by step, with an AI-generated draft – use `AgentCreateWizard`
- Only the name and description fields inside your own form – use `AgentIdentityFields`
- Viewing an agent without editing – use `AgentDetail`

### Usage

```tsx
"use client";

import { ScrollArea } from "@mantine/core";
import {
  AgentEditor,
  type AgentDefinition,
  type AgentDraft,
  type ModelOption,
  type ToolCatalogItem,
} from "@sinups/ai-kit";

type AgentEditorPaneProps = {
  agent?: AgentDefinition;
  catalog: ToolCatalogItem[];
  models: ModelOption[];
  skills: string[];
  otherAgentNames: string[];
  save: (draft: AgentDraft) => Promise<void>;
  close: () => void;
  setDirty: (dirty: boolean) => void;
};

export function AgentEditorPane({
  agent,
  catalog,
  models,
  skills,
  otherAgentNames,
  save,
  close,
  setDirty,
}: AgentEditorPaneProps) {
  return (
    <ScrollArea h="100%" offsetScrollbars="y">
      <AgentEditor
        key={agent?.id ?? "new"}
        agent={agent}
        catalog={catalog}
        models={models}
        skills={skills}
        existingNames={otherAgentNames}
        onSave={save}
        onCancel={close}
        onDirtyChange={setDirty}
      />
    </ScrollArea>
  );
}
```

### Data model

```tsx
// agent – what you pass in to edit; omit it to create
interface AgentDefinition {
  id: string;                     // stable id – use it as the React key of the editor
  name: string;                   // slug: AGENT_NAME_PATTERN /^[a-z][a-z0-9-]{1,63}$/, e.g. "code-reviewer"; required, not one of existingNames
                                  // (the agent's own name is ignored); locked for an existing agent unless allowRename
  displayName?: string;           // human name; name is shown when omitted
  description: string;            // when to use the agent – at least AGENT_DESCRIPTION_MIN_LENGTH (20) characters after trimming
  systemPrompt: string;           // Markdown; must not be blank
  model?: string | "inherit";     // a ModelOption id, or "inherit" (the default) for the session model;
                                  // an id missing from models is kept and shown as the id
  tools: string[] | "all";        // tool names from catalog, or every tool; [] is an error on tools
  disallowedTools?: string[];     // removed from tools, useful with "all"; with a tools list, a name in both is an error on disallowedTools
  skills?: string[];
  color?: MantineColor;           // avatar color, e.g. "blue"
  icon?: string;                  // emoji or short text in the avatar
  source: "builtin" | "user" | "project" | "plugin";
  readOnly?: boolean;             // shows a notice, disables the whole form and Save
  maxTurns?: number;              // whole number ≥ 1; empty means no limit
  updatedAt?: string;             // ISO date
}

// what onSave receives – the editable part, normalized by createAgentDraft
interface AgentDraft {
  name: string;
  displayName: string;            // "" when empty
  description: string;            // as typed, not trimmed
  systemPrompt: string;
  model: string | "inherit";      // "inherit" when the agent had none
  tools: string[] | "all";
  disallowedTools: string[];      // [] when the agent had none
  skills: string[];               // [] when the agent had none
  color?: MantineColor;
  icon?: string;
  maxTurns?: number;
}

type AgentDraftErrors = Partial<Record<keyof AgentDraft, string>>;  // one message per field, {} when valid

// models – the options of the Model select, after "Inherit from the session"
type ModelOption = {
  id: string;                     // stored in draft.model
  name: string;                   // shown in the select
  version?: string;               // appended to the name: "Llama 3.3" + "70B"
  description?: string;           // description, icon, speed, quality and cost are read by ModelPicker,
  icon?: React.ReactNode;         // not by this form
  speed?: number;                 // 1 (slowest) to 5
  quality?: number;               // 1 to 5
  cost?: number;                  // 1 (cheapest) to 5
};

// catalog – the tools ToolSelector offers
interface ToolCatalogItem {
  name: string;                   // value stored in tools, e.g. "Read" or "mcp__git__create_issue"
  title?: string;
  description?: string;
  group: string;                  // section, e.g. "Built-in" or "MCP: git"
  readOnly?: boolean;             // read-only badge
  destructive?: boolean;          // destructive badge
}

// helpers exported next to the editor – the same rules the editor applies
declare const AGENT_NAME_PATTERN: RegExp;           // /^[a-z][a-z0-9-]{1,63}$/
declare const AGENT_DESCRIPTION_MIN_LENGTH: number; // 20
declare function createAgentDraft(agent?: Partial<AgentDefinition>): AgentDraft;
declare function validateAgentDraft(
  draft: AgentDraft,
  options?: { existingNames?: readonly string[]; messages?: Partial<AgentValidationMessages> },
): AgentDraftErrors;
declare function validateAgentName(name: string, existingNames?: readonly string[], messages?: Partial<AgentValidationMessages>): string | null;

// messages – labels.validation of the editor; {min} and {tools} are filled in
interface AgentValidationMessages {
  nameRequired: string;           // "Enter a name"
  nameFormat: string;             // "Use 2-64 lowercase letters, digits and hyphens, starting with a letter, …"
  nameTaken: string;              // "An agent with this name already exists"
  descriptionTooShort: string;    // "Describe when to use the agent in at least {min} characters"
  systemPromptRequired: string;   // "Write the system prompt"
  toolsRequired: string;          // "Select at least one tool"
  toolsConflict: string;          // "Allowed and disallowed at the same time: {tools}"
  maxTurns: string;               // "Enter a whole number greater than 0"
}
```

### Notes

Edit or create a subagent in one form: identity (display name, name, when to use), instructions (system prompt), tools and disallowed tools with `ToolSelector`, and model and appearance (model, max turns, skills, color). Fields are validated, names must be unique among `existingNames`, and a rejected `onSave` is shown in an alert. Cancel with unsaved changes asks for confirmation; `onDirtyChange` lets the host guard its own navigation. Omit `agent` to create one. The form has no inner scroll and its Save and Cancel row is at the end of the form, so in a pane or a drawer of fixed height wrap it in a `ScrollArea` (as in the code above) – the docs examples do the same, with the scrollbar kept visible.

### Examples

#### Edit an agent

```tsx
<ScrollArea h={640} offsetScrollbars="y">
  <AgentEditor agent={testRunner} catalog={catalog} models={models} skills={skills} existingNames={names} onSave={save} onCancel={close} />
</ScrollArea>
```

#### New agent

```tsx
<ScrollArea h={640} offsetScrollbars="y">
  <AgentEditor catalog={catalog} models={models} skills={skills} existingNames={names} onSave={create} onCancel={close} />
</ScrollArea>
```

#### Narrow

```tsx
<ScrollArea w={360} h={640} offsetScrollbars="y">
  <AgentEditor agent={testRunner} catalog={catalog} models={models} skills={skills} existingNames={names} onSave={save} onCancel={close} />
</ScrollArea>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agent | `AgentDefinition` |  | Agent being edited, a new agent is created when omitted |
| initialDraft | `Partial<AgentDraft>` |  | Values the form starts from, for example a duplicated agent; applied on top of `agent` they count as unsaved changes |
| catalog (required) | `ToolCatalogItem[]` |  | Tools that can be picked |
| models | `ModelOption[]` | `[]` | Models offered in addition to `inherit` |
| skills | `string[]` |  | Skills offered in the skills picker |
| colors | `MantineColor[]` |  | Colors offered in the color picker |
| existingNames | `string[]` | `[]` | Names of other agents, used to check that the name is unique |
| allowRename | `boolean` | `false` | Allows renaming an existing agent, `false` by default |
| onSave (required) | `(draft: AgentDraft) => void \| Promise<void>` |  | Called with a valid draft; a rejected promise is shown in an alert |
| onCancel | `() => void` |  | Called by Cancel, after a confirmation when there are unsaved changes |
| onDirtyChange | `(dirty: boolean) => void` |  | Called whenever the dirty state changes |
| labels | `Partial<AgentEditorLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the fields in section order: identity, instructions, tools, model and appearance
- ← / →: On the Write / Preview tabs of the system prompt: switches tabs
- Enter / Space: On Save or Cancel

### Accessibility

- Each section is a `section` labelled by its heading
- "Unsaved changes" is announced through an `aria-live="polite"` region
- Required fields are marked with an asterisk; errors appear only after the first save attempt, with a summary alert
- A read-only agent shows an alert and the whole form sits in a disabled `Fieldset`

### Motion

- The tool groups and dialogs animate; under `prefers-reduced-motion` they switch instantly

### Responsive behavior

- Display name and slug, model and max turns sit in two columns from 32 rem of container width, one column below
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `onSave` gets a valid `AgentDraft`; reject the promise to show the message in an alert, the draft stays
- Pass `existingNames` so the slug is checked for uniqueness; the name is locked for existing agents unless `allowRename`
- Use `onDirtyChange` to guard your own navigation; Cancel already asks before discarding
- Skills appear only when `skills` is non-empty or the draft already has some
- The editor reads `agent` and `initialDraft` once, when it mounts: when the host switches to another agent, render it with `key={agent.id}` (as `AgentsSettingsPanel` does), otherwise the form keeps the previous agent
- The full form is tall – identity, instructions, tools, model and appearance – and Save is at its end; in a fixed-height pane or a drawer put it in a `ScrollArea`, as the code and the examples do
- `agent` is an `AgentDefinition` (`id`, `name` slug, `description` of 20+ characters, `systemPrompt`, `tools: string[] | "all"`, `source`, optional `model`, `disallowedTools`, `skills`, `color`, `icon`, `maxTurns`, `readOnly`); `onSave` gets an `AgentDraft` – the same fields without `id`, `source`, `readOnly` and `updatedAt`, with arrays and strings always present
- `models` are `ModelOption` objects (`id`, `name`, optional `version`); the select stores `id` in `draft.model` and always offers `inherit` first; a model id the agent has that is not in `models` is kept and shown as its id
- Build a draft for your own form or the server with `createAgentDraft(agent)` and check it with `validateAgentDraft(draft, { existingNames, messages })` – the same rules the editor uses. It returns `{}` when valid, otherwise one message per field: `name` is required, matches `AGENT_NAME_PATTERN` (`/^[a-z][a-z0-9-]{1,63}$/`, 2–64 lowercase letters, digits and hyphens starting with a letter) and is not in `existingNames`; `description` has at least `AGENT_DESCRIPTION_MIN_LENGTH` (20) characters after trimming; `systemPrompt` is not blank; `tools` is not `[]`; when `tools` is a list, a name that is also in `disallowedTools` is an error on `disallowedTools`; `maxTurns`, when set, is a whole number of 1 or more. `onSave` gets the draft as typed, without trimming
- Translate the validation messages through `labels.validation` (`AgentValidationMessages`: `nameRequired`, `nameFormat`, `nameTaken`, `descriptionTooShort` with `{min}`, `systemPromptRequired`, `toolsRequired`, `toolsConflict` with `{tools}`, `maxTurns`); errors show only after the first Save
