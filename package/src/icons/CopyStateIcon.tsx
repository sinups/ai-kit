import React from 'react';
import { IconCheck, IconCopy } from '@tabler/icons-react';
import classes from './CopyStateIcon.module.css';

export interface CopyStateIconProps {
  copied: boolean;
  size: number;
}

export function CopyStateIcon({ copied, size }: CopyStateIconProps) {
  return (
    <span className={classes.root} data-copied={copied || undefined} aria-hidden>
      <IconCopy size={size} className={classes.copy} />
      <IconCheck size={size} className={classes.check} />
    </span>
  );
}
