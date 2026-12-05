import type { ModelOption } from '../types';
import { formatCount } from '../utils/format-count';

export type ConflictAgentStatus = 'running' | 'done' | 'failed';

export interface ConflictAgent {
  /** Stable id, unique in `agents`; edits and resolutions point at it */
  id: string;
  /** Short name of what the agent works on, the column heading: `Checkout`, `Stripe v2` */
  name: string;
  /** Model that runs the agent; `icon` goes on the column tile, the name into the hover card */
  model?: ModelOption;
  /** Branch the agent commits to, shown after the model in the hover card */
  branch?: string;
  /** `running` keeps Merge waiting, `done` counts the branch in Merge, `failed` leaves it out and its edits count as changed, never as a conflict; `running` by default */
  status?: ConflictAgentStatus;
}

export interface ConflictEdit {
  /** Id of the agent in `agents` that made the edit */
  agentId: string;
  /** First changed line of the file */
  startLine?: number;
  /** Last changed line of the file, the same as `startLine` for one line */
  endLine?: number;
  /** The edit collides with an edit of another agent in this file; two or more such edits make the file a conflict */
  conflict?: boolean;
  /** One sentence on how this agent solved its part of the file, the way people pick from */
  approach?: string;
}

export interface ConflictFile {
  /** Path from the repository root, unique in `files`; resolutions and the active file speak in paths */
  path: string;
  /** One edit per agent that changed the file */
  edits: ConflictEdit[];
}

/** Agent id kept for each settled conflict, keyed by file path */
export type ConflictResolutions = Record<string, string>;

export type ConflictCellState = 'none' | 'changed' | 'conflict' | 'kept' | 'dropped';

export interface ConflictMatrixLabels {
  /** Heading of the card and its accessible name */
  title: string;
  /** Status while agents still run and nothing is in conflict */
  waiting: (running: number) => string;
  /** Status while conflicts are open */
  toSettle: (open: number) => string;
  /** Text of the Merge button */
  merge: (branches: number) => string;
  /** Status once every conflict is settled and every agent is done */
  ready: (branches: number) => string;
  /** Status when every agent is done but none of them can be merged */
  nothingToMerge: string;
  /** Read before the matrix by screen readers */
  caption: string;
  /** Heading of the file column, read by screen readers */
  file: string;
  /** Legend and state of a changed cell */
  changed: string;
  /** Legend and state of a conflicting cell */
  conflict: string;
  /** Legend and state of the edit that was kept */
  kept: string;
  /** State of an edit that lost its conflict */
  dropped: string;
  /** State of an empty cell, read by screen readers */
  unchanged: string;
  /** Agent state words */
  running: string;
  done: string;
  failed: string;
  /** Line range in a cell or in the head of the ways */
  lines: (start: number, end?: number) => string;
  /** Agents a conflicting edit overlaps */
  overlaps: (names: string[]) => string;
  /** Counters in the hover card of an agent */
  files: (count: number) => string;
  conflicts: (count: number) => string;
  keptCount: (count: number) => string;
  /** Heading of the ways of an open conflict */
  pickWay: string;
  /** Heading of the ways of a settled conflict */
  settled: string;
  /** Accessible name of a conflict row button */
  showConflict: (path: string) => string;
  /** Line in the pick area while agents run without conflicts */
  watching: (agents: number) => string;
  /** Line in the pick area once all agents are done without conflicts */
  noConflicts: string;
  /** Way of an agent that left no sentence about its edit */
  noApproach: string;
  /** Accessible name of the placeholder rows */
  loading: string;
  /** Title of the empty state */
  empty: string;
  /** Text under the title of the empty state */
  emptyDescription: string;
}

export const DEFAULT_CONFLICT_MATRIX_LABELS: ConflictMatrixLabels = {
  title: 'Parallel work',
  waiting: (running) => `Waiting for ${formatCount(running, 'agent', 'agents')}`,
  toSettle: (open) => `${formatCount(open, 'conflict', 'conflicts')} to settle`,
  merge: (branches) => `Merge ${formatCount(branches, 'branch', 'branches')}`,
  ready: (branches) => `${formatCount(branches, 'branch', 'branches')} ready to merge`,
  nothingToMerge: 'Nothing to merge',
  caption: 'Files changed by each agent',
  file: 'File',
  changed: 'Changed',
  conflict: 'Conflict',
  kept: 'Kept',
  dropped: 'Not kept',
  unchanged: 'Not changed',
  running: 'Working',
  done: 'Done',
  failed: 'Failed',
  lines: (start, end) =>
    end === undefined || end === start ? `Line ${start}` : `Lines ${start}–${end}`,
  overlaps: (names) => `overlaps ${names.join(', ')}`,
  files: (count) => (count === 1 ? 'File' : 'Files'),
  conflicts: (count) => (count === 1 ? 'Conflict' : 'Conflicts'),
  keptCount: () => 'Kept',
  pickWay: 'Pick a way',
  settled: 'Settled',
  showConflict: (path) => `Show the ways to settle ${path}`,
  watching: (agents) => `Watching ${formatCount(agents, 'agent', 'agents')} for overlaps`,
  noConflicts: 'No overlaps between the branches',
  noApproach: 'No summary of this change',
  loading: 'Loading the files of the agents',
  empty: 'No changes yet',
  emptyDescription: 'Files show up here as soon as an agent edits them on its branch.',
};

