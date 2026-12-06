# CitedText

CitedText renders a finished answer where every claim is tied to its sources.

- Page: https://sinups.github.io/ai-kit/docs/cited-text
- Group: Messages
- Import: `import { CitedText } from "@sinups/ai-kit";`

### When to use

- A finished answer from a RAG pipeline that already knows which sources back each sentence
- Search, research and support answers where people check which sentence comes from which source before they act

### When not to use

- An answer that is still streaming – render `Markdown` until it is done, then switch to CitedText
- Answers with tables, code or headings – render `Markdown` and place `CitationChip`s yourself; paragraphs, bulleted items and bold leads are covered by `segments`
- Casual chat without sources – a plain message is lighter
- Long reports with dozens of sources – use `SourceList` with `layout="list"` at the end

### Usage

```tsx
"use client";

import { useState } from "react";
import { Box, Button, Divider, Group, Paper, Text } from "@mantine/core";
import { CitedText, parseCitedText, type Source } from "@sinups/ai-kit";

const sources: Source[] = [
  { id: "tokenwise", title: "Prompt caching, explained", site: "Tokenwise", url: "https://tokenwise.dev/prompt-caching", snippet: "A cached prefix is read instead of recomputed." },
  { id: "latency", title: "Ordering a prompt for cache hits", site: "Latency Notes" },
  { id: "inference", title: "Semantic caches in production", site: "Inference Weekly" },
];

const segments = parseCitedText(
  "The biggest win is prompt caching: a long system prompt isn't recomputed on every call [1]. Put the system prompt first and anything that changes last [2, 1].\n\nFor repeated questions, add a semantic cache in front of the model [3].",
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
            ? `${source.site} · ${source.title}`
            : `${backed} of ${segments.length} sentences cited`}
        </Text>
        <Button size="xs" variant="default" flex="none" onClick={followUp}>
          Follow up
        </Button>
      </Group>
    </Paper>
  );
}
```

### Notes

CitedText renders a finished answer where every claim is tied to its sources. Pass `segments` – `{ text, cite?, paragraph?, item?, lead? }` in order, `cite` holding source ids, `item` starting a bulleted item (consecutive items form one list) and `lead` adding bold words such as `Dates:` before the text – or `text` with `[1]` and `[1, 3]` markers, which `parseCitedText` turns into segments (punctuation right after a marker joins the claim, a blank line starts a paragraph). Each cited claim ends with `CitationChip`s: one numbered marker per source by default (on touch screens one marker with `+N` per claim, so neighbouring markers do not share a target), or one chip with the site and `+N` with `display="name"`, placed before the closing punctuation. The last word of a claim stays on the line with its markers; a word longer than 20 characters (a URL, a file name) may break and keeps only its tail with them. Pointing at or focusing a marker tints its sentence and lights its sources; pointing at a source tints every sentence that cites it and mutes the rest of the answer, and in Modern the other sources and markers quiet down. `sourcesPosition` puts the `SourceList` under the text (default), above it, or nowhere when you render sources yourself; `sourcesLayout` draws it as compact `chips` (default), a `row` of cards or a numbered `list`. `activeSourceId` with `onActiveSourceChange` controls the lit source from outside, `defaultActiveSourceId` starts with one lit. `withSummary` adds the "3 sources · 12 pages read" head, and `heading` puts a label such as "Answer" right above the text, under sources on top. The text is plain apart from paragraphs, bulleted items and bold leads; for an answer with tables, code or headings, render `Markdown` and place `CitationChip`s yourself. CitedText draws no card: put it on the message surface or in a `Paper withBorder`, as the examples do, and add the footer of the answer (actions, a caption, a follow-up button) around it.

### Examples

#### Answer card: sources on top, bullets, related and footer

```tsx
const segments: CitedSegment[] = [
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
</Paper>
```

#### Controlled source

