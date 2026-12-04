import { getAiKitLookJsonSchema, validateAiKitLook } from './ai-kit-look';
import { AE_COMPONENT_TOKENS } from './component-tokens';
import { AI_KIT_ACCENTS, AI_KIT_DENSITIES, AI_KIT_LOOKS, AI_KIT_RADII } from './ai-kit-settings';
import { AE_KEYFRAMES, AE_TOKEN_META } from './token-meta';
import { AE_TOKENS } from './tokens';

type Schema = Record<string, any>;

const ROOT: Schema = getAiKitLookJsonSchema();

function typeOf(value: unknown): string {
  if (Array.isArray(value)) {
    return 'array';
  }
  if (value === null) {
    return 'null';
  }
  return Number.isInteger(value) ? 'integer' : typeof value;
}

/** The part of JSON Schema 2020-12 that `getAiKitLookJsonSchema` uses */
function conforms(schema: Schema, value: unknown): boolean {
  const known = new Set([
    '$schema',
    '$defs',
    '$ref',
    'title',
    'description',
    'type',
    'enum',
    'pattern',
    'maxLength',
    'minimum',
    'maximum',
    'not',
    'anyOf',
    'items',
    'minItems',
    'maxItems',
    'properties',
    'additionalProperties',
    'propertyNames',
    'required',
    'maxProperties',
  ]);
  const unknown = Object.keys(schema).filter((keyword) => !known.has(keyword));
  if (unknown.length) {
    throw new Error(`the checker does not know ${unknown.join(', ')}`);
  }
  if (schema.$ref && !conforms(ROOT.$defs[schema.$ref.replace('#/$defs/', '')], value)) {
    return false;
  }
  const type = typeOf(value);
  if (schema.type && schema.type !== type && !(schema.type === 'number' && type === 'integer')) {
    return false;
  }
  if (schema.enum && !schema.enum.includes(value)) {
    return false;
  }
  if (schema.not && conforms(schema.not, value)) {
    return false;
  }
  if (schema.anyOf && !schema.anyOf.some((option: Schema) => conforms(option, value))) {
    return false;
  }
  if (typeof value === 'string') {
    return (
      (!schema.pattern || new RegExp(schema.pattern).test(value)) &&
      (schema.maxLength === undefined || value.length <= schema.maxLength)
    );
  }
  if (typeof value === 'number') {
    return (
      (schema.minimum === undefined || value >= schema.minimum) &&
      (schema.maximum === undefined || value <= schema.maximum)
    );
  }
  if (Array.isArray(value)) {
    return (
      (schema.minItems === undefined || value.length >= schema.minItems) &&
      (schema.maxItems === undefined || value.length <= schema.maxItems) &&
      (!schema.items || value.every((item) => conforms(schema.items, item)))
    );
  }
  if (type === 'object') {
    const entries = Object.entries(value as object);
    return (
      (schema.required ?? []).every((name: string) => entries.some(([key]) => key === name)) &&
      (schema.maxProperties === undefined || entries.length <= schema.maxProperties) &&
      entries.every(([key, item]) => {
        const named = schema.properties?.[key];
        const rest = schema.additionalProperties;
        return (
          (!schema.propertyNames || conforms(schema.propertyNames, key)) &&
          (named ? conforms(named, item) : rest === undefined || (rest && conforms(rest, item)))
        );
      })
    );
  }
  return true;
}

const SHADES = Array.from({ length: 10 }, (_, index) => `rgb(${index * 20}, 20, 30)`);

const VALID: [string, object][] = [
  ['a name alone', {}],
  ['settings', { extends: 'modern', accent: 'indigo', radius: 'round', density: 'compact' }],
  [
    'colors as shades and as a pair',
    { colors: { brand: SHADES, ink: { light: 'dark', dark: 'gray' } } },
  ],
  [
    'a theme of values',
    {
      colors: { brand: SHADES },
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
    },
  ],
  [
    'tokens of every kind',
    {
      tokens: {
        variables: {
          'row-radius': '2px',
          'max-width': 'min(100%, 48rem)',
          'appear-duration': '0.3s',
          'appear-ease': 'cubic-bezier(0.2, 0, 0, 1)',
          'anim-appear': 'ae-fade-in',
          'font-mono': "'JetBrains Mono', monospace",
          'card-shadow': 'none',
          accent: 'var(--mantine-color-teal-6)',
          hover: 'color-mix(in srgb, var(--ae-fg) 6%, transparent)',
          'glow-1': 'light-dark(rgb(250, 200, 220), rgb(120, 40, 80))',
        },
        light: { bg: 'white', fg: 'rgb(20, 20, 20)' },
        dark: { bg: 'rgb(16, 16, 18)', fg: 'rgb(240, 240, 240)' },
      },
    },
  ],
];

