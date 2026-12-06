import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "SourceList",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { Paper, Stack, Text } from "@mantine/core";
import { IconBrandNotion, IconBrandSlack } from "@tabler/icons-react";
import { CitedText, SourceList, type CitedSegment, type Source } from "@sinups/ai-kit";

const sources: Source[] = [
  { id: "notion", title: "Offsite plan – shortlist and budget", site: "Notion", url: "https://www.notion.so/offsite-plan", icon: <IconBrandNotion color="var(--ae-fg)" /> },
  { id: "slack", title: "#team-offsite – who can make which dates", site: "Slack", icon: <IconBrandSlack color="var(--mantine-color-grape-6)" /> },
  { id: "wiki", title: "Alfama – the oldest district of Lisbon", url: "https://en.wikipedia.org/wiki/Alfama" },
  { id: "airbnb", title: "Two linked houses in Alfama, sleeps 12", site: "Airbnb" },
];

const answer: CitedSegment[] = [
  { text: "Alfama is the best fit for the 12-person offsite.", cite: ["notion", "wiki"] },
  { item: true, lead: "Dates:", text: "14–16 May works for everyone.", cite: ["slack"] },
  { item: true, lead: "Stay:", text: "two linked houses come to €2,880 for three nights.", cite: ["airbnb"] },
];

