import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "RerankList",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { RerankList, type RerankChunk } from "@sinups/ai-kit";

export function RetrievalDebug({
  question,
  chunks,
  onOpenChunk,
}: {
  question: string;
  chunks: RerankChunk[];
  onOpenChunk: (chunk: RerankChunk) => void;
}) {
  return (
    <RerankList
      model={{ name: "Cohere Rerank 3.5", description: "Cross-encoder" }}
      query={question}
      chunks={chunks}
      topK={3}
      onSelect={(chunk) => {
        if (chunk) onOpenChunk(chunk);
      }}
    />
  );
}

const chunks: RerankChunk[] = [
  {
    id: "create",
    title: "API keys › Creating a key",
    snippet: "Create a key under Settings → API keys and copy it – it's shown only once.",
    site: "Docs",
    similarity: 0.82,
    relevance: 0.31,
  },
  {
    id: "rotate",
    title: "API keys › Rotating keys",
    snippet: "Create the new key first, deploy it, then revoke the old one.",
    site: "Docs",
    similarity: 0.8,
    relevance: 0.96,
  },
  { id: "incident", title: "Runbook › Incident 412", site: "Runbook", similarity: 0.68 },
];`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use RerankList to show one retrieval step of a RAG pipeline: what the vector search found for a question and which chunks the reranker kept for the prompt. Pass every chunk the search returned as `chunks`, in any order, each `RerankChunk` with `{ id, title, snippet?, site?, url?, icon?, similarity, relevance? }` – `similarity` (0–1) is the score of the vector search, `relevance` (0–1) the score of the reranker; `title`, `snippet`, `site`, `url` and `icon` mean the same as in `Source`. The component works out its phase from the data. While no chunk has `relevance`, the rows stand in similarity order with gray bars, the tag says `6 found` and the score column is `Similarity`. As soon as some chunks have `relevance`, the tag counts them (`Reranking 2/6`), their bars turn to the accent and grow to their relevance, and a soft sheen runs over the next chunk the reranker reads (the next unscored one in similarity order). The score column is then headed `Relevance`, but a chunk not scored yet still prints its similarity, in grey and regular weight, so grey numbers are similarity and dark ones relevance; each row's accessible name says which of the two it is. When every chunk has `relevance`, the rows glide to their order by relevance (ties keep the order given), each row says how many places it climbed or fell (`▲ 1`, `▼ 4`), the first `topK` (3 by default) lift onto cards above a line labelled `Into the prompt`, the rest fade, and the tag says `Top 3 → prompt`. `topK={0}` keeps nothing and draws no line; a `topK` of the number of chunks or more keeps all without a line. The head shows the reranker (`model`: `{ name, description?, icon? }`, `Reranker` / `Cross-encoder` by default) and the question (`query`). A click, Enter or Space selects a chunk and calls `onSelect` with the chunk and `onSelectedIdChange` with its id (both get `null` when it is let go); control it with `selectedId` + `onSelectedIdChange`, as in the rest of the kit, or start with `defaultSelectedId`. `formatScore` formats every score (two decimals by default); more than `maxRows` (10) rows scroll inside the list with a fade at the bottom. States: `loading` shows placeholder rows while the search runs, an empty `chunks` says nothing was found, `error` with `onRetry` shows a row with Retry. Every text goes through `labels` (`DEFAULT_RERANK_LIST_LABELS`).",
      },
      {
        type: "example",
        title: "How many go into the prompt",
        previewId: "RerankList/top-k",
        code: `const [topK, setTopK] = useState("3");

<SegmentedControl value={topK} onChange={setTopK} data={["0", "1", "2", "3", "4", "6"]} />
<RerankList
  model={{ name: "Reranker", description: "Cross-encoder" }}
  query="How do I rotate an API key without downtime?"
  chunks={chunks}
  topK={Number(topK)}
/>`,
      },
      {
        type: "example",
        title: "Open a chunk",
        previewId: "RerankList/select",
        code: `const [selected, setSelected] = useState<RerankChunk | null>(null);

<RerankList
  model={{ name: "Cohere Rerank 3.5", description: "Hosted reranker" }}
  query={question}
  chunks={chunks}
  selectedId={selected?.id ?? null}
  onSelect={setSelected}
/>`,
      },
      {
        type: "example",
        title: "Source logos",
        previewId: "RerankList/logos",
        code: `const chunks: RerankChunk[] = [
  { id: "policy", title: "Billing › Refund policy", site: "Docs", icon: <IconBook />, similarity: 0.86, relevance: 0.93 },
  { id: "pricing", title: "Pricing page", site: "Notion", icon: <IconBrandNotion />, similarity: 0.84, relevance: 0.22 },
  { id: "tax", title: "Invoices and tax", site: "Help center", similarity: 0.66, relevance: 0.08 },
];

<RerankList model={{ name: "bge-reranker-v2", description: "Self-hosted" }} query={question} chunks={chunks} topK={2} />`,
      },
      {
        type: "example",
        title: "Narrow: bars and moves step aside",
        previewId: "RerankList/narrow",
        code: `<div style={{ width: 360 }}>
  <RerankList model={{ name: "Reranker" }} query={question} chunks={chunks} />
</div>`,
      },
      {
        type: "example",
        title: "Many chunks and long titles",
        previewId: "RerankList/many",
        code: `<RerankList query={longQuestion} chunks={sixteenChunks} topK={5} maxRows={6} />`,
      },
      {
        type: "example",
        title: "Loading, nothing found and error",
        previewId: "RerankList/states",
        code: `<RerankList query={question} chunks={[]} loading />
