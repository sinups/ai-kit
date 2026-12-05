import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Divider,
  EmptyState,
  Paper,
  rem,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import {
  IconArrowBackUp,
  IconArrowRight,
  IconBan,
  IconCircleCheck,
  IconCornerDownRight,
  IconFileText,
  IconLink,
  IconNote,
  IconQuote,
  IconUsersGroup,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { Unfold } from '../primitives/Unfold/Unfold';
import { cx } from '../utils/cx';
import {
  countDropped,
  DEFAULT_HANDOFF_TRAIL_LABELS,
  defaultFormatHandoffCost,
  getAgentStatusLabel,
  getHandoffWord,
  groupHandoffs,
  HANDOFF_AGENT_UI_STATUS,
  HANDOFF_UI_STATUS,
  splitHandoffItems,
  type Handoff,
  type HandoffAgent,
  type HandoffColumn,
  type HandoffContextItem,
  type HandoffContextKind,
  type HandoffTrailLabels,
} from './handoff-trail';
import classes from './HandoffTrail.module.css';

export interface HandoffTrailProps {
  /** Agents in relay order; the task travels from the first to the last */
  agents: HandoffAgent[];
  /** Handoffs, newest first; each lands in the column between its `from` agent and the next one */
  handoffs?: Handoff[];
  /** Ids of open handoff cards when controlled; pair it with `onExpandedChange` */
  expandedIds?: string[];
  /** Ids of open handoff cards when uncontrolled, none by default */
  defaultExpandedIds?: string[];
  /** Called with the ids of open handoff cards when one is opened or closed */
  onExpandedChange?: (ids: string[]) => void;
  /** Adds Add back to the reason of a lost item; called with the handoff and the item */
  onRestore?: (handoff: Handoff, item: HandoffContextItem) => void;
  /** Formats the cost of an agent, US dollars by default */
  formatCost?: (amount: number) => string;
  /** Shows placeholder agent cards while the relay loads */
  loading?: boolean;
  /** Message shown instead of the relay when it could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<HandoffTrailLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_AGENTS = 3;

const KIND_ICON: Record<HandoffContextKind, typeof IconNote> = {
  file: IconFileText,
  source: IconLink,
  fact: IconQuote,
  decision: IconCircleCheck,
  note: IconNote,
};

const FACE_VARS = () => ({
  root: {
    '--ti-size': `var(--ae-handoff-trail-face-size, ${rem(24)})`,
    '--ti-radius': 'var(--ae-handoff-trail-face-radius, var(--ae-tile-radius))',
  },
});

const SMALL_FACE_VARS = () => ({
  root: {
    '--ti-size': rem(16),
    '--ti-radius': 'var(--ae-handoff-trail-column-face-radius, var(--ae-tile-radius))',
  },
});

const AGENT_VARS = () => ({
  root: { '--paper-radius': 'var(--ae-handoff-trail-agent-radius, var(--ae-tool-radius))' },
});

function Face({ agent, small }: { agent: HandoffAgent; small?: boolean }) {
  return (
    <ThemeIcon
      variant="tile"
      className={cx(classes.face, small && classes.faceSmall)}
      vars={small ? SMALL_FACE_VARS : FACE_VARS}
      aria-hidden
    >
      {agent.icon ?? <span className={classes.initial}>{agent.name.slice(0, 1)}</span>}
    </ThemeIcon>
  );
}

function useOverflowSides(enabled: boolean, size: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [sides, setSides] = useState('');
  useEffect(() => {
    const node = ref.current;
    if (!enabled || !node) {
      setSides('');
      return undefined;
    }
    const measure = () => {
      const hidden = node.scrollWidth - node.clientWidth;
      const fromLeft = node.scrollLeft < 0 ? hidden + node.scrollLeft : node.scrollLeft;
      setSides(
        [fromLeft > 1 && 'left', hidden - fromLeft > 1 && 'right'].filter(Boolean).join(' ')
      );
    };
    measure();
    node.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);
    return () => {
      node.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [enabled, size]);
  return { ref, sides };
}

function AgentNow({ agent, labels }: { agent: HandoffAgent; labels: HandoffTrailLabels }) {
  const { task, queue = [] } = agent;
  if (task) {
    return (
      <div className={classes.now}>
        {task.icon && (
          <span className={classes.logo} aria-hidden>
            {task.icon}
          </span>
        )}
        <span className={classes.nowTask} title={task.title} dir="auto">
          {task.title}
        </span>
        {task.note && (
          <span className={classes.nowNote} title={task.note} dir="auto">
            {task.note}
          </span>
        )}
      </div>
    );
  }
  const [next, ...rest] = queue;
  if (next) {
    return (
      <div className={classes.now}>
        <span className={classes.nowLabel}>{labels.upNext}</span>
        {next.icon && (
          <span className={classes.logo} aria-hidden>
            {next.icon}
          </span>
        )}
        <span className={classes.nowTask} title={next.title} dir="auto">
          {next.title}
        </span>
        {rest.length > 0 && (
          <span className={classes.nowMore} title={labels.moreTitle(rest.length)}>
            <span aria-hidden>{labels.more(rest.length)}</span>
            <VisuallyHidden component="span">{labels.moreTitle(rest.length)}</VisuallyHidden>
          </span>
        )}
      </div>
    );
  }
  return (
    <div className={classes.now}>
      <span className={classes.nowLabel}>{labels.ready}</span>
    </div>
  );
}

/** A task passed from agent to agent like a relay: agent cards in order and, between each two, the handoffs with the context that went along and what was dropped */
export const HandoffTrail = memo(function HandoffTrail({
  agents,
  handoffs = [],
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  onRestore,
  formatCost: formatCostProp,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: HandoffTrailProps) {
  const labels = { ...DEFAULT_HANDOFF_TRAIL_LABELS, ...labelsProp };
  const formatCost = formatCostProp ?? defaultFormatHandoffCost;
  const baseId = useId();
  const columns = useMemo(() => groupHandoffs(agents, handoffs), [agents, handoffs]);
  const settledIds = useRef<Set<string> | null>(null);
  if (settledIds.current === null && !loading) {
    settledIds.current = new Set(handoffs.map((handoff) => handoff.id));
  }
  const cardButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ handoffId: string; itemId: string } | null>(null);
  const overflow = useOverflowSides(!loading && !error && agents.length > 0, agents.length);
  const [openReasons, setOpenReasons] = useState<string[]>([]);
  const [expanded, setExpanded] = useUncontrolled<string[]>({
    value: expandedIds,
    defaultValue: defaultExpandedIds,
    finalValue: [],
    onChange: onExpandedChange,
  });
  const placed = columns.flatMap((column) => column.handoffs);

  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    const handoff = handoffs.find((entry) => entry.id === pending.handoffId);
    const item = handoff?.items.find((entry) => entry.id === pending.itemId);
    if (item?.lost) return;
    pendingFocus.current = null;
    const active = document.activeElement;
    if (!active || active === document.body || !active.isConnected) {
      cardButtons.current.get(pending.handoffId)?.focus();
    }
  });

  const restore = (handoff: Handoff, item: HandoffContextItem) => {
    pendingFocus.current = { handoffId: handoff.id, itemId: item.id };
    onRestore?.(handoff, item);
  };

  const toggleCard = (id: string) =>
    setExpanded(expanded.includes(id) ? expanded.filter((open) => open !== id) : [...expanded, id]);

  const toggleReason = (key: string) =>
    setOpenReasons((open) =>
      open.includes(key) ? open.filter((entry) => entry !== key) : [...open, key]
    );

  const renderItem = (handoff: Handoff, item: HandoffContextItem, cardOpen: boolean) => {
    const KindIcon = KIND_ICON[item.kind ?? 'note'];
    if (!item.lost) {
      return (
        <li key={item.id} className={classes.item}>
          <KindIcon size={12} className={classes.kind} aria-hidden />
          <span className={classes.itemLabel} dir="auto">
            {item.label}
          </span>
        </li>
      );
    }
    const key = `${handoff.id}:${item.id}`;
    const open = cardOpen && openReasons.includes(key);
    const reasonId = `${baseId}-reason-${handoff.id}-${item.id}`;
    return (
      <li key={item.id} className={classes.lostEntry}>
        <UnstyledButton
          className={cx(classes.item, classes.lost)}
          aria-expanded={open}
          aria-controls={reasonId}
          aria-label={`${item.label}, ${labels.lost}`}
          data-open={open || undefined}
          onClick={() => toggleReason(key)}
        >
          <IconBan size={12} className={classes.lostIcon} aria-hidden />
          <span className={classes.itemLabel} dir="auto">
            {item.label}
          </span>
        </UnstyledButton>
        <Unfold id={reasonId} open={open}>
          <div className={classes.reason}>
            <span className={classes.reasonText} dir="auto">
              {item.reason ?? labels.noReason}
            </span>
            {onRestore && (
              <Button
                size="compact-xs"
                variant="default"
                className={classes.addBack}
                leftSection={<IconArrowBackUp size={12} />}
                onClick={() => restore(handoff, item)}
              >
                {labels.addBack}
              </Button>
            )}
          </div>
        </Unfold>
      </li>
    );
  };

  const renderCard = (handoff: Handoff, column: HandoffColumn) => {
    const { kept, lost } = splitHandoffItems(handoff);
    const open = expanded.includes(handoff.id);
    const status = handoff.status ?? 'done';
    const word = getHandoffWord(handoff, column.to.name, labels);
    const bodyId = `${baseId}-handoff-${handoff.id}`;
    const description = kept.length ? kept.map((item) => item.label).join(', ') : labels.noContext;
    const counts = [
      labels.items(handoff.items.length),
      lost.length ? labels.dropped(lost.length) : '',
    ].filter(Boolean);
    return (
      <Paper
        key={handoff.id}
        component="li"
        variant="card"
        className={classes.card}
        data-status={status}
        data-open={open || undefined}
        data-new={!settledIds.current?.has(handoff.id) || undefined}
      >
        <UnstyledButton
          ref={(node: HTMLButtonElement | null) => {
            if (node) cardButtons.current.set(handoff.id, node);
            else cardButtons.current.delete(handoff.id);
          }}
          className={classes.cardMain}
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={[handoff.title, word, ...counts].join(', ')}
          onClick={() => toggleCard(handoff.id)}
        >
          <span className={classes.cardTop}>
            <span className={classes.mark} aria-hidden>
              {handoff.icon ?? <IconCornerDownRight size={14} />}
            </span>
            <span className={classes.cardTitle} title={handoff.title} dir="auto">
              {handoff.title}
            </span>
          </span>
          <span className={classes.cardDescription} title={description} dir="auto">
            {description}
          </span>
          <span className={classes.cardFoot}>
            <StatusBadge
              variant="dot"
              size="xs"
              status={HANDOFF_UI_STATUS[status]}
              label={word}
              signShape={status === 'warning' ? 'icon' : 'dot'}
              className={classes.cardStatus}
            />
            {lost.length > 0 && (
              <span className={classes.dropped}>{labels.dropped(lost.length)}</span>
            )}
          </span>
        </UnstyledButton>
        <Unfold id={bodyId} open={open}>
          <Divider className={classes.cardRule} />
          {handoff.items.length > 0 ? (
            <ul className={classes.items} aria-label={labels.contextPassed}>
              {handoff.items.map((item) => renderItem(handoff, item, open))}
            </ul>
          ) : (
            <p className={classes.itemsEmpty}>{labels.noContext}</p>
          )}
        </Unfold>
      </Paper>
    );
  };

  const renderAgent = (agent: HandoffAgent, index: number) => {
    const status = agent.status ?? 'idle';
    const statusLabel = getAgentStatusLabel(status, labels);
    const nameId = `${baseId}-agent-${index}`;
    return (
      <Paper
        key={agent.id}
        component="article"
        variant="card"
        className={classes.agent}
        vars={AGENT_VARS}
        aria-labelledby={nameId}
        data-status={status}
        style={
          { '--handoff-trail-agent-column': `${index * 2 + 1} / span 2` } as React.CSSProperties
        }
      >
        <div className={classes.agentTop}>
          <Face agent={agent} />
          <div className={classes.who}>
            <span id={nameId} className={classes.name} title={agent.name} dir="auto">
              {agent.name}
            </span>
            {agent.model && (
              <span className={classes.model} title={agent.model} dir="auto">
                {agent.model}
              </span>
            )}
          </div>
          {agent.cost !== undefined && (
            <span className={classes.cost} title={`${labels.cost}: ${formatCost(agent.cost)}`}>
              <VisuallyHidden component="span">{`${labels.cost} `}</VisuallyHidden>
              {formatCost(agent.cost)}
            </span>
          )}
          <StatusBadge
            size="xs"
            status={HANDOFF_AGENT_UI_STATUS[status]}
            label={statusLabel}
            withIcon={status === 'working'}
            className={classes.status}
          />
        </div>
        {agent.description && (
          <p className={classes.description} title={agent.description} dir="auto">
            {agent.description}
          </p>
        )}
        <AgentNow agent={agent} labels={labels} />
      </Paper>
    );
  };

  const renderColumn = (column: HandoffColumn) => {
    const { from, to, index } = column;
    const name = labels.handedFrom(from.name, to.name);
    return (
      <section
        key={`column-${from.id}`}
        className={classes.column}
        aria-label={name}
        style={
          { '--handoff-trail-column-column': `${index * 2 + 2} / span 2` } as React.CSSProperties
        }
      >
        <div className={classes.columnHead} aria-hidden>
          <span className={classes.columnWho} title={`${from.name} → ${to.name}`}>
            <Face agent={from} small />
            <span className={classes.columnName}>{from.name}</span>
            <IconArrowRight size={12} className={classes.arrow} />
            <Face agent={to} small />
            <span className={classes.columnName}>{to.name}</span>
          </span>
          {column.handoffs.length > 0 && (
            <Badge size="xs" variant="light" color="gray" className={classes.count}>
              {column.handoffs.length}
            </Badge>
          )}
        </div>
        {column.handoffs.length > 0 ? (
          <ul className={classes.cards}>
            {column.handoffs.map((handoff) => renderCard(handoff, column))}
          </ul>
        ) : (
          <p className={classes.columnEmpty}>{labels.emptyColumn}</p>
        )}
      </section>
    );
  };

  const renderLinks = (column: HandoffColumn) =>
    (['start', 'end'] as const).map((side) => (
      <span
        key={`link-${column.from.id}-${side}`}
        className={classes.link}
        data-side={side}
        aria-hidden
        style={
          {
            '--handoff-trail-link-column': `${column.index * 2 + (side === 'start' ? 2 : 3)} / span 1`,
          } as React.CSSProperties
        }
      >
        <span className={classes.port} data-at="top" />
        <span className={classes.port} data-at="bottom" />
      </span>
    ));

  const renderBody = () => {
    if (loading) {
      return (
        <div
          className={classes.flow}
          aria-label={labels.loading}
          aria-busy
          role="group"
          data-skeleton
          style={{ '--handoff-trail-tracks': SKELETON_AGENTS * 2 } as React.CSSProperties}
        >
          {Array.from({ length: SKELETON_AGENTS }, (_, index) => (
            <Paper
              key={index}
              variant="card"
              className={classes.agent}
              vars={AGENT_VARS}
              data-skeleton
              style={
                {
                  '--handoff-trail-agent-column': `${index * 2 + 1} / span 2`,
                } as React.CSSProperties
              }
            >
              <Skeleton className={classes.skeletonLine} data-line="name" />
              <Skeleton className={classes.skeletonLine} data-line="text" />
              <Skeleton className={classes.skeletonLine} data-line="now" />
            </Paper>
          ))}
        </div>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (agents.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconUsersGroup />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <div
        ref={overflow.ref}
        className={classes.flow}
        data-overflow={overflow.sides || undefined}
        style={{ '--handoff-trail-tracks': agents.length * 2 } as React.CSSProperties}
      >
        {agents.map((agent, index) => (
          <React.Fragment key={agent.id}>
            {renderAgent(agent, index)}
            {columns[index] && (
              <>
                {renderLinks(columns[index])}
                {renderColumn(columns[index])}
              </>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <section
      className={cx(classes.root, className)}
      aria-label={labels.title}
      data-loading={loading || undefined}
      style={style}
    >
      {!loading && !error && agents.length > 0 && (
        <VisuallyHidden role="status" aria-live="polite">
          {labels.summary(agents.length, placed.length, countDropped(placed))}
        </VisuallyHidden>
      )}
      {renderBody()}
    </section>
  );
});

HandoffTrail.displayName = 'HandoffTrail';
