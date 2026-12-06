import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  EmptyState,
  Paper,
  Divider,
  Popover,
  Progress,
  rem,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconRepeat } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { cx } from '../utils/cx';
import { formatDuration as defaultFormatDuration } from '../utils/format-elapsed';
import { formatTokens as defaultFormatTokens } from '../utils/format-tokens';
import {
  clampProgress,
  countRuns,
  countWentBack,
  DEFAULT_AGENT_LOOP_LABELS,
  getRunLabel,
  getRunStatus,
  getStepStatusLabel,
  isFiniteNumber,
  placeLoops,
  RUN_UI_STATUS,
  STEP_MARK_STATUS,
  sumTokens,
  type AgentLoopArtifact,
  type AgentLoopBack,
  type AgentLoopLabels,
  type AgentLoopLane,
  type AgentLoopStep,
  type AgentLoopTarget,
} from './agent-loop';
import classes from './AgentLoop.module.css';

export interface AgentLoopProps {
  /** Steps of the run in order, for example Plan, Build, QA, Review, Security */
  steps: AgentLoopStep[];
  /** Every way the run can go back from a later step to an earlier one, with how often it did */
  loops?: AgentLoopBack[];
  /** Header title, `labels.title` by default */
  title?: string;
  /** Grey text next to the title, for example `shop · feat/coupons` */
  subtitle?: string;
  /** Logo on a tile before the subtitle, for example the repository host */
  icon?: React.ReactNode;
  /** Iteration shown in the header, 1 + every time the run went back by default */
  iteration?: number;
  /** Time of the whole run in milliseconds; left out, no time is shown in the header */
  durationMs?: number;
  /** Tokens of the whole run, the sum of the steps by default */
  tokens?: number;
  /** Open card of a step or a loop count when controlled; pair it with `onOpenedChange` */
  opened?: AgentLoopTarget | null;
  /** Open card when uncontrolled, none by default */
  defaultOpened?: AgentLoopTarget | null;
  /** Called with the card that opened, or `null` when it closed */
  onOpenedChange?: (target: AgentLoopTarget | null) => void;
  /** Formats token counts, `4.8k`, `48k`, `1.2M` by default */
  formatTokens?: (tokens: number) => string;
  /** Formats times, `45s`, `2m 5s` by default */
  formatDuration?: (ms: number) => string;
  /** Shows placeholder step cards while the run loads */
  loading?: boolean;
  /** Message shown instead of the loop when it could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Draws the loop on its own card surface, `true` by default; turn it off inside a host card */
  withCard?: boolean;
  /** Outputs of the run as preview tiles under the loop, with a divider and an `Artifacts N` heading */
  artifacts?: AgentLoopArtifact[];
  /** Content under the loop and the artifacts, for example logs */
  children?: React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<AgentLoopLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_STEPS = 5;
const MAX_TOOL_TILES = 3;

const TILE_VARS = () => ({
  root: {
    '--ti-size': `var(--ae-agent-loop-tile-size, ${rem(16)})`,
    '--ti-radius': 'var(--ae-agent-loop-tile-radius, var(--ae-tile-radius))',
  },
});

function sameTarget(a: AgentLoopTarget | null | undefined, b: AgentLoopTarget) {
  return !!a && a.type === b.type && a.id === b.id;
}

function Tile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ThemeIcon variant="tile" vars={TILE_VARS} className={cx(classes.tile, className)} aria-hidden>
      {children}
    </ThemeIcon>
  );
}

function useRecentLoop(lanes: AgentLoopLane[]) {
  const counts = useRef<Map<string, number> | null>(null);
  const [recent, setRecent] = useState<{ id: string; count: number } | null>(null);
  useEffect(() => {
    const previous = counts.current;
    counts.current = new Map(lanes.map(({ id, loop }) => [id, loop.count]));
    if (!previous) {
      return;
    }
    const grown = lanes.find(({ id, loop }) => loop.count > (previous.get(id) ?? loop.count));
    if (grown) {
      setRecent({ id: grown.id, count: grown.loop.count });
    } else if (
      recent &&
      !lanes.some(({ id, loop }) => id === recent.id && loop.count >= recent.count)
    ) {
      setRecent(null);
    }
  }, [lanes, recent]);
  return recent?.id ?? null;
}

