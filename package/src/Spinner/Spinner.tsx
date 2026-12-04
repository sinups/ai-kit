import React from 'react';
import { cx } from '../utils/cx';
import classes from './Spinner.module.css';

export interface SpinnerClassNames {
  /** The pale full circle under the arc */
  track?: string;
  /** The quarter arc that turns */
  arc?: string;
}

export interface SpinnerProps extends Omit<React.ComponentPropsWithoutRef<'svg'>, 'children'> {
  /** Width and height, `14` by default */
  size?: number | string;
  /** Names the work for assistive tech: the spinner becomes a `status` with this name. Without it the spinner is decorative and hidden */
  label?: string;
  /** Classes for the circles inside the spinner */
  classNames?: SpinnerClassNames;
}

/** Ring that turns while work is going on right now: in a button, a status row, a tool header */
export function Spinner({ size = 14, label, className, classNames, ...others }: SpinnerProps) {
  const a11y = label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true };

  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      className={cx(classes.root, className)}
      {...a11y}
      {...others}
    >
      <g className={classes.ring}>
        <circle cx="8" cy="8" r="6" className={cx(classes.track, classNames?.track)} />
        <circle cx="8" cy="8" r="6" className={cx(classes.arc, classNames?.arc)} />
      </g>
    </svg>
  );
}

Spinner.displayName = 'Spinner';
