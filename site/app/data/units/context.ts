import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ContextUsage",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { useState } from "react";
import {
  ContextUsage,
  InputBar,
  getBreakdownTotal,
  type ContextBreakdownGroup,
} from "@sinups/ai-kit";

const initial: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 4_200 },
  { id: "tools", label: "Tools", tokens: 12_800 },
  {
    id: "files",
    label: "Files",
    items: [
      { id: "schema", label: "schema.prisma", tokens: 9_400 },
      { id: "billing", label: "billing.ts", tokens: 21_300 },
    ],
  },
  { id: "conversation", label: "Conversation", tokens: 108_600 },
];

export function Composer({
  onSend,
  onStop,
}: {
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [groups, setGroups] = useState(initial);
  return (
    <InputBar
      status="ready"
      onSend={(message) => onSend(message.content)}
      onStop={onStop}
      rightActions={
        <ContextUsage
          used={getBreakdownTotal(groups)}
          total={200_000}
          breakdown={groups}
          title="Context window"
          model="claude-sonnet-4-5"
          withLabel
          onRemoveItem={(groupId, itemId) =>
            setGroups((current) =>
              current.map((group) =>
                group.id === groupId
                  ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
                  : group,
              ),
            )
          }
          action={{ label: "New chat", onClick: () => setGroups(initial) }}
        />
      }
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'A small ring that shows how full the context window is. `used` and `total` are tokens. Below `warnAt` (0.8) the ring is split by `segments` or by the groups of `breakdown`; from `warnAt` it takes the warning color and from `dangerAt` (0.95) the danger color. Hover or click opens the details. `segments` is a flat list of `{ label, value, color? }`. `breakdown` takes `ContextBreakdownGroup[]` and shows `ContextBreakdown` in the details, 340px wide (400px in the Modern look) and never wider than the screen; `suggestions`, `title`, `model`, `modelIcon`, `action` and `onRemoveItem` are passed on to it: a suggestion is `ContextSuggestion` `{ id?, severity: "info" | "warning" | "critical", title, description?, savings?, action?: { label, onClick } }`, `action` is `ContextBreakdownAction` `{ label, onClick }` for the footer button, and `onRemoveItem(groupId, itemId)` adds a remove button to every item. `onCompact` adds a compact button once usage reaches `warnAt`. It may return a promise: the button stays busy until the promise settles, and the freed tokens are announced. Update `used` inside `onCompact`; when the level drops below `warnAt` the button goes away and focus is already back on the ring. `withLabel` shows the percentage next to the ring and `size` sets the ring in px (20 by default). `labels` replaces the texts: `compact`, `compacting`, `compacted`, `warning`, `danger`, and `breakdown` for the labels of `ContextBreakdown`; `labels.breakdown.summary` also writes the totals line shown without `breakdown`. `ariaLabel` names the ring. `defaultOpened` shows the details on the first render without moving focus into them; `opened` with `onOpenChange(opened)` makes them controlled, for example to open them from a warning elsewhere. `formatTokens(tokens)` writes every token count here and in the breakdown (`176k` and `1.2M` by default). `disabled` dims the ring to half opacity, takes it out of the Tab order, and keeps the details closed on click and hover, even while `opened` is `true`. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. Sized to sit in `InputBar` `rightActions`.',
      },
      {
        type: "example",
        title: "Open over the composer",
        previewId: "ContextUsage/window",
        code: `<InputBar
  status="ready"
  onSend={send}
  onStop={stop}
  rightActions={
    <ContextUsage
      used={used}
      total={200_000}
      breakdown={groups}
      title="Context window"
      model="claude-sonnet-4-5"
      modelIcon={<IconSparkles size={12} />}
      onRemoveItem={removeItem}
      action={{ label: "New chat", onClick: startNewChat }}
      formatTokens={(tokens) => \`\${Number((tokens / 1000).toFixed(1))}K\`}
      withLabel
    />
  }
/>`,
      },
      {
        type: "example",
        title: "Usage levels",
        previewId: "ContextUsage/levels",
        code: `<>
  <ContextUsage used={45_200} total={200_000} segments={segments} withLabel />
  <ContextUsage used={168_000} total={200_000} withLabel onCompact={compact} />
  <ContextUsage used={194_000} total={200_000} withLabel onCompact={compact} />
  <ContextUsage used={0} total={200_000} withLabel />
</>`,
      },
      {
        type: "example",
        title: "With a breakdown",
        previewId: "ContextUsage/breakdown",
        code: `<ContextUsage
  used={117_900}
  total={200_000}
  breakdown={groups}
  suggestions={suggestions}
  title="Context window"
  model="sonnet-4"
  withLabel
/>`,
      },
      {
        type: "example",
        title: "Compacting",
        previewId: "ContextUsage/compacting",
        code: `const [used, setUsed] = useState(176_000);

<ContextUsage
  used={used}
  total={200_000}
  withLabel
  onCompact={async () => {
    const next = await compactConversation();
    setUsed(next.used);
  }}
/>`,
      },
      {
        type: "example",
        title: "Inside InputBar",
        previewId: "ContextUsage/in-input-bar",
        code: `<InputBar
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  contentWidth="100%"
  rightActions={
    <ContextUsage used={used} total={200_000} segments={segments} onCompact={compact} />
  }
/>`,
      },
    ],
  },
  {
    name: "ContextBreakdown",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import React, { useState } from "react";
import { Paper } from "@mantine/core";
import { ContextBreakdown, type ContextBreakdownGroup } from "@sinups/ai-kit";

const initial: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 4_200 },
  {
    id: "files",
    label: "Files",
    items: [
      { id: "billing", label: "billing.ts", tokens: 21_300 },
      { id: "notes", label: "meeting-notes.md", tokens: 15_400 },
    ],
  },
  { id: "conversation", label: "Conversation", tokens: 108_600 },
];

