import React, {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Box, Text, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { IconChevronDown, IconTool } from '@tabler/icons-react';
import { useAnimationTime } from '../hooks/use-animation-clock';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Spinner } from '../Spinner/Spinner';
import { useChatLabels } from '../labels/chat-labels';
import { TextShimmer } from '../TextShimmer/TextShimmer';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import {
  DEFAULT_DURATION_UNITS,
  formatDuration,
  type DurationUnits,
} from '../utils/format-elapsed';
import type { SyntaxHighlighter } from '../utils/highlighter';
import { formatToolDuration } from './tool-timing';
import classes from './ToolCallCard.module.css';

export type ToolCallStatus = 'running' | 'success' | 'error';

export interface ToolCallCardLabels {
  /** Title of the arguments block, `Arguments` by default */
  arguments: string;
  /** Title of the result block, `Result` by default */
  result: string;
  /** Copy button of the arguments, `Copy arguments` by default */
  copyArguments: string;
  /** Copy button of the result, `Copy result` by default */
  copyResult: string;
  /** Copy button once copied, `Copied` by default */
  copied: string;
  /** Shown in place of the result while the call runs, `Waiting for result…` by default */
  waiting: string;
  /** Shown when a finished call has neither arguments nor result */
  empty: string;
  /** Status of a failed call in the header, `Failed` by default */
  failed: string;
  /** Shown and announced in place of the error text when `error` is not set, `The tool call failed` by default */
  errorTitle: string;
  /** Retry button, `Retry` by default */
  retry: string;
  /** Announced when the call starts, `{name}` is replaced */
  announceRunning: string;
  /** Announced when the call finishes, `{name}` is replaced */
  announceSuccess: string;
  /** Announced when the call fails, `{name}` and `{error}` are replaced */
  announceError: string;
}

export const DEFAULT_TOOL_CALL_CARD_LABELS: ToolCallCardLabels = {
  arguments: 'Arguments',
  result: 'Result',
  copyArguments: 'Copy arguments',
  copyResult: 'Copy result',
  copied: 'Copied',
  waiting: 'Waiting for result…',
  empty: 'No arguments or result.',
  failed: 'Failed',
  errorTitle: 'The tool call failed',
  retry: 'Retry',
  announceRunning: '{name} running',
  announceSuccess: '{name} finished',
  announceError: '{name} failed: {error}',
};

export interface ToolCallCardProps {
  /** Tool name as the agent calls it, shown in mono, for example `search_web` */
  name: string;
  /** Short human summary after the name; truncates with an ellipsis */
  summary?: React.ReactNode;
  /** Icon before the name, a wrench by default */
  icon?: React.ReactNode;
  /** `running` shows a spinner and a live timer, `success` a check and the duration, `error` a mark and `labels.failed` */
  status: ToolCallStatus;
  /** Arguments: objects are pretty-printed, JSON strings are parsed; the block is hidden when undefined */
  args?: unknown;
  /** What the tool returned, read like `args`; other strings are shown as text */
  result?: unknown;
  /** Error message shown in the body when `status` is `error` */
  error?: string;
  /** Start of the call in ms since epoch; the live timer counts from here */
  startedAt?: number;
  /** Final duration in ms; otherwise the time measured while the card was running */
  duration?: number;
  /** Initial expanded state in uncontrolled mode, `false` by default */
  defaultOpen?: boolean;
  /** Controlled expanded state */
  open?: boolean;
  /** Called when the person toggles the card, and when `openOnError` opens or closes a controlled card */
  onOpenChange?: (open: boolean) => void;
  /** Opens the card when `status` changes to `error` and closes it on the next run unless it was toggled by hand, `true` by default; a card mounted as failed stays closed, and a controlled card is asked through `onOpenChange` */
  openOnError?: boolean;
  /** Shows a Retry button next to the error; focus returns to the header of the card when it is pressed */
  onRetry?: () => void;
  /** Lines of arguments and result shown before "Show more", `12` by default, `false` shows all */
  collapsedLines?: number | false;
  /** Highlights arguments and result, the same highlighter as `CodeBlock` takes */
  highlighter?: SyntaxHighlighter;
  /** Overrides of the default English labels */
  labels?: Partial<ToolCallCardLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function readValue(value: unknown): { text: string; json: boolean } {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return { text: JSON.stringify(JSON.parse(trimmed), null, 2), json: true };
      } catch {
        return { text: value, json: false };
      }
    }
    return { text: value, json: false };
  }
  try {
    return { text: JSON.stringify(value, null, 2) ?? String(value), json: true };
  } catch {
    return { text: String(value), json: false };
  }
}

