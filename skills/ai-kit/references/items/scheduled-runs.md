# ScheduledRuns

Use ScheduledRuns to plan a week of work for agents that run in sessions with a usage limit – coding agents with a 5-hour window, API quotas, rate-limited tools.

- Page: https://sinups.github.io/ai-kit/docs/scheduled-runs
- Group: Sessions & tasks
- Import: `import { ScheduledRuns } from "@sinups/ai-kit";`

### When to use

- Agents that run against a usage limit per session – coding agents, API quotas, rate-limited tools – and a week of work to fit in
- Showing people where their queued tasks will run before they run, and which ones need more than one session
- A backlog sorted into a calendar automatically, next to runs that were booked by hand

### When not to use

- Tasks that run now, grouped by state, with their output – use `BackgroundTasksPanel` or `TaskList`
- What a team of agents did over the last minutes on a time axis – use `AgentLanes`
- A queue of decisions to go through – use `ApprovalQueue`
- The steps, time and cost of one run – use `TraceWaterfall`
- Work handed from agent to agent – use `HandoffTrail`

### Usage

```tsx
"use client";

import { useState } from "react";
import { ScheduledRuns, type ScheduledSlot, type ScheduledTask } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandGithub, IconBrandOpenai, IconFile, IconGitPullRequest } from "@tabler/icons-react";

const tasks: ScheduledTask[] = [
  {
    id: "q4",
    title: "Q4 metrics report",
    agent: "Claude Code",
    description: "Signups, activation and churn with a one-page summary",
    usage: 40,
    icon: <IconBrandGithub />,
    stats: [{ label: "Files", value: 6, icon: <IconFile /> }],
    at: { day: 0, session: 1 },
  },
  {
    id: "oauth",
    title: "Migrate auth to OAuth 2.1",
    agent: "Claude Code",
    usage: 140,
    icon: <IconBrandGithub />,
    stats: [{ label: "Pull requests", value: 2, icon: <IconGitPullRequest /> }],
  },
  { id: "api", title: "Public API reference", agent: "Codex", usage: 45, icon: <IconBrandOpenai /> },
];

export function Week({ onBook }: { onBook: (taskId: string, to: ScheduledSlot) => void }) {
  const [placements, setPlacements] = useState<Record<string, ScheduledSlot>>({});
  return (
    <ScheduledRuns
      tasks={tasks}
      days={[{ name: "Tue", date: 27 }, { name: "Wed", date: 28 }, { name: "Thu", date: 29 }]}
      sessions={["07:00", "12:00", "17:00"]}
      now={{ day: 0, session: 1 }}
      note="5-hour sessions"
      defaultMode="manual"
      agents={[
        { name: "Claude Code", icon: <IconAsterisk /> },
        { name: "Codex", icon: <IconBrandOpenai /> },
      ]}
      placements={placements}
      onPlacementsChange={setPlacements}
      onPlace={(task, to) => onBook(task.id, to)}
    />
  );
}
```

### Notes

Use ScheduledRuns to plan a week of work for agents that run in sessions with a usage limit – coding agents with a 5-hour window, API quotas, rate-limited tools. Columns are `days`, rows are `sessions` (when each session starts), and every task takes `usage` – its share of one session's `limit`, 100 by default, so `40` reads as 40% of a session. Tasks with `at` are booked into that session; the rest wait in the To schedule stack. Auto (the default) sorts the stack in at once, Manual leaves it to the person.

### Scheduling rules

- A session holds at most `capacity` cards (2 by default) and as much usage as its `limit`; the bar at its foot shows how much is booked.
- A task that fits one session waits for a session with room for all of it.
- A task over the limit is split across sessions from now on, no piece smaller than `minPiece`, numbered `1/2`, `2/2`.
- Switching from Manual back to Auto sorts in what is left.
- Sessions before `now` are over: dimmed, a line marks where the running one starts, their cards cannot move and nothing new goes there.
- A hand placement wins over Auto: a session already holding `capacity` Auto cards still takes a moved card, and the Auto tasks are sorted in again around it. Booked (`at`) and other hand placements never give way.
- Tasks that fit nowhere stay in the stack marked No room this week; `usage` NaN says Can't be scheduled.

### Moving cards

- Keyboard: Space picks a card up, arrows aim, Space or Enter drops, Escape puts it back.
- Buttons: Move in the card's details turns every session that takes it into a Move here button.
- Mouse: drag the card.
- While a card is held, sessions that take it light up and the others get faint diagonal lines; the aimed one that can't take it says why in a chip under its cards – Over, Full or No room.
- A moved task becomes a hand placement (`placements`, `onPlace`) and runs on into the next sessions with room if it does not fit.
- Agent toggles in the header fade the other agents' tasks (`activeAgent`, controlled or not).

