import React from 'react';
import { render, screen } from '@mantine-tests/core';
import type { SyntaxHighlighter } from '../utils/highlighter';
import { DiffView } from './DiffView';

const OLD = 'const total = sum(items);\nreturn total;';
const NEW = 'const total = sumBy(items, price);\nreturn total;';

const keywordHighlighter: SyntaxHighlighter = (code) =>
  code
    .split('\n')
    .map((line) =>
      (line.match(/\w+|\W+/g) ?? []).map((content) =>
        content === 'const' ? { content, color: 'rgb(255, 0, 0)' } : { content }
      )
    );

describe('tools/DiffView', () => {
  it('highlights changed words when asked', () => {
    const { container } = render(<DiffView oldText={OLD} newText={NEW} wordHighlight />);
    const marks = Array.from(container.querySelectorAll('mark')).map((mark) => mark.textContent);
    expect(marks).toContain('sum(items');
  });

  it('leaves replaced lines unmarked by default', () => {
    const { container } = render(<DiffView oldText={OLD} newText={NEW} />);
    expect(container.querySelectorAll('mark')).toHaveLength(0);
    expect(container.querySelectorAll('[data-type="remove"]')).toHaveLength(1);
  });

  it('colors tokens from the highlighter and keeps word marks on top', () => {
    const { container } = render(
      <DiffView oldText={OLD} newText={NEW} wordHighlight highlighter={keywordHighlighter} />
    );
    const colored = Array.from(container.querySelectorAll<HTMLElement>('span[style]')).filter(
      (node) => node.style.color === 'rgb(255, 0, 0)'
    );
    expect(colored.map((node) => node.textContent)).toEqual(['const', 'const']);
    expect(container.querySelectorAll('mark').length).toBeGreaterThan(0);
  });

  it('wraps long lines only when asked', () => {
    const { container, rerender } = render(<DiffView oldText={OLD} newText={NEW} />);
    expect(container.querySelector('[data-wrap]')).toBeNull();
    rerender(<DiffView oldText={OLD} newText={NEW} wrapLines />);
    expect(container.querySelector('[data-wrap="true"]')).not.toBeNull();
  });

  it('starts the numbers at startLine for a hunk', () => {
    const { container } = render(
      <DiffView oldText={'a\nb'} newText={'a\nx'} startLine={38} highlighter={keywordHighlighter} />
    );
    const numbers = Array.from(container.querySelectorAll('[data-type]')).map(
      (row) => row.querySelector('[class*="number"]')?.textContent
    );
    expect(numbers).toEqual(['38', '39', '39']);
  });

  it('numbers from 1 when startLine is not a number', () => {
    const { container } = render(<DiffView oldText={'a\nb'} newText={'a\nx'} startLine={NaN} />);
    const numbers = Array.from(container.querySelectorAll('[data-type]')).map(
      (row) => row.querySelector('[class*="number"]')?.textContent
    );
    expect(numbers).toEqual(['1', '2', '2']);
  });

  it('numbers removed lines by the old text and added lines by the new one', () => {
    const { container } = render(<DiffView oldText={'a\nb\nc'} newText={'a\nx\ny\nc'} />);
    const rows = Array.from(container.querySelectorAll('[data-type]')).map((row) => [
      row.getAttribute('data-type'),
      row.querySelector('[class*="number"]')?.textContent,
    ]);
    expect(rows).toEqual([
      ['context', '1'],
      ['remove', '2'],
      ['add', '2'],
      ['add', '3'],
      ['context', '4'],
    ]);
  });

  it('shows a pure addition and a pure removal', () => {
    const { container, rerender } = render(<DiffView oldText="" newText={'one\ntwo'} />);
    expect(container.querySelectorAll('[data-type="add"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-type="remove"]')).toHaveLength(0);
    rerender(<DiffView oldText={'one\ntwo'} newText="" />);
    expect(container.querySelectorAll('[data-type="remove"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-type="add"]')).toHaveLength(0);
  });

  it('ignores a trailing newline', () => {
    const { container } = render(<DiffView oldText={'same\n'} newText="same" />);
    expect(container.querySelectorAll('[data-type="context"]')).toHaveLength(1);
  });

  it('says there are no changes when both texts are empty', () => {
    const { container } = render(<DiffView oldText="" newText="" />);
    expect(container.querySelectorAll('[data-type]')).toHaveLength(0);
    expect(screen.getByText('No changes')).toBeTruthy();
  });

  it('keeps an unchanged file visible and announces that nothing changed', () => {
    const { container } = render(
      <DiffView oldText={OLD} newText={OLD} labels={{ noChanges: 'Identical' }} />
    );
    expect(container.querySelectorAll('[data-type="context"]')).toHaveLength(2);
    expect(screen.getByText('Identical')).toBeTruthy();
  });

  it('reads out the kind of every changed line', () => {
    const { container } = render(
      <DiffView oldText={OLD} newText={NEW} labels={{ added: 'Plus', removed: 'Minus' }} />
    );
    const removed = container.querySelector('[data-type="remove"]')!;
    const added = container.querySelector('[data-type="add"]')!;
    expect(removed.textContent).toContain('Minus: ');
    expect(added.textContent).toContain('Plus: ');
    expect(container.querySelector('[data-type="context"]')!.textContent).not.toMatch(/Plus|Minus/);
  });

  it('sizes the number column by the largest line number', () => {
    const text = Array.from({ length: 120 }, (_, index) => `line ${index}`).join('\n');
    const { container } = render(<DiffView oldText={text} newText={`${text}\nend`} />);
    const root = container.querySelector('[data-type]')!.parentElement!
      .parentElement as HTMLElement;
    expect(root.style.getPropertyValue('--ae-diff-digits')).toBe('3');
  });

  it('renders plain text for a language without a highlighter', () => {
    const { container } = render(<DiffView oldText={OLD} newText={NEW} language="ts" />);
    expect(container.querySelectorAll('span[style]')).toHaveLength(0);
    expect(container.textContent).toContain('sumBy(items, price)');
  });

  it('passes className and style to the root', () => {
    const { container } = render(
      <DiffView oldText={OLD} newText={NEW} className="custom" style={{ maxWidth: 200 }} />
    );
    const root = container.querySelector('[data-type]')!.parentElement!
      .parentElement as HTMLElement;
    expect(root.classList.contains('custom')).toBe(true);
    expect(root.style.maxWidth).toBe('200px');
    expect(root.style.getPropertyValue('--ae-diff-digits')).toBe('1');
  });

  it('pairs replaced lines by similarity when a line is inserted at the top of a block', () => {
    const { container } = render(
      <DiffView
        oldText="const total = sum(items);"
        newText={'// cached\nconst total = sumBy(items, price);'}
        wordHighlight
      />
    );
    const added = container.querySelectorAll('[data-type="add"]');
    expect(added[0].querySelectorAll('mark')).toHaveLength(0);
    expect(added[1].querySelector('mark')?.textContent).toBe('sumBy(items, price');
    expect(container.querySelector('[data-type="remove"] mark')?.textContent).toBe('sum(items');
  });

  it('pairs a near-identical line over two loose matches', () => {
    const { container } = render(
      <DiffView
        oldText={'  pro: { seat: 8, currency: "usd" },\n  team: { seat: 12, currency: "usd" },'}
        newText={
          '  starter: { seat: 0, currency: "usd" },\n  pro: { seat: 10, currency: "usd" },\n  team: { seat: 15, currency: "usd", minSeats: 3 },'
        }
        wordHighlight
      />
    );
    const marks = (type: string) =>
      Array.from(container.querySelectorAll(`[data-type="${type}"]`)).map((row) =>
        Array.from(row.querySelectorAll('mark')).map((mark) => mark.textContent)
      );
    expect(marks('remove')).toEqual([['8'], []]);
    expect(marks('add')).toEqual([[], ['10'], []]);
  });

  it('keeps the scrolled-away code out from under the line numbers', () => {
    const { container } = render(<DiffView oldText={OLD} newText={NEW} />);
    const root = container.querySelector('[data-type]')!.parentElement!
      .parentElement as HTMLElement;
    root.scrollLeft = 120;
    root.dispatchEvent(new Event('scroll'));
    expect(root.style.getPropertyValue('--ae-diff-scroll-left')).toBe('120px');
  });

  it('names the diff and takes focus only when it scrolls sideways', () => {
    const widths = jest
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.getAttribute('data-wrap') === null ? 600 : 300;
      });
    const client = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
    try {
      const { container, rerender } = render(<DiffView oldText={OLD} newText={NEW} />);
      const root = container.querySelector('[data-type]')!.parentElement!
        .parentElement as HTMLElement;
      expect(root.getAttribute('role')).toBe('group');
      expect(root.getAttribute('aria-label')).toBe('Changes');
      expect(root.tabIndex).toBe(0);
      rerender(<DiffView oldText={OLD} newText={NEW} wrapLines />);
      const wrapped = container.querySelector('[data-wrap]') as HTMLElement;
      expect(wrapped.getAttribute('role')).toBeNull();
      expect(wrapped.hasAttribute('tabindex')).toBe(false);
      expect(wrapped.hasAttribute('aria-label')).toBe(false);
    } finally {
      widths.mockRestore();
      client.mockRestore();
    }
  });
});
