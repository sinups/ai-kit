import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import postcss, { type AnyNode, type ChildNode, type Declaration, type Rule } from 'postcss';

import { AI_KIT_SCALE_SOURCES } from './ai-kit-settings';
import { AE_COMPONENT_TOKENS } from './component-tokens';
import { AE_TOKENS } from './tokens';

const SOURCE = join(__dirname, '..');
const VARS = postcss.parse(readFileSync(join(SOURCE, 'styles', 'vars.module.css'), 'utf8'));

const MODERN = ':global(.ae-look-modern)';
const RESET = ':global(:where(.ae-kit-reset))';
const SCALES = ':global(:where(.ae-kit-scales))';
const ROOT = ':global(:root)';
const BOUNDARY =
  ':where(:not(:global(.ae-look-modern .ae-look-default) *), ' +
  ':global(.ae-look-modern .ae-look-default .ae-look-modern) ' +
  ':not(:global(.ae-look-modern .ae-look-default .ae-look-modern .ae-look-default) *))';

const SHARED_COMPONENT_TOKENS = [
  'tool-call-header-font-size',
  'tool-call-header-line-height',
  'tool-call-header-min-height',
  'tool-call-header-padding',
];

function selectors(rule: Rule): string[] {
  return rule.selectors.map((selector) => selector.trim());
}

function tokens(nodes: ChildNode[] | undefined): Declaration[] {
  return (nodes ?? []).filter(
    (node): node is Declaration => node.type === 'decl' && node.prop.startsWith('--ae-'),
  );
}

function names(declarations: Declaration[]): string[] {
  return [...new Set(declarations.map((declaration) => declaration.prop.slice(5)))].sort();
}

function everyToken(): string[] {
  const found: Declaration[] = [];
  VARS.walkDecls(/^--ae-/, (declaration) => {
    found.push(declaration);
  });
  return names(found);
}

const rootRules = VARS.nodes.filter(
  (node): node is Rule => node.type === 'rule' && selectors(node).includes(ROOT),
);
const rootTokens = rootRules.flatMap((rule) => tokens(rule.nodes));

function schemeTokens(scheme: 'light' | 'dark'): string[] {
  const mixin = VARS.nodes.find(
    (node) =>
      node.type === 'atrule' && node.name === 'mixin' && node.params === `ae-scheme-root ${scheme}`,
  );
  return names(tokens(mixin?.type === 'atrule' ? mixin.nodes : []));
}

function cssFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return cssFiles(path);
    }
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

function selectorChain(rule: Rule): string[] {
  const chain = [rule.selector];
  let node = rule.parent as AnyNode | undefined;
  while (node && node.type !== 'root') {
    if (node.type === 'rule') {
      chain.unshift(node.selector);
    }
    node = node.parent as AnyNode | undefined;
  }
  return chain.map(normalizeSelector);
}

function normalizeSelector(selector: string): string {
  return selector
    .replace(/\s+/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s*,\s*/g, ', ')
    .trim();
}

