import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Divider,
  EmptyState,
  Menu,
  Paper,
  ScrollArea,
  SegmentedControl,
  Skeleton,
  Text,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import {
  IconCheck,
  IconCircleCheck,
  IconCircleCheckFilled,
  IconFilter2,
  IconMessages,
  IconPlayerPlayFilled,
  IconX,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import {
  authorName,
  defaultFormatCommentTime,
  DEFAULT_COMMENTS_PANEL_LABELS,
  filterComments,
  getCommentKind,
  sortComments,
  toCommentTime,
  type CommentAuthor,
  type CommentDate,
  type CommentEditStatus,
  type CommentsFilter,
  type CommentsPanelLabels,
  type CommentsSort,
  type PanelComment,
} from './comments';
import { CommentComposer, CommentMeta, CommentText, useArrived } from './CommentParts';
import classes from './CommentsPanel.module.css';
import parts from './Comment.module.css';

export interface CommentsPanelProps {
  /** Comments: `{ id, author, createdAt?, text, kind?, resolved?, editStatus?, editError? }`; `text` starting with `/edit` is a runnable edit */
  comments: PanelComment[];
  /** Title of the panel, `labels.title` (`Comments`) by default */
  title?: React.ReactNode;
  /** Heading level of the title, `3` (`h3`) by default */
  titleOrder?: 2 | 3 | 4 | 5 | 6;
  /** Author of new comments; their avatar stands before the field */
  currentUser?: CommentAuthor;
  /** Shows the comment field; called with the trimmed text on Enter or Send. A rejected promise puts the text back and shows `labels.sendFailed` */
  onAdd?: (text: string) => void | Promise<unknown>;
  /** Shows Run edit on edits. A returned promise shows Running… until it settles, then Edit applied or Edit failed with its message, unless the comment has `editStatus` */
  onRunEdit?: (comment: PanelComment) => void | Promise<unknown>;
  /** Shows Undo next to Edit applied; a returned promise puts the edit back to Run edit when it resolves */
  onUndoEdit?: (comment: PanelComment) => void | Promise<unknown>;
  /** Called when a comment is resolved or reopened; `comment.resolved` controls the state when it is given */
  onResolvedChange?: (comment: PanelComment, resolved: boolean) => void;
  /** Shown filter when controlled: `all`, `questions` or `edits` */
  filter?: CommentsFilter;
  /** Shown filter when uncontrolled, `all` by default */
  defaultFilter?: CommentsFilter;
  /** Called when a filter is picked */
  onFilterChange?: (filter: CommentsFilter) => void;
  /** Order when controlled: `newest` or `oldest` first */
  sort?: CommentsSort;
  /** Order when uncontrolled, `newest` by default */
  defaultSort?: CommentsSort;
  /** Called when an order is picked */
  onSortChange?: (sort: CommentsSort) => void;
  /** Command that makes a comment a runnable edit, without the slash, `edit` by default */
  editCommand?: string;
  /** Shows a close button in the header */
  onClose?: () => void;
  /** Shows placeholders while the comments load */
  loading?: boolean;
  /** Message shown instead of the comments when they failed to load */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Text of the comment field when controlled */
  draft?: string;
  /** Text of the comment field when uncontrolled */
  defaultDraft?: string;
  /** Called on every change of the comment field and with `''` after a send */
  onDraftChange?: (draft: string) => void;
  /** Replaces the built-in comment field, for example with `InputBar` and its `completions` */
  composer?: React.ReactNode;
  /** Draws the card around the panel; turn it off inside a sidebar that already has a surface, `true` by default */
  withSurface?: boolean;
  /** Moment the relative times count from, now by default */
  now?: CommentDate;
  /** Formats the time of a comment, compact relative (`5min ago`) by default */
  formatTime?: (date: Date, now: Date) => string;
  /** Overrides of the default English labels */
  labels?: Partial<CommentsPanelLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

interface EditRun {
  status: CommentEditStatus;
  error?: string;
}

function isPromise(value: unknown): value is Promise<unknown> {
  return Boolean(value) && typeof (value as Promise<unknown>).then === 'function';
}

function errorText(reason: unknown): string | undefined {
  if (reason instanceof Error) {
    return reason.message;
  }
  return typeof reason === 'string' ? reason : undefined;
}

function EditActions({
  status,
  error,
  labels,
  onRun,
  onUndo,
}: {
  status: CommentEditStatus;
  error?: string;
  labels: CommentsPanelLabels;
  onRun?: () => void;
  onUndo?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const focusInside = useRef(false);

  useEffect(() => {
    const root = ref.current;
    if (!root || !focusInside.current || root.contains(document.activeElement)) {
      return;
    }
    const active = document.activeElement;
    if (active && active !== document.body && active.isConnected) {
      focusInside.current = false;
      return;
    }
    root.querySelector<HTMLElement>('button, [tabindex="-1"]')?.focus();
  }, [status]);

  if (status !== 'applied' && status !== 'failed' && !onRun && status !== 'running') {
    return null;
  }
  const running = status === 'running';

  return (
    <div
      ref={ref}
      className={classes.actions}
      data-failed={status === 'failed' || undefined}
      onFocus={() => {
        focusInside.current = true;
      }}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && !event.currentTarget.contains(next)) {
          focusInside.current = false;
        }
      }}
    >
      {status === 'applied' && (
        <>
          <span className={classes.applied} tabIndex={onUndo ? undefined : -1}>
            <IconCircleCheckFilled size={16} aria-hidden className={classes.appliedMark} />
            {labels.applied}
          </span>
          {onUndo && (
            <Button variant="subtle" color="gray" size="sm" onClick={onUndo}>
              {labels.undo}
            </Button>
          )}
        </>
      )}
      {status === 'failed' && (
        <>
          <span className={classes.failed} tabIndex={onRun ? undefined : -1}>
            <StatusMark status="error" size={14} />
            <span>{error ? `${labels.failed}: ${error}` : labels.failed}</span>
          </span>
          {onRun && (
            <Button variant="default" size="sm" onClick={onRun}>
              {labels.retry}
            </Button>
          )}
        </>
      )}
      {status !== 'applied' && status !== 'failed' && (
        <Button
          variant="default"
          size="sm"
          className={classes.run}
          data-running={running || undefined}
          aria-disabled={running || undefined}
          leftSection={
            running ? (
              <Spinner size={12} />
            ) : (
              <IconPlayerPlayFilled size={12} aria-hidden className={classes.play} />
            )
          }
          onClick={running ? undefined : onRun}
        >
          {running ? labels.running : labels.runEdit}
        </Button>
      )}
    </div>
  );
}

