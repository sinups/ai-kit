import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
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

function neutralTintText(look: 'default' | 'modern', scheme: Scheme, under: string): string {
  const own = [PALETTE[look][scheme], PALETTE.default[scheme]]
    .map((palette) => palette.get('neutral-tint-fg'))
    .find(Boolean);
  return resolve(look, scheme, own && own !== 'initial' ? 'neutral-tint-fg' : 'fg-muted', under);
}

const TINT_SURFACES: typeof SURFACES = {
  default: { light: SURFACES.default.light, dark: [...SURFACES.default.dark, 'bg-secondary'] },
  modern: SURFACES.modern,
};

describe.each(['default', 'modern'] as const)('theme/palette %s gray tint', (look) => {
  it.each(['light', 'dark'] as const)(
    'keeps gray light Badge text and Avatar initials at 4.5:1 on their tint (%s)',
    (scheme) => {
      const card = resolve(look, scheme, 'tool-bg', PAGE[scheme]);
      for (const name of TINT_SURFACES[look][scheme]) {
        const surface = resolve(look, scheme, name, name === 'tool-bg' ? PAGE[scheme] : card);
        const fg = tokenRgba(look, scheme, 'fg');
        const tint = blend(`rgba(${fg.r}, ${fg.g}, ${fg.b}, ${fg.a * 0.08})`, surface);
        const ratio = contrastRatio(neutralTintText(look, scheme, tint), tint);
        expect({ name, ratio: ratio >= TEXT_CONTRAST }).toEqual({ name, ratio: true });
      }
    }
  );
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

type Rgba = { r: number; g: number; b: number; a: number };

class Unresolved extends Error {}

function tokenRgba(look: 'default' | 'modern', scheme: Scheme, name: string): Rgba {
  const value = PALETTE[look][scheme].get(name) ?? PALETTE.default[scheme].get(name);
  if (!value) {
    throw new Unresolved(name);
  }
  if (value === 'var(--mantine-color-text)') {
    return parseCssColor(scheme === 'dark' ? DEFAULT_THEME.colors.dark[0] : DEFAULT_THEME.black)!;
  }
  const parsed = parseCssColor(value);
  return parsed ?? parseCssColor(resolve(look, scheme, name, PAGE[scheme]))!;
}

function splitArgs(body: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < body.length; index += 1) {
    depth += body[index] === '(' ? 1 : body[index] === ')' ? -1 : 0;
    if (body[index] === ',' && depth === 0) {
      parts.push(body.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(body.slice(start).trim());
  return parts;
}

function mixRgba(a: Rgba, aShare: number, b: Rgba): Rgba {
  const wa = a.a * aShare;
  const wb = b.a * (1 - aShare);
  const alpha = wa + wb;
  const channel = (x: number, y: number) => (alpha === 0 ? 0 : (x * wa + y * wb) / alpha);
  return { r: channel(a.r, b.r), g: channel(a.g, b.g), b: channel(a.b, b.b), a: alpha };
}

function evaluate(expression: string, look: 'default' | 'modern', scheme: Scheme): Rgba {
  const text = expression.trim();
  if (text === 'transparent') {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  const call = text.match(/^([a-z-]+)\(([\s\S]*)\)$/);
  if (!call) {
    const literal = parseCssColor(text);
    if (!literal) {
      throw new Unresolved(text);
    }
    return literal;
  }
  const [name, body] = [call[1], call[2]];
  const args = splitArgs(body);
  if (name === 'var') {
    const token = args[0].match(/^--ae-([a-z0-9-]+)$/);
    if (args.length > 1) {
      return evaluate(args.slice(1).join(', '), look, scheme);
    }
    if (!token) {
      throw new Unresolved(text);
    }
    return tokenRgba(look, scheme, token[1]);
  }
  if (name === 'light-dark') {
    return evaluate(args[scheme === 'light' ? 0 : 1], look, scheme);
  }
  if (name === 'alpha') {
    const color = evaluate(args[0], look, scheme);
    return { ...color, a: color.a * Number(args[1]) };
  }
  if (name === 'color-mix') {
    const [first, second] = args.slice(1).map((arg) => {
      const share = arg.match(/\s(\d+(?:\.\d+)?)%$/);
      return {
        color: evaluate(share ? arg.slice(0, share.index) : arg, look, scheme),
        share: share ? Number(share[1]) / 100 : undefined,
      };
    });
    const share = first.share ?? (second.share === undefined ? 0.5 : 1 - second.share);
    return mixRgba(first.color, share, second.color);
  }
  throw new Unresolved(text);
}

function contrastOver(color: Rgba, background: string): number {
  const [r, g, b] = [color.r, color.g, color.b].map(Math.round);
  return contrastRatio(blend(`rgba(${r}, ${g}, ${b}, ${color.a})`, background), background);
}

function selectorAt(css: string, index: number): string {
  const open = css.lastIndexOf('{', index);
  const start = Math.max(
    css.lastIndexOf('}', open),
    css.lastIndexOf(';', open),
    css.lastIndexOf('{', open - 1)
  );
  return css
    .slice(start + 1, open)
    .replace(/\s+/g, ' ')
    .trim();
}

const SOURCE = join(__dirname, '..');

function moduleFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? moduleFiles(join(dir, entry.name))
      : entry.name.endsWith('.module.css')
        ? [join(dir, entry.name)]
        : []
  );
}

const GLYPH = /\.(check|icon|mark|arrow|chevron)\b/;
const GLYPH_CONTRAST = 3;

const DERIVED_TEXT = moduleFiles(SOURCE).flatMap((file) => {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/(?<![\w-])(color|--[\w-]*text-color)\s*:\s*([^;{}]+);/g)]
    .map((match) => ({
      where: `${relative(SOURCE, file)} ${selectorAt(css, match.index ?? 0)} ${match[1]}`,
      value: match[2].replace(/\s+/g, ' ').trim(),
    }))
    .filter(({ value }) => /(alpha|color-mix)\(/.test(value) && /var\(--ae-fg/.test(value));
});

describe.each(['default', 'modern'] as const)('theme/palette %s derived text', (look) => {
  describe.each(['light', 'dark'] as const)('%s scheme', (scheme) => {
    const surfaces = SURFACES[look][scheme].map((name) =>
      resolve(look, scheme, name, resolve(look, scheme, 'tool-bg', PAGE[scheme]))
    );
    const resolved = DERIVED_TEXT.flatMap(({ where, value }) => {
      try {
        return [{ where, value, color: evaluate(value, look, scheme) }];
      } catch (error) {
        if (error instanceof Unresolved) {
          return [];
        }
        throw error;
      }
    });

    it('finds the text colors that modules derive from --ae-fg', () => {
      expect(resolved.length).toBeGreaterThanOrEqual(15);
    });

    it('keeps every derived text color at 4.5:1 and every glyph at 3:1 on every surface', () => {
      const failing = resolved.flatMap(({ where, value, color }) =>
        surfaces
          .map((surface) => contrastOver(color, surface))
          .filter((ratio) => ratio < (GLYPH.test(where) ? GLYPH_CONTRAST : TEXT_CONTRAST))
          .map((ratio) => `${where}: ${value} → ${ratio.toFixed(2)}`)
      );
      expect(failing).toEqual([]);
    });
  });
});

describe.each(['default', 'modern'] as const)(
  'theme/palette %s code comments in a diff',
  (look) => {
    const WORD_COMMENT = [
      'tools/DiffView.module.css',
      'diff/DiffFileView/DiffFileView.module.css',
    ].map((file) => {
      const css = readFileSync(join(SOURCE, file), 'utf8');
      const match = css.match(/--ae-code-comment:\s*([^;]+);/);
      if (!match) {
        throw new Error(`${file} does not set --ae-code-comment on a changed word`);
      }
      return match[1];
    });

    describe.each(['light', 'dark'] as const)('%s scheme', (scheme) => {
      it.each([
        ['added', 'diff-added-bg', 'diff-added-highlight'],
        ['removed', 'diff-removed-bg', 'diff-removed-highlight'],
      ])(
        'keeps comments at 4.5:1 on an %s line and on its changed word',
        (_side, line, highlight) => {
          for (const surface of [PAGE[scheme], resolve(look, scheme, 'tool-bg', PAGE[scheme])]) {
            const row = resolve(look, scheme, line, surface);
            const word = resolve(look, scheme, highlight, row);
            expect(
              contrastOver(tokenRgba(look, scheme, 'code-comment'), row)
            ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
            for (const comment of WORD_COMMENT) {
              expect(contrastOver(evaluate(comment, look, scheme), word)).toBeGreaterThanOrEqual(
                TEXT_CONTRAST
              );
            }
          }
        }
      );
    });
  }
);
