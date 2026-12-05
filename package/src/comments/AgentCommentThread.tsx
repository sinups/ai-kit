import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ActionIcon,
  Divider,
  EmptyState,
  Paper,
  ScrollArea,
  Skeleton,
  UnstyledButton,
} from '@mantine/core';
import { useReducedMotion, useUncontrolled } from '@mantine/hooks';
import { IconChevronDown, IconMessageCircle, IconX } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Markdown } from '../Markdown/Markdown';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { Unfold } from '../primitives/Unfold/Unfold';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { TextShimmer } from '../TextShimmer/TextShimmer';
import { cx } from '../utils/cx';
import {
  authorName,
  defaultFormatCommentTime,
  DEFAULT_AGENT_COMMENT_THREAD_LABELS,
  toCommentTime,
  type AgentCommentThreadLabels,
  type CommentAuthor,
  type CommentDate,
  type CommentReport,
  type ThreadMessage,
} from './comments';
import { CommentComposer, CommentMeta, CommentText, useArrived } from './CommentParts';
import classes from './AgentCommentThread.module.css';
import parts from './Comment.module.css';

export interface AgentCommentThreadProps {
  /** Messages in the order they were written: `{ id, author, createdAt?, text?, markdown?, report?, pending? }` */
  messages: ThreadMessage[];
  /** Title of the card, `labels.title` (`Comment`) by default */
  title?: React.ReactNode;
  /** Heading level of the title, `3` (`h3`) by default */
  titleOrder?: 2 | 3 | 4 | 5 | 6;
  /** Shows a close button in the header */
  onClose?: () => void;
  /** Shows the reply field; called with the trimmed text on Enter or Send. A rejected promise puts the text back and shows `labels.sendFailed` */
  onReply?: (text: string) => void | Promise<unknown>;
  /** Text of the reply field when controlled */
  draft?: string;
  /** Text of the reply field when uncontrolled */
  defaultDraft?: string;
  /** Called on every change of the reply field and with `''` after a send */
  onDraftChange?: (draft: string) => void;
  /** Assistant people can ask; its name goes into the placeholder, `Reply, or ask @Atlas…` */
  assistant?: CommentAuthor;
  /** Ids of messages whose report details are open, when controlled */
  openReportIds?: string[];
  /** Ids of messages whose report details are open at first */
  defaultOpenReportIds?: string[];
  /** Called when a report is opened or closed, with every open id */
  onOpenReportIdsChange?: (ids: string[]) => void;
  /** Shows placeholders while the thread loads */
  loading?: boolean;
  /** Message shown instead of the messages when the thread failed to load */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Replaces the built-in reply field, for example with `InputBar` and its `completions` for @mentions */
  composer?: React.ReactNode;
  /** Draws the card around the thread; turn it off inside a host surface such as a popover, `true` by default */
  withSurface?: boolean;
  /** Moment the relative times count from, now by default */
  now?: CommentDate;
  /** Formats the time of a message, compact relative (`3min ago`) by default */
  formatTime?: (date: Date, now: Date) => string;
  /** Overrides of the default English labels */
  labels?: Partial<AgentCommentThreadLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function ReportLine({
  report,
  open,
  onToggle,
  labels,
}: {
  report: CommentReport;
  open: boolean;
  onToggle: () => void;
  labels: AgentCommentThreadLabels;
}) {
  const detailsId = useId();
  const details = report.details?.filter(Boolean) ?? [];
  const mark = <StatusMark status={report.status} size={14} className={classes.reportMark} />;
  if (details.length === 0) {
    return (
      <div className={classes.report}>
        <div className={classes.reportLine} data-static>
          {mark}
          <span className={classes.reportLabel}>{report.label}</span>
        </div>
      </div>
    );
  }
  return (
    <div className={classes.report} data-open={open || undefined}>
      <UnstyledButton
        className={classes.reportLine}
        aria-expanded={open}
        aria-controls={detailsId}
        aria-label={open ? undefined : labels.showDetails(report.label)}
        data-open={open || undefined}
        onClick={onToggle}
      >
        {mark}
        <span className={classes.reportLabel} title={report.label}>
          {report.label}
        </span>
        <IconChevronDown size={16} aria-hidden className={classes.chevron} />
      </UnstyledButton>
      <Unfold id={detailsId} open={open}>
        <ul className={classes.details}>
          {details.map((line, i) => (
            <li key={i} className={classes.detail} style={{ '--i': i } as React.CSSProperties}>
              {line}
            </li>
          ))}
        </ul>
      </Unfold>
    </div>
  );
}

function ThreadItem({
  message,
  seen,
  now,
  formatTime,
  open,
  onToggle,
  labels,
}: {
  message: ThreadMessage;
  seen: Set<string>;
  now: Date;
  formatTime: (date: Date, now: Date) => string;
  open: boolean;
  onToggle: () => void;
  labels: AgentCommentThreadLabels;
}) {
  const fresh = useArrived(seen, message.id);
  return (
    <li
      className={classes.message}
      data-fresh={fresh || undefined}
      data-agent={message.author.agent || undefined}
    >
      <CommentMeta
        author={message.author}
        createdAt={message.pending ? undefined : message.createdAt}
        now={now}
        formatTime={formatTime}
      />
      {message.pending ? (
        <div className={parts.indent}>
          <TextShimmer className={classes.thinking}>{labels.thinking}</TextShimmer>
        </div>
      ) : (
        <>
          {message.text &&
            (message.markdown ? (
              <div className={cx(parts.indent, classes.markdown)}>
                <Markdown content={message.text} />
              </div>
            ) : (
              <CommentText text={message.text} />
            ))}
          {message.report && (
            <ReportLine report={message.report} open={open} onToggle={onToggle} labels={labels} />
          )}
        </>
      )}
    </li>
  );
}

/** One comment with its replies: an assistant reports what it did with details that fold open, @mentions, /commands and a reply field */
export function AgentCommentThread({
  messages,
  title,
  titleOrder = 3,
  onClose,
  onReply,
  draft,
  defaultDraft,
  onDraftChange,
  assistant,
  openReportIds,
  defaultOpenReportIds,
  onOpenReportIdsChange,
  loading = false,
  error,
  onRetry,
  composer,
  withSurface = true,
  now: nowProp,
  formatTime = defaultFormatCommentTime,
  labels: labelsProp,
  className,
  style,
}: AgentCommentThreadProps) {
  const labels = { ...DEFAULT_AGENT_COMMENT_THREAD_LABELS, ...labelsProp };
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const scrolled = useRef(false);
  const seen = useRef<Set<string> | null>(null);
  if (seen.current === null && !loading) {
    seen.current = new Set(messages.map((message) => message.id));
  }
  const nowTime = toCommentTime(nowProp);
  const now = nowTime === null ? new Date() : new Date(nowTime);

  const [value, setValue] = useUncontrolled({
    value: draft,
    defaultValue: defaultDraft,
    finalValue: '',
    onChange: onDraftChange,
  });
  const [open, setOpen] = useUncontrolled<string[]>({
    value: openReportIds,
    defaultValue: defaultOpenReportIds,
    finalValue: [],
    onChange: onOpenReportIdsChange,
  });
  const toggleReport = (id: string) =>
    setOpen(open.includes(id) ? open.filter((item) => item !== id) : [...open, id]);

  const last = messages[messages.length - 1];
  const lastKey = last ? `${last.id}:${last.pending ? 'pending' : 'done'}` : '';
  const [announcement, setAnnouncement] = useState('');
  const announced = useRef(lastKey);
  useEffect(() => {
    if (!last || announced.current === lastKey) {
      return;
    }
    announced.current = lastKey;
    const name = authorName(last.author);
    setAnnouncement(
      last.pending
        ? labels.announceThinking(name)
        : labels.announceMessage(name, Boolean(last.author.agent))
    );
  }, [last, lastKey, labels]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !atBottom.current || !lastKey) {
      return;
    }
    viewport.scrollTo?.({
      top: viewport.scrollHeight,
      behavior: reduceMotion || !scrolled.current ? 'auto' : 'smooth',
    });
    scrolled.current = true;
  }, [lastKey, messages.length, reduceMotion]);

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.skeleton} aria-hidden>
          {[0, 1].map((row) => (
            <div key={row} className={classes.skeletonMessage}>
              <div className={classes.skeletonMeta}>
                <Skeleton circle height={20} animate={false} />
                <Skeleton height={10} width="30%" animate={false} />
              </div>
              <Skeleton
                height={10}
                width={row ? '55%' : '85%'}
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
    if (messages.length === 0) {
      return (
        <div className={classes.state}>
          <EmptyState
            size="sm"
            icon={<IconMessageCircle />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </div>
      );
    }
    return (
      <ScrollArea.Autosize
        className={classes.scroll}
        viewportRef={viewportRef}
        scrollbars="y"
        type="hover"
        onScrollPositionChange={({ y }) => {
          const viewport = viewportRef.current;
          if (viewport) {
            atBottom.current = viewport.scrollHeight - viewport.clientHeight - y < 24;
          }
        }}
      >
        <ol className={classes.messages}>
          {messages.map((message) => (
            <ThreadItem
              key={message.id}
              message={message}
              seen={seen.current ?? new Set()}
              now={now}
              formatTime={formatTime}
              open={open.includes(message.id)}
              onToggle={() => toggleReport(message.id)}
              labels={labels}
            />
          ))}
        </ol>
      </ScrollArea.Autosize>
    );
  };

  const showComposer = !loading && !error && (composer !== undefined || onReply !== undefined);
  const Heading = `h${titleOrder}` as const;
  const content = (
    <>
      <header className={classes.head}>
        <Heading id={titleId} className={classes.title}>
          {title ?? labels.title}
        </Heading>
        {!loading && !error && messages.length > 0 && (
          <span className={classes.count}>{labels.count(messages.length)}</span>
        )}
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
      <Divider className={classes.rule} />
      <div className={classes.body}>{renderBody()}</div>
      {showComposer && (
        <>
          <Divider className={classes.composerRule} />
          <div className={classes.footer}>
            {composer ?? (
              <CommentComposer
                value={value}
                onChange={setValue}
                onSubmit={(text) => onReply?.(text)}
                placeholder={labels.placeholder(assistant ? authorName(assistant) : undefined)}
                fieldLabel={labels.field}
                sendLabel={labels.send}
                failedLabel={labels.sendFailed}
              />
            )}
          </div>
        </>
      )}
      <VisuallyHiddenStatus>{loading ? labels.loading : announcement}</VisuallyHiddenStatus>
    </>
  );

  return (
    <Paper
      component="section"
      variant={withSurface ? 'card' : undefined}
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
      data-with-surface={withSurface || undefined}
      data-has-messages={(!loading && !error && messages.length > 0) || undefined}
    >
      {content}
    </Paper>
  );
}

AgentCommentThread.displayName = 'AgentCommentThread';
