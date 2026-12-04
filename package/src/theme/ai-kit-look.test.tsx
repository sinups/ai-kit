import React from 'react';
import { MantineProvider, useMantineTheme } from '@mantine/core';
import { render } from '@testing-library/react';
import { AiKitProvider } from './AiKitProvider';
import {
  getAiKitLookCssVariables,
  getAiKitLookTheme,
  parseAiKitLooks,
  validateAiKitLook,
  type AiKitLookConfig,
} from './ai-kit-look';

const PAPER: AiKitLookConfig = {
  name: 'paper',
  extends: 'modern',
  accent: 'indigo',
  radius: 'round',
  colors: { ink: { light: 'dark', dark: 'gray' } },
  theme: { fontFamily: 'Georgia, serif' },
  tokens: {
    variables: { 'row-radius': '2px' },
    light: { bg: 'white' },
    dark: { bg: 'black' },
  },
};

function Probe() {
  const theme = useMantineTheme();
  return (
    <span data-testid="probe">
      {[theme.primaryColor, theme.defaultRadius, theme.fontFamily].join('|')}
    </span>
  );
}

function css(container: HTMLElement) {
  return container.querySelector('style[data-ae-theme]')?.textContent ?? '';
}

describe('theme/ai-kit-look', () => {
  it('survives a JSON round trip and passes validation', () => {
    const parsed = JSON.parse(JSON.stringify(PAPER));
    expect(validateAiKitLook(parsed)).toEqual({ look: PAPER, issues: [] });
  });

  it('names every problem of a broken look', () => {
    const { look, issues } = validateAiKitLook({
      name: 'modern',
      extends: 'glass',
      accent: 'lime',
      shadow: true,
      colors: { ink: ['one'] },
      tokens: { light: { nope: '1px', bg: 'red; } body {' }, hover: {} },
    });
    expect(look).toBeNull();
    expect(issues.map((issue) => issue.split(':')[0])).toEqual([
      'shadow',
      'name',
      'extends',
      'accent',
      'colors.ink',
      'tokens.light.nope',
      'tokens.light.bg',
      'tokens.hover',
      'tokens.dark.nope',
      'tokens.dark.bg',
    ]);
  });

  it.each([
    [
      'markup in a default prop',
      {
        theme: {
          components: {
            Button: { defaultProps: { dangerouslySetInnerHTML: { __html: '<iframe>' } } },
          },
        },
      },
    ],
    [
      'a handler-like prop',
      { theme: { components: { Button: { defaultProps: { onClick: 'x' } } } } },
    ],
    [
      'class names on a component',
      { theme: { components: { Button: { classNames: { root: 'x' } } } } },
    ],
    [
      'styles on a component',
      { theme: { components: { Button: { styles: { root: { color: 'red' } } } } } },
    ],
    [
      'the portal',
      { theme: { components: { Portal: { defaultProps: { reuseTargetNode: true } } } } },
    ],
    ['an unknown theme field', { theme: { activeClassName: 'x' } }],
    [
      'a color name that leaves the declaration',
      { colors: { 'a:1}body{color:red': { light: 'dark', dark: 'gray' } } },
    ],
    ['a prototype key', JSON.parse('{"colors":{"__proto__":{"light":"dark","dark":"gray"}}}')],
    ['an external resource', { tokens: { variables: { bg: 'url(https://example.com/x.png)' } } }],
    ['an open comment', { tokens: { variables: { bg: 'red /*' } } }],
    ['an unbalanced bracket', { tokens: { variables: { bg: 'calc(1px' } } }],
    ['a number as a token', { tokens: { variables: { bg: 1 } } }],
    ['a color for one scheme only', { tokens: { light: { bg: 'white' } } }],
    ['an unknown primary color', { theme: { primaryColor: 'nope' } }],
    ['a short palette in the theme', { theme: { colors: { brand: ['red'] } } }],
    ['a fractional shade', { theme: { primaryShade: 4.5 } }],
    ['other than aiKit', { theme: { other: { secret: 1 } } }],
  ])('rejects %s', (_, part) => {
    const { look, issues } = validateAiKitLook({ name: 'bad', ...(part as object) });
    expect(look).toBeNull();
    expect(issues.length).toBeGreaterThan(0);
  });

  it('accepts the value fields a look is meant to set', () => {
    const { issues } = validateAiKitLook({
      name: 'ok',
      colors: { brand: Array.from({ length: 10 }, () => 'rgb(10, 20, 30)') },
      theme: {
        primaryColor: 'brand',
        primaryShade: { light: 6, dark: 8 },
        fontFamily: "'Inter', sans-serif",
        headings: { fontWeight: '600', sizes: { h1: { fontSize: '2rem' } } },
        radius: { md: '10px' },
        shadows: { md: '0 1px 2px rgb(0 0 0 / 10%)' },
        other: { aiKit: { density: 'compact' } },
        components: {
          Button: { defaultProps: { variant: 'light', size: 'sm', fullWidth: false } },
        },
      },
    });
    expect(issues).toEqual([]);
  });

  it('takes component tokens and writes them like kit tokens', () => {
    const look: AiKitLookConfig = {
      name: 'chunky',
      tokens: { variables: { 'diff-timeline-track-height': '12px' } },
    };
    expect(validateAiKitLook(look).issues).toEqual([]);
    expect(getAiKitLookCssVariables(look).light).toEqual({
      '--ae-diff-timeline-track-height': '12px',
    });
  });

  it('keeps the valid looks of a list and reports the rest by name', () => {
    const { looks, issues } = parseAiKitLooks([
      PAPER,
      { ...PAPER },
      { name: 'broken', theme: { activeClassName: 'x' } },
    ]);
    expect(looks).toEqual([PAPER]);
    expect(issues.map((issue) => issue.split(':')[0])).toEqual(['paper', 'broken']);
  });

  it('ignores a look with issues and one that takes a built-in name', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <MantineProvider>
        <AiKitProvider
          look="modern"
          looks={[
            { name: 'modern', tokens: { variables: { bg: 'red' } } },
            { name: 'broken', theme: { activeClassName: 'x' } } as never,
          ]}
        >
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    expect(container.querySelector('[data-ae-look]')).toHaveAttribute('data-ae-look', 'modern');
    expect(css(container)).not.toContain('--ae-bg:red');
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('writes the tokens prop for each scheme, so it wins over the per-scheme values of modern', () => {
    const { container } = render(
      <MantineProvider>
        <AiKitProvider look="modern" tokens={{ fg: 'rgb(9, 9, 9)' }}>
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    expect(css(container)).toMatch(
      /\[data-mantine-color-scheme='light'\] \.ae-kit-\w+\{[^}]*--ae-fg:rgb\(9, 9, 9\)/,
    );
    expect(css(container)).toMatch(
      /\[data-mantine-color-scheme='dark'\] \.ae-kit-\w+\{[^}]*--ae-fg:rgb\(9, 9, 9\)/,
    );
  });

  it('lets a look token win over the value derived from the look radius', () => {
    const { container } = render(
      <MantineProvider>
        <AiKitProvider
          look="tight"
          looks={[
            { name: 'tight', radius: 'round', tokens: { variables: { 'row-radius': '1px' } } },
          ]}
        >
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    expect(css(container)).toContain('--ae-row-radius:1px');
    expect(css(container)).not.toMatch(/--ae-row-radius:calc/);
  });

  it('gives an explicit accent the last word over the primary color of a look', () => {
    const look = { name: 'teal', theme: { primaryColor: 'teal', primaryShade: 9 } } as const;
    const { getByTestId, rerender } = render(
      <MantineProvider>
        <AiKitProvider look="teal" looks={[look]}>
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    expect(getByTestId('probe')).toHaveTextContent('teal|');
    rerender(
      <MantineProvider>
        <AiKitProvider look="teal" looks={[look]} accent="pink">
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    expect(getByTestId('probe')).toHaveTextContent('pink|');
  });

  it('repeats scheme-independent tokens in both schemes', () => {
    expect(getAiKitLookCssVariables(PAPER)).toEqual({
      variables: { '--ae-row-radius': '2px' },
      light: { '--ae-row-radius': '2px', '--ae-bg': 'white' },
      dark: { '--ae-row-radius': '2px', '--ae-bg': 'black' },
    });
  });

  it('turns a light and dark pair into a virtual color', () => {
    const ink = getAiKitLookTheme(PAPER).colors?.ink as unknown as Record<string, unknown>;
    expect(ink['mantine-virtual-color']).toBe(true);
    expect(ink.light).toBe('dark');
  });

  it('applies the selected look: base class, settings, theme and tokens', () => {
    const { container, getByTestId } = render(
      <MantineProvider>
        <AiKitProvider look="paper" looks={[PAPER]}>
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    const root = container.querySelector('[data-ae-look]');
    expect(root).toHaveAttribute('data-ae-look', 'paper');
    expect(root).toHaveClass('ae-look-modern');
    expect(getByTestId('probe')).toHaveTextContent('indigo|lg|Georgia, serif');
    expect(css(container)).toContain('--ae-bg:white');
    expect(css(container)).toContain('--ae-bg:black');
  });

  it('lets explicit settings and tokens win over the look', () => {
    const { container, getByTestId } = render(
      <MantineProvider>
        <AiKitProvider look="paper" looks={[PAPER]} accent="pink" tokens={{ 'row-radius': '9px' }}>
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    expect(getByTestId('probe')).toHaveTextContent('pink|lg');
    expect(css(container)).not.toContain('--ae-row-radius:2px');
    expect(css(container)).toContain('--ae-row-radius:9px');
  });

  it('falls back to the default look for an unknown name', () => {
    const { container } = render(
      <MantineProvider>
        <AiKitProvider look="missing" looks={[PAPER]}>
          <Probe />
        </AiKitProvider>
      </MantineProvider>,
    );
    const root = container.querySelector('[data-ae-look]');
    expect(root).toHaveAttribute('data-ae-look', 'default');
    expect(root).not.toHaveClass('ae-look-modern');
  });
});
