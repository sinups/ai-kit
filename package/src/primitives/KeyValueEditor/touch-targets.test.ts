import { readFileSync } from 'node:fs';
import { join } from 'node:path';

function coarseRules(css: string): string {
  const start = css.indexOf('@media (pointer: coarse) {');
  return start === -1 ? '' : css.slice(start, css.indexOf('\n}\n', start));
}

describe('touch areas of row actions', () => {
  it('KeyValueEditor spreads secret and Remove so their 40px areas do not overlap', () => {
    const css = readFileSync(join(__dirname, 'KeyValueEditor.module.css'), 'utf8');
    const tsx = readFileSync(join(__dirname, 'KeyValueEditor.tsx'), 'utf8');
    expect(coarseRules(css)).toMatch(/\.rowActions \{\s*gap: rem\(16px\);/);
    expect(tsx).toContain('className={classes.rowActions}');
  });

  it('InvalidSettingsNotice lets the Dismiss area reach past the alert edge', () => {
    const css = readFileSync(
      join(__dirname, '..', 'ValidationErrorsList', 'ValidationErrorsList.module.css'),
      'utf8'
    );
    expect(coarseRules(css)).toMatch(/\.notice\[data-variant\] \{\s*overflow: visible;/);
  });
});
