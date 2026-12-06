import React, { memo, useEffect, useId, useRef, useState } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Chip,
  CloseButton,
  CopyButton,
  Group,
  Text,
  TextInput,
  VisuallyHidden,
} from '@mantine/core';
import {
  IconArrowBackUp,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCopyFilled,
  IconGitBranch,
  IconPencil,
  IconPencilFilled,
  IconRefresh,
  IconThumbDown,
  IconThumbDownFilled,
  IconThumbUp,
  IconThumbUpFilled,
} from '@tabler/icons-react';
import { CopyStateIcon } from '../../icons/CopyStateIcon';
import { Spinner } from '../../Spinner/Spinner';
import { cx } from '../../utils/cx';
import { getErrorMessage } from '../../utils/error-message';
import {
  DEFAULT_FEEDBACK_FORM_LABELS,
  DEFAULT_FEEDBACK_REASONS,
  type FeedbackFormLabels,
} from '../FeedbackForm/FeedbackForm';
import type { FeedbackDetails, FeedbackReason, MessageFeedbackValue } from '../types';
import { usePendingActions } from '../../hooks/use-pending-actions';
import { MessageActionButton } from '../MessageActionButton/MessageActionButton';
import classes from './MessageActions.module.css';

export interface MessageActionsLabels {
  toolbar: string;
  copy: string;
  copied: string;
  edit: string;
  retry: string;
  rewind: string;
  branch: string;
  good: string;
  bad: string;
  previousVersion: string;
  nextVersion: string;
  /** `{current}` and `{total}` are replaced with numbers */
  version: string;
  thanks: string;
  send: string;
  sent: string;
  closeFeedback: string;
  error: string;
  /** Announced when a thumbs down opens the feedback row */
  markedBad: string;
  /** Announced when Retry starts */
  regenerating: string;
  /** Title, comment label and placeholder of the feedback row */
  feedbackForm: Partial<FeedbackFormLabels>;
}

export const DEFAULT_MESSAGE_ACTIONS_LABELS: MessageActionsLabels = {
  toolbar: 'Message actions',
  copy: 'Copy',
  copied: 'Copied',
  edit: 'Edit',
  retry: 'Retry',
  rewind: 'Rewind to here',
  branch: 'Branch from here',
  good: 'Good response',
  bad: 'Bad response',
  previousVersion: 'Previous version',
  nextVersion: 'Next version',
  version: 'Version {current} of {total}',
  thanks: 'Thanks for your feedback',
  send: 'Send',
  sent: 'Thanks!',
  closeFeedback: 'Close feedback',
  error: 'Action failed',
  markedBad: 'Marked as bad response',
  regenerating: 'Regenerating',
  feedbackForm: {},
};

