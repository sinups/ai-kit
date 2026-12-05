import {
  categoryTones,
  countFilled,
  estimateTokens,
  fillPrompt,
  matchesQuery,
  parsePrompt,
  promptVariables,
  templateValues,
} from './prompt-library';
import { PROMPT_TEMPLATES } from './fixtures';

describe('prompt-library', () => {
  it('splits a body into text and variables and marks repeats', () => {
    expect(parsePrompt('Hi {name}, {name} and {other-1}!')).toEqual([
      { type: 'text', text: 'Hi ' },
      { type: 'variable', name: 'name', first: true },
      { type: 'text', text: ', ' },
      { type: 'variable', name: 'name', first: false },
      { type: 'text', text: ' and ' },
      { type: 'variable', name: 'other-1', first: true },
      { type: 'text', text: '!' },
    ]);
  });

  it('keeps braces that do not hold a variable name as text', () => {
    expect(parsePrompt('Use { json } and {}')).toEqual([
      { type: 'text', text: 'Use { json } and {}' },
    ]);
  });

  it('lists every variable once in order', () => {
    expect(promptVariables('{a} {b} {a} {c_d}')).toEqual(['a', 'b', 'c_d']);
  });

  it('starts from defaults and prefers typed values', () => {
    const release = PROMPT_TEMPLATES[1];
    expect(templateValues(release, undefined)).toEqual({
      product: '',
      version: '',
      audience: '',
      tone: 'friendly',
    });
    expect(templateValues(release, { product: 'Atlas', tone: '' })).toMatchObject({
      product: 'Atlas',
      tone: '',
    });
  });

  it('counts filled values and ignores blanks', () => {
    expect(countFilled({ a: 'x', b: '  ', c: '' })).toEqual({ filled: 1, total: 3 });
    expect(countFilled({})).toEqual({ filled: 0, total: 0 });
  });

  it('assembles the prompt and leaves missing variables in braces', () => {
    expect(fillPrompt('For {who} about {what}, {who}.', { who: ' Ana ', what: '' })).toBe(
      'For Ana about {what}, Ana.'
    );
  });

  it('estimates about four characters per token', () => {
    expect(estimateTokens('')).toBe(0);
    expect(estimateTokens('abcd')).toBe(1);
    expect(estimateTokens('abcde')).toBe(2);
  });

  it('matches the title, the category and the body without case', () => {
    expect(matchesQuery(PROMPT_TEMPLATES[0], 'MEETING')).toBe(true);
    expect(matchesQuery(PROMPT_TEMPLATES[0], 'notes')).toBe(true);
    expect(matchesQuery(PROMPT_TEMPLATES[0], 'decisions')).toBe(true);
    expect(matchesQuery(PROMPT_TEMPLATES[0], 'invoice')).toBe(false);
    expect(matchesQuery(PROMPT_TEMPLATES[0], '  ')).toBe(true);
  });

  it('gives each category a tone in order and keeps an explicit one', () => {
    const tones = categoryTones(PROMPT_TEMPLATES);
    expect([...tones.entries()]).toEqual([
      ['Notes', 'blue'],
      ['Product', 'violet'],
      ['Debug', 'red'],
    ]);
  });
});