```tsx
const [active, setActive] = useState<string | null>(null);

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
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sources (required) | `Source[]` |  | Sources in the order they are numbered, from 1 |
| segments | `CitedSegment[]` |  | The answer in order; `cite` lists source ids, `paragraph` starts a new paragraph |
| text | `string` |  | The answer as text with `[1]` or `[1, 3]` markers, used when `segments` is not given |
| display | `'number' \| 'name'` | `'number'` | `number` puts a numbered marker per source after a claim; `name` puts one chip with the site and `+N`. Default `number` |
| sourcesPosition | `'top' \| 'bottom' \| 'none'` | `'bottom'` | Where the sources go. Default `bottom` |
| sourcesLayout | `SourceListLayout` | `'chips'` | How the sources are drawn: compact `chips`, a `row` of cards or a numbered `list`. Default `chips` |
| maxVisibleSources | `number` | `3` | Most sources shown before the `+N` tile. Default `3` |
| withSummary | `boolean` | `false` | Shows a head line with the first icons and `3 sources · 12 pages read` above the text |
| heading | `React.ReactNode` |  | Shown right above the text, under the sources when they are on top, such as an `Answer` label |
| pagesRead | `number` |  | Pages read while searching, added to the head line |
| activeSourceId | `string \| null` |  | Id of the source whose sentences are lit, for a controlled component |
| defaultActiveSourceId | `string \| null` | `null` | Id of the source lit at first, for an uncontrolled component |
| onActiveSourceChange | `(id: string \| null) => void` |  | Called with the id of the source that is pointed at or focused, and with `null` when that ends |
| onSourceClick | `(source: Source) => void` |  | Called when a source is chosen in a card or a preview; without it a source with an `http(s)` url opens in a new tab |
| labels | `Partial<SourcesLabels>` |  | Overrides of `DEFAULT_SOURCES_LABELS`, merged key by key |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline style of the root element |

### Keyboard

- Tab: Moves through the citation markers in reading order, then the sources
- Enter / Space: On a marker: pins its preview. On a card: opens the source
- Esc: Closes the preview and puts focus back on its marker

### Accessibility

- Markers are buttons named after their sources; focusing one lights its sentence and cards as hovering does
- Muted sentences keep a 4.5:1 contrast; only the tint and color show what is lit
- The text is read in order with its markers; the tint is visual only

### Motion

- Pointing at a marker tints its sentence and lights its sources in 150ms
- Pointing at a source tints every sentence that cites it and mutes the rest of the answer; in Modern the other sources and markers quiet down in 150ms
- Sources appear with the kit appear motion when they mount; with `prefers-reduced-motion` they appear at once and only colors change

### Responsive behavior

- Works from 240px of width: the text wraps, the last word of a claim stays with its markers (a word over 20 characters breaks and keeps only its tail), the source chips wrap
- On touch screens the markers of one claim join into one marker with `+N`, with a hit area 40px wide and as tall as the chip, so markers on neighbouring lines never cover each other; a tap opens its preview and lights its sentence
- The Modern look sets 13/22 text, a 14px gap, a 7% accent tint and an overlapping icon stack in the head; Default keeps the 20px line height and a 10% tint

### Notes for AI

- Prefer `segments` when your pipeline knows the span behind each citation; use `text` with `[1]` markers when the model writes them inline
- Ids in `cite` that are not in `sources` are skipped, so a hallucinated citation never shows a broken marker
- Numbers come from the order of `sources`: reorder sources to renumber, never edit the text
- Use `sourcesPosition="top"` with `display="name"` and `sourcesLayout="row"` for a chat answer, the defaults for a research answer
- The answer-level caption that names the pointed source ("Tokenwise · Prompt caching, explained") and the summary at rest ("3 of 4 sentences cited") is not part of CitedText; read `onActiveSourceChange` and render it in your footer, as the main example does
- For a chat answer card, compose: a `Paper withBorder` (440px for a cited answer, 640px for an answer with a question), the question as `Text`, CitedText with `heading` for the Answer label, `NavLink` rows for related follow-ups, and a footer with `Divider`, `MessageActions` and a caption. The kit has no Markdown renderer with citations, no related-questions component and no answer footer component yet
- Use `item: true` with `lead` for claims that read as a list of findings; keep `cite` on each item so every bullet keeps its own sources
- A click on a marker pins the same preview as hover. There is no inline quote card with the highlighted passage and Open / Copy quote actions yet; to offer them, handle `onSourceClick` and show the source in your own panel
- Control the lit source with `activeSourceId` when another panel (a document viewer) shows the same source
