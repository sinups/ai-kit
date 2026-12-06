# SuggestionDiff

Use SuggestionDiff when an AI rewrote a piece of prose – an email, a paragraph, a product description – and a person approves each edit.

- Page: https://sinups.github.io/ai-kit/docs/suggestion-diff
- Group: Diff
- Import: `import { SuggestionDiff } from "@sinups/ai-kit";`

### When to use

- An AI rewrote a piece of prose – an email, a paragraph, a product description – and a person approves each edit
- Actions like Make it shorter, Fix the tone or Fix grammar, where most edits are small and scattered through the text
- Review steps in an agent flow where the text changes only with an explicit yes

### When not to use

- Code or line-based text – use `DiffView` in a tool card, or `DiffFileView` and `DiffReview` for files
- Full rewrites where almost every word changes – show the new text next to the old one, or offer it as a tone in `DraftReviewCard`
- A message the agent drafted for sending – use `DraftReviewCard`
- Live suggestions while someone types – this reviews a finished suggestion and is not a text field
- A tool call or another action with parameters – use `ToolApprovalCard`

### Usage

```tsx
"use client";

import { useState } from "react";
import { SuggestionDiff } from "@sinups/ai-kit";

type ShorterRewriteProps = {
  rewriteId: string;
  draft: string;
  rewrite: string;
  onApply: (text: string) => void;
};

export function ShorterRewrite({ rewriteId, ...props }: ShorterRewriteProps) {
  return <ShorterRewriteCard key={rewriteId} {...props} />;
}

function ShorterRewriteCard({ draft, rewrite, onApply }: Omit<ShorterRewriteProps, "rewriteId">) {
  const [original] = useState(draft);
  const [preview, setPreview] = useState(draft);
  return (
    <>
      <SuggestionDiff
        instruction="Make it shorter"
        original={original}
        suggested={rewrite}
        onChange={setPreview}
        onResolve={onApply}
      />
      <p aria-live="polite">{preview}</p>
    </>
  );
}
```

### Data model

```tsx
type SuggestionDecision = "accepted" | "rejected";       // missing = pending
type SuggestionDecisions = Record<string, SuggestionDecision>;

interface TextSuggestion {
  id: string;          // key in decisions; buildSuggestionSegments gives suggestion-1, suggestion-2…
  remove?: string;     // words taken out – struck on red
  insert?: string;     // words put in their place – on green
}

type SuggestionSegment = string | TextSuggestion;   // text that stays, or one edit

interface SuggestionDiffProps {
  original?: string;                 // text now
  suggested?: string;                // rewrite – diffed word by word against original
  segments?: SuggestionSegment[];    // pre-computed instead of original + suggested
  instruction?: ReactNode;           // "Make it shorter" – after "Suggested by AI ·"
  decisions?: SuggestionDecisions;   // controlled
  defaultDecisions?: SuggestionDecisions;
  onDecisionsChange?: (decisions: SuggestionDecisions) => void;
  onAccept?: (suggestion: TextSuggestion, index: number) => void;
  onReject?: (suggestion: TextSuggestion, index: number) => void;
  onAcceptAll?: (ids: string[]) => void;
  onRejectAll?: (ids: string[]) => void;
  onUndo?: () => void;
  onChange?: (text: string) => void;   // text so far, pending keep original words
  onResolve?: (text: string) => void;  // final text, nothing pending
  withUndo?: boolean;                  // true
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  disabled?: boolean;
  withCard?: boolean;                  // true
  labels?: Partial<SuggestionDiffLabels>;
  className?: string;
  style?: CSSProperties;
}

interface SuggestionDiffLabels {
  title: string;                                   // "Suggested by AI" – also names the card
  suggestions: (count: number) => string;          // "suggestion" / "suggestions" after the count
  review: string;                                  // name of the popover
  accept: string; reject: string;                  // popover buttons
  acceptSuggestion: string; rejectSuggestion: string; // their names for screen readers
  acceptAll: string; rejectAll: string;
  previous: string; next: string;                  // ‹ › names
  undo: string;
  reviewed: string;                                // "All changes reviewed"
  noSuggestions: string;                           // "No changes suggested"
  position: (index: number, total: number) => string;  // "Suggestion 2 of 4"
  replace: (remove: string, insert: string) => string; // "replace “available” with “live”"
  remove: (remove: string) => string;
  insert: (insert: string) => string;
  keyHint: string;                                 // "Press Y to accept, N to reject"
  accepted: (change: string) => string;            // announcements
  rejected: (change: string) => string;
  acceptedAll: (count: number) => string;
  rejectedAll: (count: number) => string;
  undone: string;
  left: (count: number) => string;                 // "2 left", "All changes reviewed" at 0
  loading: string;
}

declare function buildSuggestionSegments(original: string, suggested: string, idPrefix?: string): SuggestionSegment[];
declare function resolveSuggestionText(segments: SuggestionSegment[], decisions: SuggestionDecisions): string;
```

