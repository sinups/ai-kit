import type { ComponentGuide } from "@/app/data/component-guides";

export const ONBOARDING_GUIDES: Record<string, ComponentGuide> = {
  SetupGuide: {
    whenToUse: [
      "First-run setup of an agent product where the order matters – connect the tools, then create the agent, then invite the team",
      "A setup that has more than a handful of tasks and reads better in named groups that fold away once finished",
      "A panel that stays on screen next to the work, where people can fold it to its header or close it",
    ],
    whenNotToUse: [
      "A short flat list of steps that can be done in any order – use `ProgressTracker`",
      "A form that collects values step by step – use `Wizard`",
      "The plan or todo list of the agent itself – use `TodoTool` or `PlanTool`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between the header buttons, the group headers and the open tasks; locked tasks and the tasks of closed groups are skipped" },
      { keys: ["Enter", "Space"], action: "On a group header: opens or closes the group. On a task: ticks or unticks it. On the minimize button: folds or unfolds the panel" },
    ],
    accessibility: [
      "The panel is a `region` named by its title; the bar is a `progressbar` with the percentage as its value and `labels.progress` (\"1 of 6 tasks done\") as its spoken value",
      "Group headers are buttons with `aria-expanded` and `aria-controls`; a closed group and a minimized panel are `inert`, so nothing inside them can be focused",
      "Tasks are toggle buttons: `aria-pressed` tells a finished task, a locked task is `disabled`; the state is also shown by the shape of the circle, not only by color",
      "The minimize button switches its name between `labels.minimize` and `labels.expand` and carries `aria-expanded`; Edit and close appear only with `onEdit` and `onClose`",
    ],
    motion: [
      "Groups and the panel unfold smoothly; the chevrons turn",
      "A tick fills the circle, draws the check and strikes the label through; the bar grows to the new value",
      "When a tick finishes a group, its title strikes through, and a moment later the group folds and the next unfinished group opens",
      "With `prefers-reduced-motion` every transition is off and a finished group folds at once",
    ],
    responsive: [
      "Fills its container up to the kit's `--ae-max-width`; long titles and task labels are cut with an ellipsis",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark and in both looks",
    ],
    notesForAi: [
      "Give every group and task a stable `id`; `onChange` receives the ids of all finished tasks in task order, ready to be stored as is",
      "To keep progress across reloads pass the stored ids as `done` together with `onChange`; `defaultDone` and the `done` flags of tasks are read only at mount",
      "Tasks unlock across groups in the order they are listed, so put the prerequisite first",
    ],
  },
  ProgressTracker: {
    whenToUse: [
      "A short getting-started checklist where every step can be ticked in any order",
      "A landing or empty-state card that shows progress at a glance – `autoPlay` ticks the steps by itself as a demo",
    ],
    whenNotToUse: [
      "Steps that must be done in order or fall into groups – use `SetupGuide`",
      "Progress of a running agent task – use `TodoTool` or `AgentStatus`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves from step to step" },
      { keys: ["Space", "Enter"], action: "Ticks or unticks the focused step" },
    ],
    accessibility: [
      "The card is a `group` named by its title; each step is a `checkbox` with `aria-checked`",
      "The bar is a `progressbar` with the percentage as its value and `labels.progress` (\"1 of 4 done\") as its spoken value; the visible counter is hidden from screen readers to avoid reading it twice",
      "Auto play stops at the first click or key press inside the card, so it never ticks a step under someone's hand",
    ],
    motion: [
      "A tick pops the circle, draws the check and strikes the label through; the counter rolls in and the bar grows to the new value",
      "In the Modern look the bar and the checks take the accent color and a light sweeps along the bar until every step is done",
      "With `prefers-reduced-motion` every animation and transition is off",
    ],
    responsive: [
      "Fills its container up to the kit's `--ae-max-width`; long labels are cut with an ellipsis and keep the full text as a tooltip",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark and in both looks",
    ],
    notesForAi: [
      "`onChange` receives the ticked ids in step order and the steps with their new `done` flags",
      "Pass `done` with `onChange` to own the state; a step added later brings its own `done` flag only when the tracker owns it",
    ],
  },
};