export interface MessageActionsProps {
  /** Author of the message: user messages get edit and rewind, assistant messages get retry, feedback and branch */
  messageRole: 'user' | 'assistant';
  /** Text copied by the copy action, the action is hidden when empty */
  text?: string;
  /** Time label rendered before the actions */
  timestamp?: string;
  /** Opens inline editing of a user message */
  onEdit?: () => void;
  /** Regenerates an assistant message; the arrow keeps turning until the promise settles */
  onRetry?: () => void | Promise<void>;
  /** Returns the conversation to this message */
  onRewind?: () => void | Promise<void>;
  /** Starts a new branch from this message */
  onBranch?: () => void | Promise<void>;
  /** Rates an assistant message, adds the thumbs up and thumbs down buttons */
  onFeedback?: (value: MessageFeedbackValue, details?: FeedbackDetails) => void | Promise<void>;
  /** Controlled rating of the shown version; uncontrolled, each version keeps its own rating and a new one starts without */
  feedback?: MessageFeedbackValue | null;
  /** Reasons offered after a thumbs down */
  feedbackReasons?: FeedbackReason[];
  /** Starts with the thumbs down picked and the feedback row open, for a demo or a restored draft; nothing is reported until Send or close, `false` by default */
  defaultFeedbackOpen?: boolean;
  /** Reason picked in the row that `defaultFeedbackOpen` opens, a `value` of `feedbackReasons`; ignored without `defaultFeedbackOpen` or when no reason has that value */
  defaultFeedbackReason?: string;
  /** Number of versions of an assistant message, rounded down; from two on a `‹ 2 / 3 ›` switcher unfolds next to retry, or in its place without `onRetry` */
  versions?: number;
  /** Controlled version, 0-based and capped at the newest; uncontrolled, the switcher jumps to each new version */
  version?: number;
  /** Called with the version picked in the switcher */
  onVersionChange?: (version: number) => void;
  /** Disables every action except copy, for example while the agent is responding */
  disabled?: boolean;
  /** `hover` reveals the actions on hover and focus of the toolbar or of an ancestor with `data-message-actions-host`, touch devices always see them; `always` keeps them visible, `hover` by default */
  visibility?: 'hover' | 'always';
  /** Horizontal placement of the actions, `start` by default */
  align?: 'start' | 'end';
  /** Host buttons after the built-in actions, usually `MessageActionButton`s */
  actions?: React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<MessageActionsLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const ICON_SIZE = 16;
const ICON_STROKE = 1.5;
const SOLID_SIZE = 14;
const SOLID_STROKE = 2.25;
const OTHER_REASON = 'other';
const THANKS_MS = 1600;
const FOLD_MS = 420;

const NAV_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

function toolbarButtons(toolbar: HTMLElement | null) {
  return toolbar
    ? Array.from(toolbar.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(
        (button) => !button.closest('[inert]')
      )
    : [];
}

function moveFocus(event: React.KeyboardEvent<HTMLElement>) {
  if (!NAV_KEYS.includes(event.key)) {
    return;
  }
  const buttons = toolbarButtons(event.currentTarget);
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (index === -1 || buttons.length < 2) {
    return;
  }
  event.preventDefault();
  const last = buttons.length - 1;
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? last
        : event.key === 'ArrowRight'
          ? (index + 1) % buttons.length
          : (index - 1 + buttons.length) % buttons.length;
  buttons[next].focus();
}

function useVersion(versions: number, version: number | undefined) {
  const newest = Math.max(versions - 1, 0);
  const [state, setState] = useState({ versions, picked: newest });
  if (state.versions !== versions) {
    setState({ versions, picked: newest });
  }
  const wanted =
    version !== undefined && Number.isFinite(version) ? Math.floor(version) : state.picked;
  const current = Math.max(0, Math.min(wanted, newest));
  return [current, (next: number) => setState({ versions, picked: next })] as const;
}

/** Toolbar under a chat message: copy, edit, retry, rewind, branch and feedback, each shown when its callback is set */
export const MessageActions = memo(function MessageActions({
  messageRole,
  text,
  timestamp,
  onEdit,
  onRetry,
  onRewind,
  onBranch,
  onFeedback,
  feedback,
  feedbackReasons,
  defaultFeedbackOpen = false,
  defaultFeedbackReason,
  versions: versionsProp = 1,
  version: versionProp,
  onVersionChange,
  disabled = false,
  visibility = 'hover',
  align = 'start',
  actions,
  labels: labelsProp,
  className,
  style,
}: MessageActionsProps) {
  const labels = { ...DEFAULT_MESSAGE_ACTIONS_LABELS, ...labelsProp };
  const versions = Number.isFinite(versionsProp) ? Math.max(1, Math.floor(versionsProp)) : 1;
  const { isPending: actionPending, run, error: actionError } = usePendingActions(labels.error);
  const [version, setVersion] = useVersion(versions, versionProp);
  const startsOpen = defaultFeedbackOpen && messageRole === 'assistant' && Boolean(onFeedback);
  const [votes, setVotes] = useState<Record<number, MessageFeedbackValue | null>>(() =>
    startsOpen ? { [version]: 'down' } : {}
  );
  const [popped, setPopped] = useState<MessageFeedbackValue | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(startsOpen);
  const [reason, setReason] = useState<string | null>(() =>
    startsOpen &&
    (feedbackReasons ?? DEFAULT_FEEDBACK_REASONS).some(
      (item) => item.value === defaultFeedbackReason
    )
      ? (defaultFeedbackReason ?? null)
      : null
  );
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [thanked, setThanked] = useState(false);
  const [announcement, setAnnouncement] = useState({ text: '', id: 0 });
  const [spins, setSpins] = useState(0);
  const internalFeedback = votes[version] ?? null;
  const rowVersionRef = useRef(version);
  const setVote = (value: MessageFeedbackValue | null, at = rowVersionRef.current) =>
    setVotes((current) => ({ ...current, [at]: value }));
  const shownVersionRef = useRef(version);
  const ids = useId();
  const foldId = `${ids}-feedback`;
  const askId = `${ids}-ask`;
  const downSentRef = useRef(false);
  const badRef = useRef<HTMLButtonElement>(null);
  const foldRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const tabStopRef = useRef(0);
  const revealRef = useRef(!startsOpen);
  const closeRef = useRef<() => void>(() => {});
  const formLabels = { ...DEFAULT_FEEDBACK_FORM_LABELS, ...labels.feedbackForm };
  const reasons = feedbackReasons ?? DEFAULT_FEEDBACK_REASONS;
  const otherOpen = reason === OTHER_REASON && !thanked;
  const trimmed = comment.trim();
  const canSend = !disabled && !thanked && !sending && (reason !== null || trimmed.length > 0);
  const rating =
    feedback === undefined || ((feedbackOpen || thanked) && internalFeedback)
      ? internalFeedback
      : feedback;
  const isUser = messageRole === 'user';
  const locked = disabled || actionPending();
  const hasVersions = !isUser && versions > 1;
  const announce = (text: string) => setAnnouncement((current) => ({ text, id: current.id + 1 }));
  const retrying = actionPending('retry');

  useEffect(() => {
    if (!thanked) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      const focusInside = foldRef.current?.contains(document.activeElement) ?? false;
      setThanked(false);
      setFeedbackOpen(false);
      if (focusInside) {
        badRef.current?.focus();
      }
    }, THANKS_MS);
    return () => window.clearTimeout(timer);
  }, [thanked]);

  const thank = () => {
    downSentRef.current = true;
    announce(labels.thanks);
    setThanked(true);
  };

  const sendPlainDown = async () => {
    if (!onFeedback) {
      return;
    }
    downSentRef.current = true;
    try {
      await onFeedback('down');
    } catch (error) {
      downSentRef.current = false;
      setVote(null);
      const message = getErrorMessage(error, labels.error);
      setFeedbackError(message);
      announce(message);
      setFeedbackOpen(true);
    }
  };

  const closeFeedback = (returnFocus = false) => {
    setFeedbackOpen(false);
    if (!downSentRef.current && votes[rowVersionRef.current] === 'down') {
      if (disabled) {
        setVote(null);
      } else {
        sendPlainDown();
      }
    }
    if (returnFocus) {
      badRef.current?.focus();
    }
  };

  const takeBack = () => {
    setFeedbackOpen(false);
    setVote(null);
  };

  const sendDetails = async () => {
    if (!onFeedback || !canSend) {
      return;
    }
    setSending(true);
    setFeedbackError(null);
    downSentRef.current = true;
    try {
      await onFeedback('down', { reasons: reason ? [reason] : [], comment: trimmed });
      thank();
    } catch (error) {
      downSentRef.current = false;
      const message = getErrorMessage(error, labels.error);
      setFeedbackError(message);
      announce(message);
      setFeedbackOpen(true);
    } finally {
      setSending(false);
    }
  };

  closeRef.current = () => closeFeedback(true);
  const foldOnVersionRef = useRef<() => void>(() => {});
  foldOnVersionRef.current = () => {
    if (feedbackOpen && !thanked) {
      closeFeedback(false);
    }
  };

  useEffect(() => {
    if (shownVersionRef.current === version) {
      return;
    }
    shownVersionRef.current = version;
    foldOnVersionRef.current();
  }, [version]);

  useEffect(() => {
    const buttons = toolbarButtons(barRef.current);
    const stop = Math.min(tabStopRef.current, buttons.length - 1);
    buttons.forEach((button, index) => {
      button.tabIndex = index === stop ? 0 : -1;
    });
  });

  const keepTabStop = (event: React.FocusEvent<HTMLElement>) => {
    const buttons = toolbarButtons(event.currentTarget);
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index === -1) {
      return;
    }
    tabStopRef.current = index;
    buttons.forEach((button, at) => {
      button.tabIndex = at === index ? 0 : -1;
    });
  };

