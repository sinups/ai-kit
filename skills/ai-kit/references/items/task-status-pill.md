# TaskStatusPill

TaskStatusPill is a compact background task indicator for a status bar, such as 2 running · 1 failed, that opens the task panel.

- Page: https://sinups.github.io/ai-kit/docs/task-status-pill
- Group: Sessions & tasks
- Import: `import { TaskStatusPill } from "@sinups/ai-kit";`

### When to use

- A compact summary of background tasks in a header or status bar, such as "2 running · 1 failed"
- A button that opens the tasks drawer – pass `onOpen`, and `opened` with the drawer state
- A header pill that opens a short list of tasks under it – wrap it in `Popover.Target` and put `TaskList` in the dropdown
- Telling the person that tasks wait for them – pass `needsYou`

### When not to use

- The tasks themselves – use `TaskList` or `BackgroundTasksPanel`
- The state of the agent in the current turn – use `AgentStatus`
- How long one task has run – use `TaskElapsed`; the pill shows counts, not time
- A status of one tool call or step – use `StatusBadge` or `StatusMark`

### Usage

```tsx
import { useState } from "react";
import { BackgroundTasksDrawer, TaskStatusPill, type BackgroundTask } from "@sinups/ai-kit";

export function TasksIndicator({ tasks }: { tasks: BackgroundTask[] }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <TaskStatusPill tasks={tasks} opened={opened} onOpen={() => setOpened(true)} />
      <BackgroundTasksDrawer tasks={tasks} opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}
```

### Notes

Summarize background tasks in a status bar or header, for example `2 running · 1 failed`. Pass the same `tasks` as the panel: subtasks in `children` are counted unless `countSubtasks` is `false`; pass a precomputed `summary` instead when the counts come from a server. Each part is a number and a word – running, queued, failed – and only when nothing runs, waits or failed, the done count, or the cancelled count when that is all that is left. With `onOpen` the pill is a button, usually opening `BackgroundTasksDrawer`; set `opened` to the drawer state so the button reports `aria-expanded` and, in Modern, turns its chevron. Without `onOpen` it is a status badge. `needsYou` is the number of tasks waiting for the person – an approval, an answer – and adds `N needs you` right after the running count, in the warning color in Default and with an amber dot in Modern; the word stays in the short form. To open a short list under the pill instead of a drawer, put the pill in a Mantine `Popover.Target` with `opened` and render `TaskList layout="rows"` in `Popover.Dropdown`: one compact line per task with a progress ring, the current activity, the `2/4` fraction and Stop; `attentionIds` marks the tasks behind `needsYou` with a `Needs you` chip and an Open button. It renders nothing without tasks unless `showWhenEmpty` is set. In Default the pill is tinted with the primary color while tasks run or wait and neutral otherwise, with a spinner and the failed part in the danger color. In Modern it is a quiet card surface: a ring before running and queued counts, a dot before failures, numbers in full ink and words muted. `ref`, `id`, `data-*` and `aria-*` go to the root element.

### Examples

#### In an app header, open with its tasks

```tsx
const [opened, setOpened] = useState(false);
const waiting = approvals.map((approval) => approval.taskId);

<Paper variant="card" px={{ base: "xs", xs: "md" }} py="xs">
  <Group justify="space-between" gap="sm" wrap="nowrap">
    <Group gap="xs" wrap="nowrap" miw={0}>
      <ThemeIcon size="sm" variant="filled" color="var(--ae-fg)" aria-hidden>
        <IconSquareRoundedLetterA size={14} color="var(--ae-bg)" />
      </ThemeIcon>
      <Breadcrumbs separator="/" fz="sm" visibleFrom="xs">
        <Anchor href="/" c="dimmed" fz="sm">Acme</Anchor>
        <Text size="sm">Agents</Text>
      </Breadcrumbs>
      <Text size="sm" truncate="end" hiddenFrom="xs">Agents</Text>
    </Group>
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-end"
      width={340}
      middlewares={{ shift: { padding: 8 } }}
    >
      <Popover.Target>
        <TaskStatusPill
          summary={summarizeTasks(tasks.filter((task) => !waiting.includes(task.id)))}
          needsYou={waiting.length}
          opened={opened}
          onOpen={() => setOpened((value) => !value)}
        />
      </Popover.Target>
      <Popover.Dropdown p={4} maw="calc(100vw - 3rem)">
        <Text size="xs" fw={500} c="var(--ae-fg-subtle)" px="xs" pt="xs" pb={4}>
          Background tasks {tasks.length}
        </Text>
        <TaskList
          tasks={tasks}
          layout="rows"
          attentionIds={waiting}
          onSelect={openTask}
          onStop={stop}
          announceChanges={false}
        />
        <Divider my={4} />
        <NavLink
          label="Open tasks"
          leftSection={<IconClipboardList size={16} />}
          rightSection={<IconChevronRight size={14} />}
          onClick={openTasksPage}
        />
      </Popover.Dropdown>
    </Popover>
  </Group>
</Paper>
```

#### States

```tsx
<>
  <TaskStatusPill summary={counts} onOpen={openTasks} />
  <TaskStatusPill summary={{ total: 3, queued: 0, running: 3, completed: 0, failed: 0, cancelled: 0 }} onOpen={openTasks} opened />
  <TaskStatusPill summary={{ total: 4, queued: 0, running: 3, completed: 0, failed: 0, cancelled: 0 }} needsYou={1} onOpen={openTasks} />
  <TaskStatusPill summary={{ total: 2, queued: 2, running: 0, completed: 0, failed: 0, cancelled: 0 }} onOpen={openTasks} />
  <TaskStatusPill summary={{ total: 1, queued: 0, running: 0, completed: 0, failed: 1, cancelled: 0 }} onOpen={openTasks} />
  <TaskStatusPill summary={{ total: 3, queued: 0, running: 0, completed: 3, failed: 0, cancelled: 0 }} />
  <TaskStatusPill tasks={[]} showWhenEmpty />
</>
```

