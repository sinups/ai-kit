import {
  clampTimeSplitTicks,
  DEFAULT_TIME_SPLIT_LABELS,
  defaultFormatTimeSplitDuration,
  formatTimeSplitShare,
  getTimeSplitLabel,
  layoutTimeSplit,
  TIME_SPLIT_OTHER_ID,
} from './time-split';

const HOUR = 3_600_000;
const MINUTE = 60_000;

const WEEK = [
  { id: 'working', kind: 'working' as const, ms: 24 * HOUR + 35 * MINUTE },
  { id: 'tools', kind: 'tools' as const, ms: 6 * HOUR + 15 * MINUTE },
  { id: 'waiting', kind: 'waiting' as const, ms: 10 * HOUR + 41 * MINUTE },
  { id: 'idle', kind: 'idle' as const, ms: 3 * HOUR + 39 * MINUTE },
];

describe('layoutTimeSplit', () => {
  it('sums the total and gives every part its share and ticks', () => {
    const layout = layoutTimeSplit(WEEK);
    expect(layout.total).toBe(45 * HOUR + 10 * MINUTE);
    expect(layout.ticks).toBe(60);
    expect(layout.slices.map((slice) => slice.percent)).toEqual([54, 14, 24, 8]);
    expect(layout.slices.reduce((acc, slice) => acc + slice.ticks, 0)).toBe(60);
    expect(layout.slices.map((slice) => slice.start)).toEqual([
      0,
      layout.slices[0].ticks,
      layout.slices[0].ticks + layout.slices[1].ticks,
      60 - layout.slices[3].ticks,
    ]);
    expect(layout.slices.map((slice) => slice.tone)).toEqual(['1', '2', '3', '4']);
  });

  it('colors the standard parts by kind and the rest by position', () => {
    const subset = layoutTimeSplit([WEEK[0], WEEK[2], WEEK[3]]);
    expect(subset.slices.map((slice) => slice.tone)).toEqual(['1', '3', '4']);
    const reordered = layoutTimeSplit([WEEK[3], WEEK[0]]);
    expect(reordered.slices.map((slice) => slice.tone)).toEqual(['4', '1']);
    const mixed = layoutTimeSplit([WEEK[2], { id: 'own', ms: 1 }]);
    expect(mixed.slices.map((slice) => slice.tone)).toEqual(['1', '2']);
    const twice = layoutTimeSplit([WEEK[2], { ...WEEK[2], id: 'again' }]);
    expect(twice.slices.map((slice) => slice.tone)).toEqual(['1', '2']);
  });

  it('takes labels from the kind, then the label, then the id', () => {
    const layout = layoutTimeSplit([
      { id: 'a', kind: 'waiting', ms: 1 },
      { id: 'b', kind: 'waiting', label: 'Review', ms: 1 },
      { id: 'c', ms: 1 },
    ]);
    expect(layout.slices.map((slice) => slice.label)).toEqual(['Waiting on you', 'Review', 'c']);
    expect(
      getTimeSplitLabel(
        { id: 'x', kind: 'idle', ms: 0 },
        { ...DEFAULT_TIME_SPLIT_LABELS, idle: 'Ruhe' }
      )
    ).toBe('Ruhe');
  });

  it('keeps the shares at 100 and every part with time on at least one tick', () => {
    const layout = layoutTimeSplit([
      { id: 'a', ms: 1000 * HOUR },
      { id: 'b', ms: 1 },
      { id: 'c', ms: 0 },
    ]);
    expect(layout.slices.reduce((acc, slice) => acc + slice.percent, 0)).toBe(100);
    expect(layout.slices[1].ticks).toBe(1);
    expect(layout.slices[1].percent).toBe(0);
    expect(formatTimeSplitShare(layout.slices[1])).toBe('<1%');
    expect(layout.slices[2].ticks).toBe(0);
    expect(formatTimeSplitShare(layout.slices[2])).toBe('0%');
  });

  it('merges the parts past the three largest into Other at the end', () => {
    const layout = layoutTimeSplit([
      { id: 'a', ms: 5 },
      { id: 'b', ms: 50 },
      { id: 'c', ms: 1 },
      { id: 'd', ms: 30 },
      { id: 'e', ms: 20 },
      { id: 'f', ms: 2 },
    ]);
    expect(layout.slices.map((slice) => slice.id)).toEqual(['b', 'd', 'e', TIME_SPLIT_OTHER_ID]);
    const other = layout.slices[3];
    expect(other.label).toBe('Other (3)');
    expect(other.partIds).toEqual(['a', 'c', 'f']);
    expect(other.ms).toBe(8);
    expect(other.tone).toBe('other');
  });

  it('counts broken and negative time as nothing', () => {
    const layout = layoutTimeSplit([
      { id: 'a', ms: Number.NaN },
      { id: 'b', ms: -5 },
      { id: 'c', ms: Number.POSITIVE_INFINITY },
    ]);
    expect(layout.total).toBe(0);
    expect(layout.slices.every((slice) => slice.ticks === 0 && slice.percent === 0)).toBe(true);
  });

  it('keeps the number of ticks between 12 and 160', () => {
    expect(clampTimeSplitTicks(undefined)).toBe(60);
    expect(clampTimeSplitTicks(4)).toBe(12);
    expect(clampTimeSplitTicks(500)).toBe(160);
    expect(clampTimeSplitTicks(Number.NaN)).toBe(60);
    expect(layoutTimeSplit(WEEK, 24).slices.reduce((acc, slice) => acc + slice.ticks, 0)).toBe(24);
  });
});

describe('defaultFormatTimeSplitDuration', () => {
  it('reads hours and minutes up to 100 hours and days past them', () => {
    expect(defaultFormatTimeSplitDuration(45 * HOUR + 10 * MINUTE)).toBe('45h 10m');
    expect(defaultFormatTimeSplitDuration(99 * HOUR)).toBe('99h');
    expect(defaultFormatTimeSplitDuration(108 * HOUR)).toBe('4d 12h');
    expect(defaultFormatTimeSplitDuration(120 * HOUR)).toBe('5d');
    expect(defaultFormatTimeSplitDuration(-1)).toBe('0s');
  });
});