### Notes

Use SuggestionDiff when an AI rewrote a piece of prose – an email, a paragraph, a product description – and a person approves each edit. Pass the text as it is now in `original` and the model's rewrite in `suggested`: the two are diffed word by word and neighbouring edits that are separated only by spaces become one suggestion, so “a lot faster than before” → “twice as fast” is one decision, not five. When the edits come from the model already, pass `segments` instead – an array of plain strings and suggestions `{ id, remove, insert }` in reading order; a suggestion with only `remove` deletes words, with only `insert` adds them. The header reads `labels.title` (Suggested by AI) followed by `instruction`, what the person asked for. Every suggestion shows the removed words struck on a red tint and the new words on a green tint; hovering or focusing one opens a small popover with Accept (Y) and Reject (N). The footer counts the pending suggestions, steps between them with ‹ ›, and has Reject all and the primary Accept all. When the last one is decided the footer turns into All changes reviewed with Undo (`withUndo={false}` hides it); Undo takes back the last decision or the last batch made in this card, back to `defaultDecisions` at most; it is not shown when there is nothing to take back – for example when every suggestion arrived decided through `defaultDecisions` or `decisions`. The undo history belongs to the card: when the host replaces controlled `decisions` with a value the card did not send through `onDecisionsChange` (or `segments` change), the history is cleared, so Undo never restores a stale snapshot. Decisions are a map `{ [id]: 'accepted' | 'rejected' }` – a suggestion missing from it is pending: leave them uncontrolled (`defaultDecisions`) or control them with `decisions` and `onDecisionsChange`. `onAccept(suggestion, index)` and `onReject(suggestion, index)` report one decision, `onAcceptAll(ids)` and `onRejectAll(ids)` a batch and `onUndo()` an Undo. `onChange(text)` gets the text so far after every decision – pending and rejected suggestions keep the original words – and `onResolve(text)` the final text once nothing is pending. That text is a preview: keep it in its own state and leave `original` as it was when the review started (the code above freezes it with `useState(draft)` and keys the card by `rewriteId`, so a new rewrite or a new draft mounts a fresh card with a fresh `original` instead of keeping the old one); feeding it back into `original` rebuilds the suggestions with new ids, so the decisions and Undo start over. `loading` shows placeholder lines while the model writes, `error` with `onRetry` replaces the text with the error, text without differences reads No changes suggested, `disabled` shows the marks without any action, `withCard={false}` drops the surface inside a host card and `labels` change every word. The diff helpers are exported: `buildSuggestionSegments(original, suggested)` returns the same segments the component builds and `resolveSuggestionText(segments, decisions)` the text for any set of decisions, for example on the server.

### Examples

#### Controlled, with the text so far

```tsx
const segments = buildSuggestionSegments(draft, rewrite);
const [decisions, setDecisions] = useState<SuggestionDecisions>({ "suggestion-2": "accepted" });
const text = resolveSuggestionText(segments, decisions);

<SuggestionDiff
  instruction="Make it shorter"
  segments={segments}
  decisions={decisions}
  onDecisionsChange={setDecisions}
/>
```

#### Pre-computed segments

```tsx
const segments: SuggestionSegment[] = [
  "Our team ",
  { id: "were", remove: "were", insert: "was" },
  " able to ship the release ",
  { id: "early", insert: "a week early " },
  "despite ",
  { id: "the", remove: "the " },
  "several ",
  { id: "setbacks", remove: "setbacks,", insert: "setbacks." },
  " Thanks to everyone who ",
  { id: "helped", remove: "helped!!", insert: "helped!" },
];

<SuggestionDiff instruction="Fix grammar" segments={segments} onResolve={save} />
```

