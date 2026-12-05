import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SOURCE = join(__dirname, '..');
const TEXT_CLASS =
  /\.(label|title|name|text|detail|count|description|meta|caption|value|hint|subtitle|summary|message)\b/;
const EXEMPT = /disabled/;

function modules(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return modules(path);
    return entry.endsWith('.module.css') ? [path] : [];
  });
}

function fadedText(css: string): string[] {
  const found: string[] = [];
  for (const block of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const selector = block[1].trim().replace(/\s+/g, ' ');
    if (!TEXT_CLASS.test(selector) || EXEMPT.test(selector)) continue;
    for (const declaration of block[2].matchAll(/(?:^|[;\s])opacity:\s*([^;]+);/g)) {
      const values = [...declaration[1].matchAll(/(?:^|[\s,(])(0?\.\d+)\b/g)].map((match) =>
        parseFloat(match[1]),
      );
      if (values.some((value) => value > 0 && value < 1)) {
        found.push(`${selector} -> opacity: ${declaration[1].trim()}`);
      }
    }
  }
  return found;
}

describe('text faded with opacity', () => {
  it('catches a label faded below full opacity', () => {
    expect(
      fadedText("&[data-status='cancelled'] :is(.label, .icon) {\n  opacity: 0.6;\n}"),
    ).toHaveLength(1);
    expect(fadedText('.row .title { opacity: var(--ae-x-dim, 0.5); }')).toHaveLength(1);
    expect(fadedText('.icon { opacity: 0.6; }')).toEqual([]);
    expect(fadedText('.label[data-disabled] { opacity: 0.5; }')).toEqual([]);
  });

  it('mutes text with a colour that keeps contrast instead of opacity in every module', () => {
    const offenders = modules(SOURCE).flatMap((file) =>
      fadedText(readFileSync(file, 'utf8')).map((hit) => `${relative(SOURCE, file)}: ${hit}`),
    );
    expect(offenders).toEqual([]);
  });
});
