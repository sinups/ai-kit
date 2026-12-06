import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "StatusBadge",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { Badge, Box, Group, Text } from "@mantine/core";
import { IconClock } from "@tabler/icons-react";
import { StatusBadge } from "@sinups/ai-kit";

export function RunRow() {
  return (
    <Group justify="space-between" wrap="nowrap" gap="sm">
      <Box miw={0} flex={1}>
        <Text size="sm" fw={500} truncate>Sync invoices to billing</Text>
        <Text size="xs" c="dimmed" truncate>Started 2 min ago</Text>
      </Box>
      <Box maw="45%" flex="none">
        <StatusBadge status="running" size="xs" />
      </Box>
    </Group>
  );
}

export function Examples() {
  return (
    <>
      <StatusBadge status="success" label="Done" />
      <StatusBadge status="needs-auth" label="Needs you" />
      <StatusBadge status="pending" label="Scheduled" icon={<IconClock />} />
      <StatusBadge status="running" variant="dot" label="Connecting" />
      <Badge size="xs" circle>6</Badge>
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'Show the state of a server, agent, task or tool with one shared vocabulary: `idle`, `pending`, `running`, `success`, `warning`, `error`, `disabled` and `needs-auth`. Each status has a color, a sign and a default label. Map your domain status to it (for example `getMcpAgentUiStatus`) and override the text with `label`. The default look draws an icon for every status and a loader for `pending` and `running`. The Modern look draws the StatusMark sign in the badge, like the pills of AgentTree: a ring for `running`, a check for `success`, a clock for `warning` and `needs-auth`, an exclamation in a circle for `error`, a dashed circle for `idle` and `pending` and a circle with a minus for `disabled`. `variant="dot"` is a dot and muted text without a background, for dense rows. `icon` draws your own sign in both looks in place of the loader, the dot and the halo – a clock for `Scheduled` (with `pending`) or a pause for `Paused` (with `disabled`); the badge sizes the svg. In a list row use `size=\"xs\"`: 18px high with 11px text in the Modern look, the size of a row badge; `sm`, the default, is 20px with 12px text for headers. The badge is not interactive: it takes `className`, `style`, `ref` and any attribute of a `div`, and, when the label is cut with an ellipsis, puts it into `title` on hover so it can still be read; a `title` you pass always wins. A count (`99+`) or a kind (`Beta`) next to it is a Mantine `Badge`, not a status.',
      },
      {
        type: "example",
        title: "All statuses",
        previewId: "StatusBadge/all",
        code: `import { AGENT_UI_STATUSES, StatusBadge } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      {AGENT_UI_STATUSES.map((status) => <StatusBadge key={status} status={status} />)}
      {AGENT_UI_STATUSES.map((status) => <StatusBadge key={status} status={status} variant="dot" />)}
    </>
  );
}`,
      },
      {
        type: "example",
        title: "In rows",
        previewId: "StatusBadge/rows",
        code: `<Group justify="space-between" wrap="nowrap" gap="sm">
  <Box miw={0} flex={1}>
    <Text size="sm" fw={500} truncate>Sync invoices to billing</Text>
    <Text size="xs" c="dimmed" truncate>Started 2 min ago</Text>
  </Box>
  <Box maw="45%" flex="none">
    <StatusBadge status="running" label="Running" size="xs" />
  </Box>
</Group>
<StatusBadge status="pending" label="Scheduled" icon={<IconClock />} size="xs" />
<StatusBadge status="disabled" label="Paused" icon={<IconPlayerPause />} size="xs" />`,
      },
      {
        type: "example",
        title: "Dense rows with the dot variant",
        previewId: "StatusBadge/dot-rows",
        code: `<StatusBadge status="error" label="Failed" variant="dot" />`,
      },
      {
        type: "example",
        title: "Sizes, counts and long labels",
        previewId: "StatusBadge/sizes",
        code: `<StatusBadge status="running" size="xs" label="xs" />
<StatusBadge status="success" label="Connected" withIcon={false} />
<StatusBadge status="success" label="3 connected" />
<Box w={150}>
  <StatusBadge status="error" label="Failed to start the language server" />
</Box>`,
      },
      {
        type: "example",
        title: "A status that changes",
        previewId: "StatusBadge/lifecycle",
        code: `<Group role="status" aria-live="polite">
  <StatusBadge status={status} label={label} />
</Group>`,
      },
    ],
  },
  {
    name: "StatusMark",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { StatusMark } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      <StatusMark status="running" label="12s" />
      <StatusMark status="success" label="2m 3s" />
      <StatusMark status="error" label="Failed" />
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A small sign for the end of a row: a step of a plan, a tool call, a task. Seven statuses: `running` (a ring that turns), `waiting` (a person has to act), `queued`, `success`, `error`, `cancelled` and `declined` (a red cross for a request a person refused). `size` is 14 by default and 12 for dense rows. `label` puts a word or a duration after the sign, without a background; the row keeps its own text color and only a failure turns red. In the Modern look done is a filled disc in the accent color and a failure is a filled disc. `still` stops the ring when a parent row already shows one. Without `label` the mark is decorative; pass `aria-label` when it is the only sign of the status.",
      },
      {
        type: "example",
        title: "All statuses",
        previewId: "StatusMark/all",
        code: `<StatusMark status="running" />
<StatusMark status="waiting" size={12} />
<StatusMark status="success" label="2m 3s" />
<StatusMark status="error" label="Failed" />`,
      },
      {
        type: "example",
        title: "At the end of a row",
        previewId: "StatusMark/rows",
        code: `<Group justify="space-between" wrap="nowrap" gap="sm">
  <Text size="sm" truncate>Run the test suite</Text>
  <StatusMark status="error" label="Failed" />
</Group>`,
      },
      {
        type: "example",
        title: "A status that changes",
        previewId: "StatusMark/change",
        code: `<Group role="status" aria-live="polite">
  <StatusMark status={status} label={word} />
</Group>`,
      },
    ],
  },
  {
    name: "Unfold",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { useId, useState } from "react";
import { Button } from "@mantine/core";
import { Unfold } from "@sinups/ai-kit";

export function Example() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <Button aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        Details
      </Button>
      <Unfold open={open} id={id}>
        The body of the disclosure
      </Unfold>
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "The body of a disclosure that grows to the height of its content. It is controlled: you keep `open` and render the trigger yourself. The content stays mounted while closed, so it keeps its state, and it is available on the very frame it opens: a button inside can be focused or clicked without waiting for the animation. While closed the body is `inert` and hidden from assistive tech. `contentClassName` styles the inner element that holds the content; put padding there or on your own wrapper, not on the root.",
      },
      {
        type: "example",
        title: "Open and closed",
        previewId: "Unfold/basic",
        code: `<Button aria-expanded={open} aria-controls={id} onClick={toggle}>
  {open ? "Hide details" : "Show details"}
</Button>
<Unfold open={open} id={id}>
  <Text size="xs" c="dimmed">214 tests passed and 2 failed.</Text>
  <Button size="xs" variant="default">Run again</Button>
</Unfold>`,
      },
      {
        type: "example",
        title: "Long content",
        previewId: "Unfold/long",
        code: `<Unfold open={open} id={id}>
  <Text size="xs" c="dimmed">{report}</Text>
</Unfold>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  StatusBadge: {
    whenToUse: [
      "The state of a server, agent, task or tool from one shared set: idle, pending, running, success, warning, error, disabled, needs-auth",
      "Status in lists and headers where all entities should read the same way",
      "One colored badge at the end of a row, next to a name and a second line",
    ],
    whenNotToUse: [
      "A count of items, such as unread or `99+` – use Mantine `Badge` with `circle`",
      "A label of a kind or a plan, such as Beta or Pro – use Mantine `Badge`",
      "A chip that can be clicked or removed – use Mantine `Chip` or `Pill`; the status badge is not interactive",
      "A step or a tool call inside a transcript row, where a background would be too heavy – use `StatusMark`",
      "Background task state with elapsed time – use `TaskStatusPill`",
      "The agent's live activity in the chat – use `AgentStatus`",
    ],
    accessibility: [
      "The status is always written out as text, not only shown by color",
      "Icons, dots and loaders are `aria-hidden`; the text carries the meaning",
      "The badge is not interactive and never takes focus",
      "A change of status is not announced by the badge itself: wrap the place where it changes in `role=\"status\"` or announce it with `VisuallyHiddenStatus`",
      "A label cut with an ellipsis is repeated in `title` when the pointer enters the badge, so it can be read on hover; a label that fits gets no `title`; pass `title` to set it yourself",
      "In forced colors the dot is drawn in the text color of the system",
    ],
    motion: [
      "Default look: `pending` and `running` show a spinning Mantine `Loader`",
      "Modern look: in the `dot` variant `running` shows a dot with a halo that grows from 1 to 2.6 and fades from 50% to nothing, once in 1.8s on `--ae-ease`, without end, and `pending` is a still dot; the `badge` variant turns the StatusMark ring for `running` and stops it with reduced motion",
      "With `prefers-reduced-motion` the halo is removed and the loader stops; the dot and the word stay",
      "A change of status switches at once, without a transition",
      "Keep one live badge per row and do not put a spinner next to it",
      "An `icon` never moves: it replaces the loader and the halo",
      "`withIcon={false}` removes the sign and with it the movement",
    ],
    responsive: [
      "Both variants cut a long label with an ellipsis when the parent limits their width; give the badge a wrapper with `max-width` and the name next to it `min-width: 0`",
      "The height of the badge comes from the theme: 20px in the default look at any `size`; in Modern `sm` is 20px with 12px text and `xs` is 18px with 11px text and a 4px radius. `size` also changes the icon of the badge and the text and dot of the `dot` variant",
      "Digits are tabular, so a label with a count does not change width when the count does",
      "Colors follow the tokens of the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Map your own states to the shared `status` values instead of passing colors",
      "A state outside the vocabulary keeps the nearest status for its color and gets its own sign through `icon`: `status=\"pending\" label=\"Scheduled\" icon={<IconClock />}`, `status=\"disabled\" label=\"Paused\" icon={<IconPlayerPause />}`; the icon is decorative, the label carries the meaning",
      "At the end of a list row pass `size=\"xs\"`; keep `sm` for headers",
      "Use `label` to translate or rename a status; the color and the sign stay",
      "In the `dot` variant `signShape=\"icon\"` draws the status icon (a triangle for `warning`) in place of the dot, in both looks; `pending` and `running` keep their loader",
      "`staticSign` draws a still dot instead of the loader for `pending` and `running`; use it when something else next to the badge already moves, such as a sweeping progress bar",
      "Use `variant=\"dot\"` in dense rows and the default `badge` in headers and at the end of a list row",
      "Put one colored badge in a row; do not pair it with a spinner in the same row",
      "Drive `status` from real events of the server or the task, not from a timer",
      "Announce a change of status in the container (`role=\"status\"`), the badge does not do it",
      "Colors in the Modern look come from the shared state tokens, the same ones `StatusMark`, `TaskStatusPill` and `AgentStatus` use: running is the accent: in the `dot` variant the dot is `--ae-accent` and follows a custom `accent`; the default `badge` variant draws its word, tint and dot in `--ae-accent-text`, which the look sets and a custom `accent` does not change. Success is `--ae-success`, error `--ae-danger`, warning and needs-auth `--ae-warning` for the word and `--ae-warning-mark` for the dot of the `dot` variant, the rest neutral. The Default look keeps the Mantine colors of the status: blue, green, yellow, orange, red and gray",
    ],
  },
  StatusMark: {
    whenToUse: [
      "The outcome of a step, a tool call or a task at the end of its row, where a badge with a background would be too heavy",
      "A duration or a short word next to that outcome: `12s`, `Failed`, `Needs approval`",
      "Lists where many rows finish one after another and each one should confirm it quietly",
    ],
    whenNotToUse: [
      "The state of a server or an agent in a list or a header – use `StatusBadge`",
      "Only a sign of work with no outcome to follow – use `Spinner`",
      "A background task with a stop button and elapsed time – use `TaskStatusPill`",
      "The assistant is thinking – use `AgentStatus`",
      "An error that needs a message and a retry – use `ErrorMessage`",
    ],
    accessibility: [
      "The sign is `aria-hidden`; the word in `label` carries the meaning",
      "Without `label` pass `aria-label`: the mark becomes `role=\"img\"` with that name",
      "The mark is not interactive and never takes focus",
      "A change of status is not announced by the mark: announce it in the row or with `VisuallyHiddenStatus`",
      "In forced colors the discs lose their fill and the signs are drawn in the text color of the system",
    ],
    motion: [
      "`running` is a `Spinner`: one turn in 800ms, linear",
      "A mark whose status has changed after mount appears with a swap: 2px up and a fade, 160ms on `--ae-ease`",
      "Done draws its check in 320ms; in the Modern look the disc also pops from 60% in 420ms",
      "A mark that is already done when it mounts does not animate, so a long list does not flash",
      "With `prefers-reduced-motion` the ring stops and the swap, the pop and the draw are off",
      "`still` stops the ring when the group above already shows a spinner",
    ],
    responsive: [
      "The sign is 14px, or 12px with `size={12}`; the word is 12px and never wraps",
      "A long word is cut with an ellipsis when the parent limits the width of the mark",
      "Digits are tabular, so a running duration does not shift the row",
    ],
    notesForAi: [
      "Pass the duration or the word through `label`; format durations with `formatDuration`",
      "Use `waiting` when a person has to act and `queued` when the work has not started",
      "Set `still` on the rows of a group that already shows one spinner",
      "Drive `status` from real events; the mark animates only when the status changes after mount",
      "Sign colors: `error` and `declined` use `--ae-danger`, `waiting` uses `--ae-warning-mark` (the warning color when the look does not set it), `success` uses `--ae-success` in Default and an accent disc in Modern, `running` takes the text color in Default and `--ae-accent` in Modern, `queued` and `cancelled` take the text color",
    ],
  },
  Unfold: {
    whenToUse: [
      "The body of a card, a row or a section that opens under its header",
      "Content with buttons or fields that must be reachable on the frame it opens",
      "Content that should keep its state while closed",
    ],
    whenNotToUse: [
      "A list of sections where one is open at a time – use Mantine `Accordion`",
      "A tool call with a header, a status and a body – use `ToolCallCard`",
      "A floating layer over the page – use Mantine `Popover` or `Menu`",
      "Heavy content that should not exist while closed – render it by condition inside your own wrapper",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On your trigger: opens or closes the body" },
      { keys: ["Tab"], action: "Skips everything inside a closed body" },
    ],
    accessibility: [
      "Give the trigger `aria-expanded` and `aria-controls` with the `id` of the body",
      "A closed body is `inert` and `aria-hidden`: nothing inside takes focus or is read",
      "Focus stays on the trigger when the body opens or closes",
    ],
    motion: [
      "The height grows from zero in `--ae-duration-unfold` on `--ae-ease`; the content fades in over 240ms",
      "Closing takes the same time",
      "With `prefers-reduced-motion` the body opens and closes at once",
    ],
    responsive: [
      "The body takes the width of its parent and the height of its content at any width",
      "Content is clipped by the body while it moves; put shadows and focus rings inside with a padding",
    ],
    notesForAi: [
      "Keep `open` in your state and toggle it from a button with `aria-expanded` and `aria-controls`",
      "Do not wrap the content in a condition: `Unfold` keeps it mounted so the height can animate",
      "Put padding on `contentClassName` or on a wrapper inside, not on the root: the root must be able to shrink to zero",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "StatusBadge",
      description:
        "Modern look: the `badge` variant draws the StatusMark sign like the pills of AgentTree – a ring for running, a check for success, a clock for warning and needs-auth, an exclamation mark in a circle for error, a dashed circle for idle and pending, a circle with a minus for disabled – in place of the dot and the bare word; a custom `icon` and `withIcon={false}` are kept. Default unchanged (tokens `--ae-status-badge-badge-dot-display`, `-badge-glyph-display`, `-mark-display`, `-unsigned-padding`)",
    },
    {
      name: "StatusBadge",
      description:
        "Modern look: the running dot of the `dot` variant is `--ae-accent` (slightly lighter in light, follows a custom accent); the `badge` variant keeps `--ae-accent-text`; the warning and needs-auth dot of the `dot` variant is `--ae-warning-mark`. Default unchanged",
    },
    {
      name: "StatusMark",
      description:
        "Modern look: the `waiting` sign is `--ae-warning-mark`, like the needs-you dot of TaskStatusPill. Default unchanged (the token is unset there)",
    },
    {
      name: "StatusBadge",
      description:
        "New optional `icon` prop: your own sign in both looks in place of the loader, the dot and the halo, sized to the badge – for states such as Scheduled (a clock) or Paused (a pause). The main example is a runs card with row badges, a count and a Beta label",
    },
    {
      name: "StatusBadge",
      description:
        "Modern look: a dot with a halo for running, a still dot for pending, warning and needs-auth, only the word for success and error, the icon for idle and disabled; 4px before the sign and 4px after it; text colors of success, running and warning darkened to 4.5:1; the dot variant in 12px with 6px dots in the colors of the look. Both looks: the loader of running takes the color of the status (it was grey), the grey dot is visible in the dark scheme, the loader and the halo stop with reduced motion, digits are tabular, the label is repeated in title, and the root takes ref and any div attribute. Tokens --ae-status-badge-*",
    },
    {
      name: "StatusMark",
      description:
        "New component: a 14 or 12px sign for the end of a row – running, waiting, queued, success, error, cancelled – with an optional word after it. Done draws its check, and in the Modern look it is a filled disc in the accent color. Tokens --ae-status-mark-*. formatDuration and formatElapsedTime, which print the time next to it, return an empty string for a value that is not a finite number instead of printing NaN",
    },
    {
      name: "Unfold",
      description:
        "New component: the body of a disclosure that grows to the height of its content in --ae-duration-unfold, stays mounted, is inert while closed and opens at once with reduced motion",
    },
  ],
  components: ["StatusMark", "Unfold"],
};

export const heights: UnitHeights = {
  "status-badge": "540px",
  "status-mark": "220px",
  unfold: "260px",
  "StatusBadge/all": "260px",
  "StatusBadge/rows": "400px",
  "StatusBadge/dot-rows": "400px",
  "StatusBadge/sizes": "260px",
  "StatusBadge/lifecycle": "180px",
  "StatusMark/all": "220px",
  "StatusMark/rows": "300px",
  "StatusMark/change": "180px",
  "Unfold/basic": "260px",
  "Unfold/long": "320px",
};
