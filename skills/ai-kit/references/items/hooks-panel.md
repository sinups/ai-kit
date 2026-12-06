# HooksPanel

HooksPanel configures agent lifecycle hooks grouped by event, with matchers, commands or prompts, timeouts, scopes and enable toggles.

- Page: https://sinups.github.io/ai-kit/docs/hooks-panel
- Group: Permissions & hooks
- Import: `import { HooksPanel } from "@sinups/ai-kit";`

### When to use

- A settings screen for commands and prompts that run on agent events, grouped by event with counts
- Turning hooks on and off without deleting them – pass `onToggle`

### When not to use

- Showing a hook that just ran in the transcript – use `HookActivity`
- Permission rules for tool calls – use `PermissionRulesPanel`
- Only the add or edit flow from your own button – use `HookWizard`

### Usage

```tsx
import { HooksPanel } from "@sinups/ai-kit";

export function Example() {
  return (
    <HooksPanel
      hooks={hooks}
      knownTools={toolNames}
      onSave={(hook, mode) => (mode === "edit" ? api.updateHook(hook) : api.addHook(hook))}
      onDelete={(hook) => api.deleteHook(hook.id)}
      onToggle={(hook, enabled) => api.setHookEnabled(hook.id, enabled)}
    />
  );
}
```

### Notes

Configure lifecycle hooks such as PreToolUse, PostToolUse, SessionStart or Stop. Every event is a collapsible section with its label, raw event name and the number of hooks; events with hooks start open. Each hook shows its matcher (or its type for events without matchers), the command or prompt, and its scope, and can be switched on and off, edited in `HookWizard` or deleted after a confirmation; each action appears only when its handler is passed. The panel has no card of its own. In the Modern look the heading carries the total number of hooks, zero counts lose their chip and stay readable at the muted text color, a switched-off hook keeps full contrast and shows its state by the switch, matchers are plain monospace text and a summary line closes the panel ("4 hooks · 1 off"). States: `loading` shows a placeholder named by `labels.loading` (full-width bars in Default, the same circle-and-two-lines rows as `PermissionRulesPanel` in Modern), `error` an alert with Retry when `onRetry` is set, no hooks an empty state with Add hook, and a failed toggle or delete a dismissible alert.

### Examples

#### Wide

```tsx
<HooksPanel hooks={hooks} knownTools={tools} onSave={saveHook} onDelete={deleteHook} onToggle={toggleHook} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <HooksPanel hooks={hooks} onSave={saveHook} onToggle={toggleHook} />
</div>
```

#### Loading, error and empty

```tsx
<HooksPanel hooks={[]} loading />
<HooksPanel hooks={[]} error="Could not read the hooks settings" onRetry={reload} />
<HooksPanel hooks={[]} onSave={saveHook} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| hooks (required) | `HookConfig[]` |  | Configured hooks of all events |
| loading | `boolean` | `false` | Shows skeleton rows instead of hooks |
| error | `React.ReactNode` |  | Error message shown instead of hooks |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| onSave | `(hook: HookConfig, mode: HookSaveMode) => void \| Promise<void>` |  | Called with a hook created or edited in the wizard, add and edit actions are hidden when omitted |
| onDelete | `(hook: HookConfig) => void \| Promise<void>` |  | Called by the delete action, the action is hidden when omitted |
| onToggle | `(hook: HookConfig, enabled: boolean) => void \| Promise<void>` |  | Called by the enabled switch, the switch is read-only when omitted |
| knownTools | `string[]` |  | Tool names suggested for matchers in the wizard |
| defaultExpanded | `HookEvent[]` |  | Events expanded initially, events with hooks by default |
| labels | `Partial<HooksPanelLabels>` |  | Overrides of the default English labels of the panel |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On an event header: expands or collapses its hooks
- Up / Down: Moves between event headers, and between hooks inside an open event
- Space: On a hook's switch: enables or disables it
- Esc: Closes the delete confirmation or the hook wizard

### Accessibility

- Events are a Mantine `Accordion`; each header shows the event label, its raw name and the number of hooks
- Each enable switch has an `aria-label` that names the hook, such as "Enabled: Bash"
- The command and prompt icons carry `aria-label`s, and a disabled hook shows its switch off; Default also dims the row, Modern keeps its text at full contrast
- The loading placeholder is a `role="status"` `aria-busy` container named by `labels.loading`; a failed action shows an `Alert` whose close button is named by `labels.dismiss`
- The count next to the heading is hidden from screen readers because every event header already says how many hooks it has
- The Add hook button inside an event is named with that event, such as "Add hook: Before tool use"; the one next to the heading keeps the plain label

### Motion

- Event sections unfold with Mantine `Collapse`; with `prefers-reduced-motion` they open instantly

### Responsive behavior

- Fills its container; matchers are cut with an ellipsis and commands keep to one line
- The command or prompt icon sits on the look's tile: a bare 16 px glyph in Default, a 24 px surface in Modern like the server rows of `McpServerList`; it is the `EntityListItem` look tile (`iconTile="look"`), colored by `--ae-entity-list-icon-tile-color` (`--ae-hooks-panel-icon-color` is a deprecated alias)
- Add hook next to the heading is the `light` variant in Default and the raised control surface in Modern through the shared `--ae-entity-list-create-*` tokens; `--ae-hooks-panel-add-*` are deprecated aliases that win over them
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `hooks` is a flat array of `HookConfig` (`id`, `event`, `type`, `command` or `prompt`, `scope`, optional `matcher`, `timeout`, `enabled`)
- A hook is enabled unless `enabled` is `false`; without `onToggle` the switch is read-only
- Events with hooks open by default; pass `defaultExpanded` to choose which ones
- Handlers can return promises – the row shows a loader while they run, and `onSave` gets `create` or `edit` as its second argument
- The summary words come from `labels.summaryHook`, `labels.summaryHooks` and `labels.summaryDisabled`
- Row menu items publish `data-action` `edit` and `delete` for tests and analytics
- Add hook next to the heading is a secondary button, as the create buttons of `McpServerList`, `SkillCatalog` and `AgentList`; with no hooks yet it moves into the empty state as the one filled button
