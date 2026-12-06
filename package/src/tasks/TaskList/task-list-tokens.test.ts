import { readFileSync } from 'node:fs';
import path from 'node:path';
import { validateAiKitLook } from '../../theme/ai-kit-look';

function modernTokens(file: string): Record<string, string> {
  const css = readFileSync(path.join(__dirname, file), 'utf8');
  const block = css.slice(css.lastIndexOf(':global(.ae-look-modern) {'));
  const body = block.slice(block.indexOf('{') + 1, block.indexOf('\n}'));
  return Object.fromEntries(
    Array.from(body.matchAll(/--ae-([\w-]+):\s*([^;]+);/g), ([, name, value]) => [
      name,
      value.replace(/\s+/g, ' ').trim(),
    ])
  );
}

describe('tasks/TaskList tokens', () => {
  it('lets a look set every value the Modern look gives the TaskList tokens', () => {
    const tokens = modernTokens('TaskList.module.css');
    expect(tokens['task-list-lane-mark-display']).toBe('inline-block');
    expect(validateAiKitLook({ name: 'probe', tokens: { variables: tokens } }).issues).toEqual([]);
  });

  it('accepts both values of the lane mark switch', () => {
    for (const value of ['inline-block', 'none']) {
      expect(
        validateAiKitLook({
          name: 'probe',
          tokens: { variables: { 'task-list-lane-mark-display': value } },
        }).issues
      ).toEqual([]);
    }
  });
});
