import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'TextShimmer',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { TextShimmer } from "@sinups/ai-kit";

export function Example() {
  return (
    <TextShimmer as="span" duration={1.4}>
      Syncing metadata
    </TextShimmer>
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Make a short label read as live: the text is drawn in the muted color and a light band sweeps across it every `duration` seconds (`2` by default). It is the building block of in-progress labels in the kit: ToolRowBase, ToolCallCard, HookActivity and AgentStatus use it, so a custom status that uses it matches them. `as` renders another element (`span` by default), `delay` holds the first sweep back in seconds, and shimmers on one screen share a phase unless `delay` is set. The text stays real text, so it can be selected and is read normally by screen readers. With `prefers-reduced-motion` the sweep stops and the text stays in the muted color. `spread` (`100` by default) only sets the `--ae-shimmer-spread` variable on the element; the built-in band does not read it, so the highlight has a fixed width of about 60% of the text in every case. The same recipe is used in both looks, only the colors follow the theme.',
      },
      {
        type: 'example',
        title: 'Inline status',
        previewId: 'TextShimmer/inline',
        code: `<Group gap={8}>
  <Text size="sm" c="dimmed">
    Status
  </Text>
  <Text size="sm" span>
    <TextShimmer as="span" duration={1.4}>
      Syncing metadata
    </TextShimmer>
  </Text>
</Group>`,
      },
      {
        type: 'example',
        title: 'Delayed shimmer',
        previewId: 'TextShimmer/delayed',
        code: `<Text size="sm">
  <TextShimmer as="span" duration={2.2} delay={0.6}>
    Calculating risk score
  </TextShimmer>
</Text>`,
      },
      {
        type: 'example',
        title: 'Fast shimmer',
        previewId: 'TextShimmer/fast',
        code: `<Text size="sm">
  <TextShimmer as="span" duration={0.9}>
    Rapid sync
  </TextShimmer>
</Text>`,
      },
    ],
  },
  {
    name: 'ContextEventRow',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { ContextEventRow } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      <ContextEventRow kind="file" label="src/upload/client.ts" detail="214 lines" />
      <ContextEventRow
        kind="directory"
        label="src/upload"
        items={["client.ts", "retry.ts", "types.ts"]}
      />
      <ContextEventRow kind="skill" label="release-notes" labels={{ skill: "Activated skill" }} />
    </>
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Record something the agent pulled into its context: a file it read, a directory it listed, a memory file, an MCP resource, a skill, or diagnostics. The row shows an icon per `kind`, a verb (`Read`, `Listed`, `Loaded memory`, `Attached`, `Loaded skill`, `Found diagnostics in`) and the label with an optional `detail` after a dot. With a non-empty `items` list the row becomes a button that unfolds the items; it starts closed unless `defaultExpanded`, or is controlled with `expanded` and `onExpandedChange`. Without items it is a static line. Override verbs per kind with `labels`; an unknown kind falls back to the file icon and the kind itself as the verb. The row is one line and truncates its detail, so it fits any width. In the Modern look the row lines up with ThinkingTool and other tool rows (32px, 16px icon in the idle icon color, chevron shown on hover or focus), the verb is a regular-weight step label in the muted text color with the object after it in the main text color, and the items become chips on the tool surface with a hairline ring that flow into rows, hung on a thin rail at 12% ink that runs down from the kind icon. A long name chip is cut to one line with an ellipsis and keeps its full text in a `title`; `diagnostics` items are messages, so they always wrap and are never cut. In Default the items are a column of code chips that wrap long text, and every item also carries its text in a `title`. MessageList renders it automatically for a `{ type: "context-event", kind, label, detail?, items? }` part.',
      },
      {
        type: 'example',
        title: 'All kinds',
        previewId: 'ContextEventRow/kinds',
        code: `<ContextEventRow kind="file" label="src/upload/client.ts" detail="214 lines" />
<ContextEventRow kind="directory" label="src/upload" detail="5 entries" items={files} defaultExpanded />
<ContextEventRow kind="memory" label="AGENTS.md" />
<ContextEventRow kind="mcp-resource" label="postgres://schema/public" />
<ContextEventRow kind="skill" label="release-notes" />
<ContextEventRow kind="diagnostics" label="src/upload/retry.ts" detail="2 errors" />`,
      },
      {
        type: 'example',
        title: 'Long items and a long path',
        previewId: 'ContextEventRow/diagnostics',
        code: `<ContextEventRow
  kind="diagnostics"
  label="src/upload/retry.ts"
  detail="2 errors"
  items={[
    "TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'",
    "TS7006: Parameter 'attempt' implicitly has an 'any' type",
  ]}
  defaultExpanded
/>
<ContextEventRow
  kind="file"
  label="packages/upload-queue/src/internal/persistence/indexed-db-store.ts"
  detail="412 lines"
/>`,
      },
    ],
  },
  {
    name: 'HookActivity',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { HookActivity } from "@sinups/ai-kit";

export function Example() {
  return (
    <HookActivity
      event="PreToolUse"
      status="blocked"
      reason="Writes outside the workspace are not allowed: /etc/hosts"
      hooks={[{ name: "./hooks/guard-paths.sh", durationMs: 35 }]}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Show the hooks that ran for an event, such as `PreToolUse`, `PostToolUse` or `Stop`. `status` is `running` (a spiral loader and a shimmering title, the row cannot be opened), `done`, `blocked` (shield icon and the reason in the warning color) or `error` (warning icon, the reason and per-hook errors in the danger color). A finished row with a `reason` or `hooks` is a button that unfolds them: each hook shows its name, cut with an ellipsis and a `title`, its duration and its error. Blocked and failed rows open on their own, also when the same row first rendered as `running` and then turned `blocked` or `error`; `defaultExpanded` overrides that, and `expanded` with `onExpandedChange` controls it. Titles come from function labels (`running`, `done`, `blocked`, `error`); with no `hooks` the finished title is `Ran Stop hooks` rather than a count of zero, and `getHookActivityTitle` returns the same text for use elsewhere. In the Modern look the row shares the grid of ThinkingTool and other tool rows (32px, 16px icon, chevron on hover or focus), the details line up with the title on a thin rail at 12% ink that runs down from the hook icon, and each duration sits at the end of its row in tabular figures. In Default the duration follows the hook name. MessageList renders it automatically for a `{ type: "hook-activity", event, status, hooks?, reason? }` part. To configure hooks rather than display their runs, use HooksPanel.',
      },
      {
        type: 'example',
        title: 'Statuses',
        previewId: 'HookActivity/statuses',
        code: `<HookActivity event="PreToolUse" status="running" />
<HookActivity
  event="PostToolUse"
  status="done"
  hooks={[
    { name: "npm run lint -- --fix", durationMs: 1_840 },
    { name: "./scripts/format.sh", durationMs: 420 },
  ]}
/>
<HookActivity
  event="PreToolUse"
  status="blocked"
  reason="Writes outside the workspace are not allowed: /etc/hosts"
  hooks={[{ name: "./hooks/guard-paths.sh", durationMs: 35 }]}
/>
<HookActivity
  event="Stop"
  status="error"
  hooks={[{ name: "./hooks/notify.sh", durationMs: 5_000, error: "Command timed out after 5s" }]}
/>`,
      },
      {
        type: 'example',
        title: 'Running, then blocked',
        previewId: 'HookActivity/live',
        code: `const [run, setRun] = useState(0);
const [status, setStatus] = useState<HookActivityStatus>("running");

useEffect(() => {
  const id = window.setTimeout(() => setStatus("blocked"), 1600);
  return () => window.clearTimeout(id);
}, [run]);

<Stack gap="md">
  <Button
    size="compact-sm"
    variant="default"
    disabled={status === "running"}
    onClick={() => {
      setStatus("running");
      setRun((value) => value + 1);
    }}
  >
    Run the hook again
  </Button>
  <HookActivity
    key={run}
    event="PreToolUse"
    status={status}
    reason={status === "blocked" ? "Writes outside the workspace are not allowed: /etc/hosts" : undefined}
    hooks={[{ name: "./hooks/guard-paths.sh", durationMs: 35 }]}
  />
</Stack>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  TextShimmer: {
    whenToUse: [
      'In-progress labels such as `Thinking` or `Running task`',
      'A custom status row that should match the live labels of tool rows and AgentStatus',
    ],
    whenNotToUse: [
      'A full working line with time, tokens and stall detection – use `AgentStatus`',
      'A tool step with an icon, a label and details – use `ToolRowBase`, which already shimmers its label',
      'A standalone loader – use `SpiralLoader` or `Spinner`',
      'Finished states – render plain text',
      'Long sentences – the sweep crawls across them and reads worse',
    ],
    accessibility: [
      'The text stays real text; the highlight is a background clip, so screen readers read it normally',
      'It does not announce itself – put the label in a status region if the change should be heard',
      'Under reduced motion the text stays in the muted color, which keeps at least 4.5:1 in both schemes',
    ],
    motion: [
      'A light band sweeps across the text every `duration` seconds (2 by default, 1.2 inside tool rows), linear and endless',
      'Shimmers on screen share one phase unless `delay` is set',
      'One shimmer per area: next to a spinner, shimmer only one of them',
      'With `prefers-reduced-motion` the sweep stops and the text shows in the muted color',
    ],
    responsive: [
      'Inline, sized by its text; it does not wrap the band to the next line, so keep the label short',
      'Colors follow the nearest `AiKitProvider`, in light and dark and in both looks',
    ],
    notesForAi: [
      'Use `as` to render a different element, for example inside a heading',
      'Drive it from real work: render it while the request runs and swap it for plain text when it ends',
      '`spread` only sets `--ae-shimmer-spread` and does not change the band; tune the speed with `duration`',
    ],
  },
  ContextEventRow: {
    whenToUse: [
      'Recording what the agent pulled into its context: a file, a directory, memory, an MCP resource, a skill or diagnostics',
      'A reasoning trail where each step should read as a short verb and an object',
    ],
    whenNotToUse: [
      'Calls that do work – use the tool components such as `SearchTool` or `GenericTool`',
      'Many reads in a row – let MessageList collapse them with `collapseToolRuns`',
      'A saved memory – use `MemoryNotice`',
      'Context window usage – use `ContextUsage`',
    ],
    keyboard: [
      { keys: ['Tab'], action: 'With items: moves to the row' },
      { keys: ['Enter', 'Space'], action: 'With items: expands or collapses the list' },
    ],
    accessibility: [
      'The verb (`Read`, `Listed`, `Loaded skill`, …) is text, and the kind icon is `aria-hidden`',
      'With items, the row is a button with `aria-expanded` and `aria-controls`; closed items are `inert` and `aria-hidden`',
      'In forced colors the item chips keep an outline in place of their shadow ring',
    ],
    motion: [
      'The items unfold in 380ms and the chevron turns, both on `--ae-ease`',
      'In Modern the chevron fades in on hover or keyboard focus and is always shown on touch',
      'With `prefers-reduced-motion` the unfold and the turn are instant',
    ],
    responsive: [
      'One line at any width; the detail is cut with an ellipsis',
      'Items wrap inside the row: a column in Default where long items break; in Modern chips flow into rows, long names are cut with an ellipsis and keep a `title`, and `diagnostics` messages wrap in full',
      'In Modern the chips keep the row padding at the end, so the ring of a long chip is never clipped',
      'On touch screens an expandable row is at least 40px tall',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'In a chat, emit `{ type: "context-event", kind, label, detail?, items? }`',
      'Override verbs per kind with `labels`, for example `{ file: "Opened" }`',
      'Use `expanded` and `onExpandedChange` to keep the open state when the list re-renders or virtualizes',
      'Put the count in `detail` (`5 entries`) and the names in `items`, not both in the label',
    ],
  },
  HookActivity: {
    whenToUse: [
      'Showing the hooks that ran for an event such as `PreToolUse` or `Stop`',
      'Explaining why a hook blocked an action or failed',
    ],
    whenNotToUse: [
      'Configuring hooks – use `HooksPanel`',
      'A tool call that was rejected by the person – use `ToolResultNotice`',
      'A permission prompt waiting for an answer – use `ToolApproval`',
    ],
    keyboard: [
      { keys: ['Tab'], action: 'When finished and with details: moves to the row' },
      {
        keys: ['Enter', 'Space'],
        action: 'When finished and with details: expands or collapses them',
      },
    ],
    accessibility: [
      'The outcome is in the title text (`Blocked by PreToolUse hook`), with an icon, not color alone',
      'The row is a button with `aria-expanded` when it has details; closed details are `inert`',
      'A cut hook name keeps the full name in its `title`',
      'The blocked reason uses the warning color and errors the danger color; both keep at least 4.5:1 on the surface in light and dark',
    ],
    motion: [
      'While `running`, a spiral loader turns and the title shimmers',
      'Details unfold in 380ms and the chevron turns, both on `--ae-ease`',
      'With `prefers-reduced-motion` the loader stays still, the shimmer stops and the unfold is instant',
    ],
    responsive: [
      'One row; hook names cut with an ellipsis, reasons and errors wrap and break long words',
      'On touch screens an expandable row is at least 40px tall',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'In a chat, emit `{ type: "hook-activity", event, status, hooks?, reason? }` and update the same part when the hook ends',
      '`blocked` and `error` rows open on their own, also after `running`; pass `defaultExpanded={false}` to keep them closed',
      '`running` rows cannot be expanded; send `hooks` with `durationMs` when they finish',
      'Titles come from function labels; `getHookActivityTitle` returns the same text for use elsewhere',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ContextEventRow',
      description:
        'Modern look: the row shares the grid of ThinkingTool (32px, 8px padding, 16px icon in the idle icon color, chevron on hover or focus), the verb is regular weight in the muted text color and the object follows in the main text color, and the items are chips on the tool surface with a hairline ring that flow into rows on a 12% ink rail from the kind icon; a long name is cut and keeps its text in a `title`, `diagnostics` messages wrap in full. Every item carries its text in a `title` in both looks. New optional props `expanded` and `onExpandedChange` for a controlled row. Item chips keep an outline in forced colors in Modern',
    },
    {
      name: 'HookActivity',
      description:
        'Fix: A row that first rendered as `running` and then turned `blocked` or `error` now opens like one that arrived blocked. A finished row without `hooks` says `Ran Stop hooks` instead of `Ran 0 Stop hooks`. Cut hook names keep the full name in a `title`. New optional props `expanded` and `onExpandedChange`. Modern look: the ThinkingTool row grid, details aligned with the title on a 12% ink rail from the hook icon, durations at the end of each hook row in tabular figures',
    },
  ],
  components: ['ContextEventRow', 'HookActivity'],
};

export const heights: UnitHeights = {};