interface StopwatchRun {
  running: boolean;
  since: number | undefined;
  finished: number | undefined;
}

const subscribeToNothing = () => () => {};

function useStopwatch(running: boolean, startedAt: number | undefined): number | undefined {
  const [run, setRun] = useState<StopwatchRun>(() => ({
    running,
    since: running ? Date.now() : undefined,
    finished: undefined,
  }));
  if (running !== run.running) {
    const at = Date.now();
    setRun(
      running
        ? { running, since: at, finished: run.finished }
        : {
            running,
            since: undefined,
            finished:
              run.since === undefined ? run.finished : Math.max(0, at - (startedAt ?? run.since)),
          }
    );
  }

  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  );
  const now = useAnimationTime({ intervalMs: 1000, active: running, respectReducedMotion: false });
  if (!running) {
    return run.finished;
  }
  if (!hydrated || run.since === undefined) {
    return undefined;
  }
  return Math.max(0, now - (startedAt ?? run.since));
}

function formatRunningTime(ms: number, units: Partial<DurationUnits> | undefined): string {
  return ms < 1000
    ? `0${units?.seconds ?? DEFAULT_DURATION_UNITS.seconds}`
    : formatDuration(ms, units);
}

const ToolCallGroupContext = createContext<{ running: boolean } | null>(null);

function StatusMark({ status, still }: { status: ToolCallStatus; still: boolean }) {
  if (status === 'running') {
    return (
      <Spinner
        className={classes.spinner}
        classNames={{ track: classes.spinnerTrack, arc: classes.spinnerArc }}
        data-still={still || undefined}
      />
    );
  }
  if (status === 'success') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={classes.check} aria-hidden>
        <circle cx="12" cy="12" r="12" className={classes.checkDisc} />
        <path d="M5 12l5 5l10 -10" className={classes.checkPath} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={classes.fail} aria-hidden>
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" className={classes.failDisc} />
      <path d="M12 8v4M12 16h.01" className={classes.failMark} />
    </svg>
  );
}

function ToolStatus({
  status,
  ms,
  failedLabel,
}: {
  status: ToolCallStatus;
  ms: number | undefined;
  failedLabel: string;
}) {
  const units = useChatLabels('durationUnits');
  const group = useContext(ToolCallGroupContext);
  const running = status === 'running';
  const time =
    ms === undefined
      ? null
      : running
        ? formatRunningTime(ms, units)
        : formatToolDuration(ms, units);
  return (
    <span className={classes.status} key={status} data-status={status}>
      <StatusMark status={status} still={group?.running === true} />
      {status === 'error'
        ? failedLabel
        : (running || time !== null) && (
            <span className={classes.time} data-live={running || undefined}>
              {time}
            </span>
          )}
    </span>
  );
}

