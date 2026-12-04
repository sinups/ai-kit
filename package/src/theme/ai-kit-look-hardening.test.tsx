import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { MantineProvider, Select } from '@mantine/core';
import { render } from '@testing-library/react';
import { AiKitProvider } from './AiKitProvider';
import {
  getAiKitLookCssVariables,
  getAiKitLookJsonSchema,
  parseAiKitLooks,
  validateAiKitLook,
} from './ai-kit-look';
import { buildAiKitScopedCss, isSafeCssValue } from './ai-kit-settings';
import { literalContrast, parseCssColor } from './color-contrast';

const SHADES = Array.from({ length: 10 }, (_, index) => `rgb(${index * 20}, 20, 30)`);
const PROTOTYPE_KEYS = ['constructor', 'toString', 'hasOwnProperty', 'valueOf', '__proto__'];

function check(part: object) {
  return validateAiKitLook({ name: 'probe', ...part });
}

function renders(part: object) {
  const { looks } = parseAiKitLooks({ name: 'probe', ...part });
  return render(
    <MantineProvider>
      <AiKitProvider looks={looks} look="probe">
        <Select data={['one', 'two']} defaultValue="one" />
      </AiKitProvider>
    </MantineProvider>,
  );
}

describe('theme/look hardening: names of Object.prototype', () => {
  it.each(PROTOTYPE_KEYS)('reads %s as an unknown color, not as a property', (name) => {
    expect(parseCssColor(name)).toBeNull();
    expect(literalContrast(name, 'white')).toBeNull();
  });

  it.each(PROTOTYPE_KEYS)('checks a look that uses %s as a color without throwing', (name) => {
    const tokens = { light: { fg: name, bg: 'white' }, dark: { fg: name, bg: 'black' } };
    expect(() => check({ tokens })).not.toThrow();
  });

  it.each(PROTOTYPE_KEYS)(
    'treats %s as an unknown name wherever a look is keyed by name',
    (name) => {
      const own = JSON.parse(`{"${name}":"1px"}`);
      expect(check({ tokens: { variables: own } }).look).toBeNull();
      expect(check({ tokens: { light: own, dark: {} } }).issues).toEqual(
        expect.arrayContaining([
          expect.stringMatching(new RegExp(`^tokens\\.dark\\.${name}: missing`)),
        ]),
      );
      expect(check({ theme: own }).look).toBeNull();
      expect(check({ theme: { components: { Button: { defaultProps: own } } } }).look).toBeNull();
      expect(check({ theme: { other: { aiKit: { density: name } } } }).look).toBeNull();
      expect(check({ accent: name }).look).toBeNull();
      expect(check({ theme: { primaryColor: name } }).look).toBeNull();
    },
  );
});

describe('theme/look hardening: virtual colors', () => {
  it('rejects a pair that points at a color nobody defines', () => {
    const { look, issues } = check({ colors: { ink: { light: 'missing', dark: 'gray' } } });
    expect(look).toBeNull();
    expect(issues).toEqual([expect.stringMatching(/^colors\.ink\.light: missing is not a color/)]);
  });

  it('rejects a pair that points at another pair or at itself', () => {
    const chained = check({
      colors: { ink: { light: 'dark', dark: 'gray' }, paper: { light: 'ink', dark: 'gray' } },
    });
    expect(chained.issues).toEqual([expect.stringMatching(/^colors\.paper\.light: ink/)]);
    const self = check({ colors: { blue: { light: 'blue', dark: 'gray' } } });
    expect(self.issues).toEqual([expect.stringMatching(/^colors\.blue\.light: blue/)]);
  });

  it('accepts a pair over Mantine colors and over shades of the look, and renders it', () => {
    const part = {
      colors: { brand: SHADES, ink: { light: 'brand', dark: 'gray' } },
      theme: { colors: { deep: SHADES }, primaryColor: 'ink' },
    };
    expect(check(part).issues).toEqual([]);
    expect(
      check({ colors: { ink: { light: 'deep', dark: 'gray' } }, theme: part.theme }).issues,
    ).toEqual([]);
    expect(() => renders(part)).not.toThrow();
  });
});

