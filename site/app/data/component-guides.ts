import { AGENTS_GUIDES } from "@/app/data/component-guides/agents";
import { CHAT_GUIDES } from "@/app/data/component-guides/chat";
import { INPUT_GUIDES } from "@/app/data/component-guides/input";
import { ONBOARDING_GUIDES } from "@/app/data/component-guides/onboarding";
import { SETTINGS_GUIDES } from "@/app/data/component-guides/settings";
import { TOOLS_GUIDES } from "@/app/data/component-guides/tools";
import { UNIT_GUIDES } from "@/app/data/units";
import { mergeGuides } from "@/app/data/units/merge";

export type ComponentKeyboardRow = {
  keys: string[];
  action: string;
};

export type ComponentGuide = {
  whenToUse?: string[];
  whenNotToUse?: string[];
  keyboard?: ComponentKeyboardRow[];
  accessibility?: string[];
  motion?: string[];
  responsive?: string[];
  notesForAi?: string[];
};

const BASE_COMPONENT_GUIDES: Record<string, ComponentGuide> = {
  ...CHAT_GUIDES,
  ...TOOLS_GUIDES,
  ...INPUT_GUIDES,
  ...AGENTS_GUIDES,
  ...SETTINGS_GUIDES,
  ...ONBOARDING_GUIDES,
  ToolGroup: {
    whenToUse: [
      "One agent step that runs several tools – a task, a sub-agent or a plan step – and should read as a single line in the transcript",
      "Streaming runs where nested tools arrive one by one and the transcript must not jump while they do",
      "Turns where people care about the outcome first and open the details only when something looks off",
    ],
    whenNotToUse: [
      "A single tool call – render it with its own tool component (`BashTool`, `EditTool`, `SearchTool`) or `GenericTool`",
      "Reasoning without tool calls – use `ThinkingTool`",
      "A tree of agents that start other agents – use `AgentTree`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the group header; nested rows of a closed group are skipped" },
      { keys: ["Enter", "Space"], action: "On the header: expands or collapses the nested tools" },
    ],
    accessibility: [
      "The header is a real button with `aria-expanded` and `aria-controls` pointing at the nested list",
      "A closed list is `inert` and `aria-hidden`, so it can't be focused or read until it opens",
      "Status is carried by the label text (`completeLabel`, `shimmerLabel`, `interruptedLabel`), not by color alone",
    ],
    motion: [
      "While the group runs, nested tools appear one at a time, 450 ms apart, and the list keeps the newest row in view",
      "Past four rows the streaming list is held at `maxVisibleTools` rows high with a fade at the top, so the transcript below doesn't move",
      "The group opens on its own when it starts running, unless `defaultOpen` is `false` or someone toggled it, and folds back to one line when it finishes",
      "The chevron turns and the list unfolds; with `prefers-reduced-motion` both switch instantly",
    ],
    responsive: [
      "Fills the chat column; the summary after the label is cut to 60 characters",
      "The elapsed time stays at the end of the row and can be hidden with `showElapsed={false}` in narrow layouts",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the group's own tool part as `part` and the tools it ran as `nestedTools`, both in AI SDK v5 tool-part shape",
      "Pass `chatStatus` from `useChat()` so a stopped chat shows `interruptedLabel` instead of a group that runs forever",
      "Write `completeLabel` in past tense (\"Task completed\") and `shimmerLabel` in present progressive (\"Running task\")",
      "Nested parts need a tool type registered in the kit's tool registry; unknown types are not rendered",
    ],
  },
};

export const COMPONENT_GUIDES: Record<string, ComponentGuide> = mergeGuides(
  BASE_COMPONENT_GUIDES,
  UNIT_GUIDES,
);

export function getComponentGuide(name: string): ComponentGuide | undefined {
  return COMPONENT_GUIDES[name];
}
