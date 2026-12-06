import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'FindingsFeed',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

import { FindingsFeed, type Finding, type FindingsAgent } from "@sinups/ai-kit";

const agents: FindingsAgent[] = [
  { id: "auditor", name: "Auditor", color: "orange", step: "Tracing calls in Vault.withdraw", done: 5, total: 24 },
  { id: "fuzzer", name: "Fuzzer", step: "Fuzzing transfer with 10k inputs", done: 4, total: 18 },
  { id: "prover", name: "Prover", color: "blue", step: "Proving totalSupply invariant", done: 2, total: 12 },
  { id: "gas", name: "gas-review", displayName: "Gas review", color: "teal", step: "Profiling storage reads", done: 3, total: 10 },
];

const findings: Finding[] = [
  { id: "reentrancy", severity: "critical", title: "Reentrancy in withdraw()", agentId: "auditor", path: "contracts/Vault.sol", line: 142, at: "2026-12-05T11:59:57Z" },
  { id: "transfer", severity: "warning", title: "Return value of transfer not checked", agentId: "fuzzer", path: "contracts/Token.sol", line: 88, at: "2026-12-05T11:59:59Z" },
  { id: "immutable", severity: "note", title: "Constant could be immutable", agentId: "gas", path: "contracts/Pool.sol", line: 12, at: "2026-12-05T11:59:15Z" },
];

