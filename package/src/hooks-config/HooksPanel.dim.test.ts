import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, 'HooksPanel.module.css'), 'utf8');

describe('HooksPanel switched-off hook rows', () => {
  it('dims the icon section only and mutes the text', () => {
    expect(css).toMatch(
      /\.disabled > \[data-position='left'\] \{\s*opacity: var\(--ae-hooks-panel-disabled-opacity, 0\.6\);/
    );
    expect(css).toMatch(
      /\.disabled :is\(\.code\.code, \.hookName\) \{\s*color: var\(--ae-hooks-panel-disabled-color, var\(--ae-fg-muted\)\);/
    );
    expect(css).not.toMatch(/\.disabled \{\s*opacity/);
  });
});
