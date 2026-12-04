import React from 'react';
import { IconCheck, IconCopy } from '@tabler/icons-react';
import classes from './CopyStateIcon.module.css';

export interface CopyStateIconProps {
  copied: boolean;
  size: number;
  /** Stroke width of both icons, `2` by default */
  stroke?: number;
}

export function CopyStateIcon({ copied, size, stroke }: CopyStateIconProps) {
  return (
    <span className={classes.root} data-copied={copied || undefined} aria-hidden>
      <IconCopy size={size} stroke={stroke} className={classes.copy} />
      <IconCheck size={size} stroke={stroke} className={classes.check} />
    </span>
  );
}
