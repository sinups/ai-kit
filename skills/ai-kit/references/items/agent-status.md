# AgentStatus

AgentStatus shows that the agent is working, with elapsed time, received tokens, and a stalled state when the stream goes quiet.

- Page: https://sinups.github.io/ai-kit/docs/agent-status
- Group: Status
- Import: `import { AgentStatus } from "@sinups/ai-kit";`

### When to use

- The working line while the agent thinks or streams: label, elapsed time and tokens
- Walking through real phases of a turn – thinking, a tool call, reading, writing – and settling on a check
- A small pill under the question while the answer has not started, with the time said once when it is done
- Telling people when nothing has arrived for a while, with Stop and your own actions

### When not to use

- The summary after a turn – use `TurnSummary`
- A label that only needs to shimmer – use `TextShimmer`
- Status of background tasks – use `TaskStatusPill`
- Progress with known steps the person should see all at once – use `ProgressTracker`
- A failed request – use `ErrorMessage`; the stalled plate is a hint that may still resolve, not an error

### Usage

```tsx
import { AgentStatus } from "@sinups/ai-kit";

export function Example() {
  return (
    <AgentStatus
      startedAt={turnStartedAt}
      tokens={receivedTokens}
      lastActivityAt={lastChunkAt}
      labels={{ stalled: "Waiting for response" }}
      onStop={stop}
    />
  );
}
```

### Notes

Show that the agent is working: a shimmering label, live elapsed time and received tokens. Update `lastActivityAt` on every streamed chunk; when nothing arrives for `stallAfterMs` (3 seconds by default) the line turns into a quiet notice — a warning-tinted plate with its own icon, not red error text, because waiting is a hint and not a failure. `labels.stalled` writes the sentence, `onStop` puts the Stop button inside the plate and `stalledActions` adds your own buttons next to it, for example "Ask again". The plate keeps the height of the working line (`--ae-status-row-height`), so the transcript does not jump when one replaces the other. Set `paused` while tools run, since silence is expected then. Change `label` as the agent moves between phases (tool calls, retrieval, writing): the old label rolls up and out, the new one rolls in and the line glides to its new width. Set `done` when the first token arrives: the spinner turns into a check and the label into `labels.done` (`Thought for {duration}`, or `labels.doneShort` without `startedAt`); the text is frozen at that moment. `variant="pill"` puts the status in a small card that sizes to its label, for the line under a question; a pill shows no ticking time or tokens, so it never changes width on its own, and the time appears once in the done label — `withMeta` brings both back. `size="sm"` makes the pill 26px with 12px text for a line inside a message. `withSpinner={false}` drops the spinner. The line never grows past its container: the token count gives way first, then the label ends with "…" and shows its full text as a `title`; the time, Stop and your actions keep their size.

### Examples

#### Under the question

```tsx
const phases = ["Thinking", "Searching the web", "Reading sources", "Writing response"];

<UserMessage message={question} />
<AgentStatus
  variant="pill"
  label={phases[phase]}
  startedAt={startedAt}
  paused
  done={firstTokenArrived}
/>
```

#### Live and stalled

```tsx
<AgentStatus
  startedAt={startedAt}
  tokens={tokens}
  lastActivityAt={lastActivityAt}
  labels={{ stalled: "Waiting for response" }}
  onStop={stop}
/>
```

#### Phases, then done

```tsx
<AgentStatus
  variant="pill"
  size="md"
  label={phases[phase]}
  startedAt={startedAt}
  paused
  done={firstTokenArrived}
/>
```

#### States

```tsx
<AgentStatus variant="pill" label="Searching the web" />
<AgentStatus variant="pill" size="sm" label="Reading sources" />
<AgentStatus variant="pill" startedAt={startedAt} paused done />
<AgentStatus label="Thinking" startedAt={startedAt} tokens={1840} paused />
<AgentStatus label="Writing response" withSpinner={false} paused />
<AgentStatus
  startedAt={startedAt}
  lastActivityAt={lastChunkAt}
  tokens={1840}
  labels={{ stalled: "Waiting for response" }}
  onStop={stop}
/>
```

#### Your actions while stalled

```tsx
<AgentStatus
  startedAt={startedAt}
  lastActivityAt={lastChunkAt}
  labels={{ stalled: "No reply for a while" }}
  onStop={stop}
  stalledActions={
    <Button size="compact-xs" variant="subtle" color="gray" onClick={askAgain}>
      Ask again
    </Button>
  }
/>
```

#### Long labels and narrow widths

