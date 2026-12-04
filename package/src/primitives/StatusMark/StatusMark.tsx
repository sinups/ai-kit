import React, { useState } from 'react';
import { Box } from '@mantine/core';
import { IconCircleDashed, IconCircleMinus, IconClock } from '@tabler/icons-react';
import { Spinner } from '../../Spinner/Spinner';
import { cx } from '../../utils/cx';
import classes from './StatusMark.module.css';

export type StatusMarkStatus =
  | 'success'
  | 'error'
  | 'running'
  | 'waiting'
  | 'queued'
  | 'cancelled'
  | 'declined';

export const STATUS_MARK_STATUSES: StatusMarkStatus[] = [
  'running',
  'waiting',
  'queued',
  'success',
  'error',
  'cancelled',
  'declined',
];

export interface StatusMarkProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /** What happened to the step, call or task the mark stands next to; `declined` is a request a person refused */
  status: StatusMarkStatus;
  /** Side of the mark in pixels, `14` by default */
  size?: 12 | 14;
  /** Word shown after the mark, such as `Failed` or `2m 3s`. Without it the mark is decorative unless `aria-label` is set */
  label?: React.ReactNode;
  /** Stops the ring of `running`, for a row inside a group that already shows one spinner */
  still?: boolean;
  /** Ref of the root element */
  ref?: React.Ref<HTMLSpanElement>;
}

function Glyph({
  status,
  size,
  still,
}: Required<Pick<StatusMarkProps, 'status' | 'size'>> & {
  still: boolean;
}) {
  if (status === 'running') {
    return <Spinner size={size} className={classes.glyph} data-still={still || undefined} />;
  }
  if (status === 'success') {
    return (
      <svg viewBox="0 0 24 24" fill="none" width={size} height={size} className={classes.glyph}>
        <circle cx="12" cy="12" r="12" className={classes.successDisc} />
        <path d="M5 12l5 5l10 -10" className={classes.successCheck} />
      </svg>
    );
  }
  if (status === 'error') {
    return (
      <svg viewBox="0 0 24 24" fill="none" width={size} height={size} className={classes.glyph}>
        <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" className={classes.errorDisc} />
        <path d="M12 8v4M12 16h.01" className={classes.errorSign} />
      </svg>
    );
  }
  if (status === 'declined') {
    return (
      <svg viewBox="0 0 24 24" fill="none" width={size} height={size} className={classes.glyph}>
        <path d="M6 6l12 12M18 6l-12 12" className={classes.declinedSign} />
      </svg>
    );
  }
  const StatusIcon =
    status === 'waiting' ? IconClock : status === 'queued' ? IconCircleDashed : IconCircleMinus;
  return <StatusIcon size={size} className={classes.glyph} />;
}

/** Small sign of a step, tool call or task: running, waiting, queued, done, failed, cancelled or declined */
export function StatusMark({
  status,
  size = 14,
  label,
  still = false,
  className,
  ref,
  'aria-label': ariaLabel,
  ...others
}: StatusMarkProps) {
  const [shown, setShown] = useState(status);
  const [changed, setChanged] = useState(false);
  if (shown !== status) {
    setShown(status);
    setChanged(true);
  }
  const withLabel = label !== undefined && label !== null && label !== false;

  return (
    <Box
      component="span"
      {...others}
      ref={ref}
      className={cx(classes.root, className)}
      data-status={status}
      data-changed={changed || undefined}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      <span className={classes.mark} key={status} aria-hidden>
        <Glyph status={status} size={size} still={still} />
      </span>
      {withLabel && <span className={classes.label}>{label}</span>}
    </Box>
  );
}

StatusMark.displayName = 'StatusMark';
