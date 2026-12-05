import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { RerankChunk } from './rerank-list';
import { RerankList } from './RerankList';

const RETRIEVED: RerankChunk[] = [
  { id: 'create', title: 'API keys › Creating a key', site: 'Docs', similarity: 0.82 },
  { id: 'rotate', title: 'API keys › Rotating keys', site: 'Docs', similarity: 0.8 },
  { id: 'changelog', title: 'Changelog 2.14', site: 'Changelog', similarity: 0.79 },
  { id: 'incident', title: 'Runbook › Incident 412', similarity: 0.68 },
];

const SCORES: Record<string, number> = {
  create: 0.31,
  rotate: 0.96,
  changelog: 0.88,
  incident: 0.61,
};
const RERANKED = RETRIEVED.map((chunk) => ({ ...chunk, relevance: SCORES[chunk.id] }));

function options() {
  return screen.getAllByRole('option');
}

describe('RerankList', () => {
  it('shows the retrieval order with similarity before the reranker runs', () => {
    render(<RerankList chunks={RETRIEVED} query="How do I rotate an API key?" />);
    expect(screen.getByText('4 found')).toBeInTheDocument();
    expect(screen.getByText('Similarity')).toBeInTheDocument();
    expect(screen.getByText('How do I rotate an API key?')).toBeInTheDocument();
    expect(options()[0]).toHaveAccessibleName(
      'API keys › Creating a key, Docs, similarity 0.82, rank 1 of 4'
    );
  });

  it('counts the scored chunks and marks the next one while reranking', () => {
    const chunks = RETRIEVED.map((chunk) =>
      chunk.id === 'create' ? { ...chunk, relevance: 0.31 } : chunk
    );
    render(<RerankList chunks={chunks} />);
    expect(screen.getByText('Reranking 1/4')).toBeInTheDocument();
    expect(screen.getByText('Relevance')).toBeInTheDocument();
    expect(options()[1]).toHaveAttribute('data-scoring');
    expect(options()[1]).toHaveAccessibleName(/being scored$/);
  });

  it('orders by relevance, keeps the top K above the line and says how far each moved', () => {
    render(<RerankList chunks={RERANKED} topK={2} />);
    expect(screen.getByText('Top 2 → prompt')).toBeInTheDocument();
    expect(screen.getByText('Into the prompt')).toBeInTheDocument();
    const rows = options();
    expect(rows.map((row) => row.getAttribute('aria-posinset'))).toEqual(['1', '2', '3', '4']);
    expect(rows[0]).toHaveAccessibleName(
      'API keys › Rotating keys, Docs, relevance 0.96, rank 1 of 4, up 1, in the prompt'
    );
    expect(rows[3]).toHaveAccessibleName(
      'API keys › Creating a key, Docs, relevance 0.31, rank 4 of 4, down 3, left out'
    );
    expect(rows[0]).toHaveAttribute('data-kept');
    expect(rows[2]).toHaveAttribute('data-dropped');
  });

  it('announces what goes into the prompt once the reranker is done', () => {
    const { rerender } = render(<RerankList chunks={RETRIEVED} topK={2} />);
    expect(screen.getByRole('status')).toHaveTextContent('');
    rerender(
      <>
        <RerankList chunks={RERANKED} topK={2} />
      </>
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Into the prompt: API keys › Rotating keys, Changelog 2.14'
    );
  });

  it('moves through the rows in rank order with the arrow keys and selects with Enter', async () => {
    const onSelect = jest.fn();
    render(<RerankList chunks={RERANKED} onSelect={onSelect} />);
    const rows = options();
    expect(rows[0]).toHaveAttribute('tabindex', '0');
    expect(rows[1]).toHaveAttribute('tabindex', '-1');
    await userEvent.tab();
    expect(rows[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(rows[1]).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(rows[3]).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(rows[0]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'rotate' }));
    expect(rows[0]).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Escape}');
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it('follows a controlled selection', async () => {
    const onSelect = jest.fn();
    render(<RerankList chunks={RERANKED} selectedId="changelog" onSelect={onSelect} />);
    expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName(/^Changelog 2.14/);
    await userEvent.click(options()[0]);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'rotate' }));
    expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName(/^Changelog 2.14/);
  });

  it('reports the selected id and describes the list with the question', async () => {
    const onSelectedIdChange = jest.fn();
    render(
      <RerankList
        chunks={RERANKED}
        query="How do I rotate an API key?"
        onSelectedIdChange={onSelectedIdChange}
      />
    );
    expect(screen.getByRole('listbox')).toHaveAccessibleDescription('How do I rotate an API key?');
    await userEvent.click(options()[1]);
    expect(onSelectedIdChange).toHaveBeenLastCalledWith('changelog');
    await userEvent.click(options()[1]);
    expect(onSelectedIdChange).toHaveBeenLastCalledWith(null);
  });

  it('shows the model, loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(
      <RerankList
        chunks={[]}
        model={{ name: 'Cohere Rerank 3.5', description: 'Hosted' }}
        loading
      />
    );
    expect(screen.getByText('Cohere Rerank 3.5')).toBeInTheDocument();
    expect(screen.getByText('Hosted')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Searching' })).toHaveAttribute('aria-busy', 'true');
    rerender(<RerankList chunks={[]} error="The vector store did not answer." onRetry={onRetry} />);
    expect(screen.getByText('The vector store did not answer.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<RerankList chunks={[]} />);
    expect(screen.getByText('Nothing found')).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('takes labels and a score format', () => {
    render(
      <RerankList
        chunks={RERANKED}
        topK={0}
        formatScore={(value) => `${Math.round(value * 100)}%`}
        labels={{ kept: () => 'Nothing kept', relevance: 'Score' }}
      />
    );
    expect(screen.getByText('Nothing kept')).toBeInTheDocument();
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('96%')).toBeInTheDocument();
    expect(screen.queryByText('Into the prompt')).not.toBeInTheDocument();
  });
});
