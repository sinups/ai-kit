import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { literalContrast, TEXT_CONTRAST } from './color-contrast';
import {
  AE_KEYFRAMES,
  AE_TOKEN_GROUPS,
  AE_TOKEN_KINDS,
  AE_TOKEN_META,
  getAeTokenValueIssue,
  isLiteralAeColor,
  parseAeDuration,
} from './token-meta';
import { AE_TOKENS, type AeToken } from './tokens';

const CSS = readFileSync(join(__dirname, '..', 'styles', 'vars.module.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

function bodyAt(start: number): string {
  let depth = 0;
  for (let index = CSS.indexOf('{', start); index < CSS.length; index += 1) {
    depth += CSS[index] === '{' ? 1 : CSS[index] === '}' ? -1 : 0;
    if (depth === 0) {
      return CSS.slice(CSS.indexOf('{', start) + 1, index);
    }
  }
  throw new Error('unbalanced braces');
}

function declarations(css: string): [AeToken, string][] {
  return [...css.matchAll(/--ae-([a-z0-9-]+)\s*:\s*([^;]+);/g)]
    .filter((match) => match[1] in AE_TOKEN_META)
    .map((match) => [match[1] as AeToken, match[2].replace(/\s+/g, ' ').trim()]);
}

function schemeBlocks(scheme: 'light' | 'dark'): string[] {
  return [...CSS.matchAll(new RegExp(`@mixin (?:ae-scheme-root )?${scheme}(?:-root)?\\s*\\{`, 'g'))].map((match) =>
    bodyAt(match.index ?? 0),
  );
}

/** Values as a browser gets them: the build turns `rem()` and `alpha()` into plain CSS */
function compiled(value: string): string {
  return value.replace(/rem\((-?[\d.]+)px\)/g, '$1px').replace(/alpha\(/g, 'color-mix(');
}

describe('theme/AE_TOKEN_META', () => {
  it('describes exactly the tokens of AE_TOKENS', () => {
    expect(Object.keys(AE_TOKEN_META).sort()).toEqual([...AE_TOKENS].sort());
  });

  it('gives every token a known group and kind and its own one-line description', () => {
    const descriptions = AE_TOKENS.map((name) => AE_TOKEN_META[name].description);
    for (const name of AE_TOKENS) {
      const meta = AE_TOKEN_META[name];
      expect(AE_TOKEN_GROUPS).toContain(meta.group);
      expect(AE_TOKEN_KINDS).toContain(meta.kind);
      expect(meta.description).toMatch(/^[A-Z][^\n]{8,}[^.\s]$/);
    }
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('marks a token as per scheme exactly when vars.module.css declares it inside a scheme mixin', () => {
    const declared = new Set(
      [...schemeBlocks('light'), ...schemeBlocks('dark')].flatMap((css) =>
        declarations(css).map(([name]) => name),
      ),
    );
    const marked = AE_TOKENS.filter((name) => AE_TOKEN_META[name].perScheme);
    expect([...marked].sort()).toEqual([...declared].sort());
  });

  it('declares every per-scheme token for both schemes', () => {
    const names = (scheme: 'light' | 'dark') =>
      [
        ...new Set(schemeBlocks(scheme).flatMap((css) => declarations(css).map(([name]) => name))),
      ].sort();
    expect(names('light')).toEqual(names('dark'));
  });

  it('lists exactly the keyframes the kit declares', () => {
    const keyframes = [...CSS.matchAll(/@keyframes :global\(([a-z-]+)\)/g)].map(
      (match) => match[1],
    );
    expect([...AE_KEYFRAMES].sort()).toEqual(keyframes.sort());
  });

  it('accepts every value the kit itself declares for the kind of its token', () => {
    const rejected = declarations(CSS)
      .map(([name, value]) => [name, value, getAeTokenValueIssue(name, compiled(value))])
      .filter(([, , issue]) => issue !== null);
    expect(rejected).toEqual([]);
  });

  it('keeps colors apart from lengths, durations and animations', () => {
    expect(getAeTokenValueIssue('bg', '12px')).toMatch(/color/);
    expect(getAeTokenValueIssue('radius', 'red')).toMatch(/length/);
    expect(getAeTokenValueIssue('radius', '12')).toMatch(/length/);
    expect(getAeTokenValueIssue('radius', '0')).toBeNull();
    expect(getAeTokenValueIssue('ease', '200ms')).toMatch(/easing/);
    expect(getAeTokenValueIssue('ease', 'cubic-bezier(0.2, 0, 0, 1)')).toBeNull();
    expect(getAeTokenValueIssue('anim-appear', 'ae-fade-in')).toBeNull();
    expect(getAeTokenValueIssue('anim-appear', 'spin')).toMatch(/keyframes/);
    expect(getAeTokenValueIssue('card-shadow', '0 1px 2px rgb(0 0 0 / 10%)')).toBeNull();
    expect(getAeTokenValueIssue('font-mono', "'JetBrains Mono', monospace")).toBeNull();
  });

  it('accepts durations in ms and s up to two seconds', () => {
    expect(parseAeDuration('0.3s')).toBe(300);
    expect(parseAeDuration('fast')).toBeNull();
    expect(getAeTokenValueIssue('appear-duration', '380ms')).toBeNull();
    expect(getAeTokenValueIssue('appear-duration', '2s')).toBeNull();
    expect(getAeTokenValueIssue('appear-duration', '2001ms')).toMatch(/at most/);
    expect(getAeTokenValueIssue('appear-duration', '380')).toMatch(/duration/);
    expect(getAeTokenValueIssue('appear-duration', 'var(--x)')).toMatch(/duration/);
  });

  it('tells a fixed color from one that follows the scheme', () => {
    expect(isLiteralAeColor('rgb(10, 20, 30)')).toBe(true);
    expect(isLiteralAeColor('white')).toBe(true);
    expect(isLiteralAeColor('color-mix(in srgb, red 40%, blue)')).toBe(true);
    expect(isLiteralAeColor('var(--mantine-color-blue-6)')).toBe(false);
    expect(isLiteralAeColor('color-mix(in srgb, var(--ae-fg) 6%, transparent)')).toBe(false);
    expect(isLiteralAeColor('light-dark(white, black)')).toBe(false);
    expect(isLiteralAeColor('transparent')).toBe(false);
  });

  it('pairs a text color only with a color token, and the built-in light palette passes each pair', () => {
    const light = new Map(schemeBlocks('light').slice(0, 1).flatMap(declarations));
    const pairs = AE_TOKENS.filter((name) => AE_TOKEN_META[name].on);
    expect(pairs.length).toBeGreaterThan(0);
    for (const name of pairs) {
      const on = AE_TOKEN_META[name].on as AeToken;
      expect(AE_TOKEN_META[name].kind).toBe('color');
      expect(AE_TOKEN_META[on].kind).toBe('color');
    }
    const ratios = pairs
      .map((name) =>
        literalContrast(light.get(name) ?? '', light.get(AE_TOKEN_META[name].on as AeToken) ?? ''),
      )
      .filter((ratio): ratio is number => ratio !== null);
    expect(ratios.length).toBeGreaterThanOrEqual(3);
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});
