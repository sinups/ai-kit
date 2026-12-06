import React, { memo, useEffect, useRef, useState } from 'react';
import {
  ActionIcon,
  Anchor,
  Box,
  EmptyState,
  Paper,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useReducedMotion, useUncontrolled } from '@mantine/hooks';
import {
  IconChevronLeft,
  IconChevronRight,
  IconCircleDot,
  IconGitBranch,
  IconGitMerge,
  IconGitPullRequest,
  IconInbox,
  IconUsers,
} from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { DiffStats } from '../diff/DiffMeta';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../utils/cx';
import {
  DEFAULT_ISSUE_STACK_LABELS,
  ISSUE_STACK_PRIORITY_BARS,
  clampIssueStackInterval,
  formatIssueCount,
  getIssueOffset,
  wrapIssueIndex,
  type IssueStackIssue,
  type IssueStackLabelOverrides,
  type IssueStackLabels,
  type IssueStackRef,
  type IssueStackVariant,
} from './issue-stack';
import classes from './IssueStack.module.css';

export interface IssueStackProps {
  /** Issues in the order they come up, newest or most urgent first */
  issues: IssueStackIssue[];
  /** `stack` – the cards behind peek out above the front one; `cycle` – the next and the previous issue as strips above and below the open card. `stack` by default */
  variant?: IssueStackVariant;
  /** Goes on to the next issue by itself, `true` by default; hover, focus, a hidden tab and reduced motion pause it */
  autoPlay?: boolean;
  /** How long each issue stays in front, in ms – `3200` by default, never under `1200` */
  interval?: number;
  /** Id of the issue in front, controlled */
  currentId?: string | null;
  /** Id of the issue in front at mount, the first issue by default */
  defaultCurrentId?: string | null;
  /** Called when another issue comes to the front: by itself, by the arrows, the buttons or a swipe */
  onCurrentChange?: (id: string, issue: IssueStackIssue, index: number) => void;
  /** Issues are being loaded: a placeholder card instead of the stack */
  loading?: boolean;
  /** Issues could not be loaded: the message replaces the stack */
  error?: string;
  /** Adds Retry to the error */
  onRetry?: () => void;
  /** Locale of the shortened users count, `en-US` by default */
  locale?: string;
  /** Overrides of `DEFAULT_ISSUE_STACK_LABELS`, the English defaults; `priority` is merged word by word */
  labels?: IssueStackLabelOverrides;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Move = { from: number; direction: 'next' | 'previous'; key: number };

const SWIPE_DISTANCE = 40;

const REF_ICONS = {
  pr: IconGitPullRequest,
  merged: IconGitMerge,
  branch: IconGitBranch,
} as const;

function RefLabel({
  value,
  labels,
  interactive,
}: {
  value: IssueStackRef;
  labels: IssueStackLabels;
  interactive: boolean;
}) {
  const Icon = REF_ICONS[value.kind];
  const content = (
    <>
      <Icon size={14} className={classes.refIcon} aria-hidden />
      <span className={classes.refText}>{value.label}</span>
    </>
  );
  const title = labels.ref(value.kind, value.label);
  if (value.href && interactive) {
    return (
      <Anchor
        href={value.href}
        target="_blank"
        rel="noreferrer"
        className={classes.ref}
        title={title}
        aria-label={title}
        data-kind={value.kind}
        underline="hover"
      >
        {content}
      </Anchor>
    );
  }
  return (
    <span className={classes.ref} title={title} data-kind={value.kind}>
      {content}
    </span>
  );
}

function Tile({ issue, strip = false }: { issue: IssueStackIssue; strip?: boolean }) {
  return (
    <ThemeIcon
      variant="light"
      color={issue.color ?? 'gray'}
      className={classes.tile}
      data-strip={strip || undefined}
      aria-hidden
    >
      {issue.icon ?? <IconCircleDot />}
    </ThemeIcon>
  );
}

function IssueBody({
  issue,
  labels,
  locale,
  interactive,
}: {
  issue: IssueStackIssue;
  labels: IssueStackLabels;
  locale?: string;
  interactive: boolean;
}) {
  const { priority, users, diff, owner } = issue;
  const priorityWord = priority ? labels.priority[priority] : undefined;
  const lit = priority ? ISSUE_STACK_PRIORITY_BARS[priority] : 0;
  return (
    <div className={classes.body}>
      <div className={classes.head}>
        <Tile issue={issue} />
        {issue.ref && <RefLabel value={issue.ref} labels={labels} interactive={interactive} />}
        {issue.time !== undefined && <span className={classes.time}>{issue.time}</span>}
      </div>
      <div className={classes.copy}>
        <p className={classes.title} title={issue.title}>
          {issue.title}
        </p>
        <p className={classes.text}>{issue.text}</p>
      </div>
      <div className={classes.foot}>
        {priority && priorityWord && (
          <span
            className={classes.priority}
            data-priority={priority}
            title={labels.priorityTitle(priorityWord)}
          >
            <span className={classes.bars} aria-hidden>
              {[1, 2, 3].map((bar) => (
                <span key={bar} className={classes.bar} data-lit={bar <= lit || undefined} />
              ))}
            </span>
            {priorityWord}
          </span>
        )}
        {users !== undefined && (
          <span className={classes.users} title={labels.users(users)}>
            <IconUsers size={14} className={classes.usersIcon} aria-hidden />
            <span aria-hidden>{formatIssueCount(users, locale)}</span>
            <VisuallyHidden component="span">{labels.users(users)}</VisuallyHidden>
          </span>
        )}
        {diff && (
          <span className={classes.diff} title={labels.diff(diff.additions, diff.deletions)}>
            <span aria-hidden className={classes.diffCounts}>
              <DiffStats additions={diff.additions} deletions={diff.deletions} />
            </span>
            <VisuallyHidden component="span">
              {labels.diff(diff.additions, diff.deletions)}
            </VisuallyHidden>
          </span>
        )}
        {owner && (
          <span className={classes.owner} title={owner.name}>
            <span className={classes.ownerName}>
              {owner.working ? labels.working(owner.name) : owner.name}
            </span>
            {owner.mark ? (
              <span className={classes.mark} aria-hidden>
                {owner.mark}
              </span>
            ) : (
              <AgentAvatar
                agent={{ name: owner.name, color: owner.color, icon: owner.icon }}
                size={16}
                className={classes.avatar}
              />
            )}
          </span>
        )}
      </div>
    </div>
  );
}

function IssueStrip({ issue }: { issue: IssueStackIssue }) {
  return (
    <div className={classes.strip} aria-hidden>
      <Tile issue={issue} strip />
      <span className={classes.stripName}>{issue.title}</span>
      {issue.ref && (
        <span className={classes.stripRef}>
          {React.createElement(REF_ICONS[issue.ref.kind], {
            size: 14,
            className: classes.refIcon,
            'aria-hidden': true,
          })}
          <span className={classes.refText}>{issue.ref.label}</span>
        </span>
      )}
    </div>
  );
}

function getCycleSlot(offset: number, total: number) {
  if (offset === 0) {
    return 'open';
  }
  if (offset === 1) {
    return 'above';
  }
  if (offset === total - 1) {
    return 'below';
  }
  return offset === 2 ? 'above-hidden' : 'below-hidden';
}

/**
 * Issues an agent found or works on, one card at a time: the kind of work on a tinted tile, the
 * pull request or branch, priority, users touched or the size of the change, and the agent on it.
 * A stack of cards with the ones behind peeking out, or a cycling strip with the next and the
 * previous issue above and below the open card; it goes on by itself until hovered or focused.
 */
export const IssueStack = memo(function IssueStack({
  issues,
  variant = 'stack',
  autoPlay = true,
  interval,
  currentId,
  defaultCurrentId,
  onCurrentChange,
  loading = false,
  error,
  onRetry,
  locale,
  labels: labelsProp,
  className,
  style,
}: IssueStackProps) {
  const labels: IssueStackLabels = {
    ...DEFAULT_ISSUE_STACK_LABELS,
    ...labelsProp,
    priority: { ...DEFAULT_ISSUE_STACK_LABELS.priority, ...labelsProp?.priority },
  };
  const total = issues.length;
  const [chosen, setChosen] = useUncontrolled<string | null>({
    value: currentId,
    defaultValue: defaultCurrentId,
    finalValue: null,
  });
  const lastIndex = useRef(0);
  const chosenIndex = issues.findIndex((issue) => issue.id === chosen);
  const index =
    chosenIndex === -1 ? Math.min(lastIndex.current, Math.max(total - 1, 0)) : chosenIndex;

  useEffect(() => {
    lastIndex.current = index;
  }, [index]);

  const [move, setMove] = useState<Move | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduceMotion = useReducedMotion();
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const delay = clampIssueStackInterval(interval);
  const ready = !loading && !error && total > 0;
  const paused = !autoPlay || hovered || focused || hidden || reduceMotion || total < 2 || !ready;

  useEffect(() => {
    const doc = typeof document === 'undefined' ? null : document;
    if (!doc) {
      return undefined;
    }
    const update = () => setHidden(doc.visibilityState === 'hidden');
    update();
    doc.addEventListener('visibilitychange', update);
    return () => doc.removeEventListener('visibilitychange', update);
  }, []);

  const go = (target: number, direction: Move['direction'], byPerson: boolean) => {
    if (total < 2) {
      return;
    }
    const next = wrapIssueIndex(target, total);
    if (next === index) {
      return;
    }
    const issue = issues[next];
    setMove((previous) => ({ from: index, direction, key: (previous?.key ?? 0) + 1 }));
    setChosen(issue.id);
    onCurrentChange?.(issue.id, issue, next);
    if (byPerson) {
      setAnnouncement(labels.slide(next + 1, total, issue.title));
    }
  };

  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });

