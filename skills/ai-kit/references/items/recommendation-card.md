# RecommendationCard

Use RecommendationCard when the app or an agent has one best next step and wants the person to take it with one click – with a way out.

- Page: https://sinups.github.io/ai-kit/docs/recommendation-card
- Group: Input
- Import: `import { RecommendationCard } from "@sinups/ai-kit";`

### When to use

- Suggesting the one next step an app or agent thinks is best – a sync mode, a plan, a model – with a way out
- Settings people rarely change but should get a nudge on, with how sure the suggestion is
- An accept that should be easy to take back: the card keeps Undo next to the accepted status

### When not to use

- Choices without a clear favourite – show them side by side with `WizardChoiceCards` or a `SegmentedControl`
- Follow-up prompts under an answer – use `Suggestions`
- Freeing context in a running conversation – use the suggestions of `ContextUsage`
- An action the agent wants to run that needs permission – use `ToolApprovalCard` or `ApprovalQueue`
- A decision with options, trade-offs and a deadline for a person to weigh – use `DecisionInbox`

### Usage

```tsx
"use client";

import { useState } from "react";
import { RecommendationCard, type RecommendationOption } from "@sinups/ai-kit";

const options: RecommendationOption[] = [
  {
    id: "incremental",
    label: "Incremental sync",
    signal: 3,
    reason: <>Only 4% of rows changed since yesterday – switching to <strong>Incremental sync</strong> saves about 40 minutes.</>,
  },
  {
    id: "full",
    label: "Full refresh",
    signal: 1,
    reason: <>A <strong>Full refresh</strong> rebuilds every table. Safest after schema changes, but takes about 50 minutes.</>,
  },
  { id: "skip", label: "Skip tonight", signal: 0, reason: "Keeps yesterday's numbers." },
];

export function SyncMode() {
  const [acceptedId, setAcceptedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  return (
    <RecommendationCard
      options={options}
      acceptedId={acceptedId}
      accepting={saving}
      onAccept={async (option) => {
        setSaving(true);
        await api.setSyncMode(option.id);
        setSaving(false);
        setAcceptedId(option.id);
      }}
      onUndo={async (option) => {
        await api.restoreSyncMode();
        setAcceptedId(null);
      }}
    />
  );
}
```

### RecommendationOption

```tsx
type RecommendationSignal = 0 | 1 | 2 | 3; // none, weak, medium, strong

interface RecommendationOption {
  id: string;                  // passed back through value, acceptedId and the callbacks
  label: string;               // "Incremental sync"
  reason?: React.ReactNode;    // shown while this option is picked
  signal?: RecommendationSignal;
  acceptLabel?: string;        // "Accept incremental sync" by default
}

interface RecommendationCardLabels {
  title: string;                          // "Smart recommendation"
  alternatives: string;                   // "Alternatives"
  accept: (label: string) => string;      // "Accept incremental sync"
  accepted: (label: string) => string;    // "Incremental sync accepted"
  undone: (label: string) => string;      // announced after Undo
  undo: string;                           // "Undo"
  recommended: string;                    // tag in the list
  alternative: string;                    // tag next to the title
  signal: [string, string, string, string]; // words for 0–3
  loading: string;                       // read to screen readers while loading
  empty: string;                          // "Nothing to recommend right now"
}
```

### Notes

Use RecommendationCard when the app or an agent has one best next step and wants the person to take it with one click – with a way out. Pass the choices in `options`: the first is the recommendation (or name it with `recommendedId`), the rest are alternatives. Each `RecommendationOption` has an `id`, a short `label` (Incremental sync), a `reason` shown in the body while it is picked (a string or React nodes – wrap the label in `<strong>` to bold it) and a `signal` from 0 to 3 – how sure the app is – drawn as three bars with the word next to them (No, Weak, Medium, Strong signal; left out, no signal is shown). The footer has Alternatives, a menu of every option with the Recommended tag and its signal, and the accept button, `Accept incremental sync` by default (`acceptLabel` on an option or `labels.accept` change it). Picking an alternative swaps the reason, signal and accept text and puts an Alternative tag next to the title; `onChange(id, option)` reports it, and the pick is uncontrolled (`defaultValue`) or controlled (`value`). Accept calls `onAccept(option)` and turns the actions into a status – `Full refresh accepted` – with Undo (`onUndo(option)`); hide Undo with `withUndo={false}`. The accepted option is uncontrolled (`defaultAcceptedId`) or controlled (`acceptedId`: set it in `onAccept` once the change is saved, and back to `null` in `onUndo`); while the save runs pass `accepting` to put a loader on the button. The header folds the reason away (`open`, `defaultOpen` – `true` – and `onOpenChange`). `title` (Smart recommendation) and `icon` (a sparkle) name the card; `loading` shows placeholders, an empty `options` list says there is nothing to recommend, and `error` with `onRetry` shows the error with Retry in the body. `disabled` locks the actions, `withCard={false}` drops the card surface inside a host card, and `labels` change every word.

### Examples

#### An alternative picked

```tsx
<RecommendationCard options={options} defaultValue="full" />
```

#### Accepted, with undo

```tsx
<RecommendationCard
  options={plans}
  title="Plan suggestion"
  icon={<IconBolt />}
  defaultAcceptedId="team"
  onUndo={(option) => api.cancelUpgrade(option.id)}
/>
```

#### Folded

```tsx
<RecommendationCard options={options} defaultOpen={false} />
```

#### Narrow

```tsx
<div style={{ width: 336 }}>
  <RecommendationCard options={options} defaultValue="full" />
</div>
```

#### Loading, empty and error

