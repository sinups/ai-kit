import React, { memo, useMemo, useState } from 'react';
import { Box, Button, VisuallyHidden } from '@mantine/core';
import { IconAlertCircle, IconAlertTriangle, IconRefresh } from '@tabler/icons-react';
import { useCountdown } from '../hooks/use-countdown';
import { useChatLabels } from '../labels/chat-labels';
import { cx } from '../utils/cx';
import { truncateErrorMessage } from './error-message';
import classes from './ErrorMessage.module.css';

export type ErrorMessageRetry = {
  /** Current retry attempt, 1-based */
  attempt: number;
  /** Total attempts the client will make */
  maxAttempts?: number;
  /** When the next attempt starts, as a timestamp in ms or a `Date` */
  retryAt: number | Date;
};

export type ErrorMessageProps = {
  /** Card title, `labels.title` by default */
  title?: string;
  /** Error details shown under the title */
  message: string;
  /** Visual tone: `error` for failures, `warning` for rate limits and transient problems */
  variant?: 'error' | 'warning';
  /** Automatic retry schedule, renders a live countdown */
  retry?: ErrorMessageRetry;
  /** When a usage limit resets; rendered as a local time */
  resetsAt?: number | Date;
  /** Collapses a message longer than 6 lines or 600 characters behind "Show more", `false` by default */
  collapsible?: boolean;
  /** Renders a retry button */
  onRetry?: () => void;
  /** Stretches the card to the width of its container, `false` by default */
  fullWidth?: boolean;
  /** `row` drops the title and puts a status mark, the message and the retry button on one line, for an error inside a card that already names it; `card` by default */
  layout?: 'card' | 'row';
  /** Overrides of the default English labels */
  labels?: Partial<ErrorMessageLabels>;
  /** Class name added to the root element */
  className?: string;
};

export interface ErrorMessageLabels {
  /** Title when the `title` prop is not set, `Something went wrong` by default */
  title: string;
  /** Retry button, `Retry` by default */
  retry: string;
  /** Countdown text of an automatic retry, `secondsLeft` is `0` once the attempt has started */
  retrying: (secondsLeft: number, retry: ErrorMessageRetry) => string;
  /** Reset time text, receives the formatted local time, `Available again at {time}` by default */
  resetsAt: (time: string) => string;
  /** Button that expands a long collapsed message, `Show more` by default */
  showMore: string;
  /** Button that collapses an expanded long message, `Show less` by default */
  showLess: string;
}

function formatRetrying(secondsLeft: number, retry: ErrorMessageRetry): string {
  const attempt = retry.maxAttempts
    ? `${retry.attempt} of ${retry.maxAttempts}`
    : `${retry.attempt}`;
  return secondsLeft > 0 ? `Next try in ${secondsLeft}s · ${attempt}` : `Trying again · ${attempt}`;
}

function formatResetsAt(time: string): string {
  return `Available again at ${time}`;
}

export const DEFAULT_ERROR_MESSAGE_LABELS: ErrorMessageLabels = {
  title: 'Something went wrong',
  retry: 'Retry',
  retrying: formatRetrying,
  resetsAt: formatResetsAt,
  showMore: 'Show more',
  showLess: 'Show less',
};

/** Inline error card rendered in place of an assistant reply */
export const ErrorMessage = memo(function ErrorMessage({
  title,
  message,
  variant = 'error',
  retry,
  resetsAt,
  collapsible = false,
  onRetry,
  labels: labelsProp,
  fullWidth = false,
  layout = 'card',
  className,
}: ErrorMessageProps) {
  const contextLabels = useChatLabels('errorMessage');
  const labels = { ...DEFAULT_ERROR_MESSAGE_LABELS, ...contextLabels, ...labelsProp };
  const secondsLeft = useCountdown(retry?.retryAt);
  const [expanded, setExpanded] = useState(false);
  const shortened = useMemo(
    () => (collapsible ? truncateErrorMessage(message) : { text: message, truncated: false }),
    [collapsible, message]
  );

  const resetsAtText = useMemo(() => {
    const date =
      resetsAt === undefined ? null : resetsAt instanceof Date ? resetsAt : new Date(resetsAt);
    if (!date || Number.isNaN(date.getTime())) {
      return null;
    }
    const time = new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
    return labels.resetsAt(time);
  }, [resetsAt, labels.resetsAt]);

  const hasFooter = Boolean(retry || resetsAtText || onRetry);
  const text = (
    <div className={classes.message} data-collapsible={collapsible || undefined}>
      {shortened.truncated && !expanded ? shortened.text : message}
    </div>
  );
  const toggle = shortened.truncated && (
    <Button
      variant="subtle"
      color="gray"
      size="compact-xs"
      className={classes.toggle}
      aria-expanded={expanded}
      onClick={() => setExpanded((value) => !value)}
    >
      {expanded ? labels.showLess : labels.showMore}
    </Button>
  );
  const meta = (retry || resetsAtText) && (
    <div className={classes.meta}>
      {retry && secondsLeft !== undefined && <span>{labels.retrying(secondsLeft, retry)}</span>}
      {retry && (
        <VisuallyHidden aria-live="polite">
          {secondsLeft !== undefined && secondsLeft <= 0 ? labels.retrying(0, retry) : ''}
        </VisuallyHidden>
      )}
      {resetsAtText && <span>{resetsAtText}</span>}
    </div>
  );

  if (layout === 'row') {
    const Mark = variant === 'warning' ? IconAlertTriangle : IconAlertCircle;
    return (
      <Box className={cx(classes.root, className)} data-full-width={fullWidth || undefined}>
        <div className={classes.card} data-variant={variant} data-layout="row">
          <Mark size={16} className={classes.mark} aria-hidden />
          <div className={classes.rowText}>
            {text}
            {toggle}
            {meta}
          </div>
          {onRetry && (
            <Button
              size="sm"
              variant="default"
              className={classes.retry}
              leftSection={<IconRefresh size={14} aria-hidden />}
              onClick={onRetry}
            >
              {labels.retry}
            </Button>
          )}
        </div>
      </Box>
    );
  }

  return (
    <Box className={cx(classes.root, className)} data-full-width={fullWidth || undefined}>
      <div className={classes.card} data-variant={variant}>
        <div className={classes.title}>{title ?? labels.title}</div>
        {text}
        {toggle}
        {hasFooter && (
          <div className={classes.footer}>
            {meta || <div className={classes.meta} />}
            {onRetry && (
              <Button
                size="compact-xs"
                variant="default"
                className={classes.retry}
                onClick={onRetry}
              >
                {labels.retry}
              </Button>
            )}
          </div>
        )}
      </div>
    </Box>
  );
});

ErrorMessage.displayName = 'ErrorMessage';
