import { AE_COMPONENT_TOKENS } from './component-tokens';
import { AE_TOKEN_META } from './token-meta';
import { AE_TOKENS } from './tokens';

const replaceModule = jest.doMock;
replaceModule(
  '@sinups/ai-kit',
  () => ({ ...jest.requireActual('./tokens'), ...jest.requireActual('./token-meta') }),
  { virtual: true }
);

const { DESIGN_SYSTEM_PAGES, deprecatedReplacement } =
  require('../../../site/app/data/design-system') as typeof import('../../../site/app/data/design-system');

const HOW_TO_ADD =
  'Add a row for it to a group in site/app/data/design-system.ts, on the page where a designer would look for it (color(...), length(...), raw(...), or a family("<prefix>-") group on the Controls page).';

describe('design system pages', () => {
  const shown = new Set(
    DESIGN_SYSTEM_PAGES.flatMap((page) => page.groups.flatMap((group) => group.rows))
      .map((row) => row.token)
      .filter((token): token is string => Boolean(token))
  );

  it('show every shared token that is not deprecated', () => {
    const missing = AE_TOKENS.filter(
      (token) =>
        !deprecatedReplacement(AE_TOKEN_META[token].description) && !shown.has(`--ae-${token}`)
    ).map((token) => `--ae-${token}`);
    expect({ missing, howToAdd: missing.length ? HOW_TO_ADD : undefined }).toEqual({ missing: [] });
  });

  it('show no token the kit does not declare', () => {
    const declared = new Set<string>(
      [...AE_TOKENS, ...Object.keys(AE_COMPONENT_TOKENS)].map((t) => `--ae-${t}`)
    );
    const unknown = [...shown].filter((token) => token.startsWith('--ae-') && !declared.has(token));
    expect(unknown).toEqual([]);
  });

  it('name an existing replacement for every deprecated component token', () => {
    const declared = new Set<string>(
      [...AE_TOKENS, ...Object.keys(AE_COMPONENT_TOKENS)].map((t) => `--ae-${t}`)
    );
    const broken = Object.entries(AE_COMPONENT_TOKENS)
      .map(([name, meta]) => ({ name, deprecated: deprecatedReplacement(meta.description) }))
      .filter(
        ({ deprecated }) =>
          deprecated && !(deprecated.replacement && declared.has(deprecated.replacement))
      )
      .map(
        ({ name }) =>
          `--ae-${name}: start its description with "Deprecated alias of \`--ae-<replacement>\`"`
      );
    expect(broken).toEqual([]);
  });
});
