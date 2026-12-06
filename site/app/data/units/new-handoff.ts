import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "HandoffTrail",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { HandoffTrail, type Handoff, type HandoffAgent } from "@sinups/ai-kit";
import { IconBrandGithub, IconBrandSlack } from "@tabler/icons-react";

const agents: HandoffAgent[] = [
  {
    id: "researcher",
    name: "Researcher",
    model: "Opus 5.5",
    cost: 1.27,
    status: "working",
    description: "Finds the sources, pulls the facts and decides the angle.",
    task: { title: "Reply to churned team", icon: <IconBrandSlack />, note: "Reading sources" },
  },
  {
    id: "writer",
    name: "Writer",
    model: "GPT-5",
    cost: 0.57,
    description: "Turns the brief into a first draft in the team’s voice.",
    queue: [{ title: "Changelog v2", icon: <IconBrandGithub /> }],
  },
  { id: "reviewer", name: "Reviewer", model: "Gemini Pro", cost: 0.3 },
];

const handoffs: Handoff[] = [
  {
    id: "macro",
    from: "researcher",
    to: "writer",
    title: "Support macro for refunds",
    icon: <IconBrandSlack />,
    note: "Looks good",
    items: [
      { id: "replies", label: "50 good replies", kind: "source" },
      { id: "policy", label: "refund-policy.md", kind: "file" },
      { id: "edge", label: "2 edge cases", kind: "fact", lost: true, reason: "Over the context budget of the writer" },
    ],
  },
  {
    id: "macro-review",
    from: "writer",
    to: "reviewer",
    title: "Support macro for refunds",
    status: "running",
    items: [{ id: "draft", label: "Macro draft", kind: "file" }],
  },
];

