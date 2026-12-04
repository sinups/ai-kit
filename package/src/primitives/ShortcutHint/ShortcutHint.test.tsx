import React, { createRef } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { renderToString as RenderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { render, screen } from '@mantine-tests/core';
import { ShortcutHint } from './ShortcutHint';

const { renderToString } = jest.requireActual('react-dom/server.node') as {
  renderToString: typeof RenderToString;
};

const keysOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('kbd kbd')).map((node) => node.textContent);

const combo = (container: HTMLElement) => container.querySelector('kbd') as HTMLElement;

const rootOf = (container: HTMLElement) => combo(container).parentElement as HTMLElement;

describe('primitives/ShortcutHint', () => {
  it('renders mac keys without separators', () => {
    const { container } = render(
      <ShortcutHint keys="mod+shift+P" label="Commands" platform="mac" />
    );
    expect(screen.getByText('Commands')).toBeInTheDocument();
    expect(keysOf(container)).toEqual(['⌘', '⇧', 'P']);
    expect(screen.queryByText('+')).not.toBeInTheDocument();
  });

  it('renders Ctrl with separators on other platforms', () => {
    const { container } = render(<ShortcutHint keys={['mod', 'k']} platform="other" />);
    expect(keysOf(container)).toEqual(['Ctrl', 'K']);
    expect(screen.getByText('+')).toHaveAttribute('aria-hidden', 'true');
  });

  it('wraps one combination in one kbd and marks its platform', () => {
    const { container } = render(<ShortcutHint keys="mod+shift+A" platform="other" />);
    expect(container.querySelectorAll('kbd:not(kbd kbd)')).toHaveLength(1);
    expect(combo(container)).toHaveAttribute('data-platform', 'other');
    expect(combo(container).querySelectorAll('kbd')).toHaveLength(3);
  });

  it('reads the shortcut in words and hides the drawn keys from assistive technology', () => {
    const { container, rerender } = render(<ShortcutHint keys="mod+shift+P" platform="mac" />);
    expect(screen.getByText('Command Shift P')).toBeInTheDocument();
    expect(container.querySelector('kbd kbd')?.parentElement).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    rerender(<ShortcutHint keys="mod+K" platform="other" />);
    expect(screen.getByText('Control K')).toBeInTheDocument();
    rerender(<ShortcutHint keys="mod+K" platform="mac" keysLabel="Команда K" />);
    expect(screen.getByText('Команда K')).toBeInTheDocument();
  });

  it('adds no hidden text when the keys already read as words', () => {
    const { container } = render(<ShortcutHint keys="k" platform="mac" />);
    expect(screen.getAllByText('K')).toHaveLength(1);
    expect(container.querySelector('[aria-hidden]')).toBeNull();
  });

  it('marks symbol keys so a look can scale them', () => {
    const { container } = render(<ShortcutHint keys="mod+enter+K" platform="mac" />);
    const glyphs = Array.from(container.querySelectorAll('kbd kbd')).map((node) =>
      node.hasAttribute('data-glyph')
    );
    expect(glyphs).toEqual([true, true, false]);
  });

  it('passes the size to the root, the label and every key', () => {
    const { container, rerender } = render(<ShortcutHint keys="mod+K" platform="mac" />);
    expect(rootOf(container)).toHaveAttribute('data-size', 'xs');
    rerender(<ShortcutHint keys="mod+K" platform="mac" size="md" label="Search" />);
    expect(rootOf(container)).toHaveAttribute('data-size', 'md');
    expect(screen.getByText('Search')).toHaveAttribute('data-size', 'md');
    for (const key of container.querySelectorAll('kbd kbd')) {
      expect(key).toHaveAttribute('data-size', 'md');
    }
  });

  it('renders nothing without keys', () => {
    const { container, rerender } = render(<ShortcutHint keys="" label="Search" />);
    expect(container.querySelector('kbd')).toBeNull();
    expect(screen.queryByText('Search')).not.toBeInTheDocument();
    rerender(<ShortcutHint keys={[]} />);
    expect(container.querySelector('kbd')).toBeNull();
  });

  it('skips an empty label and keeps a zero', () => {
    const { rerender } = render(<ShortcutHint keys="k" label="" />);
    expect(document.querySelector('p')).toBeNull();
    rerender(<ShortcutHint keys="k" label={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('forwards className, style, ref and other attributes to the root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ShortcutHint
        keys="esc"
        ref={ref}
        className="custom"
        style={{ opacity: 0.5 }}
        title="Close"
        aria-hidden
        data-testid="hint"
      />
    );
    const root = rootOf(container);
    expect(ref.current).toBe(root);
    expect(root).toHaveClass('custom');
    expect(root).toHaveStyle({ opacity: '0.5' });
    expect(root).toHaveAttribute('title', 'Close');
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('hint')).toBe(root);
  });

  it('detects the platform in the browser and uses the other form on the server', () => {
    const platform = jest.spyOn(window.navigator, 'platform', 'get');
    platform.mockReturnValue('MacIntel');
    const { container } = render(<ShortcutHint keys="mod+K" />);
    expect(keysOf(container)).toEqual(['⌘', 'K']);
    const html = renderToString(
      <MantineProvider>
        <ShortcutHint keys="mod+K" />
      </MantineProvider>
    );
    expect(html).toContain('Ctrl');
    expect(html).not.toContain('⌘');
    platform.mockRestore();
  });

  it('reads the kit key tokens and never assigns them, so a look still restyles the keys', () => {
    const css = readFileSync(join(__dirname, 'ShortcutHint.module.css'), 'utf8');
    expect(css.match(/--ae-kbd-[a-z-]+\s*:/g)).toBeNull();
    for (const name of ['bg', 'color', 'radius', 'font', 'font-size', 'padding', 'shadow']) {
      expect(css).toContain(`var(--ae-kbd-${name},`);
    }
  });
});