describe('theme/look hardening: theme field shapes', () => {
  it.each([
    ['headings as a boolean', { headings: false }],
    ['headings as a string', { headings: 'big' }],
    ['heading sizes as a list', { headings: { sizes: [] } }],
    ['a heading as a string', { headings: { sizes: { h1: '2rem' } } }],
    ['an unknown heading', { headings: { sizes: { h7: { fontSize: '1rem' } } } }],
    ['a scale as a string', { spacing: '8px' }],
    ['a scale as a list', { fontSizes: ['12px'] }],
    ['a scale of objects', { radius: { md: { value: '4px' } } }],
    ['a nested shadow', { shadows: { md: ['0 1px 2px black'] } }],
    ['a font as a number', { fontFamily: 12 }],
    ['a font as an object', { fontFamilyMonospace: {} }],
    ['a radius as an object', { defaultRadius: { md: 1 } }],
    ['a flag as a string', { autoContrast: 'yes' }],
    ['a threshold out of range', { luminanceThreshold: 3 }],
    ['an unknown focus ring', { focusRing: 'sometimes' }],
    ['an unknown cursor', { cursorType: 'hand' }],
    ['a scale of zero', { scale: 0 }],
    ['white as an object', { white: {} }],
    ['aiKit as a string', { other: { aiKit: 'compact' } }],
    ['radii as a string', { other: { aiKit: { radii: 'round' } } }],
    ['an unknown aiKit value', { other: { aiKit: { secret: 1 } } }],
    ['a primary color as an object', { primaryColor: {} }],
  ])('rejects %s', (_, theme) => {
    const { look, issues } = check({ theme });
    expect(look).toBeNull();
    expect(issues.every((issue) => issue.startsWith('theme.'))).toBe(true);
  });

  it('accepts a full theme of values and renders it', () => {
    const theme = {
      fontFamily: "'Inter', sans-serif",
      fontFamilyMonospace: 'ui-monospace, monospace',
      headings: {
        fontFamily: 'Georgia, serif',
        fontWeight: 600,
        textWrap: 'balance',
        sizes: { h1: { fontSize: '2rem', lineHeight: 1.2, fontWeight: '700' } },
      },
      fontSizes: { sm: '0.8rem' },
      lineHeights: { sm: 1.4 },
      spacing: { md: '14px' },
      radius: { md: '10px' },
      shadows: { md: '0 1px 2px rgb(0 0 0 / 10%)' },
      defaultRadius: 'lg',
      other: { aiKit: { density: 'compact', radii: { card: '4px' } } },
      autoContrast: true,
      luminanceThreshold: 0.3,
      focusRing: 'always',
      cursorType: 'pointer',
      scale: 1,
      fontSmoothing: false,
      white: 'rgb(250, 250, 250)',
      black: 'rgb(10, 10, 10)',
    };
    expect(check({ theme }).issues).toEqual([]);
    expect(() => renders({ theme })).not.toThrow();
  });

  it('reports what Mantine itself refuses instead of throwing', () => {
    const colors = { blue: { light: 'gray', dark: 'gray' } };
    expect(() => check({ colors, theme: { primaryShade: 9 } })).not.toThrow();
  });
});

