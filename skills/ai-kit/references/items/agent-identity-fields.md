# AgentIdentityFields

The field groups that AgentEditor and AgentCreateWizard are built from, exported for your own agent forms.

- Page: https://sinups.github.io/ai-kit/docs/agent-identity-fields
- Group: Agents & skills
- Import: `import { AgentIdentityFields } from "@sinups/ai-kit";`

### When to use

- Display name, slug and When to use fields inside your own agent form
- Forms that need the slug derived from the display name until the person edits it

### When not to use

- A complete agent form with validation and saving – use `AgentEditor`
- Creating an agent from scratch in a modal – use `AgentCreateWizard`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Stack } from "@mantine/core";
import {
  AgentIdentityFields,
  AgentModelFields,
  AgentPromptField,
  DEFAULT_AGENT_FIELD_LABELS,
  createAgentDraft,
  validateAgentDraft,
  type AgentDraft,
} from "@sinups/ai-kit";

const models = [
  { id: "qwen3-coder", name: "Qwen3 Coder", version: "30B" },
  { id: "llama-4-scout", name: "Llama 4 Scout" },
];

export function AgentForm({ existingNames }: { existingNames: string[] }) {
  const [draft, setDraft] = useState<AgentDraft>(() => createAgentDraft());
  const [autoName, setAutoName] = useState(true);
  const errors = validateAgentDraft(draft, { existingNames });
  const onChange = (patch: Partial<AgentDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  const labels = DEFAULT_AGENT_FIELD_LABELS;

  return (
    <Stack gap="md">
      <AgentIdentityFields
        draft={draft}
        errors={errors}
        onChange={onChange}
        labels={labels}
        autoName={autoName}
        onNameEdited={() => setAutoName(false)}
      />
      <AgentPromptField draft={draft} errors={errors} onChange={onChange} labels={labels} />
      <AgentModelFields
        draft={draft}
        errors={errors}
        onChange={onChange}
        labels={labels}
        models={models}
        skills={["code-review", "write-tests"]}
      />
    </Stack>
  );
}
```

### Notes

The field groups that AgentEditor and AgentCreateWizard are built from, exported for your own agent forms. All of them are controlled: they read an `AgentDraft`, report partial changes through `onChange` and show messages from `errors`. AgentIdentityFields renders display name, name and "when to use" description; while `autoName` is true the name follows the display name through `slugifyAgentName`, and `onNameEdited` fires when the user types a name by hand; `nameDisabled` locks the name when editing an existing agent. AgentPromptField is the system prompt editor with Write and Preview tabs (Markdown preview). AgentModelFields renders the model select (with an Inherit from the session option), max turns, a skills multiselect when `skills` or the draft has any, and AgentColorPicker. AgentColorPicker can be used alone: clicking the selected color clears it, `colors` defaults to `AGENT_COLORS`. Name and model fields sit in pairs when the form is wide and stack below that. Validate with `validateAgentDraft` and create drafts with `createAgentDraft` or `toAgentDraft`.

### Examples

#### Wide

```tsx
<Stack gap="md">
  <AgentIdentityFields draft={draft} errors={errors} onChange={onChange} labels={labels} autoName={autoName} onNameEdited={stopAutoName} />
  <AgentPromptField draft={draft} errors={errors} onChange={onChange} labels={labels} minRows={4} />
  <AgentModelFields draft={draft} errors={errors} onChange={onChange} labels={labels} models={models} skills={skills} />
</Stack>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <AgentIdentityFields draft={draft} errors={errors} onChange={onChange} labels={labels} autoName={autoName} onNameEdited={stopAutoName} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| autoName (required) | `boolean` |  | Keeps `name` in sync with `displayName` until the name is edited |
| onNameEdited (required) | `() => void` |  | Called when the name is edited by hand |
| nameDisabled | `boolean` |  | Locks the name, for example when editing an existing agent |
| draft (required) | `AgentDraft` |  | Current agent draft, owned by the host (start from `createAgentDraft()` or `createAgentDraft(agent)`) |
| errors (required) | `AgentDraftErrors` |  | Field errors from `validateAgentDraft(draft)`, keyed by field name |
| onChange (required) | `AgentDraftPatchHandler` |  | Receives a partial draft; merge it into the host state: `setDraft((d) => ({ ...d, ...patch }))` |
| labels | `Partial<AgentFieldLabels>` |  | Overrides of the default English labels |

### Accessibility

- Every field has a visible label; Name and When to use carry the required asterisk
- `errors` are passed to the Mantine inputs, which set `aria-invalid` and show the message under the field in place of its hint
- The slug input uses a monospace font so it reads as an identifier

### Motion

- No motion of its own

### Responsive behavior

- Display name and Name sit side by side from 32 rem of container width, stacked below with the same 16px between fields as the rest of the form
- On touch screens each color swatch has a 40px target
- When to use grows from two to six rows as the text gets longer
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Fully controlled: pass `draft`, `errors` and `onChange`, which receives a partial `AgentDraft` patch
- While `autoName` is `true` typing a display name also sets `name` to its slug; `onNameEdited` fires when the slug is typed by hand – flip `autoName` off then
- Set `nameDisabled` for existing agents whose slug can't change
- Get `errors` from `validateAgentDraft`, which the kit exports
