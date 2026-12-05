import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('MessageList touch areas', () => {
  it('gives the Copy message button a 40px hit area on a coarse pointer', () => {
    const css = readFileSync(join(__dirname, 'MessageList.module.css'), 'utf8');
    const start = css.indexOf('.copyButton {');
    const rule = css.slice(start, css.indexOf('\n}\n', start));
    expect(rule).toMatch(
      /@media \(pointer: coarse\) \{\s*position: relative;\s*&::before \{[^}]*inset: calc\(\(rem\(24px\) - rem\(40px\)\) \/ 2\);/
    );
  });
});
