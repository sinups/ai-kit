import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, 'ModelPicker.module.css'), 'utf8');

describe('ModelPicker rows away from the pointer', () => {
  it('dims the tile, check and meters and keeps the text at full contrast', () => {
    expect(css).toMatch(
      /\.list\[data-pointing\] \.option:not\(\[data-pointed\]\) :is\(\.optionTile, \.check, \.ratings\) \{\s*opacity: var\(--ae-model-picker-row-dim-opacity, 1\);/,
    );
    expect(css).not.toMatch(/\.option:not\(\[data-pointed\]\) \{\s*opacity/);
  });
});
