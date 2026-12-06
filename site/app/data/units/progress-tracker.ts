import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ProgressTracker",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { ProgressTracker, type ProgressTrackerStep } from "@sinups/ai-kit";
import { IconKey, IconPlug, IconRobot } from "@tabler/icons-react";

const steps: ProgressTrackerStep[] = [
  { id: "mcp", label: "Add an MCP server", icon: <IconPlug size={16} /> },
  { id: "key", label: "Add an API key", icon: <IconKey size={16} /> },
  { id: "agent", label: "Create your first agent", icon: <IconRobot size={16} /> },
];

export function Example() {
  const [done, setDone] = useState<string[]>(["mcp"]);
  return <ProgressTracker steps={steps} done={done} onChange={(next) => setDone(next)} />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A lighter checklist than `SetupGuide`: a title with a `done/total` counter, a progress bar and one flat list of steps, all of them open at any time. Each step is a checkbox; ticking it fills the circle, draws the check and strikes the label through, the counter rolls to the new number, and the bar grows with one light sweep. `onChange` receives the ids of the ticked steps in step order and the steps with their new `done` flags. Pass `done` to own the state, or let the tracker start from `defaultDone` or the `done` flags of the steps; a step that appears later brings its own `done` flag. `icon` puts a small mark at the end of a row. `autoPlay` ticks the open steps one by one every `interval` ms and starts over when all are done — useful on a landing page — and stops as soon as someone clicks, presses a key or moves focus inside it; it does not run when the system asks for reduced motion, and it follows the prop when it changes after mount. With no steps the tracker shows `labels.empty` instead of the bar and the list. `labels` holds the title, the spoken value of the bar (`{done}` and `{total}`), the empty line and the name of a step without a label (`{index}`). In the Modern look the card is narrower (340px), the rows are 13px with a 16px check, the done number is darker than the total, and the strike line is thin and faint.",
      },
      {
        type: "example",
        title: "Checklist",
        previewId: "ProgressTracker/basic",
        code: `const [done, setDone] = useState<string[]>(["mcp"]);

<ProgressTracker
  steps={[
    { id: "mcp", label: "Add an MCP server", icon: <IconPlug size={16} /> },
    { id: "key", label: "Add an API key", icon: <IconKey size={16} /> },
    { id: "agent", label: "Create your first agent", icon: <IconRobot size={16} /> },
    { id: "team", label: "Invite your team", icon: <IconUsers size={16} /> },
  ]}
  done={done}
  onChange={(next) => setDone(next)}
/>`,
      },
      {
        type: "example",
        title: "Without icons",
        previewId: "ProgressTracker/plain",
        code: `<ProgressTracker
  steps={[
    { id: "tools", label: "Connect your tools" },
    { id: "notify", label: "Turn on notifications" },
    { id: "blockers", label: "Catch up on blockers" },
    { id: "summary", label: "Summarize priorities" },
    { id: "project", label: "Create a project", done: true },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Auto play",
        previewId: "ProgressTracker/auto-play",
        code: `<ProgressTracker steps={steps} autoPlay interval={1600} />`,
      },
      {
        type: "example",
        title: "All done",
        previewId: "ProgressTracker/done",
        code: `<ProgressTracker
  steps={steps}
  defaultDone={steps.map((step) => step.id)}
  labels={{ title: "All set" }}
/>`,
      },
      {
        type: "example",
        title: "Long labels in a narrow column",
        previewId: "ProgressTracker/long",
        code: `<div style={{ width: 360 }}>
  <ProgressTracker
    labels={{ title: "Set up code review for the billing service and the monorepo" }}
    steps={[
      { id: "repo", label: "Connect the repository of the billing service and grant read access to the agent", done: true },
      { id: "secrets", label: "Add the staging API key, the webhook secret and the signing certificate" },
      { id: "agent", label: "Create a review agent that comments on every pull request in the monorepo" },
    ]}
  />
</div>`,
      },
      {
        type: "example",
        title: "No steps",
        previewId: "ProgressTracker/empty",
        code: `<ProgressTracker steps={[]} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ProgressTracker: {
    whenToUse: [
      "A short getting-started checklist where every step can be ticked in any order",
      "A landing or empty-state card that shows progress at a glance – `autoPlay` ticks the steps by itself as a demo",
    ],
    whenNotToUse: [
      "Steps that must be done in order or fall into groups – use `SetupGuide`",
      "Progress of a running agent task – use `TodoTool` or `AgentStatus`",
      "More than about eight steps – the card turns into a long list; split them into groups with `SetupGuide`",
      "Steps that need a sentence of explanation – a row is always one line and long labels are cut; use `SetupGuide` or a `Wizard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves from step to step" },
      { keys: ["Space", "Enter"], action: "Ticks or unticks the focused step" },
    ],
    accessibility: [
      'The card is a `group` named by its title; each step is a `checkbox` with `aria-checked`; a step without a label is named by `labels.step` ("Step 2")',
      'The bar is a `progressbar` with the percentage as its value and `labels.progress` ("1 of 4 done") as its spoken value; the visible counter is hidden from screen readers to avoid reading it twice',
      "Auto play stops at the first click, key press or focus inside the card, so it never ticks a step under someone's hand, and it does not start under `prefers-reduced-motion`",
      "The label of a done step keeps readable contrast; the done state is told by the filled circle, the check and the strike line, not by color alone",
      "In forced colors the bar keeps an outline and the filled part takes the system highlight color",
    ],
    motion: [
      "A tick pops the circle in 320 ms, draws the check in 320 ms after 100 ms and strikes the label through in 320 ms after 140 ms, all on the kit curve `--ae-ease`; unticking erases the check in 120 ms",
      "The counter rolls to the new number in 240 ms, and the bar grows in 420 ms; when it has grown, one white light sweeps along the filled part in 460 ms – once per change, never in a loop",
      "Hover with a mouse tints the row in 150 ms on `--ae-ease`",
      "In the Modern look the card fades in with the look's appear motion",
      "With `prefers-reduced-motion` every animation and transition is off, the sweep is hidden and auto play does not run",
    ],
    responsive: [
      "Fills its container up to the kit's `--ae-max-width`, or up to `--ae-progress-tracker-max-width` when it is set (340px in the Modern look); long step labels are cut with an ellipsis and keep the full text as a tooltip",
      "A long title wraps in the Default look and is cut with an ellipsis in the Modern look",
      "On touch screens every row is at least 40px high",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark and in both looks",
    ],
    notesForAi: [
      "`onChange` receives the ticked ids in step order and the steps with their new `done` flags",
      "Pass `done` with `onChange` to own the state; a step added later brings its own `done` flag only when the tracker owns it",
      "Give every step a unique, stable `id`: two steps with the same id tick together",
      "Tick steps from real events (a server connected, a key saved) through `done`; keep `autoPlay` for demos and landing pages",
      "Keep it to about eight short steps; for grouped or ordered steps use `SetupGuide`",
      "Translate with `labels` (`ProgressTrackerLabels`, English defaults in `DEFAULT_PROGRESS_TRACKER_LABELS`): `title`, `progress` with `{done}` and `{total}`, `empty`, and `step` with `{index}`; numbers follow `locale`",
      "A look changes the card through `--ae-progress-tracker-*` tokens; do not restyle its rows with selectors",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ProgressTracker",
      description:
        "Fix: Rows are at least 40px high on touch screens. In forced colors the bar keeps an outline and a highlighted fill instead of disappearing. Auto play follows the autoPlay prop after mount, stops when focus comes inside, does not run under reduced motion, and no longer restarts its timer when the host re-renders with a new done array. With no steps the tracker shows a short empty line (labels.empty) instead of 0/0 and an empty bar, and a step without a label is named by labels.step. The label of a done step and the empty line use a muted color that keeps at least 4.5:1 contrast in light and dark, instead of the subtle one; the done/total counter uses the same muted color. Motion stays within the kit vocabulary: the pop is 320 ms without overshoot, the check draws in 320 ms, the strike line in 320 ms, the counter rolls in 240 ms, the bar grows in 420 ms and then sweeps once with a white light in 460 ms, the label and icon fade in 150 ms on the kit curve, and unticking runs on the kit curve. The sweep runs once per change in both looks instead of looping in the Modern look, and the strike line starts from the right in right-to-left text. Modern look: a 340px card with 14px top padding, 13px rows without gaps, a 16px check with a 2.2 stroke and a check color that contrasts with the accent in dark, a 1px faint strike line, a darker done number, a 20% ring around an open check, a 2px bar radius, 16px subtle row icons and a fade-in of the card The hover tint of a row runs on the kit curve.",
    },
  ],
  components: ["ProgressTracker"],
};

export const heights: UnitHeights = {
  "progress-tracker": "380px",
  "ProgressTracker/basic": "520px",
  "ProgressTracker/plain": "380px",
  "ProgressTracker/auto-play": "380px",
  "ProgressTracker/done": "380px",
  "ProgressTracker/long": "360px",
  "ProgressTracker/empty": "220px",
};
