# AgentMessage

Show a message that one agent sent to another in a multi-agent run, for example in the Messages tab of `TaskDetail` or in a log of coordination between sub-agents.

- Page: https://sinups.github.io/ai-kit/docs/agent-message
- Group: Sessions & tasks
- Import: `import { AgentMessage } from "@sinups/ai-kit";`

### When to use

- A message one agent sent to another, with sender and recipient colors and a short summary
- The Messages tab of a task, or a log of coordination between sub-agents

### When not to use

- A message from the person – use `UserMessage`
- The agent's answer to the person – render it in `MessageList` with `Markdown`
- Who started whom and what each agent does now – use `AgentTree`
- A tool call of one agent with its input and output – use `ToolCallCard`
- A finished sub-agent's result inside the transcript – use `SubagentTool`

### Usage

```tsx
import { useState } from "react";
import { Badge, Box, Group, ScrollArea, SegmentedControl, Stack, Text } from "@mantine/core";
import { IconCode } from "@tabler/icons-react";
import {
  AgentAvatar,
  AgentMessage,
  InputBar,
  StatusBadge,
  type AgentMessageData,
} from "@sinups/ai-kit";

const AGENTS = [
  { name: "Researcher", color: "violet" },
  { name: "Writer", color: "cyan" },
  { name: "Orchestrator", color: "blue" },
];
const mark = (name: string, size: number) => {
  const agent = AGENTS.find((candidate) => candidate.name === name);
  return agent ? <AgentAvatar agent={agent} size={size} /> : null;
};

type StreamItem =
  | { kind: "system"; id: string; text: string; agent: string }
  | { kind: "message"; message: AgentMessageData; quote?: string; tools?: string[] };

const items: StreamItem[] = [
  { kind: "system", id: "s1", text: "Orchestrator started", agent: "Researcher" },
  {
    kind: "message",
    message: {
      id: "m1",
      from: { name: "Researcher", color: "violet" },
      to: { name: "Orchestrator", color: "blue" }, // omit for a message to everyone
      summary: "Linear $10, Notion $12, Figma $15 per seat. All three keep a free tier.",
      timestamp: Date.now(),
    },
    quote: "Find out what Linear, Notion and Figma charge per seat.",
    tools: ["web_search ×6"],
  },
];

export function CollaborationStream() {
  const [filter, setFilter] = useState("Everyone");
  const [draft, setDraft] = useState("");
  const visible = items.filter(
    (item) =>
      filter === "Everyone" ||
      (item.kind === "message" &&
        (item.message.from.name === filter || item.message.to?.name === filter)),
  );
  return (
    <Stack gap="sm" maw={760} mx="auto">
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <ScrollArea type="never" miw={0} flex={1}>
          <SegmentedControl
            size="xs"
            value={filter}
            onChange={setFilter}
            data={[
              { value: "Everyone", label: "Everyone" },
              ...AGENTS.slice(0, 2).map((agent) => ({
                value: agent.name,
                label: (
                  <Group gap={6} wrap="nowrap">
                    {mark(agent.name, 12)}
                    {agent.name}
                  </Group>
                ),
              })),
            ]}
          />
        </ScrollArea>
        <StatusBadge status="running" variant="dot" size="xs" label="Live" />
      </Group>
      <Stack gap="xs" role="log" aria-live="polite">
        {visible.map((item) =>
          item.kind === "system" ? (
            <Text key={item.id} size="xs" c="dimmed" pl={28}>
              {item.text}{" "}
              <Text span size="xs" fw={500}>
                {item.agent}
              </Text>
            </Text>
          ) : (
            <Group key={item.message.id} align="flex-start" wrap="nowrap" gap="sm">
              <Box w={16} pt={4}>
                {mark(item.message.from.name, 16)}
              </Box>
              <Box miw={0} flex={1}>
                <AgentMessage
                  message={item.message}
                  quote={item.quote}
                  recipientPrefix="label"
                  renderAgentMark={(agent, role) =>
                    role === "recipient" ? mark(agent.name, 12) : null
                  }
                  withSurface
                >
                  {item.tools?.map((tool) => (
                    <Badge key={tool} leftSection={<IconCode size={12} />}>
                      {tool}
                    </Badge>
                  ))}
                </AgentMessage>
              </Box>
            </Group>
          ),
        )}
      </Stack>
      <InputBar
        value={draft}
        onChange={setDraft}
        status="ready"
        contentWidth="100%"
        placeholder="Message the agents – @ to name one"
        leftActions={
          <Text size="xs" c="dimmed" px={4}>
            to everyone
          </Text>
        }
        onSend={() => setDraft("")}
        onStop={() => {}}
      />
    </Stack>
  );
}
```

### Notes

