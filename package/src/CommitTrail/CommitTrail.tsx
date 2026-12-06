import React, { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  CopyButton,
  Divider,
  EmptyState,
  Menu,
  Paper,
  ScrollArea,
  Skeleton,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useInterval, useUncontrolled } from '@mantine/hooks';
import {
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconCopy,
  IconFileText,
  IconGitBranch,
  IconGitCommit,
} from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { DiffStats } from '../diff/DiffMeta';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Unfold } from '../primitives/Unfold/Unfold';
import { toDate } from '../sessions/format-relative-time';
import type { SessionDate } from '../sessions/types';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import {
  authorName,
  collectPending,
  commitAuthors,
  countLanded,
  DEFAULT_COMMIT_TRAIL_LABELS,
  findCommit,
  findParentMerge,
  formatCommitAge,
  formatCommitDate,
  isMerge,
  parseCommitMessage,
  plainCommitMessage,
  resolveCommitKind,
  shortHash,
  validDate,
  type CommitAuthor,
  type CommitKindMeta,
  type CommitTrailLabels,
  type TrailCommit,
} from './commit-trail';
import classes from './CommitTrail.module.css';

export interface CommitTrailProps {
  /** Commits of the branch, newest first; a merge carries the commits it brought in on `commits` */
  commits: TrailCommit[];
  /** Header title; the current branch, or `labels.title` without branches */
  title?: React.ReactNode;
  /** Count in the header; the landed commits of the list by default, set it with `hasMore` */
  total?: number;
  /** Branches to switch between; with two or more the title opens a menu */
  branches?: string[];
  /** Controlled current branch */
  branch?: string;
  /** Current branch in uncontrolled mode, the first of `branches` by default */
  defaultBranch?: string;
  /** Called with the picked branch; swap `commits` on it */
  onBranchChange?: (branch: string) => void;
  /** Controlled id of the open commit, `null` for none; a merge folds through `expanded` and is never open */
  open?: string | null;
  /** Id of the open commit in uncontrolled mode */
  defaultOpen?: string | null;
  /** Called with the id of the commit that opens, or `null` */
  onOpenChange?: (id: string | null) => void;
  /** Controlled ids of the merges that show their commits */
  expanded?: string[];
  /** Ids of the merges that show their commits in uncontrolled mode; all folded by default */
  defaultExpanded?: string[];
  /** Called with the ids of the merges that show their commits */
  onExpandedChange?: (ids: string[]) => void;
  /** More about the names in backticks, shown in their tooltip: `{ "queue.ts": "src/webhooks/queue.ts" }` */
  refs?: Record<string, string>;
  /** Renames a kind or adds one with its colour: `{ feat: { label: "New" }, ui: { label: "UI", color: "pink" } }` */
  kinds?: Record<string, CommitKindMeta>;
  /** Older commits exist: the trail runs on past the last one and fades */
  hasMore?: boolean;
  /** The list scrolls past this height in px */
  maxHeight?: number;
  /** Reference time of the ages; the current time, refreshed every minute, by default */
  now?: SessionDate;
  /** Locale of the full dates in an open commit, `en-US` by default */
  locale?: string;
  /** Formats the age on the right of a row instead of `now`, `4m`, `2h`, `3d` */
  formatTime?: (at: Date, now: Date) => string;
  /** Shows placeholder rows while the commits load */
  loading?: boolean;
  /** Message shown instead of the commits when they could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<CommitTrailLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 4;
const TICK = 60_000;
const ENTER_STAGGER_LIMIT = 8;

interface TrailContext {
  labels: CommitTrailLabels;
  refs?: Record<string, string>;
  kinds?: Record<string, CommitKindMeta>;
  locale: string;
  openId: string | null;
  expandedIds: string[];
  focusId: string | null;
  landed: Set<string>;
  ageOf: (at: SessionDate | undefined) => string;
  toggleOpen: (id: string) => void;
  toggleExpanded: (id: string) => void;
  onRowFocus: (id: string) => void;
}

function CheckMark() {
  return (
    <svg viewBox="0 0 16 16" className={classes.check} aria-hidden>
      <path d="M5.4 8.3 7.3 10.1 10.8 6.2" pathLength={1} />
    </svg>
  );
}

function Marker({ commit, landed }: { commit: TrailCommit; landed: boolean }) {
  if (commit.pending) {
    return (
      <span className={classes.marker} data-state="pending" aria-hidden>
        <Spinner size={16} className={classes.spinner} />
      </span>
    );
  }
  return (
    <span
      className={classes.marker}
      data-state="done"
      data-landed={landed || undefined}
      aria-hidden
    >
      <CheckMark />
    </span>
  );
}

function RefChip({
  name,
  kind,
  detail,
  labels,
}: {
  name: string;
  kind: 'file' | 'branch';
  detail?: string;
  labels: CommitTrailLabels;
}) {
  const Icon = kind === 'file' ? IconFileText : IconGitBranch;
  return (
    <Tooltip
      openDelay={400}
      label={
        <span className={classes.tip}>
          <Icon size={12} className={classes.tipIcon} aria-hidden />
          <span className={classes.tipName}>{name}</span>
          <span className={classes.tipDetail}>
            {detail ?? (kind === 'file' ? labels.file : labels.branch)}
          </span>
        </span>
      }
    >
      <span className={classes.ref} data-ref={kind}>
        <Icon size={11} className={classes.refIcon} aria-hidden />
        <span>{name}</span>
      </span>
    </Tooltip>
  );
}

function Message({ commit, ctx }: { commit: TrailCommit; ctx: TrailContext }) {
  const text = commit.message.trim() ? commit.message : ctx.labels.untitled;
  const parts = parseCommitMessage(text);
  return (
    <span className={classes.message} dir="auto">
      {parts.map((part, index) =>
        part.type === 'text' ? (
          <span key={index} title={plainCommitMessage(text)}>
            {part.text}
          </span>
        ) : (
          <RefChip
            key={index}
            name={part.text}
            kind={part.ref}
            detail={ctx.refs?.[part.text]}
            labels={ctx.labels}
          />
        )
      )}
    </span>
  );
}

function AuthorMark({ author }: { author: CommitAuthor }) {
  if (author.agent) {
    return (
      <AgentAvatar
        agent={{
          name: author.name,
          displayName: author.displayName,
          color: author.color,
          icon: author.icon,
        }}
        size={16}
        className={classes.mark}
      />
    );
  }
  if (author.avatar) {
    return <Avatar src={author.avatar} size={16} radius="xl" alt="" className={classes.mark} />;
  }
  return null;
}

function Details({ commit, ctx }: { commit: TrailCommit; ctx: TrailContext }) {
  const { labels } = ctx;
  const date = formatCommitDate(commit.at, ctx.locale);
  const iso = validDate(commit.at)?.toISOString();
  const hasDiff = commit.additions !== undefined || commit.deletions !== undefined;
  return (
    <div className={classes.info}>
      <div className={classes.line}>
        <span className={classes.by}>
          <AuthorMark author={commit.author} />
          <span className={classes.name} dir="auto">
            {authorName(commit.author)}
          </span>
          {commit.coAuthor && (
            <>
              <span className={classes.with}>{labels.with}</span>
              <AuthorMark author={commit.coAuthor} />
              <span className={classes.name} dir="auto">
                {authorName(commit.coAuthor)}
              </span>
            </>
          )}
        </span>
        {date && (
          <>
            <span className={classes.sep} aria-hidden>
              ·
            </span>
            <time className={classes.date} dateTime={iso}>
              {date}
            </time>
          </>
        )}
      </div>
      <div className={classes.line}>
        <code className={classes.hash} title={commit.id}>
          {shortHash(commit.id)}
        </code>
        <CopyButton value={commit.id} timeout={1500}>
          {({ copied, copy }) => (
            <ActionIcon
              variant="subtle"
              size="sm"
              className={classes.copy}
              data-copied={copied || undefined}
              aria-label={copied ? labels.copied : labels.copyHash}
              title={copied ? labels.copied : labels.copyHash}
              onClick={copy}
            >
              {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
            </ActionIcon>
          )}
        </CopyButton>
        {commit.files !== undefined && (
          <>
            <span className={classes.sep} aria-hidden>
              ·
            </span>
            <span className={classes.files}>{labels.files(commit.files)}</span>
          </>
        )}
        {hasDiff && (
          <DiffStats additions={commit.additions ?? 0} deletions={commit.deletions ?? 0} />
        )}
      </div>
      {commit.body && (
        <p className={classes.body} dir="auto">
          {commit.body}
        </p>
      )}
    </div>
  );
}

function RowEnd({ commit, ctx }: { commit: TrailCommit; ctx: TrailContext }) {
  const kind = commit.pending ? undefined : resolveCommitKind(commit.kind, ctx.labels, ctx.kinds);
  return (
    <span className={classes.end}>
      {kind && (
        <Badge
          component="span"
          size="xs"
          variant="light"
          color={kind.color}
          className={classes.kind}
          title={kind.label}
        >
          {kind.label}
        </Badge>
      )}
      <span className={classes.time}>
        {commit.pending ? (
          <span className={classes.committing}>{ctx.labels.committing}</span>
        ) : (
          <time dateTime={validDate(commit.at)?.toISOString()}>{ctx.ageOf(commit.at)}</time>
        )}
      </span>
    </span>
  );
}

function SubItem({
  commit,
  index,
  ctx,
}: {
  commit: TrailCommit;
  index: number;
  ctx: TrailContext;
}) {
  const detailsId = useId();
  const open = ctx.openId === commit.id;
  const dim = ctx.openId !== null && !open;
  return (
    <li
      className={classes.sub}
      data-open={open || undefined}
      data-dim={dim || undefined}
      data-pending={commit.pending || undefined}
      style={{ '--commit-trail-index': index } as React.CSSProperties}
    >
      {commit.pending ? (
        <div
          className={classes.subRow}
          role="group"
          aria-label={ctx.labels.pendingRow(
            authorName(commit.author),
            plainCommitMessage(commit.message)
          )}
        >
          <span className={classes.dot} aria-hidden />
          <Message commit={commit} ctx={ctx} />
          <RowEnd commit={commit} ctx={ctx} />
        </div>
      ) : (
        <>
          <UnstyledButton
            className={classes.subRow}
            data-commit-row={commit.id}
            tabIndex={ctx.focusId === commit.id ? 0 : -1}
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => ctx.toggleOpen(commit.id)}
            onFocus={() => ctx.onRowFocus(commit.id)}
          >
            <span className={classes.dot} aria-hidden />
            <Message commit={commit} ctx={ctx} />
            <VisuallyHidden component="span">{` – ${commitAuthors(commit, ctx.labels)}`}</VisuallyHidden>
            <RowEnd commit={commit} ctx={ctx} />
          </UnstyledButton>
          <Unfold id={detailsId} open={open} className={classes.details} data-sub>
            <Details commit={commit} ctx={ctx} />
          </Unfold>
        </>
      )}
    </li>
  );
}

function Wire() {
  return (
    <span className={classes.wire} aria-hidden>
      <svg className={classes.bend} viewBox="0 0 14 12" preserveAspectRatio="none">
        <path d="M1 0 C1 6 13 4 13 12" />
      </svg>
      <span className={classes.spine} />
      <svg className={classes.bend} data-end viewBox="0 0 14 12" preserveAspectRatio="none">
        <path d="M13 0 C13 8 1 6 1 12" />
      </svg>
    </span>
  );
}

function CommitItem({
  commit,
  index,
  ctx,
}: {
  commit: TrailCommit;
  index: number;
  ctx: TrailContext;
}) {
  const panelId = useId();
  const merge = isMerge(commit);
  const open = ctx.openId === commit.id;
  const expanded = merge && ctx.expandedIds.includes(commit.id);
  const dim = ctx.openId !== null && !open;
  const landed = ctx.landed.has(commit.id);
  const authors = commitAuthors(commit, ctx.labels);
  const style = {
    '--commit-trail-index': Math.min(index, ENTER_STAGGER_LIMIT),
  } as React.CSSProperties;

  if (commit.pending) {
    return (
      <li className={classes.item} data-pending style={style}>
        <div
          className={classes.row}
          role="group"
          aria-label={ctx.labels.pendingRow(authors, plainCommitMessage(commit.message))}
        >
          <Marker commit={commit} landed={false} />
          <Message commit={commit} ctx={ctx} />
          <RowEnd commit={commit} ctx={ctx} />
        </div>
      </li>
    );
  }

  return (
    <li
      className={classes.item}
      data-open={open || undefined}
      data-dim={dim || undefined}
      data-merge={merge || undefined}
      data-expanded={expanded || undefined}
      style={style}
    >
      <UnstyledButton
        className={classes.row}
        data-commit-row={commit.id}
        tabIndex={ctx.focusId === commit.id ? 0 : -1}
        aria-expanded={merge ? expanded : open}
        aria-controls={panelId}
        onClick={() => (merge ? ctx.toggleExpanded(commit.id) : ctx.toggleOpen(commit.id))}
        onFocus={() => ctx.onRowFocus(commit.id)}
      >
        <Marker commit={commit} landed={landed} />
        <Message commit={commit} ctx={ctx} />
        {commit.tag && (
          <span className={classes.tag} title={commit.tag}>
            {commit.tag}
          </span>
        )}
        {merge && <IconChevronRight size={12} className={classes.fold} aria-hidden />}
        <VisuallyHidden component="span">
          {merge
            ? ` – ${authors}, ${ctx.labels.merged(commit.commits?.length ?? 0)}`
            : ` – ${authors}`}
        </VisuallyHidden>
        <RowEnd commit={commit} ctx={ctx} />
      </UnstyledButton>
      {merge ? (
        <>
          <Wire />
          <Unfold id={panelId} open={expanded} className={classes.subs}>
            <ol className={classes.subList}>
              {commit.commits?.map((child, childIndex) => (
                <SubItem key={child.id} commit={child} index={childIndex} ctx={ctx} />
              ))}
            </ol>
          </Unfold>
        </>
      ) : (
        <Unfold id={panelId} open={open} className={classes.details}>
          <Details commit={commit} ctx={ctx} />
        </Unfold>
      )}
    </li>
  );
}

function visibleRowIds(commits: TrailCommit[], expanded: string[]): string[] {
  const ids: string[] = [];
  for (const commit of commits) {
    if (commit.pending) {
      continue;
    }
    ids.push(commit.id);
    if (isMerge(commit) && expanded.includes(commit.id)) {
      for (const child of commit.commits ?? []) {
        if (!child.pending) {
          ids.push(child.id);
        }
      }
    }
  }
  return ids;
}

function useLanded(commits: TrailCommit[]) {
  const pendingBefore = useRef<Set<string>>(collectPending(commits));
  const [landed, setLanded] = useState<Set<string>>(() => new Set());
  const [announced, setAnnounced] = useState<TrailCommit | undefined>(undefined);

  useEffect(() => {
    const pendingNow = collectPending(commits);
    const arrived = [...pendingBefore.current].filter((id) => !pendingNow.has(id));
    pendingBefore.current = pendingNow;
    const found = arrived
      .map((id) => findCommit(commits, id))
      .filter((commit): commit is TrailCommit => commit !== undefined);
    if (found.length > 0) {
      setLanded((current) => new Set([...current, ...found.map((commit) => commit.id)]));
      setAnnounced(found[found.length - 1]);
    }
  }, [commits]);

  return { landed, announced };
}

/** Vertical trail of the commits of a branch: one line per commit that opens to its details; merges fold the commits they brought in */
export const CommitTrail = memo(function CommitTrail({
  commits,
  title,
  total,
  branches,
  branch: branchProp,
  defaultBranch,
  onBranchChange,
  open: openProp,
  defaultOpen,
  onOpenChange,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  refs,
  kinds,
  hasMore = false,
  maxHeight,
  now: nowProp,
  locale = 'en-US',
  formatTime,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: CommitTrailProps) {
  const labels = useMemo(() => ({ ...DEFAULT_COMMIT_TRAIL_LABELS, ...labelsProp }), [labelsProp]);
  const titleId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const [branch, setBranch] = useUncontrolled<string | undefined>({
    value: branchProp,
    defaultValue: defaultBranch,
    finalValue: branches?.[0],
    onChange: (value) => {
      if (value !== undefined) {
        onBranchChange?.(value);
      }
    },
  });
  const [openValue, setOpen] = useUncontrolled<string | null>({
    value: openProp,
    defaultValue: defaultOpen,
    finalValue: null,
    onChange: onOpenChange,
  });
  const [expandedValue, setExpanded] = useUncontrolled<string[]>({
    value: expandedProp,
    defaultValue: defaultExpanded,
    finalValue: [],
    onChange: onExpandedChange,
  });
  const [focusValue, setFocus] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const live = nowProp === undefined;
  const ticker = useInterval(() => setTick((value) => value + 1), TICK);
  const { start: startTicker, stop: stopTicker } = ticker;
  useEffect(() => {
    if (live) {
      startTicker();
    } else {
      stopTicker();
    }
    return stopTicker;
  }, [live, startTicker, stopTicker]);

  const { landed, announced } = useLanded(commits);
  const nowDate = toDate(nowProp ?? new Date());
  const expandedIds = expandedValue ?? [];
  const openCommit = openValue ? findCommit(commits, openValue) : undefined;
  const rowIds = visibleRowIds(commits, expandedIds);
  const openId =
    openCommit && !isMerge(openCommit) && rowIds.includes(openCommit.id) ? openCommit.id : null;
  const focusId = focusValue && rowIds.includes(focusValue) ? focusValue : (rowIds[0] ?? null);
  const branchName = branch ?? (typeof title === 'string' ? title : undefined);
  const heading = title ?? branch ?? labels.title;

  const ageOf = useCallback(
    (at: SessionDate | undefined) => {
      const date = validDate(at);
      if (formatTime && date) {
        return formatTime(date, nowDate);
      }
      return formatCommitAge(at, nowDate, labels);
    },
    [formatTime, nowDate, labels]
  );

  const focusRow = (id: string) => {
    setFocus(id);
    window.requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLElement>(`[data-commit-row="${CSS.escape(id)}"]`)?.focus();
    });
  };

  const toggleOpen = (id: string) => setOpen(openId === id ? null : id);

  const toggleExpanded = (id: string) => {
    const next = expandedIds.includes(id)
      ? expandedIds.filter((value) => value !== id)
      : [...expandedIds, id];
    if (!next.includes(id) && openId && findParentMerge(commits, openId)?.id === id) {
      setOpen(null);
    }
    setExpanded(next);
  };

  const ctx: TrailContext = {
    labels,
    refs,
    kinds,
    locale,
    openId,
    expandedIds,
    focusId,
    landed,
    ageOf,
    toggleOpen,
    toggleExpanded,
    onRowFocus: setFocus,
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLOListElement>) => {
    const target = event.target as HTMLElement;
    const currentId = target.closest<HTMLElement>('[data-commit-row]')?.dataset.commitRow;
    if (event.key === 'Escape') {
      const holder =
        target.closest<HTMLElement>('[data-commit-row]') ??
        target.closest('li')?.querySelector<HTMLElement>('[data-commit-row]');
      const id = holder?.dataset.commitRow;
      if (openId && (id === openId || !id)) {
        event.preventDefault();
        setOpen(null);
        focusRow(openId);
        return;
      }
      if (id) {
        const parent = findParentMerge(commits, id);
        const merge = parent ?? findCommit(commits, id);
        if (merge && isMerge(merge) && expandedIds.includes(merge.id)) {
          event.preventDefault();
          toggleExpanded(merge.id);
          focusRow(merge.id);
        }
      }
      return;
    }
    if (!currentId || target.dataset.commitRow === undefined) {
      return;
    }
    const index = rowIds.indexOf(currentId);
    let next: string | undefined;
    if (event.key === 'ArrowDown') {
      next = rowIds[Math.min(index + 1, rowIds.length - 1)];
    } else if (event.key === 'ArrowUp') {
      next = rowIds[Math.max(index - 1, 0)];
    } else if (event.key === 'Home') {
      next = rowIds[0];
    } else if (event.key === 'End') {
      next = rowIds[rowIds.length - 1];
    }
    if (next !== undefined) {
      event.preventDefault();
      focusRow(next);
    }
  };

  const count = total ?? countLanded(commits);
  const withData = !loading && !error;
  const switchable = (branches?.length ?? 0) > 1 && title === undefined;

  const renderTitle = () => {
    if (switchable && branch) {
      return (
        <Menu position="bottom-start" offset={4}>
          <Menu.Target>
            <UnstyledButton
              className={classes.switch}
              aria-label={`${labels.switchBranch}: ${branch}`}
            >
              <span id={titleId} className={classes.title} dir="auto">
                {branch}
              </span>
              <IconChevronDown size={12} className={classes.switchIcon} aria-hidden />
            </UnstyledButton>
          </Menu.Target>
          <Menu.Dropdown aria-label={labels.switchBranch}>
            {branches?.map((name) => (
              <Menu.Item
                key={name}
                aria-current={name === branch || undefined}
                rightSection={
                  name === branch ? (
                    <IconCheck size={14} className={classes.optionTick} aria-hidden />
                  ) : undefined
                }
                onClick={() => {
                  if (name !== branch) {
                    setBranch(name);
                    setOpen(null);
                  }
                }}
              >
                <span className={classes.optionName} dir="auto" title={name}>
                  {name}
                </span>
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      );
    }
    return (
      <span id={titleId} className={classes.title} dir="auto">
        {heading}
      </span>
    );
  };

  const renderList = () => {
    if (commits.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconGitCommit />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    const list = (
      <ol
        ref={listRef}
        className={classes.list}
        aria-label={labels.branchCommits(branchName ?? labels.title)}
        data-more={hasMore || undefined}
        onKeyDown={onKeyDown}
      >
        {commits.map((commit, index) => (
          <CommitItem key={commit.id} commit={commit} index={index} ctx={ctx} />
        ))}
      </ol>
    );
    return (
      <>
        {maxHeight ? (
          <ScrollArea.Autosize
            mah={maxHeight}
            type="auto"
            scrollbars="y"
            offsetScrollbars={false}
            classNames={{ content: classes.scrollContent }}
          >
            {list}
          </ScrollArea.Autosize>
        ) : (
          list
        )}
        {hasMore && <VisuallyHidden component="p">{labels.older}</VisuallyHidden>}
      </>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <ul className={classes.list} aria-label={labels.loading} aria-busy>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <li key={index} className={classes.item} data-skeleton>
              <div className={classes.row}>
                <Skeleton circle className={classes.skeletonMarker} />
                <Skeleton className={classes.skeletonLine} data-index={index % 3} />
              </div>
            </li>
          ))}
        </ul>
      );
    }
    if (error) {
      return (
        <ErrorMessage
          layout="row"
          fullWidth
          message={error}
          onRetry={onRetry}
          className={classes.error}
        />
      );
    }
    return renderList();
  };

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <Paper variant="card" className={classes.card}>
        <div className={classes.header}>
          {renderTitle()}
          {withData && commits.length > 0 && (
            <span className={classes.count}>{labels.commits(count)}</span>
          )}
        </div>
        <Divider className={classes.headerRule} />
        <div className={classes.panel}>{renderBody()}</div>
      </Paper>
      <VisuallyHidden component="span" aria-live="polite">
        {announced
          ? labels.landed(
              commitAuthors(announced, labels),
              plainCommitMessage(announced.message) || labels.untitled
            )
          : ''}
      </VisuallyHidden>
    </Box>
  );
});

CommitTrail.displayName = 'CommitTrail';
