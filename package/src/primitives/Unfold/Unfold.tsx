import React from 'react';
import { Box } from '@mantine/core';
import { cx } from '../../utils/cx';
import classes from './Unfold.module.css';

export interface UnfoldProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'inert'> {
  /** Whether the content is shown */
  open: boolean;
  /** Content that unfolds; it stays mounted while closed */
  children?: React.ReactNode;
  /** Class name added to the inner element that holds the content */
  contentClassName?: string;
  /** Ref of the root element */
  ref?: React.Ref<HTMLDivElement>;
}

/** Body of a disclosure that grows to the height of its content; give its `id` to `aria-controls` of the trigger */
export function Unfold({
  open,
  children,
  className,
  contentClassName,
  ref,
  ...others
}: UnfoldProps) {
  return (
    <Box
      {...others}
      ref={ref}
      className={cx(classes.root, className)}
      data-open={open || undefined}
      aria-hidden={!open}
      inert={!open}
    >
      <div className={cx(classes.content, contentClassName)}>{children}</div>
    </Box>
  );
}

Unfold.displayName = 'Unfold';
