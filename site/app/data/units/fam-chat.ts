import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'ChatHeader',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { ChatHeader, ContextUsage } from "@sinups/ai-kit";
import { ActionIcon, Badge, Group } from "@mantine/core";
import { IconLayoutSidebar, IconLayoutSidebarRight } from "@tabler/icons-react";

export function Example({ toggleSidebar, toggleInspector }: { toggleSidebar: () => void; toggleInspector: () => void }) {
  return (
    <ChatHeader
      title="Flaky upload test in the release pipeline"
      subtitle="claude-opus-5 · acme workspace"
      leftSection={
        <ActionIcon variant="subtle" color="gray" aria-label="Toggle the sidebar" onClick={toggleSidebar}>
          <IconLayoutSidebar size={18} />
        </ActionIcon>
      }
      secondarySection={<Badge size="sm">3 servers</Badge>}
      rightSection={
        <Group gap="sm" wrap="nowrap">
          <ContextUsage used={128_000} total={200_000} />
          <ActionIcon variant="subtle" color="gray" aria-label="Toggle the inspector" onClick={toggleInspector}>
            <IconLayoutSidebarRight size={18} />
          </ActionIcon>
        </Group>
      }
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          "Top bar of a chat surface, above `AgentChat`. `title` is the conversation name and truncates instead of wrapping; `subtitle` is the quiet second line, for example the model and the workspace. `leftSection` holds the leading controls (a sidebar toggle, a back button), `secondarySection` a quiet count or the connection state, `rightSection` the panel buttons, menus and a `ContextUsage`. Use the kit's neutral `Badge` for a count; keep colored badges for a state that needs attention. In a container narrower than 30rem the subtitle and the secondary section are hidden so the title and the right section keep their room; pass `collapseSecondary={false}` to keep them. The header takes its height from `--ae-panel-header-height`, so it lines up with the other panel headers of a layout. The line under it is the kit divider: 1px in the Default look, a 0.5px hairline in the Modern look; `withBorder={false}` removes it. `titleOrder` sets the heading level (`2` by default). Not for the header of a card or a settings section inside the chat: that is a heading in the block itself.",
      },
      {
        type: 'example',
        title: 'Wide',
        previewId: 'ChatHeader/wide',
        code: `<ChatHeader
  title="Flaky upload test in the release pipeline"
  subtitle="claude-opus-5 · acme workspace"
  leftSection={sidebarToggle}
  secondarySection={<Badge size="sm">3 servers</Badge>}
  rightSection={<Group gap="sm" wrap="nowrap"><ContextUsage used={128_000} total={200_000} />{inspectorToggle}</Group>}
/>`,
      },
      {
        type: 'example',
        title: 'Narrow',
        previewId: 'ChatHeader/narrow',
        code: `<div style={{ width: 360 }}>
  <ChatHeader
    title="Flaky upload test in the release pipeline"
    subtitle="claude-opus-5 · acme workspace"
    leftSection={sidebarToggle}
    secondarySection={<Badge size="sm">3 servers</Badge>}
    rightSection={inspectorToggle}
  />
</div>`,
      },
    ],
  },
  {
    name: 'TranscriptSearch',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

import { useState } from "react";
import { TranscriptSearch, stepMatchIndex } from "@sinups/ai-kit";

export function Example({ total, onClose }: { total: number; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  return (
    <TranscriptSearch
      value={query}
      onChange={(value) => {
        setQuery(value);
        setActiveIndex(0);
      }}
      activeIndex={total === 0 ? -1 : activeIndex}
      total={total}
      onNext={() => setActiveIndex((index) => stepMatchIndex(index, total, 1))}
      onPrevious={() => setActiveIndex((index) => stepMatchIndex(index, total, -1))}
      onClose={onClose}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'A find bar for a conversation: query input, a `3/12` counter, previous and next buttons and close. Enter goes to the next match, Shift+Enter to the previous one, Escape closes; while an input method is composing text (Chinese, Japanese, Korean) Enter and Escape stay with the input method. The counter appears once the query is not empty and shows `labels.noResults` (`0/0`) when nothing matches; the arrows are disabled without matches. The component is controlled and does not search by itself. In most apps you do not render it: set `withSearch` on AgentChat or MessageList and Mod+F opens this bar, highlights matches in the transcript and scrolls to the active one. Render it yourself for a custom transcript, using the exported helpers: `findTextMatches` (case-insensitive matches in a string), `findDomMatches` (DOM ranges inside an element, skipping `[data-search-ignore]`) and `stepMatchIndex` (wrap-around navigation). In the Default look the bar has a 1px border and the medium radius; in the Modern look it floats like a popover: no border, the popover shadow, the tool radius, an accent caret, a muted magnifier and tabular digits in the counter. It fits a 360px widget.',
      },
      {
        type: 'example',
        title: 'Custom transcript',
        previewId: 'TranscriptSearch/basic',
        code: `const perMessage = messages.map((text) => findTextMatches(text, query));
const total = perMessage.reduce((sum, ranges) => sum + ranges.length, 0);

<TranscriptSearch
  value={query}
  onChange={setQuery}
  activeIndex={activeIndex}
  total={total}
  onNext={() => setActiveIndex(stepMatchIndex(activeIndex, total, 1))}
  onPrevious={() => setActiveIndex(stepMatchIndex(activeIndex, total, -1))}
  onClose={close}
/>`,
      },
      {
        type: 'example',
        title: 'States: matches, no matches, empty query',
        previewId: 'TranscriptSearch/states',
        code: `<TranscriptSearch value="retry" activeIndex={0} total={6} {...handlers} />
<TranscriptSearch value="timeout" activeIndex={-1} total={0} {...handlers} />
<TranscriptSearch value="" activeIndex={-1} total={0} {...handlers} />`,
      },
    ],
  },
  {
    name: 'StarterCategories',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { useState } from "react";
import { AgentChat, StarterCategories } from "@sinups/ai-kit";

const categories = [
  { id: "code", label: "Code", starters: [{ id: "tests", label: "Write tests for a file", value: "Write tests for " }] },
  { id: "docs", label: "Docs", starters: [{ id: "readme", label: "Draft a README" }] },
];

export function Example({
  send,
  stop,
}: {
  send: (message: { role: "user"; content: string }) => void;
  stop: () => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <AgentChat
      messages={[]}
      status="ready"
      onSend={send}
      onStop={stop}
      draft={draft}
      onDraftChange={setDraft}
      emptyState={{
        title: "What are we working on?",
        content: (
          <StarterCategories categories={categories} onSelect={(item) => setDraft(item.value ?? item.label)} />
        ),
      }}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Starter questions grouped by category for an empty chat. The category row is a group of buttons with `aria-pressed` that control the list under it; the starters are `Suggestions` chips. The first category is picked by default, also when `categories` arrive after the first render (an empty list or a placeholder first, the loaded list later) and when a new list no longer has the picked id; `defaultValue={null}` starts with none, and a category the person cleared stays cleared. When the component picks the first category itself in these cases, an uncontrolled `onChange` hears about it too. Pass `value` and `onChange` to control it; a second click on the picked category calls `onChange(null)`. Put it in `emptyState.content` of `AgentChat`, which renders host content under the greeting in both the `welcome` and `center` layouts, and fill the composer with the picked starter through `draft`. In the Modern look the categories are quiet 28px pills without a ring, 13px labels and muted icons, a level above the outlined starter chips; the picked one is a flat 6% tint, hover a lighter 3% tint. In Windows high contrast the picked category gets a highlight outline. On touch screens every category button is 40px tall.',
      },
      {
        type: 'example',
        title: 'Empty chat with categories',
        previewId: 'StarterCategories/basic',
        code: `<AgentChat
  emptyState={{
    title: "What are we working on?",
    content: <StarterCategories categories={categories} onSelect={(item) => setDraft(item.value ?? item.label)} />,
  }}
  draft={draft}
  onDraftChange={setDraft}
  {...chat}
/>`,
      },
      {
        type: 'example',
        title: 'None picked, centered',
        previewId: 'StarterCategories/none',
        code: `<StarterCategories
  categories={categories}
  defaultValue={null}
  align="center"
  onSelect={(item) => setPicked(item)}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  MessageList: {
    accessibility: [
      'The list is a `log` with `aria-live="off"` and `aria-busy` while streaming, so tokens are not read one by one',
      'When an answer ends, one polite hidden status reads `labels.answerReady`, `answerFailed` or, after `stopped`, `answerStopped`',
      'The copy toolbar under a message is a `toolbar` named by `labels.messageActions`',
      'The copy button is in the Tab order: the toolbar shows while focus is inside it, so a keyboard user can copy an answer without hovering',
    ],
    motion: [
      '`animateAppearance` fades new messages and parts in over 150 ms; the transcript present at mount does not animate',
      '`frameBatched` releases streamed text in whole words once per frame',
      'Both are off in a standalone `MessageList` until you pass `true`; with `prefers-reduced-motion` the fade is off and text commits at once',
      'The copy button scales to 0.97 when pressed, over 150 ms on the kit curve; with `prefers-reduced-motion` it only fades',
    ],
  },
  AgentChat: {
    motion: [
      '`animateAppearance` fades a newly arrived message or part in over 150 ms; the transcript on screen at mount never animates',
      '`frameBatched` types the streaming answer out in whole words once per frame, and the newest words fade in over 100 ms',
      'Welcome actions fade their background over 120 ms, on the kit curve in the Modern look',
      'With `prefers-reduced-motion` the fade-ins are off and buffered text is committed at once',
    ],
    responsive: [
      "Fills its container; `contentWidth` sets the transcript and composer column, for example `760` or `'100%'`",
      'The welcome layout lifts the greeting less in containers narrower than 600px, keeping it close to the composer',
      '`alignComposer` keeps the composer aligned with the transcript when a scrollbar takes width',
      'Welcome starter actions are 36px tall, 40px on touch screens in both looks',
      'In the Modern look the welcome avatar is one flat 42px rounded tile with a 4% fill, as in the empty state; starter actions use the control radius, a 3% hover and 16px muted icons, the focus ring takes the kit focus color and a text badge is an accent tint',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
  },
  ChatHeader: {
    accessibility: [
      'Renders a `header` element named by `labels.header` (`Chat header` by default)',
      'The title is a real heading, `h2` by default; set `titleOrder` to fit the page outline',
      'Truncation is visual only – screen readers still get the full title and subtitle; a string title or subtitle also gets its full text as a `title` tooltip for pointer users',
    ],
    responsive: [
      'In a container narrower than 30rem the subtitle and `secondarySection` are hidden; `collapseSecondary={false}` keeps them',
      'The title truncates instead of wrapping; `rightSection` always stays at the end',
      'Height comes from `--ae-panel-header-height`; `withBorder` draws the kit divider under the header: 1px in the Default look, a 0.5px hairline in the Modern look',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
  },
  TranscriptSearch: {
    keyboard: [
      { keys: ['Enter'], action: 'Calls `onNext`, unless an input method is composing text' },
      { keys: ['Shift', 'Enter'], action: 'Calls `onPrevious`' },
      { keys: ['Escape'], action: 'Calls `onClose`, unless an input method is composing text' },
    ],
    accessibility: [
      'The bar has `role="search"` and the input is named by `labels.input`',
      'The `3/12` counter is a polite live region: moving between matches and later changes of the count are announced. The counter mounts together with its first value, so the very first count after typing into an empty bar may not be read out',
      'Previous, next and close are icon buttons with `aria-label`s; previous and next are disabled without matches',
      'Enter and Escape are left to an input method while it composes text, so CJK input is not cut off',
      'The bar carries `data-search-ignore`, so its own text is never counted as a match',
    ],
    responsive: [
      'One row that never wraps; the input shrinks first, so the bar fits a 360px widget',
      'Previous, next and close have a 40px touch zone on touch screens, in both looks; the visible buttons keep their size',
      'On touch screens the query is 16px in both looks, so mobile browsers do not zoom in on focus',
      'In the Modern look the bar floats like a popover: no border, the popover shadow and the tool radius; the query is 13px; close is the same subtle icon button as the arrows, in both looks',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
  },
  StarterCategories: {
    motion: [
      'Category buttons fade their background and text color over 150 ms; nothing moves, so reduced motion needs no change',
    ],
    responsive: [
      'Takes the full width; the category row and the starter chips wrap onto more lines',
      '`align="center"` centers both rows for the centered empty-state layout',
      'Category buttons are 40px tall on touch screens',
      'In the Modern look categories are quiet 28px pills without a ring, 13px labels and muted icons; the picked one is a flat 6% tint, hover 3%, fades on the kit curve',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'Fill the composer from `onSelect` through the `draft` prop of `AgentChat`',
      '`value` and `onChange` control the picked category; `null` means none is picked',
      'The first category is picked by default, also when the list loads after the first render; pass `defaultValue={null}` to start with none',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'MessageList',
      description:
        'In both looks the copy button under a message is reachable with Tab (it had `tabIndex={-1}`), the toolbar shows while focus is inside it, the press scale runs on the kit curve instead of `ease-out`, and with `prefers-reduced-motion` the button and its icons no longer scale',
    },
    {
      name: 'StarterCategories',
      description:
        'In the Modern look categories are quiet 28px pills without a ring, 13px labels, muted icons, a flat 6% tint when picked, a 3% hover on the kit curve. In Windows high contrast the picked category gets a highlight outline. In both looks the first category is picked when `categories` arrive after the first render, or when the list is replaced by one without the picked id, instead of none, and an uncontrolled `onChange` is called with it',
    },
    {
      name: 'TranscriptSearch',
      description:
        'In the Modern look the bar floats like a popover with the tool radius, a 13px query, an accent caret, a muted magnifier, tabular digits in the counter. In both looks Enter and Escape no longer jump or close while an input method composes text, and close is now the same subtle 24px icon button with a 14px cross as the arrows (it was a 22px Mantine close button), so it also gets their hover and 40px touch zone; on touch screens the query is 16px instead of 12px',
    },
    {
      name: 'ChatHeader',
      description:
        "In both looks a string title or subtitle shows its full text as a `title` tooltip when cut. The line under the header is now the kit divider: unchanged 1px in the Default look, a 0.5px hairline in the Modern look. The docs example shows the server count as the kit's neutral badge instead of a teal one",
    },
    {
      name: 'AgentChat',
      description:
        'In the Modern look the welcome avatar becomes one flat 42px rounded tile with a 4% fill, and starter actions get the control radius, a 3% hover on the kit curve, 16px muted icons, the kit focus color and an accent badge. In both looks starter actions are 40px tall on touch screens instead of 36px, so the welcome block sits about 11px higher at 360px',
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  'TranscriptSearch/states': 'clamp(300px, calc(420px - 10vw), 340px)',
  'StarterCategories/none': 'clamp(220px, calc(360px - 15vw), 300px)',
  'StarterCategories/basic': '520px',
};
