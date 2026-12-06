import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

const GROUPS_CODE = `const groups: SetupGuideGroup[] = [
  {
    id: "tools",
    title: "Connect your tools",
    tasks: [
      { id: "mcp", label: "Add an MCP server" },
      { id: "key", label: "Add an API key" },
    ],
  },
  {
    id: "agent",
    title: "Create your first agent",
    tasks: [
      { id: "name", label: "Name the agent" },
      { id: "prompt", label: "Write the instructions" },
      { id: "run", label: "Run a test conversation" },
    ],
  },
  { id: "team", title: "Invite your team", tasks: [{ id: "invite", label: "Send an invite" }] },
];`;

const fullExample = (body: string) => `"use client";

import { useState } from "react";
import { SetupGuide, type SetupGuideGroup } from "@sinups/ai-kit";

${GROUPS_CODE}

export function Example() {
  ${body}
}`;

export const docs: UnitDocs = [
  {
    name: "SetupGuide",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { SetupGuide, type SetupGuideGroup } from "@sinups/ai-kit";

${GROUPS_CODE}

export function Example() {
  const [done, setDone] = useState<string[]>(["mcp"]);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;
  return (
    <SetupGuide
      groups={groups}
      done={done}
      onChange={setDone}
      onEdit={() => console.log("edit the guide")}
      onClose={() => setHidden(true)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "An onboarding panel: a header, a thin progress bar with a `done/total` counter and the tasks in collapsible groups. Tasks unlock one after another across the groups — a task opens once the task before it is done — so a locked task shows a dashed circle and its button is disabled, the next open task a solid circle, and a finished task is a pressed toggle with a check that can be unticked. When a group becomes finished, its title strikes through, and a moment later the group folds and the next unfinished group opens; this happens whether the last task was ticked by a click or arrived in `done` from your product, and unticking it before the fold keeps the group open. Pass `done` with `onChange` to keep the finished ids in your store, or let the panel own them with `defaultDone` or the `done` flags of the tasks; `onChange` always receives the ids of every finished task, in task order. `onEdit` adds an Edit link and `onClose` a close button to the header. The minimize button folds the panel; it is on by default (`withMinimize={false}` removes it), and `minimized` with `onMinimizedChange` lets the host own that state. `defaultOpened` picks the groups open at mount, the first unfinished group otherwise. Every word is in `labels`, including `progressName`, the spoken name of the bar. In the Modern look the panel follows the affectUI card: a 15px title, the bar under the header with a hairline below it, the open group on a light tile, wrapped titles and labels, a 45% ring on the open task that turns to the accent under the mouse, and minimize arrows instead of a chevron; a minimized panel keeps the bar and the counter.",
      },
      {
        type: "example",
        title: "Agent setup",
        previewId: "SetupGuide/basic",
        code: fullExample(
          `const [done, setDone] = useState<string[]>(["mcp"]);
  return (
    <SetupGuide groups={groups} done={done} onChange={setDone} onEdit={() => {}} onClose={() => {}} />
  );`,
        ),
      },
      {
        type: "example",
        title: "Progress from product events",
        previewId: "SetupGuide/host-events",
        code: fullExample(
          `const [done, setDone] = useState<string[]>([]);
  return (
    <>
      <button type="button" onClick={() => setDone(["mcp"])}>Server connected</button>
      <button type="button" onClick={() => setDone(["mcp", "key"])}>Key saved</button>
      <SetupGuide groups={groups} done={done} onChange={setDone} />
    </>
  );`,
        ),
      },
      {
        type: "example",
        title: "Two groups open",
        previewId: "SetupGuide/two-open",
        code: fullExample(
          `const [done, setDone] = useState<string[]>(["mcp", "key"]);
  return (
    <SetupGuide groups={groups} done={done} onChange={setDone} defaultOpened={["tools", "agent"]} />
  );`,
        ),
      },
      {
        type: "example",
        title: "Minimized",
        previewId: "SetupGuide/minimized",
        code: fullExample(
          `const [done, setDone] = useState<string[]>(["mcp"]);
  return (
    <SetupGuide
      groups={groups}
      done={done}
      onChange={setDone}
      defaultMinimized
      onEdit={() => {}}
      onClose={() => {}}
    />
  );`,
        ),
      },
      {
        type: "example",
        title: "All done",
        previewId: "SetupGuide/complete",
        code: `import { SetupGuide, type SetupGuideGroup } from "@sinups/ai-kit";

${GROUPS_CODE}

export function Example() {
  return <SetupGuide groups={groups} defaultDone={["mcp", "key", "name", "prompt", "run", "invite"]} />;
}`,
      },
      {
        type: "example",
        title: "Long text in a narrow column",
        previewId: "SetupGuide/long",
        code: `<SetupGuide
  withMinimize={false}
  groups={[
    {
      id: "sources",
      title: "Connect the knowledge sources your support agent answers from",
      tasks: [
        { id: "kb", label: "Add an MCP server for the internal knowledge base and the product documentation" },
        { id: "tickets", label: "Give the agent read access to the last 90 days of support tickets" },
      ],
    },
    {
      id: "review",
      title: "Review the answers before they reach customers",
      tasks: [{ id: "sample", label: "Approve a sample of twenty drafted replies" }],
    },
  ]}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  SetupGuide: {
    whenToUse: [
      "First-run setup of an agent product where the order matters – connect the tools, then create the agent, then invite the team",
      "A setup that has more than a handful of tasks and reads better in named groups that fold away once finished",
      "A panel that stays on screen next to the work, where people can fold it or close it",
    ],
    whenNotToUse: [
      "A short flat list of steps that can be done in any order – use `ProgressTracker`",
      "A form that collects values step by step – use `Wizard`",
      "The plan or todo list of the agent itself – use `TodoTool` or `PlanTool`",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action:
          "Moves between the header buttons, the group headers and the open tasks; locked tasks and the tasks of closed groups are skipped",
      },
      {
        keys: ["Enter", "Space"],
        action:
          "On a group header: opens or closes the group. On a task: ticks or unticks it. On the minimize button: folds or unfolds the panel",
      },
    ],
    accessibility: [
      'The panel is a `region` named by its title; the bar is a `progressbar` named by `labels.progressName` ("Setup guide progress"), with the percentage as its value and `labels.progress` ("1 of 6 tasks done") as its spoken value',
      "Group headers are buttons with `aria-expanded` and `aria-controls`; a closed group and a minimized panel are `inert`, so nothing inside them can be focused",
      "Tasks are toggle buttons: `aria-pressed` tells a finished task, a locked task is `disabled`; the state is also shown by the shape of the circle, not only by color",
      "When ticking the last task folds its group, focus moves to the open task of the next group, or to the header of the folded group when nothing is left to open – it never falls back to the page",
      "The minimize button switches its name between `labels.minimize` and `labels.expand` and carries `aria-expanded`; Edit and close appear only with `onEdit` and `onClose`",
      "A title or label cut with an ellipsis shows its full text in a native tooltip on mouse hover only; keyboard and touch users do not get it, so keep titles short in the Default look",
      "In forced colors the bar keeps an outline and a solid fill, so progress stays visible",
    ],
    motion: [
      "Groups and the panel unfold on the kit curve `--ae-ease` in 420 ms, with the content fading in; the chevrons turn in the same time. In the Modern look a group unfolds in 380 ms and its chevron turns in 360 ms",
      "When a group opens, its tasks fade in and slide down 4 px (260 and 320 ms, 80 ms after the group starts to open)",
      "A tick fills the circle, draws the check and strikes the label through; the bar grows to the new value",
      "When a group becomes finished, its title strikes through, and 640 ms later the group folds and the next unfinished group opens",
      "With `prefers-reduced-motion` every transition is off and a finished group folds at once",
    ],
    responsive: [
      "Fills its container up to the kit's `--ae-max-width`. In the Default look long titles and task labels are cut with an ellipsis and keep the full text as a tooltip; in the Modern look they wrap and the circle and chevron stay on the first line",
      "On touch screens the group headers are 44px high, tasks and the Edit link 40px, and the header icon buttons keep their size with a 40px touch area",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark and in both looks",
    ],
    notesForAi: [
      "Give every group and task a stable `id`; `onChange` receives the ids of all finished tasks in task order, ready to be stored as is",
      "Wire `done` to real product events (the server answered, the key was saved, the invite was sent), not to a click on the task alone: the panel folds the finished group and opens the next one by itself when `done` changes",
      "To keep progress across reloads pass the stored ids as `done` together with `onChange`; `defaultDone` and the `done` flags of tasks are read only at mount",
      "Tasks unlock across groups in the order they are listed, so put the prerequisite first; a group without tasks never counts as finished",
      "`onClose` only reports the click: remember the dismissal in your store and stop rendering the panel, it does not hide itself",
      "Data model: `groups` is `{ id, title, tasks: { id, label, done? }[] }[]`; task ids must be unique across all groups, because the unlock order and `done` use them",
      "Translate with `labels` (`SetupGuideLabels`, English defaults in `DEFAULT_SETUP_GUIDE_LABELS`): `title`, `edit`, `minimize`, `expand`, `close`, `progress` with `{done}` and `{total}`, and `progressName`; numbers follow `locale`",
      "Render it only when there is at least one group with tasks: with no tasks it shows an empty bar and 0/0",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "SetupGuide",
      description:
        "Fix: A group finished through `done` from the host now folds and opens the next one, as a click does; unticking the last task before the fold keeps the group open; focus moves to the next open task (or the folded group header) instead of the page. Groups and the panel unfold on the kit curve in 420 ms instead of Mantine's 260 ms ease, and the tasks of an opening group fade in and slide 4 px. On touch the group headers are 44px, tasks and Edit 40px, and the header icons get a 40px touch area. A cut title or label shows its full text in a native tooltip on mouse hover. The bar is named \"Setup guide progress\" (new `labels.progressName`) instead of repeating the panel title, and keeps an outline in forced colors. In the Modern look the guide follows affectUI: a 15px title in a 40px header, the bar under the header with a hairline below it and kept in a minimized panel, the open group on a tile, 36px group headers and 32px tasks, a group that unfolds in 380 ms with its chevron turning in 360 ms, wrapped labels, a quieter ring on the open task that turns to the accent on hover, minimize arrows instead of a chevron, and the counter in the muted text color for contrast Hover and color changes and the erase of an unticked check run on the kit curve instead of the browser ease.",
    },
  ],
  components: ["SetupGuide"],
};

export const heights: UnitHeights = {
  "setup-guide": "540px",
  "SetupGuide/basic": "540px",
  "SetupGuide/host-events": "540px",
  "SetupGuide/two-open": "680px",
  "SetupGuide/complete": "420px",
  "SetupGuide/long": "520px",
};
