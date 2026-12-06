import { formatAge } from './format-age';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('utils/format-age', () => {
  it('reads now under a minute and steps up to years', () => {
    expect(formatAge(59)).toBe('now');
    expect(formatAge(MINUTE)).toBe('1m');
    expect(formatAge(HOUR - 1)).toBe('59m');
    expect(formatAge(HOUR)).toBe('1h');
    expect(formatAge(DAY)).toBe('1d');
    expect(formatAge(7 * DAY)).toBe('1w');
    expect(formatAge(30 * DAY)).toBe('1mo');
    expect(formatAge(365 * DAY)).toBe('1y');
  });

  it('treats a future time as now and a non-number as empty', () => {
    expect(formatAge(-300)).toBe('now');
    expect(formatAge(Number.NaN)).toBe('');
    expect(formatAge(Number.POSITIVE_INFINITY)).toBe('');
  });

  it('keeps the largest given unit open-ended', () => {
    expect(formatAge(40 * DAY, { units: ['m', 'h', 'd'] })).toBe('40d');
  });

  it('takes the threshold, the now text and the joiner', () => {
    const options = {
      nowBelow: 5,
      now: 'just now',
      units: ['s', 'm'] as const,
      format: (value: number, unit: string) => `${value} ${unit}`,
    };
    expect(formatAge(4, options)).toBe('just now');
    expect(formatAge(5, options)).toBe('5 s');
    expect(formatAge(HOUR * 2, options)).toBe('120 m');
  });
});