describe('theme/look hardening: default props', () => {
  const props = (name: string, defaultProps: object) =>
    check({ theme: { components: { [name]: { defaultProps } } } });

  it.each([
    ['a filter', 'Select', { filter: 'oops' }],
    ['a renderer', 'Select', { renderOption: 'x' }],
    ['a section', 'Button', { leftSection: 'x' }],
    ['a label', 'Tooltip', { label: 'hi' }],
    ['data', 'Select', { data: 'a' }],
    ['a state', 'Modal', { opened: true }],
    ['a disabled flag', 'Button', { disabled: true }],
    ['a link', 'Anchor', { href: 'https://example.com' }],
    ['a handler', 'Button', { onClick: 'x' }],
    ['a test id', 'Button', { 'data-testid': 'x' }],
  ])('rejects %s', (_, name, defaultProps) => {
    const { look, issues } = props(name, defaultProps);
    expect(look).toBeNull();
    expect(issues).toEqual([expect.stringMatching(/a look cannot set this prop/)]);
  });

  it.each([
    ['a number for a color', { color: 5 }],
    ['a string for a flag', { withBorder: 'yes' }],
    ['a string for a number', { arrowSize: '8px' }],
    ['an object for a size', { size: { base: 'sm' } }],
    ['an unknown orientation', { orientation: 'diagonal' }],
    ['a quoted variant', { variant: '"filled"' }],
  ])('rejects %s', (_, defaultProps) => {
    expect(props('Button', defaultProps).look).toBeNull();
  });

  it('accepts value props and renders a component that would call a string as a function', () => {
    const components = {
      Select: { defaultProps: { size: 'sm', radius: 'md', checkIconPosition: 'right' } },
      Button: { defaultProps: { variant: 'light', color: 'teal', fullWidth: false, fw: 500 } },
      Paper: { defaultProps: { withBorder: true, shadow: 'sm', padding: 12 } },
      Tooltip: { defaultProps: { withArrow: true, arrowSize: 6, offset: 4 } },
    };
    expect(check({ theme: { components } }).issues).toEqual([]);
    expect(() => renders({ theme: { components } })).not.toThrow();
  });

  it('allows no prop that any Mantine component types as a function, a node or an element', () => {
    const schema = getAiKitLookJsonSchema() as any;
    const allowed: string[] = Object.keys(
      schema.properties.theme.properties.components.additionalProperties.properties.defaultProps
        .properties,
    );
    const root = join(__dirname, '../../../node_modules/@mantine/core/lib');
    const files = (readdirSync(root, { recursive: true }) as string[]).filter((file) =>
      file.endsWith('.d.ts'),
    );
    expect(files.length).toBeGreaterThan(300);
    const typed = files.flatMap((file) => {
      const source = readFileSync(join(root, file), 'utf8');
      return allowed.flatMap((name) =>
        [...source.matchAll(new RegExp(`^\\s*${name}\\??:\\s*([^;]*);`, 'gm'))].map(
          (match) => `${file} ${name}: ${match[1].replace(/\s+/g, ' ')}`,
        ),
      );
    });
    expect(typed.length).toBeGreaterThan(allowed.length);
    expect(
      typed.filter((line) => /=>|ReactNode|ReactElement|JSX\.|Ref<|ComponentType/.test(line)),
    ).toEqual([]);
  });
});

describe('theme/look hardening: values that load a resource', () => {
  const LOADS = [
    'image-set("https://example.com/t.png" 1x)',
    'IMAGE-SET("https://example.com/t.png" 1x)',
    '-webkit-image-set("https://example.com/t.png" 1x)',
    "image-set('https://example.com/t.png' 1x)",
    'image("https://example.com/t.png")',
    'cross-fade("https://example.com/t.png", white)',
    '-webkit-cross-fade("https://example.com/t.png", white, 50%)',
    'element(#secret)',
    '-moz-element(#secret)',
    'src("https://example.com/t.png")',
    'paint(worklet)',
    'Url(https://example.com/t.png)',
    'url (https://example.com/t.png)',
    'u\\72l(https://example.com/t.png)',
    '\\75rl(https://example.com/t.png)',
    'attr(data-src type(<url>))',
    '"https://example.com/t.png"',
  ];

  it.each(LOADS)('refuses %s', (value) => {
    expect(isSafeCssValue(value)).toBe(false);
    expect(isSafeCssValue(value, { quotes: true })).toBe(value.startsWith('"'));
  });

  it.each(LOADS)('does not write %s into the stylesheet', (value) => {
    const css = buildAiKitScopedCss('scope', {
      variables: { '--ae-code-block-bg': value, '--ae-row-radius': '2px' },
      light: { '--ae-bg': value },
      dark: { '--ae-bg': value },
    });
    expect(css).toContain('--ae-row-radius:2px;');
    expect(css).not.toContain('example.com');
    expect(css).not.toContain('--ae-code-block-bg');
    expect(css).not.toContain('--ae-bg');
  });

  it.each(LOADS)('rejects a look that sets a color token to %s', (value) => {
    const { look } = check({
      tokens: { light: { 'code-block-bg': value }, dark: { 'code-block-bg': value } },
    });
    expect(look).toBeNull();
  });

  it('keeps quotes for font families only', () => {
    const font = "'JetBrains Mono', monospace";
    expect(check({ tokens: { variables: { 'font-mono': font } } }).issues).toEqual([]);
    expect(check({ theme: { fontFamily: font } }).issues).toEqual([]);
    expect(
      check({ tokens: { variables: { 'card-shadow': `0 0 0 1px ${font}` } } }).look,
    ).toBeNull();
    expect(check({ theme: { shadows: { md: font } } }).look).toBeNull();
    expect(
      check({ theme: { fontFamily: 'image-set("https://example.com/f.png" 1x)' } }).look,
    ).toBeNull();
    const css = buildAiKitScopedCss(
      'scope',
      getAiKitLookCssVariables({ name: 'fonts', tokens: { variables: { 'font-mono': font } } }),
    );
    expect(css).toContain(`--ae-font-mono:${font};`);
    expect(
      buildAiKitScopedCss('scope', {
        variables: { '--mantine-font-family': font },
        light: {},
        dark: {},
      }),
    ).toContain(font);
  });
});

