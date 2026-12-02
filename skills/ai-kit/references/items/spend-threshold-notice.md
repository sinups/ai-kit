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
| amount (required) | `number` |  | Money spent in this session |
| currency | `string` | `'USD'` | ISO 4217 currency code, `USD` by default |
| locale | `string` | `'en'` | BCP 47 locale used to format money, `en` by default |
| limit | `number` |  | Spending limit, shown in the description when set |
| description | `React.ReactNode` |  | Extra explanation after the title |
| actions | `SpendThresholdNoticeAction[]` | `[]` | Buttons, for example View usage or Set a limit |
| onDismiss | `() => void` |  | Renders a close button when set |
| labels | `Partial<SpendThresholdNoticeLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the action buttons and the close button
- Enter / Space: Activates the focused button

### Accessibility

- The notice is a `role="status"` region and is announced politely
- The close button is an icon button named by `labels.close` (`Dismiss` by default)
- Amounts are formatted text, not color

### Motion

- The notice appears without animation; buttons fade their background on hover and shrink slightly when pressed

### Responsive behavior

- Actions wrap below the text in narrow containers
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `amount` and `limit` as numbers; `currency` (ISO 4217) and `locale` drive `Intl.NumberFormat`
- Track which threshold was passed and dismissed in your own state – the component only renders
- Without `onDismiss` there is no close button
