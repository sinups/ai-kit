# SkillsSettingsPanel

SkillsSettingsPanel manages agent skills: catalog, details, editor and removal confirmation, side by side when wide and stacked in narrow widgets.

- Page: https://sinups.github.io/ai-kit/docs/skills-settings-panel
- Group: Agents & skills
- Import: `import { SkillsSettingsPanel } from "@sinups/ai-kit";`

### When to use

- A settings screen where people browse, enable, create, edit, duplicate and remove skills
- Products that want the catalog, detail and editor wired together with unsaved-changes and remove confirmations

### When not to use

- Only the searchable list or grid of skills – use `SkillCatalog`
- Attaching skills to an agent or a message – use `SkillPicker`
- Managing agents – use `AgentsSettingsPanel`

### Usage

```tsx
"use client";

import { SkillsSettingsPanel, type Skill } from "@sinups/ai-kit";

export function SkillsSettings({ skills }: { skills: Skill[] }) {
  return (
    <SkillsSettingsPanel
      style={{ height: 640 }}
      skills={skills}
      availableTools={["Read", "Write", "Bash", "WebFetch"]}
      onToggle={(skill, enabled) => api.setSkillEnabled(skill.id, enabled)}
      onCreate={(draft) => api.createSkill(draft)}
      onUpdate={(skill, draft) => api.updateSkill(skill.id, draft)}
      onRemove={(skill) => api.removeSkill(skill.id)}
    />
  );
}
```

### Notes

Manage agent skills in one screen built on `MasterDetail`: `SkillCatalog` beside `SkillDetail` from 720px of width, one pane with a back button below. New skill, Edit and Duplicate open `SkillEditor`; only user and project skills are editable by default (`isEditable`); removal is confirmed in a dialog. Selection can be controlled with `selectedId`, `getRowProps` reaches the rows of the catalog and `labels.masterDetail` covers the back button and the empty detail. Give the panel a height. A skill is a `Skill`: `id`, `name` (a lowercase slug such as `pdf-forms`), `description`, `source` (`builtin`, `user`, `project`, `plugin` or `remote`) and `enabled`, plus optional `version`, `author`, `tags`, `path`, `content` (the Markdown instructions), `allowedTools`, `updatedAt` and `usageCount`.

### Examples

#### Full page

```tsx
<SkillsSettingsPanel skills={skills} availableTools={tools} onToggle={toggle} onCreate={create} onUpdate={update} onRemove={remove} style={{ height: 620 }} />
```

#### Narrow widget

```tsx
<div style={{ width: 360, height: 620 }}>
  <SkillsSettingsPanel skills={skills} onToggle={toggle} onCreate={create} style={{ height: "100%" }} />
</div>
```

#### Uncontrolled selection and locale

```tsx
<SkillsSettingsPanel
  skills={skills}
  defaultSelectedId="code-review"
  locale="de-DE"
  catalogVariant="grid"
  onToggle={toggle}
  style={{ height: 560 }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| skills (required) | `Skill[]` |  | Skills to manage |
| loading | `boolean` |  | Shows skeletons in the catalog |
| error | `React.ReactNode` |  | Error message shown instead of the catalog |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| availableTools | `string[]` |  | Tool names offered in the editor |
| onToggle | `(skill: Skill, enabled: boolean) => Promise<void> \| void` |  | Enables or disables a skill |
| onCreate | `(draft: SkillDraft) => Promise<Skill \| void> \| Skill \| void` |  | Creates a skill from a draft, New skill and Duplicate are available only when set; return the created skill to select it |
| onUpdate | `(skill: Skill, draft: SkillDraft) => Promise<void> \| void` |  | Saves edits of a skill, Edit is available only when set |
| onRemove | `(skill: Skill) => void \| Promise<void>` |  | Removes a skill after confirmation, the dialog stays open with the error when the returned promise rejects |
| isEditable | `(skill: Skill) => boolean` | `defaultIsEditable` | Returns whether a skill can be edited, user and project skills by default |
| selectedId | `string \| null` |  | Selected skill id, uncontrolled when omitted |
| defaultSelectedId | `string \| null` | `null` | Initially selected skill id when uncontrolled |
| onSelectedIdChange | `(id: string \| null) => void` |  | Called when the selected skill changes |
| locale | `string` |  | BCP 47 locale of the dates in the detail, `en` by default |
| catalogVariant | `'list' \| 'grid'` | `'list'` | Catalog layout, `list` by default |
| breakpoint | `number` |  | Component width in px from which catalog and detail sit side by side, `720` by default |
| listWidth | `number` | `340` | Catalog pane width in px when wide, `340` by default |
| getRowProps | `SkillCatalogProps['getRowProps']` |  | Attributes added to every row or card of the catalog, for example `data-cy` handles |
| labels | `Partial<SkillsSettingsPanelLabels>` |  | Overrides of the default English labels of the panel and its parts |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element, give the panel a height |

### Keyboard

- ↑ / ↓ / Home / End: In the list catalog: moves between skills
- Enter / Space: On a list row: opens the skill in the detail pane
- Esc: Closes a confirmation dialog

### Accessibility

- Each skill's switch is labelled "Enabled: skill-name" and shows a loader while `onToggle` is pending
- Leaving the editor with unsaved changes asks first in a confirmation dialog
- Removing asks in a dialog that names the skill; a rejected `onRemove` keeps it open with the error

### Motion

- Dialogs fade in; under `prefers-reduced-motion` they appear instantly

### Responsive behavior

- Below `breakpoint` (720 px of its own width by default) the catalog and detail share one pane with a Back button
- The catalog pane is `listWidth` wide, 340 px by default; give the panel a height through `style` or its container
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- New skill and Duplicate appear only with `onCreate`, Edit only with `onUpdate`; resolve `onCreate` with the skill to select it
- `isEditable` decides where Edit and Remove are offered – user and project skills by default
- Pass `availableTools` so the editor's Allowed tools select has options
- Use `catalogVariant="grid"` for cards instead of rows
- `selectedId` with `onSelectedIdChange` controls the selection; `defaultSelectedId` opens a skill on the first render without controlling it
- Pass `locale` so the Updated date in the detail matches the rest of the product and the server render
- Nothing selected on a wide screen shows a "Select a skill" placeholder; rename it with `labels.emptyTitle` and `labels.emptyDescription`, or with `labels.masterDetail`, which also covers the back button
- In a settings modal with `AgentsSettingsPanel` and `McpSettingsPanel` pass the same `listWidth` to all three so the divider stays in place between sections, and put the panel in a `SettingsNavItem` with `fill: true`
