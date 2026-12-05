import type { ToolPart } from '../types';
import { resolveToolTitleLabels, toolRegistry } from './tool-registry';

function done(type: string, numFiles: number): ToolPart {
  return {
    type,
    toolCallId: `${type}-${numFiles}`,
    state: 'output-available',
    input: { pattern: 'x' },
    output: { numFiles, filenames: Array.from({ length: numFiles }, (_, i) => `f${i}.ts`) },
  };
}

describe('tools/tool-registry file counts', () => {
  it('counts one grepped or found file in the singular', () => {
    expect(toolRegistry['tool-Grep'].title(done('tool-Grep', 1))).toBe('Grepped 1 file');
    expect(toolRegistry['tool-Glob'].title(done('tool-Glob', 1))).toBe('Found 1 file');
  });

  it('keeps the plural for several files', () => {
    expect(toolRegistry['tool-Grep'].title(done('tool-Grep', 3))).toBe('Grepped 3 files');
    expect(toolRegistry['tool-Glob'].title(done('tool-Glob', 2))).toBe('Found 2 files');
  });

  it('uses an overridden plural for one file when the singular is not overridden', () => {
    const labels = resolveToolTitleLabels({ grepped: 'Найдено в {count} файлах' });
    expect(toolRegistry['tool-Grep'].title(done('tool-Grep', 1), labels)).toBe(
      'Найдено в 1 файлах'
    );
  });

  it('uses an overridden singular for one file', () => {
    const labels = resolveToolTitleLabels({
      foundFiles: 'Найдено файлов: {count}',
      foundOneFile: 'Найден {count} файл',
    });
    expect(toolRegistry['tool-Glob'].title(done('tool-Glob', 1), labels)).toBe('Найден 1 файл');
  });
});
