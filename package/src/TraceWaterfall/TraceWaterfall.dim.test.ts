import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, 'TraceWaterfall.module.css'), 'utf8');

describe('TraceWaterfall cancelled rows', () => {
  it('dims the icon and bar, and mutes the title instead of fading the label', () => {
    expect(css).toMatch(/&\[data-status='cancelled'\] :is\(\.icon, \.bar\) \{\s*opacity: 0\.6;/);
    expect(css).toMatch(/&\[data-status='cancelled'\] \.title \{\s*color: var\(--ae-fg-muted\);/);
    expect(css).not.toMatch(/\[data-status='cancelled'\][^{]*\.label[^{]*\{\s*opacity/);
  });
});
