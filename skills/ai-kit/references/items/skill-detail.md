# SkillDetail

SkillDetail shows a skill's status, source, version, allowed tools and Markdown instructions with edit and enable actions.

- Page: https://sinups.github.io/ai-kit/docs/skill-detail
- Group: Agents & skills
- Import: `import { SkillDetail } from "@sinups/ai-kit";`

### When to use

- The detail pane of one skill: status, metadata, allowed tools and Markdown instructions
- Letting people enable, disable or open the editor for a skill

### When not to use

- Editing the skill – use `SkillEditor`
- Browsing many skills – use `SkillCatalog`

### Usage

```tsx
import { SkillDetail } from "@sinups/ai-kit";

export function Example() {
  return (
    <SkillDetail
      skill={skill}
      onEdit={openEditor}
      onToggle={(skill, enabled) => api.setSkillEnabled(skill.id, enabled)}
    />
  );
}
```

### Notes

Show one skill: status, description, source, version, author, path, update date and usage count, the tools it may use without asking, and its Markdown instructions. Edit and Enable/Disable buttons render when their callbacks are set; `actions` adds your own buttons.

### Examples

#### Skill

```tsx
<SkillDetail skill={pdf} onEdit={edit} onToggle={toggle} />
```

#### Disabled skill

```tsx
<SkillDetail skill={{ ...incidentRunbook, enabled: false }} onToggle={toggle} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| skill (required) | `Skill` |  | Skill to show |
| onEdit | `(skill: Skill) => void` |  | Opens the editor, the Edit button is shown only when set |
| onToggle | `(skill: Skill, enabled: boolean) => Promise<void> \| void` |  | Enables or disables the skill, the button shows a loader until the returned promise settles |
| actions | `React.ReactNode` |  | Extra buttons rendered after Edit and Enable |
| locale | `string` | `'en'` | BCP 47 locale of the update date and the usage count, `en` by default so server and client render the same text |
| labels | `Partial<SkillDetailLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Edit or Enable / Disable

### Accessibility

- The skill name is an `h3`; Allowed tools and Instructions are headings
- Enabled or Disabled is written in the status badge, not shown by color alone
- A failed toggle shows its message in an alert under the buttons

### Motion

- The Enable / Disable button shows a loader while `onToggle` is pending

### Responsive behavior

- Long names and paths wrap anywhere instead of overflowing
- In Modern the skill name is 15/24 (`--ae-skill-detail-title-*`), the same in `SkillEditor`
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; in the Modern look values come from `--ae-*` tokens

### Notes for AI

- Buttons appear only with their handlers: `onEdit`, `onToggle`; add your own through `actions`
- `updatedAt` accepts a `Date`, ISO string or timestamp; dates and the usage count are formatted in `locale`, `en` by default so server and client render the same text — pass the user locale for other languages
- `content` is rendered as Markdown; an empty `allowedTools` means the skill asks before every tool
