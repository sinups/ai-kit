import {
  clampTokenBudgetMaxRuns,
  fitTokenBudgetTip,
  layoutTokenBudget,
  tokenBudgetBarAt,
  tokenBudgetPercentile,
  type TokenBudgetRun,
} from './token-budget';

const MODELS = [
  { id: 'opus', name: 'Opus 5.5' },
  { id: 'gpt', name: 'GPT-5' },
];

function runs(tokens: number[], model = 'opus'): TokenBudgetRun[] {
  return tokens.map((value, index) => ({ id: String(index + 1), tokens: value, model }));
}

describe('layoutTokenBudget', () => {
  it('averages the runs shown and counts the runs over the limit', () => {
    const layout = layoutTokenBudget(runs([100, 200, 300, 400]), { limit: 250 });
    expect(layout.average).toBe(250);
    expect(layout.overCount).toBe(2);
    expect(layout.bars.map((bar) => bar.overBy)).toEqual([0, 0, 50, 150]);
  });

  it('leaves room above the 90th percentile and the limit so one outlier does not flatten the rest', () => {
    const tokens = [100, 110, 120, 130, 140, 150, 160, 170, 180, 2000];
    const layout = layoutTokenBudget(runs(tokens), { limit: 150 });
    expect(layout.ceiling).toBe(180 * 1.25);
    const outlier = layout.bars[9];
    expect(outlier.clipped).toBe(true);
    expect(outlier.height).toBe(1);
    expect(layout.bars[0].clipped).toBe(false);
  });

  it('puts the limit at 80% when it is above the usual runs', () => {
    const layout = layoutTokenBudget(runs([100, 120, 140]), { limit: 250 });
    expect(layout.limitHeight).toBeCloseTo(0.8);
    expect(layout.overCount).toBe(0);
  });

  it('splits an over-limit bar at the limit, as a share of its own height', () => {
    const layout = layoutTokenBudget(runs([200, 300]), { limit: 250 });
    const over = layout.bars[1];
    expect(over.over).toBe(true);
    expect(over.cut).toBeCloseTo(250 / 300);
    expect(layout.bars[0].cut).toBe(1);
  });

  it('draws no limit without a positive number', () => {
    const layout = layoutTokenBudget(runs([100, 300]), { limit: Number.NaN });
    expect(layout.limit).toBeNull();
    expect(layout.limitHeight).toBeNull();
    expect(layout.overCount).toBe(0);
    expect(layout.bars.every((bar) => !bar.over && bar.cut === 1)).toBe(true);
  });

  it('leaves out broken token counts and keeps only the latest runs', () => {
    const list: TokenBudgetRun[] = [
      { id: 'a', tokens: 10 },
      { id: 'b', tokens: Number.NaN },
      { id: 'c', tokens: -5 },
      { id: 'd', tokens: 20 },
      { id: 'e', tokens: 30 },
    ];
    const layout = layoutTokenBudget(list, { limit: 100, maxRuns: 2 });
    expect(layout.bars.map((bar) => bar.id)).toEqual(['d', 'e']);
    expect(layout.average).toBe(25);
  });

  it('colors runs by the position of their model and draws an unknown model in gray', () => {
    const list: TokenBudgetRun[] = [
      { id: '1', tokens: 10, model: 'gpt' },
      { id: '2', tokens: 10, model: 'opus' },
      { id: '3', tokens: 10, model: 'llama' },
      { id: '4', tokens: 10 },
    ];
    const layout = layoutTokenBudget(list, { limit: 100, models: MODELS });
    expect(layout.bars.map((bar) => bar.tone)).toEqual(['2', '1', 'unknown', 'unknown']);
    expect(layout.bars[0].modelName).toBe('GPT-5');
    expect(layout.bars[2].modelName).toBe('llama');
    expect(layout.bars[3].modelName).toBe('Unknown model');
    expect(layout.bars[0].label).toBe('Run 1');
  });

  it('builds the models from the runs when none are given', () => {
    const list: TokenBudgetRun[] = [
      { id: '1', tokens: 10, model: 'haiku' },
      { id: '2', tokens: 10, model: 'opus' },
      { id: '3', tokens: 10, model: 'haiku' },
    ];
    const layout = layoutTokenBudget(list, { limit: 100 });
    expect(layout.legend.map((key) => key.name)).toEqual(['haiku', 'opus']);
    expect(layout.bars.map((bar) => bar.tone)).toEqual(['1', '2', '1']);
  });

  it('keeps four keys in the legend and folds the rest into a count', () => {
    const models = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, name: id.toUpperCase() }));
    const layout = layoutTokenBudget(runs([10]), { limit: 100, models });
    expect(layout.legend.map((key) => key.id)).toEqual(['a', 'b', 'c']);
    expect(layout.moreModels).toBe(3);
    expect(
      layoutTokenBudget(runs([10]), { limit: 100, models: models.slice(0, 4) }).moreModels
    ).toBe(0);
    expect(layout.legend[0].tone).toBe('1');
  });

  it('starts the colors again after the fifth model and keeps a model color', () => {
    const models = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, index) => ({
      id,
      name: id,
      color: index === 0 ? 'tomato' : undefined,
    }));
    const list = models.map((model, index) => ({ id: String(index), tokens: 10, model: model.id }));
    const layout = layoutTokenBudget(list, { limit: 100, models });
    expect(layout.bars.map((bar) => bar.tone)).toEqual(['1', '2', '3', '4', '5', '1']);
    expect(layout.bars[0].color).toBe('tomato');
  });

  it('has nothing to show without runs', () => {
    const layout = layoutTokenBudget([], { limit: 100 });
    expect(layout.bars).toEqual([]);
    expect(layout.average).toBe(0);
    expect(layout.limitHeight).toBeCloseTo(0.8);
  });
});

