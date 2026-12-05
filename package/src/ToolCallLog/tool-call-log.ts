import type React from 'react';
import type { MantineColor } from '@mantine/core';
import type { JsonSchema } from '../primitives/SchemaView/schema';
import type { ToolPart } from '../types';
import { formatTokens, roundCompact } from '../utils/format-tokens';
import { formatBytes } from '../utils/shell-output';
import { DEFAULT_DURATION_UNITS, type DurationUnits } from '../utils/format-elapsed';

/** `llm` for a model completion, `tool` for a tool invocation */
export type ToolCallLogKind = 'llm' | 'tool';

/** State of a call, the same words as `StatusMark` */
export type ToolCallLogStatus = 'queued' | 'running' | 'success' | 'error';

/** Chip filter of the log */
export type ToolCallLogFilter = 'all' | 'llm' | 'tool' | 'error' | 'retry';

/** Column the rows are sorted by; `start` is the Waterfall column */
export type ToolCallLogSortColumn = 'start' | 'name' | 'agent' | 'size' | 'time';

export interface ToolCallLogSort {
  column: ToolCallLogSortColumn;
  direction: 'asc' | 'desc';
}

/** Tab of the details of the open call */
export type ToolCallLogTab = 'request' | 'response' | 'timing' | 'retries';

/** Earlier attempt of a call that was retried */
export interface ToolCallLogAttempt {
  /** Start in ms from the start of the run */
  start: number;
  /** How long the attempt took, in ms */
  duration: number;
  /** HTTP status or exit code of the attempt */
  code?: string | number;
  /** Short human sentence about what went wrong */
  error?: string;
}

/** Agent that made calls; the same fields `AgentAvatar` reads */
export interface ToolCallLogAgent {
  /** Id that calls point to with `agentId` */
  id: string;
  /** Slug of the agent */
  name: string;
  /** Human readable name, `name` is shown when omitted */
  displayName?: string;
  /** Colour of the agent avatar */
  color?: MantineColor;
  /** Emoji or short text shown in the avatar instead of initials */
  icon?: string;
}

/** One LLM completion or tool invocation of a run */
export interface ToolCallLogCall {
  /** Stable id */
  id: string;
  /** The model for LLM calls, the full tool name for tool calls, for example `github.search_code` */
  name: string;
  /** What the call was for, shown after the name */
  detail?: string;
  kind: ToolCallLogKind;
  status: ToolCallLogStatus;
  /** Id of the agent in `agents` that made the call */
  agentId?: string;
  /** Start in ms from the start of the run */
  start: number;
  /** End in ms from the start of the run; leave it out while the call runs */
  end?: number;
  /** Queued ms and the wait for the first token; the rest is streaming or tool execution */
  phases?: { queued?: number; waiting?: number };
  /** Prompt tokens of an LLM call */
  tokensIn?: number;
  /** Completion tokens of an LLM call */
  tokensOut?: number;
  /** Size of the response of a tool call in bytes */
  bytes?: number;
  /** HTTP status or exit code */
  code?: string | number;
  /** Logo of the model or the tool, an SVG node of about 14px */
  icon?: React.ReactNode;
  /** Request body: an object or a string; JSON strings are pretty-printed */
  request?: unknown;
  /** Response body: an object or a string; JSON strings are pretty-printed */
  response?: unknown;
  /** JSON Schema of the tool input; the request is then shown against it */
  requestSchema?: JsonSchema;
  /** Short human sentence about what went wrong */
  error?: string;
  /** Earlier attempts, oldest first */
  retries?: ToolCallLogAttempt[];
}

export interface ToolCallLogLabels {
  title: string;
  filters: string;
  all: string;
  llm: string;
  tools: string;
  errors: string;
  retries: string;
  search: string;
  clearSearch: string;
  name: string;
  agent: string;
  size: string;
  time: string;
  waterfall: string;
  sortBy: (column: string) => string;
  empty: string;
  emptyDescription: string;
  noMatch: string;
  clearFilters: string;
  loading: string;
  llmCall: string;
  toolCall: string;
  by: (kind: string, agent: string) => string;
  queued: string;
  running: string;
  success: string;
  error: string;
  close: string;
  request: string;
  response: string;
  timing: string;
  noRequest: string;
  noResponse: string;
  waitingResponse: string;
  startedAt: (offset: string) => string;
  queuedPhase: string;
  waitingPhase: string;
  streamingPhase: string;
  executingPhase: string;
  total: string;
  noRetries: string;
  attempt: (index: number) => string;
  retriedTimes: (count: number) => string;
  calls: (shown: number, total: number) => string;
  failed: (count: number) => string;
  tokens: (value: string) => string;
  duration: string;
  live: string;
  tokensUnit: string;
  units: DurationUnits;
}

