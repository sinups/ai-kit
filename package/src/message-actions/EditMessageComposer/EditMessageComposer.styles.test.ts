import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (file: string) => readFileSync(join(__dirname, '..', file), 'utf8');

describe('message-actions secondary buttons and hint styles', () => {
  const composer = read('EditMessageComposer/EditMessageComposer.module.css');
  const feedback = read('FeedbackForm/FeedbackForm.module.css');

  it('keeps size containment off the composer root so a shrink-to-fit parent keeps its width', () => {
    const rules = composer.match(/[^{}]+\{[^{}]*container-type[^{}]*\}/g) ?? [];
    expect(rules).toHaveLength(1);
    expect(rules[0]).toMatch(/^\s*\.keys\.keys \{/);
    expect(rules[0]).toMatch(/flex: 1 1 0;/);
  });

  it.each([
    ['EditMessageComposer', composer, 'edit-message-composer-cancel'],
    ['FeedbackForm', feedback, 'feedback-form-skip'],
  ])('%s raises its secondary button in Modern only through tokens', (_name, css, prefix) => {
    expect(css).toContain(`background-color: var(--ae-${prefix}-bg, var(--button-bg));`);
    expect(css).toContain(`box-shadow: var(--ae-${prefix}-shadow, none);`);
    const modern = css.slice(css.lastIndexOf(':global(.ae-look-modern) {'));
    expect(modern).toContain(`--ae-${prefix}-bg: var(--mantine-color-default);`);
    expect(modern).toContain(`--ae-${prefix}-shadow: var(--ae-control-surface-shadow);`);
  });
});
