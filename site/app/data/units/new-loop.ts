import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "AgentLoop",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { AgentLoop, type AgentLoopArtifact, type AgentLoopBack, type AgentLoopStep } from "@sinups/ai-kit";
import { IconAsterisk, IconBrandGithub, IconBrandOpenai } from "@tabler/icons-react";

const steps: AgentLoopStep[] = [
  {
    id: "plan",
    label: "Plan",
    status: "done",
    agent: "Planner",
    model: "Opus 5.5",
    icon: <IconAsterisk color="var(--mantine-color-orange-7)" />,
    summary: "Split the coupon feature into 4 changes",
    durationMs: 66_000,
    tokens: 15_000,
  },
  {
    id: "build",
    label: "Build",
    status: "running",
    model: "GPT-5.1 Codex",
    icon: <IconBrandOpenai />,
    summary: "Adding an error state for expired codes",
    tokens: 104_000,
    tools: [{ name: "GitHub", icon: <IconBrandGithub /> }],
  },
  { id: "qa", label: "QA", status: "done", summary: "6 of 6 checks passed", tokens: 53_000 },
  { id: "review", label: "Review", summary: "Asked for an error state", tokens: 13_000 },
  { id: "security", label: "Security" },
];

const loops: AgentLoopBack[] = [
  { from: "qa", to: "build", count: 2, label: "checks failed", reasons: ["Pay button overlaps the footer", "Total is off by one cent"] },
  { from: "review", to: "build", count: 1, label: "changes requested" },
  { from: "security", to: "build", count: 0, label: "vulnerability" },
];

const artifacts: AgentLoopArtifact[] = [
  { id: "desktop", title: "Checkout · 1440px", caption: "Pending · QA", icon: <IconBrandGithub /> },
  { id: "build-log", title: "Build log", caption: "Ready · Build", href: "https://example.com/builds/42" },
];

