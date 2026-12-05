import React, { memo, useEffect, useId, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Divider,
  EmptyState,
  HoverCard,
  Paper,
  Popover,
  Radio,
  Skeleton,
  Table,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { IconCheck, IconRadar2 } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { cx } from '../utils/cx';
import {
  DEFAULT_CONFLICT_MATRIX_LABELS,
  getAgentStats,
  getAgentStatus,
  getCellState,
  getConflictEdits,
  getKept,
  getLineRange,
  getLinkSpan,
  getMergeableAgentIds,
  isConflict,
  resolveActiveFile,
  splitPath,
  summarizeConflicts,
  type ConflictAgent,
  type ConflictAgentStatus,
  type ConflictCellState,
  type ConflictFile,
  type ConflictMatrixLabels,
  type ConflictResolutions,
} from './conflict-matrix';
import classes from './ConflictMatrix.module.css';

export interface ConflictMatrixProps {
  /** Agents working in parallel, one column each, in the order the columns show */
  agents: ConflictAgent[];
  /** Files the agents changed, one row each, in the order the rows show */
  files: ConflictFile[];
  /** Heading; `labels.title`, `Parallel work`, by default */
  title?: React.ReactNode;
  /** Controlled agent id kept for each settled conflict, keyed by file path */
  resolutions?: ConflictResolutions;
  /** Kept agent ids at mount when `resolutions` is not given */
  defaultResolutions?: ConflictResolutions;
  /** Called when a way is picked, with the file path, the kept agent id and every resolution after the pick */
  onResolve?: (path: string, agentId: string, resolutions: ConflictResolutions) => void;
  /** Controlled path of the conflict whose ways are shown; `null` shows none; without it the first open conflict is shown */
  activeFile?: string | null;
  /** Path of the conflict shown at mount when `activeFile` is not given */
  defaultActiveFile?: string | null;
  /** Called with the path of the conflict row a person opens */
  onActiveFileChange?: (path: string) => void;
  /** Shows Merge once every conflict is settled and no agent runs; called with the resolutions of the conflicts */
  onMerge?: (resolutions: ConflictResolutions) => void;
  /** Keeps Merge busy while the branches are merged */
  merging?: boolean;
  /** Shows the ways and the kept one without letting anyone pick */
  readOnly?: boolean;
  /** Shows placeholder rows while the files load */
  loading?: boolean;
  /** Message shown instead of the matrix when the files could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<ConflictMatrixLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 4;
const LEGEND: ConflictCellState[] = ['changed', 'conflict', 'kept'];

const HEAD_OPEN_DELAY = 120;
const HEAD_CLOSE_DELAY = 80;

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-conflict-matrix-tile-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-conflict-matrix-tile-radius, var(--ae-tile-radius))',
  },
});

const STATE_COLOR: Partial<Record<ConflictCellState, string>> = {
  changed: 'var(--ae-accent)',
  conflict: 'var(--ae-warning)',
  kept: 'var(--ae-success)',
};

const badgeInk = (tone: string) => () => ({
  root: { '--badge-color': `color-mix(in srgb, ${tone} 72%, var(--ae-fg))` },
});

const AGENT_STATUS: Record<ConflictAgentStatus, 'running' | 'success' | 'error'> = {
  running: 'running',
  done: 'success',
  failed: 'error',
};

function initial(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}

function AgentTile({ agent }: { agent: ConflictAgent }) {
  return (
    <ThemeIcon
      variant="tile"
      className={classes.tile}
      vars={TILE_VARS}
      data-status={getAgentStatus(agent)}
      aria-hidden
    >
      {agent.model?.icon ? (
        <span className={classes.glyph}>{agent.model.icon}</span>
      ) : (
        <span className={classes.letter}>{initial(agent.name)}</span>
      )}
    </ThemeIcon>
  );
}

/** Parallel agents on their own branches: a row per file, a column per agent, the conflicts with each agent's way to pick from, and Merge once all are settled */
export const ConflictMatrix = memo(function ConflictMatrix({
  agents,
  files,
  title,
  resolutions: resolutionsProp,
  defaultResolutions,
  onResolve,
  activeFile: activeFileProp,
  defaultActiveFile,
  onActiveFileChange,
  onMerge,
  merging = false,
  readOnly = false,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ConflictMatrixProps) {
  const labels = { ...DEFAULT_CONFLICT_MATRIX_LABELS, ...labelsProp };
  const titleId = useId();
  const [innerResolutions, setInnerResolutions] = useState<ConflictResolutions>(
    () => defaultResolutions ?? {}
  );
  const [innerActive, setInnerActive] = useState<string | null | undefined>(defaultActiveFile);
  const resolutions = resolutionsProp ?? innerResolutions;
  const [openAgent, setOpenAgent] = useState<string | null>(null);
  const headTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(headTimer.current), []);
  const agentIds = getMergeableAgentIds(agents);
  const agentsById = new Map(agents.map((agent) => [agent.id, agent]));
  const summary = summarizeConflicts(agents, files, resolutions);
  const active = resolveActiveFile(
    files,
    agentIds,
    resolutions,
    activeFileProp !== undefined ? activeFileProp : innerActive
  );
  const ready = !loading && !error && files.length > 0;

  const statusText =
    summary.open > 0
      ? labels.toSettle(summary.open)
      : summary.running > 0
        ? labels.waiting(summary.running)
        : summary.branches > 0
          ? labels.ready(summary.branches)
          : labels.nothingToMerge;
  const canMerge = ready && summary.ready && onMerge !== undefined;

  const select = (path: string) => {
    if (path === active?.path) {
      return;
    }
    if (activeFileProp === undefined) {
      setInnerActive(path);
    }
    onActiveFileChange?.(path);
  };

  const resolve = (path: string, agentId: string) => {
    if (readOnly || resolutions[path] === agentId) {
      return;
    }
    const next = { ...resolutions, [path]: agentId };
    if (resolutionsProp === undefined) {
      setInnerResolutions(next);
    }
    if (activeFileProp === undefined && innerActive !== path) {
      setInnerActive(path);
    }
    onResolve?.(path, agentId, next);
  };

  const merge = () => {
    if (!canMerge || merging) {
      return;
    }
    const kept: ConflictResolutions = {};
    for (const file of files) {
      const agentId = getKept(file, agentIds, resolutions);
      if (agentId !== undefined) {
        kept[file.path] = agentId;
      }
    }
    onMerge?.(kept);
  };

  const stateWord = (state: ConflictCellState) =>
    state === 'none'
      ? labels.unchanged
      : state === 'changed'
        ? labels.changed
        : state === 'conflict'
          ? labels.conflict
          : state === 'kept'
            ? labels.kept
            : labels.dropped;

  const statusWord = (agent: ConflictAgent) => labels[getAgentStatus(agent)];

  const showAgent = (agentId: string, open: boolean) => {
    clearTimeout(headTimer.current);
    headTimer.current = setTimeout(
      () => setOpenAgent((current) => (open ? agentId : current === agentId ? null : current)),
      open ? HEAD_OPEN_DELAY : HEAD_CLOSE_DELAY
    );
  };

  const renderLegend = (place: 'head' | 'foot') => (
    <span className={classes.legend} data-place={place} aria-hidden>
      {LEGEND.map((state) => (
        <span key={state} className={classes.legendItem}>
          <span className={classes.swatch} data-state={state} />
          {stateWord(state)}
        </span>
      ))}
    </span>
  );

  const renderAgentCard = (agent: ConflictAgent) => {
    const stats = getAgentStats(agent.id, files, agentIds, resolutions);
    const model = agent.model
      ? agent.model.version
        ? `${agent.model.name} ${agent.model.version}`
        : agent.model.name
      : undefined;
    const meta = [model, agent.branch].filter(Boolean).join(' · ');
    return (
      <div className={classes.card}>
        <span className={classes.cardTop}>
          <AgentTile agent={agent} />
          <b className={classes.cardName}>{agent.name}</b>
          <StatusBadge
            status={AGENT_STATUS[getAgentStatus(agent)]}
            label={statusWord(agent)}
            size="xs"
            withIcon={false}
            className={classes.cardStatus}
          />
        </span>
        {meta && <span className={classes.cardMeta}>{meta}</span>}
        <span className={classes.kpis}>
          <span className={classes.kpi}>
            <b>{stats.files}</b>
            {labels.files(stats.files)}
          </span>
          <span className={classes.kpi} data-tone={stats.conflicts > 0 ? 'conflict' : undefined}>
            <b>{stats.conflicts}</b>
            {labels.conflicts(stats.conflicts)}
          </span>
          <span className={classes.kpi}>
            <b>{stats.kept}</b>
            {labels.keptCount(stats.kept)}
          </span>
        </span>
      </div>
    );
  };

  const cellDetail = (file: ConflictFile, agent: ConflictAgent, state: ConflictCellState) => {
    const edit = file.edits.find((item) => item.agentId === agent.id);
    const parts: string[] = [];
    if (edit?.startLine !== undefined) {
      parts.push(labels.lines(edit.startLine, edit.endLine));
    }
    if (state === 'conflict') {
      const others = getConflictEdits(file, agentIds)
        .filter((item) => item.agentId !== agent.id)
        .map((item) => agentsById.get(item.agentId)?.name ?? item.agentId);
      parts.push(labels.overlaps(others));
    }
    return parts.join(' · ');
  };

  const renderHead = () => (
    <Table.Thead>
      <Table.Tr className={classes.headRow}>
        <Table.Th scope="col" className={classes.fileHead}>
          <VisuallyHidden component="span">{labels.file}</VisuallyHidden>
          {renderLegend('head')}
        </Table.Th>
        {agents.map((agent) => (
          <Table.Th
            key={agent.id}
            scope="col"
            className={classes.agentHead}
            data-status={getAgentStatus(agent)}
          >
            <Popover
              opened={openAgent === agent.id}
              onChange={(opened) =>
                setOpenAgent((current) =>
                  opened ? agent.id : current === agent.id ? null : current
                )
              }
              position="bottom"
              offset={6}
            >
              <Popover.Target>
                <UnstyledButton
                  className={classes.agent}
                  aria-label={agent.name}
                  onClick={() => {
                    clearTimeout(headTimer.current);
                    setOpenAgent((current) => (current === agent.id ? null : agent.id));
                  }}
                  onKeyDown={(event: React.KeyboardEvent) => {
                    if (event.key === 'Escape' && openAgent === agent.id) {
                      event.stopPropagation();
                      setOpenAgent(null);
                    }
                  }}
                  onBlur={() => showAgent(agent.id, false)}
                  onMouseEnter={() => showAgent(agent.id, true)}
                  onMouseLeave={() => showAgent(agent.id, false)}
                >
                  <AgentTile agent={agent} />
                  <span className={classes.agentName} title={agent.name} dir="auto">
                    {agent.name}
                  </span>
                </UnstyledButton>
              </Popover.Target>
              <Popover.Dropdown
                onMouseEnter={() => clearTimeout(headTimer.current)}
                onMouseLeave={() => showAgent(agent.id, false)}
              >
                {renderAgentCard(agent)}
              </Popover.Dropdown>
            </Popover>
            <VisuallyHidden component="span">{`, ${statusWord(agent)}`}</VisuallyHidden>
          </Table.Th>
        ))}
      </Table.Tr>
    </Table.Thead>
  );

  const renderCell = (
    file: ConflictFile,
    agent: ConflictAgent,
    index: number,
    span: { first: number; last: number } | undefined
  ) => {
    const state = getCellState(file, agent.id, agentIds, resolutions);
    const detail = state === 'none' ? '' : cellDetail(file, agent, state);
    const link =
      span && index >= span.first && index <= span.last
        ? index === span.first
          ? 'start'
          : index === span.last
            ? 'end'
            : 'mid'
        : undefined;
    const mark = <span className={classes.mark} data-state={state} aria-hidden />;
    return (
      <Table.Td key={agent.id} className={classes.cell} data-link={link}>
        {state === 'none' ? (
          mark
        ) : (
          <HoverCard position="top" offset={6} openDelay={120} closeDelay={80}>
            <HoverCard.Target>
              <span className={classes.markHit}>{mark}</span>
            </HoverCard.Target>
            <HoverCard.Dropdown aria-hidden>
              <div className={classes.card} data-size="small">
                <span className={classes.cardTop}>
                  <b className={classes.cardName}>{agent.name}</b>
                  <Badge
                    size="xs"
                    variant="light"
                    color={STATE_COLOR[state]}
                    vars={badgeInk(STATE_COLOR[state] ?? 'var(--ae-fg)')}
                    className={classes.stateBadge}
                  >
                    {stateWord(state)}
                  </Badge>
                </span>
                {detail && <span className={classes.cardMeta}>{detail}</span>}
              </div>
            </HoverCard.Dropdown>
          </HoverCard>
        )}
        <VisuallyHidden component="span">
          {detail ? `${stateWord(state)}, ${detail}` : stateWord(state)}
        </VisuallyHidden>
      </Table.Td>
    );
  };

  const renderPath = (path: string) => {
    const { dir, name } = splitPath(path);
    return (
      <span className={classes.path} title={path} dir="auto">
        {dir && <span className={classes.dir}>{dir}</span>}
        <span className={classes.name}>{name}</span>
      </span>
    );
  };

  const renderRow = (file: ConflictFile) => {
    const conflict = isConflict(file, agentIds);
    const kept = conflict ? getKept(file, agentIds, resolutions) : undefined;
    const rowState = conflict ? (kept === undefined ? 'conflict' : 'settled') : undefined;
    const isActive = conflict && active?.path === file.path;
    const span = rowState === 'conflict' ? getLinkSpan(file, agents, agentIds) : undefined;
    return (
      <Table.Tr
        key={file.path}
        className={classes.row}
        data-state={rowState}
        data-active={isActive || undefined}
        onClick={conflict ? () => select(file.path) : undefined}
      >
        <Table.Th scope="row" className={classes.fileCell}>
          <span className={classes.fileInner}>
            <span className={classes.dot} data-state={rowState} aria-hidden />
            {conflict ? (
              <UnstyledButton
                className={classes.fileButton}
                aria-pressed={isActive}
                aria-label={labels.showConflict(file.path)}
                onClick={(event: React.MouseEvent) => {
                  event.stopPropagation();
                  select(file.path);
                }}
              >
                {renderPath(file.path)}
              </UnstyledButton>
            ) : (
              renderPath(file.path)
            )}
          </span>
        </Table.Th>
        {agents.map((agent, index) => renderCell(file, agent, index, span))}
      </Table.Tr>
    );
  };

  const renderPick = () => {
    if (!active) {
      return (
        <p className={classes.calm}>
          {summary.running > 0 ? labels.watching(agents.length) : labels.noConflicts}
        </p>
      );
    }
    const edits = getConflictEdits(active, agentIds);
    const kept = getKept(active, agentIds, resolutions);
    const range = getLineRange(edits);
    const { name } = splitPath(active.path);
    return (
      <Radio.Group
        key={active.path}
        value={kept ?? null}
        onChange={(agentId) => resolve(active.path, agentId)}
        readOnly={readOnly}
        label={kept === undefined ? labels.pickWay : labels.settled}
        description={
          <span title={active.path}>
            {name}
            {range && ` · ${labels.lines(range.start, range.end).toLowerCase()}`}
          </span>
        }
        classNames={{
          root: classes.pickGroup,
          label: classes.pickLabel,
          description: classes.pickWhere,
        }}
      >
        <div className={classes.ways} data-count={Math.min(edits.length, 3)}>
          {edits.map((edit) => {
            const agent = agentsById.get(edit.agentId) as ConflictAgent;
            const isKept = kept === edit.agentId;
            return (
              <Radio.Card
                key={edit.agentId}
                value={edit.agentId}
                className={classes.way}
                radius="var(--ae-conflict-matrix-way-radius, var(--ae-row-radius))"
                data-dropped={(kept !== undefined && !isKept) || undefined}
                data-kept={isKept || undefined}
                data-readonly={readOnly || undefined}
              >
                <span className={classes.wayTop}>
                  <AgentTile agent={agent} />
                  <span className={classes.wayName} title={agent.name} dir="auto">
                    {agent.name}
                  </span>
                  {isKept && (
                    <Badge
                      size="xs"
                      variant="light"
                      color="var(--ae-success)"
                      vars={badgeInk('var(--ae-success)')}
                      className={classes.keptBadge}
                      leftSection={<IconCheck size={12} aria-hidden />}
                    >
                      {labels.kept}
                    </Badge>
                  )}
                </span>
                <span
                  className={classes.summary}
                  title={edit.approach}
                  data-empty={edit.approach ? undefined : true}
                  dir="auto"
                >
                  {edit.approach ?? labels.noApproach}
                </span>
              </Radio.Card>
            );
          })}
        </div>
      </Radio.Group>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.skeleton} aria-busy aria-label={labels.loading} role="status">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div key={index} className={classes.skeletonRow}>
              <Skeleton className={classes.skeletonPath} />
              <Skeleton className={classes.skeletonMark} />
              <Skeleton className={classes.skeletonMark} />
            </div>
          ))}
        </div>
      );
    }
    if (error) {
      return (
        <div className={classes.notice}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (files.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconRadar2 className={classes.emptyIcon} />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <>
        <Table
          className={classes.table}
          layout="fixed"
          withColumnBorders
          withRowBorders
          borderColor="var(--ae-conflict-matrix-grid-color, var(--ae-divider, var(--ae-border)))"
          horizontalSpacing={0}
          verticalSpacing={0}
          aria-label={labels.caption}
        >
          {renderHead()}
          <Table.Tbody>{files.map(renderRow)}</Table.Tbody>
        </Table>
        <Divider />
        {renderLegend('foot')}
        <Divider className={classes.footDivider} />
        <div className={classes.pick}>
          <div key={active?.path ?? 'calm'} className={classes.pickBody}>
            {renderPick()}
          </div>
        </div>
      </>
    );
  };

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
    >
      <header className={classes.header}>
        <IconRadar2 size={16} className={classes.mark16} aria-hidden />
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {ready && (
          <span className={classes.end}>
            <VisuallyHidden component="span" role="status">
              {statusText}
            </VisuallyHidden>
            {canMerge ? (
              <Button
                key="merge"
                size="xs"
                variant="filled"
                className={classes.merge}
                loading={merging}
                onClick={merge}
              >
                {labels.merge(summary.branches)}
              </Button>
            ) : (
              <span key="status" className={classes.status} aria-hidden>
                {statusText}
              </span>
            )}
          </span>
        )}
      </header>
      <Divider />
      <div className={classes.body}>{renderBody()}</div>
    </Paper>
  );
});

ConflictMatrix.displayName = 'ConflictMatrix';