export function Relay() {
  return (
    <HandoffTrail
      agents={agents}
      handoffs={handoffs}
      onRestore={(handoff, item) => pipeline.resend(handoff.id, item.id)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use HandoffTrail for a task that travels from agent to agent like a relay – research, then writing, then review – when people need to see what each agent passed on and what got lost on the way. Pass the `agents` in relay order: each `HandoffAgent` is a card with its role (`name`), `model`, the money it has spent (`cost`, formatted by `formatCost`, US dollars by default), a status word (`status`: `idle`, `working`, `blocked`, `done`, `failed`), a short `description`, its logo on a tile (`icon`, the first letter of the name by default) and a box at the bottom: the `task` it holds now with an optional `note` (`Reading sources`), or else the first task of its `queue` as Up next with `+N` for the rest, or else Ready for a task. Between every two neighbouring agents sits a column of the `handoffs` from the first to the second, newest first: each `Handoff` is a card with the task `title`, the context that went along (its kept `items` joined in one line), a status sign with a word – a dot, a triangle for `warning` – (`status`: `running` – With Writer, `done` – Received, `warning` – Needs a look, `failed` – Failed; `note` replaces the word, for example `Looks good` or `2 claims unchecked`) and the number of dropped items in red. A card opens on click, Enter or Space and lists every item with its kind glyph (`file`, `source`, `fact`, `decision`, `note`); a `lost` item is crossed out on a red tint and opens to its `reason`, and with `onRestore` it offers Add back. Open cards are uncontrolled by default (`defaultExpandedIds`) or controlled through `expandedIds` with `onExpandedChange`. From 620px of its own width the agents stand in a row with lines from each agent to the columns on both sides; narrower, everything stacks: an agent, its outgoing column, the next agent. `loading`, an empty list of agents and `error` with `onRetry` have their own states; every text goes through `labels`.",
      },
      {
        type: "code",
        title: "HandoffAgent and Handoff",
        content: `type HandoffAgentStatus = "idle" | "working" | "blocked" | "done" | "failed";

interface HandoffAgentTask {
  title: string;              // what the task is
  icon?: React.ReactNode;     // logo of the app or tool the task comes from, 14px
  note?: string;              // what the agent does with it now: "Reading sources"
}

interface HandoffAgent {
  id: string;                 // from / to of a handoff point at it
  name: string;               // role in the relay: "Researcher"
  model?: string;             // "Opus 5.5"
  cost?: number;              // money spent so far, shown through formatCost
  status?: HandoffAgentStatus; // "idle" by default; "working" adds a live sign
  description?: string;       // one or two short sentences, two lines at most
  icon?: React.ReactNode;     // logo or face on a tile; first letter of name by default
  task?: HandoffAgentTask;    // the task the agent holds now
  queue?: HandoffAgentTask[]; // waiting tasks; the first is shown as Up next when there is no task
}

type HandoffContextKind = "file" | "source" | "fact" | "decision" | "note";

interface HandoffContextItem {
  id: string;
  label: string;              // "refund-policy.md", "Tone: warm"
  kind?: HandoffContextKind;  // picks the glyph, "note" by default
  lost?: boolean;             // did not reach the next agent: crossed out, counted as dropped
  reason?: string;            // why it was dropped, shown when the lost item is opened
}

type HandoffStatus = "running" | "done" | "warning" | "failed";

interface Handoff {
  id: string;
  from: string;               // id of the agent that handed the task on
  to: string;                 // id of the agent that received it
  title: string;              // the task
  icon?: React.ReactNode;     // logo of the app or tool, a corner arrow by default
  items: HandoffContextItem[]; // everything that went along, lost items included
  status?: HandoffStatus;     // "done" by default
  note?: string;              // replaces the default word of the status
}

// A handoff lands in the column after its \`from\` agent; one whose \`from\` is unknown or the last agent is not shown.`,
      },
      {
        type: "example",
        title: "What was dropped, and putting it back",
        previewId: "HandoffTrail/dropped",
        code: `const [handoffs, setHandoffs] = useState(initialHandoffs);

<HandoffTrail
  agents={[researcher, writer]}
  handoffs={handoffs}
  defaultExpandedIds={["reply-in"]}
  onRestore={(handoff, item) => {
    pipeline.resend(handoff.id, item.id);
    setHandoffs((current) =>
      current.map((entry) =>
        entry.id === handoff.id
          ? { ...entry, items: entry.items.map((other) => (other.id === item.id ? { ...other, lost: false } : other)) }
          : entry,
      ),
    );
  }}
/>`,
      },
      {
        type: "example",
        title: "Four agents, a failed handoff and an empty column; narrower than 880px the relay scrolls sideways",
        previewId: "HandoffTrail/pipeline",
        code: `<HandoffTrail
  agents={[
    { id: "planner", name: "Planner", model: "Opus 5.5", cost: 0.42, status: "done", description: "Splits the migration into steps." },
    { id: "coder", name: "Coder", model: "Sonnet 5", cost: 2.1, status: "done", description: "Writes the change for each step." },
    { id: "tester", name: "Tester", model: "GPT-5 mini", cost: 0.38, status: "failed", description: "Runs the suite and reads the failures.", task: { title: "Auth middleware", note: "4 tests failing" } },
    { id: "shipper", name: "Shipper", model: "Haiku 5", description: "Opens the pull request." },
  ]}
  handoffs={[
    { id: "plan", from: "planner", to: "coder", title: "Auth middleware", note: "Looks good", items: [{ id: "steps", label: "6 steps" }, { id: "routes", label: "routes.ts", kind: "file" }] },
    { id: "code", from: "coder", to: "tester", title: "Auth middleware", status: "failed", note: "Tests failing", items: [{ id: "diff", label: "Diff of 9 files", kind: "file" }, { id: "why", label: "Why sessions moved", kind: "decision", lost: true }] },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Narrow, stacked",
        previewId: "HandoffTrail/narrow",
        code: `<div style={{ width: 360 }}>
  <HandoffTrail agents={[researcher, writer]} handoffs={[replyHandoff, notesHandoff]} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "HandoffTrail/states",
        code: `<HandoffTrail agents={[]} loading />
<HandoffTrail agents={[]} />
<HandoffTrail agents={[]} error="Could not load the relay of this run." onRetry={reload} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  HandoffTrail: {
    whenToUse: [
      "Several agents work on a task one after another – research, writing, review – and people need to see what each one passed on",
      "Debugging a multi-agent pipeline: where did the context get lost, and why",
      "Letting a person put a dropped piece of context back into the relay",
    ],
    whenNotToUse: [
      "Agents working side by side at the same time, or who started whom – use `AgentTree`",
      "One agent's messages in a conversation – use `AgentMessage`",
      "The steps one agent took over a run – use `CheckpointTrail` or `TraceWaterfall`",
      "Several attempts at the same task at once to keep the best – use `ParallelAttempts`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the handoff cards, then through the lost items and Add back of an open card" },
      { keys: ["Enter", "Space"], action: "Opens or closes the focused handoff card, or the reason of the focused lost item; on Add back, once the item is no longer lost, focus moves to its handoff card" },
    ],
    accessibility: [
      "The component is a `section` named `labels.title`; each agent is an `article` named by its role, and each column a `section` named “Handed from Researcher to Writer” with its cards in a list",
      "A handoff card is a button with `aria-expanded` and `aria-controls`, read as one sentence: the task, the status word and “3 items, 1 dropped”; the items are a list named “Context passed”",
      "A lost item is a button read as “2 edge cases, dropped” that opens its reason; status is never colour alone – every sign has a word and dropped items are crossed out and counted",
      "A visually hidden polite live region sums the relay up – “3 agents, 4 handoffs, 1 item dropped” – and announces changes",
      "Model, cost, the queue and Ready for a task keep a contrast of 4.5:1; the lines between agents and columns are decoration and hidden from screen readers",
      "Touch screens get 40px lost items and a 40px hit area around Add back; in forced colours the lines use the text colour and the lost items get a border",
    ],
    motion: [
      "A handoff that arrives after mount comes in from the line above: it fades in and moves down 4px in 260ms on `--ae-ease`; handoffs already there when the relay first shows – on mount or when `loading` ends – do not move",
      "Opening a card or the reason of a lost item unfolds it: height in 380ms, opacity in 240ms on `--ae-ease`",
      "The live sign of a working agent's status is the only endless motion of its card; a card's fill changes in 150ms on hover",
      "Reduced motion turns it off: cards appear and unfold at once, the live sign stands still",
    ],
    responsive: [
      "Fills the width of its container and adapts to that width, not to the window",
      "From 620px the agents stand in a row, each column of handoffs sits between its two agents and lines join them; narrower, the relay stacks – an agent, its outgoing column, the next agent – and the lines are hidden",
      "Every agent takes at least 208px, so three agents need about 660px and four about 880px; when they do not fit, the relay scrolls sideways inside the component instead of crushing its cards, and the edge with hidden agents fades out. While loading, the three placeholder cards share the width and never scroll",
      "Long roles, models, tasks and descriptions end in … with the full text on hover; descriptions take two lines; context labels wrap, long words included",
      "Touch screens get 40px lost items; every state keeps the card the same size except opening it",
    ],
    notesForAi: [
      "Put the agents in relay order and give every handoff the ids of its two agents in `from` and `to`; a handoff lands in the column after its `from` agent, so hand on only to the next agent",
      "Pass the handoffs newest first and push a new one when the pipeline really hands the task on – it slides in by itself; never fake progress with a timer",
      "List everything that went along in `items`, and mark what the next agent did not get with `lost: true` and a short `reason` (budget, timeout, filter); do not remove it – the dropped item is the point of the component",
      "Set `status: \"running\"` while the receiving agent works on the handoff and switch it to `done`, `warning` or `failed` from the real result; put the verdict in `note` (`Looks good`, `2 claims unchecked`)",
      "Give an agent `task` with a `note` for what it does now, or `queue` for what waits; set its `status` from the agent's own events and `cost` to the money spent so far",
      "Wire `onRestore` to resend the dropped item to the receiving agent and then set `lost: false` on it; without `onRestore` there is no Add back",
      "Icons: pass one-colour Tabler glyphs with a `color` prop or full-colour logos; the tile sizes them, so pass no `size`. Use `formatCost` for another currency and `labels` for another language",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "HandoffTrail",
      description:
        "Modern: agent cards and handoff columns take the panel radius of the kit (`--ae-tool-radius`) instead of the dialog radius; the cards inside a column now nest evenly (column radius minus its 4px padding). Default is unchanged",
    },
    {
      name: "HandoffTrail",
      description:
        "New relay of agents: agent cards with role, model, cost, status, description and the task they hold or the next in their queue; between every two agents a column of handoffs with the context that went along and the items that were dropped, crossed out with their reason and an optional Add back. Cards open on click or Enter, controlled or not; lines join the agents to their columns from 620px, narrower the relay stacks. Loading, empty and error states, a polite summary, labels for every text and 22 component tokens; Modern follows the affectUI agent handoff: 14px agent cards with 26px tiles, a 4% tray for the handoffs, 72px of accent lines with port dots",
    },
  ],
  components: ["HandoffTrail"],
};

export const heights: UnitHeights = {
  "handoff-trail": "clamp(660px, calc(1100px - (100vw - 1080px) * 40), 1100px)",
  "HandoffTrail/dropped": "830px",
  "HandoffTrail/pipeline": "clamp(480px, calc(1050px - (100vw - 1080px) * 40), 1050px)",
  "HandoffTrail/narrow": "650px",
  "HandoffTrail/states": "clamp(480px, calc(720px - (100vw - 1080px) * 40), 720px)",
};