const INVALID: [string, object][] = [
  ['an unknown field', { shadow: true }],
  ['a built-in name', { name: 'modern' }],
  ['a name with a space', { name: 'My look' }],
  ['an unknown base look', { extends: 'glass' }],
  ['an unknown accent', { accent: 'lime' }],
  ['an unknown radius', { radius: 'pill' }],
  ['an unknown density', { density: 'cozy' }],
  ['a short palette', { colors: { brand: ['red'] } }],
  [
    'a color name that leaves the declaration',
    { colors: { 'a:1}b': { light: 'dark', dark: 'gray' } } },
  ],
  ['a prototype key', JSON.parse('{"colors":{"__proto__":{"light":"dark","dark":"gray"}}}')],
  [
    'a pair of colors in the theme',
    { theme: { colors: { ink: { light: 'dark', dark: 'gray' } } } },
  ],
  ['an unknown theme field', { theme: { activeClassName: 'x' } }],
  ['a fractional shade', { theme: { primaryShade: 4.5 } }],
  ['other than aiKit', { theme: { other: { secret: 1 } } }],
  ['styles of a component', { theme: { components: { Button: { styles: { root: {} } } } } }],
  [
    'a handler in default props',
    { theme: { components: { Button: { defaultProps: { onClick: 'x' } } } } },
  ],
  [
    'an object in default props',
    { theme: { components: { Button: { defaultProps: { vars: {} } } } } },
  ],
  [
    'the portal',
    { theme: { components: { Portal: { defaultProps: { reuseTargetNode: true } } } } },
  ],
  ['tokens as a list', { tokens: [] }],
  ['headings as a boolean', { theme: { headings: false } }],
  ['a scale as a string', { theme: { spacing: '8px' } }],
  ['a function prop', { theme: { components: { Select: { defaultProps: { filter: 'oops' } } } } }],
  [
    'a number for a color prop',
    { theme: { components: { Button: { defaultProps: { color: 5 } } } } },
  ],
  [
    'an image set',
    {
      tokens: {
        light: { 'code-block-bg': 'image-set("https://example.com/t.png" 1x)' },
        dark: { 'code-block-bg': 'image-set("https://example.com/t.png" 1x)' },
      },
    },
  ],
  ['a quoted string outside a font', { theme: { shadows: { md: '"x"' } } }],
  ['an unknown token group', { tokens: { hover: {} } }],
  ['an unknown token', { tokens: { variables: { nope: '1px' } } }],
  ['a number as a token', { tokens: { variables: { 'row-radius': 1 } } }],
  [
    'an external resource',
    { tokens: { variables: { 'font-mono': 'URL(https://example.com/x)' } } },
  ],
  [
    'a value that leaves the declaration',
    { tokens: { variables: { 'row-radius': '1px; } body {' } } },
  ],
  ['an empty value', { tokens: { variables: { 'row-radius': ' ' } } }],
  ['a length for a color', { tokens: { light: { bg: '12px' }, dark: { bg: '12px' } } }],
  ['a color for a length', { tokens: { variables: { 'row-radius': 'red' } } }],
  ['a bare number for a length', { tokens: { variables: { 'row-height': '28' } } }],
  ['foreign keyframes', { tokens: { variables: { 'anim-appear': 'bounce' } } }],
  ['a word for a duration', { tokens: { variables: { 'appear-duration': 'fast' } } }],
  ['a variable for a duration', { tokens: { variables: { 'appear-duration': 'var(--x)' } } }],
  ['a length for an easing', { tokens: { variables: { ease: '200ms' } } }],
];

describe('theme/getAiKitLookJsonSchema', () => {
  it('is plain JSON', () => {
    expect(JSON.parse(JSON.stringify(ROOT))).toEqual(ROOT);
  });

  it('lists the same names as the kit constants', () => {
    expect(ROOT.properties.extends.enum).toEqual([...AI_KIT_LOOKS]);
    expect(ROOT.properties.accent.enum).toEqual([...AI_KIT_ACCENTS]);
    expect(ROOT.properties.radius.enum).toEqual([...AI_KIT_RADII]);
    expect(ROOT.properties.density.enum).toEqual([...AI_KIT_DENSITIES]);
    expect(Object.keys(ROOT.$defs.tokens.properties)).toEqual([
      ...AE_TOKENS,
      ...Object.keys(AE_COMPONENT_TOKENS),
    ]);
  });

  it('describes every token with the text of AE_TOKEN_META', () => {
    for (const name of AE_TOKENS) {
      expect(ROOT.$defs.tokens.properties[name].description).toBe(AE_TOKEN_META[name].description);
    }
    expect(ROOT.$defs.tokens.properties['anim-appear'].enum).toEqual([...AE_KEYFRAMES]);
  });

  it.each(VALID)('agrees with the validator that %s is valid', (_, part) => {
    const look = { name: 'ok', ...part };
    expect(validateAiKitLook(look).issues).toEqual([]);
    expect(conforms(ROOT, look)).toBe(true);
  });

  it.each(INVALID)('agrees with the validator that %s is invalid', (_, part) => {
    const look = { name: 'bad', ...part };
    expect(validateAiKitLook(look).look).toBeNull();
    expect(conforms(ROOT, look)).toBe(false);
  });

  it('rejects what is not an object, as the validator does', () => {
    for (const value of [null, 'paper', ['paper'], {}]) {
      expect(validateAiKitLook(value).look).toBeNull();
      expect(conforms(ROOT, value)).toBe(false);
    }
  });
});

