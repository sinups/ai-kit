import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const MODULES = {
  DiffView: '../tools/DiffView.module.css',
  DiffFileView: './DiffFileView/DiffFileView.module.css',
  SuggestionDiff: '../SuggestionDiff/SuggestionDiff.module.css',
};

function read(path: string) {
  return readFileSync(join(__dirname, path), 'utf8');
}

function modernRules(css: string) {
  const start = css.indexOf(':global(.ae-look-modern) {');
  return start === -1 ? '' : css.slice(start);
}

describe('diff palette', () => {
  it.each(Object.entries(MODULES))(
    '%s tints changes with the shared diff tokens in every look',
    (_, path) => {
      const css = read(path);
      const tints = css.match(/background-color: var\([^;]*--ae-diff-(added|removed)-[a-z]+/g);
      expect(tints).not.toBeNull();
      tints!.forEach((tint) =>
        expect(tint).toMatch(/var\(--ae-diff-(added|removed)-(bg|highlight)\)?$/)
      );
      expect(modernRules(css)).not.toMatch(/--ae-[a-z-]+-(added|removed)-(bg|mark|bg-active)\s*:/);
    }
  );

  it('keeps line numbers neutral in Modern for both line diffs', () => {
    expect(modernRules(read(MODULES.DiffView))).toMatch(
      /--ae-diff-view-number-color: var\(--ae-fg-muted\);/
    );
    expect(modernRules(read(MODULES.DiffFileView))).toMatch(
      /--ae-diff-file-view-number-color: var\(--ae-fg-muted\);/
    );
    expect(read(MODULES.DiffFileView)).toMatch(
      /td\.number\[data-type='add'\] \{\s*color: var\(--ae-diff-file-view-number-color, var\(--ae-diff-added-text\)\);/
    );
  });
});
