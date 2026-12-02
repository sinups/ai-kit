# AgentStatus

AgentStatus shows that the agent is working, with elapsed time, received tokens, and a stalled state when the stream goes quiet.

- Page: https://sinups.github.io/ai-kit/docs/agent-status
- Group: Status
- Import: `import { AgentStatus } from "@sinups/ai-kit";`

### When to use

- The working line while the agent thinks or streams: label, elapsed time and tokens
- Telling people when nothing has arrived for a while, with Stop and your own actions

### When not to use

- The summary after a turn – use `TurnSummary`
- A label that only needs to shimmer – use `TextShimmer`
- Status of background tasks – use `TaskStatusPill`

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

Show that the agent is working: a shimmering label, live elapsed time and received tokens. Update lastActivityAt on every streamed chunk; when nothing arrives for stallAfterMs (3 seconds by default) the line turns into a quiet notice — a warning-tinted plate with its own icon, not red error text, because waiting is a hint and not a failure. `labels.stalled` writes the sentence, `onStop` puts the Stop button inside the plate and `stalledActions` adds your own buttons next to it, for example "Ask again". The plate keeps the height of the working line (`--ae-status-row-height`), so the transcript does not jump when one replaces the other. Set paused while tools run, since silence is expected then.

### Examples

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
| onStop | `() => void` |  | Renders the stop button when provided |
| stalledActions | `React.ReactNode` |  | Extra buttons of the stalled notice, for example "Ask again"; rendered next to Stop |
| labels | `Partial<AgentStatusLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Stop: calls `onStop`

### Accessibility

- The label sits in a polite `role="status"`; elapsed time and tokens are `aria-hidden`, so ticking seconds are not read
- The stalled state shows a warning icon, a tinted plate and its own text in `labels.stalled`, not color alone

### Motion

- The label shimmers while working; several shimmers on screen share one phase
- The plate fades its background when the status stalls
- With `prefers-reduced-motion` the shimmer stops and the plate switches without transition

### Responsive behavior

- Keeps the height of `--ae-status-row-height`, so swapping the working line and the stalled plate doesn't move the transcript
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Update `lastActivityAt` on every streamed chunk; `stallAfterMs` (3000 by default) is measured from it
- Set `paused` while tools run, since silence is expected then
- Pass it as `workingRow` of `AgentChat` to replace the default working line
