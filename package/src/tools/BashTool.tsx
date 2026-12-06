import React, { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mantine/core';
import { IconTerminal2 } from '@tabler/icons-react';
import { useToolComplete } from '../hooks/use-tool-complete';
import { IconThinSpinner } from '../icons';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { TextShimmer } from '../TextShimmer/TextShimmer';
import type { ToolPart } from '../types';
import type { StepState, ToolCallStep } from '../types/timeline';
import { useChatLabels } from '../labels/chat-labels';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import { getPartInput } from '../utils/format-tool';
import { stripAnsi } from '../utils/ansi';
import { getBashRunInfo, type BashRunInfo } from './bash-output';
import { formatToolDuration, getToolPartDuration } from './tool-timing';
import { ShellOutput, type ShellOutputLabels } from './ShellOutput';
import { ToolApprovalFooter, type ToolApproval } from './ToolApprovalFooter';
import { noopComplete, useToolStep } from './use-tool-step';
import classes from './BashTool.module.css';

function extractCommandSummary(cmd: string): string {
  return cmd
    .split('|')
    .map((s) => s.trim().split(/\s+/)[0] ?? '')
    .filter(Boolean)
    .slice(0, 4)
    .join(', ');
}

function toSingleLine(command: string): string {
  return command.replace(/\s+/g, ' ').trim();
}

export interface BashToolLabels {
  /** Header while the command runs, `{command}` is replaced, `Running command: {command}` by default */
  running: string;
  /** Header once the command finished, `{command}` is replaced, `Ran command: {command}` by default */
  ran: string;
  /** Accessible name of the plain output once it is cut and scrolls, `Command output` by default */
  outputRegion: string;
  /** Labels of the output panel */
  output: Partial<ShellOutputLabels>;
}

export const DEFAULT_BASH_TOOL_LABELS: BashToolLabels = {
  running: 'Running command: {command}',
  ran: 'Ran command: {command}',
  outputRegion: 'Command output',
  output: {},
};

export interface BashToolTerminalCardProps {
  /** Timeline step describing the tool call */
  step: ToolCallStep;
  /** Animation state of the step, the card shows shimmer while `animating` */
  state: StepState;
  /** Called once `step.duration` elapses while animating */
  onComplete: () => void;
  /** When set, renders `ToolApprovalFooter` with approve/reject buttons under the card */
  approval?: ToolApproval;
  /** Output and run metadata used by `withOutputMeta` and `formatOutput`, which also stream `run.output` while the command runs */
  run?: BashRunInfo;
  /** Output lines shown from the end with `formatOutput`, `8` by default */
  maxOutputLines?: number;
  /** Shows exit code, duration, timeout, size and a copy button above the output, `false` by default */
  withOutputMeta?: boolean;
  /** Renders ANSI colors, clickable links, pretty JSON and a Show all toggle in the output */
  formatOutput?: boolean;
  /** Header text: `short` lists the programs of a pipeline (`ls, grep`), `full` shows the whole command on one line, `short` by default */
  commandSummary?: 'short' | 'full';
  /** Time the finished command took in ms, `run.durationMs` by default; a look that shows the status mark (Modern) prints it after the check unless `withOutputMeta` already shows it, Default shows nothing for it */
  duration?: number;
  /** Overrides of the default English labels */
  labels?: Partial<BashToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function useClipped<T extends HTMLElement>(content: string | undefined) {
  const ref = useRef<T>(null);
  const [overflow, setOverflow] = useState({ scrollable: false, hiddenBelow: false });

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) {
      setOverflow({ scrollable: false, hiddenBelow: false });
      return;
    }
    const measure = () => {
      const scrollable = node.scrollHeight > node.clientHeight + 1;
      const hiddenBelow = node.scrollHeight > node.clientHeight + node.scrollTop + 1;
      setOverflow((prev) =>
        prev.scrollable === scrollable && prev.hiddenBelow === hiddenBelow
          ? prev
          : { scrollable, hiddenBelow }
      );
    };
    measure();
    node.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);
    return () => {
      node.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [content]);

  return [ref, overflow] as const;
}

