import React, { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, Button } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { IconAlertTriangle } from '@tabler/icons-react';
import { useMinDisplayTime } from '../hooks/use-min-display-time';
import { TextShimmer } from '../TextShimmer/TextShimmer';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import { formatElapsedTime, type DurationUnits } from '../utils/format-elapsed';
import { useChatLabels } from '../labels/chat-labels';
import { formatTokens } from '../utils/format-tokens';
import { useStalled } from './use-stalled';
import classes from './AgentStatus.module.css';

export interface AgentStatusLabels {
  /** Text shown instead of `label` while stalled, empty by default to keep `label` */
  stalled: string;
  /** Token count text, `{tokens}` is replaced, `↓ {tokens} tokens` by default */
  tokens: string;
  /** Stop button, `Stop` by default */
  stop: string;
  /** Text once `done`, `{duration}` is replaced with the time since `startedAt`, `Thought for {duration}` by default */
  done: string;
  /** Text once `done` when the start is unknown, `Done` by default */
  doneShort: string;
  /** Units of the elapsed time: `{ seconds: ' с' }` gives `5 с`, English `5s` by default */
  durationUnits: Partial<DurationUnits>;
}

export const DEFAULT_AGENT_STATUS_LABELS: AgentStatusLabels = {
  stalled: '',
  tokens: '↓ {tokens} tokens',
  stop: 'Stop',
  done: 'Thought for {duration}',
  doneShort: 'Done',
  durationUnits: {},
};

