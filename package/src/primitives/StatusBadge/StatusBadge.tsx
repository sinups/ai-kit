import React, { memo, useState } from 'react';
import { Badge, Box, Group, Loader, Text, type MantineSize } from '@mantine/core';
import { cx } from '../../utils/cx';
import { getStatusMeta, type AgentUiStatus, type StatusMeta } from './status-meta';
import classes from './StatusBadge.module.css';

export interface StatusBadgeProps extends Omit<
  React.ComponentPropsWithoutRef<'div'>,
  'children' | 'color'
> {
  /** Status from the shared vocabulary */
  status: AgentUiStatus;
  /** Overrides the default English label of the status */
  label?: string;
  /** `badge` renders a Mantine `Badge`, `dot` renders a colored dot with text, `badge` by default */
  variant?: 'badge' | 'dot';
  /** Badge and text size, `sm` by default */
  size?: MantineSize;
  /** Shows the sign of the status: an icon, a dot or a loader for `pending` and `running`, `true` by default */
  withIcon?: boolean;
  /** Sign of the `dot` variant: `dot` a colored dot, `icon` the status icon in the same color; `pending` and `running` keep their loader, `dot` by default */
  signShape?: 'dot' | 'icon';
  /** Draws a still dot instead of the loader for `pending` and `running`, `false` by default */
  staticSign?: boolean;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
  /** Ref of the root element */
  ref?: React.Ref<HTMLDivElement>;
}

const ICON_SIZE: Record<MantineSize, number> = { xs: 10, sm: 12, md: 14, lg: 16, xl: 18 };

function StatusGlyph({ meta, size, keep }: { meta: StatusMeta; size: number; keep?: boolean }) {
  const StatusIcon = meta.icon;
  return (
    <Box
      component="span"
      className={classes.glyph}
      data-keep={keep || meta.mark === 'icon' || undefined}
      aria-hidden
    >
      {meta.loading ? (
        <Loader size={size} className={classes.loader} />
      ) : (
        <StatusIcon size={size} />
      )}
    </Box>
  );
}

/** Status of a server, agent, task or tool from one shared vocabulary */
export const StatusBadge = memo(function StatusBadge({
  status,
  label,
  variant = 'badge',
  size = 'sm',
  withIcon = true,
  signShape = 'dot',
  staticSign = false,
  className,
  style,
  title,
  ref,
  onPointerEnter,
  ...others
}: StatusBadgeProps) {
  const [cut, setCut] = useState(false);
  const meta = getStatusMeta(status);
  const text = label ?? meta.label;
  const iconSize = ICON_SIZE[size];
  const withDot = meta.mark === 'live' || meta.mark === 'dot';
  const still = withIcon && staticSign && meta.loading;
  const measureCut = (event: React.PointerEvent<HTMLDivElement>) => {
    const label = event.currentTarget.querySelector<HTMLElement>('[data-label]');
    setCut(!!label && label.scrollWidth > label.clientWidth);
    onPointerEnter?.(event);
  };
  const shownTitle = title ?? (cut ? text : undefined);

  if (variant === 'dot') {
    const spins = withIcon && meta.loading && !still;
    const iconSign = withIcon && signShape === 'icon' && !meta.loading;
    return (
      <Group
        gap={6}
        wrap="nowrap"
        {...others}
        ref={ref}
        className={cx(classes.dotRoot, className)}
        style={style}
        title={shownTitle}
        onPointerEnter={measureCut}
        data-status={status}
        data-tone={meta.tone}
        data-size={size}
      >
        <Box component="span" className={classes.sign} data-color={meta.color} aria-hidden>
          {iconSign ? (
            <StatusGlyph meta={meta} size={iconSize} keep />
          ) : (
            <Box
              component="span"
              className={classes.dot}
              data-keep={!spins || undefined}
              data-live={(withIcon && !still && meta.mark === 'live') || undefined}
            />
          )}
          {spins && <StatusGlyph meta={meta} size={iconSize} />}
        </Box>
        <Text size={size} c="var(--_status-badge-label)" truncate className={classes.text} data-label>
          {text}
        </Text>
      </Group>
    );
  }

  return (
    <Badge
      variant="light"
      color={meta.color}
      size={size}
      {...others}
      ref={ref}
      className={cx(classes.badge, className)}
      classNames={{ section: classes.section }}
      attributes={{ label: { 'data-label': true } }}
      style={style}
      title={shownTitle}
      onPointerEnter={measureCut}
      data-status={status}
      data-tone={meta.tone}
      data-size={size}
      data-sign={withIcon ? (still ? 'dot' : meta.mark) : undefined}
      leftSection={
        still ? (
          <Box component="span" className={classes.dot} data-keep aria-hidden />
        ) : withIcon ? (
          <>
            {withDot && (
              <Box
                component="span"
                className={classes.dot}
                data-live={meta.mark === 'live' || undefined}
                aria-hidden
              />
            )}
            <StatusGlyph meta={meta} size={meta.loading ? iconSize - 2 : iconSize} />
          </>
        ) : undefined
      }
    >
      {text}
    </Badge>
  );
});

StatusBadge.displayName = 'StatusBadge';