export const DEFAULT_TOOL_CALL_LOG_LABELS: ToolCallLogLabels = {
  title: 'Calls',
  filters: 'Filter calls by kind',
  all: 'All',
  llm: 'LLM',
  tools: 'Tools',
  errors: 'Errors',
  retries: 'Retries',
  search: 'Filter calls',
  clearSearch: 'Clear the filter',
  name: 'Name',
  agent: 'Agent',
  size: 'Size',
  time: 'Time',
  waterfall: 'Waterfall',
  sortBy: (column) => `Sort by ${column}`,
  empty: 'No calls yet',
  emptyDescription: 'Model and tool calls of the run will appear here',
  noMatch: 'No calls match',
  clearFilters: 'Clear filters',
  loading: 'Loading calls',
  llmCall: 'LLM call',
  toolCall: 'Tool call',
  by: (kind, agent) => `${kind} by ${agent}`,
  queued: 'Queued',
  running: 'Running',
  success: 'Done',
  error: 'Failed',
  close: 'Close details',
  request: 'Request',
  response: 'Response',
  timing: 'Timing',
  noRequest: 'No request body',
  noResponse: 'No response body',
  waitingResponse: 'Waiting for the response',
  startedAt: (offset) => `Started at +${offset} into the run`,
  queuedPhase: 'Queued',
  waitingPhase: 'Waiting',
  streamingPhase: 'Streaming',
  executingPhase: 'Tool exec',
  total: 'Total',
  noRetries: 'No retries – it went through on the first try',
  attempt: (index) => `Attempt ${index}`,
  retriedTimes: (count) => `Retried ${count === 1 ? 'once' : `${count} times`}`,
  calls: (shown, total) =>
    shown === total ? `${total} ${total === 1 ? 'call' : 'calls'}` : `${shown}/${total} calls`,
  failed: (count) => `${count} failed`,
  tokens: (value) => `${value} tokens`,
  duration: 'Run time',
  live: 'Live',
  tokensUnit: 'tok',
  units: DEFAULT_DURATION_UNITS,
};

export const DEFAULT_TOOL_CALL_LOG_SORT: ToolCallLogSort = { column: 'start', direction: 'asc' };

export function isFinished(call: ToolCallLogCall) {
  return call.status === 'success' || call.status === 'error';
}

export function callEnd(call: ToolCallLogCall, now: number) {
  if (typeof call.end === 'number' && Number.isFinite(call.end)) {
    return Math.max(call.start, call.end);
  }
  return Math.max(call.start, now);
}

export function callDuration(call: ToolCallLogCall, now: number) {
  return callEnd(call, now) - call.start;
}

export function callTokens(call: ToolCallLogCall) {
  return (call.tokensIn ?? 0) + (call.tokensOut ?? 0);
}

export function hasSize(call: ToolCallLogCall) {
  return call.kind === 'llm'
    ? call.tokensIn !== undefined || call.tokensOut !== undefined
    : call.bytes !== undefined;
}

export function sizeValue(call: ToolCallLogCall) {
  if (!hasSize(call)) {
    return -1;
  }
  return call.kind === 'llm' ? callTokens(call) : (call.bytes ?? 0);
}

export function retryCount(call: ToolCallLogCall) {
  return call.retries?.length ?? 0;
}

export function matchesFilter(call: ToolCallLogCall, filter: ToolCallLogFilter) {
  switch (filter) {
    case 'llm':
      return call.kind === 'llm';
    case 'tool':
      return call.kind === 'tool';
    case 'error':
      return call.status === 'error';
    case 'retry':
      return retryCount(call) > 0;
    default:
      return true;
  }
}

export function matchesQuery(call: ToolCallLogCall, query: string, agentName?: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return [call.name, call.detail, agentName, call.code === undefined ? '' : String(call.code)]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(needle));
}

export function countByFilter(calls: ToolCallLogCall[]): Record<ToolCallLogFilter, number> {
  const counts: Record<ToolCallLogFilter, number> = { all: 0, llm: 0, tool: 0, error: 0, retry: 0 };
  for (const call of calls) {
    counts.all += 1;
    counts[call.kind] += 1;
    if (call.status === 'error') {
      counts.error += 1;
    }
    if (retryCount(call) > 0) {
      counts.retry += 1;
    }
  }
  return counts;
}

export function sortCalls(
  calls: ToolCallLogCall[],
  sort: ToolCallLogSort,
  now: number,
  agentName: (call: ToolCallLogCall) => string
) {
  const sign = sort.direction === 'asc' ? 1 : -1;
  const value = (call: ToolCallLogCall): number | string => {
    switch (sort.column) {
      case 'name':
        return call.name.toLowerCase();
      case 'agent':
        return agentName(call).toLowerCase();
      case 'size':
        return sizeValue(call);
      case 'time':
        return callDuration(call, now);
      default:
        return call.start;
    }
  };
  return calls
    .map((call, index) => ({ call, index, key: value(call) }))
    .sort((a, b) => {
      if (a.key < b.key) {
        return -sign;
      }
      if (a.key > b.key) {
        return sign;
      }
      return a.call.start - b.call.start || a.index - b.index;
    })
    .map((entry) => entry.call);
}