export function Example({ compact }: { compact: () => Promise<number> }) {
  const [groups, setGroups] = useState(initial);

  const withCompact = groups.map((group) =>
    group.id === "conversation"
      ? {
          ...group,
          action: {
            label: "Compact",
            onClick: async () => {
              const tokens = await compact();
              setGroups((current) =>
                current.map((item) => (item.id === "conversation" ? { ...item, tokens } : item)),
              );
            },
          },
        }
      : group,
  );

  return (
    <Paper
      variant="card"
      p="md"
      pb={0}
      maw={420}
      style={{ "--ae-context-breakdown-tray-bleed": "var(--mantine-spacing-md)" } as React.CSSProperties}
    >
      <ContextBreakdown
        title="Context window"
        model="claude-sonnet-4-5"
        action={{ label: "New chat", onClick: () => setGroups(initial) }}
        groups={withCompact}
        total={200_000}
        defaultExpanded={["files"]}
        onRemoveItem={(groupId, itemId) =>
          setGroups((current) =>
            current.map((group) =>
              group.id === groupId
                ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
                : group,
            ),
          )
        }
      />
    </Paper>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'Shows what fills the context window, group by group. A group is `{ id, label, tokens?, items?, color?, action? }`; `tokens` defaults to the sum of `items`, and an item is `{ id, label, tokens, description? }`. A group with `items` expands to them, largest first. `used` defaults to the sum of the groups and `total` is the window size. In the Default look the summary is one line above a stacked bar, and every row has a percent column. In the Modern look the summary is a large number with a percent tag, the bar is a field of 216 cells, and the footer shows the free space; pointing at a group or focusing it lights its cells, dims the others and shows its share. `warnAt` (0.8) and `dangerAt` (0.95) color the percent tag and the footer text. `title`, `model` and `modelIcon` add a heading row. `onRemoveItem(groupId, itemId)` adds a remove button to every item. A group `action` is `{ label, icon?, onClick }` and puts a button in the row; when `onClick` returns a promise the button is busy until it settles, and the freed tokens are shown and announced. `action` is `{ label, onClick }` for the footer button. `suggestions` is a list of `{ id?, severity: "info" | "warning" | "critical", title, description?, savings?, action? }`, sorted critical first, then by `savings`. `expanded` with `onExpandedChange` controls the open groups; `defaultExpanded` sets them once. `variant="compact"` is the form used inside `ContextUsage`: it hides item and suggestion descriptions and bar tooltips. `formatTokens(tokens)` writes every token count (`176k` and `1.2M` by default), for example `175.6K`. In a card, set `--ae-context-breakdown-tray-bleed` to the padding of the card and drop its bottom padding: the footer rule then runs edge to edge. `labels` replaces every text: `summary`, `summaryTotal`, `free`, `share`, `working`, `saved`, `removeItem`, `empty`, `suggestions`, `savings`, `bar`. The component draws no surface of its own: put it in a `Paper variant="card"` or a page section. Pure helpers exported by the package: `getGroupTokens`, `getBreakdownTotal`, `sortBreakdownItems`, `sortSuggestions`, `getGroupShade`.',
      },
      {
        type: "example",
        title: "Context window: remove a file, compact a group",
        previewId: "ContextBreakdown/window",
        code: `<Paper
  variant="card"
  p="md"
  pb={0}
  w={420}
  style={{ "--ae-context-breakdown-tray-bleed": "var(--mantine-spacing-md)" }}
>
  <ContextBreakdown
    title="Context window"
    model="claude-sonnet-4-5"
    modelIcon={<IconSparkles size={12} />}
    groups={groups}
    total={200_000}
    defaultExpanded={["files"]}
    onRemoveItem={removeItem}
    formatTokens={(tokens) => \`\${Number((tokens / 1000).toFixed(1))}K\`}
    action={{ label: "New chat", onClick: startNewChat }}
  />
</Paper>`,
      },
      {
        type: "example",
        title: "Wide, with suggestions",
        previewId: "ContextBreakdown/wide",
        code: `<ContextBreakdown
  groups={groups}
  total={200_000}
  suggestions={suggestions}
  defaultExpanded={["mcpTools"]}
/>`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "ContextBreakdown/narrow",
        code: `<div style={{ width: 360 }}>
  <ContextBreakdown groups={groups} total={200_000} suggestions={suggestions} />
</div>`,
      },
      {
        type: "example",
        title: "Almost full",
        previewId: "ContextBreakdown/full",
        code: `<ContextBreakdown
  title="Context window"
  groups={groups}
  total={200_000}
  action={{ label: "New chat", onClick: startNewChat }}
/>`,
      },
      {
        type: "example",
        title: "Empty",
        previewId: "ContextBreakdown/empty",
        code: `<ContextBreakdown title="Context window" groups={[]} total={200_000} />`,
      },
      {
        type: "example",
        title: "Long names and more than the window holds",
        previewId: "ContextBreakdown/long",
        code: `<ContextBreakdown
  title="Context window of the long-running migration agent"
  model="sonnet-4-extended-1m"
  groups={groups}
  total={1_000_000}
  defaultExpanded={["files"]}
  onRemoveItem={removeItem}
/>`,
      },
      {
        type: "example",
        title: "Inside ContextUsage",
        previewId: "ContextBreakdown/in-context-usage",
        code: `<ContextUsage
  used={117_900}
  total={200_000}
  breakdown={groups}
  suggestions={suggestions}
  title="Context window"
  model="sonnet-4"
  withLabel
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ContextUsage: {
    whenToUse: [
      "A small ring by the composer or in a chat header that shows how full the context window is",
      "Offering to compact the conversation once usage is high",
      "A quick look at what fills the context without leaving the chat: pass `breakdown`",
    ],
    whenNotToUse: [
      "A page or a card that shows what fills the context – use `ContextBreakdown`",
      "One percentage with no details behind it – use Mantine `Progress` or `RingProgress`",
      "Spending and plan limits – use `UsagePanel`",
      "The mark in the transcript where a conversation was compacted – use `CompactBoundary`",
    ],
    keyboard: [
      {
        keys: ["Enter", "Space"],
        action:
          "Opens or closes the details; opened this way, focus is kept inside them. On details opened by the pointer, by `defaultOpened` or by the host through `opened`, moves the focus into them instead of closing them",
      },
      { keys: ["Tab"], action: "Moves through the groups, the remove buttons, the suggestion buttons and the compact button inside the details" },
      {
        keys: ["Escape"],
        action:
          "In the details or on the ring: closes the details and returns focus to the ring, without closing a modal around it",
      },
    ],
    accessibility: [
      "The ring is a button named `Context usage: 64%` with `aria-expanded`; `ariaLabel` replaces the words before the colon",
      "The details are a `dialog` named by the ring",
      "Reaching `warnAt` or `dangerAt`, a compaction in progress and the tokens it freed are announced through a polite status region; the texts come from `labels`",
      "The level is never color alone: the percentage is in the button name and in the details",
      "The compact button moves focus to the ring before it runs, so focus is not lost when the button goes away",
      "Warning and danger text uses `--ae-warning` and `--ae-danger`, which keep 4.5:1 on the surface in both schemes",
    ],
    motion: [
      "The details open with the kit popover animation, 220ms on `--ae-ease`",
      "The ring background changes color in 150ms on hover",
      "A pending `onCompact` shows a spinner in the button; it is the only moving part",
      "With `prefers-reduced-motion` the details appear at once and the spinner stands still",
    ],
    responsive: [
      "The ring is 28px in the Default look and 32px in the Modern look; in the Modern look its hover area has the 8px field radius of the attach and send buttons next to it; on a touch screen the target is at least 40px",
      "Details with a `breakdown` are 340px wide (400px in Modern) and shrink to the screen width minus 32px; other details never exceed that width either. Near the edge of the screen the details move in so 16px stay free on that side",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `used` and `total` in tokens from the real usage of the last model response; `warnAt` and `dangerAt` are ratios (0.8 and 0.95)",
      "`segments` is `{ label, value, color? }[]`. `breakdown` is `ContextBreakdownGroup[]` and replaces `segments` in the details",
      "`suggestions` is `ContextSuggestion[]`: `{ id?, severity: 'info' | 'warning' | 'critical', title, description?, savings?, action?: { label, onClick } }`. `action` is `ContextBreakdownAction`: `{ label, onClick }`",
      "Leave out `opened` and `onOpenChange` unless the host opens the details from elsewhere; hover and click on the ring work without them",
      "Percents are whole numbers; a share above 0 and under 1% reads `<1%` and one above 99% that is not full reads `>99%`, so `100%` always means the window is full",
      "`onCompact` must update `used` itself. Return the promise of the request so the button shows the busy state; when usage falls below `warnAt` the button disappears",
      "Do not render a second compact button next to the ring; the details already have one",
      "Translate with `labels` (`compact`, `compacting`, `compacted`, `warning`, `danger`, `breakdown`) and `ariaLabel`",
      "Use `defaultOpened` only for a demo or a first-run hint; it never takes focus. To open the details from elsewhere, pass `opened` and update it in `onOpenChange`, otherwise the ring cannot close them. Details opened through `opened` or `defaultOpened` do not take the focus either; only a click on the ring moves focus into them",
      "The details pick their side when they open and keep it while open: opened while the ring is off screen, for example with `defaultOpened` far down a long page, they can stay below the ring although there is room above. Open them when the ring is on screen",
      "In controlled mode the host may close the details itself (`opened={false}` after an action) or decline an open: the next click on the ring asks to open again with `onOpenChange(true)`, and only a click opens them with a focus trap",
      "`InputBar` `onSend` receives `{ role: \"user\", content }`, not a string: pass `(message) => onSend(message.content)` when your handler takes text",
      "Pass `formatTokens` once to change how counts read (for example `175.6K`); it reaches the breakdown too, so do not format numbers inside `labels`",
    ],
  },
  ContextBreakdown: {
    whenToUse: [
      "A card or a settings page that shows what fills the context window, group by group",
      "Letting people free space: remove an attached file, compact one group, follow a suggestion",
      "The details of `ContextUsage`: pass `breakdown` there and this component is rendered for you",
    ],
    whenNotToUse: [
      "One number for how full the context is – use `ContextUsage` without `breakdown`",
      "Spending and plan limits – use `UsagePanel`",
      "A log of what entered the context turn by turn – use `ContextEventRow`",
      "Nested data deeper than group and item: only two levels are shown",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through expandable groups, group actions, remove buttons, suggestion buttons and the footer button" },
      { keys: ["Enter", "Space"], action: "On a group with items: expands or collapses it; on a button: runs it" },
    ],
    accessibility: [
      "The usage bar is one image named by `labels.bar` and the summary, for example `Context usage by group: 118k / 200k tokens · 59%`; its sections and the field of cells are hidden, because every number is in the rows below",
      "Expandable groups are buttons with `aria-expanded` and `aria-controls`; a closed list is `inert`",
      "A group with an `action` keeps its token count as the description of the group button",
      "After an item is removed focus moves to its group, not to the page",
      "A pending group action sets `aria-busy` on its button; `labels.working` and then `labels.saved` are announced through a polite status region",
      "A suggestion's severity is a color dot; screen readers hear it as hidden text before the title (`labels.severity`: `Critical`, `Warning`, `Info`)",
      "Truncated names carry the full text in `title`",
    ],
    motion: [
      "A group unfolds in 420ms on `--ae-ease` and its chevron turns in 360ms",
      "Pointing at a group dims the other rows and cells in 220ms and scales its cells to 1.1",
      "The arrow of the footer button moves 2px on hover in 220ms",
      "A pending group action shows a spinner in its button; nothing else moves while it runs",
      "With `prefers-reduced-motion` groups open at once, cells do not scale and the spinner stands still; color changes stay",
    ],
    responsive: [
      "A single column that fits a 296px card; long names truncate and numbers keep their width",
      "The field of cells is 36 across and 24 across when it is narrower than 280px",
      "On a touch screen group rows are at least 40px high and suggestion buttons at least 40px",
      "Modern: rows 32px, items 28px, 13px text; Default: 26px rows with a percent column",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`used` defaults to the sum of the groups; pass it only when the model reports a different total",
      "Group colors come from `--ae-chart-1` to `--ae-chart-6` by position; set `color` on a group only to pin it",
      "`onRemoveItem` and group `action.onClick` must update `groups` themselves. Return the promise of the request from `action.onClick` and update `groups` before it resolves, so the freed tokens are reported",
      "Catch errors inside `action.onClick`; a rejected promise only clears the busy state",
      "Wrap it in `Paper variant=\"card\"` for a standalone card; the component has no surface of its own",
      "Use `expanded` and `onExpandedChange` to control open groups, or `defaultExpanded` to open some once",
      "In a `Paper` card set `--ae-context-breakdown-tray-bleed` to the card padding and `pb={0}`, so the footer rule meets both edges; inside `ContextUsage` this is already done",
      "`formatTokens` changes every count, including the ones in `labels` templates",
      "Translate with `labels`; `summary` takes `{used}`, `{total}`, `{percent}`, `share` takes `{label}` and `{percent}`, `free`, `saved` and `savings` take `{tokens}`; `severity` is a full `{ info, warning, critical }` object",
      "A suggestion is `{ id?, severity: 'info' | 'warning' | 'critical', title, description?, savings?, action?: { label, onClick } }`; suggestions are sorted critical first, then by `savings`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ContextUsage",
      description:
        "New: `disabled` prop dims it to half opacity, takes it out of the Tab order and keeps the details closed on click and hover, even while `opened` is true. Default change: inside a disabled InputBar the ring is now disabled unless it gets `disabled={false}` (see the InputBar entry). Elsewhere nothing changes without the prop",
    },
    {
      name: "ContextUsage",
      description:
        "Modern look: the ring button has the 8px field radius of the attach, mic and send buttons in the composer toolbar instead of a circle, so its hover area matches theirs. New token `--ae-context-usage-trigger-radius`",
    },
    {
      name: "ContextUsage",
      description:
        "Fix: Enter or Space on the ring of details opened by the pointer, by defaultOpened or by the host now moves the focus into them instead of closing them; before, a keyboard user closed them and needed a second press. Escape on the ring closes the details, also when the focus is not inside them, and does not close a modal around it. A click on the ring still closes them. Nothing changes visually",
    },
    {
      name: "ContextUsage",
      description:
        "Fix: Controlled `opened`: after the host closes the details or declines an open, the next click on the ring opens them again (it took two clicks), and a focus trap is set only for a click open",
    },
    {
      name: "ContextUsage",
      description:
        "Fix: near the edge of the screen the details now keep 16px free, the gutter their maximum width leaves; before they stopped 5px from the edge and at 360px ran 11px past the page padding. Placement elsewhere is unchanged",
    },
    {
      name: "ContextUsage",
      description:
        "New optional props defaultOpened, opened and onOpenChange: the details can open on the first render without taking focus, or be controlled by the host. New optional prop formatTokens writes every count, in the ring details and the breakdown. In the Modern look the details are 400px wide and the footer rule of the breakdown runs edge to edge. The main example is the ring opened over the composer",
    },
    {
      name: "ContextBreakdown",
      description:
        "New optional prop formatTokens. New tokens --ae-context-breakdown-tray-bleed and --ae-context-breakdown-compact-tray-bleed let the footer rule reach the edges of the card; both are 0 by default, so the Default look does not change",
    },
    {
      name: "ContextUsage",
      description:
        "Fix: The details with a breakdown are now 340px wide and stay inside a 360px screen; before they grew to the content and overflowed. In the light scheme warning and danger text, the ring and the compact button pass 4.5:1: warning is a dark amber, danger is red 9; the dark scheme keeps its colors. onCompact may return a promise: the button is busy until it settles and the freed tokens are announced. Focus moves to the ring before compacting, so it is not lost when the button goes away. Level changes are announced. On touch the ring and the compact button are at least 40px. New props title, model, modelIcon, action and onRemoveItem are passed to the breakdown; new labels compacting, compacted, warning, danger. In the Modern look the details are 360px wide",
    },
    {
      name: "ContextBreakdown",
      description:
        "Modern look: In the Modern look the summary is a large number with a percent tag, the bar is a field of cells, rows are 32px with square color marks, the percent column gives way to a footer with the free space, and pointing at a group lights its cells. In both looks: groups unfold on the kit curve in 420ms and the chevron turns in 360ms; the usage bar is one named image instead of unnamed progress bars; the savings of a suggestion sit on their own line; an empty list says so; truncated names have a title; group rows are at least 40px on touch. New optional props: title, model, modelIcon, warnAt, dangerAt, onRemoveItem, action, expanded, onExpandedChange, and action on a group with a busy state for a returned promise. Group colors come from --ae-chart-1 to --ae-chart-6",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "context-usage": "560px",
  "ContextUsage/window": "560px",
  "context-breakdown": "600px",
  "ContextUsage/levels": "260px",
  "ContextUsage/breakdown": "640px",
  "ContextUsage/compacting": "320px",
  "ContextUsage/in-input-bar": "320px",
  "ContextBreakdown/window": "640px",
  "ContextBreakdown/wide": "clamp(800px, calc(1040px - 50vw), 860px)",
  "ContextBreakdown/narrow": "clamp(770px, calc(1040px - 50vw), 860px)",
  "ContextBreakdown/full": "clamp(480px, calc((380px - 100vw) * 100), 530px)",
  "ContextBreakdown/empty": "clamp(330px, calc((380px - 100vw) * 100), 390px)",
  "ContextBreakdown/long": "520px",
  "ContextBreakdown/in-context-usage": "640px",
};
