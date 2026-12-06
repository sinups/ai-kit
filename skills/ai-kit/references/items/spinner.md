# Spinner

Spinner is a small ring for work with a clear subject: saving, uploading or running a tool. It takes the text colour and stands still under reduced motion.

- Page: https://sinups.github.io/ai-kit/docs/spinner
- Group: Status
- Import: `import { Spinner } from "@sinups/ai-kit";`

### When to use

- Work that is going on right now and has a subject: saving in a button, a row of a running task, a tool header
- A wait of unknown length where a bar with a percentage would be a guess
- Any place that needs one small sign of activity in the color of the text next to it

### When not to use

- The assistant is thinking and nothing else is known – use `SpiralLoader` or `AgentStatus`
- A label that should read as live – use `TextShimmer`
- Loading a page, a panel or a list – use Mantine `Skeleton`
- A status with a word and a color – use `StatusBadge`
- Progress with a known share – use Mantine `Progress`

### Usage

```tsx
import { Spinner } from "@sinups/ai-kit";

export function Example() {
  return <Spinner />;
}
```

### Notes

A ring that turns while work is going on right now: a pale full circle and a quarter arc on top. It takes the color of the text around it and sits on the middle of the line, so it can stand in a button, a status row or a tool header without extra styles. size is 14 by default. Pass label when the spinner is the only sign of the work.

### Examples

#### Sizes

```tsx
<Group gap="xl" c="dimmed">
  <Spinner size={12} />
  <Spinner />
  <Spinner size={16} />
  <Spinner size={20} />
</Group>
```

#### In a status row

```tsx
<Group gap={10} h={40} wrap="nowrap">
  <Text c="dimmed" lh={0}>
    <Spinner size={16} />
  </Text>
  <Text size="sm" truncate>
    Indexing the repository
  </Text>
</Group>
```

#### In a button

```tsx
<Group justify="space-between" wrap="nowrap" px="md" py="xs">
  <Text size="sm" fw={500}>Checks</Text>
  <Button
    variant="default"
    miw={96}
    aria-busy={running}
    c={running ? "dimmed" : undefined}
    leftSection={running ? <Spinner /> : undefined}
  >
    {running ? "Running" : "Run again"}
  </Button>
</Group>
<Divider />
<Group gap={10} h={40} px="md" wrap="nowrap">
  <Text c="dimmed" lh={0}>
    {done ? <IconCheck size={16} aria-hidden /> : <Spinner size={16} />}
  </Text>
  <Text size="sm" flex={1} truncate>Unit tests</Text>
</Group>

<Button miw={104} aria-busy={saving} leftSection={saving ? <Spinner /> : undefined}>
  {saving ? "Saving" : "Save"}
</Button>
```

#### Alone, with a label

```tsx
<Text c="dimmed" lh={0}>
  <Spinner size={16} label="Loading the conversation" />
</Text>
```

#### Color

```tsx
<Text c="dimmed" lh={0}><Spinner size={16} /></Text>
<Text c="blue" lh={0}><Spinner size={16} /></Text>
<Text c="red" lh={0}><Spinner size={16} /></Text>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | `number \| string` | `14` | Width and height, `14` by default |
| label | `string` |  | Names the work for assistive tech: the spinner becomes a `status` with this name. Without it the spinner is decorative and hidden |
| classNames | `SpinnerClassNames` |  | Classes for the circles inside the spinner |

### Accessibility

- Without `label` the spinner is `aria-hidden`: the text next to it names the work
- With `label` it is `role="status"` with that name; use it when the spinner stands alone
- In a button keep the visible text and set `aria-busy` on the button; the spinner stays decorative
- The arc is about 3.5:1 against the background when the parent text color is the muted one; do not make it lighter than that

### Motion

- One full turn every 800ms at a constant speed, without easing: a turn has no start or end
- With `prefers-reduced-motion` it stops: the ring and the arc stay visible, so the row still reads as busy next to its status word
- One spinner per area; do not put it next to a shimmering label

### Responsive behavior

- `size` is the width and height: 14 by default, 12 in dense tool headers, 16 in status rows, 20 for an empty panel
- The stroke scales with the size: 1.8 of a 16-unit box, 1.6px at 14
- It is `inline-block` on the middle of the line and never shrinks in a flex row
- It draws in `currentColor`; set the color on the parent or with `c`/`style`

### Notes for AI

- Use `Spinner` for work in progress and `SpiralLoader` only for the thinking state of the assistant
- Show it from the real pending state of the request or the task, not from a timer
- Keep the width of a button fixed (`miw`) so the text does not jump when the spinner appears
- Pass `label` only when there is no visible text that names the work
- The kit has one ring for work in progress: this `Spinner`, 800ms a turn, standing still with reduced motion. `StatusMark` running is this ring. The agent turn has its own signs (`AgentStatus` rays, `SpiralLoader`), and in the Default look `StatusBadge` and `TaskStatusPill` still draw the Mantine `Loader`. Do not add a second spinner in a row that already has one
