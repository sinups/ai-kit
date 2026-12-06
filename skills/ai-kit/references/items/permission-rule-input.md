# PermissionRuleInput

PermissionRuleInput edits a Tool(specifier) permission rule with tool suggestions, syntax validation and a plain-words explanation.

- Page: https://sinups.github.io/ai-kit/docs/permission-rule-input
- Group: Permissions & hooks
- Import: `import { PermissionRuleInput } from "@sinups/ai-kit";`

### When to use

- A rule field in your own form, such as `Bash(npm run test:*)`, with tool name completion and a plain-words effect under it
- Validating rule syntax before saving it anywhere

### When not to use

- A guided flow that also picks behavior and scope – use `AddPermissionRuleWizard`
- Managing a list of existing rules – use `PermissionRulesPanel`

### Usage

```tsx
"use client";

import { useState } from "react";
import { PermissionRuleInput } from "@sinups/ai-kit";

export function Example() {
  const [rule, setRule] = useState("Bash(npm run test:*)");
  return <PermissionRuleInput value={rule} onChange={setRule} knownTools={["Bash", "Read", "WebFetch"]} />;
}
```

### Notes

Type a permission rule in the `Tool(specifier)` syntax. The field suggests known tool names, validates the syntax on blur (or immediately with `forceValidation`), warns about unknown tools and explains the rule in plain words under the field, for the given `behavior`.

### Examples

#### States

```tsx
<>
  <PermissionRuleInput label="Allow rule" value="Bash(npm run test:*)" onChange={setRule} knownTools={tools} />
  <PermissionRuleInput label="Deny rule" behavior="deny" value="Read(.env*)" onChange={setRule} knownTools={tools} />
  <PermissionRuleInput label="Invalid" value="Bash(npm run" onChange={setRule} forceValidation />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `string` |  | Rule text, for example `Bash(npm run test:*)` |
| onChange (required) | `(value: string) => void` |  | Called with the new rule text |
| knownTools | `string[]` | `DEFAULT_PERMISSION_TOOLS` | Tool names suggested while typing the tool part and used to warn about unknown tools |
| behavior | `PermissionBehavior` | `'allow'` | Behavior used in the plain-words description under the field, `allow` by default |
| label | `React.ReactNode` | `'Rule'` | Field label, `Rule` by default |
| placeholder | `string` | `'Bash(npm run test:*)'` | Placeholder, `Bash(npm run test:*)` by default |
| error | `React.ReactNode` |  | Error from the host, shown instead of the validation error |
| forceValidation | `boolean` | `false` | Shows the validation error before the field is blurred |
| disabled | `boolean` | `false` | Disables the field |
| openOnFocus | `boolean` | `true` | Opens the tool name suggestions when the field receives focus, `true` by default |
| onBlur | `() => void` |  | Called when the field loses focus |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves through tool name suggestions while the dropdown is open
- Enter: Puts the highlighted tool name into the field
- Esc: Closes the suggestions

### Accessibility

- A labelled `TextInput` driven by Mantine `Combobox`, with autocomplete and spellcheck off
- The effect of the rule is the field's description, and a validation error is the field's error, so both are read with the field
- A warning about an unknown tool or a broad rule is text with an icon, not color alone

### Motion

- The suggestion dropdown scales in over 220 ms inside `AiKitProvider`; with `prefers-reduced-motion` it appears without animation

### Responsive behavior

- Takes the width of its container; the suggestion list is capped at 220 px and scrolls
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Controlled only: pass `value` and `onChange`; the value is the rule text, not a parsed object
- Validation errors show after the first blur; set `forceValidation` when a submit button should reveal them earlier
- An `error` from the host replaces the built-in validation error
- Set `openOnFocus={false}` when the host focuses the field itself, for example on opening a dialog, so the suggestions open only on click or typing
- `behavior` only changes the description wording – pass the behavior the rule will be saved with
