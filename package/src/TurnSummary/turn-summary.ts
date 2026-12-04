import { formatDuration, type DurationUnits } from '../utils/format-elapsed';
import { formatTokens } from '../utils/format-tokens';

export type TurnSummaryLabels = {
  worked: (duration: string) => string;
  tokens: (used: string, budget?: string) => string;
  backgroundTasks: (count: number) => string;
};

export const DEFAULT_TURN_SUMMARY_LABELS: TurnSummaryLabels = {
  worked: (duration) => `Took ${duration}`,
  tokens: (used, budget) => (budget ? `${used} / ${budget}` : `${used} tokens`),
  backgroundTasks: (count) => `${count} ${count === 1 ? 'task' : 'tasks'} left running`,
};

export type TurnSummarySegment = {
  kind: 'worked' | 'tokens' | 'backgroundTasks';
  text: string;
  value?: string;
};

type TurnSummaryData = {
  durationMs: number;
  tokens?: number;
  tokenBudget?: number;
  backgroundTasks?: number;
};

const isPositive = (value: number | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

export function getTurnSummaryParts(
  summary: TurnSummaryData,
  labels: TurnSummaryLabels = DEFAULT_TURN_SUMMARY_LABELS,
  units?: Partial<DurationUnits>
): TurnSummarySegment[] {
  const parts: TurnSummarySegment[] = [];
  const duration = formatDuration(summary.durationMs, units);
  if (duration) {
    parts.push({ kind: 'worked', text: labels.worked(duration), value: duration });
  }
  if (typeof summary.tokens === 'number' && Number.isFinite(summary.tokens)) {
    parts.push({
      kind: 'tokens',
      text: labels.tokens(
        formatTokens(Math.max(0, summary.tokens)),
        isPositive(summary.tokenBudget) ? formatTokens(summary.tokenBudget) : undefined
      ),
    });
  }
  if (isPositive(summary.backgroundTasks)) {
    const count = Math.floor(summary.backgroundTasks);
    if (count > 0) {
      parts.push({ kind: 'backgroundTasks', text: labels.backgroundTasks(count) });
    }
  }
  return parts;
}

export function getTurnSummarySegments(
  summary: TurnSummaryData,
  labels: TurnSummaryLabels = DEFAULT_TURN_SUMMARY_LABELS,
  units?: Partial<DurationUnits>
): string[] {
  return getTurnSummaryParts(summary, labels, units).map((part) => part.text);
}
