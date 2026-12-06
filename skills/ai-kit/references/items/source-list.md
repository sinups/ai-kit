# SourceList

SourceList shows the sources an answer came from: numbered source cards with the favicon, the site and a two-line title.

- Page: https://sinups.github.io/ai-kit/docs/source-list
- Group: Messages
- Import: `import { SourceList } from "@sinups/ai-kit";`

### When to use

- Answers built from search, retrieval or connected tools, where people want to see what was read before they trust the answer
- A sources row above or below an answer, or a numbered sources list at the end of a research report

### When not to use

- Search results people browse and act on one by one – use the result rows of `SearchTool`
- Files the agent read or edited – use `ContextEventRow` or `DiffFileList`
- Attachments of a message – use `FileAttachment`

### Usage

```tsx
"use client";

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
}
```

### Notes

SourceList shows the sources an answer came from: numbered source cards with the favicon, the site and a two-line title. The number is the position in `sources`, so it matches the citation markers of `CitedText` and `CitationChip`. In the default `row` layout up to `maxVisible` cards (3) sit side by side, two under 480px of width and one under 240px, and the rest go into a `+N more` tile that opens them in a popover. `layout="chips"` shows one line of compact chips with the favicon, the site and the number, for the foot of a cited answer: chips that do not fit the measured width go into a `+N more` chip (`+N` in Modern), at most `maxVisible` show; the title is read to screen readers. `layout="list"` shows every source as one row: number, favicon, title and site; under 320px of width the trailing site is hidden. A card is a link that opens a safe `http(s)` url in a new tab, and screen readers hear "opens in a new tab" (`labels.newTab`); pass `onSourceClick` to handle the choice yourself. `activeIds` lights cards from outside (a pointed citation) and quiets the favicons of the others in Modern; `onActiveChange` reports the card that is pointed at or focused. `withSummary` adds a head line with the first icons and "3 sources · 12 pages read" (`pagesRead`). States: `loading` shows as many placeholder cards as fit the width, and the `+N` tile too when `loadingCount` (the number of sources you expect) is more than fit, so the row does not jump when the data arrives; an empty list shows `labels.empty`; `error` replaces the cards with a compact danger `Alert` that is announced. The list draws no card of its own; it takes the surface of the message or panel it sits in.

### Examples

#### Head line with pages read

```tsx
<SourceList sources={sources} withSummary pagesRead={14} />
```

#### List layout

```tsx
<SourceList sources={sources} layout="list" withSummary />
```

#### In a 360px widget

```tsx
<div style={{ width: 360 }}>
  <SourceList sources={sources} />
</div>
```

#### Loading, empty and error

```tsx
<SourceList sources={[]} loading loadingCount={6} />
<SourceList sources={[]} />
<SourceList sources={sources} error="Search failed. Try again in a minute." />
```

#### Long titles and no site

```tsx
<SourceList
  sources={[
    { id: "long", title: "A very long report title that keeps going…", url: "https://reports.internal.example.com/…" },
    { id: "pdf", title: "board-minutes-2026-11-final-final-v3.pdf", site: "Drive" },
    { id: "short", title: "Q3", site: "Sheets" },
  ]}
/>
```

#### Chips

```tsx
<SourceList sources={sources} layout="chips" maxVisible={4} activeIds={["slack"]} />
```

#### From message parts

