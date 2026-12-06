import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "Spinner",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { Spinner } from "@sinups/ai-kit";

export function Example() {
  return <Spinner />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A ring that turns while work is going on right now: a pale full circle and a quarter arc on top. It takes the color of the text around it and sits on the middle of the line, so it can stand in a button, a status row or a tool header without extra styles. size is 14 by default. Pass label when the spinner is the only sign of the work.",
      },
      {
        type: "example",
        title: "Sizes",
        previewId: "Spinner/sizes",
        code: `<Group gap="xl" c="dimmed">
  <Spinner size={12} />
  <Spinner />
  <Spinner size={16} />
  <Spinner size={20} />
</Group>`,
      },
      {
        type: "example",
        title: "In a status row",
        previewId: "Spinner/status-row",
        code: `<Group gap={10} h={40} wrap="nowrap">
  <Text c="dimmed" lh={0}>
    <Spinner size={16} />
  </Text>
  <Text size="sm" truncate>
    Indexing the repository
  </Text>
</Group>`,
      },
      {
        type: "example",
        title: "In a button",
        previewId: "Spinner/button",
        code: `<Group justify="space-between" wrap="nowrap" px="md" py="xs">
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
</Button>`,
      },
      {
        type: "example",
        title: "Alone, with a label",
        previewId: "Spinner/label",
        code: `<Text c="dimmed" lh={0}>
  <Spinner size={16} label="Loading the conversation" />
</Text>`,
      },
      {
        type: "example",
        title: "Color",
        previewId: "Spinner/color",
        code: `<Text c="dimmed" lh={0}><Spinner size={16} /></Text>
<Text c="blue" lh={0}><Spinner size={16} /></Text>
<Text c="red" lh={0}><Spinner size={16} /></Text>`,
      },
    ],
  },
  {
    name: "SpiralLoader",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { SpiralLoader } from "@sinups/ai-kit";

export function Example() {
  return <SpiralLoader />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "The mark of an assistant that is thinking: a short squiggle that runs along a curve, four fast passes and then two slow ones. Put it before a word such as Thinking. size sets the square in px, 16 by default; rows of a transcript use 12. For work with a clear subject (saving, uploading, running a tool) use Spinner instead.",
      },
      {
        type: "example",
        title: "Sizes",
        previewId: "SpiralLoader/sizes",
        code: `<Group gap="xl">
  <SpiralLoader size={12} />
  <SpiralLoader />
  <SpiralLoader size={24} />
  <SpiralLoader size={32} />
</Group>`,
      },
      {
        type: "example",
        title: "Before a label",
        previewId: "SpiralLoader/inline",
        code: `<Group gap={8} wrap="nowrap">
  <SpiralLoader size={12} />
  <Text size="sm" c="dimmed" truncate>
    Thinking
  </Text>
</Group>`,
      },
      {
        type: "example",
        title: "Alone, with a label",
        previewId: "SpiralLoader/label",
        code: `<SpiralLoader size={24} label="The assistant is thinking" />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  Spinner: {
    whenToUse: [
      "Work that is going on right now and has a subject: saving in a button, a row of a running task, a tool header",
      "A wait of unknown length where a bar with a percentage would be a guess",
      "Any place that needs one small sign of activity in the color of the text next to it",
    ],
    whenNotToUse: [
      "The assistant is thinking and nothing else is known – use `SpiralLoader` or `AgentStatus`",
      "A label that should read as live – use `TextShimmer`",
      "Loading a page, a panel or a list – use Mantine `Skeleton`",
      "A status with a word and a color – use `StatusBadge`",
      "Progress with a known share – use Mantine `Progress`",
    ],
    accessibility: [
      "Without `label` the spinner is `aria-hidden`: the text next to it names the work",
      "With `label` it is `role=\"status\"` with that name; use it when the spinner stands alone",
      "In a button keep the visible text and set `aria-busy` on the button; the spinner stays decorative",
      "The arc is about 3.5:1 against the background when the parent text color is the muted one; do not make it lighter than that",
    ],
    motion: [
      "One full turn every 800ms at a constant speed, without easing: a turn has no start or end",
      "With `prefers-reduced-motion` it stops: the ring and the arc stay visible, so the row still reads as busy next to its status word",
      "One spinner per area; do not put it next to a shimmering label",
    ],
    responsive: [
      "`size` is the width and height: 14 by default, 12 in dense tool headers, 16 in status rows, 20 for an empty panel",
      "The stroke scales with the size: 1.8 of a 16-unit box, 1.6px at 14",
      "It is `inline-block` on the middle of the line and never shrinks in a flex row",
      "It draws in `currentColor`; set the color on the parent or with `c`/`style`",
    ],
    notesForAi: [
      "Use `Spinner` for work in progress and `SpiralLoader` only for the thinking state of the assistant",
      "Show it from the real pending state of the request or the task, not from a timer",
      "Keep the width of a button fixed (`miw`) so the text does not jump when the spinner appears",
      "Pass `label` only when there is no visible text that names the work",
      "The kit has one ring for work in progress: this `Spinner`, 800ms a turn, standing still with reduced motion. `StatusMark` running is this ring. The agent turn has its own signs (`AgentStatus` rays, `SpiralLoader`), and in the Default look `StatusBadge` and `TaskStatusPill` still draw the Mantine `Loader`. Do not add a second spinner in a row that already has one",
    ],
  },
  SpiralLoader: {
    whenToUse: [
      "The assistant is thinking and there is nothing more specific to say yet",
      "The leading mark of a working line in a transcript, before a word such as Thinking",
    ],
    whenNotToUse: [
      "A button, a status row or a tool header with work in progress – use `Spinner`",
      "Animated label text – use `TextShimmer`",
      "A full working line with time and tokens – use `AgentStatus`",
      "Loading a page or panel – use Mantine `Skeleton`",
    ],
    accessibility: [
      "The SVG is `aria-hidden`; pair it with visible text that says what is going on",
      "With `label` the root is `role=\"status\"` with that name, for a loader that stands alone",
    ],
    motion: [
      "The squiggle runs in four fast passes of 0.5s, then two slow ones of 1s, and repeats",
      "Loaders on one screen run in phase with each other",
      "With `prefers-reduced-motion` it stays still as one arc inside its square",
    ],
    responsive: [
      "`size` sets the square in px, 16 by default; rows of a transcript use 12",
      "It is `inline-block` on the middle of the line and never shrinks in a flex row",
      "Color, opacity and stroke come from `--ae-spiral-color`, `--ae-spiral-opacity` and `--ae-spiral-stroke`; in the Default look it is the text color at 24%, so set these tokens rather than `color` alone",
    ],
    notesForAi: [
      "Use it only for the thinking state; for work in progress in a button or a row use `Spinner`",
      "Without `label` it is decorative – never make it the only sign of loading",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "Spinner",
      description:
        "New component: a ring with a pale track and a quarter arc that turns once in 800ms, 14px by default, in the color of the text around it; label makes it a named status, and it stops with reduced motion. Tokens --ae-spinner-color, --ae-spinner-stroke, --ae-spinner-duration, --ae-spinner-track-opacity and --ae-spinner-arc",
    },
    {
      name: "SpiralLoader",
      description:
        "Fix: The still frame under reduced motion is drawn inside its square (it used to hang a quarter of the width to the left with a stray dot on the right). New label prop for a loader that stands alone; style accepts a function or an array; the root is inline-block on the middle of the line. Tokens --ae-spiral-color, --ae-spiral-opacity and --ae-spiral-stroke: the Modern look draws it in the subtle text color at full opacity with a 1.8 stroke",
    },
    {
      name: "BashTool",
      description:
        "Fix: The spinner of a running command stops with reduced motion; in the Modern look it is the kit ring with a track, turning once in 800ms",
    },
    {
      name: "PlanTool",
      description:
        "Fix: The spinner of a plan being written stops with reduced motion; in the Modern look it is the kit ring, turning once in 800ms",
    },
  ],
  components: ["Spinner"],
};

export const heights: UnitHeights = {
  spinner: "140px",
  "spiral-loader": "140px",
  "Spinner/sizes": "160px",
  "Spinner/status-row": "180px",
  "Spinner/button": "340px",
  "Spinner/label": "140px",
  "Spinner/color": "140px",
  "SpiralLoader/sizes": "160px",
  "SpiralLoader/inline": "160px",
  "SpiralLoader/label": "140px",
};