/** Terminal-style card showing the command and (once finished) its output */
export function BashToolTerminalCard({
  step,
  state,
  onComplete,
  approval,
  run,
  maxOutputLines = 8,
  withOutputMeta = false,
  formatOutput = false,
  commandSummary = 'short',
  duration,
  labels: labelsProp,
  className,
  style,
}: BashToolTerminalCardProps) {
  useToolComplete(state === 'animating', step.duration, onComplete);
  const contextLabels = useChatLabels('bashTool');
  const units = useChatLabels('durationUnits');
  const labels = { ...DEFAULT_BASH_TOOL_LABELS, ...contextLabels, ...labelsProp };
  const isPending = state === 'animating';
  const command = step.bashCommand ?? step.toolDetail;
  const summary =
    commandSummary === 'full' ? toSingleLine(command) : extractCommandSummary(command);
  const rich = withOutputMeta || formatOutput;
  const output = rich
    ? (run?.output ?? (isPending ? undefined : step.bashOutput))
    : isPending
      ? undefined
      : (step.bashOutput ?? run?.output);
  const plainOutput = !rich && output ? stripAnsi(output) : undefined;
  const [outputRef, outputOverflow] = useClipped<HTMLDivElement>(plainOutput);
  const markStatus = (run?.exitCode !== undefined ? run.exitCode !== 0 : step.bashSuccess === false)
    ? 'error'
    : 'success';
  const finishedMs = duration ?? run?.durationMs;
  const finishedTime =
    !isPending && markStatus === 'success' && !withOutputMeta && finishedMs !== undefined
      ? formatToolDuration(finishedMs, units)
      : '';

  return (
    <Box className={cx(classes.card, className)} style={style}>
      <div className={classes.header}>
        <div
          className={classes.headerContent}
          title={commandSummary === 'full' ? summary : undefined}
        >
          <IconTerminal2 className={classes.icon} aria-hidden="true" />
          {isPending ? (
            <TextShimmer as="span" duration={1.2} className={classes.shimmer}>
              {fillTemplate(labels.running, { command: summary })}
            </TextShimmer>
          ) : (
            <span className={classes.title}>{fillTemplate(labels.ran, { command: summary })}</span>
          )}
        </div>
        {isPending ? (
          <IconThinSpinner size={12} className={classes.spinner} />
        ) : (
          <span className={classes.trail}>
            <StatusMark status={markStatus} className={classes.statusMark} />
            {finishedTime && <span className={classes.duration}>{finishedTime}</span>}
          </span>
        )}
      </div>
      <div className={classes.body}>
        <div className={classes.commandLine}>
          <span className={classes.prompt}>$ </span>
          <span className={classes.command}>{command}</span>
        </div>
        {rich
          ? (Boolean(output) || (withOutputMeta && !isPending && run?.exitCode !== undefined)) && (
              <ShellOutput
                labels={labels.output}
                variant="compact"
                className={classes.rich}
                output={output ?? ''}
                live={isPending}
                maxLines={formatOutput ? maxOutputLines : 0}
                formatJson={formatOutput}
                withMeta={withOutputMeta}
                withCopy={withOutputMeta}
                exitCode={isPending ? undefined : run?.exitCode}
                durationMs={run?.durationMs}
                startedAt={run?.startedAt}
                timeoutMs={run?.timeoutMs}
                sizeBytes={run?.sizeBytes}
              />
            )
          : plainOutput && (
              <div
                ref={outputRef}
                className={classes.output}
                data-clipped={outputOverflow.hiddenBelow || undefined}
                tabIndex={outputOverflow.scrollable ? 0 : undefined}
                role={outputOverflow.scrollable ? 'region' : undefined}
                aria-label={outputOverflow.scrollable ? labels.outputRegion : undefined}
              >
                {plainOutput}
              </div>
            )}
      </div>
      {approval && (
        <ToolApprovalFooter
          isPending={isPending}
          isComplete={Boolean(approval.hideWhenComplete) && state === 'complete'}
          {...approval}
        />
      )}
    </Box>
  );
}

export interface BashToolProps {
  /** Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` */
  part: ToolPart;
  /** Shows exit code, duration, timeout, size and a copy button above the output, `false` by default */
  withOutputMeta?: boolean;
  /** Renders ANSI colors, clickable links, pretty JSON and a Show all toggle in the output */
  formatOutput?: boolean;
  /** Header text: `short` lists the programs of a pipeline (`ls, grep`), `full` shows the whole command on one line, `short` by default */
  commandSummary?: 'short' | 'full';
  /** Overrides of the default English labels */
  labels?: Partial<BashToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Renders a `tool-Bash` part as a terminal card */
export const BashTool = memo(function BashTool({
  part,
  withOutputMeta,
  formatOutput,
  commandSummary,
  labels,
  className,
  style,
}: BashToolProps) {
  const input = getPartInput(part);
  const approval = input.approval as ToolApproval | undefined;
  const { step, stepState } = useToolStep(part, 'Bash', 'bash');
  const run = useMemo(() => {
    const info = getBashRunInfo(part);
    const errorText = typeof part.errorText === 'string' ? part.errorText.trim() : '';
    return part.state === 'output-error' && !info.output && errorText
      ? { ...info, output: errorText }
      : info;
  }, [part]);
  const duration = part.state === 'output-available' ? getToolPartDuration(part) : undefined;

  return (
    <BashToolTerminalCard
      step={step}
      state={stepState}
      onComplete={noopComplete}
      approval={approval}
      run={run}
      withOutputMeta={withOutputMeta}
      formatOutput={formatOutput}
      commandSummary={commandSummary}
      duration={duration}
      labels={labels}
      className={className}
      style={style}
    />
  );
});

BashTool.displayName = 'BashTool';