```tsx
<RecommendationCard options={[]} loading />
<RecommendationCard options={[]} />
<RecommendationCard options={[]} error="Could not load the recommendation." onRetry={reload} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| options (required) | `RecommendationOption[]` |  | Options to choose from; the first is the recommendation unless `recommendedId` names another, the rest are alternatives |
| recommendedId | `string` |  | Id of the recommended option, the first option by default |
| value | `string` |  | Id of the picked option when controlled; pair it with `onChange` |
| defaultValue | `string` |  | Id of the picked option when uncontrolled, the recommended option by default |
| onChange | `(id: string, option: RecommendationOption) => void` |  | Called when another option is picked from the alternatives |
| acceptedId | `string \| null` |  | Id of the accepted option when controlled, `null` while nothing is accepted; set it from `onAccept` and `onUndo` |
| defaultAcceptedId | `string \| null` | `null` | Id of the accepted option when uncontrolled, `null` by default |
| onAccept | `(option: RecommendationOption) => void` |  | Called when the picked option is accepted |
| onUndo | `(option: RecommendationOption) => void` |  | Called when an accept is undone |
| withUndo | `boolean` | `true` | Shows Undo next to the accepted status, `true` by default |
| accepting | `boolean` | `false` | Shows a loader on the accept button while the accept is saved |
| open | `boolean` |  | Whether the reason is shown when controlled; pair it with `onOpenChange` |
| defaultOpen | `boolean` | `true` | Whether the reason is shown when uncontrolled, `true` by default |
| onOpenChange | `(open: boolean) => void` |  | Called when the header folds or unfolds the reason |
| title | `string` |  | Title of the card, `labels.title` by default |
| icon | `React.ReactNode` |  | Icon before the title, a sparkle by default |
| loading | `boolean` | `false` | Shows placeholders while the recommendation loads |
| error | `string` |  | Message shown instead of the reason when the recommendation could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| disabled | `boolean` | `false` | Disables the alternatives, accept and undo |
| withCard | `boolean` | `true` | Draws the card surface, `true` by default; turn it off inside a host card |
| labels | `Partial<RecommendationCardLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the header, Alternatives and Accept – Undo after an accept
- Enter / Space: On the header folds or unfolds the reason; on a button opens the alternatives, accepts or undoes
- ↑ / ↓: Move between the alternatives in the open menu
- Esc: Closes the alternatives and returns focus to their button

### Accessibility

- The card is a `section` named by its title; the header is a button with `aria-expanded` and `aria-controls` on the reason
- The alternatives are a menu of radio items (`menuitemradio`, `aria-checked` on the picked one); each reads its name, the Recommended tag and its signal in words
- The signal is written out next to the bars; the bars are decoration. In the list of alternatives Modern colours them by level – green when strong, amber when weak or medium, empty when there is none – and the word is there for screen readers
- After Accept focus moves to Undo (to the accepted status when `withUndo` is off), after Undo back to Accept; both changes are announced in a polite live region – Full refresh accepted, Full refresh undone. With a controlled `acceptedId` the announcement and the focus move wait until `acceptedId` really changes, so a save that fails announces nothing. While `accepting` is on the accept button is disabled, so the focus waits on the card itself and comes back to Accept if the save fails
- While `loading` the body is a status that reads `labels.loading` (Loading recommendation); the placeholders are hidden from screen readers
- Text keeps a contrast of 4.5:1, including the accepted status and the tags; touch screens get 40px buttons and header; in forced colours the card gets a border and the picked option an outline

### Motion

- The reason folds and unfolds on its height (420ms on `--ae-ease`) and the chevron turns (360ms)
- Picking an alternative swaps the reason in (swap, 220ms: opacity, 2px and a 2px blur); the Alternative tag appears without motion, so only one thing moves
- The accepted status comes in from 4px below (in, 220ms); Undo brings the buttons back without motion
- The alternatives open upward from the start edge of the card, 8px in, whatever the place of the button; the menu grows in from the theme. Hover changes the header fill in 150ms, mouse only
- Reduced motion turns the swap, the status and the chevron turn off; the reason folds at once

### Responsive behavior

- Fills its container; the Modern look stops it at 440px
- From 400px of its own width the signal sits left and the buttons right in one row that never wraps: when the row is short of room (in Modern below about 430px) the accept text ends in … with the full text on hover. Narrower than 400px the signal takes its own row and the buttons share the next one
- Long titles and option names end in …; long reasons wrap, even words without spaces

### Notes for AI

- Put the best option first (or pass `recommendedId`) and keep `label` to a few words; write `reason` as one or two sentences with the numbers behind the suggestion and the label in `<strong>`
- Set `signal` from the model's or the heuristic's own confidence – 3 strong, 2 medium, 1 weak, 0 none; leave it out when there is no such number rather than guessing
- Wire `onAccept` to the real change. For an async save pass `accepting` while it runs and set the controlled `acceptedId` when it succeeds; on failure keep `acceptedId` at `null` and show the error near the card
- Wire `onUndo` to the real revert and set `acceptedId` back to `null`; pass `withUndo={false}` only when the change cannot be taken back
- Use `value` and `onChange` when another part of the screen shows the picked option; otherwise leave the pick uncontrolled
- Use `labels` for other languages – `accept`, `accepted` and `undone` are functions of the option label – and `title` and `icon` for the subject (a plan, a model)
- Inside another card pass `withCard={false}`; do not wrap it in `Paper`
- Restyle through the `--ae-recommendation-card-*` tokens (pill, option, signal colours) rather than class overrides; the footer bars in Modern are deliberately pale and only the list colours them