### States

`loading` shows a placeholder week; no `tasks` shows an empty state; `error` with `onRetry` shows the error with Retry; an empty stack says Everything's scheduled at its top; long titles, reasons and a card stat wider than its room end with an ellipsis and keep the full text in `title` (a stat as `Files: 48000000`).

### Data model

`ScheduledTask`: `id: string` (stable; placing, moving and focus follow it); `title: string`; `usage: number` (share of one session's `limit`; estimated tokens ÷ session token limit × 100 for percent; `0` or less counts as 1, NaN can't be scheduled); `agent?: string` (agent name, matches `ScheduledAgent.name`); `description?: string` (after the agent on the card, in full in the details); `icon?: ReactNode` (12–14px logo on the card tile); `stats?: { label: string; value: string | number; icon?: ReactNode }[]` (up to three numbers on the card, all in the details); `at?: { day: number; session: number }` (booked session, indexes into `days` and `sessions`; outside them it is ignored). `ScheduledAgent`: `{ name: string; icon?: ReactNode }`. `ScheduledDay`: `{ name: string; date?: string | number }`. `ScheduledPart` (what the callbacks get): `{ task, day, session, usage, part, parts, source: "booked" | "placed" | "auto" }`. `ScheduledRunsUnscheduled`: `{ task, reason: "stack" | "no-room" | "invalid" }`. Exported helpers: `planWeek(tasks, { days, sessions, now?, limit?, minPiece?, capacity?, mode?, placements? })` returns `{ parts, unscheduled, used, counts }` – the same plan the component shows, for the server; `checkScheduledDrop(tasks, taskId, to, options)` returns `"ok" | "past" | "full" | "no-room"`.

### Props

`tasks: ScheduledTask[]` – in stack order. `days?: (string | ScheduledDay)[]` – columns, `Mon`–`Wed` by default. `sessions?: string[]` – rows, `["07:00", "12:00", "17:00"]` by default. `now?: { day, session }` – the session running now, `{ day: 0, session: 0 }` by default. `limit?: number` – 100. `minPiece?: number` – 15. `capacity?: number` – 2. `agents?: ScheduledAgent[]` – header toggles, every task's agent by default (shown with two or more). `activeAgent?: string | null`, `defaultActiveAgent?` (`null`), `onActiveAgentChange?(agent)` – the picked agent whose tasks stay in focus, controlled or not. `mode?`, `defaultMode?` (`"auto"`), `onModeChange?(mode)` – Auto / Manual, controlled or not. `placements?`, `defaultPlacements?`, `onPlacementsChange?(placements)` – hand placements by task id, controlled or not; they win over `at`. `onPlace?(task, to, parts)` – a task was placed or moved by hand, with its new pieces; save it. `onPlanChange?(parts, unscheduled)` – the whole plan, on mount and whenever it changes. `title?: ReactNode` – `This week`. `note?: ReactNode` – quiet note next to the title. `loading?`, `error?: string`, `onRetry?()` – states. `labels?: Partial<ScheduledRunsLabels>`. `className`, `style` – root.

### Labels

`labels` (any of `ScheduledRunsLabels`; leave it out for the English defaults exported as `DEFAULT_SCHEDULED_RUNS_LABELS`): `title` – `This week`; `total(count)` – `11 tasks`; `agents` – name of the agent toggles; `mode`, `auto`, `manual` – the switch; `stack` – `To schedule`; `stackEmpty` – `Everything's scheduled`; `noRoom` – `No room this week`; `invalid` – `Can't be scheduled`; `slot(day, session)` – `Tue 27, 12:00`; `cell(slot, share)` – `Tue 27, 12:00 · 40% booked`; `share(share)` – `40%`; `part(part, parts)` – `1/2`; `card(title, share, agent, part)` – the name of a card; `hint`, `hintPast` – what Enter and Space do; `agent`, `session`, `sessions`, `needs`, `needsValue(share)`, `detailsHint`, `detailsHintPast` – the details; `move`, `moveHere(slot)`, `cancel` – moving with buttons; `blocked(reason)` – the chip on an aimed session that can't take the card, `Over` / `Full` / `No room` for `past` / `full` / `no-room`; `pickedUp(title, slot)`, `aimOk(slot)`, `aimBlocked(slot, reason)`, `dropped(title, slot)`, `cancelled(title)`, `sorted(count)` – read politely; `now`; `emptyTitle`, `emptyDescription`, `loading`.

### Examples

#### Sorted in by Auto

```tsx
const [mode, setMode] = useState<ScheduledRunsMode>("manual");

<Button onClick={() => setMode(mode === "auto" ? "manual" : "auto")}>Sort in</Button>
<ScheduledRuns tasks={tasks} days={days} now={{ day: 0, session: 1 }} mode={mode} onModeChange={setMode} />
```

