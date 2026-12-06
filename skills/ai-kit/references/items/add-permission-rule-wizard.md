# AddPermissionRuleWizard

AddPermissionRuleWizard creates or edits a tool permission rule: behavior, rule with tool suggestions and the scope it is stored in.

- Page: https://sinups.github.io/ai-kit/docs/add-permission-rule-wizard
- Group: Permissions & hooks
- Import: `import { AddPermissionRuleWizard } from "@sinups/ai-kit";`

### When to use

- Creating or editing one permission rule from your own screen, outside `PermissionRulesPanel`
- Prefilling a rule from a denied call or a suggestion – pass `initialRule` without an `id`

### When not to use

- The full rules screen with lists, denials and directories – use `PermissionRulesPanel`, which opens this wizard itself
- An inline rule field in an existing form – use `PermissionRuleInput`
- Choosing the session permission mode – use `PermissionModeSelector`

### Usage

```tsx
import { AddPermissionRuleWizard } from "@sinups/ai-kit";

export function Example() {
  return (
    <AddPermissionRuleWizard
      opened={opened}
      onClose={close}
      knownTools={toolNames}
      initialRule={{ behavior: "allow", toolName: "Bash", specifier: "npm run build:*" }}
      onSubmit={(rule) => api.addRule(rule)}
    />
  );
}
```

### Notes

Create or edit one permission rule in a modal: behavior, the rule itself with tool suggestions and examples, and the scope it is stored in. Prefill `initialRule` from a denied tool call to turn it into an allow rule in two clicks; pass a rule with `id` to edit it. A rejected `onSubmit` keeps the wizard open and shows the error.

### Examples

#### New rule

```tsx
<AddPermissionRuleWizard opened={opened} onClose={close} knownTools={tools} onSubmit={addRule} />
```

#### From a denial

```tsx
<AddPermissionRuleWizard
  opened={opened}
  onClose={close}
  knownTools={tools}
  initialRule={{ behavior: "allow", toolName: "Bash", specifier: "npm run build:*" }}
  onSubmit={addRule}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the wizard modal is open |
| onClose (required) | `() => void` |  | Called when the wizard is cancelled or the rule is saved |
| onSubmit (required) | `(rule: PermissionRule) => void \| Promise<void>` |  | Called with the built rule, a rejected promise keeps the wizard open and shows the error |
| initialRule | `Partial<PermissionRule>` |  | Rule to edit; a rule without `id` prefills a new rule, for example from a denial |
| knownTools | `string[]` | `DEFAULT_PERMISSION_TOOLS` | Tool names suggested in the rule field |
| scopes | `PermissionScope[]` | `EDITABLE_PERMISSION_SCOPES` | Scopes offered in the scope step, all scopes except `policy` by default |
| defaultScope | `PermissionScope` | `'local'` | Scope preselected for a new rule, `local` by default |
| examples | `string[]` | `PERMISSION_RULE_EXAMPLES` | Rule examples inserted by a click |
| createId | `() => string` | `createPermissionId` | Creates ids for new rules |
| labels | `Partial<AddPermissionRuleWizardLabels>` |  | Overrides of the default English labels |

### Keyboard

- Up / Down / Left / Right: Moves between behavior or scope cards and selects the focused one
- Up / Down: In the rule field: moves through tool name suggestions
- Enter: In the rule field: picks the highlighted suggestion
- Esc: Closes the wizard, except while the rule is being saved

### Accessibility

- Behavior and scope are `radiogroup`s of radio cards with `aria-checked`, labelled by the step name
- Each step's content is a `role="group"` labelled by the step title, and every step opens with a heading
- When the rule step opens, its heading takes the focus, so the tool suggestions do not open over Back and Next; Tab reaches the rule field and opens them
- The review step lists the effect, rule, behavior and scope in rows, each with an Edit button named with the row ("Edit: Scope"); a broad rule gets a warning `Alert` in words

### Motion

- The modal opens with Mantine's transition; with `prefers-reduced-motion` it appears instantly

### Responsive behavior

- Opens full screen below `36em`; only the step content scrolls, the stepper and buttons stay in view
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Control it with `opened` and `onClose`; `onSubmit` receives a complete `PermissionRule` with an id from `createId` or the edited rule's id
- An `initialRule` with `id` puts the wizard in edit mode – title and finish button change to the edit labels
- Pass the tools your agent really has as `knownTools`; unknown tool names get a warning under the field
- Step headings and their lines come from `labels.*Heading` and `labels.*Description` and become the step header of `Wizard`; they are shown in the Modern look only (`--ae-permission-rule-wizard-intro-display`), so translate them together with the other labels
- The review table lists the effect, rule, behavior and scope; in Modern each row has an Edit button back to its step (`--ae-permission-rule-wizard-review-edit-display`)
- The `policy` scope is never offered by default; change the list with `scopes` and the preselected one with `defaultScope`. When `defaultScope` is not in `scopes`, the first offered scope is preselected