#### All changes reviewed

```tsx
<SuggestionDiff
  instruction="Make it shorter"
  original={draft}
  suggested={rewrite}
  defaultDecisions={{
    "suggestion-1": "accepted",
    "suggestion-2": "accepted",
    "suggestion-3": "rejected",
    "suggestion-4": "accepted",
  }}
/>
```

#### Narrow

```tsx
<div style={{ width: 336 }}>
  <SuggestionDiff instruction="Make it shorter" original={draft} suggested={rewrite} />
</div>
```

#### No changes, loading, error and disabled

```tsx
<SuggestionDiff instruction="Fix grammar" original={notes} suggested={notes} />
<SuggestionDiff instruction="Make it shorter" loading />
<SuggestionDiff instruction="Make it shorter" error="The model stopped before it finished the rewrite." onRetry={regenerate} />
<SuggestionDiff instruction="Fix grammar" segments={segments} disabled />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| original | `string` |  | The text as it is now; diffed word by word against `suggested` |
| suggested | `string` |  | The text the AI suggests; edits separated only by spaces become one suggestion |
| segments | `SuggestionSegment[]` |  | Pre-computed text and suggestions in reading order, instead of `original` and `suggested` |
| instruction | `React.ReactNode` |  | What the AI was asked to do, shown after the title: `Make it shorter` |
| decisions | `SuggestionDecisions` |  | Decisions by suggestion id when controlled; pair it with `onDecisionsChange` |
| defaultDecisions | `SuggestionDecisions` |  | Decisions by suggestion id when uncontrolled, none by default |
| onDecisionsChange | `(decisions: SuggestionDecisions) => void` |  | Called with every new set of decisions: one decision, Accept all, Reject all or Undo |
| onAccept | `(suggestion: TextSuggestion, index: number) => void` |  | Called when one suggestion is accepted, with its position in reading order from 0 |
| onReject | `(suggestion: TextSuggestion, index: number) => void` |  | Called when one suggestion is rejected, with its position in reading order from 0 |
| onAcceptAll | `(ids: string[]) => void` |  | Called by Accept all with the ids it accepted |
| onRejectAll | `(ids: string[]) => void` |  | Called by Reject all with the ids it rejected |
| onUndo | `() => void` |  | Called after Undo took back the last decision or batch |
| onChange | `(text: string) => void` |  | Called after every decision and Undo with the text so far; pending suggestions keep the original words |
| onResolve | `(text: string) => void` |  | Called when the last pending suggestion is decided, with the final text |
| withUndo | `boolean` | `true` | Shows Undo once every suggestion is decided, `true` by default |
| loading | `boolean` | `false` | Shows placeholders while the suggestion is generated |
| error | `string` |  | Message shown instead of the text when the suggestion could not be made |
| onRetry | `() => void` |  | Adds Retry to `error` |
| disabled | `boolean` | `false` | Shows the suggestions without letting anyone decide them |
| withCard | `boolean` | `true` | Draws the card surface, `true` by default; turn it off inside a host card |
| labels | `Partial<SuggestionDiffLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab / Shift Tab: Move between the pending suggestions, then to the footer buttons; decided ones are skipped
- Y / Enter: Accept the focused suggestion – Enter is Accept, not open; focus moves to the next pending one
- N / Backspace / Delete: Reject the focused suggestion; focus moves to the next pending one
- ← / →: Move focus to the previous or next pending suggestion, wrapping around; nothing is decided
- Space: Open the popover over the focused suggestion without deciding it
- Esc: Hide the popover; focus stays on the suggestion
- ‹ / ›: Footer arrows: highlight the previous or next pending suggestion, wrapping around. A focused suggestion hands focus to it, otherwise focus stays on the arrow

### Accessibility

