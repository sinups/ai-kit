import React, { memo, useEffect, useId, useRef, useState } from 'react';
import { ActionIcon, Box, Button } from '@mantine/core';
import { useElementSize, useUncontrolled } from '@mantine/hooks';
import {
  IconChevronsDown,
  IconChevronsUp,
  IconFileDescription,
  IconListDetails,
} from '@tabler/icons-react';
import { IconSpinner } from '../icons';
import { Markdown } from '../Markdown/Markdown';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import type { ToolPart } from '../types';
import { cx } from '../utils/cx';
import { areToolPropsEqual, getPartInput, getToolStatus } from '../utils/format-tool';
import classes from './PlanTool.module.css';
import { getPlanRun, readPlanEstimate, readPlanSteps, type PlanStep } from './plan-steps';
import {
  DEFAULT_PLAN_STEPS_LABELS,
  PlanEstimate,
  PlanRunStatus,
  PlanStepList,
  type PlanStepsLabels,
} from './PlanSteps';
import { useChatLabels } from '../labels/chat-labels';

export type Plan = {
  /** Plan id, used to build the file name (`plan-<id>.md`) */
  id?: string;
  /** Plan title shown under the header */
  title: string;
  /** Markdown summary, collapsed to a few lines until expanded */
  summary?: string;
  /** Steps of the plan for the step view: numbered, with a detail line, a tool chip, a status and a time */
  steps?: PlanStep[];
  /** Expected time of the whole plan as the host formats it, such as `~2 min`; shown with a clock on the right of the header */
  estimate?: string;
};

export type PlanView = 'auto' | 'document' | 'steps';

/** Shape of `part.input` accepted by `PlanTool` */
type PlanToolInput = {
  plan?: Plan;
  /** Called once when the approve button is clicked */
  onApprove?: () => void;
  /** Approve button label, `labels.approve` by default */
  approveLabel?: string;
  /** Marks the plan as already approved: the button is replaced by the `labels.approved` mark */
  approved?: boolean;
};

export interface PlanToolLabels extends PlanStepsLabels {
  /** Approve button, `Approve` by default */
  approve: string;
  /** Mark shown in place of the button once the plan is approved, `Approved` by default */
  approved: string;
  /** Accessible label of the collapse toggle, `Collapse plan` by default */
  collapse: string;
  /** Accessible label of the expand toggle, `Expand plan` by default */
  expand: string;
  /** Button that expands the summary, `Read detailed plan` by default */
  readMore: string;
  /** Button that collapses the summary, `Hide detailed plan` by default */
  readLess: string;
  /** Shown instead of the summary when the plan has none, `No plan summary provided.` by default */
  noSummary: string;
  /** Announced to screen readers while the plan is still being written, `Writing the plan` by default */
  writing: string;
}

export const DEFAULT_PLAN_TOOL_LABELS: PlanToolLabels = {
  ...DEFAULT_PLAN_STEPS_LABELS,
  approve: 'Approve',
  approved: 'Approved',
  collapse: 'Collapse plan',
  expand: 'Expand plan',
  readMore: 'Read detailed plan',
  readLess: 'Hide detailed plan',
  noSummary: 'No plan summary provided.',
  writing: 'Writing the plan',
};

