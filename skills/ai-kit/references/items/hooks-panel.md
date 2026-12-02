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

Configure lifecycle hooks such as PreToolUse, PostToolUse, SessionStart or Stop. Hooks are grouped by event with a description of when it runs; each hook shows its matcher, command or prompt, timeout and scope, and can be toggled, edited in `HookWizard` or deleted. Handles loading, error and empty states.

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
- The command and prompt icons carry `aria-label`s, and a disabled hook is dimmed and also shows its switch off
- Loading rows sit in an `aria-busy` container; a failed action shows a dismissible `Alert`

### Motion

- Event sections unfold with Mantine `Collapse`; with `prefers-reduced-motion` they open instantly

### Responsive behavior

- Fills its container; matchers are cut with an ellipsis and commands keep to one line
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `hooks` is a flat array of `HookConfig` (`id`, `event`, `type`, `command` or `prompt`, `scope`, optional `matcher`, `timeout`, `enabled`)
- A hook is enabled unless `enabled` is `false`; without `onToggle` the switch is read-only
- Events with hooks open by default; pass `defaultExpanded` to choose which ones
- Handlers can return promises – the row shows a loader while they run, and `onSave` gets `create` or `edit` as its second argument