describe('theme/validateAiKitLook token kinds', () => {
  const issuesOf = (tokens: object) => validateAiKitLook({ name: 'kinds', tokens }).issues;

  it('sends a fixed color from variables to the light and dark groups', () => {
    expect(issuesOf({ variables: { accent: 'rgb(0, 120, 90)' } })).toEqual([
      expect.stringMatching(/^tokens\.variables\.accent: .*tokens\.light and tokens\.dark/),
    ]);
    expect(issuesOf({ variables: { accent: 'teal' } })).toHaveLength(1);
    expect(
      issuesOf({ variables: { 'error-bg': 'color-mix(in srgb, red 10%, white)' } }),
    ).toHaveLength(1);
  });

  it('keeps in variables a color that follows the scheme by itself', () => {
    expect(
      issuesOf({
        variables: {
          accent: 'var(--mantine-color-teal-6)',
          hover: 'color-mix(in srgb, var(--ae-fg) 6%, transparent)',
          'card-border': 'transparent',
          'glow-2': 'light-dark(white, black)',
        },
      }),
    ).toEqual([]);
  });

  it('caps a duration at two seconds', () => {
    expect(issuesOf({ variables: { 'duration-unfold': '2s' } })).toEqual([]);
    expect(issuesOf({ variables: { 'duration-unfold': '2.5s' } })).toEqual([
      expect.stringMatching(/^tokens\.variables\.duration-unfold: .*at most 2000ms/),
    ]);
  });

  it('accepts only the keyframes of the kit for an animation', () => {
    expect(issuesOf({ variables: { 'anim-appear': 'ae-appear-soft' } })).toEqual([]);
    expect(issuesOf({ variables: { 'anim-appear': 'ae-appear-soft 1s infinite' } })).toEqual([
      expect.stringMatching(/^tokens\.variables\.anim-appear: .*ae-appear-soft/),
    ]);
  });

  it('reports text that is too faint on its own surface, per scheme', () => {
    const issues = issuesOf({
      light: { fg: 'rgb(170, 170, 170)', bg: 'white' },
      dark: { fg: 'rgb(240, 240, 240)', bg: 'rgb(16, 16, 18)' },
    });
    expect(issues).toEqual([
      expect.stringMatching(
        /^tokens\.light\.fg: contrast with bg is 2\.32:1, text needs at least 4\.5:1$/,
      ),
    ]);
  });

  it('blends translucent text before measuring it', () => {
    const tokens = (alpha: number) => ({
      light: { 'tool-color': `rgb(0, 0, 0, ${alpha})`, 'tool-bg': 'white' },
      dark: { 'tool-color': 'white', 'tool-bg': 'black' },
    });
    expect(issuesOf(tokens(0.88))).toEqual([]);
    expect(issuesOf(tokens(0.3))).toEqual([
      expect.stringMatching(/^tokens\.light\.tool-color: contrast/),
    ]);
  });

  it('checks every pair of AE_TOKEN_META and nothing else', () => {
    const faint = { light: 'rgb(200, 200, 200)', dark: 'rgb(60, 60, 60)' };
    const surface = { light: 'white', dark: 'black' };
    const pairs = AE_TOKENS.filter((name) => AE_TOKEN_META[name].on);
    const group = (scheme: 'light' | 'dark') =>
      Object.fromEntries(
        pairs.flatMap((name) => [
          [name, faint[scheme]],
          [AE_TOKEN_META[name].on, surface[scheme]],
        ]),
      );
    const issues = issuesOf({
      light: { ...group('light'), 'fg-subtle': faint.light },
      dark: { ...group('dark'), 'fg-subtle': faint.dark },
    });
    const reported = issues.map((issue) => issue.split(':')[0]).sort();
    expect(reported).toEqual(
      pairs.flatMap((name) => [`tokens.dark.${name}`, `tokens.light.${name}`]).sort(),
    );
  });

  it('does not measure a pair it cannot resolve', () => {
    expect(
      issuesOf({
        light: { fg: 'var(--mantine-color-gray-4)', bg: 'white' },
        dark: { fg: 'rgb(60, 60, 60)', bg: 'rgb(0, 0, 0, 0.4)' },
      }),
    ).toEqual([]);
    expect(
      issuesOf({ light: { fg: 'rgb(200, 200, 200)' }, dark: { fg: 'rgb(60, 60, 60)' } }),
    ).toEqual([]);
  });
});
