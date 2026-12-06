# PermissionRulesPanel

PermissionRulesPanel manages agent tool permission rules by allow, ask and deny, with scopes, recent denials and additional working directories.

- Page: https://sinups.github.io/ai-kit/docs/permission-rules-panel
- Group: Permissions & hooks
- Import: `import { PermissionRulesPanel } from "@sinups/ai-kit";`

### When to use

- A settings screen where people review and change which tool calls run without asking, need approval or are blocked
- Turning a recent denial into a rule with one click – pass `denials` and `onSaveRule`
- Managing extra working directories next to the rules – pass `directories` and `onAddDirectory`

### When not to use

- Only the session-wide mode (default, accept edits, plan, bypass) – use `PermissionModeSelector`
- Approving one pending tool call in the transcript – use `ToolApprovalCard` or `ToolApprovalFooter`
- A single rule field inside your own form – use `PermissionRuleInput`

### Usage

```tsx
import { PermissionRulesPanel } from "@sinups/ai-kit";

export function Example() {
  return (
    <PermissionRulesPanel
      rules={rules}
      denials={recentDenials}
      directories={directories}
      knownTools={toolNames}
      onSaveRule={(rule, mode) => (mode === "edit" ? api.updateRule(rule) : api.addRule(rule))}
      onDeleteRule={(rule) => api.deleteRule(rule.id)}
      onMoveRule={(rule, scope) => api.moveRule(rule.id, scope)}
      onAddDirectory={(directory) => api.addDirectory(directory)}
      onRemoveDirectory={(directory) => api.removeDirectory(directory.path)}
    />
  );
}
```

### Notes

Manage tool permission rules like `Bash(npm run test:*)`. Tabs split rules into Allow, Ask and Deny with counts (hidden while `loading` or `error` is set), show recently denied tool calls (Allow this opens the rule wizard prefilled from the denial) and additional working directories. Inside a tab rules are grouped by scope (session, local, project, user, read-only policy), and each rule shows a plain-words effect under it. Rules are added or edited in `AddPermissionRuleWizard`, moved between scopes and deleted after a confirmation; omit a callback to hide its action. The panel has no card of its own: put it on a settings page or inside `SettingsModal`. In the Modern look the heading carries the total number of rules, rule patterns are plain monospace text, Allow this on a denial is a quiet secondary button and a summary line closes the panel ("6 rules · 1 managed by policy"). States: `loading` shows skeleton rows, `error` an alert with Retry when `onRetry` is set, an empty tab an empty state with Add rule, and a failed row action a dismissible alert.

### Examples

#### Wide

```tsx
<PermissionRulesPanel rules={rules} denials={denials} directories={directories} knownTools={tools} onSaveRule={saveRule} onDeleteRule={deleteRule} onMoveRule={moveRule} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <PermissionRulesPanel rules={rules} denials={denials} knownTools={tools} onSaveRule={saveRule} onDeleteRule={deleteRule} />
</div>
```

#### Loading, error and empty

```tsx
<PermissionRulesPanel rules={[]} loading />
<PermissionRulesPanel rules={[]} error="Could not read .agent/settings.json" onRetry={reload} />
<PermissionRulesPanel rules={[]} denials={[]} onSaveRule={saveRule} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| rules (required) | `PermissionRule[]` |  | Rules of all behaviors and scopes |
| denials | `PermissionDenial[]` |  | Recently denied tool calls, the tab is hidden when omitted |
| directories | `WorkspaceDirectory[]` |  | Additional working directories, the tab is hidden when omitted |
| loading | `boolean` | `false` | Shows skeleton rows instead of the lists |
| error | `React.ReactNode` |  | Error message shown instead of the lists |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| onSaveRule | `(rule: PermissionRule, mode: PermissionRuleSaveMode) => void \| Promise<void>` |  | Called with a rule created or edited in the wizard, add and edit actions are hidden when omitted |
| onDeleteRule | `(rule: PermissionRule) => void \| Promise<void>` |  | Called by the delete action, hidden when omitted |
| onMoveRule | `(rule: PermissionRule, scope: PermissionScope) => void \| Promise<void>` |  | Called by the move actions with the new scope, hidden when omitted |
| onAddDirectory | `(directory: WorkspaceDirectory) => void \| Promise<void>` |  | Called with a new directory, the add form is hidden when omitted |
| onRemoveDirectory | `(directory: WorkspaceDirectory) => void \| Promise<void>` |  | Called by the remove action of a directory, hidden when omitted |
| knownTools | `string[]` |  | Tool names suggested in the rule wizard |
| tab | `PermissionRulesTab` |  | Controlled active tab |
| defaultTab | `PermissionRulesTab` | `'allow'` | Initial tab when `tab` is not controlled, `allow` by default |
| onTabChange | `(tab: PermissionRulesTab) => void` |  | Called with the tab the user picked |
| locale | `string` | `'en'` | BCP 47 locale of the denial times, `en` by default so server and client render the same text |
| labels | `Partial<PermissionRulesPanelLabels>` |  | Overrides of the default English labels of the panel |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right: On the tab list: moves between Allow, Ask, Deny and the optional tabs
- Up / Down: Moves between rules in the active list
- Home / End: Jumps to the first or last rule
- Enter / Space: On the row actions button: opens the Edit, Move to and Delete menu
- Esc: Closes the delete confirmation or the rule wizard

### Accessibility

- Each tab's rules are a `listbox` named after the behavior, with scope groups as `role="group"` labelled by their heading
- The tab list carries `aria-label` from `labels.tabs`; in the narrow layout it becomes a `Select` with the same label
- Policy rules show a lock badge and the text "Managed by policy", and their row has no actions
- A row being saved shows a loader labelled with `labels.pending`; a failed action shows an `Alert` whose close button is named by `labels.dismiss`
- The count next to the heading is hidden from screen readers because the tabs already announce the counts

### Motion

- No motion of its own; menus, the confirmation and the wizard use Mantine transitions, which switch instantly with `prefers-reduced-motion`

### Responsive behavior

- Below 560 px the tabs turn into a `Select` with counts in the labels, and the directory form wraps onto several lines
- Long rules and paths wrap instead of overflowing; a denial's input is cut with an ellipsis
- On touch screens rows grow to at least 40 px
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `rules` is one flat array of `PermissionRule` (`id`, `behavior`, `toolName`, optional `specifier`, `scope`); the panel splits it by behavior and groups by scope itself
- Each action appears only when its handler is passed: `onSaveRule`, `onDeleteRule`, `onMoveRule`, `onAddDirectory`, `onRemoveDirectory`
- `onSaveRule` gets a second argument, `create` or `edit`; return a promise and a rejection keeps the wizard open with the message
- The Recent denials and Workspace tabs exist only when `denials` and `directories` are passed, even as empty arrays; a `tab` or `defaultTab` pointing to a missing tab falls back to Allow
- The summary words come from `labels.summaryRule`, `labels.summaryRules` and `labels.summaryPolicy`; translate them together with the other labels
- Denial times (`at`, an ISO string) are shown in `locale`, `en` by default; pass the user's locale together with translated labels