export function AnswerWithSources() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <Paper withBorder w={640} maw="100%" p="lg">
      <Stack gap="md">
        <Text fw={500}>Where should we hold the team offsite in Lisbon?</Text>
        <SourceList sources={sources} activeIds={active ? [active] : undefined} onActiveChange={setActive} />
        <CitedText
          sources={sources}
          segments={answer}
          display="name"
          sourcesPosition="none"
          activeSourceId={active}
          onActiveSourceChange={setActive}
        />
      </Stack>
    </Paper>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'SourceList shows the sources an answer came from: numbered source cards with the favicon, the site and a two-line title. The number is the position in `sources`, so it matches the citation markers of `CitedText` and `CitationChip`. In the default `row` layout up to `maxVisible` cards (3) sit side by side, two under 480px of width and one under 240px, and the rest go into a `+N more` tile that opens them in a popover. `layout="chips"` shows one line of compact chips with the favicon, the site and the number, for the foot of a cited answer: chips that do not fit the measured width go into a `+N more` chip (`+N` in Modern), at most `maxVisible` show; the title is read to screen readers. `layout="list"` shows every source as one row: number, favicon, title and site; under 320px of width the trailing site is hidden. A card is a link that opens a safe `http(s)` url in a new tab, and screen readers hear "opens in a new tab" (`labels.newTab`); pass `onSourceClick` to handle the choice yourself. `activeIds` lights cards from outside (a pointed citation) and quiets the favicons of the others in Modern; `onActiveChange` reports the card that is pointed at or focused. `withSummary` adds a head line with the first icons and "3 sources · 12 pages read" (`pagesRead`). States: `loading` shows as many placeholder cards as fit the width, and the `+N` tile too when `loadingCount` (the number of sources you expect) is more than fit, so the row does not jump when the data arrives; an empty list shows `labels.empty`; `error` replaces the cards with a compact danger `Alert` that is announced. The list draws no card of its own; it takes the surface of the message or panel it sits in.',
      },
      {
        type: "example",
        title: "Head line with pages read",
        previewId: "SourceList/summary",
        code: `<SourceList sources={sources} withSummary pagesRead={14} />`,
      },
      {
        type: "example",
        title: "List layout",
        previewId: "SourceList/list",
        code: `<SourceList sources={sources} layout="list" withSummary />`,
      },
      {
        type: "example",
        title: "In a 360px widget",
        previewId: "SourceList/narrow",
        code: `<div style={{ width: 360 }}>
  <SourceList sources={sources} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, empty and error",
        previewId: "SourceList/states",
        code: `<SourceList sources={[]} loading loadingCount={6} />
<SourceList sources={[]} />
<SourceList sources={sources} error="Search failed. Try again in a minute." />`,
      },
      {
        type: "example",
        title: "Long titles and no site",
        previewId: "SourceList/long",
        code: `<SourceList
  sources={[
    { id: "long", title: "A very long report title that keeps going…", url: "https://reports.internal.example.com/…" },
    { id: "pdf", title: "board-minutes-2026-11-final-final-v3.pdf", site: "Drive" },
    { id: "short", title: "Q3", site: "Sheets" },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Chips",
        previewId: "SourceList/chips",
        code: `<SourceList sources={sources} layout="chips" maxVisible={4} activeIds={["slack"]} />`,
      },
      {
        type: "example",
        title: "From message parts",
        previewId: "SourceList/from-message",
        code: `import { getMessageSources, SourceList } from "@sinups/ai-kit";

<SourceList sources={getMessageSources(message.parts)} layout="list" />`,
      },
    ],
  },
  {
    name: "CitationChip",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { CitationChip, type Source } from "@sinups/ai-kit";

export function Claim({ sources }: { sources: Source[] }) {
  return (
    <div>
      Alfama fits the budget you{" "}
      <span style={{ whiteSpace: "nowrap" }}>
        set <CitationChip sources={sources} ids={["notion", "wiki"]} />
      </span>
      .
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'CitationChip is the inline mark after a claim. `sources` is the full list of the answer and `ids` the sources this claim cites; numbers come from the order of `sources`, unknown ids are skipped and a chip with no known id renders nothing, so a hallucinated citation never shows a broken mark. `display="name"` (default) shows the site of the first source and `+N`; `display="number"` shows its number as a small marker. Hover, focus or tap opens a preview with each cited source: favicon, host and date, the number, the title and the `snippet` your retrieval step used. Click or Enter pins the preview and moves focus into it; Escape closes it and returns focus to the chip. A source with a safe url is a link that opens in a new tab, or pass `onSourceClick`. `active` lights the chip from outside and `onActiveChange` reports when it is pointed at, focused or open, which is how `CitedText` lights the sentence and its source cards. `withPreview={false}` keeps only the mark.',
      },
      {
        type: "example",
        title: "Numbered markers",
        previewId: "CitationChip/numbers",
        code: `Caching cuts time to first token by up to{" "}
<span style={{ whiteSpace: "nowrap" }}>
  80%.
  <CitationChip sources={sources} ids={["tokenwise", "latency"]} display="number" />
</span>`,
      },
    ],
  },
  {
    name: "CitedText",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { Box, Button, Divider, Group, Paper, Text } from "@mantine/core";
import { CitedText, parseCitedText, type Source } from "@sinups/ai-kit";

const sources: Source[] = [
  { id: "tokenwise", title: "Prompt caching, explained", site: "Tokenwise", url: "https://tokenwise.dev/prompt-caching", snippet: "A cached prefix is read instead of recomputed." },
  { id: "latency", title: "Ordering a prompt for cache hits", site: "Latency Notes" },
  { id: "inference", title: "Semantic caches in production", site: "Inference Weekly" },
];

const segments = parseCitedText(
  "The biggest win is prompt caching: a long system prompt isn't recomputed on every call [1]. Put the system prompt first and anything that changes last [2, 1].\\n\\nFor repeated questions, add a semantic cache in front of the model [3].",
  sources
);

export function CachingAnswer() {
  const [active, setActive] = useState<string | null>(null);
  const source = sources.find((item) => item.id === active);
  const backed = segments.filter((segment) => segment.cite?.length).length;
  return (
    <Paper withBorder w={440} maw="100%">
      <Box px="lg" py="md">
        <CitedText
          sources={sources}
          segments={segments}
          withSummary
          pagesRead={12}
          activeSourceId={active}
          onActiveSourceChange={setActive}
        />
      </Box>
      <Divider />
      <Group justify="space-between" wrap="nowrap" px="lg" py="xs">
        <Text size="xs" c="var(--ae-fg-muted)" truncate aria-live="polite">
          {source
            ? \`\${source.site} · \${source.title}\`
            : \`\${backed} of \${segments.length} sentences cited\`}
        </Text>
        <Button size="xs" variant="default" flex="none" onClick={followUp}>
          Follow up
        </Button>
      </Group>
    </Paper>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          'CitedText renders a finished answer where every claim is tied to its sources. Pass `segments` – `{ text, cite?, paragraph?, item?, lead? }` in order, `cite` holding source ids, `item` starting a bulleted item (consecutive items form one list) and `lead` adding bold words such as `Dates:` before the text – or `text` with `[1]` and `[1, 3]` markers, which `parseCitedText` turns into segments (punctuation right after a marker joins the claim, a blank line starts a paragraph). Each cited claim ends with `CitationChip`s: one numbered marker per source by default (on touch screens one marker with `+N` per claim, so neighbouring markers do not share a target), or one chip with the site and `+N` with `display="name"`, placed before the closing punctuation. The last word of a claim stays on the line with its markers; a word longer than 20 characters (a URL, a file name) may break and keeps only its tail with them. Pointing at or focusing a marker tints its sentence and lights its sources; pointing at a source tints every sentence that cites it and mutes the rest of the answer, and in Modern the other sources and markers quiet down. `sourcesPosition` puts the `SourceList` under the text (default), above it, or nowhere when you render sources yourself; `sourcesLayout` draws it as compact `chips` (default), a `row` of cards or a numbered `list`. `activeSourceId` with `onActiveSourceChange` controls the lit source from outside, `defaultActiveSourceId` starts with one lit. `withSummary` adds the "3 sources · 12 pages read" head, and `heading` puts a label such as "Answer" right above the text, under sources on top. The text is plain apart from paragraphs, bulleted items and bold leads; for an answer with tables, code or headings, render `Markdown` and place `CitationChip`s yourself. CitedText draws no card: put it on the message surface or in a `Paper withBorder`, as the examples do, and add the footer of the answer (actions, a caption, a follow-up button) around it.',
      },
      {
        type: "example",
        title: "Answer card: sources on top, bullets, related and footer",
        previewId: "CitedText/answer",
        code: `const segments: CitedSegment[] = [
  { text: "Alfama is the best fit for the 12-person offsite.", cite: ["notion", "wiki"] },
  { item: true, lead: "Dates:", text: "14–16 May works for everyone.", cite: ["slack"] },
  { item: true, lead: "Stay:", text: "two linked houses come to €2,880.", cite: ["airbnb", "hotel"] },
  { paragraph: true, text: "Book the houses this week.", cite: ["airbnb"] },
];

<Paper withBorder w={640} maw="100%">
  <Stack gap="md" px="lg" pt="lg" pb="md">
    <Text size="md" fw={500}>Where should we hold the team offsite in Lisbon?</Text>
    <CitedText
      sources={sources}
      segments={segments}
      display="name"
      sourcesPosition="top"
      sourcesLayout="row"
      heading={
        <Group gap="xs">
          <IconSparkles size={16} stroke={1.5} color="var(--ae-accent)" aria-hidden />
          <Text size="xs" c="var(--ae-fg-muted)">Answer</Text>
        </Group>
      }
    />
    <Stack gap={0}>
      <Text size="xs" fw={500} c="var(--ae-fg-muted)" pb="xs"
        fz="var(--ae-eyebrow-font-size)" lts="var(--ae-eyebrow-letter-spacing)"
        tt={"var(--ae-eyebrow-transform)" as CSSProperties["textTransform"]}>
        Related
      </Text>
      {related.map((question) => (
        <Box key={question}>
          <Divider />
          <NavLink px={0} mih={40} label={question} rightSection={<IconChevronRight size={14} />} onClick={() => ask(question)} />
        </Box>
      ))}
    </Stack>
  </Stack>
  <Divider />
  <Group justify="space-between" wrap="nowrap" px="sm" py="xs">
    <MessageActions messageRole="assistant" text={answerText} visibility="always" onRetry={retry} onFeedback={sendFeedback} />
    <Text size="xs" c="var(--ae-fg-muted)">Answered in 3.4s</Text>
  </Group>
</Paper>`,
      },
      {
        type: "example",
        title: "Controlled source",
        previewId: "CitedText/controlled",
        code: `const [active, setActive] = useState<string | null>(null);

<Select
  size="xs"
  label="Lit source"
  placeholder="None"
  data={sources.map((source) => ({ value: source.id, label: source.site }))}
  value={active}
  onChange={setActive}
  clearable
/>
<CitedText
  sources={sources}
  text={text}
  activeSourceId={active}
  onActiveSourceChange={setActive}
  sourcesPosition="none"
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  SourceList: {
    whenToUse: [
      "Answers built from search, retrieval or connected tools, where people want to see what was read before they trust the answer",
      "A sources row above or below an answer, or a numbered sources list at the end of a research report",
    ],
    whenNotToUse: [
      "Search results people browse and act on one by one – use the result rows of `SearchTool`",
      "Files the agent read or edited – use `ContextEventRow` or `DiffFileList`",
      "Attachments of a message – use `FileAttachment`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the source cards and the +N tile" },
      {
        keys: ["Enter"],
        action: "Opens the focused source, or the popover with the rest on the +N tile",
      },
      { keys: ["Esc"], action: "Closes the +N popover and returns focus to the tile" },
    ],
    accessibility: [
      "The cards are a list named by `labels.sources`; each card is a link or a button whose name is its site, number and title",
      'The +N tile is a button named "+3 more sources", which starts with its visible text; its popover traps focus while open',
      'A source link that opens in a new tab ends its name with "(opens in a new tab)" (`labels.newTab`)',
      "A chip in the chips layout carries the title as visually hidden text, so its name is the site, number and title",
      'An error is a Mantine `Alert` with an icon and `role="alert"`, so it is announced and recognisable without color',
      "Focusing a card lights it and reports it through `onActiveChange`, like pointing at it",
      'While loading the placeholders are hidden from screen readers and "Loading sources" is announced politely',
    ],
    motion: [
      "Cards arrive with the kit appear motion (`--ae-anim-appear`), 40ms apart for the first five and together after that, only when they mount",
      "A pointed or lit card changes its fill and edge in 150ms; nothing moves on hover",
      "The +N popover grows from the tile with the menu motion of the theme",
      "With `prefers-reduced-motion` the cards appear at once; colors still change",
    ],
    responsive: [
      "Uses the width of the list, not the viewport: three cards from 480px, two from 240px, one below; the rest go into the +N tile",
      "Titles take two lines and end with an ellipsis",
      "Chips stay on one line: those that do not fit the width go into the `+N more` chip, `+N` in Modern. On touch screens a chip keeps its 28px (Modern) or 24px (Default) look and gets a 40px hit area",
      "In the list layout the trailing site is hidden under 320px of width, so the title keeps the row",
      "Cards are taller than 40px, so they are touch targets as they are; hover tints apply only to a mouse",
      "The Modern look draws the cards on the tool surface with a hairline shadow ring, 10px numbers and an 8px radius; Default draws them with a 1px border",
    ],
    notesForAi: [
      "Pass sources in citation order: the number on a card is its position in `sources`, starting at 1",
      "Build `sources` from the message with `getMessageSources(message.parts)`: it reads `{ type: 'sources', sources }` parts and the AI SDK `source-url` and `source-document` parts",
      "`AgentChat` and `MessageList` do not draw sources on their own: a `{ type: 'sources', sources }` part stays hidden until `partRenderers` has a `sources` entry, for example `{ sources: ({ part }) => <SourceList sources={getMessageSources([part])} layout=\"chips\" /> }`, created once at module scope; the chips then show where the part sits in the answer",
      'Set `site` to a short name ("Notion", "Slack"); without it the host of `url` is shown. Pass `icon` as a favicon URL you already have; the component never fetches one',
      "Show `loading` while retrieval runs, with `loadingCount` set to the number of sources you expect, and pass `error` when it fails instead of an empty list",
      "Use `CitedText` to tie the cards to the sentences that cite them; use SourceList alone when the answer has no inline citations",
      "In an answer card (question, sources, answer, related questions, actions) either let `CitedText` draw the row with `sourcesPosition=\"top\"`, or place SourceList yourself and give `CitedText` `sourcesPosition=\"none\"`; then share one state through `activeIds`/`onActiveChange` and `activeSourceId`/`onActiveSourceChange`, so pointing a chip lights its card and the other way round",
      "The list draws no card of its own: put it inside the `Paper` of the answer so the cards take its padding (about 175px each in a 640px card); a brand-colored logo is a node in `icon` with a `color`, the favicon tile does not tint it",
    ],
  },
  CitationChip: {
    whenToUse: [
      "Inline citations after a claim in an answer you render yourself, for example next to `Markdown` paragraphs",
      "A compact mark that previews its sources on hover or tap without leaving the text",
    ],
    whenNotToUse: [
      "A whole answer with citations – use `CitedText`, which wires the chips to the sentences and the source cards",
      "A link to one page in running text – a plain link reads better",
      "A label or tag – use `Badge`",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action: "Focuses the chip and lights its sources; the preview shows while it has focus",
      },
      { keys: ["Enter", "Space"], action: "Pins the preview and moves focus into it" },
      { keys: ["Esc"], action: "Closes the preview and puts focus back on the chip" },
    ],
    accessibility: [
      'The chip is a button named after its sources: "Source 1: Notion – Offsite plan, Source 3: …" (`labels.citation`)',
      "It has `aria-expanded` and `aria-controls` pointing at the preview dialog",
      "On touch screens the chip keeps its size; its hit area is at least 40px wide and stays inside its line, so it is as tall as the chip (18px, or 16px for a number). This is the inline exception of WCAG 2.5.8: a taller target would cover the chips on the lines above and below",
      "In forced colors the chip gets a real border and the lit chip an outline",
    ],
    motion: [
      "Fill and text color change in 150ms when the chip is pointed at or lit",
      "The preview grows from the chip with the menu motion of the theme and stops with `prefers-reduced-motion`",
    ],
    responsive: [
      "Sits inline in text of any width; the preview is 300px wide and never wider than the screen",
      "Tap opens the preview on touch screens; a second tap on the chip or a tap outside closes it",
      "The hit area grows to 40px sideways only and stays inside its line, so chips on two lines never cover each other",
      "In Modern the chip is 18px on a 4.5% tint with a hairline inset edge and a 5px radius, the number marker 16px with 10px digits",
    ],
    notesForAi: [
      "Pass the full `sources` of the answer and the cited `ids`; do not renumber – numbers follow the order of `sources`",
      "Unknown ids are skipped and a chip without known ids renders nothing, so pass the model's citations as they are",
      'Use `display="number"` for dense academic answers and the default `name` for chat answers',
      "Put `snippet` on each source: it is the passage people check in the preview",
      "In running text, keep the chip with the word before it: wrap the last word and the chip in a `white-space: nowrap` span and put the closing punctuation after the span, or use `CitedText`, which does this for you",
      "On touch screens give each claim one chip with all its ids rather than several adjacent number markers, so neighbouring markers do not share a target; inline markers are 40px wide but only as tall as the line allows",
    ],
  },
  CitedText: {
    whenToUse: [
      "A finished answer from a RAG pipeline that already knows which sources back each sentence",
      "Search, research and support answers where people check which sentence comes from which source before they act",
    ],
    whenNotToUse: [
      "An answer that is still streaming – render `Markdown` until it is done, then switch to CitedText",
      "Answers with tables, code or headings – render `Markdown` and place `CitationChip`s yourself; paragraphs, bulleted items and bold leads are covered by `segments`",
      "Casual chat without sources – a plain message is lighter",
      'Long reports with dozens of sources – use `SourceList` with `layout="list"` at the end',
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action: "Moves through the citation markers in reading order, then the sources",
      },
      {
        keys: ["Enter", "Space"],
        action: "On a marker: pins its preview. On a card: opens the source",
      },
      { keys: ["Esc"], action: "Closes the preview and puts focus back on its marker" },
    ],
    accessibility: [
      "Markers are buttons named after their sources; focusing one lights its sentence and cards as hovering does",
      "Muted sentences keep a 4.5:1 contrast; only the tint and color show what is lit",
      "The text is read in order with its markers; the tint is visual only",
    ],
    motion: [
      "Pointing at a marker tints its sentence and lights its sources in 150ms",
      "Pointing at a source tints every sentence that cites it and mutes the rest of the answer; in Modern the other sources and markers quiet down in 150ms",
      "Sources appear with the kit appear motion when they mount; with `prefers-reduced-motion` they appear at once and only colors change",
    ],
    responsive: [
      "Works from 240px of width: the text wraps, the last word of a claim stays with its markers (a word over 20 characters breaks and keeps only its tail), the source chips wrap",
      "On touch screens the markers of one claim join into one marker with `+N`, with a hit area 40px wide and as tall as the chip, so markers on neighbouring lines never cover each other; a tap opens its preview and lights its sentence",
      "The Modern look sets 13/22 text, a 14px gap, a 7% accent tint and an overlapping icon stack in the head; Default keeps the 20px line height and a 10% tint",
    ],
    notesForAi: [
      "Prefer `segments` when your pipeline knows the span behind each citation; use `text` with `[1]` markers when the model writes them inline",
      "Ids in `cite` that are not in `sources` are skipped, so a hallucinated citation never shows a broken marker",
      "Numbers come from the order of `sources`: reorder sources to renumber, never edit the text",
      'Use `sourcesPosition="top"` with `display="name"` and `sourcesLayout="row"` for a chat answer, the defaults for a research answer',
      'The answer-level caption that names the pointed source ("Tokenwise · Prompt caching, explained") and the summary at rest ("3 of 4 sentences cited") is not part of CitedText; read `onActiveSourceChange` and render it in your footer, as the main example does',
      "For a chat answer card, compose: a `Paper withBorder` (440px for a cited answer, 640px for an answer with a question), the question as `Text`, CitedText with `heading` for the Answer label, `NavLink` rows for related follow-ups, and a footer with `Divider`, `MessageActions` and a caption. The kit has no Markdown renderer with citations, no related-questions component and no answer footer component yet",
      "Use `item: true` with `lead` for claims that read as a list of findings; keep `cite` on each item so every bullet keeps its own sources",
      "A click on a marker pins the same preview as hover. There is no inline quote card with the highlighted passage and Open / Copy quote actions yet; to offer them, handle `onSourceClick` and show the source in your own panel",
      "Control the lit source with `activeSourceId` when another panel (a document viewer) shows the same source",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "SourceList",
      description:
        "Docs: the summary says \"sources\", so a search for sources finds the component, and the notes for AI say how to show a `sources` part in `AgentChat` through `partRenderers`",
    },
    {
      name: "SourceList",
      description:
        "Docs: the main example is a whole answer card – question, the sources row, the cited answer, related questions and actions – with the row and the citation chips lighting each other through `activeIds`; the head line with pages read moved to its own example. The component is unchanged",
    },
    {
      name: "SourceList",
      description:
        "New. Numbered source cards with favicon, site and a two-line title in a row with a `+N more` tile, or a numbered list, or compact chips; summary head with pages read; loading, empty and error states; `getMessageSources` reads `sources` parts and AI SDK `source-url` / `source-document` parts",
    },
    {
      name: "CitationChip",
      description:
        "New. Inline citation chip by site name with `+N` or by number, with a hover, focus and tap preview of the cited sources",
    },
    {
      name: "CitedText",
      description:
        "New. Answer text tied to its sources: pointing at a citation tints its sentence and lights its cards, pointing at a card tints every sentence that cites it; `parseCitedText` turns `[1]` markers into segments; `item` and `lead` on segments give bulleted claims with bold leads, `heading` puts a label above the text",
    },
  ],
  components: ["SourceList", "CitationChip", "CitedText"],
};

export const heights: UnitHeights = {
  "source-list": "clamp(700px, calc(1284px - 102.5vw), 915px)",
  "SourceList/summary": "236px",
  "SourceList/list": "clamp(346px, calc(415px - 5.7vw), 394px)",
  "SourceList/narrow": "212px",
  "SourceList/states": "clamp(284px, calc(313px - 2.4vw), 304px)",
  "SourceList/long": "212px",
  "SourceList/chips": "160px",
  "SourceList/from-message": "clamp(226px, calc(260px - 2.9vw), 250px)",
  "citation-chip": "clamp(152px, calc(209px - 4.8vw), 192px)",
  "CitationChip/numbers": "clamp(172px, calc(201px - 2.4vw), 192px)",
  "cited-text": "clamp(452px, calc(810px - 64vw), 580px)",
  "CitedText/answer": "clamp(700px, calc(1284px - 102.5vw), 915px)",
  "CitedText/controlled": "clamp(340px, calc(678px - 49vw), 504px)",
};