<RerankList query={question} chunks={[]} />
<RerankList
  query={question}
  chunks={[]}
  error="The vector store did not answer in 10 seconds."
  onRetry={search}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  RerankList: {
    whenToUse: [
      "Showing what a RAG step found for a question and which chunks the reranker kept for the prompt",
      "Making a reranker visible: the best vector hit can fall out, a lower one can climb into the top few",
      "Debugging retrieval – why an answer quoted one source and not another",
    ],
    whenNotToUse: [
      "Sources under an answer in a chat – use `SourceList` or `CitedText`",
      "The web search tool call itself with its results – use `SearchTool`",
      "What fills the context window and how much room is left – use `ContextBreakdown` or `ContextUsage`",
      "A research run that reads many sources over time – use `ResearchProgress`",
      "Comparing several whole answers – use `ParallelAttempts`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves into the list as one stop, on the selected chunk or on rank 1" },
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves to the chunk one rank up or down – in the order they stand, not the order they came in" },
      { keys: ["Home", "End"], action: "Moves to the first or the last chunk" },
      { keys: ["Enter", "Space"], action: "Selects the chunk, or lets it go" },
      { keys: ["Escape"], action: "Lets go of the selected chunk" },
    ],
    accessibility: [
      "The list is a `section` named by the reranker; the chunks form a listbox named \"Chunks\" and described by the question, in rank order, each an option with its rank (`aria-posinset`)",
      "Each chunk reads its title, source, score, rank, how far it moved and whether it goes into the prompt: \"API keys › Rotating keys, Docs, relevance 0.96, rank 1 of 6, up 1, in the prompt\"; the chunk being scored adds \"being scored\"",
      "A polite live region (not shown) says which chunks went into the prompt once the reranker is done",
      "Left-out chunks fade their logo, bar and move arrow and print title and score in the muted color, so their text keeps a contrast of 4.5:1; the arrows and the cut line are decoration, the same facts are in the name of each chunk",
      "Focus rings show for the keyboard only; in forced colors the kept chunks get an outline and the bars a system color",
      "Titles, snippets and the question keep their own direction in any script (`dir=\"auto\"`)",
    ],
    motion: [
      "When the reranker is done every chunk glides to its new place at once (420ms on `--ae-ease`), the top few lift onto cards and the rest fade (260ms)",
      "A scored chunk's bar turns to the accent (150ms) and grows or shrinks to its relevance (320ms)",
      "A soft sheen runs over the chunk being scored (1.6s, the only endless motion of the list)",
      "The cut line draws out from its label (420ms) while the label fades in; the move numbers fade up (260ms)",
      "With reduced motion nothing moves: the rows jump to their places, bars take their width at once, no sheen and no drawing – only colors change",
    ],
    responsive: [
      "Fills its container and adapts to its width, not to the window",
      "Under 420px the bars and the move numbers step aside – ranks, logos, titles and scores stay",
      "More than `maxRows` (10) chunks scroll inside the list, with a soft fade where more wait below",
      "Rows keep one height (44px, a touch target too): long titles, snippets and the question end in … with the full text on hover",
    ],
    notesForAi: [
      "Pass the chunks exactly as the vector search returned them, with `similarity`; the component sorts them both ways itself – do not pre-sort by relevance",
      "Add `relevance` to each chunk as the reranker scores it and pass all chunks again – the list shows the progress and reorders once every chunk has a relevance; drive it from the real reranker events, not from a timer",
      "Keep `topK` equal to what really goes into the prompt, so the line means something",
      "Use short titles with a path (`Docs › Section`) and one line of the chunk's text as `snippet`; put the source name in `site` (or a `url` to derive it) and a logo node or image address in `icon`",
      "Scores are 0 to 1; normalize other scales before passing them, or keep them and change how they print with `formatScore`",
      "Selection follows the kit pair `selectedId` / `onSelectedIdChange(id | null)`; `onSelect(chunk | null)` fires at the same time with the whole chunk, handy to open it elsewhere (a side panel, the document at that passage)",
      "The tag in the head is a Mantine `Badge`: gray while the chunks are found or scored, blue once the top K is chosen; it carries no run status",
      "One RerankList shows one question; for several questions render one per question or page between them yourself",
      'Every text goes through `labels`, for example `labels={{ cut: "Sent to the model", kept: (k) => k + " kept" }}`',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "RerankList",
      description:
        "Modern: the model tile uses the shared tile radius (`--ae-tile-radius`) instead of the field radius, like the tiles of ParallelAttempts and IssueStack. Default unchanged",
    },
    {
      name: "RerankList",
      description:
        "New list for one retrieval step of a RAG pipeline: the chunks a vector search found with their similarity, the reranker's relevance as it scores them (with a sheen on the chunk it reads), then every chunk gliding to its new rank with how far it moved, the top K on cards above an `Into the prompt` line and the rest faded. Reranker and question in the head, a tag with the phase, controlled or uncontrolled selection (`selectedId` + `onSelectedIdChange`, or `onSelect` with the chunk), `formatScore`, `maxRows` with scrolling, loading, empty and error states, `labels`, 44 component tokens; Modern follows the affectUI rerank list: 44px rows in a 3% well, kept rows on white cards, 56px bars that turn blue, a drawn cut line",
    },
  ],
  components: ["RerankList"],
};

export const heights: UnitHeights = {
  "rerank-list": "560px",
  "RerankList/top-k": "600px",
  "RerankList/select": "670px",
  "RerankList/logos": "490px",
  "RerankList/narrow": "580px",
  "RerankList/many": "540px",
  "RerankList/states": "790px",
};
