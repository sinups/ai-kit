# HookWizard

HookWizard creates or edits an agent hook: event, tool matcher, shell command or prompt, timeout, scope and the payload the hook receives.

- Page: https://sinups.github.io/ai-kit/docs/hook-wizard
- Group: Permissions & hooks
- Import: `import { HookWizard } from "@sinups/ai-kit";`

### When to use

- Adding or editing one hook from your own screen: event, tool matcher, command or prompt, and scope
- Prefilling a hook for a known event – pass `initialHook` without an `id`, for example `{ event: "PostToolUse" }`

### When not to use

- The full hooks screen – use `HooksPanel`, which opens this wizard itself
- Showing what a hook did during a turn – use `HookActivity`

### Usage

```tsx
import { HookWizard } from "@sinups/ai-kit";

export function Example() {
  return (
    <HookWizard
      opened={opened}
      onClose={close}
      knownTools={toolNames}
      initialHook={editedHook}
      onSubmit={(hook) => api.saveHook(hook)}
    />
  );
}
```

### Notes

Create or edit a hook in a modal: pick the event, a tool matcher for tool events, a shell command or an LLM prompt with a timeout, and the scope. The wizard shows the JSON payload the hook receives for the chosen event. A rejected `onSubmit` keeps the wizard open with the error.

### Examples

#### New hook

```tsx
<HookWizard opened={opened} onClose={close} knownTools={tools} onSubmit={addHook} />
```

#### Edit a hook

```tsx
<HookWizard opened={opened} onClose={close} knownTools={tools} initialHook={formatOnWrite} onSubmit={updateHook} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the wizard modal is open |
| onClose (required) | `() => void` |  | Called when the wizard is cancelled or the hook is saved |
| initialHook | `Partial<HookConfig>` |  | Hook to edit; a hook without `id` prefills a new hook |
| onSubmit (required) | `(hook: HookConfig) => void \| Promise<void>` |  | Called with the built hook, a rejected promise keeps the wizard open and shows the error |
| knownTools | `string[]` | `DEFAULT_HOOK_TOOLS` | Tool names suggested for the matcher |
| createId | `() => string` | `createHookId` | Creates ids for new hooks |
| labels | `Partial<HookWizardLabels>` |  | Overrides of the default English labels |

### Keyboard

- Up / Down / Left / Right: Moves between event or scope cards and selects the focused one
- Left / Right: In the action step: switches between Command and Prompt
- Esc: Closes the wizard, except while the hook is being saved

### Accessibility

- Event and scope steps are `radiogroup`s of radio cards labelled by the step name
- The matcher, command, prompt and timeout fields are labelled, with hints and errors attached to the field
- Every step opens with a heading; when the matcher step opens, its heading takes the focus, so the tool list does not open over Back and Next, and Tab reaches the matcher field
- The review step lists the answers in rows, each with an Edit button named with the row ("Edit: Command"), then the JSON the hook will receive as a code block

### Motion

- The modal opens with Mantine's transition; with `prefers-reduced-motion` it appears instantly

### Responsive behavior

- Opens full screen below `36em`; only the step content scrolls
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Control it with `opened` and `onClose`; `onSubmit` receives a complete `HookConfig`; a rejected promise keeps the wizard open with the message
- The matcher step appears only for events that support matchers (PreToolUse, PostToolUse)
- Step headings and their lines come from `labels.*Heading` and `labels.*Description` and become the step header of `Wizard`; they are shown in the Modern look only (`--ae-hook-wizard-intro-display`)
- The review table lists the answers with the example input the hook receives below it; in Modern each row has an Edit button back to its step (`--ae-hook-wizard-review-edit-display`)
- The matcher field opens its tool list on focus and carries `data-opens-list-on-focus`, so the wizard does not focus it when the step opens: the step heading takes the focus in Modern, the step itself in Default; Tab reaches the field