  useEffect(() => {
    if (actionError) {
      announce(actionError);
    }
  }, [actionError]);

  useEffect(() => {
    const fold = foldRef.current;
    if (!fold || !feedbackOpen) {
      return undefined;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeRef.current();
      }
    };
    fold.addEventListener('keydown', onKeyDown);
    if (!revealRef.current) {
      revealRef.current = true;
      return () => fold.removeEventListener('keydown', onKeyDown);
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const reveal = window.setTimeout(
      () => fold.scrollIntoView?.({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }),
      reduced ? 0 : FOLD_MS
    );
    return () => {
      fold.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(reveal);
    };
  }, [feedbackOpen]);

  const rate = async (value: MessageFeedbackValue) => {
    if (!onFeedback) {
      return;
    }
    setFeedbackError(null);
    if (value === 'down') {
      if (feedbackOpen && !thanked) {
        takeBack();
        return;
      }
      downSentRef.current = false;
      setReason(null);
      setComment('');
      rowVersionRef.current = version;
      setVote('down', version);
      setPopped('down');
      setFeedbackOpen(true);
      announce(labels.markedBad);
      return;
    }
    setFeedbackOpen(false);
    const votedVersion = version;
    setVote('up', votedVersion);
    setPopped('up');
    try {
      await onFeedback('up');
      announce(labels.thanks);
    } catch (error) {
      setVote(null, votedVersion);
      const message = getErrorMessage(error, labels.error);
      setFeedbackError(message);
      announce(message);
      setFeedbackOpen(true);
    }
  };

