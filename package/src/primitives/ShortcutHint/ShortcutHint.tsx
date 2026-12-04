import React, { Fragment, memo, useSyncExternalStore } from 'react';
import { Box, Group, Kbd, Text, VisuallyHidden, type MantineSize } from '@mantine/core';
import { cx } from '../../utils/cx';
import {
  describeShortcut,
  detectShortcutPlatform,
  formatShortcut,
  type ShortcutPlatform,
} from './format-shortcut';
import classes from './ShortcutHint.module.css';

export interface ShortcutHintProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'className' | 'style'
> {
  /** Shortcut such as `mod+K`, or keys of one combination such as `['shift', 'enter']`; `mod` is ⌘ on macOS and Ctrl elsewhere. Named keys: `mod`, `cmd`, `ctrl`, `alt`, `shift`, `enter`, `esc`, `tab`, `space`, `backspace`, `delete`, `up`, `down`, `left`, `right`, `pageup`, `pagedown`, `home`, `end`, `plus`, `f1`–`f12` */
  keys: string | string[];
  /** Text shown before the keys */
  label?: React.ReactNode;
  /** Platform used to render modifier keys, `"mac"` or `"other"`; detected from `navigator` by default */
  platform?: ShortcutPlatform;
  /** Size of the keys and the label: `xs`, `sm`, `md`, `lg` or `xl`; `xs` by default */
  size?: MantineSize;
  /** Shortcut in words for screen readers, such as `Command K`; built from `keys` in English by default */
  keysLabel?: string;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
  /** Ref of the root element */
  ref?: React.Ref<HTMLDivElement>;
}

const GLYPH = /^[^ -~]+$/;

const subscribe = () => () => {};
const getServerPlatform = (): ShortcutPlatform => 'other';

/** Keyboard shortcut rendered with `Kbd`, the modifier key resolved per platform */
export const ShortcutHint = memo(function ShortcutHint({
  keys,
  label,
  platform: platformProp,
  size = 'xs',
  keysLabel,
  className,
  style,
  ref,
  ...others
}: ShortcutHintProps) {
  const detected = useSyncExternalStore(subscribe, detectShortcutPlatform, getServerPlatform);
  const platform = platformProp ?? detected;
  const formatted = formatShortcut(keys, platform);

  if (formatted.length === 0) {
    return null;
  }

  const spoken = keysLabel ?? describeShortcut(keys, platform);
  const hasSpokenText = spoken !== formatted.join(' ');
  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';

  return (
    <Group
      gap={6}
      wrap="nowrap"
      {...others}
      ref={ref}
      className={cx(classes.root, className)}
      style={style}
      data-size={size}
    >
      {hasLabel && (
        <Text size={size} className={classes.label}>
          {label}
        </Text>
      )}
      <Box component="kbd" className={classes.combo} data-platform={platform}>
        <Box component="span" className={classes.keys} aria-hidden={hasSpokenText || undefined}>
          {formatted.map((key, index) => (
            <Fragment key={`${key}-${index}`}>
              {index > 0 && platform === 'other' && (
                <Box component="span" className={classes.separator} aria-hidden>
                  +
                </Box>
              )}
              <Kbd size={size} className={classes.key} data-glyph={GLYPH.test(key) || undefined}>
                {key}
              </Kbd>
            </Fragment>
          ))}
        </Box>
        {hasSpokenText && <VisuallyHidden className={classes.spoken}>{spoken}</VisuallyHidden>}
      </Box>
    </Group>
  );
});

ShortcutHint.displayName = 'ShortcutHint';