describe('theme/look hardening: input that is not plain data', () => {
  it('reports a cycle', () => {
    const look: Record<string, unknown> = { name: 'loop', theme: {} };
    (look.theme as Record<string, unknown>).other = look;
    expect(validateAiKitLook(look)).toEqual({ look: null, issues: ['look: refers to itself'] });
  });

  it('reports a BigInt, a function and a symbol', () => {
    for (const value of [BigInt(1), () => 'x', Symbol('x')]) {
      const { look, issues } = check({ theme: { scale: value } });
      expect(look).toBeNull();
      expect(issues).toEqual([expect.stringMatching(/^look: holds a (bigint|function|symbol)/)]);
    }
  });

  it('reports deep and huge input without walking all of it', () => {
    let deep: Record<string, unknown> = {};
    const root = deep;
    for (let level = 0; level < 100_000; level += 1) {
      deep.next = {};
      deep = deep.next as Record<string, unknown>;
    }
    expect(check({ theme: { other: root } }).issues).toEqual([
      expect.stringMatching(/^look: nested deeper/),
    ]);
    const wide = Array.from({ length: 20_000 }, () => ({}));
    expect(check({ colors: { brand: wide } }).issues).toEqual([
      expect.stringMatching(/^look: nested deeper/),
    ]);
    expect(check({ theme: { fontFamily: 'a'.repeat(40_000) } }).issues).toEqual([
      expect.stringMatching(/^look: larger than/),
    ]);
  });

  it('reports instances, getters that throw and proxies instead of throwing', () => {
    expect(check({ theme: new Map() }).look).toBeNull();
    expect(check({ tokens: new Date() }).look).toBeNull();
    const getter = { name: 'probe' };
    Object.defineProperty(getter, 'theme', {
      enumerable: true,
      get() {
        throw new Error('boom');
      },
    });
    expect(validateAiKitLook(getter)).toEqual({
      look: null,
      issues: ['look: cannot be read: boom'],
    });
    const proxy = new Proxy(
      { name: 'probe' },
      {
        ownKeys() {
          throw new Error('trap');
        },
      },
    );
    expect(validateAiKitLook(proxy).look).toBeNull();
  });

  it('returns a plain copy, so a later change of the input does not reach the provider', () => {
    const input = { name: 'copy', theme: { fontFamily: 'Georgia, serif' } };
    const { look } = validateAiKitLook(input);
    input.theme.fontFamily = 'image-set("https://example.com/f.png" 1x)';
    expect(look).toEqual({ name: 'copy', theme: { fontFamily: 'Georgia, serif' } });
  });

  it('takes anything in a list of looks', () => {
    const cyclic: unknown[] = [];
    cyclic.push(cyclic);
    expect(() => parseAiKitLooks([null, 1, 'x', BigInt(2), cyclic, { name: 'ok' }])).not.toThrow();
    expect(parseAiKitLooks([null, BigInt(2), { name: 'ok' }]).looks).toEqual([{ name: 'ok' }]);
  });
});