  const pickVersion = (next: number) => {
    setVersion(next);
    onVersionChange?.(next);
    announce(
      labels.version.replace('{current}', String(next + 1)).replace('{total}', String(versions))
    );
  };

  const copy = text ? (
    <CopyButton value={text} timeout={2000}>
      {({ copied, copy: copyText }) => (
        <MessageActionButton
          label={copied ? labels.copied : labels.copy}
          onClick={() => {
            copyText();
            announce(labels.copied);
          }}
          icon={<CopyStateIcon copied={copied} size={ICON_SIZE} />}
          solidIcon={
            <span className={classes.solidCopy} data-copied={copied || undefined} aria-hidden>
              <IconCopyFilled size={SOLID_SIZE} className={classes.solidCopyIcon} />
              <IconCheck size={SOLID_SIZE} stroke={SOLID_STROKE} className={classes.solidCheck} />
            </span>
          }
        />
      )}
    </CopyButton>
  ) : null;

  const retry = !isUser && (onRetry || hasVersions) && (
    <span className={classes.regen}>
      {onRetry && (
        <MessageActionButton
          label={labels.retry}
          disabled={disabled || (locked && !retrying)}
          busy={retrying}
          onClick={() => {
            if (retrying) {
              return;
            }
            setSpins((count) => count + 1);
            announce(labels.regenerating);
            run('retry', onRetry, { exclusive: true });
          }}
          icon={
            <span
              key={spins}
              className={classes.spin}
              data-spin={spins > 0 || undefined}
              data-busy={retrying || undefined}
            >
              <IconRefresh size={ICON_SIZE} stroke={ICON_STROKE} />
            </span>
          }
          solidIcon={
            <span
              key={spins}
              className={classes.spin}
              data-spin={spins > 0 || undefined}
              data-busy={retrying || undefined}
            >
              <IconRefresh size={SOLID_SIZE} stroke={SOLID_STROKE} />
            </span>
          }
        />
      )}
      <span
        className={classes.versions}
        data-open={hasVersions || undefined}
        aria-hidden={!hasVersions || undefined}
        inert={!hasVersions || undefined}
      >
        <span className={classes.versionsClip}>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            className={classes.step}
            aria-label={labels.previousVersion}
            disabled={locked || version <= 0}
            onClick={() => pickVersion(version - 1)}
          >
            <IconChevronLeft size={14} />
          </ActionIcon>
          <span
            className={classes.count}
            aria-label={labels.version
              .replace('{current}', String(version + 1))
              .replace('{total}', String(versions))}
          >
            <span key={version} className={classes.countNow} aria-hidden>
              {version + 1}
            </span>
            <span className={classes.countSlash} aria-hidden>
              /
            </span>
            <span key={`of-${versions}`} className={classes.countTotal} aria-hidden>
              {versions}
            </span>
          </span>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            className={classes.step}
            aria-label={labels.nextVersion}
            disabled={locked || version >= versions - 1}
            onClick={() => pickVersion(version + 1)}
          >
            <IconChevronRight size={14} />
          </ActionIcon>
        </span>
      </span>
    </span>
  );

