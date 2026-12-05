import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(__dirname, 'SettingsLayout.module.css'), 'utf8');
const modern = css.slice(css.indexOf(':global(.ae-look-modern) {'));

function token(name: string): string | undefined {
  return modern.match(new RegExp(`--ae-settings-layout-${name}: ([^;]+);`))?.[1];
}

describe('primitives/SettingsLayout section titles in Modern', () => {
  it('labels a section that shares the page at the row size, not as a second heading', () => {
    expect(token('section-title-font-size')).toBe('var(--ae-font-size-sm)');
    expect(token('section-title-line-height')).toBe('var(--ae-line-height-sm)');
  });

  it('keeps the 15/24 block title for a section that stands alone', () => {
    expect(token('lone-section-title-font-size')).toBe('rem(15px)');
    expect(token('lone-section-title-line-height')).toBe('rem(24px)');
    expect(css).toMatch(
      /\.section:not\(\.section ~ \.section\):not\(:has\(~ \.section\)\) \.sectionTitle/
    );
  });
});
