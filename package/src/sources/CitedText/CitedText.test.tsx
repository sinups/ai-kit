import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { fireEvent, within } from '@testing-library/react';
import { setElementWidth } from '../../primitives/_testing/element-width';
import type { CitedSegment, Source } from '../types';
import { CitedText } from './CitedText';

const SOURCES: Source[] = [
  { id: 'tw', title: 'Prompt caching, explained', site: 'Tokenwise' },
  { id: 'ln', title: 'Latency notes', site: 'Latency Notes' },
  { id: 'iw', title: 'Semantic caches', site: 'Inference Weekly' },
];

const SEGMENTS: CitedSegment[] = [
  { text: 'The biggest win is prompt caching.', cite: ['tw'] },
  { text: ' Put the system prompt first.', cite: ['ln', 'tw', 'ghost'] },
  { text: ' Add a semantic cache.', cite: ['iw'], paragraph: true },
  { text: ' Stream the rest.' },
];

function segmentOf(text: string): HTMLElement {
  return screen.getByText((_, element) =>
    Boolean(
      element?.getAttribute('class')?.includes('segment') && element.textContent?.startsWith(text)
    )
  );
}

function cardOf(title: string): HTMLElement {
  return within(screen.getByRole('list', { name: 'Sources' }))
    .getByText(title)
    .closest('[data-layout]') as HTMLElement;
}