#### Save the plan

```tsx
<ScheduledRuns
  tasks={tasks}
  days={days}
  now={{ day: 0, session: 1 }}
  onPlace={(task, to, parts) => api.book(task.id, to, parts)}
  onPlanChange={(parts) => setPlan(parts)}
/>
```

#### A whole week, four sessions a day

```tsx
<ScheduledRuns
  tasks={tasks}
  days={["Mon", "Tue", "Wed", "Thu", "Fri"]}
  sessions={["06:00", "11:00", "16:00", "21:00"]}
  now={{ day: 1, session: 2 }}
  note="5-hour sessions"
/>
```

#### In a narrow column

```tsx
<NarrowFrame>
  <ScheduledRuns tasks={tasks} days={days} now={{ day: 0, session: 1 }} />
</NarrowFrame>
```

#### No room, can't be scheduled, long titles

```tsx
<ScheduledRuns
  title="Next week"
  days={[{ name: "Tue", date: 27 }, { name: "Wed", date: 28 }, { name: "Thu", date: 29 }]}
  tasks={[
    { id: "engine", title: "Rewrite the billing engine", agent: "Codex", usage: 900, icon: <IconBrandOpenai /> },
    { id: "estimate", title: "Estimate missing", agent: "Codex", usage: Number.NaN, icon: <IconBrandOpenai /> },
    {
      id: "copy",
      title: "Copy 48 million invoice rows to the new Postgres cluster in batches of ten thousand",
      description: "Throttled to keep the primary under 40% CPU, with a checksum after every batch",
      agent: "Database migration coordinator",
      usage: 70,
      icon: <IconAsterisk />,
      stats: [{ label: "Files", value: 48_000_000, icon: <IconFile /> }],
    },
  ]}
/>
```

#### Loading, empty and error

