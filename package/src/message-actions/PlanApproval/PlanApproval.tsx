import React, { memo, useEffect, useId, useRef, useState } from 'react';
import { Alert, Box, Button, Group, Menu, Spoiler, Stack, Text, Textarea } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import {
  IconAlertCircle,
  IconCheck,
  IconChevronDown,
  IconFileDescription,
  IconListDetails,
  IconPencil,
  IconX,
} from '@tabler/icons-react';
import { Markdown } from '../../Markdown/Markdown';
import { StatusBadge } from '../../primitives/StatusBadge/StatusBadge';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { Spinner } from '../../Spinner/Spinner';
import type { Plan, PlanView } from '../../tools/PlanTool';
import { readPlanEstimate, readPlanSteps } from '../../tools/plan-steps';
import {
  DEFAULT_PLAN_STEPS_LABELS,
  PlanEstimate,
  PlanStepList,
  type PlanStepsLabels,
} from '../../tools/PlanSteps';
import { cx } from '../../utils/cx';
import {
  getApproveModeLabel,
  getCollapsedPlanHeight,
  getPlanFileName,
  type PlanApproveOption,
} from '../plan-approval';
import type { PlanDecision } from '../types';
import { usePendingActions } from '../../hooks/use-pending-actions';
import classes from './PlanApproval.module.css';

export interface PlanApprovalLabels extends PlanStepsLabels {
  /** Control that expands a long plan, `Show full plan` by default */
  showFull: string;
  /** Control that collapses the plan again, `Show less` by default */
  showLess: string;
  /** Shown instead of the plan text when `plan.summary` is empty, `No plan details provided.` by default */
  empty: string;
  /** Main button, `Approve` by default */
  approve: string;
  /** Button that opens the edits field and the button that sends it, `Approve with edits` by default */
  approveWithEdits: string;
  /** Button that sends the feedback, `Reject` by default */
  reject: string;
  /** Button that opens the feedback field, `Reject with feedback` by default */
  rejectWithFeedback: string;
  /** Button that returns from a field to the three actions, `Back` by default */
  back: string;
  /** Label of the edits field and of the quoted edits, `Edits to the plan` by default */
  editsLabel: string;
  /** Placeholder of the edits field */
  editsPlaceholder: string;
  /** Label of the feedback field and of the quoted feedback, `Why is the plan rejected?` by default */
  feedbackLabel: string;
  /** Placeholder of the feedback field */
  feedbackPlaceholder: string;
  /** Final state after Approve, `Approved` by default */
  approved: string;
  /** Final state after Approve with edits, `Approved with edits` by default */
  approvedWithEdits: string;
  /** Final state after Reject, `Rejected` by default */
  rejected: string;
  /** Error shown when an action rejects without a message, `Could not send the decision` by default */
  error: string;
  /** Accessible name of the button that opens the approval modes, `More approval options` by default */
  moreApproveOptions: string;
  /** Announced to screen readers while an action is running, `Sending the decision` by default */
  sending: string;
}

export const DEFAULT_PLAN_APPROVAL_LABELS: PlanApprovalLabels = {
  ...DEFAULT_PLAN_STEPS_LABELS,
  showFull: 'Show full plan',
  showLess: 'Show less',
  empty: 'No plan details provided.',
  approve: 'Approve',
  approveWithEdits: 'Approve with edits',
  reject: 'Reject',
  rejectWithFeedback: 'Reject with feedback',
  back: 'Back',
  editsLabel: 'Edits to the plan',
  editsPlaceholder: 'Describe what to change before the agent starts',
  feedbackLabel: 'Why is the plan rejected?',
  feedbackPlaceholder: 'Tell the agent what to do instead',
  approved: 'Approved',
  approvedWithEdits: 'Approved with edits',
  rejected: 'Rejected',
  error: 'Could not send the decision',
  moreApproveOptions: 'More approval options',
  sending: 'Sending the decision',
};

type Mode = 'idle' | 'edits' | 'reject';
type NoteMode = Exclude<Mode, 'idle'>;

const SLIDE_FALLBACK_MS = 400;

