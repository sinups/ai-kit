# SkillCatalog

SkillCatalog lists agent skills as rows or cards with search, source filter, enable switches and edit, duplicate and remove actions.

- Page: https://sinups.github.io/ai-kit/docs/skill-catalog
- Group: Agents & skills
- Import: `import { SkillCatalog } from "@sinups/ai-kit";`

### When to use

- A searchable list or grid of skills with a source filter and enable switches
- The master pane of a custom skills screen

### When not to use

- The full screen with detail and editor – use `SkillsSettingsPanel`
- Picking skills inside a form – use `SkillPicker`

### Usage

```tsx
import { SkillCatalog } from "@sinups/ai-kit";

export function Example() {
  return (
    <SkillCatalog
      skills={skills}
      selectedId={selectedId}
      onSelect={(skill) => setSelectedId(skill.id)}
      onToggle={(skill, enabled) => api.setSkillEnabled(skill.id, enabled)}
      onCreate={openEditor}
      onEdit={editSkill}
      onDuplicate={duplicateSkill}
      onRemove={removeSkill}
    />
  );
}
```

### Notes

Browse skills with search and a source filter. The `list` variant shows rows grouped by source, `grid` shows cards whose column count follows the component width. Every skill has an enable switch that shows a loader until `onToggle` settles, and an actions menu with Edit, Duplicate and Remove when those callbacks are set (`isEditable` limits Edit and Remove). `getRowProps` adds your own attributes to every row — a `data-cy` handle, an `aria-*` label — and the kit marks its own parts with stable names: `data-part='row'`, `'toggle'`, `'actions'` and `data-part='action' data-action='remove'` on the menu items. Handles loading, error and empty states.

### Examples

#### List

```tsx
<SkillCatalog skills={skills} selectedId={selectedId} onSelect={select} onToggle={toggle} onCreate={create} onEdit={edit} onRemove={remove} />
```

#### Grid

```tsx
<SkillCatalog variant="grid" skills={skills} onToggle={toggle} onEdit={edit} />
```

#### Loading, error and empty

```tsx
<>
  <SkillCatalog skills={[]} loading />
  <SkillCatalog skills={[]} error="Could not load skills" onRetry={reload} />
  <SkillCatalog skills={[]} onCreate={create} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| skills (required) | `Skill[]` |  | Skills to show |
| loading | `boolean` | `false` | Shows skeletons instead of skills |
| error | `React.ReactNode` |  | Error message shown instead of skills |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| selectedId | `string \| null` |  | Id of the selected skill |
| onSelect | `(skill: Skill) => void` |  | Called when a skill is clicked or chosen with Enter |
| onToggle | `(skill: Skill, enabled: boolean) => Promise<void> \| void` |  | Enables or disables a skill, the switch shows a loader until the returned promise settles |
| onEdit | `(skill: Skill) => void` |  | Opens the editor, the Edit action is shown only when set |
| onDuplicate | `(skill: Skill) => void` |  | Duplicates a skill, the Duplicate action is shown only when set |
| onRemove | `(skill: Skill) => void` |  | Removes a skill, the Remove action is shown only when set |
| isEditable | `(skill: Skill) => boolean` |  | Returns whether Edit and Remove are offered for a skill, all skills by default |
| onCreate | `() => void` |  | Starts creating a skill, the New skill button is shown only when set |
| variant | `'list' \| 'grid'` | `'list'` | `list` renders rows, `grid` renders cards whose column count follows the component width, `list` by default |
| groupBySource | `boolean` | `true` | Groups rows by source in the `list` variant, `true` by default |
| query | `string` |  | Search query, uncontrolled when omitted |
| onQueryChange | `(query: string) => void` |  | Called when the search query changes |
| source | `SkillSourceFilter` |  | Source filter, uncontrolled with `all` by default |
| onSourceChange | `(source: SkillSourceFilter) => void` |  | Called when the source filter changes |
| getRowProps | `(skill: Skill) => EntityRowProps` |  | Attributes added to every row or card, for example the `data-cy` handles of the host |
| labels | `Partial<SkillCatalogLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ↑ / ↓ / Home / End: In the `list` variant: moves between rows
- Enter / Space: On a row or a card title: selects the skill
- Space: On a switch: enables or disables the skill without selecting it

### Accessibility

- The `list` variant is a `listbox` named by the `list` label (`Skills`) with `option` rows; in the `grid` variant each card title is a button with `aria-pressed`
- The selected card is tinted; in Default it is also outlined, in Modern the tint is laid over the raised card surface; in forced colors it gets a Highlight outline
- Switches and actions buttons are labelled with the skill name
- A failed toggle shows a dismissible alert above the list
- Loading is marked `aria-busy`

### Motion

- Cards change background, border and shadow in 150 ms `ease`, hover only for a mouse; menus scale in; nothing animates under `prefers-reduced-motion`

### Responsive behavior

- Grid cards use one column, two from 520 px and three from 820 px of container width
- Search, source filter and New skill share one row from 35 rem of container width and stack below
- In Modern a `list` row clamps its description to one line (`--ae-skill-list-description-lines`), so skill rows are 44 px like agent rows; Default keeps two lines
- In Modern grid cards are raised surfaces without a border (`--ae-skill-card-*`): the skill glyph sits on a 24 px tile, the description is 12/16, the shadow deepens on hover and the selected card gets the selection tint over its surface
- In Modern the glyph of a `list` row sits on the same 24 px tile as the server icon in `McpServerList` and the hook icon in `HooksPanel`, drawn by `EntityListItem iconTile="look"` and colored by `--ae-entity-list-icon-tile-color` (`--ae-skill-catalog-icon-color` is a deprecated alias); in Default it is a bare 16 px glyph
- New skill above the list is a secondary button: the `light` variant in Default, the raised control surface in Modern through the shared `--ae-entity-list-create-*` tokens; `--ae-skill-catalog-create-*` are deprecated aliases that win over them
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; in the Modern look values come from `--ae-*` tokens

### Notes for AI

- Return a promise from `onToggle` – the switch shows a loader until it settles and an alert if it rejects
- `query` and `source` work uncontrolled; pass them with their `on…Change` handlers to keep them in the URL
- Search, the source filter and New skill appear only once `skills` has items; while it is empty or loading the empty state carries the only New skill button
- Rows are grouped by source only while the search is empty
- Add test handles with `getRowProps`, for example `data-cy` per skill
