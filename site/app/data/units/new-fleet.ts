import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "AgentFleet",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { AgentFleet, type AgentFleetAgent } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandOpenai } from "@tabler/icons-react";

const agents: AgentFleetAgent[] = [
  {
    id: "launch",
    kind: "agent",
    title: "Launch lead",
    model: "Opus 5.5",
    icon: <IconAsterisk color="var(--mantine-color-orange-6)" />,
    description: "Launch the new pricing page by Friday",
    status: "running",
    startedAt: Date.parse("2026-12-05T12:00:00Z"),
    cost: 0.46,
    children: [
      {
        id: "researcher",
        kind: "agent",
        title: "Researcher",
        model: "Sonnet 5.5",
        description: "Compare the pricing of five competitors",
        status: "completed",
        startedAt: Date.parse("2026-12-05T12:00:00Z"),
        endedAt: Date.parse("2026-12-05T12:07:00Z"),
        tokens: 38400,
        cost: 0.31,
      },
      {
        id: "writer",
        kind: "agent",
        title: "Writer",
        model: "Sonnet 5.5",
        description: "Write the copy for the three plans",
        status: "running",
        cost: 0.18,
      },
    ],
  },
  {
    id: "release",
    kind: "agent",
    title: "Release manager",
    model: "GPT-6 Sol",
    icon: <IconBrandOpenai />,
    description: "Ship version 2.4 to the App Store",
    status: "running",
    cost: 0.33,
    children: [
      {
        id: "ios",
        kind: "agent",
        title: "iOS build",
        model: "GPT-6 Mini",
        description: "Sign and upload the iOS build",
        status: "failed",
        error: "The signing certificate expired yesterday",
        cost: 0.06,
      },
    ],
  },
];