export interface PlanApprovalProps {
  /** Plan in the same shape as `PlanTool`: `summary` is rendered as Markdown */
  plan: Plan;
  /** Approves the plan as is, with the picked `approveOptions` value when options are set; the button shows a spinner until the promise settles */
  onApprove: (mode?: string) => void | Promise<void>;
  /** Approval modes such as auto-accept edits; the approve button uses the first one and a menu offers all of them */
  approveOptions?: PlanApproveOption[];
  /** Adds "Approve with edits", called with the trimmed edits */
  onApproveWithEdits?: (edits: string) => void | Promise<void>;
  /** Adds "Reject with feedback", called with the trimmed feedback */
  onReject?: (feedback: string) => void | Promise<void>;
  /** Decision already made, renders the final state instead of the actions. Controlled when set: `null` keeps the actions and the host owns the state; leave it unset and the card keeps the decision it reached itself */
  decision?: PlanDecision | null;
  /** Number of lines the plan is collapsed to, `8` by default; the step view is never collapsed */
  collapsedLines?: number;
  /** `document` shows the file name and the Markdown summary, `steps` shows `plan.steps` as a numbered list; `auto` (default) picks `steps` when `plan.steps` has items */
  view?: PlanView;
  /** Overrides of the default English labels */
  labels?: Partial<PlanApprovalLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function getDecisionLabel(
  decision: PlanDecision,
  labels: PlanApprovalLabels,
  approveOptions: PlanApproveOption[] | undefined
) {
  const base =
    decision.kind === 'approved'
      ? labels.approved
      : decision.kind === 'approved-with-edits'
        ? labels.approvedWithEdits
        : labels.rejected;
  const modeLabel =
    decision.kind === 'rejected' ? undefined : getApproveModeLabel(approveOptions, decision.mode);
  return modeLabel ? `${base} · ${modeLabel}` : base;
}

/** Plan review card: collapsible Markdown plan with approve, approve with edits and reject with feedback */
export const PlanApproval = memo(function PlanApproval({
  plan,
  onApprove,
  approveOptions,
  onApproveWithEdits,
  onReject,
  decision: decisionProp,
  collapsedLines = 8,
  view = 'auto',
  labels: labelsProp,
  className,
  style,
}: PlanApprovalProps) {
  const labels = { ...DEFAULT_PLAN_APPROVAL_LABELS, ...labelsProp };
  const [mode, setMode] = useState<Mode>('idle');
  const [notes, setNotes] = useState<Record<NoteMode, string>>({ edits: '', reject: '' });
  const [planExpanded, setPlanExpanded] = useState(false);
  const [internalDecision, setInternalDecision] = useState<PlanDecision | null>(null);
  const { isPending: actionPending, error, tryRun, clearError } = usePendingActions(labels.error);
  const decision = decisionProp === undefined ? internalDecision : decisionProp;
  const isPending = actionPending();
  const summary = plan.summary?.trim() ?? '';
  const steps = readPlanSteps(plan.steps);
  const estimate = readPlanEstimate(plan.estimate);
  const isStepView = view === 'steps' || (view === 'auto' && steps.length > 0);
  const note = mode === 'idle' ? '' : notes[mode];
  const trimmedNote = note.trim();
  const decisionLabel = decision ? getDecisionLabel(decision, labels, approveOptions) : '';
  const titleId = useId();

  const editsButtonRef = useRef<HTMLButtonElement>(null);
  const rejectButtonRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<NoteMode | null>(null);
  const focusResult = useRef(false);

  const { ref: footerRef, height: footerHeight } = useElementSize();
  const footerKey = decision ? 'result' : mode;
  const slideKey = `${footerKey}:${error ? 'error' : 'ok'}`;
  const [shownSlideKey, setShownSlideKey] = useState(slideKey);
  const [sliding, setSliding] = useState(false);
  const [moved, setMoved] = useState(false);
  if (shownSlideKey !== slideKey) {
    setShownSlideKey(slideKey);
    setSliding(true);
    setMoved(true);
  }

  useEffect(() => {
    if (!sliding) {
      return undefined;
    }
    const timer = setTimeout(() => setSliding(false), SLIDE_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [sliding, slideKey]);

  useEffect(() => {
    if (mode === 'idle' && returnTo.current) {
      const target = returnTo.current === 'edits' ? editsButtonRef : rejectButtonRef;
      returnTo.current = null;
      target.current?.focus();
    }
  }, [mode]);

  useEffect(() => {
    if (decision && focusResult.current) {
      focusResult.current = false;
      resultRef.current?.focus();
    }
  }, [decision]);

  const decide = async (next: PlanDecision, action: () => void | Promise<void>) => {
    const ok = await tryRun(next.kind, action, { exclusive: true });
    if (ok) {
      focusResult.current = true;
      returnTo.current = mode === 'idle' ? null : mode;
      setInternalDecision(next);
      setNotes({ edits: '', reject: '' });
      setMode('idle');
    }
  };

  const switchMode = (next: Mode) => {
    clearError();
    if (next === 'idle' && mode !== 'idle') {
      returnTo.current = mode;
    }
    setMode(next);
  };

  const approve = (approveMode?: string) =>
    decide(
      approveMode === undefined ? { kind: 'approved' } : { kind: 'approved', mode: approveMode },
      () => (approveMode === undefined ? onApprove() : onApprove(approveMode))
    );

  const submitNote = () => {
    if (!trimmedNote) {
      return;
    }
    if (mode === 'edits') {
      decide({ kind: 'approved-with-edits', edits: trimmedNote }, () =>
        onApproveWithEdits?.(trimmedNote)
      );
    } else if (mode === 'reject') {
      decide({ kind: 'rejected', feedback: trimmedNote }, () => onReject?.(trimmedNote));
    }
  };

  const approving = actionPending('approved');
  const otherPending = isPending && !approving;

  const approveButton = (
    <Button
      size="xs"
      classNames={{ root: classes.action }}
      leftSection={approving ? <Spinner size={14} /> : <IconCheck size={14} aria-hidden />}
      aria-disabled={approving || undefined}
      disabled={otherPending}
      onClick={() => approve(approveOptions?.[0]?.value)}
    >
      {labels.approve}
    </Button>
  );

  let footer: React.ReactNode;
  if (decision) {
    const edits = decision.kind === 'approved-with-edits' ? decision.edits : undefined;
    const feedback = decision.kind === 'rejected' ? decision.feedback : undefined;
    footer = (
      <Stack gap="xs" ref={resultRef} tabIndex={-1} role="status" className={classes.result}>
        <Group gap="xs">
          <StatusBadge
            status={decision.kind === 'rejected' ? 'error' : 'success'}
            label={decisionLabel}
          />
        </Group>
        {(edits || feedback) && (
          <Stack gap={2} className={classes.note} data-tone={feedback ? 'danger' : 'info'}>
            <Text size="xs" c="dimmed">
              {feedback ? labels.feedbackLabel : labels.editsLabel}
            </Text>
            <Text size="sm" className={classes.noteText}>
              {edits || feedback}
            </Text>
          </Stack>
        )}
      </Stack>
    );
  } else if (mode !== 'idle') {
    const isEdits = mode === 'edits';
    const noteMode = mode;
    const SubmitIcon = isEdits ? IconPencil : IconX;
    footer = (
      <Stack gap="xs">
        <Textarea
          label={isEdits ? labels.editsLabel : labels.feedbackLabel}
          placeholder={isEdits ? labels.editsPlaceholder : labels.feedbackPlaceholder}
          autosize
          minRows={2}
          maxRows={8}
          autoFocus
          value={note}
          readOnly={isPending}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setNotes((current) => ({ ...current, [noteMode]: value }));
          }}
          onKeyDown={(event) => {
            if (isPending) {
              return;
            }
            if (event.key === 'Escape') {
              switchMode('idle');
            } else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              submitNote();
            }
          }}
        />
        <Group justify="flex-end" className={classes.actions}>
          <Button
            size="xs"
            variant="default"
            classNames={{ root: cx(classes.action, classes.quiet) }}
            onClick={() => switchMode('idle')}
            disabled={isPending}
          >
            {labels.back}
          </Button>
          <Button
            size="xs"
            classNames={{ root: classes.action }}
            color={isEdits ? undefined : 'var(--ae-danger-fill)'}
            leftSection={isPending ? <Spinner size={14} /> : <SubmitIcon size={14} aria-hidden />}
            disabled={!trimmedNote}
            aria-disabled={isPending || undefined}
            onClick={submitNote}
          >
            {isEdits ? labels.approveWithEdits : labels.reject}
          </Button>
        </Group>
      </Stack>
    );
  } else {
    footer = (
      <Group
        justify="flex-end"
        className={classes.actions}
        data-stack={onReject && onApproveWithEdits ? true : undefined}
        data-split={approveOptions && approveOptions.length > 0 ? true : undefined}
      >
        {onReject && (
          <Button
            ref={rejectButtonRef}
            size="xs"
            variant="default"
            classNames={{ root: cx(classes.action, classes.quiet) }}
            onClick={() => switchMode('reject')}
            disabled={isPending}
          >
            {labels.rejectWithFeedback}
          </Button>
        )}
        {onApproveWithEdits && (
          <Button
            ref={editsButtonRef}
            size="xs"
            variant="default"
            classNames={{ root: cx(classes.action, classes.quiet) }}
            onClick={() => switchMode('edits')}
            disabled={isPending}
          >
            {labels.approveWithEdits}
          </Button>
        )}
        {approveOptions && approveOptions.length > 0 ? (
          <Button.Group className={classes.approveGroup}>
            {approveButton}
            <Menu position="bottom-end" disabled={isPending}>
              <Menu.Target>
                <Button
                  size="xs"
                  px={6}
                  classNames={{ root: classes.action }}
                  disabled={otherPending}
                  aria-disabled={approving || undefined}
                  aria-label={labels.moreApproveOptions}
                >
                  <IconChevronDown size={14} aria-hidden />
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                {approveOptions.map((option) => (
                  <Menu.Item key={option.value} onClick={() => approve(option.value)}>
                    <Text size="xs">{option.label}</Text>
                    {option.description && (
                      <Text size="xs" c="dimmed">
                        {option.description}
                      </Text>
                    )}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
          </Button.Group>
        ) : (
          approveButton
        )}
      </Group>
    );
  }

  return (
    <Box
      className={cx(classes.card, className)}
      style={style}
      role="group"
      aria-labelledby={titleId}
      aria-busy={isPending || undefined}
    >
      <div className={classes.header}>
        <Group gap={6} wrap="nowrap" c="dimmed">
          {isStepView ? (
            <IconListDetails size={14} className={classes.metaIcon} aria-hidden />
          ) : (
            <IconFileDescription size={14} className={classes.metaIcon} aria-hidden />
          )}
          <Text
            size="xs"
            c="dimmed"
            truncate="end"
            miw={0}
            className={classes.metaText}
            data-view={isStepView ? 'steps' : undefined}
          >
            {isStepView ? labels.stepCount(steps.length) : getPlanFileName(plan)}
          </Text>
          {estimate && <PlanEstimate value={estimate} label={labels.estimate} />}
        </Group>
        <Text component="h3" id={titleId} className={classes.title}>
          {plan.title}
        </Text>
      </div>
      <div className={classes.body} data-view={isStepView ? 'steps' : undefined}>
        {isStepView && steps.length > 0 ? (
          <PlanStepList steps={steps} labels={labels} label={plan.title} />
        ) : summary && !isStepView ? (
          <Spoiler
            maxHeight={getCollapsedPlanHeight(collapsedLines)}
            showLabel={labels.showFull}
            hideLabel={labels.showLess}
            expanded={planExpanded}
            onExpandedChange={setPlanExpanded}
            transitionDuration={380}
            data-open={planExpanded || undefined}
            classNames={{
              root: classes.spoiler,
              content: classes.spoilerContent,
              control: classes.spoilerControl,
            }}
          >
            <Markdown content={summary} />
          </Spoiler>
        ) : (
          <Text size="sm" c="dimmed">
            {labels.empty}
          </Text>
        )}
      </div>
      <div className={classes.footer}>
        <div
          className={classes.footerSlide}
          data-sliding={sliding || undefined}
          style={sliding && footerHeight > 0 ? { height: footerHeight } : undefined}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === 'height') {
              setSliding(false);
            }
          }}
        >
          <div ref={footerRef} className={classes.footerContent}>
            {error && (
              <Alert
                color="red"
                variant="light"
                p="xs"
                className={moved ? classes.appear : undefined}
                icon={<IconAlertCircle size={16} />}
              >
                {error}
              </Alert>
            )}
            <div key={footerKey} className={moved ? classes.appear : undefined}>
              {footer}
            </div>
          </div>
        </div>
      </div>
      <VisuallyHiddenStatus>{isPending ? labels.sending : ''}</VisuallyHiddenStatus>
    </Box>
  );
});

PlanApproval.displayName = 'PlanApproval';
