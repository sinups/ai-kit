import type { ToolPart } from '../types';
import { getReportedDuration } from './use-elapsed';

/** Milliseconds since epoch of a number or a valid `Date`, `undefined` for anything else */
export function toTimestamp(value: unknown): number | undefined {
  const time = value instanceof Date ? value.getTime() : value;
  return typeof time === 'number' && Number.isFinite(time) ? time : undefined;
}

/**
 * Duration of a finished tool call in ms, in this order: `part.durationMs`, `part.finishedAt` minus
 * `part.startedAt` (numbers or dates), then the duration the output or the provider metadata
 * reports (`totalDurationMs`, `duration`, `duration_ms`, `callProviderMetadata.custom`);
 * `undefined` when the part reports none.
 */
export function getToolPartDuration(part: ToolPart): number | undefined {
  const { durationMs } = part;
  if (typeof durationMs === 'number' && Number.isFinite(durationMs) && durationMs >= 0) {
    return durationMs;
  }
  const start = toTimestamp(part.startedAt);
  const end = toTimestamp(part.finishedAt);
  if (start !== undefined && end !== undefined && end >= start) {
    return end - start;
  }
  return getReportedDuration(part);
}
