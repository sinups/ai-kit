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

function lab(color: string): [number, number, number] {
  const rgb = parseCssColor(color);
  if (!rgb) {
    throw new Error(`cannot read ${color}`);
  }
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047);
  const y = f(r * 0.2126 + g * 0.7152 + b * 0.0722);
  const z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

function colorDistance(a: string, b: string): number {
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

describe('theme/palette default dark', () => {
  it('keeps --ae-fg-muted at 4.5:1 on --ae-bg-secondary', () => {
    const surface = resolve('default', 'dark', 'bg-secondary', PAGE.dark);
    const ratio = contrastRatio(resolve('default', 'dark', 'fg-muted', surface), surface);
    expect(ratio).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it.each([
    ['diff-added-bg', 'diff-added-highlight'],
    ['diff-removed-bg', 'diff-removed-highlight'],
  ])('sets a changed word apart from its %s row', (line, highlight) => {
    for (const surface of [PAGE.dark, resolve('default', 'dark', 'tool-bg', PAGE.dark)]) {
      const row = resolve('default', 'dark', line, surface);
      const word = resolve('default', 'dark', highlight, row);
      expect(colorDistance(word, row)).toBeGreaterThanOrEqual(20);
    }
  });
});

describe('theme/palette selected NavLink description', () => {
  const THEME_CSS = readFileSync(join(__dirname, 'ai-kit-theme.module.css'), 'utf8');

  it('drops the Mantine 0.9 opacity of an active description', () => {
    expect(THEME_CSS).toMatch(
      /\.navLink:where\(\[data-active\], \[aria-current='page'\]\) \.navLinkDescription \{\s*--description-opacity: 1;/
    );
  });

  it.each(['light', 'dark'] as const)(
    'keeps --ae-fg-muted at 4.5:1 on a selected row (%s)',
    (scheme) => {
      const text = scheme === 'dark' ? DEFAULT_THEME.colors.dark[0] : undefined;
      const fg = parseCssColor(text ?? resolve('default', scheme, 'fg', PAGE[scheme]));
      const page = parseCssColor(PAGE[scheme]);
      if (!fg || !page) {
        throw new Error('cannot read the page colors');
      }
      const mix = (a: number, b: number) => Math.round(a * 0.06 + b * 0.94);
      const selected = `rgb(${mix(fg.r, page.r)}, ${mix(fg.g, page.g)}, ${mix(fg.b, page.b)})`;
      const ratio = contrastRatio(resolve('default', scheme, 'fg-muted', selected), selected);
      expect(ratio).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    }
  );
});
