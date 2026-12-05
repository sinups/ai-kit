import type { ModelOption } from '../types';

export interface TokenBudgetRun {
  /** Stable id; keeps the bar in place as new runs come in and names the run in `activeRun` */
  id: string;
  /** Tokens the run took; a negative or non-finite value leaves the run out */
  tokens: number;
  /** Id of the model that ran it, one of `models`; a run without a known model is drawn in gray */
  model?: string;
  /** Name of the run in the tip, `labels.run(id)` by default */
  label?: string;
}

/** A model of the legend; a `ModelOption` fits as it is */
export type TokenBudgetModel = Pick<ModelOption, 'id' | 'name'> & {
  /** Any CSS color of the model's bars and key; by default the color of its position, 1–5 */
  color?: string;
};

export interface TokenBudgetLabels {
  title: string;
  open: string;
  perRun: string;
  limit: string;
  over: (count: number) => string;
  within: string;
  chart: (runs: number, over: number) => string;
  run: (id: string) => string;
  tokens: string;
  overBy: string;
  unknownModel: string;
  moreModels: (count: number) => string;
  loading: string;
  empty: string;
  emptyDescription: string;
}

export const DEFAULT_TOKEN_BUDGET_LABELS: TokenBudgetLabels = {
  title: 'Token budget',
  open: 'Open',
  perRun: 'avg / run',
  limit: 'Limit',
  over: (count) => `${count} over budget`,
  within: 'Within budget',
  chart: (runs, over) =>
    `Tokens per run, ${runs} ${runs === 1 ? 'run' : 'runs'}, ${over} over the limit – arrow keys show each one`,
  run: (id) => `Run ${id}`,
  tokens: 'Tokens',
  overBy: 'Over by',
  unknownModel: 'Unknown model',
  moreModels: (count) => `+${count} more`,
  loading: 'Loading token use',
  empty: 'No runs yet',
  emptyDescription: 'Token use shows up here once the agent finishes a run.',
};

export const TOKEN_BUDGET_DEFAULT_MAX_RUNS = 40;
export const TOKEN_BUDGET_MAX_RUNS = 200;
export const TOKEN_BUDGET_TONES = 5;
export const TOKEN_BUDGET_LEGEND_KEYS = 4;
/** Room the scale leaves above the 90th percentile and the limit: the limit sits at 80% of the height */
export const TOKEN_BUDGET_HEADROOM = 1.25;

export type TokenBudgetTone = '1' | '2' | '3' | '4' | '5' | 'unknown';

export interface TokenBudgetBar {
  id: string;
  run: TokenBudgetRun;
  label: string;
  tokens: number;
  modelId?: string;
  modelName: string;
  tone: TokenBudgetTone;
  color?: string;
  /** Height of the bar as a share of the scale, 0–1 */
  height: number;
  /** Share of the bar's own height below the limit, 0–1; 1 when the run stayed under it */
  cut: number;
  over: boolean;
  /** Tokens above the limit, 0 when the run stayed under it */
  overBy: number;
  /** The run is past the top of the scale and drawn cut off */
  clipped: boolean;
}

export interface TokenBudgetLegendKey {
  id: string;
  name: string;
  tone: TokenBudgetTone;
  color?: string;
}

export interface TokenBudgetLayout {
  bars: TokenBudgetBar[];
  /** Mean tokens of the runs shown, rounded */
  average: number;
  overCount: number;
  /** The limit when it is a positive number, otherwise `null` */
  limit: number | null;
  /** Tokens at the top of the scale */
  ceiling: number;
  /** Height of the limit as a share of the scale, 0–1, or `null` without a limit */
  limitHeight: number | null;
  legend: TokenBudgetLegendKey[];
  /** Models left out of the legend past `TOKEN_BUDGET_LEGEND_KEYS` */
  moreModels: number;
}

export interface TokenBudgetLayoutOptions {
  limit?: number;
  models?: TokenBudgetModel[];
  maxRuns?: number;
  labels?: TokenBudgetLabels;
}

export function clampTokenBudgetMaxRuns(maxRuns: number | undefined) {
  if (maxRuns === undefined || !Number.isFinite(maxRuns)) {
    return TOKEN_BUDGET_DEFAULT_MAX_RUNS;
  }
  return Math.min(TOKEN_BUDGET_MAX_RUNS, Math.max(1, Math.round(maxRuns)));
}

function isValidTokens(tokens: number) {
  return Number.isFinite(tokens) && tokens >= 0;
}

export function tokenBudgetPercentile(sorted: number[], share: number) {
  if (sorted.length === 0) {
    return 0;
  }
  const rank = Math.min(sorted.length, Math.max(1, Math.ceil(share * sorted.length)));
  return sorted[rank - 1];
}

