import React, { memo } from 'react';
import { UnstyledButton } from '@mantine/core';
import { IconPaperclip, IconPlus } from '@tabler/icons-react';
import { cx } from '../utils/cx';
import classes from './AttachmentButton.module.css';

export type AttachmentButtonIcon = 'plus' | 'paperclip';

export interface AttachmentButtonLabels {
  /** Accessible label of the button, `Attach` by default */
  attach: string;
}

export const DEFAULT_ATTACHMENT_BUTTON_LABELS: AttachmentButtonLabels = {
  attach: 'Attach',
};

export interface AttachmentButtonProps {
  /** Called on click; open the file picker here */
  onClick?: () => void;
  /**
   * Icon to render inside the button.
   * - `'plus'` (default): a `+` glyph, matches the generic "add something" affordance.
   * - `'paperclip'`: a paperclip glyph, matches the more literal "attach file" affordance.
   * - Any ReactNode fully overrides the icon; built-in sizing and color apply only to presets.
   */
  icon?: AttachmentButtonIcon | React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<AttachmentButtonLabels>;
  /** Turns the button off, for example while the composer is disabled */
  disabled?: boolean;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function isIconName(value: unknown): value is AttachmentButtonIcon {
  return value === 'plus' || value === 'paperclip';
}

/** Round 28px "Attach" button rendered in the composer toolbar */
export const AttachmentButton = memo(function AttachmentButton({
  onClick,
  icon = 'plus',
  labels: labelsProp,
  disabled,
  className,
  style,
}: AttachmentButtonProps) {
  const labels = { ...DEFAULT_ATTACHMENT_BUTTON_LABELS, ...labelsProp };
  let iconNode: React.ReactNode;
  if (isIconName(icon)) {
    iconNode =
      icon === 'paperclip' ? (
        <IconPaperclip size={16} className={classes.icon} stroke={2} />
      ) : (
        <IconPlus size={16} className={classes.icon} stroke={2} />
      );
  } else {
    iconNode = icon;
  }

  return (
    <UnstyledButton
      onClick={onClick}
      disabled={disabled}
      className={cx(classes.root, className)}
      style={style}
      aria-label={labels.attach}
    >
      {iconNode}
    </UnstyledButton>
  );
});

AttachmentButton.displayName = 'AttachmentButton';