function CommentItem({
  comment,
  seen,
  now,
  formatTime,
  resolved,
  edit,
  isEdit,
  labels,
  onResolve,
  onRun,
  onUndo,
}: {
  comment: PanelComment;
  seen: Set<string>;
  now: Date;
  formatTime: (date: Date, now: Date) => string;
  resolved: boolean;
  edit: EditRun;
  isEdit: boolean;
  labels: CommentsPanelLabels;
  onResolve?: () => void;
  onRun?: () => void;
  onUndo?: () => void;
}) {
  const fresh = useArrived(seen, comment.id);
  return (
    <li
      className={classes.item}
      data-fresh={fresh || undefined}
      data-resolved={resolved || undefined}
    >
      <CommentMeta
        author={comment.author}
        createdAt={comment.createdAt}
        now={now}
        formatTime={formatTime}
        muted={resolved}
        aside={
          onResolve && (
            <ActionIcon
              variant="subtle"
              color="gray"
              size="xs"
              className={classes.resolve}
              aria-pressed={resolved}
              aria-label={resolved ? labels.reopen : labels.resolve}
              title={resolved ? labels.reopen : labels.resolve}
              onClick={onResolve}
            >
              <IconCircleCheck size={16} aria-hidden />
            </ActionIcon>
          )
        }
      />
      <CommentText text={comment.text} className={cx(parts.text, classes.text)} />
      {isEdit && (
        <EditActions
          status={edit.status}
          error={edit.error}
          labels={labels}
          onRun={onRun}
          onUndo={onUndo}
        />
      )}
    </li>
  );
}