function listModels(runs: TokenBudgetRun[], models: TokenBudgetModel[] | undefined) {
  if (models) {
    return models;
  }
  const seen = new Set<string>();
  const list: TokenBudgetModel[] = [];
  runs.forEach((run) => {
    if (run.model !== undefined && !seen.has(run.model)) {
      seen.add(run.model);
      list.push({ id: run.model, name: run.model });
    }
  });
  return list;
}

/** Lays out the latest runs against the limit: the scale leaves room above the 90th percentile and the limit, so one outlier does not flatten the rest */
export function layoutTokenBudget(
  runs: TokenBudgetRun[],
  { limit, models, maxRuns, labels = DEFAULT_TOKEN_BUDGET_LABELS }: TokenBudgetLayoutOptions = {}
): TokenBudgetLayout {
  const shown = runs
    .filter((run) => isValidTokens(run.tokens))
    .slice(-clampTokenBudgetMaxRuns(maxRuns));
  const modelList = listModels(shown, models);
  const toneOf = new Map<string, { tone: TokenBudgetTone; model: TokenBudgetModel }>();
  modelList.forEach((model, index) => {
    if (!toneOf.has(model.id)) {
      toneOf.set(model.id, {
        tone: String((index % TOKEN_BUDGET_TONES) + 1) as TokenBudgetTone,
        model,
      });
    }
  });
  const safeLimit = limit !== undefined && Number.isFinite(limit) && limit > 0 ? limit : null;
  const sorted = shown.map((run) => run.tokens).sort((a, b) => a - b);
  const top = Math.max(tokenBudgetPercentile(sorted, 0.9), safeLimit ?? 0);
  const ceiling = top > 0 ? top * TOKEN_BUDGET_HEADROOM : 1;
  const limitHeight = safeLimit === null ? null : Math.min(1, safeLimit / ceiling);
  const bars = shown.map((run): TokenBudgetBar => {
    const known = run.model !== undefined ? toneOf.get(run.model) : undefined;
    const height = Math.min(1, run.tokens / ceiling);
    const over = safeLimit !== null && run.tokens > safeLimit;
    return {
      id: run.id,
      run,
      label: run.label ?? labels.run(run.id),
      tokens: run.tokens,
      modelId: run.model,
      modelName: known ? known.model.name : (run.model ?? labels.unknownModel),
      tone: known ? known.tone : 'unknown',
      color: known?.model.color,
      height,
      cut: over && limitHeight !== null && height > 0 ? Math.min(1, limitHeight / height) : 1,
      over,
      overBy: over && safeLimit !== null ? run.tokens - safeLimit : 0,
      clipped: run.tokens > ceiling,
    };
  });
  const keys = modelList.map((model) => ({
    id: model.id,
    name: model.name,
    tone: toneOf.get(model.id)?.tone ?? 'unknown',
    color: model.color,
  }));
  const fits = keys.length <= TOKEN_BUDGET_LEGEND_KEYS;
  const legend = fits ? keys : keys.slice(0, TOKEN_BUDGET_LEGEND_KEYS - 1);
  const total = shown.reduce((sum, run) => sum + run.tokens, 0);
  return {
    bars,
    average: shown.length > 0 ? Math.round(total / shown.length) : 0,
    overCount: bars.filter((bar) => bar.over).length,
    limit: safeLimit,
    ceiling,
    limitHeight,
    legend,
    moreModels: keys.length - legend.length,
  };
}

export function tokenBudgetBarAt(count: number, share: number) {
  if (count <= 0) {
    return null;
  }
  return Math.min(count - 1, Math.max(0, Math.floor(share * count)));
}

export const TOKEN_BUDGET_TIP_GAP_PX = 10;

export type TokenBudgetTipSide = 'start' | 'end';

export function fitTokenBudgetTip(
  x: number,
  width: number,
  bounds: { left: number; right: number },
  preferred: TokenBudgetTipSide
): { side: TokenBudgetTipSide; shift: number } {
  const fitsEnd = x + TOKEN_BUDGET_TIP_GAP_PX + width <= bounds.right;
  const fitsStart = x - TOKEN_BUDGET_TIP_GAP_PX - width >= bounds.left;
  let side = preferred;
  if (preferred === 'end' ? !fitsEnd : !fitsStart) {
    if (preferred === 'end' ? fitsStart : fitsEnd) {
      side = preferred === 'end' ? 'start' : 'end';
    } else {
      side = bounds.right - x >= x - bounds.left ? 'end' : 'start';
    }
  }
  const left = side === 'end' ? x + TOKEN_BUDGET_TIP_GAP_PX : x - TOKEN_BUDGET_TIP_GAP_PX - width;
  let shift = 0;
  if (left + width > bounds.right) {
    shift = bounds.right - (left + width);
  }
  if (left + shift < bounds.left) {
    shift = bounds.left - left;
  }
  return { side, shift: Math.round(shift) };
}
