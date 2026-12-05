import React from 'react';
import { IconTool } from '@tabler/icons-react';
import { useToolComplete } from '../hooks/use-tool-complete';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { StepState, ToolCallStep } from '../types/timeline';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { cx } from '../utils/cx';
import classes from './ActionRow.module.css';

export const DEFAULT_ACTION_ROW_LABELS = [
  'Brewing...',
  'Crafting...',
  'Processing...',
  'Preparing...',
];

export interface ActionRowProps {
  /** Timeline step describing the tool call */
  step: ToolCallStep;
  /** Animation state of the step, the card shows shimmer while `animating` */
  state: StepState;
  /** Called once `step.duration` elapses while animating */
  onComplete: () => void;
  /** Index of the action in the timeline, selects the shimmer label */
  index: number;
  /** Shimmer labels picked in turn by `index`, the English `Brewing...` set by default */
  shimmerLabels?: readonly string[];
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Generic action row with a rotating "Brewing..." style shimmer label */
export function ActionRow({
  step,
  state,
  onComplete,
  index,
  shimmerLabels,
  className,
  style,
}: ActionRowProps) {
  useToolComplete(state === 'animating', step.duration, onComplete);
  const isAnimating = state === 'animating';
  const labels = shimmerLabels?.length ? shimmerLabels : DEFAULT_ACTION_ROW_LABELS;
  const label = labels[Math.abs(Math.trunc(index)) % labels.length] ?? labels[0]!;

  return (
    <ToolRowBase
      icon={<IconTool className={classes.lookIcon} />}
      shimmerLabel={label}
      completeLabel={step.toolName}
      isAnimating={isAnimating}
      trailingContent={
        <StatusMark status={isAnimating ? 'running' : 'success'} className={classes.statusMark} />
      }
      className={cx(classes.root, className)}
      style={style}
    />
  );
}