describe('sources/CitedText', () => {
  let restore: () => void;
  beforeEach(() => {
    restore = setElementWidth(640);
  });
  afterEach(() => restore());

  it('renders paragraphs with one numbered marker per known source', () => {
    const { container } = render(<CitedText sources={SOURCES} segments={SEGMENTS} />);
    expect(container.querySelectorAll('.paragraph')).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /^Source / })).toHaveLength(4);
    expect(screen.getByText('Stream the rest.', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Sources' })).toBeInTheDocument();
  });

  it('keeps the last word with its markers and spaces outside the highlight', () => {
    render(<CitedText sources={SOURCES} segments={SEGMENTS} />);
    const segment = segmentOf('Put the system');
    expect(segment.textContent?.startsWith(' ')).toBe(false);
    expect(segment.querySelector('[class*="keep"]')?.textContent).toMatch(/^first\./);
  });

  it('lets a long last word break and keeps only its tail with the markers', () => {
    render(
      <CitedText
        sources={SOURCES}
        segments={[
          { text: 'See https://reports.internal.example.com/q3/caching-benchmarks.', cite: ['tw'] },
        ]}
      />
    );
    const keep = segmentOf('See').querySelector('[class*="keep"]') as HTMLElement;
    expect(keep.textContent).toMatch(/^nchmarks\.1$/);
    expect(segmentOf('See').textContent).toMatch(/^See https:\/\/reports/);
  });

  it('joins the markers of one claim on coarse pointers so their touch zones do not overlap', () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...original(query),
      matches: query === '(pointer: coarse)',
    })) as typeof window.matchMedia;
    try {
      render(<CitedText sources={SOURCES} segments={SEGMENTS} />);
      expect(screen.getAllByRole('button', { name: /^Source / })).toHaveLength(3);
      expect(screen.getByRole('button', { name: /Source 2.*Source 1/ })).toHaveTextContent('2+1');
    } finally {
      window.matchMedia = original;
    }
  });

  it('puts name chips before the closing punctuation', () => {
    render(<CitedText sources={SOURCES} text="Caching wins [1]." display="name" />);
    const keep = segmentOf('Caching').querySelector('[class*="keep"]') as HTMLElement;
    expect(keep.textContent).toBe('wins Tokenwise.');
  });

  it('draws the sources as chips by default and as cards on request', () => {
    const { rerender } = render(<CitedText sources={SOURCES} segments={SEGMENTS} />);
    expect(cardOf('Tokenwise')).toHaveAttribute('data-layout', 'chips');
    rerender(<CitedText sources={SOURCES} segments={SEGMENTS} sourcesLayout="row" />);
    expect(cardOf('Latency notes')).toHaveAttribute('data-layout', 'row');
  });

  it('lights the sentence and its source cards while a marker is pointed', () => {
    render(<CitedText sources={SOURCES} segments={SEGMENTS} />);
    const marker = screen.getAllByRole('button', { name: /Source 2: Latency Notes/ })[0];
    fireEvent.mouseEnter(marker);
    expect(segmentOf('Put the system')).toHaveAttribute('data-active');
    expect(segmentOf('The biggest')).not.toHaveAttribute('data-active');
    expect(cardOf('Latency notes')).toHaveAttribute('data-active');
    expect(cardOf('Prompt caching, explained')).toHaveAttribute('data-active');
    expect(cardOf('Semantic caches')).not.toHaveAttribute('data-active');
    expect(cardOf('Semantic caches')).toHaveAttribute('data-dimmed');
    expect(screen.getByRole('button', { name: /Source 3/ })).toHaveAttribute('data-dimmed');
  });

  it('lights every sentence that cites a pointed source and mutes the rest', () => {
    const onActiveSourceChange = jest.fn();
    const { container } = render(
      <CitedText
        sources={SOURCES}
        segments={SEGMENTS}
        onActiveSourceChange={onActiveSourceChange}
      />
    );
    fireEvent.mouseEnter(cardOf('Prompt caching, explained'));
    expect(onActiveSourceChange).toHaveBeenLastCalledWith('tw');
    expect(segmentOf('The biggest')).toHaveAttribute('data-active');
    expect(segmentOf('Put the system')).toHaveAttribute('data-active');
    expect(segmentOf('Add a semantic')).not.toHaveAttribute('data-active');
    expect(container.querySelector('[data-dimmed]')).not.toBeNull();
  });

  it('follows a controlled active source', () => {
    render(<CitedText sources={SOURCES} segments={SEGMENTS} activeSourceId="iw" />);
    expect(segmentOf('Add a semantic')).toHaveAttribute('data-active');
    expect(screen.getByRole('button', { name: /Source 3/ })).toHaveAttribute('data-active');
  });

  it('parses text markers, shows names, the summary and sources on top', () => {
    const { container } = render(
      <CitedText
        sources={SOURCES}
        text="Caching wins [1, 2]. Stream the rest."
        display="name"
        sourcesPosition="top"
        withSummary
        pagesRead={12}
      />
    );
    expect(screen.getByText('3 sources · 12 pages read')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Source 1/ })).toHaveTextContent('Tokenwise+1');
    const list = screen.getByRole('list', { name: 'Sources' });
    const text = container.querySelector('.paragraph') as HTMLElement;
    expect(list.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('renders nothing without text and no list with sourcesPosition none', () => {
    const { container, rerender } = render(<CitedText sources={SOURCES} segments={[]} />);
    expect(container.querySelector('.paragraph')).toBeNull();
    rerender(<CitedText sources={SOURCES} segments={SEGMENTS} sourcesPosition="none" />);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('groups consecutive items into one bulleted list with bold leads under the heading', () => {
    render(
      <CitedText
        sources={SOURCES}
        sourcesPosition="none"
        heading="Answer"
        segments={[
          { text: 'Caching wins.', cite: ['tw'] },
          { item: true, lead: 'Order:', text: 'system prompt first.', cite: ['ln'] },
          { item: true, lead: 'Cache:', text: 'a semantic cache in front.', cite: ['iw'] },
          { paragraph: true, text: 'Stream the rest.' },
        ]}
      />
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].closest('ul')).toBe(items[1].closest('ul'));
    expect(within(items[0]).getByText('Order:').tagName).toBe('STRONG');
    expect(within(items[1]).getByRole('button', { name: /Source 3/ })).toBeInTheDocument();
    const heading = screen.getByText('Answer');
    expect(
      heading.compareDocumentPosition(items[0]) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