```tsx
<NarrowFrame>
  <AgentStatus variant="pill" label="Reading the quarterly revenue workbook and the notes from the last review" />
  <AgentStatus label="Reading the quarterly revenue workbook…" startedAt={startedAt} tokens={12_400} paused />
  <AgentStatus
    startedAt={startedAt}
    lastActivityAt={lastChunkAt}
    tokens={1640}
    labels={{ stalled: "Waiting for response" }}
    onStop={stop}
  />
</NarrowFrame>
```

#### Paused while tools run

```tsx
<AgentStatus label="Running tools" startedAt={startedAt} paused />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| label | `string` | `'Thinking'` | Status text while the agent is working, `Thinking` by default |
| startedAt | `number \| Date` |  | Moment the turn started, used for the live elapsed time |
| tokens | `number` |  | Tokens received in this turn |
| lastActivityAt | `number \| Date` |  | Moment the last token or event arrived, `startedAt` by default |
| stallAfterMs | `number` | `3000` | Inactivity in ms after which the status is shown as stalled, `3000` by default |
| paused | `boolean` |  | Disables stall detection, for example while tools are running |
| minStatusMs | `number` |  | How long a status stays readable before the next one replaces it in ms, `600` by default, `0` disables |
| done | `boolean` | `false` | The work is finished: the spinner turns into a check and the label into `labels.done` |
| variant | `'plain' \| 'pill'` | `'plain'` | `plain` is a line of text, `pill` a small card that sizes to its label; `plain` by default |
| withSpinner | `boolean` | `true` | Shows the spinner in front of the label, `true` by default |
| withMeta | `boolean` |  | Shows the elapsed time and the token count after the label; `true` for `plain`, `false` for `pill`, whose time appears once in `labels.done` |
| size | `'sm' \| 'md'` | `'md'` | `sm` is a 26px pill with 12px text for a line inside a message, `md` by default |
| onStop | `() => void` |  | Renders the stop button when provided |
| stalledActions | `React.ReactNode` |  | Extra buttons of the stalled notice, for example "Ask again"; rendered next to Stop |
| labels | `Partial<AgentStatusLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to Stop and to your stalled actions; the status itself is not focusable
- Enter / Space: On Stop: calls `onStop`

### Accessibility

- The label sits in a polite `role="status"`: each new phase and the done label are read once; the label rolling out is `aria-hidden` and with reduced motion it is not rendered at all
- The spinner and the check are `aria-hidden`; elapsed time and tokens too, so ticking seconds are not read
- The stalled state shows a warning icon, a tinted plate and its own text in `labels.stalled`, not color alone
- A label cut with "…" carries its full text as a `title`; screen readers always get the full text
- On touch screens Stop and the kit buttons in `stalledActions` are at least 40px tall

### Motion

- Eight rays fade one after another in 800ms, so the spinner turns without rotating
- A light sweeps over the label in 1.6s while it works; several shimmers on screen share one phase
- A new label rolls up and blurs out the old one in 320–460ms on `--ae-ease`, and the line glides to its new width in 460ms
- Done: the spinner turns a little and shrinks away, the check grows in and draws itself in 360ms, the shimmer stops
- The plate fades its tint and its text color in together in 150ms on `--ae-ease` when the status stalls
- With `prefers-reduced-motion` labels switch instantly, the rays stand still at an even tint, the shimmer stops and the check appears drawn

### Responsive behavior

- Keeps the height of `--ae-status-row-height`, so swapping the working line and the stalled plate doesn't move the transcript
- Never grows past its container: the token count gives way first, then the label ends with "…" and shows its full text in a tooltip; the time, Stop and your actions keep their size
- The pill sizes to its label and does not change width while it works; it changes only when the label changes
- Default look: the pill is a card on `--ae-bg` with the control radius and 14px text. Modern look: a white card on the tool surface, 8px corners, 13/20 text with slightly tighter tracking and the accent blue of the look
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Map `label` to real events – tool calls, retrieval, the first token – not to a timer
- Set `done` when the first token arrives, then swap the line for the streamed message shortly after
- Update `lastActivityAt` on every streamed chunk; `stallAfterMs` (3000 by default) is measured from it
- Set `paused` while tools run, since silence is expected then
- Use `variant="pill"` under the user's question and the plain line at the end of a transcript; pass `withMeta` only when the pill must tick
- Use `size="sm"` for a status inside a message bubble or next to a button
- Pass it as `workingRow` of `AgentChat` to replace the default working line
- The rays and the check are `--ae-accent`, the same color as every running sign of the kit; the stalled icon is `--ae-warning-mark` (the warning color when the look does not set it). Elapsed time is printed by `formatElapsedTime`: `7s`, `1m 12s`, nothing under a second
