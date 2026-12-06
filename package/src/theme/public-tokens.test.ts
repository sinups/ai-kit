import frozen from './__frozen__/public-tokens.json';
import { AE_COMPONENT_TOKENS } from './component-tokens';
import { AE_TOKENS } from './tokens';

const current = new Set<string>([...AE_TOKENS, ...Object.keys(AE_COMPONENT_TOKENS)]);

describe('public tokens', () => {
  it('keeps every token a published look may set, keep a removed one as a deprecated alias', () => {
    const removed = (frozen as string[]).filter((name) => !current.has(name));
    expect(removed).toEqual([]);
  });

  it('lists every new token in the frozen list, run npm run tokens:freeze', () => {
    const listed = new Set(frozen as string[]);
    const unlisted = [...current].filter((name) => !listed.has(name));
    expect(unlisted).toEqual([]);
  });
});
