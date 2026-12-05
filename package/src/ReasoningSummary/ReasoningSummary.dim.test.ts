import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, 'ReasoningSummary.module.css'), 'utf8');

describe('ReasoningSummary dimmed rows', () => {
  it('dims the marks of an unrelated kind or model, never its text', () => {
    expect(css).toMatch(/&\[data-dim\] :is\(\.swatch, \.kindIcon\) \{\s*opacity: 0\.45;/);
    expect(css).toMatch(/&\[data-dim\] :is\(\.logo, \.effort\) \{\s*opacity: 0\.4;/);
    expect(css).toMatch(/&\[data-dim\] :is\(\.kindName, \.kindTime\) \{\s*color: var\(--ae-fg-muted\);/);
    expect(css).toMatch(/&\[data-dim\] :is\(\.modelName, \.modelTime\) \{\s*color: var\(--ae-fg-muted\);/);
    expect(css).not.toMatch(/(\.kind|\.model) \{[^}]*&\[data-dim\] \{\s*opacity/);
  });
});