export function getAgentStatus(agent: ConflictAgent): ConflictAgentStatus {
  return agent.status ?? 'running';
}

export function getMergeableAgentIds(agents: readonly ConflictAgent[]): Set<string> {
  return new Set(
    agents.filter((agent) => getAgentStatus(agent) !== 'failed').map((agent) => agent.id)
  );
}

export function getConflictEdits(
  file: ConflictFile,
  agentIds: ReadonlySet<string>
): ConflictEdit[] {
  const seen = new Set<string>();
  const edits: ConflictEdit[] = [];
  for (const edit of file.edits) {
    if (edit.conflict && agentIds.has(edit.agentId) && !seen.has(edit.agentId)) {
      seen.add(edit.agentId);
      edits.push(edit);
    }
  }
  return edits.length >= 2 ? edits : [];
}

export function isConflict(file: ConflictFile, agentIds: ReadonlySet<string>): boolean {
  return getConflictEdits(file, agentIds).length > 0;
}

export function getKept(
  file: ConflictFile,
  agentIds: ReadonlySet<string>,
  resolutions: ConflictResolutions
): string | undefined {
  const kept = resolutions[file.path];
  return kept !== undefined &&
    getConflictEdits(file, agentIds).some((edit) => edit.agentId === kept)
    ? kept
    : undefined;
}

export function getCellState(
  file: ConflictFile,
  agentId: string,
  agentIds: ReadonlySet<string>,
  resolutions: ConflictResolutions
): ConflictCellState {
  const edit = file.edits.find((item) => item.agentId === agentId);
  if (!edit) {
    return 'none';
  }
  const conflicting = getConflictEdits(file, agentIds);
  if (!conflicting.includes(edit)) {
    return 'changed';
  }
  const kept = getKept(file, agentIds, resolutions);
  if (kept === undefined) {
    return 'conflict';
  }
  return kept === agentId ? 'kept' : 'dropped';
}

export function getLineRange(
  edits: readonly ConflictEdit[]
): { start: number; end: number } | undefined {
  const starts = edits
    .map((edit) => edit.startLine)
    .filter((line): line is number => line !== undefined && Number.isFinite(line));
  if (starts.length === 0) {
    return undefined;
  }
  const ends = edits
    .map((edit) => edit.endLine ?? edit.startLine)
    .filter((line): line is number => line !== undefined && Number.isFinite(line));
  return { start: Math.min(...starts), end: Math.max(...starts, ...ends) };
}

export function splitPath(path: string): { dir: string; name: string } {
  const index = path.lastIndexOf('/');
  return index === -1
    ? { dir: '', name: path }
    : { dir: path.slice(0, index + 1), name: path.slice(index + 1) };
}

export interface ConflictSummary {
  open: number;
  running: number;
  branches: number;
  ready: boolean;
}

export function summarizeConflicts(
  agents: readonly ConflictAgent[],
  files: readonly ConflictFile[],
  resolutions: ConflictResolutions
): ConflictSummary {
  const agentIds = getMergeableAgentIds(agents);
  const open = files.filter(
    (file) => isConflict(file, agentIds) && getKept(file, agentIds, resolutions) === undefined
  ).length;
  const running = agents.filter((agent) => getAgentStatus(agent) === 'running').length;
  const branches = agents.filter((agent) => getAgentStatus(agent) === 'done').length;
  return { open, running, branches, ready: open === 0 && running === 0 && branches > 0 };
}

export interface ConflictAgentStats {
  files: number;
  conflicts: number;
  kept: number;
}

export function getAgentStats(
  agentId: string,
  files: readonly ConflictFile[],
  agentIds: ReadonlySet<string>,
  resolutions: ConflictResolutions
): ConflictAgentStats {
  const stats: ConflictAgentStats = { files: 0, conflicts: 0, kept: 0 };
  for (const file of files) {
    const state = getCellState(file, agentId, agentIds, resolutions);
    if (state === 'none') {
      continue;
    }
    stats.files += 1;
    if (state === 'conflict') {
      stats.conflicts += 1;
    }
    if (state === 'kept') {
      stats.kept += 1;
    }
  }
  return stats;
}

export function resolveActiveFile(
  files: readonly ConflictFile[],
  agentIds: ReadonlySet<string>,
  resolutions: ConflictResolutions,
  wanted: string | null | undefined
): ConflictFile | undefined {
  const conflicts = files.filter((file) => isConflict(file, agentIds));
  if (wanted !== undefined && wanted !== null) {
    const match = conflicts.find((file) => file.path === wanted);
    if (match) {
      return match;
    }
  }
  if (wanted === null) {
    return undefined;
  }
  return (
    conflicts.find((file) => getKept(file, agentIds, resolutions) === undefined) ?? conflicts[0]
  );
}

export function getLinkSpan(
  file: ConflictFile,
  agents: readonly ConflictAgent[],
  agentIds: ReadonlySet<string>
): { first: number; last: number } | undefined {
  const conflicting = new Set(getConflictEdits(file, agentIds).map((edit) => edit.agentId));
  if (conflicting.size < 2) {
    return undefined;
  }
  const indexes = agents
    .map((agent, index) => (conflicting.has(agent.id) ? index : -1))
    .filter((index) => index !== -1);
  return { first: indexes[0], last: indexes[indexes.length - 1] };
}