/** A run of agents working in fixed steps as a row of cards, with every time the run went back drawn as a counted arc underneath */
export const AgentLoop = memo(function AgentLoop({
  steps,
  loops = [],
  title,
  subtitle,
  icon,
  iteration,
  durationMs,
  tokens,
  opened,
  defaultOpened,
  onOpenedChange,
  formatTokens = defaultFormatTokens,
  formatDuration = defaultFormatDuration,
  loading = false,
  error,
  onRetry,
  withCard = true,
  artifacts = [],
  children,
  labels: labelsProp,
  className,
  style,
}: AgentLoopProps) {
  const labels = { ...DEFAULT_AGENT_LOOP_LABELS, ...labelsProp };
  const baseId = useId();
  const lanes = useMemo(() => placeLoops(steps, loops), [steps, loops]);
  const recentLoop = useRecentLoop(lanes);
  const run = getRunStatus(steps);
  const runLabel = getRunLabel(run, labels);
  const barSweeps = run.status === 'running' && clampProgress(run.step?.progress) === undefined;
  const shownIteration = iteration ?? 1 + countWentBack(lanes);
  const shownTokens = tokens ?? sumTokens(steps);
  const [target, setTarget] = useUncontrolled<AgentLoopTarget | null>({
    value: opened,
    defaultValue: defaultOpened,
    finalValue: null,
    onChange: onOpenedChange,
  });
  const [pointed, setPointed] = useState<AgentLoopTarget | null>(null);
  const runningIndex = steps.findIndex((step) => step.status === 'running');
  const [focusIndex, setFocusIndex] = useState(Math.max(0, runningIndex));
  const rovingIndex = Math.min(focusIndex, Math.max(0, steps.length - 1));
  const stepButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const titleId = `${baseId}-title`;
  const ready = !loading && !error && steps.length > 0;

  const [userTarget, setUserTarget] = useState<AgentLoopTarget | null>(null);
  const toggle = (next: AgentLoopTarget) => {
    const value = sameTarget(target, next) ? null : next;
    setUserTarget(value);
    setTarget(value);
  };
  const close = (current: AgentLoopTarget) => {
    if (sameTarget(target, current)) {
      setTarget(null);
    }
  };

  const point = (next: AgentLoopTarget | null) => (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') {
      setPointed(next);
    }
  };

  const isDimmedLoop = (lane: AgentLoopLane) => {
    if (!pointed) {
      return false;
    }
    if (pointed.type === 'loop') {
      return pointed.id !== lane.id;
    }
    return lane.loop.from !== pointed.id && lane.loop.to !== pointed.id;
  };

  const moveFocus = (event: React.KeyboardEvent, index: number) => {
    const last = steps.length - 1;
    const next = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    const clamped = Math.min(last, Math.max(0, next));
    setFocusIndex(clamped);
    stepButtons.current[clamped]?.focus();
  };

  const formatTokenWord = (value: number | undefined) =>
    isFiniteNumber(value) ? labels.tokens(formatTokens(value)) : undefined;

  const describeStep = (step: AgentLoopStep, index: number) => {
    const status = step.status ?? 'queued';
    const runs = countRuns(lanes, index);
    const time = isFiniteNumber(step.durationMs) ? formatDuration(step.durationMs) : '';
    return [
      `${step.label}, ${labels.stepOf(index + 1, steps.length)}: ${getStepStatusLabel(status, labels)}`,
      [step.agent, step.model].filter(Boolean).join(', '),
      step.summary,
      [time, formatTokenWord(step.tokens)].filter(Boolean).join(', '),
      status !== 'queued' && runs > 1 ? labels.ran(runs) : '',
      step.tools?.length
        ? `${labels.tools}: ${step.tools.map((tool) => tool.name).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join('. ');
  };

  const describeLoop = (lane: AgentLoopLane) =>
    `${lane.loop.label ?? labels.loopLabel}: ${labels.backTo(
      steps[lane.fromIndex].label,
      steps[lane.toIndex].label
    )}, ${labels.timesSpoken(lane.loop.count)}`;

  const renderTools = (step: AgentLoopStep) => {
    const tools = step.tools ?? [];
    if (tools.length === 0) {
      return null;
    }
    const shown = tools.slice(0, MAX_TOOL_TILES);
    const rest = tools.length - shown.length;
    return (
      <span className={classes.tools} title={tools.map((tool) => tool.name).join(', ')} aria-hidden>
        {shown.map((tool, position) => (
          <Tile key={`${tool.name}-${position}`} className={classes.toolTile}>
            {tool.icon ?? <span className={classes.initial}>{tool.name.slice(0, 1)}</span>}
          </Tile>
        ))}
        {rest > 0 && <span className={classes.moreTools}>{labels.moreTools(rest)}</span>}
      </span>
    );
  };

  const renderStepCard = (step: AgentLoopStep, index: number) => {
    const status = step.status ?? 'queued';
    const runs = countRuns(lanes, index);
    const time = isFiniteNumber(step.durationMs) ? formatDuration(step.durationMs) : '';
    const facts = [
      time,
      formatTokenWord(step.tokens),
      status !== 'queued' && runs > 1 ? labels.ran(runs) : '',
    ]
      .filter(Boolean)
      .join(' · ');
    const headingId = `${baseId}-step-card-${index}`;
    return (
      <Popover.Dropdown aria-labelledby={headingId}>
        <div className={classes.card} tabIndex={-1} data-autofocus>
          <div className={classes.cardTop}>
            <StatusBadge
              size="xs"
              status={RUN_UI_STATUS[status === 'queued' ? 'waiting' : status]}
              label={getStepStatusLabel(status, labels)}
              withIcon={false}
            />
            <span className={classes.cardMuted}>{labels.stepOf(index + 1, steps.length)}</span>
          </div>
          <p id={headingId} className={classes.cardTitle} dir="auto">
            {step.label}
          </p>
          {(step.agent || step.model) && (
            <div className={classes.cardWho} dir="auto">
              {step.icon && <Tile>{step.icon}</Tile>}
              <span className={classes.cardMuted}>
                {[step.agent, step.model].filter(Boolean).join(' · ')}
              </span>
            </div>
          )}
          <p className={classes.cardText} dir="auto">
            {step.summary ?? labels.waiting}
          </p>
          {facts && <p className={classes.cardFacts}>{facts}</p>}
          {step.tools && step.tools.length > 0 && (
            <ul className={classes.cardTools} aria-label={labels.tools}>
              {step.tools.map((tool, position) => (
                <li key={`${tool.name}-${position}`} className={classes.cardTool}>
                  <Tile>
                    {tool.icon ?? <span className={classes.initial}>{tool.name.slice(0, 1)}</span>}
                  </Tile>
                  <span dir="auto">{tool.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Popover.Dropdown>
    );
  };

  const renderLoopCard = (lane: AgentLoopLane) => {
    const headingId = `${baseId}-loop-card-${lane.id}`;
    const reasons = lane.loop.reasons ?? [];
    const from = steps[lane.fromIndex].label;
    const to = steps[lane.toIndex].label;
    return (
      <Popover.Dropdown aria-labelledby={headingId}>
        <div className={classes.card} tabIndex={-1} data-autofocus>
          <div className={classes.cardTop}>
            <StatusBadge size="xs" status="idle" label={labels.wentBack} withIcon={false} />
            <span className={classes.cardCount}>{labels.times(lane.loop.count)}</span>
          </div>
          <p id={headingId} className={classes.cardTitle} dir="auto">
            {lane.loop.label ?? labels.loopLabel}
          </p>
          <p className={classes.route}>
            <VisuallyHidden>{labels.backTo(from, to)}</VisuallyHidden>
            <span className={classes.routeStep} dir="auto" aria-hidden>
              {from}
            </span>
            <IconArrowRight size={12} className={classes.routeArrow} aria-hidden />
            <span className={classes.routeStep} dir="auto" aria-hidden>
              {to}
            </span>
          </p>
          {(reasons.length > 0 || lane.loop.count > 0) && <Divider />}
          {reasons.length > 0 ? (
            <ol className={classes.reasons} aria-label={labels.reasons}>
              {reasons.map((reason, position) => (
                <li key={position} className={classes.reason}>
                  <span className={classes.reasonNumber} aria-hidden>
                    {`#${position + 1}`}
                  </span>
                  <span dir="auto">{reason}</span>
                </li>
              ))}
            </ol>
          ) : (
            lane.loop.count > 0 && <p className={classes.cardMuted}>{labels.noReasons}</p>
          )}
        </div>
      </Popover.Dropdown>
    );
  };

  const renderStep = (step: AgentLoopStep, index: number) => {
    const status = step.status ?? 'queued';
    const mark = STEP_MARK_STATUS[status];
    const progress = clampProgress(step.progress);
    const current = { type: 'step', id: step.id } as const;
    const isOpen = sameTarget(target, current);
    return (
      <li
        key={step.id}
        className={classes.stepItem}
        style={{ '--agent-loop-i': index } as React.CSSProperties}
      >
        <Popover
          opened={isOpen}
          onDismiss={() => close(current)}
          position="bottom"
          offset={6}
          returnFocus
          closeOnEscape
          trapFocus={sameTarget(userTarget, current)}
        >
          <Popover.Target>
            <UnstyledButton
              ref={(node: HTMLButtonElement | null) => {
                stepButtons.current[index] = node;
              }}
              className={classes.step}
              data-status={status}
              data-open={isOpen || undefined}
              tabIndex={index === rovingIndex ? 0 : -1}
              aria-label={describeStep(step, index)}
              onFocus={() => setFocusIndex(index)}
              onKeyDown={(event: React.KeyboardEvent) => {
                if (event.key === 'Escape' && isOpen) {
                  setTarget(null);
                }
                moveFocus(event, index);
              }}
              onClick={() => toggle(current)}
              onPointerEnter={point(current)}
              onPointerLeave={point(null)}
            >
              <span className={classes.stepTop}>
                <span className={classes.stepName} title={step.label} dir="auto">
                  {step.label}
                </span>
                {step.icon && (
                  <span className={classes.model} title={step.model}>
                    <Tile>{step.icon}</Tile>
                  </span>
                )}
                {!step.icon && step.model && (
                  <span className={classes.modelName} title={step.model} dir="auto">
                    {step.model}
                  </span>
                )}
                {mark && <StatusMark status={mark} size={14} className={classes.mark} />}
              </span>
              <span className={classes.summary} title={step.summary} dir="auto">
                {step.summary ?? labels.waiting}
              </span>
              <span className={classes.meta}>
                <span className={classes.tokens}>
                  {isFiniteNumber(step.tokens)
                    ? labels.tokens(formatTokens(step.tokens))
                    : labels.noValue}
                </span>
                {renderTools(step)}
              </span>
              <span className={classes.barSlot}>
                {status === 'running' && (
                  <Progress
                    value={progress === undefined ? 32 : progress * 100}
                    color="var(--ae-accent)"
                    className={classes.bar}
                    classNames={{ section: classes.barSection }}
                    data-sweep={progress === undefined || undefined}
                    aria-hidden
                  />
                )}
              </span>
            </UnstyledButton>
          </Popover.Target>
          {renderStepCard(step, index)}
        </Popover>
      </li>
    );
  };

  const renderLoop = (lane: AgentLoopLane) => {
    const current = { type: 'loop', id: lane.id } as const;
    const isOpen = sameTarget(target, current);
    const never = lane.loop.count <= 0;
    return (
      <li
        key={lane.id}
        className={classes.arc}
        data-never={never || undefined}
        data-recent={lane.id === recentLoop || undefined}
        data-dim={isDimmedLoop(lane) || undefined}
        style={
          {
            '--agent-loop-from': lane.fromIndex,
            '--agent-loop-to': lane.toIndex,
            '--agent-loop-lane': lane.lane,
          } as React.CSSProperties
        }
      >
        <Popover
          opened={isOpen}
          onDismiss={() => close(current)}
          position="bottom"
          offset={6}
          returnFocus
          closeOnEscape
          trapFocus={sameTarget(userTarget, current)}
        >
          <Popover.Target>
            <UnstyledButton
              className={classes.count}
              data-open={isOpen || undefined}
              aria-label={describeLoop(lane)}
              onClick={() => toggle(current)}
              onKeyDown={(event: React.KeyboardEvent) => {
                if (event.key === 'Escape' && isOpen) {
                  setTarget(null);
                }
              }}
              onPointerEnter={point(current)}
              onPointerLeave={point(null)}
            >
              <span className={classes.countLabel} dir="auto">
                {lane.loop.label ?? labels.loopLabel}
              </span>
              <span key={lane.loop.count} className={classes.countNumber}>
                {labels.times(lane.loop.count)}
              </span>
            </UnstyledButton>
          </Popover.Target>
          {renderLoopCard(lane)}
        </Popover>
      </li>
    );
  };

  const renderHeader = () => (
    <div className={classes.header}>
      <div className={classes.heading}>
        <span id={titleId} className={classes.title} dir="auto">
          {title ?? labels.title}
        </span>
        {subtitle && (
          <span className={classes.subtitle} title={subtitle} dir="auto">
            {icon && <Tile>{icon}</Tile>}
            <span className={classes.subtitleText}>{subtitle}</span>
          </span>
        )}
      </div>
      {ready && (
        <div className={classes.summaryLine}>
          <span className={classes.numbers}>
            <span>{labels.iteration(shownIteration)}</span>
            {isFiniteNumber(durationMs) && <span>{formatDuration(durationMs)}</span>}
            {isFiniteNumber(shownTokens) && <span>{labels.tokens(formatTokens(shownTokens))}</span>}
          </span>
          <span role="status" aria-live="polite" className={classes.runStatus}>
            <StatusBadge
              size="xs"
              status={RUN_UI_STATUS[run.status]}
              label={runLabel}
              withIcon
              staticSign={barSweeps}
            />
          </span>
        </div>
      )}
    </div>
  );

  const renderBody = () => {
    if (loading) {
      return (
        <div
          className={classes.track}
          role="group"
          aria-label={labels.loading}
          aria-busy
          style={
            { '--agent-loop-n': SKELETON_STEPS, '--agent-loop-lanes': 0 } as React.CSSProperties
          }
        >
          <ol className={classes.row}>
            {Array.from({ length: SKELETON_STEPS }, (_, index) => (
              <li key={index} className={classes.stepItem}>
                <span className={classes.step} data-skeleton>
                  <Skeleton className={classes.skeletonLine} data-line="name" />
                  <Skeleton className={classes.skeletonLine} data-line="text" />
                  <Skeleton className={classes.skeletonLine} data-line="meta" />
                </span>
              </li>
            ))}
          </ol>
        </div>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (steps.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconRepeat />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <div
        className={classes.track}
        data-pointing={pointed ? true : undefined}
        style={
          {
            '--agent-loop-n': steps.length,
            '--agent-loop-lanes': lanes.length,
          } as React.CSSProperties
        }
      >
        <ol className={classes.row} aria-label={labels.steps}>
          {steps.map(renderStep)}
        </ol>
        {lanes.length > 0 && (
          <ul className={classes.loops} aria-label={labels.loops}>
            {lanes.map(renderLoop)}
          </ul>
        )}
      </div>
    );
  };

  const artifactsId = `${baseId}-artifacts`;
  const renderArtifact = (artifact: AgentLoopArtifact) => {
    const inner = (
      <>
        <span className={classes.artifactPreview} aria-hidden>
          {artifact.preview}
        </span>
        <span className={classes.artifactTitle}>
          {artifact.icon && <Tile>{artifact.icon}</Tile>}
          <span className={classes.artifactName} title={artifact.title} dir="auto">
            {artifact.title}
          </span>
        </span>
        {artifact.caption && (
          <span className={classes.artifactCaption} title={artifact.caption} dir="auto">
            {artifact.caption}
          </span>
        )}
      </>
    );
    return (
      <li key={artifact.id} className={classes.artifactItem}>
        {artifact.href ? (
          <UnstyledButton component="a" href={artifact.href} className={classes.artifact}>
            {inner}
          </UnstyledButton>
        ) : artifact.onClick ? (
          <UnstyledButton className={classes.artifact} onClick={artifact.onClick}>
            {inner}
          </UnstyledButton>
        ) : (
          <div className={classes.artifact}>{inner}</div>
        )}
      </li>
    );
  };

  const renderArtifacts = () =>
    ready && artifacts.length > 0 ? (
      <div className={classes.artifacts}>
        <Divider className={classes.artifactsDivider} />
        <h3 id={artifactsId} className={classes.artifactsHeading}>
          <span>{labels.artifacts}</span>
          <span className={classes.artifactsCount}>{artifacts.length}</span>
        </h3>
        <ul
          className={classes.artifactList}
          aria-labelledby={artifactsId}
          style={{ '--agent-loop-n': Math.max(1, steps.length) } as React.CSSProperties}
        >
          {artifacts.map(renderArtifact)}
        </ul>
      </div>
    ) : null;

  const content = (
    <>
      {renderHeader()}
      {renderBody()}
      {renderArtifacts()}
      {children && <div className={classes.slot}>{children}</div>}
    </>
  );

  if (withCard) {
    return (
      <Paper
        component="section"
        variant="card"
        className={cx(classes.root, className)}
        aria-labelledby={titleId}
        data-with-card
        data-loading={loading || undefined}
        style={style}
      >
        {content}
      </Paper>
    );
  }

  return (
    <section
      className={cx(classes.root, className)}
      aria-labelledby={titleId}
      data-loading={loading || undefined}
      style={style}
    >
      {content}
    </section>
  );
});

AgentLoop.displayName = 'AgentLoop';
