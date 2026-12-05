import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, 'FindingsFeed.module.css'), 'utf8');

describe('FindingsFeed dimmed agent rows', () => {
  it('dims the bar and severity marks, never the counts, name or initials', () => {
    expect(css).toMatch(
      /&\[data-dim\] > \.track,\s*&\[data-dim\] \.mark \{\s*opacity: var\(--ae-findings-feed-dim-opacity, 0\.6\);/
    );
    expect(css).toMatch(
      /&\[data-dim\] :is\(\.name, \.foundItem\) \{\s*color: var\(--ae-fg-muted\);/
    );
    expect(css).toMatch(/&\[data-dim\] > \.avatar \{\s*filter: grayscale\(1\);/);
    expect(css).not.toMatch(
      /\[data-dim\][^{]*(\.avatar|\.count|\.found|\.name|\.foundItem)[^{]*\{\s*opacity/
    );
  });

  it('puts the avatar on the feed background so hover and selection keep its initials at 4.5:1', () => {
    expect(css).toMatch(/& > \.avatar \{\s*background-color: var\(--ae-bg\);/);
  });
});