export function VaultAudit() {
  return <FindingsFeed agents={agents} findings={findings} onOpen={(finding) => openFile(finding.path, finding.line)} />;
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Use FindingsFeed when several agents check one thing in parallel – a security review, a code audit, a test run, a data check – and people want to follow along without reading every step. The header sums it up: the title (`title`, `Verification` by default), the checks done of all agents ("14 of 64 checks") and the number of critical findings and warnings. Below it there is one calm row per agent (`agents`): its avatar (`AgentAvatar` from `name`, `displayName`, `color` and `icon`), what it is doing now (`step`), a progress bar and `done/total`, and how many critical findings and warnings it has found. An agent is running until `done` reaches `total` and done after that; set `status` to `pending` or `error` when it waits or fails – a failed agent gets a red bar. Under the agents, "Latest findings" lists the newest `findings` first: a severity mark (`critical`, `warning`, `note`), the text, the agent, the file and line (`path`, `line`; the last part of the path is shown, the full path on hover) and the age. The feed shows at most `rows` findings (4 by default) and grows to that height as they come in; a new id slides in at the top and pushes the oldest one out. Pressing an agent shows only its findings and dims the other rows; pressing it again, or the × on the agent chip next to the title, shows all again. The filter works controlled (`filter` + `onFilterChange`) or uncontrolled (`defaultFilter`). With `onOpen` every finding is a button that opens it. States: `loading` shows three placeholder rows, `error` with `onRetry` shows a row with Retry, no agents shows an empty block, and an empty feed says that nothing was found yet. Ages are compact (`now`, `45s`, `2m`) and refresh every second unless you pass `now`; `formatTime` and `labels` change every text.',
      },
      {
        type: 'example',
        title: 'Findings as they come in',
        previewId: 'FindingsFeed/live',
        code: `const [agents, setAgents] = useState<FindingsAgent[]>(initialAgents);
const [findings, setFindings] = useState<Finding[]>([]);

run.on("progress", ({ agentId, done, step }) =>
  setAgents((current) => current.map((agent) => (agent.id === agentId ? { ...agent, done, step } : agent)))
);
run.on("finding", (finding) => setFindings((current) => [...current, finding]));

<FindingsFeed agents={agents} findings={findings} />`,
      },
      {
        type: 'example',
        title: 'Filtered by an agent, findings that open',
        previewId: 'FindingsFeed/filter',
        code: `const [filter, setFilter] = useState<string | null>("fuzzer");

<FindingsFeed
  agents={agents}
  findings={findings}
  rows={3}
  filter={filter}
  onFilterChange={setFilter}
  onOpen={(finding) => openFile(finding.path, finding.line)}
/>`,
      },
      {
        type: 'example',
        title: 'Loading, nothing found yet, no agents and error',
        previewId: 'FindingsFeed/states',
        code: `<FindingsFeed agents={[]} findings={[]} loading title="Security review" />
<FindingsFeed agents={startingAgents} findings={[]} title="Data checks" />
<FindingsFeed agents={[]} findings={[]} title="Test run" />
<FindingsFeed agents={[]} findings={[]} title="Code audit" error="Could not load the checks of this run." onRetry={reload} />`,
      },
      {
        type: 'example',
        title: 'Narrow, a failed agent and long text',
        previewId: 'FindingsFeed/narrow',
        code: `<div style={{ width: 360 }}>
  <FindingsFeed
    title="Verification of the vault contracts"
    agents={[
      auditor,
      { ...fuzzer, displayName: "Property-based fuzzer with a long name", status: "error", step: "Stopped: the node ran out of memory" },
      { ...gas, done: 10, step: "All checks done" },
    ]}
    findings={findings}
  />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  FindingsFeed: {
    whenToUse: [
      'Several agents check, audit or verify one thing in parallel and people want to follow along without drowning in detail',
      'Security reviews, code audits, test runs, data checks – anything that turns up findings with a severity as it goes',
      'A live panel next to the transcript or on a run page that shows who is how far and what was found last',
    ],
    whenNotToUse: [
      'It matters who started whom – use `AgentTree`',
      'The timeline of the run matters – use `DiffTimeline` or `ToolActivity`',
      'One agent and its steps – use `AgentStatus`, `ToolGroup` or `ProgressTracker`',
      'Findings people must decide on one by one – use `ApprovalQueue`; comments on lines of a diff – use `DiffReview`',
      'Changes an agent made in other systems – use `ChangeLedger`',
    ],
    keyboard: [
      {
        keys: ['Tab'],
        action:
          'Moves through the agents, the × of the agent filter and, with `onOpen`, the findings in the feed',
      },
      {
        keys: ['Enter', 'Space'],
        action:
          'On an agent: shows only its findings, again: all of them; on the ×: shows all and returns focus to the agent; on a finding: opens it',
      },
    ],
    accessibility: [
      'The feed is a `section` named by its title; the agents are a list named "Agents" and the findings a list named "Latest findings"',
      'Agents are toggle buttons (`aria-pressed`) named with everything their row shows: name, step, status when it is not running, checks done of all, and the counts ("Auditor, Tracing calls in Vault.withdraw, 5 of 24 checks, 1 critical, 0 warnings")',
      'Every finding starts with its severity as a word for screen readers ("Critical: Reentrancy in withdraw()"); the mark is hidden, colour never carries the severity alone',
      'A finding that arrives after the first render is announced in a polite live region with its severity, text and agent',
      'The finding that slid out of the feed stays for its fade but is `aria-hidden` and `inert`',
      'Other agents are dimmed by their avatar, bar and counts only; names and steps keep a contrast of at least 4.5:1. This is a deliberate difference from affectUI, which fades the whole row: the chosen agent stands out a little less, but every name stays readable. In forced colors the chosen agent gets an outline and the bars are drawn in CanvasText',
      'Zero counts are muted but keep a contrast of at least 4.5:1 in both looks; only the `·` between the agent and the file is fainter, and it is hidden from screen readers',
    ],
    motion: [
      'A new finding fades and drops into the top of the feed (260ms on `--ae-ease`, 4px and a 2px blur) while the others glide one row down (380ms); the oldest fades out below. The feed grows to `rows` findings in the same 380ms',
      'Progress bars grow in 420ms; a changed step swaps in from 2px below (160ms) and a changed count rolls in (240ms); nothing animates on the first render',
      'One progress event can move several of these at once – a bar, its count, the step, the rows of the feed and the arriving finding – each with its own duration from the vocabulary, all on `--ae-ease`',
      'Filtering dims the other agents in 220ms; the agent chip pops in like every pill of the kit',
      'There is no endless motion: the bars do not shimmer and nothing pulses, so the block is still between events',
      'Reduced motion turns movement off: findings appear in place, bars and counts change at once',
    ],
    responsive: [
      'Fills the width of its container; the layout follows the container, not the viewport',
      'Below 480px of container width the "of 64 checks" summary and the `done/total` counts drop, the bars narrow to 56px and the agent and file of a finding are only read by screen readers, so every row keeps one line',
      'A failed agent is the exception: below 480px its reason wraps under the name and the bar across the full row, up to three lines, so it can be read on touch screens without hover',
      'Below 260px of container width the header totals shorten to a dot and a number ("● 1 ● 1"); screen readers still hear "1 critical, 1 warning"',
      'On touch screens findings are at least 40px tall; agent rows are 48px',
      'Long names, steps, findings and paths end in … with the full text on hover',
      'Broken data holds: a bad date sorts last and shows no age, `done` above `total` is clamped, a filter for an unknown agent shows all findings',
    ],
    notesForAi: [
      'Keep one `FindingsAgent` per agent with a stable `id`; update `done`, `total` and `step` from real progress events, not from a timer',
      'Append a `Finding` when an agent reports it, with a stable `id`, the `agentId` of that agent, the real time in `at` and `path` plus `line` when it points at code',
      'Use `critical` for what must be fixed before shipping, `warning` for what should be looked at and `note` for suggestions',
      'Set `status: "error"` on an agent that failed and put the reason in `step`; `pending` on one that has not started',
      'Pass `onOpen` to jump to the file and line or to show the finding in detail; without it the feed is read-only',
      'Use one FindingsFeed per run; for many runs show a list of runs and open one feed at a time',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'FindingsFeed',
      description:
        'New feed for agents that check something in parallel: a header with the checks done of all agents and the critical and warning counts, a row per agent with its avatar, current step, progress bar, done/total and counts by severity, and "Latest findings" with the severity mark, text, agent, file:line and age. New findings slide in at the top, pressing an agent filters the feed (controlled or uncontrolled), `onOpen` makes findings buttons, loading, empty, no agents and error states, labels for every text and 33 component tokens; Modern follows the affectUI agent findings: 48px agent rows, a 128px tinted bar, 40px finding rows and an uppercase eyebrow',
    },
    {
      name: 'StatusBadge',
      description:
        'New: The label of the `dot` variant reads `--ae-status-badge-dot-label-color`, `--ae-status-badge-dot-label-warning` and `--ae-status-badge-dot-label-danger`, so a component can colour its own totals; every fallback ends in the dimmed colour of before, so Default and Modern of StatusBadge look the same',
    },
    {
      name: 'FindingsFeed',
      description:
        "Fix: Ages come from one age formatter shared with ReviewQueue and CommitTrail (same output as before); `formatTime` is no longer called with a date that does not parse. In Modern the header is 44px with 8px between its parts, like the headers of TraceWaterfall, CommitTrail and CheckpointTrail (was 48px and 10px)",
    },
  ],
  components: ['FindingsFeed'],
};

export const heights: UnitHeights = {
  'findings-feed': '500px',
  'FindingsFeed/live': '580px',
  'FindingsFeed/filter': '520px',
  'FindingsFeed/states': '1010px',
  'FindingsFeed/narrow': '500px',
};