```tsx
<ScheduledRuns tasks={[]} loading />
<ScheduledRuns tasks={[]} />
<ScheduledRuns tasks={[]} error="Could not load the plan: the server did not answer." onRetry={reload} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks (required) | `ScheduledTask[]` |  | Tasks to plan; booked ones carry `at`, the rest wait in the stack and are sorted in, in this order |
| days | `(string \| ScheduledDay)[]` |  | Day columns, `Mon`–`Wed` by default; three read best, more scroll sideways when narrow |
| sessions | `string[]` | `DEFAULT_SCHEDULED_SESSIONS` | Session rows: when each session starts, `["07:00", "12:00", "17:00"]` by default |
| now | `ScheduledSlot` | `DEFAULT_NOW` | Session running now; earlier ones are dimmed and take nothing new, `{ day: 0, session: 0 }` by default |
| limit | `number` | `DEFAULT_SCHEDULED_LIMIT` | What one session can take, in the unit of `usage`, `100` by default |
| minPiece | `number` | `DEFAULT_SCHEDULED_MIN_PIECE` | Smallest piece a split leaves in a session, `15` by default |
| capacity | `number` | `DEFAULT_SCHEDULED_CAPACITY` | Cards one session holds, `2` by default |
| agents | `ScheduledAgent[]` |  | Agents in the header as toggles that fade the other agents' tasks; every task's agent by default |
| activeAgent | `string \| null` |  | Agent whose tasks stay in focus while the others fade, `null` for none; controlled |
| defaultActiveAgent | `string \| null` | `null` | Initial picked agent when uncontrolled, `null` by default |
| onActiveAgentChange | `(agent: string \| null) => void` |  | Called when the person picks an agent or clears the pick |
| mode | `ScheduledRunsMode` |  | Auto sorts the stack in, Manual leaves it on the stack; controlled |
| defaultMode | `ScheduledRunsMode` | `'auto'` | Initial mode when uncontrolled, `auto` by default |
| onModeChange | `(mode: ScheduledRunsMode) => void` |  | Called when the person switches Auto / Manual |
| placements | `Record<string, ScheduledSlot>` |  | Sessions where tasks were placed by hand, by task id; controlled, wins over `at` |
| defaultPlacements | `Record<string, ScheduledSlot>` |  | Initial hand placements when uncontrolled |
| onPlacementsChange | `(placements: Record<string, ScheduledSlot>) => void` |  | Called with every hand placement after a task is placed or moved |
| onPlace | `(task: ScheduledTask, to: ScheduledSlot, parts: ScheduledPart[]) => void` |  | Called after a task was placed or moved by hand, with the session and the pieces it was split into |
| onPlanChange | `(parts: ScheduledPart[], unscheduled: ScheduledRunsUnscheduled[]) => void` |  | Called with the whole plan whenever it changes, on mount too – every piece in the week and every task left in the stack |
| title | `React.ReactNode` |  | Heading, `labels.title` by default |
| note | `React.ReactNode` |  | Quiet note next to the heading, for example `5-hour sessions` |
| loading | `boolean` | `false` | Shows a placeholder week while the tasks load |
| error | `string` |  | Message shown instead of the week when the tasks could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `ScheduledRunsLabelOverrides` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the cards – the stack first, then the week session by session
- Enter: Opens or closes the details of the focused card
- Space: Picks the focused card up to move it; while held, drops it in the aimed session
- ArrowLeft / ArrowRight: While holding a card: the same session a day earlier or later. On Auto / Manual: switches between them
- ArrowUp / ArrowDown: While holding a card: the session before or after on the same day
- Escape: Puts a held card back and returns focus to it; closes the details

### Accessibility

- A section named by its title; the week is a table with day and session heads, every session is a list named `Tue 27, 12:00 · 40% booked`
- Every card is a button named by its title, piece, share and agent (`Migrate auth to OAuth 2.1, 1/2, 60% of a session, Claude Code`); its description says what Enter and Space do, and cards in past sessions say they can't move
- The details are a dialog tied to the card; Move in it turns every session that takes the card into a `Move here: Wed 28, 12:00` button and focuses the first one
- Moving is announced politely: what was picked up, each session it is aimed at and whether it has room or why not, and where it landed; switching to Auto says how many tasks were sorted in
- After a drop focus moves to the card in its new session; Escape returns it to the card it came from
- Auto / Manual is a radio group; agent logos are toggle buttons named after their agent
- All text keeps 4.5:1 in both looks and schemes, cards in past sessions included (their title turns muted, only the logo and stat icons fade); the cards of agents faded by the filter are the only exception, by choice
- The chip on an aimed session that can't take the card is for sight only; the same reason is read politely
- Forced colors give cards, sessions and day heads a border

### Motion

- A card that lands in a session – sorted in by Auto or moved by hand – rises 4px and fades in over 240ms on `--ae-ease`, one after another 40ms apart
- Picking an agent fans its logo out of the overlap and slides its name open in 320ms
- A session that takes the held card lights up with the accent, sessions that don't get faint diagonal lines, both in 150ms; the reason chip on an aimed blocked session fades in over 150ms
- A pressed card scales to 98% in 120ms; details use the popover motion of the theme
- Reduced motion: cards appear in place, the reason chip appears at once, the logos and the name switch at once; colors still change

### Responsive behavior

- Fills its container; from 640px the stack sits left of the week
- Under 640px of container the stack moves on top (three and a half cards tall, so the cut card shows there is more, scrolls inside) and the week scrolls sideways; day columns keep at least 132px
- Every session keeps its height for `capacity` cards, so the board does not jump when cards move
- Long titles and descriptions end with …, the full text is in the title tooltip and in the details
- Card stats sit on one line before the share: a stat that does not fit after the first drops out whole, a first stat wider than the room ends with … and keeps `label: value` in its title tooltip, the share or the reason always stays; every stat is in the details
- Touch: cards are 60–64px tall, Move and Move here are full buttons, agent toggles get a 40px target; drag is mouse only

### Notes for AI

- Give every task a unique `id` and a `usage` in percent of one session: estimated tokens (or minutes, or calls) divided by what one session allows, times 100
- Pass booked runs with `at: { day, session }` – indexes into `days` and `sessions` – and leave `at` out for the backlog; the backlog is sorted in, in the order of `tasks`
- Set `now` to the session running now; earlier sessions are over and take nothing new
- Persist hand moves: keep `placements` in state with `onPlacementsChange`, and save each move from `onPlace(task, to, parts)`; to save the whole plan use `onPlanChange(parts, unscheduled)`
- Use `planWeek(tasks, options)` on the server to book exactly the plan the component shows
- A hand placement wins over Auto: moving a card into a session full of Auto-sorted cards is allowed, and those Auto tasks are sorted in again around it; booked (`at`) and other hand-placed tasks never give way
- To show one agent's tasks from outside (a filter elsewhere in the page), pass `activeAgent` with `onActiveAgentChange`
- Auto never splits a task that fits one session; only tasks over `limit` are split, never leaving a piece under `minPiece`
- A task that does not fit this week stays in the stack as No room this week; NaN usage says Can't be scheduled – fix the estimate rather than hiding the task
- Keep `days` to three for a readable board; five or seven work and scroll sideways when narrow
- Use `labels` for every text; `card`, `cell`, `slot` and the announcements take the pieces they need
- Not in this version: a flying card from the stack into its session, demo props that sort in on a timer or loop, moving a single piece of a split task (a move always moves the whole task from that session on), drag on touch