export function ToolCallCard({
  name,
  summary,
  icon,
  status,
  args,
  result,
  error,
  startedAt,
  duration,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  openOnError = true,
  onRetry,
  collapsedLines = 12,
  highlighter,
  labels: labelsProp,
  className,
  style,
}: ToolCallCardProps) {
  const labels = { ...DEFAULT_TOOL_CALL_CARD_LABELS, ...labelsProp };
  const bodyId = useId();
  const headerRef = useRef<HTMLButtonElement>(null);
  const [openState, setOpenState] = useState(defaultOpen);
  const [prevStatus, setPrevStatus] = useState(status);
  const [autoOpened, setAutoOpened] = useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : openState;
  const reported = useRef({ status, opened: false });

  useEffect(() => {
    const previous = reported.current.status;
    reported.current.status = status;
    if (previous === status || !isControlled || !openOnError) {
      return;
    }
    if (status === 'error' && !open) {
      reported.current.opened = true;
      onOpenChange?.(true);
    } else if (status === 'running' && reported.current.opened) {
      reported.current.opened = false;
      if (open) {
        onOpenChange?.(false);
      }
    }
  }, [status, isControlled, openOnError, open, onOpenChange]);

  if (status !== prevStatus) {
    setPrevStatus(status);
    if (!isControlled && openOnError) {
      if (status === 'error' && !openState) {
        setOpenState(true);
        setAutoOpened(true);
      } else if (status === 'running' && autoOpened) {
        setOpenState(false);
        setAutoOpened(false);
      }
    }
  }

  const measured = useStopwatch(status === 'running', startedAt);
  const ms = status === 'running' ? measured : (duration ?? measured);
  const announce = fillTemplate(
    status === 'running'
      ? labels.announceRunning
      : status === 'success'
        ? labels.announceSuccess
        : labels.announceError,
    { name, error: error || labels.errorTitle }
  );

  const toggle = () => {
    setAutoOpened(false);
    reported.current.opened = false;
    if (!isControlled) {
      setOpenState(!open);
    }
    onOpenChange?.(!open);
  };

  const retry = onRetry
    ? () => {
        headerRef.current?.focus();
        onRetry();
      }
    : undefined;

  const argsValue = useMemo(() => (args === undefined ? null : readValue(args)), [args]);
  const resultValue = useMemo(() => (result === undefined ? null : readValue(result)), [result]);

  const renderValue = (
    title: string,
    copy: string,
    { text, json }: ReturnType<typeof readValue>
  ) => {
    return (
      <CodeBlock
        code={text}
        language={json ? 'json' : 'text'}
        title={title}
        wrapLines
        collapsedLines={collapsedLines}
        highlighter={highlighter}
        className={classes.code}
        labels={{ copy, copied: labels.copied }}
      />
    );
  };

  return (
    <Box
      className={cx(classes.card, className)}
      style={style}
      data-status={status}
      data-open={open || undefined}
      data-tool-call
    >
      <VisuallyHidden role="status" aria-live="polite">
        {announce}
      </VisuallyHidden>
      <UnstyledButton
        ref={headerRef}
        className={classes.header}
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={toggle}
      >
        <span className={classes.icon} aria-hidden>
          {icon ?? <IconTool size={14} />}
        </span>
        <span className={classes.main}>
          <Text component="code" className={classes.name} title={name}>
            {name}
          </Text>
          {summary !== undefined && summary !== null && (
            <span
              className={classes.summary}
              dir="auto"
              title={typeof summary === 'string' ? summary : undefined}
            >
              {summary}
            </span>
          )}
        </span>
        <ToolStatus status={status} ms={ms} failedLabel={labels.failed} />
        <IconChevronDown size={12} className={classes.chevron} aria-hidden />
      </UnstyledButton>
      <div
        id={bodyId}
        className={classes.disclosure}
        data-open={open || undefined}
        aria-hidden={!open}
        inert={!open}
      >
        <div className={classes.disclosureContent}>
          <div className={classes.body}>
            {status === 'error' && (
              <ErrorMessage
                layout="row"
                message={error || labels.errorTitle}
                onRetry={retry}
                collapsible
                fullWidth
                labels={{ retry: labels.retry }}
              />
            )}
            {argsValue && renderValue(labels.arguments, labels.copyArguments, argsValue)}
            {resultValue
              ? renderValue(labels.result, labels.copyResult, resultValue)
              : status === 'running' && <span className={classes.waiting}>{labels.waiting}</span>}
            {args === undefined && result === undefined && status === 'success' && (
              <Text size="xs" c="dimmed">
                {labels.empty}
              </Text>
            )}
          </div>
        </div>
      </div>
    </Box>
  );
}

ToolCallCard.displayName = 'ToolCallCard';

export interface ToolCallGroupLabels {
  /** Header once nothing runs, `Used 3 tools` by default */
  used: (count: number) => string;
  /** Header while any call runs, `Using tools…` by default */
  running: string;
  /** Failed calls after the header, `2 failed` by default */
  failed: (count: number) => string;
}

export const DEFAULT_TOOL_CALL_GROUP_LABELS: ToolCallGroupLabels = {
  used: (count) => `Used ${count} ${count === 1 ? 'tool' : 'tools'}`,
  running: 'Using tools…',
  failed: (count) => `${count} failed`,
};

