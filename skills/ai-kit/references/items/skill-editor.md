# SkillEditor

SkillEditor creates or edits a skill: name, description, tags, allowed tools and Markdown instructions with preview and unsaved changes protection.

- Page: https://sinups.github.io/ai-kit/docs/skill-editor
- Group: Agents & skills
- Import: `import { SkillEditor } from "@sinups/ai-kit";`

### When to use

- Creating or editing a skill: name, description, tags, allowed tools and Markdown instructions
- Duplicating a skill with `initialDraft`

### When not to use

- Showing a skill without editing – use `SkillDetail`
- The full skills screen – use `SkillsSettingsPanel`

### Usage

```tsx
import { SkillEditor } from "@sinups/ai-kit";

export function Example() {
  return (
    <SkillEditor
      skill={skill}
      availableTools={["Read", "Grep", "Bash"]}
      existingNames={otherSkillNames}
      onSave={(draft) => api.updateSkill(skill.id, draft)}
      onCancel={closeEditor}
    />
  );
}
```

### Notes

Create or edit a skill: a slug name checked against `existingNames`, description, tags, allowed tools and Markdown instructions with Write and Preview tabs. A rejected `onSave` keeps the form open with the message; leaving with unsaved changes asks for confirmation. Omit `skill` to create one, pass `initialDraft` to start from a duplicate.

### Examples

#### Edit a skill

```tsx
<SkillEditor skill={codeReview} availableTools={tools} existingNames={names} onSave={save} onCancel={close} />
```

#### New skill

```tsx
<SkillEditor availableTools={tools} existingNames={names} onSave={create} onCancel={close} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| skill | `Skill \| null` |  | Skill to edit, a new skill is created when omitted |
| initialDraft | `Partial<SkillDraft>` |  | Initial values of a new skill, for example a duplicate |
| availableTools | `string[]` | `[]` | Tool names offered in the allowed tools select |
| existingNames | `string[]` | `[]` | Names of other skills, used to check that the name is unique |
| onSave (required) | `(draft: SkillDraft) => Promise<void> \| void` |  | Saves the draft, the form stays open and shows the rejection message when the promise rejects |
| onCancel | `() => void` |  | Leaves the editor, asks for confirmation first when there are unsaved changes |
| onDirtyChange | `(dirty: boolean) => void` |  | Called when the form gains or loses unsaved changes, lets the host guard its own navigation |
| labels | `Partial<SkillEditorLabels>` |  | Overrides of the default English labels and validation messages |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter: In Name: submits the form. In Tags: adds the typed tag
- ← / →: On the Write / Preview tabs: switches tabs

### Accessibility

- A real `form` with a submit button; Name and Description carry the required asterisk
- The name is checked on blur, every field after the first submit, with each message in place of the hint under its field
- Instructions is a labelled field like the others; its Write and Preview tabs sit under the label
- A rejected `onSave` shows its message in an alert and keeps the form open

### Motion

- Dropdowns of Tags and Allowed tools scale in; under `prefers-reduced-motion` they open without animation

### Responsive behavior

- Fields take the full width; the instructions area grows from 8 to 24 rows
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `onSave` receives a normalized `SkillDraft`; Save stays disabled for an existing skill until something changes
- Pass `existingNames` so duplicate names are caught before saving
- Use `onDirtyChange` to guard your own navigation; Cancel already asks before discarding
- The editor reads `skill` and `initialDraft` once, when it mounts: when the host switches to another skill, render it with `key={skill.id}` (as `SkillsSettingsPanel` does), otherwise the form keeps the previous skill
- The form grows with its content (the instructions area up to 24 rows); in a fixed-height pane put it in a `ScrollArea`
