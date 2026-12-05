import type React from 'react';

export interface RerankChunk {
  /** Stable unique id; the row keeps it while it moves */
  id: string;
  /** Title of the chunk, best with its path, for example `API keys › Rotating keys` */
  title: string;
  /** One line of the chunk's text, shown under the title */
  snippet?: string;
  /** Short name of where the chunk comes from, such as `Docs` or `notion.so`; the host of `url` by default */
  site?: string;
  /** Address of the document the chunk comes from */
  url?: string;
  /** Logo of the source: an image address or any node; the first letter of the site by default */
  icon?: string | React.ReactNode;
  /** Score of the vector search, 0 to 1; sets the order the chunks come in */
  similarity: number;
  /** Score of the reranker, 0 to 1; leave it out until the reranker has scored the chunk */
  relevance?: number;
}

export interface RerankModel {
  /** Name of the reranker, for example `Cohere Rerank 3.5` */
  name: string;
  /** Second line under the name, `labels.model` (`Cross-encoder`) by default */
  description?: string;
  /** Mark in the tile before the name; sorting arrows by default */
  icon?: React.ReactNode;
}

export type RerankPhase = 'retrieved' | 'reranking' | 'reranked';

export interface RankedChunk {
  chunk: RerankChunk;
  /** Place in the order shown, 1-based */
  rank: number;
  /** Place in the order of the vector search, 1-based */
  retrievalRank: number;
  /** Places the chunk climbed (positive) or fell (negative) once reranked; 0 before */
  moved: number;
  /** Whether the reranker scored it */
  scored: boolean;
  /** Whether it goes into the prompt; only once every chunk is scored */
  kept: boolean;
}

export interface RerankSummary {
  phase: RerankPhase;
  rows: RankedChunk[];
  total: number;
  scored: number;
  /** Top K limited to the number of chunks */
  kept: number;
  /** Id of the chunk the reranker reads next while it runs */
  scoringId?: string;
  /** Index in `rows` after which the cut line stands; `undefined` when there is no line */
  cutAfter?: number;
}

export interface RerankListLabels {
  /** Name of the reranker in the head when no `model` is given, `Reranker` by default */
  title: string;
  /** Second line under the name when the model has no description, `Cross-encoder` by default */
  model: string;
  /** Tag before the reranker starts, `6 found` by default */
  found: (total: number) => string;
  /** Tag while the reranker runs, `Reranking 2/6` by default */
  reranking: (scored: number, total: number) => string;
  /** Tag once every chunk is scored, `Top 3 → prompt` by default */
  kept: (kept: number, total: number) => string;
  /** Count over the rows, `6 chunks` by default */
  chunks: (total: number) => string;
  /** Header of the score column before the reranker scored anything, `Similarity` by default */
  similarity: string;
  /** Header of the score column once the reranker runs, `Relevance` by default */
  relevance: string;
  /** Label of the cut line, `Into the prompt` by default */
  cut: string;
  /** Accessible name of the list, `Chunks` by default */
  list: string;
  /** Read for a chunk that goes into the prompt, `in the prompt` by default */
  inPrompt: string;
  /** Read for a chunk the reranker left out, `left out` by default */
  leftOut: string;
  /** Read for a chunk the reranker reads now, `being scored` by default */
  scoring: string;
  /** Score part of a chunk's name, `relevance 0.96` or `similarity 0.77` by default */
  score: (kind: 'similarity' | 'relevance', value: string) => string;
  /** Rank part of a chunk's name, `rank 1 of 6` by default */
  rank: (rank: number, total: number) => string;
  /** Move part of a chunk's name, `up 2` or `down 4` by default */
  moved: (moved: number) => string;
  /** Announced once every chunk is scored, `Into the prompt: A, B, C` by default */
  announce: (titles: string[]) => string;
  /** Title of the empty list, `Nothing found` by default */
  emptyTitle: string;
  /** Text under the title of the empty list */
  emptyDescription: string;
  /** Accessible name of the placeholder while chunks load, `Searching` by default */
  loading: string;
}

export const DEFAULT_RERANK_LIST_LABELS: RerankListLabels = {
  title: 'Reranker',
  model: 'Cross-encoder',
  found: (total) => `${total} found`,
  reranking: (scored, total) => `Reranking ${scored}/${total}`,
  kept: (kept) => (kept === 0 ? 'None → prompt' : `Top ${kept} → prompt`),
  chunks: (total) => `${total} ${total === 1 ? 'chunk' : 'chunks'}`,
  similarity: 'Similarity',
  relevance: 'Relevance',
  cut: 'Into the prompt',
  list: 'Chunks',
  inPrompt: 'in the prompt',
  leftOut: 'left out',
  scoring: 'being scored',
  score: (kind, value) => `${kind} ${value}`,
  rank: (rank, total) => `rank ${rank} of ${total}`,
  moved: (moved) => (moved > 0 ? `up ${moved}` : `down ${-moved}`),
  announce: (titles) =>
    titles.length === 0 ? 'Nothing goes into the prompt.' : `Into the prompt: ${titles.join(', ')}`,
  emptyTitle: 'Nothing found',
  emptyDescription: 'The search found no chunks for this question.',
  loading: 'Searching',
};

export const DEFAULT_RERANK_TOP_K = 3;

export function defaultFormatRerankScore(value: number): string {
  return clampScore(value).toFixed(2);
}

export function clampScore(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

function byScore(chunks: RerankChunk[], score: (chunk: RerankChunk) => number): RerankChunk[] {
  return chunks
    .map((chunk, index) => ({ chunk, index }))
    .sort((a, b) => score(b.chunk) - score(a.chunk) || a.index - b.index)
    .map((entry) => entry.chunk);
}

/** Orders the chunks for the phase they are in: by similarity until every chunk is scored, then by relevance with the top K kept */
export function rankChunks(
  chunks: RerankChunk[],
  topK: number = DEFAULT_RERANK_TOP_K
): RerankSummary {
  const retrieval = byScore(chunks, (chunk) => clampScore(chunk.similarity));
  const retrievalRank = new Map(retrieval.map((chunk, index) => [chunk.id, index + 1]));
  const total = chunks.length;
  const scored = chunks.filter((chunk) => chunk.relevance !== undefined).length;
  const phase: RerankPhase =
    total > 0 && scored === total ? 'reranked' : scored > 0 ? 'reranking' : 'retrieved';
  const kept = Math.max(0, Math.min(total, Math.floor(topK)));
  const order =
    phase === 'reranked' ? byScore(chunks, (chunk) => clampScore(chunk.relevance ?? 0)) : retrieval;
  const rows = order.map((chunk, index): RankedChunk => {
    const from = retrievalRank.get(chunk.id) ?? index + 1;
    return {
      chunk,
      rank: index + 1,
      retrievalRank: from,
      moved: phase === 'reranked' ? from - (index + 1) : 0,
      scored: chunk.relevance !== undefined,
      kept: phase === 'reranked' && index < kept,
    };
  });
  return {
    phase,
    rows,
    total,
    scored,
    kept,
    scoringId:
      phase === 'reranking'
        ? retrieval.find((chunk) => chunk.relevance === undefined)?.id
        : undefined,
    cutAfter: phase === 'reranked' && kept > 0 && kept < total ? kept - 1 : undefined,
  };
}

export function getRerankTagColor(phase: RerankPhase): 'blue' | 'gray' {
  return phase === 'reranked' ? 'blue' : 'gray';
}