```tsx
import { getMessageSources, SourceList } from "@sinups/ai-kit";

<SourceList sources={getMessageSources(message.parts)} layout="list" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sources (required) | `Source[]` |  | Sources in the order they are numbered, from 1 |
| layout | `SourceListLayout` | `'row'` | `row` shows numbered cards side by side and a `+N` tile with the rest; `chips` shows one line of compact chips with the site and number, and the chips that do not fit go into `+N`; `list` shows every source as a row. Default `row` |
| maxVisible | `number` | `3` | Most cards in a row or chips before the `+N` tile; in a row fewer fit under 480px and 240px of width, and chips that do not fit the width go into `+N`. Default `3` |
| activeIds | `string[]` |  | Ids of the sources to light, for example the ones the pointed citation cites |
| onActiveChange | `(id: string \| null) => void` |  | Called with the id of the source that is pointed at or focused, and with `null` when that ends |
| onSourceClick | `(source: Source) => void` |  | Called when a source is chosen; without it a source with an `http(s)` url opens in a new tab |
| withSummary | `boolean` | `false` | Shows a head line with the first icons and `3 sources · 12 pages read` |
| pagesRead | `number` |  | Pages read while searching, added to the head line |
| loading | `boolean` | `false` | Shows placeholder cards while the sources arrive |
| loadingCount | `number` | `3` | Number of placeholder cards while loading. Default `3` |
| error | `React.ReactNode` |  | Message shown instead of the sources when they could not be loaded |
| labels | `Partial<SourcesLabels>` |  | Overrides of `DEFAULT_SOURCES_LABELS`, merged key by key |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline style of the root element |

### Keyboard

- Tab: Moves through the source cards and the +N tile
- Enter: Opens the focused source, or the popover with the rest on the +N tile
- Esc: Closes the +N popover and returns focus to the tile

### Accessibility

- The cards are a list named by `labels.sources`; each card is a link or a button whose name is its site, number and title
- The +N tile is a button named "+3 more sources", which starts with its visible text; its popover traps focus while open
- A source link that opens in a new tab ends its name with "(opens in a new tab)" (`labels.newTab`)
- A chip in the chips layout carries the title as visually hidden text, so its name is the site, number and title
- An error is a Mantine `Alert` with an icon and `role="alert"`, so it is announced and recognisable without color
- Focusing a card lights it and reports it through `onActiveChange`, like pointing at it
- While loading the placeholders are hidden from screen readers and "Loading sources" is announced politely

### Motion

- Cards arrive with the kit appear motion (`--ae-anim-appear`), 40ms apart for the first five and together after that, only when they mount
- A pointed or lit card changes its fill and edge in 150ms; nothing moves on hover
- The +N popover grows from the tile with the menu motion of the theme
- With `prefers-reduced-motion` the cards appear at once; colors still change

### Responsive behavior

- Uses the width of the list, not the viewport: three cards from 480px, two from 240px, one below; the rest go into the +N tile
- Titles take two lines and end with an ellipsis
- Chips stay on one line: those that do not fit the width go into the `+N more` chip, `+N` in Modern. On touch screens a chip keeps its 28px (Modern) or 24px (Default) look and gets a 40px hit area
- In the list layout the trailing site is hidden under 320px of width, so the title keeps the row
- Cards are taller than 40px, so they are touch targets as they are; hover tints apply only to a mouse
- The Modern look draws the cards on the tool surface with a hairline shadow ring, 10px numbers and an 8px radius; Default draws them with a 1px border

### Notes for AI

- Pass sources in citation order: the number on a card is its position in `sources`, starting at 1
- Build `sources` from the message with `getMessageSources(message.parts)`: it reads `{ type: 'sources', sources }` parts and the AI SDK `source-url` and `source-document` parts
- `AgentChat` and `MessageList` do not draw sources on their own: a `{ type: 'sources', sources }` part stays hidden until `partRenderers` has a `sources` entry, for example `{ sources: ({ part }) => <SourceList sources={getMessageSources([part])} layout="chips" /> }`, created once at module scope; the chips then show where the part sits in the answer
- Set `site` to a short name ("Notion", "Slack"); without it the host of `url` is shown. Pass `icon` as a favicon URL you already have; the component never fetches one
- Show `loading` while retrieval runs, with `loadingCount` set to the number of sources you expect, and pass `error` when it fails instead of an empty list
- Use `CitedText` to tie the cards to the sentences that cite them; use SourceList alone when the answer has no inline citations
- In an answer card (question, sources, answer, related questions, actions) either let `CitedText` draw the row with `sourcesPosition="top"`, or place SourceList yourself and give `CitedText` `sourcesPosition="none"`; then share one state through `activeIds`/`onActiveChange` and `activeSourceId`/`onActiveSourceChange`, so pointing a chip lights its card and the other way round
- The list draws no card of its own: put it inside the `Paper` of the answer so the cards take its padding (about 175px each in a 640px card); a brand-colored logo is a node in `icon` with a `color`, the favicon tile does not tint it