export interface PlanToolProps {
  /** Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` */
  part: ToolPart;
  /** Chat status from `useChat()`, used to tell a pending tool from an interrupted one */
  chatStatus?: string;
  /** Whether the summary starts expanded, `false` by default */
  defaultExpanded?: boolean;
  /** Controlled state of the summary; pair it with `onExpandedChange` */
  expanded?: boolean;
  /** Called when the header toggle or the Read detailed plan button asks to expand or collapse the summary */
  onExpandedChange?: (expanded: boolean) => void;
  /** `document` shows the file name and the Markdown summary, `steps` shows `plan.steps` as a numbered tracker; `auto` (default) picks `steps` when `plan.steps` has items */
  view?: PlanView;
  /** Overrides of the default English labels */
  labels?: Partial<PlanToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function getPlanFileName(plan: Plan) {
  const rawId = typeof plan.id === 'string' ? plan.id.trim() : '';
  if (!rawId) {
    return 'plan-working.md';
  }
  if (rawId.endsWith('.md')) {
    return rawId;
  }
  return `plan-${rawId}.md`;
}

/** Renders a `tool-PlanWrite` part: plan file card with title, collapsible summary and approve button */
export const PlanTool = memo(function PlanTool({
  part,
  chatStatus,
  defaultExpanded,
  expanded,
  onExpandedChange,
  view = 'auto',
  labels: labelsProp,
  className,
  style,
}: PlanToolProps) {
  const contextLabels = useChatLabels('planTool');
  const labels = { ...DEFAULT_PLAN_TOOL_LABELS, ...contextLabels, ...labelsProp };
  const { isPending } = getToolStatus(part, chatStatus);
  const input = getPartInput(part) as PlanToolInput;
  const plan = input.plan;
  const [isExpanded, setIsExpanded] = useUncontrolled({
    value: expanded,
    defaultValue: defaultExpanded,
    finalValue: false,
    onChange: onExpandedChange,
  });
  const [isApproved, setIsApproved] = useState(false);
  const { ref: summaryRef, height: summaryHeight } = useElementSize();
  const approvedRef = useRef<HTMLSpanElement>(null);
  const stepFooterRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(false);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const summaryId = `${baseId}-summary`;

  useEffect(() => {
    if (isApproved) {
      // The step view swaps the Approved mark for the run status, and focus on the mark fell to body.
      (stepFooterRef.current ?? approvedRef.current)?.focus();
    }
  }, [isApproved]);

  useEffect(() => {
    const clip = clipRef.current;
    if (clip && !isExpanded) {
      setFits(clip.scrollHeight <= clip.clientHeight + 1);
    }
  }, [summaryHeight, isExpanded]);

  if (!plan || typeof plan !== 'object') {
    return null;
  }

  const steps = readPlanSteps(plan.steps);
  const isStepView = view === 'steps' || (view === 'auto' && steps.length > 0);
  const estimate = readPlanEstimate(plan.estimate);
  const estimateMark = estimate ? <PlanEstimate value={estimate} label={labels.estimate} /> : null;
  const toggle = () => setIsExpanded(!isExpanded);

  const handleApprove = () => {
    if (input.approved || isApproved) {
      return;
    }
    setIsApproved(true);
    if (typeof input.onApprove === 'function') {
      input.onApprove();
    }
  };

  const approval =
    input.approved || isApproved ? (
      <StatusMark
        ref={approvedRef}
        tabIndex={-1}
        status="success"
        label={labels.approved}
        className={classes.approved}
      />
    ) : (
      !isPending && (
        <Button
          size="xs"
          classNames={{ root: cx(classes.action, classes.approve) }}
          onClick={handleApprove}
        >
          {input.approveLabel ?? labels.approve}
        </Button>
      )
    );

  if (isStepView) {
    const run = getPlanRun(steps);
    const started = run.status !== 'idle';
    return (
      <Box
        className={cx(classes.card, className)}
        style={style}
        role="group"
        aria-labelledby={titleId}
        aria-busy={isPending || undefined}
        data-view="steps"
      >
        <div className={classes.header}>
          <div className={classes.headerContent}>
            {isPending ? (
              <IconSpinner size={12} className={classes.headerSpinner} aria-hidden />
            ) : (
              <IconListDetails size={14} className={classes.headerIcon} aria-hidden />
            )}
            <span className={classes.fileName}>{labels.stepCount(steps.length)}</span>
          </div>
          {estimateMark}
        </div>
        <div className={classes.body}>
          <div className={classes.content}>
            <h3 id={titleId} className={classes.title}>
              {plan.title}
            </h3>
            {steps.length > 0 ? (
              <PlanStepList steps={steps} labels={labels} label={plan.title} />
            ) : (
              <div className={classes.noSummary}>{labels.noSummary}</div>
            )}
          </div>
          {(started || approval) && (
            <div ref={stepFooterRef} tabIndex={-1} className={classes.footer} data-view="steps">
              {started ? <PlanRunStatus steps={steps} labels={labels} /> : approval}
            </div>
          )}
        </div>
        <VisuallyHiddenStatus>{isPending ? labels.writing : ''}</VisuallyHiddenStatus>
      </Box>
    );
  }

  const fileName = getPlanFileName(plan);
  const summary = typeof plan.summary === 'string' ? plan.summary.trim() : '';
  const hasSummary = summary.length > 0;
  const isAlreadyApproved = input.approved || isApproved;
  const isFloating = hasSummary && !isExpanded;
  const hasFooter = hasSummary || isAlreadyApproved || !isPending;
  return (
    <Box
      className={cx(classes.card, className)}
      style={style}
      role="group"
      aria-labelledby={titleId}
      aria-busy={isPending || undefined}
    >
      <div className={classes.header}>
        <div className={classes.headerContent}>
          {isPending ? (
            <IconSpinner size={12} className={classes.headerSpinner} aria-hidden />
          ) : (
            <IconFileDescription size={14} className={classes.headerIcon} aria-hidden />
          )}
          <span className={classes.fileName} title={fileName}>
            {fileName}
          </span>
        </div>
        {estimateMark}
        {hasSummary && (
          <ActionIcon
            size="xs"
            variant="transparent"
            color="gray"
            className={classes.toggle}
            onClick={toggle}
            aria-label={isExpanded ? labels.collapse : labels.expand}
            aria-expanded={isExpanded}
            aria-controls={summaryId}
          >
            {isExpanded ? (
              <IconChevronsUp size={14} aria-hidden />
            ) : (
              <IconChevronsDown size={14} aria-hidden />
            )}
          </ActionIcon>
        )}
      </div>

      <div className={classes.body}>
        <div className={classes.content}>
          <h3 id={titleId} className={classes.title}>
            {plan.title}
          </h3>

          {hasSummary ? (
            <div className={classes.summaryWrap}>
              <div
                id={summaryId}
                ref={clipRef}
                className={classes.summary}
                data-collapsed={!isExpanded || undefined}
                style={
                  isExpanded ? { maxHeight: summaryHeight > 0 ? summaryHeight : 'none' } : undefined
                }
              >
                <div ref={summaryRef}>
                  <Markdown content={summary} className={classes.markdown} />
                </div>
              </div>
              <div
                className={classes.fade}
                data-hidden={isExpanded || undefined}
                data-fits={fits || undefined}
                aria-hidden
              />
            </div>
          ) : (
            <div className={classes.noSummary}>{labels.noSummary}</div>
          )}
        </div>

        {hasFooter && (
          <div className={classes.footer} data-floating={isFloating || undefined}>
            {hasSummary && (
              <Button
                size="xs"
                variant="default"
                classNames={{ root: cx(classes.action, classes.quiet) }}
                onClick={toggle}
                aria-expanded={isExpanded}
                aria-controls={summaryId}
              >
                {isExpanded ? labels.readLess : labels.readMore}
              </Button>
            )}
            {approval}
          </div>
        )}
      </div>
      <VisuallyHiddenStatus>{isPending ? labels.writing : ''}</VisuallyHiddenStatus>
    </Box>
  );
}, areToolPropsEqual);

PlanTool.displayName = 'PlanTool';
