import type { AgentDefinition } from '../agents/types';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';
import type { SessionDate } from '../sessions/types';

export type FindingSeverity = 'critical' | 'warning' | 'note';

export const FINDING_SEVERITIES: FindingSeverity[] = ['critical', 'warning', 'note'];

export type FindingsAgentStatus = Extract<
  AgentUiStatus,
  'pending' | 'running' | 'success' | 'error'
>;

export interface FindingsAgent extends Pick<
  AgentDefinition,
  'name' | 'displayName' | 'color' | 'icon'
> {
  /** Stable id; findings point at it with `agentId` */
  id: string;
  /** What the agent is doing right now, for example `Tracing calls in Vault.withdraw` */
  step?: string;
  /** Checks the agent has finished */
  done: number;
  /** Checks the agent has to run */
  total: number;
  /** `running` until `done` reaches `total`, then `success`, by default */
  status?: FindingsAgentStatus;
}

export interface Finding {
  /** Stable id; a new id slides into the feed */
  id: string;
  /** How bad it is: `critical`, `warning` or `note` */
  severity: FindingSeverity;
  /** One line about what was found, for example `Reentrancy in withdraw()` */
  title: string;
  /** Id of the agent that found it */
  agentId: string;
  /** File the finding is in; the feed shows its last part */
  path?: string;
  /** Line in `path` */
  line?: number;
  /** When it was found */
  at: SessionDate;
}

export type FindingAgeUnit = 's' | 'm' | 'h' | 'd';

export interface FindingsAgentSummary {
  name: string;
  step?: string;
  status: FindingsAgentStatus;
  /** Word of `status` from `labels.status` */
  statusLabel: string;
  done: number;
  total: number;
  critical: number;
  warning: number;
}

export interface FindingsFeedLabels {
  /** Heading of the feed, `Verification` by default */
  title: string;
  /** Checks done of all agents in the header, `14 of 64 checks` by default */
  checks: (done: number, total: number) => string;
  /** Word of a severity, read before the text of a finding */
  severity: Record<FindingSeverity, string>;
  /** Count of findings of one severity, `1 critical`, `3 warnings` by default */
  count: (count: number, severity: FindingSeverity) => string;
  /** Word of an agent status, read in the name of its row */
  status: Record<FindingsAgentStatus, string>;
  /** Accessible name of the list of agents */
  agents: string;
  /** Accessible name of an agent row */
  agentSummary: (agent: FindingsAgentSummary) => string;
  /** Title over the feed, `Latest findings` by default */
  latest: string;
  /** Accessible name of the button that clears the agent filter */
  clearFilter: (agent: string) => string;
  /** Row of an empty feed */
  noFindings: string;
  /** Row of an empty feed filtered by an agent */
  noFindingsFrom: (agent: string) => string;
  /** Read when a new finding arrives */
  newFinding: (title: string, severity: string, agent: string) => string;
  /** Age of a finding younger than 5 seconds */
  now: string;
  /** Age of a finding, `45s` by default */
  age: (value: number, unit: FindingAgeUnit) => string;
  /** Title of the feed without agents */
  empty: string;
  /** Text under the title of the feed without agents */
  emptyDescription: string;
  /** Accessible name of the list while it loads */
  loading: string;
}

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