/** Comment feed beside a document: filters, sort, resolve, runnable /edit commands and a comment field */
export function CommentsPanel({
  comments,
  title,
  titleOrder = 3,
  currentUser,
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolvedChange,
  filter: filterProp,
  defaultFilter = 'all',
  onFilterChange,
  sort: sortProp,
  defaultSort = 'newest',
  onSortChange,
  editCommand = 'edit',
  onClose,
  loading = false,
  error,
  onRetry,
  draft,
  defaultDraft,
  onDraftChange,
  composer,
  withSurface = true,
  now: nowProp,
  formatTime = defaultFormatCommentTime,
  labels: labelsProp,
  className,
  style,
}: CommentsPanelProps) {
  const labels = { ...DEFAULT_COMMENTS_PANEL_LABELS, ...labelsProp };
  const titleId = useId();
  const nowTime = toCommentTime(nowProp);
  const now = nowTime === null ? new Date() : new Date(nowTime);

  const [filter, setFilter] = useUncontrolled<CommentsFilter>({
    value: filterProp,
    defaultValue: defaultFilter,
    finalValue: 'all',
    onChange: onFilterChange,
  });
  const [sort, setSort] = useUncontrolled<CommentsSort>({
    value: sortProp,
    defaultValue: defaultSort,
    finalValue: 'newest',
    onChange: onSortChange,
  });
  const [value, setValue] = useUncontrolled({
    value: draft,
    defaultValue: defaultDraft,
    finalValue: '',
    onChange: onDraftChange,
  });
  const [runs, setRuns] = useState<Record<string, EditRun>>({});
  const [resolvedLocal, setResolvedLocal] = useState<Record<string, boolean>>({});
  const [announcement, setAnnouncement] = useState('');
  const barRef = useRef<HTMLDivElement>(null);
  const focusFilter = useRef(false);

  useEffect(() => {
    if (!focusFilter.current) {
      return;
    }
    focusFilter.current = false;
    barRef.current?.querySelector<HTMLInputElement>(`input[value="${filter}"]`)?.focus();
  }, [filter]);

  const [seen] = useState(() => new Set<string>());
  const known = useRef<Set<string> | null>(null);
  if (known.current === null && !loading) {
    known.current = new Set(comments.map((comment) => comment.id));
    known.current.forEach((id) => seen.add(id));
  }
  useEffect(() => {
    if (!known.current) {
      return;
    }
    const arrived = comments.filter((comment) => !known.current?.has(comment.id));
    arrived.forEach((comment) => known.current?.add(comment.id));
    const fromOthers = arrived.filter(
      (comment) =>
        !currentUser ||
        (currentUser.id
          ? comment.author.id !== currentUser.id
          : comment.author.name !== currentUser.name)
    );
    if (fromOthers.length > 0) {
      setAnnouncement(labels.announceComment(authorName(fromOthers[fromOthers.length - 1].author)));
    }
  }, [comments, currentUser, labels]);

  const editOf = (comment: PanelComment): EditRun =>
    comment.editStatus !== undefined
      ? { status: comment.editStatus, error: comment.editError }
      : (runs[comment.id] ?? { status: 'idle' });
  const isResolved = (comment: PanelComment) =>
    comment.resolved ?? resolvedLocal[comment.id] ?? false;

  const visible = useMemo(
    () => sortComments(filterComments(comments, filter, editCommand), sort),
    [comments, filter, editCommand, sort]
  );
  const editsToRun = comments.filter(
    (comment) =>
      getCommentKind(comment, editCommand) === 'edit' &&
      !isResolved(comment) &&
      editOf(comment).status !== 'applied'
  ).length;

  const setRun = (id: string, run: EditRun) => setRuns((current) => ({ ...current, [id]: run }));

  const runEdit = (comment: PanelComment) => {
    if (!onRunEdit) {
      return;
    }
    const result = onRunEdit(comment);
    if (comment.editStatus !== undefined || !isPromise(result)) {
      return;
    }
    setRun(comment.id, { status: 'running' });
    result.then(
      () => {
        setRun(comment.id, { status: 'applied' });
        setAnnouncement(labels.announceApplied);
      },
      (reason: unknown) => {
        setRun(comment.id, { status: 'failed', error: errorText(reason) });
        setAnnouncement(labels.announceFailed);
      }
    );
  };

  const undoEdit = (comment: PanelComment) => {
    if (!onUndoEdit) {
      return;
    }
    const result = onUndoEdit(comment);
    if (comment.editStatus !== undefined) {
      return;
    }
    if (isPromise(result)) {
      result.then(
        () => setRun(comment.id, { status: 'idle' }),
        () => undefined
      );
    } else {
      setRun(comment.id, { status: 'idle' });
    }
  };

  const toggleResolved = (comment: PanelComment) => {
    const next = !isResolved(comment);
    if (comment.resolved === undefined) {
      setResolvedLocal((current) => ({ ...current, [comment.id]: next }));
    }
    onResolvedChange?.(comment, next);
  };

  const filters: { value: CommentsFilter; label: React.ReactNode }[] = [
    { value: 'all', label: labels.all },
    { value: 'questions', label: labels.questions },
    {
      value: 'edits',
      label: (
        <span className={classes.filterLabel}>
          {labels.edits}
          {editsToRun > 0 && (
            <>
              <Badge
                key={editsToRun}
                size="xs"
                variant="light"
                color="gray"
                className={classes.count}
                aria-hidden
              >
                {editsToRun}
              </Badge>
              <VisuallyHidden component="span">, {labels.editsCount(editsToRun)}</VisuallyHidden>
            </>
          )}
        </span>
      ),
    },
  ];

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.skeleton} aria-hidden>
          {[0, 1, 2].map((row) => (
            <div key={row} className={classes.skeletonItem}>
              <div className={classes.skeletonMeta}>
                <Skeleton circle height={20} animate={false} />
                <Skeleton height={10} width="35%" animate={false} />
              </div>
              <Skeleton
                height={10}
                width={row === 1 ? '50%' : '80%'}
                animate={false}
                className={parts.indent}
              />
            </div>
          ))}
        </div>
      );
    }
    if (error) {
      return (
        <div className={classes.state}>
          <ErrorMessage
            layout="row"
            fullWidth
            message={error}
            onRetry={onRetry}
            labels={{ retry: labels.retry }}
          />
        </div>
      );
    }
    if (comments.length === 0) {
      return (
        <div className={classes.state}>
          <EmptyState
            size="sm"
            icon={<IconMessages />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </div>
      );
    }
    if (visible.length === 0 && filter !== 'all') {
      return (
        <div className={classes.emptyFilter}>
          <Text component="p" className={classes.emptyFilterText}>
            {labels.emptyFilter(filter)}
          </Text>
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              focusFilter.current = true;
              setFilter('all');
            }}
          >
            {labels.showAll}
          </Button>
        </div>
      );
    }
    return (
      <ScrollArea.Autosize className={classes.scroll} scrollbars="y" type="hover">
        <ul className={classes.list}>
          {visible.map((comment, i) => (
            <React.Fragment key={comment.id}>
              {i > 0 && <Divider component="li" role="presentation" className={classes.divider} />}
              <CommentItem
                comment={comment}
                seen={seen}
                now={now}
                formatTime={formatTime}
                resolved={isResolved(comment)}
                edit={editOf(comment)}
                isEdit={getCommentKind(comment, editCommand) === 'edit'}
                labels={labels}
                onResolve={
                  onResolvedChange || comment.resolved === undefined
                    ? () => toggleResolved(comment)
                    : undefined
                }
                onRun={onRunEdit ? () => runEdit(comment) : undefined}
                onUndo={onUndoEdit ? () => undoEdit(comment) : undefined}
              />
            </React.Fragment>
          ))}
        </ul>
      </ScrollArea.Autosize>
    );
  };

  const showComposer = !loading && !error && (composer !== undefined || onAdd !== undefined);
  const Heading = `h${titleOrder}` as const;

  return (
    <Paper
      component="section"
      variant={withSurface ? 'card' : undefined}
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
      data-with-surface={withSurface || undefined}
    >
      <header className={classes.head}>
        <Heading id={titleId} className={classes.title}>
          {title ?? labels.title}
        </Heading>
        {onClose && (
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-label={labels.close}
            className={classes.close}
            onClick={onClose}
          >
            <IconX size={16} aria-hidden />
          </ActionIcon>
        )}
      </header>
      {!loading && !error && comments.length > 0 && (
        <div ref={barRef} className={classes.bar}>
          <SegmentedControl
            size="sm"
            data={filters}
            value={filter}
            onChange={(next) => setFilter(next as CommentsFilter)}
            aria-label={labels.filter}
            className={classes.filters}
          />
          <Menu position="bottom-end">
            <Menu.Target>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                aria-label={labels.sort}
                className={classes.sort}
              >
                <IconFilter2 size={16} aria-hidden />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.RadioGroup value={sort} onChange={(next) => setSort(next as CommentsSort)}>
                {(['newest', 'oldest'] as const).map((order) => (
                  <Menu.RadioItem
                    key={order}
                    value={order}
                    closeMenuOnClick
                    classNames={{ itemIndicator: classes.sortIndicator }}
                    rightSection={
                      sort === order ? (
                        <IconCheck size={14} aria-hidden className={classes.sortCheck} />
                      ) : undefined
                    }
                  >
                    {labels[order]}
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Dropdown>
          </Menu>
        </div>
      )}
      <Divider className={classes.rule} />
      <div className={classes.body}>{renderBody()}</div>
      {showComposer && (
        <>
          <Divider className={classes.rule} />
          <div className={classes.footer}>
            {composer ?? (
              <CommentComposer
                value={value}
                onChange={setValue}
                onSubmit={(text) => onAdd?.(text)}
                placeholder={labels.placeholder(editCommand)}
                fieldLabel={labels.field}
                sendLabel={labels.send}
                failedLabel={labels.sendFailed}
                author={currentUser}
                sendClassName={classes.send}
              />
            )}
          </div>
        </>
      )}
      <VisuallyHiddenStatus>{loading ? labels.loading : announcement}</VisuallyHiddenStatus>
    </Paper>
  );
}

CommentsPanel.displayName = 'CommentsPanel';
