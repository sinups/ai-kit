import { formatAwayDuration, formatSpend } from './chat-notices';

describe('ChatNotices/chat-notices', () => {
  it('formats away durations', () => {
    expect(formatAwayDuration(10_000)).toBe('1m');
    expect(formatAwayDuration(45 * 60_000)).toBe('45m');
    expect(formatAwayDuration(3.5 * 3_600_000)).toBe('3h');
    expect(formatAwayDuration(50 * 3_600_000)).toBe('2d');
  });

  it('rounds away durations down at the unit edges and guards bad input', () => {
    expect(formatAwayDuration(0)).toBe('1m');
    expect(formatAwayDuration(59 * 60_000 + 59_000)).toBe('59m');
    expect(formatAwayDuration(3_600_000)).toBe('1h');
    expect(formatAwayDuration(3 * 3_600_000 + 59 * 60_000)).toBe('3h');
    expect(formatAwayDuration(24 * 3_600_000 - 1)).toBe('23h');
    expect(formatAwayDuration(24 * 3_600_000)).toBe('1d');
    expect(formatAwayDuration(-5_000)).toBe('1m');
    expect(formatAwayDuration(Number.NaN)).toBe('1m');
    expect(formatAwayDuration(Number.POSITIVE_INFINITY)).toBe('1m');
  });

  it('formats away durations with the units it is given', () => {
    expect(formatAwayDuration(45 * 60_000, { minutes: ' мин' })).toBe('45 мин');
    expect(formatAwayDuration(3 * 3_600_000, { hours: ' h', days: ' d' })).toBe('3 h');
    expect(formatAwayDuration(50 * 3_600_000, { days: ' дн.' })).toBe('2 дн.');
  });

  it('formats spend in an explicit locale', () => {
    expect(formatSpend(5.2)).toBe('$5.20');
    expect(formatSpend(12, 'EUR', 'de')).toMatch(/^12,00\s€$/);
  });
});