export function DevLoop({ elapsedMs }: { elapsedMs: number }) {
  return (
    <AgentLoop
      title="Dev loop"
      subtitle="shop · feat/coupons"
      icon={<IconBrandGithub />}
      steps={steps}
      loops={loops}
      durationMs={elapsedMs}
      artifacts={artifacts}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use AgentLoop for a run where agents work in fixed steps – plan, build, test, review, ship – and the run goes back to an earlier step when a later one fails. Import every type from `@sinups/ai-kit` – `AgentLoopStep`, `AgentLoopBack`, `AgentLoopArtifact`, `AgentLoopTarget`, `AgentLoopLabels` – rather than deriving them from `AgentLoopProps`. Pass the `steps` in order: each `AgentLoopStep` is a card with three fixed lines – its one-word `label` with the logo of its model on a small tile (`icon`; without an icon the `model` name is shown in grey) and a status sign on the right, a one-line `summary` (Waiting for its turn by default), and its `tokens` (`–` when unknown) with up to three overlapping tool tiles (`tools`, then `+N`). `status` is `queued` (default, a dashed circle on a quieter card), `running` (a soft wash of the accent, a raised card and a progress bar – `progress` 0–1, or a sweeping bar when left out), `done` (a check, neutral grey in Modern so the accent stays with the running step) or `failed` (a red edge and an error sign). Pass every way the run can go back in `loops`: each `AgentLoopBack` goes `from` a later step `to` an earlier one (or the same one) and is drawn as an arc under the row with a chip `label N×`; `count: 0` draws a possible path (dashed in Default, a plain grey line in Modern, its count in grey), the shortest arcs sit innermost, and when a `count` grows the arc turns to the accent and its number swaps in. Loops to unknown steps, forward loops and repeated ids are left out. The header shows the `title` (Agent loop by default), a grey `subtitle` with an optional `icon`, the iteration (1 + every time the run went back, or `iteration`), the time (`durationMs`) and the tokens (the sum of the steps, or `tokens`), and the state of the run as one badge: Waiting, Running · Build, Done or Failed · QA – the run is running while any step runs, failed when a step failed and none runs, done when every step is done. When the run goes back, set the step it left back to `queued` (its `summary` can keep why, for example `1 of 6 checks failed`) and the step it went back to `running`; `failed` is for a step that stopped the run. Clicking a step or a count – or Enter and Space – opens a card under it and moves focus into it (Esc closes it and returns focus): for a step its status, place, agent and model, summary, time, tokens, how often it ran and its tools; for a count the trigger, the route and the numbered `reasons`. The open card is uncontrolled (`defaultOpened`) or controlled (`opened` + `onOpenedChange`) and is `{ type: \"step\" | \"loop\", id }`; a loop's id is its `id` or `from->to`. Pointing at a step or a count fades the arcs and counts that do not touch it; the step cards stay as they are. From 560px of its own width the cards share one row (up to 260px each) and the arcs run underneath; narrower, the steps stack and the arcs run down the right side with only their counts. `loading`, an empty list of steps and `error` with `onRetry` have their own states, `artifacts` – `AgentLoopArtifact[]`, `{ id, title, caption?, preview?, icon?, href?, onClick? }` – adds a divider, an `Artifacts N` level 3 heading and a grid of preview tiles under the loop (a 16 / 10 preview box – a grey surface or your `preview` thumbnail, cropped with `object-fit: cover`; the preview is `aria-hidden`, so its alt text is never read and the tile is named by `title` and `caption` – then the `icon` and a `title` of up to two lines, and a grey one-line `caption` such as `Pending · QA`; a tile with `href` is a link, with `onClick` a button, otherwise plain; the section is hidden while loading, on error and when the list is empty), `children` go under that (logs, actions), `withCard={false}` drops the card surface inside a host card, and `formatTokens`, `formatDuration` and `labels` change every number and word.",
      },
      {
        type: "code",
        title: "AgentLoopStep and AgentLoopBack",
        content: `type AgentLoopStepStatus = "queued" | "running" | "done" | "failed";

interface AgentLoopTool {
  name: string;               // read out and listed in the card of the step
  icon?: React.ReactNode;     // logo on a 16px tile; the first letter of name by default
}

interface AgentLoopStep {
  id: string;                 // from / to of a loop point at it
  label: string;              // one word: "Plan", "Build", "QA"
  status?: AgentLoopStepStatus; // "queued" by default
  agent?: string;             // "Builder", shown in the card of the step
  model?: string;             // "GPT-5.1 Codex"; the tile's title, or grey text when there is no icon
  icon?: React.ReactNode;     // logo of the model or agent on a tile after the label
  summary?: string;           // one short line; "Waiting for its turn" by default
  durationMs?: number;        // time over all its runs, shown in its card
  tokens?: number;            // tokens over all its runs: 4.8k, 48k, 1.2M
  progress?: number;          // 0–1 on the running step; left out, the bar sweeps
  tools?: AgentLoopTool[];    // up to 3 tiles on the card, then +N
}

interface AgentLoopBack {
  id?: string;                // "<from>-><to>" by default
  from: string;               // the later step the run went back from
  to: string;                 // the earlier step (or the same one) it went back to
  count: number;              // times it went this way; 0 = a possible path it never took
  label?: string;             // trigger: "checks failed"; "went back" by default
  reasons?: string[];         // why, oldest first, numbered in its card
}

type AgentLoopTarget = { type: "step"; id: string } | { type: "loop"; id: string };

interface AgentLoopArtifact {   // exported: import type { AgentLoopArtifact } from "@sinups/ai-kit"
  id: string;
  title: string;              // "Checkout · 1440px"; up to two lines, then …
  caption?: string;           // "Pending · QA"
  preview?: React.ReactNode;  // thumbnail in a 16 / 10 box, cropped to cover; aria-hidden, so its alt is not read
  icon?: React.ReactNode;     // logo on a tile before the title
  href?: string;              // the tile becomes a link
  onClick?: () => void;       // the tile becomes a button (ignored with href)
}`,
      },
      {
        type: "example",
        title: "Finished run",
        previewId: "AgentLoop/finished",
        code: `<AgentLoop
  title="Dev loop"
  subtitle="shop · feat/coupons"
  icon={<IconBrandGithub />}
  steps={finishedSteps}
  loops={[
    { from: "qa", to: "build", count: 2, label: "checks failed", reasons: ["Pay button overlaps the footer at 375px", "Coupon total is off by one cent"] },
    { from: "review", to: "build", count: 1, label: "changes requested", reasons: ["Asked for an error state"] },
    { from: "security", to: "build", count: 0, label: "vulnerability" },
  ]}
  durationMs={720_000}
  artifacts={[
    { id: "desktop", title: "Checkout · 1440px", caption: "Ready · QA", icon: <IconBrandChrome />, preview: <img src={shot} alt="" /> },
    { id: "build-log", title: "Build log", caption: "Ready · Build", icon: <IconBrandVercel />, href: buildUrl },
    { id: "scan", title: "Security scan", caption: "Ready · Security", onClick: openScan },
  ]}
/>`,
      },
      {
        type: "example",
        title: "A failed step",
        previewId: "AgentLoop/failed",
        code: `<AgentLoop
  title="Dev loop"
  steps={steps.map((step) =>
    step.id === "security" ? { ...step, status: "failed", summary: "Token leaks into the client bundle" } : step,
  )}
  loops={loops}
  durationMs={688_000}
/>`,
      },
      {
        type: "example",
        title: "Narrow, stacked",
        previewId: "AgentLoop/narrow",
        code: `<div style={{ width: 360 }}>
  <AgentLoop title="Dev loop" subtitle="shop · feat/coupons" steps={steps} loops={loops} durationMs={505_000} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "AgentLoop/states",
        code: `<AgentLoop title="Dev loop" steps={[]} loading />
<AgentLoop title="Dev loop" steps={[]} />
<AgentLoop title="Dev loop" steps={[]} error="Could not load the run of this branch." onRetry={reload} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  AgentLoop: {
    whenToUse: [
      "Following a run where agents work in fixed steps – plan, build, test, review, ship – and go back when a step fails",
      "Seeing at a glance how often a run went back and why – QA back to Build 2×",
      "Showing what each step spent in tokens and time next to the step, with its model and tools",
    ],
    whenNotToUse: [
      "A plan of tasks that are ticked off without going back – use `PlanTool` or `ProgressTracker`",
      "How long each step took on a time axis – use `TraceWaterfall`",
      "Agents that start sub-agents – use `AgentTree`",
      "A task handed from agent to agent with the context that went along – use `HandoffTrail`",
      "The state of one agent – use `AgentStatus`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the steps (one stop, on the running step first), then through the loop counts" },
      { keys: ["←", "→", "↑", "↓"], action: "Moves to the previous or next step" },
      { keys: ["Home", "End"], action: "Moves to the first or last step" },
      { keys: ["Enter", "Space"], action: "Opens or closes the card of the focused step or count" },
      { keys: ["Esc"], action: "Closes the open card and returns focus to its step or count" },
    ],
    accessibility: [
      "The component is a `section` named by its title; the steps are an ordered list named Steps and the counts a list named “Times the run went back”",
      "A step is a button read as one sentence – “Build, Step 2 of 5: Running. GPT-5.1 Codex. Adding an error state. 104k tokens. Ran 3 times. Tools: GitHub” – with `aria-haspopup=\"dialog\"` and `aria-expanded`",
      "A count reads as its trigger and route – “checks failed: QA back to Build, 2 times”; a count of 0 reads as never",
      "The open card is a dialog named by the step or the trigger; opening it by click or key moves focus into it, so its reasons and tools are read next, and Esc returns focus to the step or count. A card opened by `opened` or `defaultOpened` does not take focus",
      "The state of the run is a polite live region and is announced as it changes – Running · Build, Done, Failed · QA",
      "Status is never colour alone: every step has a sign and its status is in its name; arcs, arrows and the bar are decoration",
      "Artifacts sit under an `Artifacts N` level 3 heading, so heading navigation finds them, and are a list named by it; a tile with `href` is a link and with `onClick` a button, named by its title and caption; the preview is `aria-hidden` decoration, so put what matters in `title` and `caption`",
      "Summaries, tokens and counts keep a contrast of 4.5:1; touch screens get a 40px hit area around each count; in forced colours cards and counts get a border and the last way back uses the highlight colour",
    ],
    motion: [
      "On first view the steps come in one after another (in, 260ms, 30ms apart), the arcs draw themselves (draw, 320ms) and the counts pop in (pop, 220ms), all on `--ae-ease`",
      "When the run goes back, that arc turns to the accent and its count swaps in (swap, 160ms)",
      "The running step without `progress` sweeps its bar on the shimmer timing (2s, linear) – the only endless motion of the loop; with `progress` the bar simply fills",
      "Pointing at a step or a count fades the lines of the unrelated arcs in 150ms, their counts keep full contrast; hover changes shadow and fill in 150ms",
      "Artifact tiles come in on the same in (260ms); a link or button tile takes the hover surface in 150ms",
      "Reduced motion turns it all off – steps, arcs and counts simply change; the bar stands still",
    ],
    responsive: [
      "Fills the width of its container and adapts to that width, not to the window; it never scrolls sideways",
      "From 560px the steps share one row, each card at most 260px; narrower, the steps stack and the arcs run down the right side with only their counts – the trigger is in the name of the count and in its card",
      "Every card keeps three fixed lines and a fixed height, so nothing jumps as a step changes; long labels and summaries end in … with the full text on hover",
      "Tool tiles give way before the tokens; tokens are short – 4.8k, 48k, 1.2M",
      "The header wraps: the numbers and the run status go under the title on narrow widths",
      "Artifact tiles line up with the step columns on a wide card, never get narrower than 128px (120px in Modern) and keep at least two in a row on a phone; titles wrap to two lines and captions stay on one, both then end in …",
    ],
    notesForAi: [
      "Keep `label` to one word – Plan, Build, QA – and `summary` to one short line from the agent's own last message or tool result",
      "Set each step's `status` from the run's events; mark the step that is working as `running` and, if the agent reports it, pass `progress` 0–1; never move the bar with a timer",
      "When a later step sends the run back, set that step to `queued` again (keep why in its `summary`), the earlier step to `running`, and add 1 to the `count` of the matching loop. Use `failed` only for a step that stopped the run – while any step is `running` the header says Running",
      "Count each time the run went back from the run's events and pass it as `count` on the matching `loops` entry, with the reason pushed to `reasons`; keep the same `id` (or from/to) so the arc turns to the accent and its count swaps in",
      "Pass the loops that never fired with `count: 0` so people see the possible paths; do not pass forward moves – the row already shows them",
      "Pass `tokens` and `durationMs` per step summed over all its runs and `durationMs` for the whole run; the iteration and the total tokens are computed unless you pass them",
      "Pass the run's outputs as `artifacts` with a stable `id`; set `caption` from the step that makes it (`Pending · QA` → `Ready · QA`) and give `preview` an `<img alt=\"\">` once the file exists (the box is 16 / 10 and hidden from screen readers, so never rely on its alt text); open it with `href` or `onClick`, never both. Use `children` only for other content, and `withCard={false}` when the loop sits inside another card",
      "Icons: pass one-colour Tabler glyphs with a `color` prop or full-colour logos; the tile sizes them, so pass no `size`. Use `formatTokens`, `formatDuration` and `labels` for other units and languages",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "AgentLoop",
      description:
        "Modern: the loop card takes the panel radius of the kit (`--ae-tool-radius`) and the panel padding (`--ae-space-lg`) instead of 14px and 22–24px, so it lines up with RunRecap, JobQueue and AgentLanes on one operations screen. Default is unchanged",
    },
    {
      name: "AgentLoop",
      description:
        "New: Artifacts: an optional `artifacts` list draws a divider, an `Artifacts N` level 3 heading, tile titles of up to two lines and preview tiles with icon, title and caption under the loop, like the affectUI agent loop; the live example no longer has a Replay button and starts over by itself. New agent loop: a row of step cards – Plan, Build, QA, Review, Security – each with its model, summary, tokens, tools and a status sign, the running one washed with the accent and carrying a progress bar; under the row a counted arc for every way the run went back, dashed in Default and plain grey in Modern when it never fired, in the accent when it just did; finished steps take a neutral check in Modern. Header with iteration, time, tokens and the run state; cards for steps and counts open on click or Enter, controlled or not; arrow keys, Home and End move between steps. Stacks with the arcs on the right under 560px. Loading, empty and error states, a slot under the loop, labels for every text and 35 component tokens; Modern follows the affectUI agent loop: 14px card, 92px step cards 18px apart, 1.5px arcs 26px apart, 20px count chips",
    },
  ],
  components: ["AgentLoop"],
};

export const heights: UnitHeights = {
  "agent-loop": "calc(610px + clamp(0px, calc((1140px - 100vw) * 1000), 140px) - clamp(0px, calc((1024px - 100vw) * 1000), 140px) + clamp(0px, calc((900px - 100vw) * 1000), 130px) + clamp(0px, calc((768px - 100vw) * 1000), 600px))",
  "AgentLoop/finished": "calc(610px + clamp(0px, calc((1140px - 100vw) * 1000), 140px) - clamp(0px, calc((1024px - 100vw) * 1000), 140px) + clamp(0px, calc((900px - 100vw) * 1000), 130px) + clamp(0px, calc((768px - 100vw) * 1000), 600px))",
  "AgentLoop/failed": "calc(375px + clamp(0px, calc((768px - 100vw) * 1000), 395px))",
  "AgentLoop/narrow": "770px",
  "AgentLoop/states": "calc(650px + clamp(0px, calc((768px - 100vw) * 1000), 455px))",
};
