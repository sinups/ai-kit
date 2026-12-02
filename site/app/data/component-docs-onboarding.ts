import type { ComponentDoc } from "@/app/data/component-docs";

export const ONBOARDING_COMPONENT_DOCS: ComponentDoc[] = [
  {
    name: "SetupGuide",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { SetupGuide, type SetupGuideGroup } from "@sinups/ai-kit";

const groups: SetupGuideGroup[] = [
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
    ],
  },
  { id: "team", title: "Invite your team", tasks: [{ id: "invite", label: "Send an invite" }] },
];

export function Example() {
  const [done, setDone] = useState<string[]>([]);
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
          "An onboarding panel: a header, a thin progress bar with a `done/total` counter and the tasks in collapsible groups. Tasks unlock one after another across the groups — a task opens once the task before it is done — so a locked task shows a dashed circle and its button is disabled, the next open task a solid circle, and a finished task is a pressed toggle with a check that can be unticked. When a tick finishes a group, its title strikes through, the group folds and the next unfinished group opens. Pass `done` with `onChange` to keep the finished ids in your store, or let the panel own them with `defaultDone` or the `done` flags of the tasks; `onChange` always receives the ids of every finished task, in task order. `onEdit` adds an Edit link and `onClose` a close button to the header. The minimize button folds the panel to its header; it is on by default (`withMinimize={false}` removes it), and `minimized` with `onMinimizedChange` lets the host own that state. `defaultOpened` picks the groups open at mount, the first unfinished group otherwise. Every word is in `labels`.",
      },
      {
        type: "example",
        title: "Agent setup",
        previewId: "SetupGuide/basic",
        code: `<SetupGuide
  groups={[
    { id: "tools", title: "Connect your tools", tasks: [{ id: "mcp", label: "Add an MCP server", done: true }, { id: "key", label: "Add an API key" }] },
    { id: "agent", title: "Create your first agent", tasks: [{ id: "name", label: "Name the agent" }, { id: "prompt", label: "Write the instructions" }] },
    { id: "team", title: "Invite your team", tasks: [{ id: "invite", label: "Send an invite" }] },
  ]}
  onEdit={() => {}}
  onClose={() => {}}
/>`,
      },
      {
        type: "example",
        title: "Minimized",
        previewId: "SetupGuide/minimized",
        code: `<SetupGuide
  groups={[{ id: "tools", title: "Connect your tools", tasks: [{ id: "mcp", label: "Add an MCP server" }] }]}
  defaultMinimized
/>`,
      },
    ],
  },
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
          "A lighter checklist than `SetupGuide`: a title with a `done/total` counter, a progress bar and one flat list of steps, all of them open at any time. Each step is a checkbox; ticking it fills the circle, draws the check and strikes the label through, and the counter and the bar follow. `onChange` receives the ids of the ticked steps in step order and the steps with their new `done` flags. Pass `done` to own the state, or let the tracker start from `defaultDone` or the `done` flags of the steps; a step that appears later brings its own `done` flag. `icon` puts a small mark at the end of a row. `autoPlay` ticks the open steps one by one every `interval` ms and starts over when all are done — useful on a landing page — and stops as soon as someone clicks or presses a key inside it. The title and the spoken value of the bar are in `labels`.",
      },
      {
        type: "example",
        title: "Checklist",
        previewId: "ProgressTracker/basic",
        code: `<ProgressTracker
  steps={[
    { id: "mcp", label: "Add an MCP server", done: true },
    { id: "key", label: "Add an API key" },
    { id: "agent", label: "Create your first agent" },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Auto play",
        previewId: "ProgressTracker/auto-play",
        code: `<ProgressTracker
  steps={[
    { id: "mcp", label: "Add an MCP server" },
    { id: "key", label: "Add an API key" },
    { id: "agent", label: "Create your first agent" },
  ]}
  autoPlay
  interval={1600}
/>`,
      },
    ],
  },
];