export function runSpan(calls: ToolCallLogCall[], now: number) {
  let end = 0;
  for (const call of calls) {
    end = Math.max(end, callEnd(call, now));
    for (const attempt of call.retries ?? []) {
      end = Math.max(end, attempt.start + attempt.duration);
    }
  }
  return Math.max(end, now, 1);
}

export function latestKnownTime(calls: ToolCallLogCall[]) {
  let latest = 0;
  for (const call of calls) {
    latest = Math.max(latest, call.end ?? call.start, call.start);
  }
  return latest;
}

export function formatCallTime(ms: number, units: DurationUnits = DEFAULT_DURATION_UNITS) {
  if (!Number.isFinite(ms)) {
    return '';
  }
  const safe = Math.max(0, ms);
  if (safe < 1000) {
    return `${Math.round(safe)}${units.milliseconds}`;
  }
  if (safe < 10_000) {
    return `${(Math.floor(safe / 100) / 10).toFixed(1)}${units.seconds}`;
  }
  if (safe < 60_000) {
    return `${Math.floor(safe / 1000)}${units.seconds}`;
  }
  const totalSeconds = Math.floor(safe / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}${units.hours} ${String(minutes).padStart(2, '0')}${units.minutes}`;
  }
  return `${minutes}${units.minutes} ${String(seconds).padStart(2, '0')}${units.seconds}`;
}

export function formatTick(ms: number, units: DurationUnits = DEFAULT_DURATION_UNITS) {
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) {
    return `${rest}${units.seconds}`;
  }
  return rest === 0
    ? `${minutes}${units.minutes}`
    : `${minutes}${units.minutes} ${rest}${units.seconds}`;
}

const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600].map((s) => s * 1000);

export function getTicks(span: number, maxTicks = 5) {
  const step = TICK_STEPS.find((candidate) => span / candidate <= maxTicks) ?? TICK_STEPS.at(-1)!;
  const ticks: number[] = [];
  for (let at = step; at < span; at += step) {
    ticks.push(at);
  }
  return ticks;
}

export function formatSize(call: ToolCallLogCall, tokensUnit: string) {
  if (!hasSize(call)) {
    return null;
  }
  if (call.kind === 'llm') {
    return { amount: formatTokens(callTokens(call)), unit: tokensUnit };
  }
  const [amount, unit] = formatBytes(call.bytes ?? 0).split(' ');
  return { amount, unit };
}

export function formatTokenTotal(value: number) {
  if (value < 1000) {
    return String(Math.max(0, Math.round(value)));
  }
  if (value < 1_000_000) {
    return `${roundCompact(value / 1000)}k`;
  }
  return `${roundCompact(value / 1_000_000)}M`;
}

export function packLanes(calls: ToolCallLogCall[], now: number, span: number, maxLanes: number) {
  const ends: number[] = [];
  const gap = span * 0.004;
  const lanes = new Map<string, number>();
  for (const call of [...calls].sort((a, b) => a.start - b.start)) {
    let lane = ends.findIndex((end) => end + gap <= call.start);
    if (lane === -1) {
      lane = ends.length < maxLanes ? ends.length : ends.indexOf(Math.min(...ends));
    }
    ends[lane] = callEnd(call, now);
    lanes.set(call.id, lane);
  }
  return lanes;
}

export function formatBody(value: unknown): string | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^[[{]/.test(trimmed)) {
      try {
        return JSON.stringify(JSON.parse(trimmed), null, 2);
      } catch {
        return value;
      }
    }
    return value;
  }
  try {
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    return String(value);
  }
}

export function isJsonBody(value: unknown) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^[[{]/.test(trimmed)) {
      return false;
    }
    try {
      JSON.parse(trimmed);
      return true;
    } catch {
      return false;
    }
  }
  return value !== undefined && value !== null;
}

const PART_STATUS: Record<string, ToolCallLogStatus> = {
  'input-streaming': 'running',
  'input-available': 'running',
  'output-available': 'success',
  'output-error': 'error',
};

/** Turns an AI SDK tool part into a log row; times come from your own clock */
export function toolCallLogCallFromPart(
  part: ToolPart,
  timing: { start: number; end?: number; agentId?: string }
): ToolCallLogCall {
  const name = part.toolName ?? part.type.replace(/^tool-/, '');
  const status = PART_STATUS[part.state ?? ''] ?? (part.errorText ? 'error' : 'running');
  return {
    id: part.toolCallId ?? `${name}-${timing.start}`,
    name,
    kind: 'tool',
    status,
    agentId: timing.agentId,
    start: timing.start,
    end: status === 'running' ? undefined : (timing.end ?? timing.start),
    request: part.input,
    response: part.output ?? part.result,
    error: part.errorText,
  };
}
