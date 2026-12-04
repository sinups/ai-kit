import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_THEME } from '@mantine/core';
import { contrastRatio, parseCssColor, TEXT_CONTRAST } from './color-contrast';

const CSS = readFileSync(join(__dirname, '..', 'styles', 'vars.module.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
);

type Scheme = 'light' | 'dark';

function bodyAfter(marker: string, from = 0): string {
  const start = CSS.indexOf(marker, from);
  if (start === -1) {
    throw new Error(`${marker} is missing`);
  }
  const open = CSS.indexOf('{', start);
  let depth = 0;
  for (let index = open; index < CSS.length; index += 1) {
    depth += CSS[index] === '{' ? 1 : CSS[index] === '}' ? -1 : 0;
    if (depth === 0) {
      return CSS.slice(open + 1, index);
    }
  }
  throw new Error('unbalanced braces');
}

function declarations(css: string): Map<string, string> {
  return new Map(
    [...css.matchAll(/--ae-([a-z0-9-]+)\s*:\s*([^;]+);/g)].map((match) => [
      match[1],
      match[2].replace(/\s+/g, ' ').trim(),
    ])
  );
}

const MODERN_START = CSS.indexOf(':global(.ae-look-modern) {');
const PALETTE = {
  default: {
    light: declarations(bodyAfter('@mixin ae-scheme-root light')),
    dark: declarations(bodyAfter('@mixin ae-scheme-root dark')),
  },
  modern: {
    light: declarations(bodyAfter('@mixin light', MODERN_START)),
    dark: declarations(bodyAfter('@mixin dark', MODERN_START)),
  },
};

const PAGE: Record<Scheme, string> = {
  light: DEFAULT_THEME.white,
  dark: DEFAULT_THEME.colors.dark[7],
};

function blend(color: string, under: string): string {
  const top = parseCssColor(color);
  const bottom = parseCssColor(under);
  if (!top || !bottom) {
    throw new Error(`cannot blend ${color} over ${under}`);
  }
  const mix = (a: number, b: number) => Math.round(a * top.a + b * (1 - top.a));
  return `rgb(${mix(top.r, bottom.r)}, ${mix(top.g, bottom.g)}, ${mix(top.b, bottom.b)})`;
}

function resolve(look: 'default' | 'modern', scheme: Scheme, name: string, under: string): string {
  const value = PALETTE[look][scheme].get(name) ?? PALETTE.default[scheme].get(name);
  if (!value) {
    throw new Error(`--ae-${name} has no ${scheme} value`);
  }
  const palette = value.match(/^var\(--mantine-color-([a-z]+)-(\d)\)$/);
  if (palette) {
    return DEFAULT_THEME.colors[palette[1]][Number(palette[2])];
  }
  const text = value.match(/^var\(--mantine-color-([a-z]+)-text\)$/);
  if (text) {
    return DEFAULT_THEME.colors[text[1]][scheme === 'dark' ? 4 : 6];
  }
  if (value === 'var(--mantine-color-body)') {
    return DEFAULT_THEME.colors.dark[7];
  }
  if (value === 'var(--mantine-color-white)') {
    return DEFAULT_THEME.white;
  }
  return blend(value, under);
}

const TEXT = [
  'fg-muted',
  'fg-subtle',
  'danger',
  'success',
  'warning',
  'info',
  'diff-added-text',
  'diff-removed-text',
  'code-keyword',
  'code-string',
  'code-function',
  'code-number',
  'code-comment',
];

const SURFACES: Record<'default' | 'modern', Record<Scheme, string[]>> = {
  default: { light: ['bg', 'tool-bg', 'muted', 'bg-secondary'], dark: ['bg', 'tool-bg', 'muted'] },
  modern: { light: ['tool-bg', 'bg-secondary', 'muted'], dark: ['bg', 'tool-bg', 'popover-bg'] },
};

describe.each(['default', 'modern'] as const)('theme/palette %s', (look) => {
  describe.each(['light', 'dark'] as const)('%s scheme', (scheme) => {
    const surfaces = SURFACES[look][scheme].map((name) => {
      const tool = resolve(look, scheme, 'tool-bg', PAGE[scheme]);
      return [name, resolve(look, scheme, name, name === 'tool-bg' ? PAGE[scheme] : tool)];
    });

    it.each(TEXT)('keeps --ae-%s at 4.5:1 on every surface it sits on', (name) => {
      for (const [surface, background] of surfaces) {
        const ratio = contrastRatio(resolve(look, scheme, name, background), background);
        expect({ surface, ratio: ratio >= TEXT_CONTRAST }).toEqual({ surface, ratio: true });
      }
    });
  });
});

describe('theme/palette Modern dark surface', () => {
  it('raises the card surface above the page, as a lit surface does in the dark', () => {
    const page = resolve('modern', 'dark', 'bg', PAGE.dark);
    const card = resolve('modern', 'dark', 'tool-bg', PAGE.dark);
    expect(contrastRatio(card, DEFAULT_THEME.black)).toBeGreaterThan(
      contrastRatio(page, DEFAULT_THEME.black)
    );
  });
});

const CODE = ['code-keyword', 'code-string', 'code-function', 'code-number'];

describe.each(['default', 'modern'] as const)('theme/palette %s diff highlights', (look) => {
  describe.each(['light', 'dark'] as const)('%s scheme', (scheme) => {
    it.each([
      ['added', 'diff-added-bg', 'diff-added-highlight', 'diff-added-text'],
      ['removed', 'diff-removed-bg', 'diff-removed-highlight', 'diff-removed-text'],
    ])('keeps code and %s text at 4.5:1 on a changed word', (_side, line, highlight, text) => {
      for (const surface of [PAGE[scheme], resolve(look, scheme, 'tool-bg', PAGE[scheme])]) {
        const row = resolve(look, scheme, line, surface);
        const word = resolve(look, scheme, highlight, row);
        for (const name of [...CODE, text]) {
          const ratio = contrastRatio(resolve(look, scheme, name, word), word);
          expect({ surface, name, ratio: ratio >= TEXT_CONTRAST }).toEqual({
            surface,
            name,
            ratio: true,
          });
        }
      }
    });
  });
});

describe('theme/palette modern status tints', () => {
  const look = 'modern';
  it.each(['light', 'dark'] as const)(
    'keeps --ae-danger at 4.5:1 on the error tint (%s)',
    (scheme) => {
      for (const surface of [PAGE[scheme], resolve(look, scheme, 'tool-bg', PAGE[scheme])]) {
        const tint = resolve(look, scheme, 'error-bg', surface);
        const ratio = contrastRatio(resolve(look, scheme, 'danger', tint), tint);
        expect(ratio).toBeGreaterThanOrEqual(TEXT_CONTRAST);
      }
    }
  );
});
