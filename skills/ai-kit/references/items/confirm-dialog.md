# ConfirmDialog

ConfirmDialog asks for confirmation before destructive actions, keeps the confirm button pending while the promise runs and shows a failed action in an alert.

- Page: https://sinups.github.io/ai-kit/docs/confirm-dialog
- Group: Primitives
- Import: `import { ConfirmDialog } from "@sinups/ai-kit";`

### When to use

- Confirming a destructive or irreversible action – deleting a rule, a server, a session
- Actions that run a request, where the dialog should wait and show the error if it fails

### When not to use

- Approving a tool call the agent wants to run – use `ToolApprovalCard` or `ToolApprovalFooter`
- Approving a plan – use `PlanApproval`
- Undoing chat turns – use `RewindDialog`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button, Code } from "@mantine/core";
import { ConfirmDialog } from "@sinups/ai-kit";

export function Example() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button color="red" variant="light" onClick={() => setOpened(true)}>
        Delete rule
      </Button>
      <ConfirmDialog
        opened={opened}
        onClose={() => setOpened(false)}
        title="Delete rule"
        message={<><Code>Bash(npm run test:*)</Code> will be removed from the project settings.</>}
        labels={{ confirm: "Delete" }}
        danger
        onConfirm={() => deleteRule("allow-test")}
      />
    </>
  );
}
```

### Notes

Ask for confirmation before a destructive or irreversible action. `onConfirm` may return a promise: the confirm button shows a loader until it settles, the dialog closes on success and shows the rejection message in an alert on failure, so the user can retry or cancel. Name the affected object in `message`.

### Examples

#### Destructive action

```tsx
<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Delete rule"
  message="Bash(npm run test:*) will be removed from the project settings."
  labels={{ confirm: "Delete" }}
  danger
  onConfirm={deleteRule}
/>
```

#### Rejected action

```tsx
<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Delete rule"
  labels={{ confirm: "Delete" }}
  danger
  onConfirm={async () => {
    throw new Error(".agent/settings.json is read-only");
  }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the dialog is open |
| title (required) | `React.ReactNode` |  | Dialog title, for example `Delete rule` |
| message | `React.ReactNode` |  | Explanation that names what is affected |
| danger | `boolean` | `false` | Colors the confirm button red for destructive actions |
| onConfirm (required) | `() => void \| Promise<void>` |  | Called by the confirm button; the dialog closes when it settles and shows the rejection in an alert |
| onClose (required) | `() => void` |  | Called when the dialog is dismissed or the confirmed action succeeded |
| labels | `Partial<ConfirmDialogLabels>` |  | Overrides of the default English labels |

### Keyboard

- Enter / Space: On the focused button: confirms or cancels
- Escape: Closes the dialog, unless the confirm action is still running

### Accessibility

- With `danger`, Cancel gets the initial focus, so Enter doesn't confirm a destructive action by accident
- Without `danger`, the confirm button gets the initial focus
- A failed `onConfirm` shows its message in an alert inside the dialog; the confirm button shows a loader while pending

### Motion

- The dialog fades in and rises 6 px over 240 ms, and closes in 150 ms; the kit theme turns modal transitions off under `prefers-reduced-motion`

### Responsive behavior

- A small modal, centered; long `message` text wraps
- Colors, radius and scrim follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Return the promise from `onConfirm`: the dialog closes when it resolves and stays open with the error when it rejects
- Name the affected thing in `title` and `message` – "Delete rule `Bash(rm *)`", not "Are you sure?"
- Outside clicks and Escape are ignored while pending, so don't close it yourself in `onConfirm`