export interface AgentStatusProps {
  /** Status text while the agent is working, `Thinking` by default */
  label?: string;
  /** Moment the turn started, used for the live elapsed time */
  startedAt?: number | Date;
  /** Tokens received in this turn */
  tokens?: number;
  /** Moment the last token or event arrived, `startedAt` by default */
  lastActivityAt?: number | Date;
  /** Inactivity in ms after which the status is shown as stalled, `3000` by default */
  stallAfterMs?: number;
  /** Disables stall detection, for example while tools are running */
  paused?: boolean;
  /** How long a status stays readable before the next one replaces it in ms, `600` by default, `0` disables */
  minStatusMs?: number;
  /** The work is finished: the spinner turns into a check and the label into `labels.done` */
  done?: boolean;
  /** `plain` is a line of text, `pill` a small card that sizes to its label; `plain` by default */
  variant?: 'plain' | 'pill';
  /** Shows the spinner in front of the label, `true` by default */
  withSpinner?: boolean;
  /** Shows the elapsed time and the token count after the label; `true` for `plain`, `false` for `pill`, whose time appears once in `labels.done` */
  withMeta?: boolean;
  /** `sm` is a 26px pill with 12px text for a line inside a message, `md` by default */
  size?: 'sm' | 'md';
  /** Renders the stop button when provided */
  onStop?: () => void;
  /** Extra buttons of the stalled notice, for example "Ask again"; rendered next to Stop */
  stalledActions?: React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<AgentStatusLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const WIDTH_GLIDE_MS = 480;

function useRollingLabel(text: string, still: boolean) {
  const [shown, setShown] = useState({ key: 0, text });
  const [leaving, setLeaving] = useState<{ key: number; text: string } | null>(null);
  if (shown.text !== text) {
    setLeaving(still ? null : shown);
    setShown({ key: shown.key + 1, text });
  } else if (still && leaving) {
    setLeaving(null);
  }
  return { shown, leaving, clearLeaving: () => setLeaving(null) };
}

function isCut(label: HTMLElement) {
  const inner = label.firstElementChild;
  return [label, inner].some(
    (node) => node instanceof HTMLElement && node.scrollWidth > node.clientWidth + 0.5
  );
}

function naturalWidth(label: HTMLElement) {
  const inner = label.firstElementChild;
  return Math.max(
    label.offsetWidth,
    label.scrollWidth,
    inner instanceof HTMLElement ? inner.scrollWidth : 0
  );
}

function StatusIcon({ done }: { done: boolean }) {
  return (
    <span className={classes.icon} data-done={done || undefined} aria-hidden="true">
      <svg className={classes.spinner} viewBox="0 0 16 16">
        {Array.from({ length: 8 }, (_, index) => (
          <line
            key={index}
            x1="8"
            y1="1.75"
            x2="8"
            y2="4.75"
            transform={`rotate(${index * 45} 8 8)`}
            style={{ animationDelay: `${(index - 8) * 100}ms` }}
          />
        ))}
      </svg>
      <svg className={classes.check} viewBox="0 0 16 16">
        <path d="M3.5 8.4 6.6 11.3 12.5 4.9" pathLength={1} />
      </svg>
    </span>
  );
}

/** Live "agent is working" line with elapsed time, token count and stall detection */
export const AgentStatus = memo(function AgentStatus({
  label = 'Thinking',
  startedAt,
  tokens,
  lastActivityAt,
  stallAfterMs = 3000,
  paused,
  minStatusMs,
  done = false,
  variant = 'plain',
  withSpinner = true,
  withMeta,
  size = 'md',
  onStop,
  stalledActions,
  labels: labelsProp,
  className,
  style,
}: AgentStatusProps) {
  const labels = { ...DEFAULT_AGENT_STATUS_LABELS, ...labelsProp };
  const { elapsedMs, isStalled: stalledNow } = useStalled({
    startedAt,
    lastActivityAt,
    stallAfterMs,
    paused: paused || done,
    frozen: done,
  });
  const contextUnits = useChatLabels('durationUnits');
  const units = { ...contextUnits, ...labels.durationUnits };
  const elapsed = formatElapsedTime(elapsedMs, units);
  const isStalled = stalledNow && !done;
  const status = useMinDisplayTime(
    { text: isStalled ? labels.stalled || label : label, isStalled },
    { minMs: minStatusMs, key: `${isStalled}\u0000${isStalled ? labels.stalled || label : label}` }
  );
  const doneText =
    startedAt !== undefined && elapsed
      ? fillTemplate(labels.done, { duration: elapsed })
      : labels.doneShort;
  const [frozenDoneText, setFrozenDoneText] = useState<string | null>(null);
  if (done && frozenDoneText === null) {
    setFrozenDoneText(doneText);
  } else if (!done && frozenDoneText !== null) {
    setFrozenDoneText(null);
  }
  const text = done ? (frozenDoneText ?? doneText) : status.text;
  const reducedMotion = useReducedMotion();
  const { shown, leaving, clearLeaving } = useRollingLabel(text, reducedMotion);
  const [cut, setCut] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);
  const currentRef = useRef<HTMLSpanElement>(null);
  const widthRef = useRef<number | null>(null);
  const releaseRef = useRef<number | undefined>(undefined);
  const stalledView = status.isStalled && !done;
  const showMeta = withMeta ?? variant !== 'pill';
  const showElapsed = showMeta && Boolean(elapsed) && !done;
  const showTokens = showMeta && tokens !== undefined && tokens > 0;

  useLayoutEffect(() => {
    const box = boxRef.current;
    const current = currentRef.current;
    if (!box || !current) {
      return;
    }
    const to = naturalWidth(current);
    const from = widthRef.current;
    widthRef.current = to;
    if (from === null || from === to) {
      return;
    }
    window.clearTimeout(releaseRef.current);
    box.setAttribute('data-gliding', '');
    setCut(false);
    box.style.width = `${from}px`;
    void box.offsetWidth;
    box.style.width = `${to}px`;
    releaseRef.current = window.setTimeout(() => {
      box.style.width = '';
      box.removeAttribute('data-gliding');
      setCut(isCut(current));
    }, WIDTH_GLIDE_MS);
  }, [shown.key]);

  useEffect(() => () => window.clearTimeout(releaseRef.current), []);

  useLayoutEffect(() => {
    const current = currentRef.current;
    const box = boxRef.current;
    if (!current || !box) {
      return undefined;
    }
    const check = () => {
      if (!box.hasAttribute('data-gliding')) {
        setCut(isCut(current));
      }
    };
    check();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(check);
    observer.observe(box);
    return () => observer.disconnect();
  }, [shown.key, shown.text]);

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-variant={variant}
      data-size={size}
      data-done={done || undefined}
      data-stalled={stalledView || undefined}
    >
      {stalledView ? (
        <IconAlertTriangle size={14} className={classes.noticeIcon} aria-hidden="true" />
      ) : (
        withSpinner && <StatusIcon done={done} />
      )}
      <span role="status" aria-live="polite" className={classes.status}>
        <span ref={boxRef} className={classes.text}>
          {leaving && (
            <span
              key={`out-${leaving.key}`}
              aria-hidden="true"
              className={cx(classes.label, classes.labelOut)}
              onAnimationEnd={clearLeaving}
            >
              {leaving.text}
            </span>
          )}
          <span
            key={shown.key}
            ref={currentRef}
            className={cx(classes.label, shown.key > 0 && classes.labelIn)}
            title={cut ? shown.text : undefined}
          >
            {done || stalledView ? (
              shown.text
            ) : (
              <TextShimmer duration={1.6} className={classes.shine}>
                {shown.text}
              </TextShimmer>
            )}
          </span>
        </span>
      </span>
      {showElapsed && (
        <span className={cx(classes.meta, classes.elapsed)} aria-hidden="true">
          {elapsed}
        </span>
      )}
      {showTokens && (
        <span className={cx(classes.meta, classes.tokens)} aria-hidden="true">
          <span>
            {showElapsed && <span className={classes.separator}>·</span>}
            <span>{fillTemplate(labels.tokens, { tokens: formatTokens(tokens) })}</span>
          </span>
        </span>
      )}
      {stalledView && stalledActions}
      {onStop && !done && (
        <Button
          variant="subtle"
          color="gray"
          size="compact-xs"
          className={classes.stop}
          onClick={onStop}
        >
          {labels.stop}
        </Button>
      )}
    </Box>
  );
});

AgentStatus.displayName = 'AgentStatus';