#### In a status bar, opening the drawer

```tsx
<Paper variant="card" px="sm" py="xs">
  <Group justify="space-between" wrap="nowrap" gap="sm">
    <Text size="xs" truncate>llama-3.3-70b · feat/invoices · 48.2k tokens</Text>
    <TaskStatusPill tasks={tasks} opened={opened} onOpen={() => setOpened((value) => !value)} />
  </Group>
</Paper>
<BackgroundTasksDrawer tasks={tasks} opened={opened} onClose={() => setOpened(false)} />
```

#### Narrow

```tsx
<Group justify="space-between" wrap="nowrap" gap="sm" px="sm" py="xs">
  <Text size="xs" truncate>llama-3.3-70b · feat/invoices · 48.2k tokens</Text>
  <TaskStatusPill tasks={tasks} opened={opened} onOpen={toggle} />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tasks | `BackgroundTask[]` |  | Tasks to summarize, nested `children` included |
| countSubtasks | `boolean` | `true` | Counts subtasks from `children` as well as top-level tasks, `true` by default |
| summary | `BackgroundTaskSummary` |  | Precomputed summary, takes precedence over `tasks` |
| onOpen | `() => void` |  | Called on click, renders the pill as a button when set |
| opened | `boolean` |  | Whether the list the pill opens is shown; sets `aria-expanded` and turns the chevron of the Modern look. Leave unset when the pill opens nothing that stays attached to it |
| needsYou | `number` | `0` | Tasks waiting for the person, for example an approval or an answer; shown after the running count with an amber mark, `0` by default |
| showWhenEmpty | `boolean` | `false` | Renders `pillEmpty` instead of nothing when there are no tasks, `false` by default |
| labels | `Partial<BackgroundTaskLabels & TaskStatusPillLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| ref | `React.Ref<HTMLElement>` |  | Ref of the root element: the button with `onOpen`, the badge without it |

### Keyboard

- Enter / Space: With `onOpen`: runs it
- Esc: In `BackgroundTasksDrawer`: closes it and returns focus to the pill

### Accessibility

- With `onOpen` it is a real button named "Background tasks: 2 running, 1 failed"; the prefix comes from `labels.pillName`, so the name says what the counts are about
- With `opened` set the button reports `aria-expanded` and `aria-haspopup="dialog"`; without it neither is set
- The button announces only transitions through a polite live region: a new failure, more tasks that need the person, and the moment nothing runs or waits any more. Ticking counts stay silent
- Without `onOpen` it is a badge with `role="status"`, so every change of the counts is read
- Failures are written as words ("1 failed") in addition to the color or dot; the spinner, rings, dots and separators are `aria-hidden`
- Forced colors draw the edge of the pill and its rings in the system text color

### Motion

- Default: a small spinning loader while any task is running; under reduced motion it stands still as an open ring
- Modern: no spinner – a still ring marks running work. A changed number rolls: the old one up and out, the new one in from below, 240ms on `--ae-ease`; the chevron turns in 360ms. Under reduced motion the number swaps at once and the chevron does not turn
- Hover changes only the fill, in 150ms

### Responsive behavior

- In a row it shrinks with its neighbours; when its parts no longer fit the room it has, the words of running, queued and done parts hide and their numbers stay. The failed and needs-you words always stay, and the accessible name keeps every word. The short form follows the width of the row, not of the viewport
- On a coarse pointer the touch area of the button grows to 44px; in Default the visible pill keeps its height, in Modern it grows to 36px
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the same `tasks` as the panel – do not flatten them first; subtasks in `children` are counted unless `countSubtasks` is `false`
- Pair it with `BackgroundTasksDrawer`: `onOpen` opens the drawer and `opened` mirrors its state
- The short form keeps the words of `needs you` and `failed`, so it can still be about 270 px wide: in a header next to a breadcrumb either let the row wrap (`Group` without `wrap="nowrap"`) or show only the current page below `xs` (`Breadcrumbs visibleFrom="xs"` plus a `Text hiddenFrom="xs"`) and give the left group `miw={0}`; cap a popover dropdown below the screen width (`maw="calc(100vw - 3rem)"`) and pass `middlewares={{ shift: { padding: 8 } }}` so it keeps off the edge
- With no tasks it renders nothing; set `showWhenEmpty` to show `labels.pillEmpty` instead – with `onOpen` that stays a button that opens an empty drawer
- If you already have counts from the server, pass `summary` and skip `tasks`; only cancelled tasks show as `N cancelled`
- Labels: `pillRunning`, `pillQueued`, `pillFailed`, `pillCompleted`, `pillEmpty` from `BackgroundTaskLabels`, plus `pillName`, `pillCancelled` and `pillNeedsYou`
- `needsYou` is a count you keep yourself (pending approvals or questions of the tasks); it is not derived from `tasks`, because a task status has no waiting state. Pass 0 or omit it when nothing waits
- In a `Popover`, keep `opened` on the pill equal to the popover state so the chevron and `aria-expanded` follow it
- Set `announceChanges={false}` on a `BackgroundTasksPanel` that sits next to a pill with `onOpen`, so transitions are not read twice
- For the dropdown under the pill use `TaskList layout="rows"`, not the grouped list: rows are one line each, have no search or filter, and keep `maxVisible` with its Show all toggle
- A task that waits for the person usually still has status `running`; pass its id in `attentionIds` of the rows and count it in `needsYou`, and leave it out of the `summary` of the pill (`summarizeTasks(tasks.filter(...))`) so it is not counted twice
