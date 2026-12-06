import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { MantineProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, render as renderPlain, waitFor } from '@testing-library/react';
import { clearHighlightCache, type SyntaxHighlighter } from '../utils/highlighter';
import { CodeBlock } from './CodeBlock';

const lines = (count: number) =>
  Array.from({ length: count }, (_, index) => `line ${index + 1}`).join('\n');

function stubClipboard(writeText: jest.Mock) {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
}

describe('CodeBlock/CodeBlock', () => {
  beforeEach(() => clearHighlightCache());

  it('renders the language, plain lines and a copy button', () => {
    const { container } = render(<CodeBlock code={'const a = 1;\nconst b = 2;'} language="ts" />);
    expect(screen.getByText('ts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
    expect(container.querySelector('pre code')?.textContent).toBe('const a = 1;\nconst b = 2;');
    expect(container.querySelectorAll('pre code span')).toHaveLength(0);
    expect(container.querySelector('pre')).not.toHaveAttribute('data-numbered');
  });

  it('shows the title and line numbers and hides copy on request', () => {
    const { container } = render(
      <CodeBlock code="x" title="index.ts" withLineNumbers startLineNumber={40} withCopy={false} />
    );
    expect(screen.getByText('index.ts')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy code' })).not.toBeInTheDocument();
    const pre = container.querySelector('pre')!;
    expect(pre).toHaveAttribute('data-numbered', 'true');
    expect(pre.style.getPropertyValue('--ae-code-start')).toBe('39');
  });

  it('applies highlighted token colors with light-dark', () => {
    const highlighter: SyntaxHighlighter = () => [
      [{ content: 'const', color: '#d73a49', darkColor: '#f97583' }, { content: ' a' }],
    ];
    render(<CodeBlock code="const a" language="ts" highlighter={highlighter} />);
    expect(screen.getByText('const')).toHaveStyle({
      color: 'light-dark(#d73a49, #f97583)',
    });
  });

  it('highlights only once the code stops streaming', () => {
    const highlighter = jest.fn<ReturnType<SyntaxHighlighter>, Parameters<SyntaxHighlighter>>(
      (code) => [[{ content: code, color: '#d73a49' }]]
    );
    const { rerender } = render(
      <CodeBlock code="const" language="ts" highlighter={highlighter} streaming />
    );
    rerender(<CodeBlock code="const a" language="ts" highlighter={highlighter} streaming />);
    expect(highlighter).not.toHaveBeenCalled();
    rerender(<CodeBlock code="const a" language="ts" highlighter={highlighter} />);
    expect(highlighter).toHaveBeenCalledTimes(1);
    expect(screen.getByText('const a')).toHaveStyle({ color: '#d73a49' });
  });

  it('falls back to plain code when the highlighter returns null', () => {
    render(<CodeBlock code="fn main() {}" language="rust" highlighter={() => null} />);
    expect(screen.getByText('fn main() {}')).toBeInTheDocument();
  });

  it('collapses long code and expands it', async () => {
    const { container } = render(<CodeBlock code={lines(40)} collapsedLines={10} />);
    expect(container.querySelector('pre code')?.textContent?.split('\n')).toHaveLength(10);

    await userEvent.click(screen.getByRole('button', { name: 'Show 30 more lines' }));
    expect(container.querySelector('pre code')?.textContent?.split('\n')).toHaveLength(40);
    await userEvent.click(screen.getByRole('button', { name: 'Show less' }));
    expect(container.querySelector('pre code')?.textContent?.split('\n')).toHaveLength(10);
  });

  it('keeps at least one line when collapsed and ignores a limit that is not a number', () => {
    const shown = (container: HTMLElement) =>
      container.querySelector('pre code')?.textContent?.split('\n');
    const { container, rerender } = render(<CodeBlock code={lines(12)} collapsedLines={0} />);
    expect(shown(container)).toEqual(['line 1']);
    expect(screen.getByRole('button', { name: 'Show 11 more lines' })).toBeInTheDocument();

    rerender(<CodeBlock code={lines(12)} collapsedLines={-4} />);
    expect(shown(container)).toEqual(['line 1']);
    expect(screen.getByRole('button', { name: 'Show 11 more lines' })).toBeInTheDocument();

    rerender(<CodeBlock code={lines(12)} collapsedLines={2.7} />);
    expect(screen.getByRole('button', { name: 'Show 10 more lines' })).toBeInTheDocument();

    rerender(<CodeBlock code={lines(12)} collapsedLines={Number.NaN} />);
    expect(screen.queryByRole('button', { name: /more lines/ })).not.toBeInTheDocument();
    expect(shown(container)).toHaveLength(12);
  });

  it('points the expand button at the code it reveals', () => {
    const { container } = render(<CodeBlock code={lines(30)} collapsedLines={10} />);
    const toggle = screen.getByRole('button', { name: 'Show 20 more lines' });
    const pre = container.querySelector('pre');
    expect(pre?.id).toBeTruthy();
    expect(toggle).toHaveAttribute('aria-controls', pre?.id);
  });

  it('numbers lines from 1 when startLineNumber is not a finite number', () => {
    const { container } = render(
      <CodeBlock code={lines(3)} withLineNumbers startLineNumber={Number.NaN} />
    );
    expect(
      Array.from(container.querySelectorAll('pre [aria-hidden]')).map((node) => node.textContent)
    ).toEqual(['1', '2', '3']);
  });

  it('does not collapse by default, for short code or while streaming', () => {
    const { rerender } = render(<CodeBlock code={lines(24)} collapsedLines={20} />);
    expect(screen.queryByRole('button', { name: /more lines/ })).not.toBeInTheDocument();

    rerender(<CodeBlock code={lines(60)} collapsedLines={20} streaming />);
    expect(screen.queryByRole('button', { name: /more lines/ })).not.toBeInTheDocument();

    rerender(<CodeBlock code={lines(60)} />);
    expect(screen.queryByRole('button', { name: /more lines/ })).not.toBeInTheDocument();
  });

  it('marks lines, keeps numbers out of the text and reports a copy', async () => {
    const onCopy = jest.fn();
    const { container } = render(
      <CodeBlock code={lines(4)} withLineNumbers highlightLines={[2, 3]} onCopy={onCopy} />
    );
    const rows = container.querySelectorAll('pre code > span');
    expect(rows).toHaveLength(4);
    expect(rows[1]).toHaveAttribute('data-marked', 'true');
    expect(rows[0]).not.toHaveAttribute('data-marked');
    expect(rows[0].querySelector('[aria-hidden]')?.textContent).toBe('1');

    stubClipboard(jest.fn().mockResolvedValue(undefined));
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(onCopy).toHaveBeenCalledWith(lines(4)));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('reports a copy only after the clipboard took the text', async () => {
    const onCopy = jest.fn();
    render(<CodeBlock code="secret" onCopy={onCopy} />);
    const writeText = jest.fn().mockResolvedValue(undefined);
    writeText.mockRejectedValueOnce(new Error('denied'));
    stubClipboard(writeText);
    const button = screen.getByRole('button', { name: 'Copy code' });
    fireEvent.click(button);
    await act(async () => {});
    expect(writeText).toHaveBeenCalledWith('secret');
    expect(onCopy).not.toHaveBeenCalled();
    expect(button).not.toHaveAttribute('data-copied');

    fireEvent.click(button);
    await waitFor(() => expect(onCopy).toHaveBeenCalledWith('secret'));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('reports every successful copy, also inside the copied window', async () => {
    const onCopy = jest.fn();
    render(<CodeBlock code="twice" onCopy={onCopy} />);
    stubClipboard(jest.fn().mockResolvedValue(undefined));
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(onCopy).toHaveBeenCalledTimes(1));
    const copied = screen.getByRole('button', { name: 'Copied' });
    expect(copied).toHaveAttribute('data-copied');
    fireEvent.click(copied);
    await waitFor(() => expect(onCopy).toHaveBeenCalledTimes(2));
    expect(onCopy).toHaveBeenLastCalledWith('twice');
  });

  it('names an overflowing block by its caption element when the title is not a string', () => {
    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockReturnValue(400);
    const clientHeight = jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockReturnValue(120);
    try {
      const { container, rerender } = renderPlain(
        <MantineProvider>
          <CodeBlock code={lines(20)} title={<b>plans.ts</b>} maxHeight={120} />
        </MantineProvider>
      );
      const pre = container.querySelector('pre') as HTMLElement;
      expect(pre).toHaveAttribute('role', 'region');
      expect(pre).not.toHaveAttribute('aria-label');
      expect(screen.getByRole('region', { name: 'plans.ts' })).toBe(pre);

      rerender(
        <MantineProvider>
          <CodeBlock code={lines(20)} title="plans.ts" maxHeight={120} />
        </MantineProvider>
      );
      expect(container.querySelector('pre')).toHaveAttribute('aria-label', 'plans.ts');
      expect(container.querySelector('pre')).not.toHaveAttribute('aria-labelledby');
    } finally {
      scrollHeight.mockRestore();
      clientHeight.mockRestore();
    }
  });

  it('keeps the trailing newline of highlighted code', async () => {
    const highlighter: SyntaxHighlighter = (code) =>
      code.split('\n').map((content) => [{ content }]);
    const { container, rerender } = render(
      <CodeBlock code={'a\n\n'} language="ts" highlighter={highlighter} />
    );
    await waitFor(() =>
      expect(container.querySelectorAll('pre code span').length).toBeGreaterThan(0)
    );
    expect(container.querySelector('pre code')?.textContent).toBe('a\n\n');

    rerender(<CodeBlock code={'\n'} language="ts" highlighter={highlighter} />);
    await waitFor(() => expect(container.querySelector('pre code')?.textContent).toBe('\n'));
  });

  it('becomes a focusable region once streamed code outgrows the height', () => {
    const scrollHeight = jest
      .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(function measure(this: HTMLElement) {
        return (this.textContent ?? '').split('\n').length * 20;
      });
    const clientHeight = jest
      .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockReturnValue(120);
    try {
      const { container, rerender } = renderPlain(
        <CodeBlock code={lines(2)} title="agent.ts" maxHeight={120} streaming />,
        { wrapper: MantineProvider }
      );
      const pre = container.querySelector('pre')!;
      expect(pre).not.toHaveAttribute('tabindex');

      rerender(<CodeBlock code={lines(12)} title="agent.ts" maxHeight={120} streaming />);
      expect(pre).toHaveAttribute('tabindex', '0');
      expect(pre).toHaveAttribute('role', 'region');
      expect(pre).toHaveAccessibleName('agent.ts');
    } finally {
      scrollHeight.mockRestore();
      clientHeight.mockRestore();
    }
  });

  it('scrolls wrapped code inside the height limit', () => {
    const css = readFileSync(join(__dirname, 'CodeBlock.module.css'), 'utf8');
    const start = css.indexOf('.body[data-wrap] {');
    expect(css.slice(start, css.indexOf('}', start))).toMatch(/overflow-y: auto;/);
  });

  it('limits the height and is a figure with the file name as its caption', () => {
    const { container } = render(<CodeBlock code="x" title="agent.ts" maxHeight={120} />);
    expect(container.querySelector('figure figcaption')).toHaveTextContent('agent.ts');
    expect(container.querySelector('pre')).toHaveStyle({ maxHeight: '120px' });
  });
  it('falls back to a selection copy and announces a failure', async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    const execCommand = jest.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
    const onCopy = jest.fn();
    const onCopyError = jest.fn();
    try {
      render(<CodeBlock code="fallback" onCopy={onCopy} onCopyError={onCopyError} />);
      const button = screen.getByRole('button', { name: 'Copy code' });
      button.focus();
      fireEvent.click(button);
      await waitFor(() => expect(onCopy).toHaveBeenCalledWith('fallback'));
      expect(execCommand).toHaveBeenCalledWith('copy');
      expect(document.activeElement).toBe(button);
      expect(document.querySelector('textarea')).toBeNull();

      execCommand.mockReturnValue(false);
      fireEvent.click(screen.getByRole('button', { name: 'Copied' }));
      await waitFor(() => expect(onCopyError).toHaveBeenCalledTimes(1));
      expect(screen.getByRole('status')).toHaveTextContent('Could not copy the code');
      expect(screen.getByRole('button', { name: 'Copy code' })).not.toHaveAttribute('data-copied');
    } finally {
      delete (document as { execCommand?: unknown }).execCommand;
    }
  });

  it('turns the check back after 1.4s and clears the timer on unmount', async () => {
    jest.useFakeTimers();
    try {
      stubClipboard(jest.fn().mockResolvedValue(undefined));
      const { unmount } = render(
        <CodeBlock code="x" labels={{ copy: 'Copier', copied: 'Copié' }} />
      );
      fireEvent.click(screen.getByRole('button', { name: 'Copier' }));
      await act(async () => {});
      expect(screen.getByRole('button', { name: 'Copié' })).toHaveAttribute('data-copied');
      expect(screen.getByRole('status')).toHaveTextContent('Copié');
      act(() => jest.advanceTimersByTime(1399));
      expect(screen.getByRole('button', { name: 'Copié' })).toBeInTheDocument();
      act(() => jest.advanceTimersByTime(1));
      expect(screen.getByRole('button', { name: 'Copier' })).not.toHaveAttribute('data-copied');

      fireEvent.click(screen.getByRole('button', { name: 'Copier' }));
      await act(async () => {});
      const clearTimeout = jest.spyOn(window, 'clearTimeout');
      unmount();
      expect(clearTimeout).toHaveBeenCalled();
      clearTimeout.mockRestore();
    } finally {
      jest.useRealTimers();
    }
  });

  it('has no status region without the copy button', () => {
    render(<CodeBlock code="x" withCopy={false} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('names the toggle with aria-expanded and supports a controlled state', async () => {
    const onExpandedChange = jest.fn();
    const { container, rerender } = render(
      <CodeBlock
        code={lines(30)}
        collapsedLines={10}
        expanded={false}
        onExpandedChange={onExpandedChange}
        labels={{ showMore: (count) => `${count} lignes de plus`, showLess: 'Moins' }}
      />
    );
    const toggle = screen.getByRole('button', { name: '20 lignes de plus' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('pre code')?.textContent?.split('\n')).toHaveLength(10);

    rerender(
      <CodeBlock code={lines(30)} collapsedLines={10} expanded labels={{ showLess: 'Moins' }} />
    );
    expect(screen.getByRole('button', { name: 'Moins' })).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelector('pre code')?.textContent?.split('\n')).toHaveLength(30);
  });

  it('opens collapsed code with defaultExpanded', () => {
    render(<CodeBlock code={lines(30)} collapsedLines={10} defaultExpanded />);
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('counts marked lines from startLineNumber and wraps on request', () => {
    const { container } = render(
      <CodeBlock
        code={lines(3)}
        withLineNumbers
        startLineNumber={10}
        highlightLines={[11]}
        wrapLines
      />
    );
    const rows = container.querySelectorAll('pre code > span');
    expect(rows[0]).not.toHaveAttribute('data-marked');
    expect(rows[1]).toHaveAttribute('data-marked', 'true');
    expect(rows[1].querySelector('[aria-hidden]')?.textContent).toBe('11');
    expect(container.querySelector('pre')).toHaveAttribute('data-wrap', 'true');
  });

  it('paints the line number gutter only once the code is scrolled sideways', () => {
    const { container } = render(<CodeBlock code={lines(3)} withLineNumbers />);
    const pre = container.querySelector('pre')!;
    expect(pre).not.toHaveAttribute('data-scrolled');
    pre.scrollLeft = 40;
    fireEvent.scroll(pre);
    expect(pre).toHaveAttribute('data-scrolled', 'true');
    pre.scrollLeft = 0;
    fireEvent.scroll(pre);
    expect(pre).not.toHaveAttribute('data-scrolled');

    const css = readFileSync(join(__dirname, 'CodeBlock.module.css'), 'utf8');
    const number = css.slice(css.indexOf('.number {'), css.indexOf('.line[data-marked] .number'));
    expect(number).toMatch(
      /^\s{2}background: linear-gradient\(var\(--line-tint\), var\(--line-tint\)\);$/m
    );
    expect(number).toMatch(
      /\.body\[data-scrolled\] & \{\s*background:[^;]*var\(--code-gutter-bg\)/
    );
    expect(number).toMatch(/position: var\(--ae-code-block-number-position, static\)/);
    expect(css).toMatch(/--code-gutter-bg: var\(--ae-code-block-gutter-bg, transparent\)/);
  });

  it('keeps the copied color over the hover color', () => {
    const css = readFileSync(join(__dirname, 'CodeBlock.module.css'), 'utf8');
    const copy = css.slice(css.indexOf('.copy {'), css.indexOf('.body {'));
    expect(copy.indexOf('&[data-copied]')).toBeGreaterThan(copy.indexOf('@mixin hover'));
  });

  it('keeps touch targets at 40px', () => {
    const css = readFileSync(join(__dirname, 'CodeBlock.module.css'), 'utf8');
    const copy = css.slice(css.indexOf('.copy {'), css.indexOf('.body {'));
    expect(copy).toMatch(
      /pointer: coarse\) \{\s*width: max\(var\(--ae-code-block-copy-size, var\(--ae-control-height-sm\)\), rem\(40px\)\);/
    );
    expect(copy).toMatch(
      /border-radius: var\(--ae-code-block-copy-radius, var\(--ae-row-radius\)\);/
    );
  });
});