- The card is a `section` named by its header – Suggested by AI and the instruction
- Every pending suggestion is a focusable button named like “Suggestion 2 of 4: replace “available” with “live”. Press Y to accept, N to reject”, with `aria-keyshortcuts` (Y, N, Enter, Backspace and the left and right arrows)
- Removed words are a `del`, new words an `ins`; once decided, the side that was dropped is hidden from screen readers and the text reads as plain prose
- Every decision, Accept all, Reject all and Undo is announced in a polite live region with the number left
- After the last decision focus moves to Undo, so the keyboard is never stranded; after Undo it returns to the suggestion that came back. The footer layer that is not shown is `inert`
- The popover is a named group; its buttons take no focus, so focus stays on the suggestion
- Colour is never the only cue: struck words, `del` and `ins`; text keeps 4.5:1 on its tint in both looks and schemes. Forced colours underline the new words and draw the popover border

### Motion

- Accepting folds the struck words into nothing in 360ms on `--ae-ease` while the green tint fades and the new words settle into the text; rejecting does the opposite
- Accepting and rejecting animate the font size of the folding words on purpose: an inline phrase has no box to scale, and the paragraph has to close the gap as it folds. Opacity carries the fade
- The popover fades up above the suggestion (160ms, 4px) and steps to the next one by `translate` in 120ms. It covers whole lines of the paragraph – its height is rounded up to the line height and its edge sits on a line boundary – so no line shows half-covered under it
- The footer cross-fades into All changes reviewed (260ms) and the check draws itself (320ms)
- The arrows scroll the page only when the next suggestion is out of view – smoothly, or at once with reduced motion
- Reduced motion: every change happens at once

### Responsive behavior

- Fills its container from 320px; the paragraph wraps freely and a suggestion wraps across lines with its tint
- The popover stays inside the card horizontally, snaps to whole lines of the paragraph and drops below the suggestion when it would cover the header
- In cards narrower than 420px the word after the count is left to screen readers and only the count chip shows
- The ‹ › arrows show in cards 300px wide or more with a mouse and 330px or more on touch screens, where they are 40px targets; in narrower cards – a 280px card on a 360px phone page, for example – they step aside, and a tap on a suggestion in the text opens its popover instead
- Touch screens get 40px buttons – Accept all, Reject all, the arrows and the popover buttons – and the popover buttons drop the key hints
- A suggestion in the paragraph stays the height of its line on touch – it is text, not a control; a tap opens the popover, whose buttons are 40px

### Notes for AI

- Pass the user's text as `original` and the model's rewrite as `suggested`; ask the model to keep unchanged sentences verbatim – the fewer stray edits, the easier the review
- When the model returns edits itself, map them to `segments` – plain strings for kept text and `{ id, remove, insert }` for each edit, in reading order; use stable ids from the model so decisions survive a re-render
- Write the result back with `onResolve(text)` for the final text, or `onChange(text)` for a live draft; pending suggestions keep the original words. Do not rebuild the text yourself – `resolveSuggestionText(segments, decisions)` does it
- Keep `original` and `suggested` fixed while the card is open: the text from `onChange` is a preview, not a new `original`. Changing the suggestions starts a new review and clears Undo
- If you freeze `original` in state (`useState(draft)`), give the card a `key` with the id of the rewrite: without it a new rewrite of a new draft is diffed against the stale frozen text
- Control `decisions` only when they live elsewhere (a collaborative document, a server); otherwise leave them uncontrolled
- Put what the person asked for in `instruction` – Make it shorter, Fix grammar – and leave `labels.title` as the source
- Show `loading` while the rewrite streams and `error` with `onRetry` when it fails; do not render an empty card
- Use `DiffView` for code; this component is for prose only
- Enter on a focused suggestion accepts it, like Y – do not bind Enter to anything else around the card
- If the host changes controlled `decisions` from outside (a collaborator, a server), the card drops its Undo history; keep your own history if the host needs to undo those changes
- The red and green tints are the shared `--ae-diff-*-bg` and `--ae-diff-*-highlight` tokens, the same as the code diffs; change those to retint the whole review screen instead of `--ae-suggestion-diff-added-bg` and its siblings
- Restyle through the `--ae-suggestion-diff-*` tokens rather than class overrides; the count chip is sized by `--ae-suggestion-diff-count-size` and `--ae-suggestion-diff-count-font-size`
