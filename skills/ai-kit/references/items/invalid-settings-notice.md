# InvalidSettingsNotice

Tell the user that a settings file failed validation and is ignored, and offer a way out.

- Page: https://sinups.github.io/ai-kit/docs/invalid-settings-notice
- Group: Primitives
- Import: `import { InvalidSettingsNotice } from "@sinups/ai-kit";`

### When to use

- Telling people a settings file was ignored because it failed validation
- Offering a way out – open the file or continue without it

### When not to use

- Listing the problems on their own – use `ValidationErrorsList`
- A failed agent turn – use `ErrorMessage`

### Usage

```tsx
import { InvalidSettingsNotice, type SettingsValidationError } from "@sinups/ai-kit";

export function Example({
  errors,
  openFile,
  skipFile,
  dismiss,
}: {
  errors: SettingsValidationError[];
  openFile: (file: string) => void;
  skipFile: () => Promise<void>;
  dismiss: () => void;
}) {
  return (
    <InvalidSettingsNotice
      file=".agent/settings.json"
      errors={errors}
      onOpenFile={openFile}
      onContinueWithout={skipFile}
      onDismiss={dismiss}
    />
  );
}
```

### Notes

Tell the user that a settings file failed validation and is ignored, and offer a way out. Place it above the chat or at the top of a settings screen. The description is built from the problem count: pass `errors` to show the count and an expandable ValidationErrorsList (Show details), or only `count` when the details are not available. The color follows the errors: red when at least one is an error, yellow when all are warnings; `severity` overrides it. Actions appear only for the callbacks you pass: Open file (`onOpenFile`), Continue without this file (`onContinueWithout`, which may return a promise: the button shows a loader and a rejection message is shown inside the alert) and a close button (`onDismiss`). `defaultExpanded` opens the details initially; `title`, `description` and `labels` (with `labels.list` for the error list) replace the English texts.

### Examples

#### Errors with actions

```tsx
<InvalidSettingsNotice
  file=".agent/settings.json"
  errors={errors}
  onOpenFile={openFile}
  onContinueWithout={skipFile}
  onDismiss={dismiss}
/>
```

#### Warnings, count only, failing action

```tsx
<>
  <InvalidSettingsNotice file=".agent/settings.local.json" errors={warnings} defaultExpanded />
  <InvalidSettingsNotice
    file="~/.agent/settings.json"
    count={4}
    onContinueWithout={() => Promise.reject(new Error("The file is locked by another process"))}
  />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| file (required) | `string` |  | Settings file that failed validation |
| errors | `SettingsValidationError[]` |  | Problems found in the file; their count is shown and they can be expanded |
| count | `number` |  | Number of problems when `errors` is not passed |
| severity | `SettingsValidationSeverity` |  | `error` renders a red alert, `warning` a yellow one; derived from `errors` by default |
| title | `React.ReactNode` |  | Overrides the title |
| description | `React.ReactNode` |  | Overrides the description |
| onContinueWithout | `() => void \| Promise<void>` |  | Adds "Continue without this file"; the button shows a loader until the promise settles |
| onOpenFile | `(file: string) => void` |  | Adds "Open file" |
| onDismiss | `() => void` |  | Renders a close button |
| defaultExpanded | `boolean` | `false` | Shows the error list expanded initially |
| labels | `Partial<InvalidSettingsNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through Open file, Continue without this file, Show details and the close button
- Enter / Space: Activates the focused button

### Accessibility

- Rendered as a Mantine `Alert`, which has the `alert` role
- Show details carries `aria-expanded`; the close button is labeled by `labels.close`
- A failed `onContinueWithout` shows its message with `role="alert"`

### Motion

- The details unfold with Mantine `Collapse`; the kit theme turns it off under `prefers-reduced-motion`

### Responsive behavior

- Buttons wrap under the description when the alert is narrow
- Modern: the notice is a toast-like card (kit card shadow, no side stripe) with an ink title; the severity stays on the icon; Open file is the one filled button and takes the ink primary; the other actions stay quiet
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `errors` to get the count, the severity and the details list; pass `count` alone when you only know the number
- An empty `errors` array counts as no details: the text falls back to `count` (or the unknown-count text) and the tone to `error`
- `onContinueWithout` may return a promise; its button shows a loader until it settles
- `severity` is derived from `errors` – any `error` makes the alert red