  const feedbackButtons = !isUser && onFeedback && (
    <Group gap={2} wrap="nowrap">
      <MessageActionButton
        label={labels.good}
        active={rating === 'up'}
        disabled={disabled}
        onClick={() => rate('up')}
        icon={
          <span
            key={rating === 'up' ? 'on' : 'off'}
            className={classes.thumb}
            data-pop={(rating === 'up' && popped === 'up') || undefined}
          >
            {rating === 'up' ? (
              <IconThumbUpFilled size={ICON_SIZE} />
            ) : (
              <IconThumbUp size={ICON_SIZE} stroke={ICON_STROKE} />
            )}
          </span>
        }
        solidIcon={
          <span
            key={rating === 'up' ? 'on' : 'off'}
            className={classes.thumb}
            data-pop={(rating === 'up' && popped === 'up') || undefined}
          >
            <IconThumbUpFilled size={SOLID_SIZE} />
          </span>
        }
      />
      <MessageActionButton
        ref={badRef}
        label={labels.bad}
        active={rating === 'down'}
        disabled={disabled}
        expanded={feedbackOpen && internalFeedback === 'down'}
        controls={foldId}
        onClick={(event) => {
          revealRef.current = event.isTrusted;
          rate('down');
        }}
        icon={
          <span
            key={rating === 'down' ? 'on' : 'off'}
            className={classes.thumb}
            data-pop={(rating === 'down' && popped === 'down') || undefined}
          >
            {rating === 'down' ? (
              <IconThumbDownFilled size={ICON_SIZE} />
            ) : (
              <IconThumbDown size={ICON_SIZE} stroke={ICON_STROKE} />
            )}
          </span>
        }
        solidIcon={
          <span
            key={rating === 'down' ? 'on' : 'off'}
            className={classes.thumb}
            data-pop={(rating === 'down' && popped === 'down') || undefined}
          >
            <IconThumbDownFilled size={SOLID_SIZE} />
          </span>
        }
      />
    </Group>
  );

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-part="message-actions"
      data-align={align}
      data-visibility={visibility}
      data-active={feedbackOpen || actionPending() || undefined}
    >
      <Group
        ref={barRef}
        role="toolbar"
        aria-label={labels.toolbar}
        gap={2}
        wrap="wrap"
        justify={align === 'end' ? 'flex-end' : 'flex-start'}
        className={classes.bar}
        onKeyDown={moveFocus}
        onFocus={keepTabStop}
      >
        {timestamp && (
          <Text component="span" size="xs" c="dimmed" px={4}>
            {timestamp}
          </Text>
        )}
        {isUser && onRewind && (
          <MessageActionButton
            label={labels.rewind}
            disabled={locked}
            loading={actionPending('rewind')}
            onClick={() => run('rewind', onRewind, { exclusive: true })}
            icon={<IconArrowBackUp size={ICON_SIZE} stroke={ICON_STROKE} />}
            solidIcon={<IconArrowBackUp size={SOLID_SIZE} stroke={SOLID_STROKE} />}
          />
        )}
        {isUser && onEdit && (
          <MessageActionButton
            label={labels.edit}
            action="edit"
            disabled={locked}
            onClick={onEdit}
            icon={<IconPencil size={ICON_SIZE} stroke={ICON_STROKE} />}
            solidIcon={<IconPencilFilled size={SOLID_SIZE} />}
          />
        )}
        {copy}
        {retry}
        {feedbackButtons}
        {!isUser && onBranch && (
          <MessageActionButton
            label={labels.branch}
            disabled={locked}
            loading={actionPending('branch')}
            onClick={() => run('branch', onBranch, { exclusive: true })}
            icon={<IconGitBranch size={ICON_SIZE} stroke={ICON_STROKE} />}
            solidIcon={<IconGitBranch size={SOLID_SIZE} stroke={SOLID_STROKE} />}
          />
        )}
        {actions}
      </Group>
      {actionError && (
        <Text component="div" className={classes.failure}>
          {actionError}
        </Text>
      )}
      {!isUser && onFeedback && (
        <div
          ref={foldRef}
          id={foldId}
          className={classes.fold}
          data-open={feedbackOpen || undefined}
          aria-hidden={!feedbackOpen || undefined}
          inert={!feedbackOpen || undefined}
        >
          <div className={classes.foldClip}>
            <div className={classes.panel} role="group" aria-labelledby={askId}>
              <Group gap="xs" justify="space-between" wrap="nowrap" className={classes.panelHead}>
                <Text component="span" id={askId} size="sm" fw={500} className={classes.ask}>
                  {formLabels.title}
                </Text>
                <CloseButton
                  size="sm"
                  className={classes.close}
                  aria-label={labels.closeFeedback}
                  onClick={() => closeFeedback(true)}
                />
              </Group>
              <Chip.Group
                value={reason}
                onChange={(value) => setReason(value === reason ? null : value)}
              >
                <div className={classes.row}>
                  {reasons.map((item) => (
                    <Chip
                      key={item.value}
                      value={item.value}
                      size="xs"
                      icon={null}
                      disabled={thanked || disabled}
                      onClick={() => {
                        if (item.value === reason) {
                          setReason(null);
                        }
                      }}
                      classNames={{ label: classes.reason, iconWrapper: classes.reasonIcon }}
                    >
                      {item.label}
                    </Chip>
                  ))}
                  <Button
                    size="xs"
                    className={classes.send}
                    data-sent={thanked || undefined}
                    disabled={!canSend && !thanked && !sending}
                    data-disabled={sending || undefined}
                    data-sending={sending || undefined}
                    aria-disabled={sending || undefined}
                    leftSection={
                      sending ? (
                        <Spinner size={12} />
                      ) : thanked ? (
                        <IconCheck size={14} />
                      ) : undefined
                    }
                    onClick={sendDetails}
                  >
                    {thanked ? labels.sent : labels.send}
                  </Button>
                </div>
              </Chip.Group>
              <div
                className={classes.other}
                data-open={otherOpen || undefined}
                inert={!otherOpen || undefined}
              >
                <div className={classes.otherClip}>
                  <TextInput
                    size="sm"
                    aria-label={formLabels.commentLabel}
                    placeholder={formLabels.commentPlaceholder}
                    value={comment}
                    disabled={thanked || disabled}
                    onChange={(event) => setComment(event.currentTarget.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        sendDetails();
                      }
                    }}
                    className={classes.otherInput}
                  />
                </div>
              </div>
              {feedbackError && (
                <Text component="div" className={classes.failure} mt={6}>
                  {feedbackError}
                </Text>
              )}
            </div>
          </div>
        </div>
      )}
      <VisuallyHidden role="status" aria-live="polite">
        {announcement.text && <span key={announcement.id}>{announcement.text}</span>}
      </VisuallyHidden>
    </Box>
  );
});

MessageActions.displayName = 'MessageActions';
