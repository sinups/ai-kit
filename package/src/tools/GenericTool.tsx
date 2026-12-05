import React, { memo } from 'react';
import { IconTool } from '@tabler/icons-react';
import { useToolComplete } from '../hooks/use-tool-complete';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { StepState, ToolCallStep } from '../types/timeline';
import { cx } from '../utils/cx';
import classes from './GenericTool.module.css';

export interface GenericToolRowProps {
  /** Timeline step describing the tool call */
  step: ToolCallStep;
  /** Animation state of the step, the card shows shimmer while `animating` */
  state: StepState;
  /** Called once `step.duration` elapses while animating */
  onComplete: () => void;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Timeline-driven generic row: tool name with shimmer while animating */
export function GenericToolRow({ step, state, onComplete, className, style }: GenericToolRowProps) {
  useToolComplete(state === 'animating', step.duration, onComplete);
  const isPending = state === 'animating';

  return (
    <ToolRowBase
      shimmerLabel={step.toolName}
      completeLabel={step.toolName}
      isAnimating={isPending}
      detail={step.toolDetail}
      className={className}
      style={style}
    />
  );
}

export interface GenericToolProps {
  /** Icon component rendered in the 12x12 slot before the title */
  icon?: React.ComponentType<{ className?: string }>;
  /** Icon of the leading column when `icon` is not set, shown only by a look that turns that column on (Modern) so every row starts at the same x, `IconTool` by default */
  fallbackIcon?: React.ComponentType<{ className?: string }>;
  /** Row label, shown with shimmer while `isPending` */
  title: string;
  /** Muted, truncated text after the title */
  subtitle?: string;
  /** Whether the tool is still running */
  isPending: boolean;
  /** Whether the tool failed, the label turns the danger color */
  isError?: boolean;
  /** `quiet` dims the row for a call that is not running yet, `default` by default */
  tone?: 'default' | 'quiet';
  /** Content rendered at the end of the row, for example `ToolActivity` with elapsed time */
  trailingContent?: React.ReactNode;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Single-line tool row driven by registry metadata (title/subtitle/icon) */
export const GenericTool = memo(function GenericTool({
  icon,
  fallbackIcon = IconTool,
  title,
  subtitle,
  isPending,
  isError = false,
  tone = 'default',
  trailingContent,
  className,
  style,
}: GenericToolProps) {
  const Icon = icon;
  const FallbackIcon = fallbackIcon;

  return (
    <ToolRowBase
      icon={
        Icon ? <Icon className={classes.icon} /> : <FallbackIcon className={classes.fallbackIcon} />
      }
      shimmerLabel={title}
      completeLabel={title}
      isAnimating={isPending}
      detail={subtitle}
      trailingContent={trailingContent}
      className={cx(tone === 'quiet' && classes.quiet, isError && classes.error, className)}
      data-error={isError || undefined}
      style={style}
    />
  );
});

GenericTool.displayName = 'GenericTool';
