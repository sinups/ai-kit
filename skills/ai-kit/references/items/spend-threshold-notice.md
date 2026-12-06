# SpendThresholdNotice

Tell the user that spending in the session passed a threshold: `You've spent $20.40 in this session. Your limit is $50.00.`.

- Page: https://sinups.github.io/ai-kit/docs/spend-threshold-notice
- Group: Chat
- Import: `import { SpendThresholdNotice } from "@sinups/ai-kit";`

### When to use

- Telling people that spending in the session passed a threshold they care about
- Offering a next step at that moment, such as View usage or Set a limit, through `actions`

### When not to use

- A full view of spending and limits – use `UsagePanel`
- A usage limit that already stopped the turn – use `ErrorMessage` with `variant="warning"` and `resetsAt`
- A returning user with a long chat – use `IdleReturnPrompt`

### Usage

```tsx
import { SpendThresholdNotice } from "@sinups/ai-kit";

export function Example({ spent, openUsage, dismiss }: { spent: number; openUsage: () => void; dismiss: () => void }) {
  return (
    <SpendThresholdNotice
      amount={spent}
      limit={50}
      currency="USD"
      actions={[{ label: "View usage", onClick: openUsage, kind: "primary" }]}
      onDismiss={dismiss}
    />
  );
}
```

### Notes

Tell the user that spending in the session passed a threshold: `You've spent $20.40 in this session. Your limit is $50.00.`. Money is formatted with `Intl.NumberFormat` using `currency` and `locale`. Add buttons with `actions` (`primary` or `secondary`), extra text with `description`, and a close button with `onDismiss`. Decide in your own state when a threshold is passed and which one was already dismissed; the component only renders the notice. Shares its look with IdleReturnPrompt; actions wrap below the text in narrow containers. `formatSpend` is exported for use in your own text.

### Examples

#### Wide

```tsx
<SpendThresholdNotice
  amount={20.4}
  limit={50}
  actions={[
    { label: "View usage", onClick: openUsage, kind: "primary" },
    { label: "Set a limit", onClick: openLimits },
  ]}
  onDismiss={dismiss}
/>
```

#### Narrow, other currency

```tsx
<SpendThresholdNotice amount={5} currency="EUR" locale="de" onDismiss={dismiss} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| amount (required) | `number` |  | Money spent in this session; the notice renders nothing when it is not a finite number |
| currency | `string` | `'USD'` | ISO 4217 currency code, `USD` by default |
| locale | `string` | `'en'` | BCP 47 locale used to format money, `en` by default |
| limit | `number` |  | Spending limit, shown in the description when set to a finite number |
| description | `React.ReactNode` |  | Extra explanation after the title |
| actions | `SpendThresholdNoticeAction[]` | `[]` | Buttons, for example View usage or Set a limit |
| onDismiss | `() => void` |  | Renders a close button when set |
| labels | `Partial<SpendThresholdNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the action buttons and the close button
- Enter / Space: Activates the focused button
- Escape: Closes the notice through `onDismiss` while focus is inside it

### Accessibility

- A hidden `role="status"` region repeats the text after mount and is announced politely; the buttons sit outside it
- The close button is an icon button named by `labels.close` (`Dismiss` by default)
- Amounts are formatted text, not color

### Motion

- The notice comes in once when it mounts, with the kit appear: 150ms and 2px up in the Default look, 380ms with a soft blur in Modern, on the kit curve
- Buttons change their background over 150ms on hover (in the Modern look a raised button deepens its ring shadow instead); pressing a button scales it to 97% for 120ms. In the Modern look the close button also fades its background and color over 150ms; in the Default look it changes at once
- With reduced motion the notice appears at once and buttons do not scale; colors still change

### Responsive behavior

- Text and buttons share one row while the text keeps about 240px (360px in the Modern look); below that the buttons wrap to their own row
- When the buttons wrap under the text, the Modern look keeps them at the right edge; the Default look keeps them at the left
- A button label that does not fit ends in an ellipsis inside the button and stays whole in its accessible name; only a cut label shows the whole text as a tooltip under the pointer or on focus
- On touch screens text buttons grow to 40px and the close button answers in a 40px area
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `amount` and `limit` as numbers; `currency` (ISO 4217) and `locale` drive `Intl.NumberFormat`
- Track which threshold was passed and dismissed in your own state – the component only renders
- Without `onDismiss` there is no close button