  useEffect(() => {
    if (paused) {
      return undefined;
    }
    const timer = setTimeout(() => goRef.current(index + 1, 'next', false), delay);
    return () => clearTimeout(timer);
  }, [paused, index, delay, total]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => go(index + 1, 'next', true),
      ArrowDown: () => go(index + 1, 'next', true),
      ArrowLeft: () => go(index - 1, 'previous', true),
      ArrowUp: () => go(index - 1, 'previous', true),
      Home: () => go(0, 'previous', true),
      End: () => go(total - 1, 'next', true),
    };
    const action = keys[event.key];
    if (!action || total < 2) {
      return;
    }
    event.preventDefault();
    action();
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    swipe.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!Number.isFinite(dx) || Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) {
      return;
    }
    if (dx < 0) {
      go(index + 1, 'next', true);
    } else {
      go(index - 1, 'previous', true);
    }
  };

  const onBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  let stage: React.ReactNode;
  if (loading) {
    stage = (
      <Skeleton
        className={classes.skeleton}
        radius="var(--ae-issue-stack-card-radius, var(--ae-tool-radius))"
        role="status"
        aria-label={labels.loading}
      />
    );
  } else if (error) {
    stage = <ErrorMessage message={error} onRetry={onRetry} fullWidth />;
  } else if (total === 0) {
    stage = (
      <Box className={classes.empty}>
        <EmptyState
          icon={<IconInbox />}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      </Box>
    );
  } else {
    const behind = Math.min(total - 1, 3);
    const parity = (move?.key ?? 0) % 2 ? 'odd' : 'even';
    stage = (
      <>
        <Box
          className={classes.stage}
          role="region"
          aria-roledescription="carousel"
          aria-label={labels.region}
          tabIndex={0}
          data-variant={variant}
          data-single={total === 1 || undefined}
          data-pair={total === 2 || undefined}
          style={{ '--issue-stack-behind': behind } as React.CSSProperties}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            swipe.current = null;
          }}
        >
          {variant === 'cycle' && (
            <Paper variant="card" className={classes.sizer} aria-hidden inert>
              <IssueBody
                issue={issues[index]}
                labels={labels}
                locale={locale}
                interactive={false}
              />
            </Paper>
          )}
          {issues.map((issue, position) => {
            const offset = getIssueOffset(position, index, total);
            const current = offset === 0;
            const stacked = variant === 'stack';
            const leaving =
              stacked && move?.direction === 'next' && move.from === position && !current;
            const entering = stacked && move?.direction === 'previous' && current;
            return (
              <Paper
                key={issue.id}
                component="article"
                variant="card"
                className={classes.card}
                role="group"
                aria-roledescription="slide"
                aria-label={labels.slide(position + 1, total, issue.title)}
                aria-hidden={!current}
                inert={!current}
                data-current={current || undefined}
                data-pos={stacked ? (offset <= 3 ? offset : 'rest') : undefined}
                data-slot={stacked ? undefined : getCycleSlot(offset, total)}
                data-leave={leaving ? parity : undefined}
                data-enter={entering ? parity : undefined}
                style={{ zIndex: (total - offset) * 2 }}
              >
                {variant === 'cycle' && <IssueStrip issue={issue} />}
                <IssueBody issue={issue} labels={labels} locale={locale} interactive={current} />
              </Paper>
            );
          })}
          {variant === 'cycle' && total > 1 && (
            <UnstyledButton
              className={classes.step}
              data-side="above"
              aria-label={labels.next}
              title={issues[wrapIssueIndex(index + 1, total)].title}
              style={{ zIndex: total * 2 + 1 }}
              onClick={() => go(index + 1, 'next', true)}
            />
          )}
          {variant === 'cycle' && total > 2 && (
            <UnstyledButton
              className={classes.step}
              data-side="below"
              aria-label={labels.previous}
              title={issues[wrapIssueIndex(index - 1, total)].title}
              style={{ zIndex: total * 2 + 1 }}
              onClick={() => go(index - 1, 'previous', true)}
            />
          )}
        </Box>
        {variant === 'stack' && total > 1 && (
          <div className={classes.nav}>
            <ActionIcon
              variant="default"
              size="sm"
              aria-label={labels.previous}
              onClick={() => go(index - 1, 'previous', true)}
            >
              <IconChevronLeft size={16} className={classes.navIcon} />
            </ActionIcon>
            <span className={classes.count}>{labels.count(index + 1, total)}</span>
            <ActionIcon
              variant="default"
              size="sm"
              aria-label={labels.next}
              onClick={() => go(index + 1, 'next', true)}
            >
              <IconChevronRight size={16} className={classes.navIcon} />
            </ActionIcon>
          </div>
        )}
      </>
    );
  }

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-variant={variant}
      aria-busy={loading || undefined}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      {stage}
    </Box>
  );
});

IssueStack.displayName = 'IssueStack';