export function Fleet() {
  return (
    <AgentFleet
      agents={agents}
      needsAttention={(agent) => agent.id === "writer"}
      onSelect={(agent, lead) => openConversation(lead.id, agent.id)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use AgentFleet when several lead agents work at the same time – a launch, the support queue, a release – and each one starts sub-agents of its own. Every lead agent is a card in one column: its `icon` on a small tile, its name (`title`) and `model`, a status badge (`Needs you` when `needsAttention` returns `true` for it), its task (`description`) on one line, and a footer with the most urgent thing about its sub-agents – `1 needs you`, then `1 failed`, then `2/4 running`, `2 queued` or `All 3 done` – next to a small ring that fills as sub-agents finish, the cost of the whole branch and the agent's live time. A click (or Enter, Space) opens that agent's sub-agents as an `AgentTree` beside the column, centered on its card, with a connector drawn from the card; a second click folds it. When the container is narrower than 640px the tree opens under its card instead and pushes the other cards down. The header sums up the fleet: lead agents and sub-agents, how many need you and the total cost; Default adds a `TaskStatusPill` with running, queued and failed counts, Modern a plain `7 running` instead. The status mark on a lead card stays still – the open tree is the one place that moves. The data is `AgentFleetAgent` – a `BackgroundTask` with `model`, `cost` (the agent's own spend; the component adds up each branch, so do not pre-sum), `icon` and nested `children`. In the tree a sub-agent shows its `model` under its name (unless it has an `owner`), `lastActivity` or else `description` as its task line, its time, tokens, tool uses and own `cost` (through `formatCost`), and the `error` of a failed one. The open agent works uncontrolled (`defaultOpenId`, the first agent by default, `null` for none) or controlled (`openId` with `onOpenChange`); `onSelect` reports the sub-agent clicked in the tree with its lead, and `selectedId` marks it. States: `loading` shows three placeholder cards, an empty `agents` says no agents are running, `error` with `onRetry` shows a row with Retry. Costs go through `formatCost` (US dollars by default); texts of the fleet through `labels`, texts of the tree and the pill through `treeLabels`.",
      },
      {
        type: "example",
        title: "Open the agent that needs you",
        previewId: "AgentFleet/needs-you",
        code: `const [picked, setPicked] = useState<{ id: string; path: string } | null>(null);

<AgentFleet
  agents={agents}
  defaultOpenId="launch"
  needsAttention={(agent) => agent.id === "writer"}
  selectedId={picked?.id ?? null}
  onSelect={(agent, lead) => setPicked({ id: agent.id, path: \`\${lead.title} › \${agent.title}\` })}
/>`,
      },
      {
        type: "example",
        title: "All folded at first, controlled",
        previewId: "AgentFleet/folded",
        code: `const [openId, setOpenId] = useState<string | null>(null);

<AgentFleet agents={agents} openId={openId} onOpenChange={setOpenId} />`,
      },
      {
        type: "example",
        title: "Credits instead of dollars",
        previewId: "AgentFleet/credits",
        code: `<AgentFleet
  agents={agents}
  title="Launch week"
  defaultOpenId="release"
  formatCost={(amount) => \`\${Math.round(amount * 100).toLocaleString("en-US")} credits\`}
/>`,
      },
      {
        type: "example",
        title: "Narrow: the tree opens under its card",
        previewId: "AgentFleet/narrow",
        code: `<div style={{ width: 360 }}>
  <AgentFleet agents={agents} defaultOpenId="release" />
</div>`,
      },
      {
        type: "example",
        title: "Long names, models and tasks",
        previewId: "AgentFleet/long",
        code: `<AgentFleet
  agents={[
    {
      id: "migration",
      kind: "agent",
      title: "Database migration coordinator for the billing and invoicing services",
      model: "Claude Opus 5.5 with extended thinking, 1M context",
      description: "Move every customer invoice from the old Postgres cluster to the new one without downtime…",
      status: "running",
      cost: 12.84,
      children: [/* … */],
    },
    { id: "docs", kind: "agent", title: "Docs", description: "Update the runbook", status: "queued" },
  ]}
  defaultOpenId="migration"
/>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "AgentFleet/states",
        code: `<AgentFleet agents={[]} loading />
<AgentFleet agents={[]} />
<AgentFleet
  agents={[]}
  error="Could not load the fleet: the run service did not answer."
  onRetry={reload}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  AgentFleet: {
    whenToUse: [
      "Several agents working at the same time – a launch, the support queue, a release – each with sub-agents of its own",
      "Seeing at a glance which agent needs you, which one failed and what the whole fleet costs, without every tree open at once",
      "A fleet overview on a dashboard: one tree open, the others folded to a single card",
    ],
    whenNotToUse: [
      "One run with one orchestrator and its sub-agents – use `AgentTree`",
      "A flat list of shell commands and subagents with their output – use `BackgroundTasksPanel` or `TaskList`",
      "One task tried several ways at once to keep the best – use `ParallelAttempts`",
      "Only a running count in a status bar or header – use `TaskStatusPill`",
      "Decisions waiting for a person across agents – use `ApprovalQueue` or `DecisionInbox`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to each lead agent card, then into the open tree" },
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves between the lead agent cards" },
      { keys: ["Home", "End"], action: "Jumps to the first or the last lead agent" },
      { keys: ["Enter", "Space"], action: "On a lead agent: opens its tree, or folds it when it is open" },
      {
        keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
        action: "Inside the open tree: the keyboard of `AgentTree` – move, expand, collapse and choose a sub-agent",
      },
    ],
    accessibility: [
      "The fleet is a `section` named by its title; every lead agent is a button with `aria-expanded`, and the open one points at its tree with `aria-controls`",
      'The open tree is a region and a tree named "Sub-agents of …"; every sub-agent is a treeitem with its name, status and activity',
      "The counts in the header – agents, sub-agents and how many need you – are a polite live region; the task pill announces when tasks fail or all finish; the total cost is read with its name and not on every change",
      "Status is never color alone: every card spells it out in a badge, and the phrase in its footer says what the ring shows",
      "Cards that step back while another is open never fade their text: in Modern only the tile, the status sign and the ring drop to 60% and the name and cost turn `--ae-fg-muted`, which still reads at 4.5:1; Default keeps them at full strength. A queued or cancelled lead keeps the same 60% on its tile, sign and ring – the two dims replace each other, they do not multiply",
      "Focus shows a 2px ring in `--ae-focus`; in forced colors every card gets a border and the open one an outline",
    ],
    motion: [
      "The open tree rises in (260ms, 4px on `--ae-ease`) while its connector draws itself out of the card (420ms) and the dot on the card edge fades in",
      "Beside the column the tree stands centered on its card as far as the column reaches; when it grows or another agent opens it glides to its new place (380ms)",
      "In Modern the cards that are not open step back (320ms on `--ae-ease`): their tile, status sign and ring fade to 60% and the name and cost turn muted, so the open branch stands out while every word stays readable; hover or focus brings a running card forward again; a queued or cancelled lead keeps its faded tile, sign and ring",
      "Nothing on a lead card loops: a running or pending lead shows a still dot in both looks instead of a loader, and the only endless movement in the fleet is the spinner of a running node in the open tree",
      "Hover changes only the shadow or the fill (150ms); nothing moves or changes size",
      "Reduced motion turns it off: the tree, the connector and the glide switch at once, only the color fades stay",
    ],
    responsive: [
      "Adapts to the width of its container, not to the window",
      "From 640px of container width the tree opens to the right of the column of cards (288px in Modern, 280px in Default) and is at most 34rem wide",
      "Narrower, the tree opens under its card, indented, and pushes the agents below down; the header wraps its counts under the title",
      "In Modern every lead card has a fixed height – one line of task, one line of numbers – so nothing jumps when a status changes; long names, models and tasks end in … with the full text on hover",
      "Cards are 96px tall in Modern, well over the 40px touch target; touch screens skip the hover effects",
    ],
    notesForAi: [
      "Pass the whole fleet every time something changes – ids keep the cards in place; build it from the real events of the agents, not from a timer",
      "Give each lead agent and sub-agent `id`, `kind: \"agent\"`, `title` (its name), `description` (its task), `status` and, when known, `model`, `startedAt`, `endedAt`, `cost`, `tokens` and `toolUses`; nest sub-agents in `children`",
      "`cost` is the agent's own spend; the card adds up its branch and the header the whole fleet, so do not pre-sum",
      "Mark agents that wait for a person with `needsAttention` (for example `(agent) => pendingQuestions.has(agent.id)`), not with a status – they read Needs you and lead the phrase of their card",
      "Use `lastActivity` for what a sub-agent does right now; without it the tree shows its `description`; put the error of a failed one in `error`",
      "Put the provider logo in `icon` as a 16px SVG; without it the card shows a robot",
      "Use `onSelect` to open the conversation or detail of a sub-agent and pass it back as `selectedId`; control the open agent with `openId` and `onOpenChange` when another part of the screen needs to open it",
      "Use `formatCost` for credits or another currency, `labels` for the texts of the fleet (`runningCount` is the plain running count of the Modern header) and `treeLabels` for the status words and counts of the tree and the pill – for example `treeLabels={{ statusCompleted: \"Done\" }}`",
      "The two headers count differently on purpose: the Modern `runningCount` leaves out running agents that need you (they are counted in `needsYou`), while the Default `TaskStatusPill` counts every running agent, including those that need you",
      "Not in this version: a row of integration icons before the task of a lead card and an Answer button on a sub-agent that needs you; put a reply action next to the fleet with `onSelect`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "AgentFleet",
      description:
        "Fix: a dimmed card that is also inactive returns to the full name color on hover and focus again, as before the last round",
    },
    {
      name: "AgentFleet",
      description:
        "Modern: the cards that are not open no longer fade as a whole to half, which dropped their text below 4.5:1. Their tile, status sign and ring fade to 60% and the name and cost turn `--ae-fg-muted`, the same dim as an inactive node of `AgentTree`; a queued or cancelled lead keeps 60% instead of 25% while another is open. Token `--ae-agent-fleet-dim-card-opacity` is removed. Both looks: hover and focus no longer give a queued or cancelled lead the full-strength name of a running one (defect fix). Docs: the main example in Default no longer leaves an empty band above the fleet at 360",
    },
    {
      name: "AgentFleet",
      description:
        "Modern: while one lead agent is open, every other lead card fades as a whole to half (320ms), not only its tile, sign and ring, so the focused branch stands out as in affectUI; hover and keyboard focus bring a card back. Tokens `--ae-agent-fleet-dim-card-opacity` (`1` in Default) and `--ae-agent-fleet-inactive-opacity` (the tile of a queued or cancelled lead). Default is unchanged",
    },
    {
      name: "AgentFleet",
      description:
        "New fleet of lead agents: a column of cards with the model, a status badge, the task, the most urgent sub-agent phrase (needs you, failed, running, done) with a progress ring, the cost of the branch and the live time; a click opens that agent's sub-agents as an `AgentTree` beside the column, centered on its card, with a drawn connector, or under the card when narrow. The header sums up agents, sub-agents, who needs you and the total cost, with a `TaskStatusPill` in Default and a plain running count in Modern. Controlled or uncontrolled open agent, `needsAttention`, `onSelect`, `formatCost`, loading, empty and error states, `labels` and `treeLabels`, 29 component tokens; Modern follows the affectUI agent fleet: 288×96px cards, 56px gap, others fading back, connectors in the colour of `AgentTree`",
    },
  ],
  components: ["AgentFleet"],
};

export const heights: UnitHeights = {
  "agent-fleet": {
    default: "clamp(620px, calc(780px - (100vw - 1080px) * 40), 780px)",
    modern: "clamp(620px, calc(1040px - (100vw - 1080px) * 40), 1040px)",
  },
  "AgentFleet/needs-you": "720px",
  "AgentFleet/folded": "640px",
  "AgentFleet/credits": "560px",
  "AgentFleet/narrow": "920px",
  "AgentFleet/long": "600px",
  "AgentFleet/states": "860px",
};
