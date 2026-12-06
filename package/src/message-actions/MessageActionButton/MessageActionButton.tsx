import React from 'react';
import { ActionIcon, Tooltip } from '@mantine/core';
import { cx } from '../../utils/cx';
import classes from './MessageActionButton.module.css';

const TOOLTIP_EVENTS = { hover: true, focus: true, touch: false };

export interface MessageActionButtonProps {
  /** Accessible label and tooltip */
  label: string;
  /** Icon of the button, 16px like the built-in actions */
  icon: React.ReactNode;
  /** Solid icon drawn instead of `icon` where the look uses solid glyphs (Modern), 14px like the built-in actions; without it `icon` is drawn in every look */
  solidIcon?: React.ReactNode;
  /** Called on click */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Pressed state of a toggle such as a rating, reported as `aria-pressed` */
  active?: boolean;
  /** Whether the panel the button opens is open, reported as `aria-expanded` */
  expanded?: boolean;
  /** Id of the panel the button opens, reported as `aria-controls` */
  controls?: string;
  /** Disables the button, for example while the agent is responding */
  disabled?: boolean;
  /** Shows a loader in place of the icon */
  loading?: boolean;
  /** Keeps the icon in place and the button lit while its action runs, for icons that animate themselves */
  busy?: boolean;
  /** Value of `data-action`, a stable handle for tests */
  action?: string;
  /** Ref of the button element */
  ref?: React.Ref<HTMLButtonElement>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Icon button in the look of the message toolbar, for host actions in the `actions` slot of `MessageActions` */
export function MessageActionButton({
  label,
  icon,
  solidIcon,
  onClick,
  active,
  expanded,
  controls,
  disabled,
  loading,
  busy,
  action,
  ref,
  className,
  style,
}: MessageActionButtonProps) {
  return (
    <Tooltip
      label={label}
      withArrow
      openDelay={380}
      events={TOOLTIP_EVENTS}
      classNames={{ arrow: classes.arrow }}
    >
      <ActionIcon
        ref={ref}
        variant="subtle"
        color="gray"
        size="md"
        aria-label={label}
        data-action={action}
        data-busy={busy || undefined}
        aria-pressed={active}
        aria-expanded={expanded}
        aria-controls={controls}
        aria-busy={busy || undefined}
        loading={loading}
        disabled={disabled}
        onClick={onClick}
        className={cx(classes.root, className)}
        style={style}
      >
        {solidIcon === undefined || solidIcon === null ? (
          icon
        ) : (
          <span className={classes.glyph}>
            <span className={classes.line}>{icon}</span>
            <span className={classes.solid}>{solidIcon}</span>
          </span>
        )}
      </ActionIcon>
    </Tooltip>
  );
}

MessageActionButton.displayName = 'MessageActionButton';
