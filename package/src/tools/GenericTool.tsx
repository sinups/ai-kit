import React, { memo } from 'react';
import { IconTool } from '@tabler/icons-react';
import { useToolComplete } from '../hooks/use-tool-complete';
import { useChatLabels } from '../labels/chat-labels';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { StepState, ToolCallStep } from '../types/timeline';
import { cx } from '../utils/cx';
import { formatDuration } from '../utils/format-elapsed';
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
  /** Look-only icon: drawn only by a look that turns the leading icon column on (Modern) and only when `icon` is not set, so every row of a list starts at the same x; Default shows no icon for it. `IconTool` by default */
  lookIcon?: React.ComponentType<{ className?: string }>;
  /** Look-only status mark at the end of the row (spinner, check or warning from `isPending` / `isError`), drawn only by a look that turns it on (Modern); Default shows nothing. `false` by default */
  lookStatusMark?: boolean;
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
  /** Time the finished call took in ms, see `getToolPartDuration`. With `lookStatusMark` a look that turns it on (Modern) shows it after the check and hides `trailingContent` of the finished row so the time is not repeated; Default shows nothing for it */
  duration?: number;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Single-line tool row driven by registry metadata (title/subtitle/icon) */
export const GenericTool = memo(function GenericTool({
  icon,
  lookIcon = IconTool,
  lookStatusMark = false,
  title,
  subtitle,
  isPending,
  isError = false,
  tone = 'default',
  trailingContent,
  duration,
  className,
  style,
}: GenericToolProps) {
  const Icon = icon;
  const LookIcon = lookIcon;
  const status = isError ? 'error' : isPending ? 'running' : 'success';
  const units = useChatLabels('durationUnits');
  const finishedTime =
    status === 'success' && duration !== undefined ? formatDuration(duration, units) : '';

  return (
    <ToolRowBase
      icon={Icon ? <Icon className={classes.icon} /> : <LookIcon className={classes.lookIcon} />}
      shimmerLabel={title}
      completeLabel={title}
      isAnimating={isPending}
      detail={subtitle}
      trailingContent={
        lookStatusMark && tone !== 'quiet' ? (
          <span className={classes.trail}>
            {finishedTime && trailingContent ? (
              <span className={classes.settledTrail}>{trailingContent}</span>
            ) : (
              trailingContent
            )}
            <StatusMark status={status} className={classes.statusMark} />
            {finishedTime && <span className={classes.duration}>{finishedTime}</span>}
          </span>
        ) : (
          trailingContent
        )
      }
      className={cx(
        classes.root,
        tone === 'quiet' && classes.quiet,
        isError && classes.error,
        className
      )}
      data-error={isError || undefined}
      style={style}
    />
  );
});

GenericTool.displayName = 'GenericTool';