Show a message that one agent sent to another in a multi-agent run, for example in the Messages tab of `TaskDetail` or in a log of coordination between sub-agents. `message` is an `AgentMessageData`: `id`, `from` and optional `to` as `{ name, color }` (`color` is a Mantine color such as `violet` or `teal`; use the same one for an agent everywhere), `summary`, optional `content` and optional `timestamp` (a number or a `Date`; `formatTime` changes the format, an invalid value shows no time). Without `to` the message is addressed to `labels.broadcast` (`everyone`). The `summary` is always visible; `content` that differs from it is revealed with a Show message button, open from the start with `defaultExpanded`, or controlled with `expanded` and `onExpandedChange` – for example to keep one message open in a list. In the Default look a message is a row: sender and recipient as dot badges with an arrow, the time on the right. In the Modern look the sender's name and the time head the message, the recipient sits in a chip under them, then the summary. Set `withSurface` when a message stands alone in a feed: in the Modern look it then becomes a bubble as wide as its visible text (up to 560px) that answers the pointer with a denser shadow. Leave it off inside a host card such as `TaskDetail`, so the message does not draw a card inside a card; in the Default look `withSurface` changes nothing. `labels` takes `showMessage`, `hideMessage`, `broadcast` and `messageTo` (the word screen readers hear between the two names, `to` by default); the labels of `TaskDetail` can be passed as they are. `quote` repeats the message this one answers under the recipient, cut to two lines – in the Modern look the recipient chip grows into a grey block with the quote. `children` go under the summary in a wrapping row, for example `Badge` chips of the tools the agent called and the files it attached. Three optional props shape a collaboration stream: `renderAgentMark(agent, role)` draws a mark (the agent's glyph or avatar) before the sender (`role` `sender`) and the recipient (`recipient`) instead of the colored dot – return `null` for no mark, for example on the sender when its glyph already stands in the gutter; `recipientPrefix="label"` shows the word `labels.messageTo` (`to Writer`) instead of the arrow; `renderSummary(message)` renders the summary as rich content, for example with inline app logos, while `message.summary` stays the plain text. A conversation between agents is composed around the message: the sender's glyph or `AgentAvatar` in a gutter on the left, muted system lines (`Orchestrator started Writer`), a `SegmentedControl` filter by agent with a glyph in each tab (Everyone, You and each agent), a `StatusBadge` `Live` and an `InputBar` at the bottom with the recipient (`to everyone`) in `leftActions` – the main code builds this stream with `AgentAvatar` as the mark. The 3×3 glyph in the preview is the app's own drawing, not a kit export: pass any 10–16px node, an `AgentAvatar` or an app logo. Put messages in a `Stack` with a gap – the message does not add space around itself.

### Examples

#### Feed

```tsx
<Stack gap="xs">
  {messages.map((message) => (
    <AgentMessage key={message.id} message={message} withSurface />
  ))}
</Stack>
```

#### Open

```tsx
<AgentMessage message={message} defaultExpanded withSurface />
```

#### One open at a time

```tsx
const [openId, setOpenId] = useState<string | null>(null);

<Stack gap="xs">
  {messages.map((message) => (
    <AgentMessage
      key={message.id}
      message={message}
      withSurface
      expanded={openId === message.id}
      onExpandedChange={(open) => setOpenId(open ? message.id : null)}
    />
  ))}
</Stack>
```

#### Long names and paths