describe('token budget helpers', () => {
  it('clamps the number of runs shown', () => {
    expect(clampTokenBudgetMaxRuns(undefined)).toBe(40);
    expect(clampTokenBudgetMaxRuns(0)).toBe(1);
    expect(clampTokenBudgetMaxRuns(1000)).toBe(200);
    expect(clampTokenBudgetMaxRuns(12.4)).toBe(12);
  });

  it('takes the nearest-rank percentile', () => {
    expect(tokenBudgetPercentile([], 0.9)).toBe(0);
    expect(tokenBudgetPercentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBe(9);
    expect(tokenBudgetPercentile([5], 0.9)).toBe(5);
  });

  it('finds the bar under a point of the plot', () => {
    expect(tokenBudgetBarAt(0, 0.5)).toBeNull();
    expect(tokenBudgetBarAt(4, 0)).toBe(0);
    expect(tokenBudgetBarAt(4, 0.3)).toBe(1);
    expect(tokenBudgetBarAt(4, 1)).toBe(3);
    expect(tokenBudgetBarAt(4, -0.2)).toBe(0);
  });

  it('keeps the tip of a picked run inside the chart', () => {
    const bounds = { left: 0, right: 280 };
    expect(fitTokenBudgetTip(40, 140, bounds, 'end')).toEqual({ side: 'end', shift: 0 });
    expect(fitTokenBudgetTip(240, 140, bounds, 'start')).toEqual({ side: 'start', shift: 0 });
    expect(fitTokenBudgetTip(200, 140, bounds, 'end')).toEqual({ side: 'start', shift: 0 });
    expect(fitTokenBudgetTip(135, 148, bounds, 'end')).toEqual({ side: 'end', shift: -13 });
    expect(fitTokenBudgetTip(150, 148, bounds, 'start')).toEqual({ side: 'start', shift: 8 });
    expect(fitTokenBudgetTip(100, 400, bounds, 'end')).toEqual({ side: 'end', shift: -110 });
  });
});
