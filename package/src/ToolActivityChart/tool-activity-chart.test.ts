import {
  defaultFormatToolActivityChartValue,
  getToolActivityChartLabelStep,
  layoutToolActivityChart,
  toolActivityChartFromCalls,
} from './tool-activity-chart';

describe('layoutToolActivityChart', () => {
  it('sums the total and today and ignores bad counts', () => {
    const layout = layoutToolActivityChart(
      [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
      [
        { label: '1', counts: { a: 3, b: -2 } },
        { label: '2', counts: { a: Number.NaN, b: 4, c: 100 } },
      ]
    );
    expect(layout.total).toBe(7);
    expect(layout.today).toBe(4);
    expect(layout.peak).toEqual({ a: 3, b: 4 });
    expect(layout.dots.map((dot) => dot.count)).toEqual([3, 0, 0, 4]);
    expect(layout.dots[1].strength).toBe(0);
    expect(layout.dots[0].strength).toBe(1);
  });

  it('keys days by id, then label', () => {
    const layout = layoutToolActivityChart(
      [{ id: 'a', name: 'A' }],
      [
        { id: 'x', label: 'Mon', counts: {} },
        { label: 'Tue', counts: {} },
      ]
    );
    expect(layout.dayIds).toEqual(['x', 'Tue']);
  });
});

describe('getToolActivityChartLabelStep', () => {
  const days = (n: number, label = '12') =>
    Array.from({ length: n }, () => ({ label, counts: {} }));
  it('labels about four short days and three long ones', () => {
    expect(getToolActivityChartLabelStep(days(14))).toBe(4);
    expect(getToolActivityChartLabelStep(days(7))).toBe(2);
    expect(getToolActivityChartLabelStep(days(3))).toBe(1);
    expect(getToolActivityChartLabelStep(days(21, 'Tuesday'))).toBe(7);
  });
});

describe('defaultFormatToolActivityChartValue', () => {
  it('groups below ten thousand and shortens above', () => {
    expect(defaultFormatToolActivityChartValue(1794)).toBe('1,794');
    expect(defaultFormatToolActivityChartValue(12_400)).toBe('12.4k');
    expect(defaultFormatToolActivityChartValue(1_290_000)).toBe('1.3M');
    expect(defaultFormatToolActivityChartValue(-3)).toBe('0');
  });
});

describe('toolActivityChartFromCalls', () => {
  const now = new Date(2026, 10, 26, 15, 0);
  it('counts calls per local day, busiest tool first, and drops calls outside the window', () => {
    const { tools, days } = toolActivityChartFromCalls(
      [
        { toolName: 'Read', at: new Date(2026, 10, 26, 9) },
        { toolName: 'Read', at: new Date(2026, 10, 25, 23, 30) },
        { toolName: 'Bash', at: new Date(2026, 10, 26, 10), count: 5 },
        { toolName: 'Bash', at: new Date(2026, 10, 10) },
        { toolName: 'Bash', at: new Date(2026, 10, 27, 1) },
        { toolName: 'Grep', at: 'not a date' },
      ],
      { days: 3, now }
    );
    expect(tools).toEqual([
      { id: 'Bash', name: 'Bash' },
      { id: 'Read', name: 'Read' },
    ]);
    expect(days.map((day) => day.label)).toEqual(['24', '25', '26']);
    expect(days[2]).toMatchObject({ id: '2026-11-26', title: 'Thu, Nov 26' });
    expect(days.map((day) => day.counts)).toEqual([{}, { Read: 1 }, { Read: 1, Bash: 5 }]);
  });

  it('keeps the tools you pass, in your order', () => {
    const tools = [{ id: 'Grep', name: 'Search', color: 'red' }];
    expect(toolActivityChartFromCalls([], { now, tools }).tools).toBe(tools);
    expect(toolActivityChartFromCalls([], { now }).days).toHaveLength(14);
  });
});