```tsx
<AgentMessage
  message={{
    id: "l1",
    from: { name: "competitor-pricing-researcher", color: "orange" },
    to: { name: "pricing-launch-orchestrator", color: "blue" },
    summary: "Saved to research/competitors/linear-notion-figma-per-seat-pricing-2026-final-v3.csv",
    content: "Linear $10, Notion $12, Figma $15 per seat.\nAll three keep a free tier.",
  }}
  defaultExpanded
  withSurface
/>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <Stack gap="xs">
    {messages.map((message) => (
      <AgentMessage key={message.id} message={message} withSurface />
    ))}
  </Stack>
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| message (required) | `AgentMessageData` |  | Message between agents |
| defaultExpanded | `boolean` | `false` | Shows the full content from the start, when `expanded` is not controlled |
| expanded | `boolean` |  | Whether the full content is shown, for a controlled message |
| onExpandedChange | `(expanded: boolean) => void` |  | Called with the new state when the show or hide button is pressed |
| formatTime | `(date: Date) => string` | `defaultFormatTime` | Formats the timestamp, `HH:MM` in the user locale by default |
| labels | `Partial<BackgroundTaskLabels & AgentMessageLabels>` |  | Overrides of the default English labels: `showMessage`, `hideMessage`, `broadcast` and `messageTo` are read, so the labels of `TaskDetail` can be passed as they are |
| quote | `React.ReactNode` |  | The message this one answers, shown under the recipient in at most two lines, for example the task the orchestrator gave |
| children | `React.ReactNode` |  | Anything under the summary, for example chips of the tools the agent called or the files it attached |
| renderAgentMark | `(agent: AgentIdentity, role: AgentMessageRole) => React.ReactNode` |  | Mark before a name instead of the colored dot, for example the agent's glyph; `role` tells the sender from the recipient, return `null` for no mark |
| recipientPrefix | `'arrow' \| 'label'` | `'arrow'` | What stands before the recipient: `arrow` (default, screen readers hear `labels.messageTo`) or `label`, the visible word `labels.messageTo`, as in `to Writer` |
| renderSummary | `(message: AgentMessageData) => React.ReactNode` |  | Rich summary instead of the plain `message.summary`, for example the same words with inline app logos |
| withSurface | `boolean` | `false` | Draws the message on its own surface when it stands alone in a feed, not inside a host card; in the Modern look it is a bubble as wide as its text |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the show or hide button of a message that has content
- Enter / Space: On the show or hide button: expands or collapses the full content

### Accessibility

- The show or hide button carries `aria-expanded` and `aria-controls` pointing at the content, and its text switches between `labels.showMessage` and `labels.hideMessage`; focus stays on it after a press
- Closed content is `inert` and `aria-hidden`, so it is out of the tab order and hidden from screen readers
- Sender and recipient are named in text and read as a sentence, `planner to test-runner`: the arrow is `aria-hidden` and a visually hidden `labels.messageTo` stands in for it; a name cut with an ellipsis keeps the full name in `title`
- A message without a recipient says `labels.broadcast` in words
- The time is a `<time>` element with the moment in `dateTime`
- Color identifies an agent but is never the only cue: the name is always next to the dot

### Motion

- The content unfolds by its height over 420 ms and fades in over 240 ms on the kit curve; the chevron turns over 360 ms
- With `withSurface` in the Modern look the bubble's shadow deepens under the pointer over 150 ms, on devices with hover only
- Under `prefers-reduced-motion` the content, the chevron and the shadow change at once

### Responsive behavior

- In the Default look a message spans the row and names and time wrap onto a second line when narrow; in the Modern look with `withSurface` the bubble is as wide as its visible text up to 560px and spans the row on a narrow screen, with the recipient chip on its own line
- Long names are cut with an ellipsis; a long path or hash without spaces in the summary or the content wraps instead of overflowing
- On touch screens the show or hide button is 40px high
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `message.from` and `message.to` are `{ name, color }`; `color` is a Mantine color name. Use the same color for an agent everywhere, the same one as in `AgentTree`
- Omit `to` for a message to all agents; it reads `labels.broadcast`
- Translate `labels.messageTo` with `showMessage`, `hideMessage` and `broadcast`: screen readers hear it between the sender and the recipient
- `summary` is always shown; the button appears only when `content` is set and differs from it
- `timestamp` is a number or `Date`; change its format with `formatTime`. A missing or invalid timestamp shows no time
- To keep one message open in a list, store the open id and pass `expanded` and `onExpandedChange`
- Render messages from real agent events in a `Stack` with `gap="xs"` or more; do not add them with timers
- Pass `quote` when the message answers another one (the task from the orchestrator, a question): it is a node, cut to two lines – pass the plain text of the source, not a whole `AgentMessage`
- Put tool and file chips in `children` as Mantine `Badge`s; do not put the full content there, it belongs in `message.content`
- For a stream of several agents, put `AgentAvatar` with the sender in a gutter next to each message and keep the same color for an agent in the avatar, `from.color` and `to.color`
- Pass `withSurface` in a standalone feed; omit it when the messages already sit inside a card, panel or tab of a host (as in `TaskDetail`)
- `renderAgentMark(agent, role)` replaces the colored dot before a name; it is called for the sender and for the recipient. Return a 10–14px glyph or `AgentAvatar`, or `null` for no mark (no dot either). Without the prop the dot stays. Keep one mark per agent across the stream, the gutter and the filter tabs
- `recipientPrefix="label"` writes `labels.messageTo` (`to`) before the recipient; translate it with the other labels. A message without `to` then reads `to everyone`
- `renderSummary(message)` must render the same words as `message.summary` (logos are decorative, give them `aria-hidden`): `summary` stays the source for the show-message logic and for hosts that print plain text
- The kit does not export an agent glyph: the 3×3 mark of the preview is app-defined. Use `AgentAvatar` (as in the main code) or the app's own icon, and pass the same node to the gutter, the filter tabs and `renderAgentMark`
- Filter the stream by agent with a `SegmentedControl` whose `data` items carry a node `label` (mark and name in a `Group`); wrap it in `ScrollArea type="never"` so the tabs scroll on a narrow screen and the `Live` badge stays put. System lines are plain `Text size="xs" c="dimmed"` rows, not `AgentMessage`
- In a stream, give the stream and the `InputBar` the same width and put the recipient of the next message (`to everyone`, `to Writer`) in the composer's `leftActions`
