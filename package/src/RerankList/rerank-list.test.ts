import {
  DEFAULT_RERANK_LIST_LABELS,
  defaultFormatRerankScore,
  getRerankTagColor,
  rankChunks,
  type RerankChunk,
} from './rerank-list';

const RETRIEVED: RerankChunk[] = [
  { id: 'a', title: 'A', similarity: 0.82 },
  { id: 'b', title: 'B', similarity: 0.8 },
  { id: 'c', title: 'C', similarity: 0.79 },
  { id: 'd', title: 'D', similarity: 0.8 },
];

const RERANKED: RerankChunk[] = [
  { id: 'a', title: 'A', similarity: 0.82, relevance: 0.31 },
  { id: 'b', title: 'B', similarity: 0.8, relevance: 0.96 },
  { id: 'c', title: 'C', similarity: 0.79, relevance: 0.88 },
  { id: 'd', title: 'D', similarity: 0.8, relevance: 0.12 },
];

describe('rankChunks', () => {
  it('orders by similarity, keeping the given order on ties, before anything is scored', () => {
    const summary = rankChunks(RETRIEVED);
    expect(summary.phase).toBe('retrieved');
    expect(summary.rows.map((row) => row.chunk.id)).toEqual(['a', 'b', 'd', 'c']);
    expect(summary.rows.every((row) => row.moved === 0 && !row.kept)).toBe(true);
    expect(summary.cutAfter).toBeUndefined();
    expect(summary.scoringId).toBeUndefined();
  });

  it('keeps the retrieval order while reranking and points at the next chunk to score', () => {
    const chunks = RETRIEVED.map((chunk) =>
      chunk.id === 'a' ? { ...chunk, relevance: 0.3 } : chunk
    );
    const summary = rankChunks(chunks);
    expect(summary.phase).toBe('reranking');
    expect(summary.scored).toBe(1);
    expect(summary.rows.map((row) => row.chunk.id)).toEqual(['a', 'b', 'd', 'c']);
    expect(summary.scoringId).toBe('b');
  });

  it('orders by relevance once every chunk is scored and keeps the top K', () => {
    const summary = rankChunks(RERANKED, 2);
    expect(summary.phase).toBe('reranked');
    expect(summary.rows.map((row) => row.chunk.id)).toEqual(['b', 'c', 'a', 'd']);
    expect(summary.rows.map((row) => row.moved)).toEqual([1, 2, -2, -1]);
    expect(summary.rows.map((row) => row.kept)).toEqual([true, true, false, false]);
    expect(summary.cutAfter).toBe(1);
  });

  it('draws no line when none or all are kept', () => {
    expect(rankChunks(RERANKED, 0).cutAfter).toBeUndefined();
    expect(rankChunks(RERANKED, 0).kept).toBe(0);
    expect(rankChunks(RERANKED, 9).cutAfter).toBeUndefined();
    expect(rankChunks(RERANKED, 9).kept).toBe(4);
  });

  it('treats an empty list as retrieved', () => {
    expect(rankChunks([]).phase).toBe('retrieved');
  });
});

describe('labels and scores', () => {
  it('formats scores with two decimals inside 0 to 1', () => {
    expect(defaultFormatRerankScore(0.956)).toBe('0.96');
    expect(defaultFormatRerankScore(1.4)).toBe('1.00');
    expect(defaultFormatRerankScore(Number.NaN)).toBe('0.00');
  });

  it('words the tag for every phase', () => {
    expect(DEFAULT_RERANK_LIST_LABELS.found(6)).toBe('6 found');
    expect(DEFAULT_RERANK_LIST_LABELS.reranking(2, 6)).toBe('Reranking 2/6');
    expect(DEFAULT_RERANK_LIST_LABELS.kept(3, 6)).toBe('Top 3 → prompt');
    expect(DEFAULT_RERANK_LIST_LABELS.kept(0, 6)).toBe('None → prompt');
  });

  it('paints only the finished tag with the accent', () => {
    expect(getRerankTagColor('retrieved')).toBe('gray');
    expect(getRerankTagColor('reranking')).toBe('gray');
    expect(getRerankTagColor('reranked')).toBe('blue');
  });
});
