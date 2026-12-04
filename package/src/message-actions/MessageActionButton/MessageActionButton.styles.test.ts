import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (file: string) => readFileSync(join(__dirname, '..', file), 'utf8');

describe('message-actions/MessageActionButton styles', () => {
  const button = read('MessageActionButton/MessageActionButton.module.css');
  const toolbar = read('MessageActions/MessageActions.module.css');

  it('turns the press transition off under reduced motion with the selector that set it', () => {
    expect(button).toMatch(/& > :not\(\[data-loading\]\) \{\s*transition: transform/);
    const reduced = button.slice(button.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(reduced).toMatch(/\.root > :not\(\[data-loading\]\) \{\s*transition: none;/);
  });

  it('grows the touch target past the inline size of the ActionIcon', () => {
    expect(button).toMatch(/@media \(pointer: coarse\) \{\s*--ai-size: rem\(40px\) !important;/);
    const step = toolbar.slice(toolbar.indexOf('.step {'));
    expect(step.slice(0, step.indexOf('\n}'))).toMatch(
      /@media \(pointer: coarse\) \{\s*--ai-size: rem\(40px\) !important;\s*height: rem\(40px\);/
    );
  });

  it('pops the thumb through the attribute the toolbar sets and stops it under reduced motion', () => {
    const thumb = toolbar.slice(toolbar.indexOf('.thumb {'));
    expect(thumb.slice(0, thumb.indexOf('\n}'))).toMatch(
      /&\[data-pop\] \{\s*animation: message-actions-pop 420ms var\(--ae-ease\);/
    );
    expect(toolbar).not.toMatch(/\[aria-pressed='true'\] > /);
    const reduced = toolbar.slice(toolbar.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(reduced).toMatch(/\.thumb\[data-pop\],[\s\S]*?animation: none;/);
    const send = toolbar.slice(toolbar.indexOf('.row .send {'));
    expect(send.slice(0, send.indexOf('\n}'))).not.toMatch(/transition/);
  });

  it('gives the reasons, Send and the close button a 40px target on touch screens', () => {
    const ruleOf = (selector: string) => {
      const start = toolbar.indexOf(`${selector} {`);
      return toolbar.slice(start, toolbar.indexOf('\n}', start));
    };
    expect(ruleOf('.panel .row .reason')).toMatch(
      /@media \(pointer: coarse\) \{\s*min-height: rem\(40px\);/
    );
    expect(ruleOf('.row .send')).toMatch(/@media \(pointer: coarse\) \{\s*height: rem\(40px\);/);
    expect(ruleOf('.panelHead .close')).toMatch(/width: max\(100%, rem\(40px\)\);/);
  });

  it('keeps the touch size over the size a look gives the button', () => {
    const sized = button.slice(button.indexOf('.root[data-variant] {'));
    expect(sized.slice(0, sized.indexOf('\n}'))).toMatch(
      /@media \(pointer: coarse\) \{\s*width: var\(--ai-size\);/
    );
  });
});