describe('theme/AE_TOKENS', () => {
  it('lists exactly the kit tokens declared in vars.module.css', () => {
    const kit = everyToken().filter((name) => !(name in AE_COMPONENT_TOKENS));
    expect([...AE_TOKENS].sort()).toEqual(kit);
  });

  it('assigns in vars.module.css only the component tokens several stylesheets share', () => {
    const modern = VARS.nodes.find(
      (node): node is Rule => node.type === 'rule' && node.selector === MODERN,
    );
    expect(everyToken().filter((name) => name in AE_COMPONENT_TOKENS)).toEqual(
      SHARED_COMPONENT_TOKENS,
    );
    expect(names(tokens(modern?.nodes))).toEqual(expect.arrayContaining(SHARED_COMPONENT_TOKENS));
  });

  it('declares every kit token on the document root, for both schemes alike', () => {
    const restored = new Set([...names(rootTokens), ...schemeTokens('light')]);
    expect(AE_TOKENS.filter((name) => !restored.has(name))).toEqual([]);
    expect(schemeTokens('light')).toEqual(schemeTokens('dark'));
  });

  it('restores every root declaration on the wrapper of a nested provider without specificity', () => {
    expect(rootRules.length).toBeGreaterThan(0);
    for (const rule of rootRules) {
      expect(selectors(rule)).toContain(RESET);
    }
    const source = VARS.toString();
    for (const part of [
      ":global(:root[data-mantine-color-scheme='$(scheme)'])",
      ":global(:where([data-mantine-color-scheme='$(scheme)'] .ae-kit-reset))",
    ]) {
      expect(source).toContain(part);
    }
  });

  it('declares again on a rescaled provider exactly the tokens derived from Mantine scales', () => {
    const scale = /--mantine-(scale|font-family|font-size|line-height|spacing|radius)|\b(rem|em)\(/;
    const derived = new Set<string>();
    for (let size = -1; size !== derived.size; ) {
      size = derived.size;
      for (const { prop, value } of rootTokens) {
        const viaToken = [...derived].some((name) => value.includes(`var(${name})`));
        if (scale.test(value) || viaToken) {
          derived.add(prop);
        }
      }
    }
    derived.delete('--ae-input-shadow');
    const rescaled = rootRules.filter((rule) => selectors(rule).includes(SCALES));
    expect(rescaled).toHaveLength(1);
    expect(selectors(rescaled[0]).sort()).toEqual([RESET, SCALES, ROOT].sort());
    expect(names(tokens(rescaled[0].nodes))).toEqual(
      [...derived].map((name) => name.slice(5)).sort(),
    );

    const sources = new Set<string>();
    for (const { value } of tokens(rescaled[0].nodes)) {
      for (const match of value.matchAll(/var\((--mantine-[a-z0-9-]+)/g)) {
        sources.add(match[1]);
      }
      if (/\b(rem|em)\(/.test(value)) {
        sources.add('--mantine-scale');
      }
    }
    expect([...AI_KIT_SCALE_SOURCES]).toEqual([...sources].sort());
  });
});

describe('theme/modern look across nested providers', () => {
  const files = cssFiles(SOURCE).filter((file) => readFileSync(file, 'utf8').includes(MODERN));

  it('recognises the boundary guard in the multi-line form the formatter writes', () => {
    const wrapped = postcss.parse(
      [
        ':global(.ae-look-modern)',
        '  .x:where(',
        '    :not(:global(.ae-look-modern .ae-look-default) *),',
        '    :global(.ae-look-modern .ae-look-default .ae-look-modern)',
        '      :not(:global(.ae-look-modern .ae-look-default .ae-look-modern .ae-look-default) *)',
        '  ) {',
        '  color: red;',
        '}',
      ].join('\n'),
    ).first as Rule;
    expect(selectorChain(wrapped).join(' ')).toContain(BOUNDARY);
  });

  it('sets a property or a private variable below the look element only behind the boundary guard', () => {
    const unguarded: string[] = [];
    let guarded = 0;
    for (const file of files) {
      postcss.parse(readFileSync(file, 'utf8')).walkRules((rule) => {
        const chain = selectorChain(rule);
        const full = chain.join(' ');
        if (!full.includes(MODERN)) {
          return;
        }
        const onLookElement = chain.length === 1 && chain[0] === MODERN;
        const declarations = (rule.nodes ?? []).filter(
          (node): node is Declaration => node.type === 'decl',
        );
        const crossing = onLookElement
          ? declarations.filter((declaration) => !declaration.prop.startsWith('--'))
          : declarations;
        if (crossing.length === 0) {
          return;
        }
        if (!onLookElement && full.includes(BOUNDARY)) {
          guarded += 1;
          return;
        }
        unguarded.push(`${relative(SOURCE, file)}:${rule.source?.start?.line} ${full}`);
      });
    }
    expect(unguarded).toEqual([]);
    expect(guarded).toBeGreaterThan(0);
  });
});