export interface ToolCallGroupProps {
  /** `ToolCallCard` elements, directly or inside fragments; the header counts them and reads their `icon`, `status`, `startedAt` and `duration`. Other children are rendered in the list and not counted */
  children: React.ReactNode;
  /** Header once nothing runs; `labels.used` by default */
  label?: string;
  /** Total time in ms; otherwise from the first start to the last end of the cards, their summed durations without starts, or the time measured while running */
  duration?: number;
  /** Initial expanded state in uncontrolled mode, `false` by default */
  defaultOpen?: boolean;
  /** Controlled expanded state */
  open?: boolean;
  /** Called when the person toggles the group */
  onOpenChange?: (open: boolean) => void;
  /** Overrides of the default English labels */
  labels?: Partial<ToolCallGroupLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function getRunDuration(calls: Partial<ToolCallCardProps>[]): number | undefined {
  if (calls.length === 0 || calls.some((call) => call.duration === undefined)) {
    return undefined;
  }
  if (calls.every((call) => call.startedAt !== undefined)) {
    const first = Math.min(...calls.map((call) => call.startedAt as number));
    const last = Math.max(
      ...calls.map((call) => (call.startedAt as number) + (call.duration as number))
    );
    return last - first;
  }
  return calls.reduce((total, call) => total + (call.duration as number), 0);
}

function collectCalls(children: React.ReactNode): ToolCallCardProps[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) {
      return [];
    }
    if (child.type === Fragment) {
      return collectCalls((child.props as { children?: React.ReactNode }).children);
    }
    return child.type === ToolCallCard ? [child.props as ToolCallCardProps] : [];
  });
}

export function ToolCallGroup({
  children,
  label,
  duration,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  labels: labelsProp,
  className,
  style,
}: ToolCallGroupProps) {
  const labels = { ...DEFAULT_TOOL_CALL_GROUP_LABELS, ...labelsProp };
  const listId = useId();
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const units = useChatLabels('durationUnits');

  const calls = collectCalls(children);
  const running = calls.some((call) => call.status === 'running');
  const failed = calls.filter((call) => call.status === 'error').length;
  const since = calls.reduce<number | undefined>(
    (min, call) =>
      call.startedAt !== undefined ? Math.min(min ?? call.startedAt, call.startedAt) : min,
    undefined
  );
  const measured = useStopwatch(running, since);
  const ms = running ? measured : (duration ?? getRunDuration(calls) ?? measured);
  const time =
    ms === undefined
      ? null
      : running
        ? formatRunningTime(ms, units)
        : formatToolDuration(ms, units);
  const context = useMemo(() => ({ running }), [running]);
  const title = running ? labels.running : (label ?? labels.used(calls.length));
  const icons = calls.slice(-3);

  return (
    <Box
      className={cx(classes.group, className)}
      style={style}
      data-running={running || undefined}
      data-open={open || undefined}
    >
      <VisuallyHidden role="status" aria-live="polite">
        {running
          ? labels.running
          : [labels.used(calls.length), failed > 0 ? labels.failed(failed) : null]
              .filter(Boolean)
              .join(', ')}
      </VisuallyHidden>
      <UnstyledButton
        className={classes.groupHeader}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          if (openProp === undefined) {
            setOpenState(!open);
          }
          onOpenChange?.(!open);
        }}
      >
        <span className={classes.stack} aria-hidden>
          {icons.map((call, index) => (
            <span className={classes.stackIcon} key={calls.length - icons.length + index}>
              {call.icon ?? <IconTool size={12} />}
            </span>
          ))}
        </span>
        <span className={classes.groupTitle} key={running ? 'running' : 'done'}>
          {running ? (
            <TextShimmer as="span" duration={1.2} className={classes.groupLabel}>
              {title}
            </TextShimmer>
          ) : (
            <span className={classes.groupLabel} data-done>
              {title}
            </span>
          )}
          {!running && failed > 0 && (
            <span className={classes.groupFailed}>· {labels.failed(failed)}</span>
          )}
          {time && <span className={classes.groupTime}>· {time}</span>}
        </span>
        <IconChevronDown size={12} className={classes.chevron} aria-hidden />
      </UnstyledButton>
      <div
        id={listId}
        className={classes.disclosure}
        data-open={open || undefined}
        aria-hidden={!open}
        inert={!open}
      >
        <div className={classes.disclosureContent}>
          <div className={classes.list}>
            <ToolCallGroupContext.Provider value={context}>
              {children}
            </ToolCallGroupContext.Provider>
          </div>
        </div>
      </div>
    </Box>
  );
}

ToolCallGroup.displayName = 'ToolCallGroup';