export const DEFAULT_FINDINGS_FEED_LABELS: FindingsFeedLabels = {
  title: 'Verification',
  checks: (done, total) => `${done} of ${total} ${plural(total, 'check', 'checks')}`,
  severity: { critical: 'Critical', warning: 'Warning', note: 'Note' },
  count: (count, severity) =>
    severity === 'critical'
      ? `${count} critical`
      : `${count} ${plural(count, severity, `${severity}s`)}`,
  status: { pending: 'Queued', running: 'Running', success: 'Done', error: 'Failed' },
  agents: 'Agents',
  agentSummary: ({ name, step, status, statusLabel, done, total, critical, warning }) =>
    [
      name,
      step,
      status === 'running' ? undefined : statusLabel,
      `${done} of ${total} ${plural(total, 'check', 'checks')}`,
      `${critical} critical`,
      `${warning} ${plural(warning, 'warning', 'warnings')}`,
    ]
      .filter(Boolean)
      .join(', '),
  latest: 'Latest findings',
  clearFilter: (agent) => `Show findings of all agents instead of ${agent}`,
  noFindings: 'No findings yet',
  noFindingsFrom: (agent) => `No findings from ${agent}`,
  newFinding: (title, severity, agent) => `${severity}: ${title}, found by ${agent}`,
  now: 'now',
  age: (value, unit) => `${value}${unit}`,
  empty: 'No checks yet',
  emptyDescription: 'Agents show up here once they start checking.',
  loading: 'Loading the checks',
};

function toTime(value: SessionDate): number {
  const time = (value instanceof Date ? value : new Date(value)).getTime();
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

export function sortFindings(findings: readonly Finding[]): Finding[] {
  return findings
    .map((finding, index) => ({ finding, index, time: toTime(finding.at) }))
    .sort((a, b) => b.time - a.time || b.index - a.index)
    .map(({ finding }) => finding);
}

export function countBySeverity(
  findings: readonly Finding[],
  agentId?: string
): Record<FindingSeverity, number> {
  const counts: Record<FindingSeverity, number> = { critical: 0, warning: 0, note: 0 };
  for (const finding of findings) {
    if ((agentId === undefined || finding.agentId === agentId) && finding.severity in counts) {
      counts[finding.severity] += 1;
    }
  }
  return counts;
}

function checkCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function getAgentChecks(agent: FindingsAgent): { done: number; total: number } {
  const total = checkCount(agent.total);
  return { done: Math.min(checkCount(agent.done), total), total };
}

export function getAgentStatus(agent: FindingsAgent): FindingsAgentStatus {
  if (agent.status) {
    return agent.status;
  }
  const { done, total } = getAgentChecks(agent);
  return total > 0 && done >= total ? 'success' : 'running';
}

export function getAgentProgress(agent: FindingsAgent): number {
  const { done, total } = getAgentChecks(agent);
  return total > 0 ? (done / total) * 100 : 0;
}

export function sumChecks(agents: readonly FindingsAgent[]): { done: number; total: number } {
  return agents.reduce(
    (sum, agent) => {
      const { done, total } = getAgentChecks(agent);
      return { done: sum.done + done, total: sum.total + total };
    },
    { done: 0, total: 0 }
  );
}

export function agentName(agent: Pick<FindingsAgent, 'name' | 'displayName'>): string {
  return agent.displayName || agent.name;
}

export function findingLocation(finding: Pick<Finding, 'path' | 'line'>): string | undefined {
  const file = finding.path?.split(/[\\/]/).filter(Boolean).pop();
  if (!file) {
    return finding.line === undefined ? undefined : `:${finding.line}`;
  }
  return finding.line === undefined ? file : `${file}:${finding.line}`;
}

const AGE_STEPS: [FindingAgeUnit, number, number][] = [
  ['s', 1, 60],
  ['m', 60, 3600],
  ['h', 3600, 86400],
  ['d', 86400, Number.POSITIVE_INFINITY],
];

export function formatFindingAge(
  at: SessionDate,
  now: SessionDate,
  labels: Pick<FindingsFeedLabels, 'now' | 'age'> = DEFAULT_FINDINGS_FEED_LABELS
): string {
  const from = toTime(at);
  const to = toTime(now);
  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    return '';
  }
  const seconds = Math.max(0, (to - from) / 1000);
  if (seconds < 5) {
    return labels.now;
  }
  const [unit, size] = AGE_STEPS.find(([, , limit]) => seconds < limit) ?? AGE_STEPS[0];
  return labels.age(Math.floor(seconds / size), unit);
}
