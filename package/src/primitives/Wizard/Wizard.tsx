import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Box,
  Button,
  Divider,
  Fieldset,
  Group,
  Menu,
  rem,
  Stack,
  Text,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { IconAlertCircle, IconCheck, IconChevronDown, IconChevronLeft } from '@tabler/icons-react';
import { Spinner } from '../../Spinner/Spinner';
import { cx } from '../../utils/cx';
import { getErrorMessage } from '../../utils/error-message';
import { VisuallyHiddenStatus } from '../VisuallyHiddenStatus/VisuallyHiddenStatus';
import { useWizard, type WizardNextResult } from './use-wizard';
import { getFirstField, opensListOnFocus } from './wizard-focus';
import type { WizardStep } from './wizard-state';
import { WizardFormContext, type WizardFormContextValue } from './WizardFields';
import classes from './Wizard.module.css';

export interface WizardLabels {
  /** Button that returns to the previous step, `Back` by default */
  back: string;
  /** Main button on every step but the last, `Next` by default */
  next: string;
  /** Main button on the last step and on every step of a `nonLinear` wizard, `Finish` by default */
  finish: string;
  /** Text of the finish button while `onComplete` runs */
  submitting: string;
  /** Button shown with `onCancel`, `Cancel` by default */
  cancel: string;
  /** Button of an `optional` step that moves on without validation, `Skip` by default */
  skip: string;
  /** Name of the step added by `review`, `Review` by default */
  review: string;
  /** Mark of an `optional` step and of an optional field, `Optional` by default */
  optional: string;
  /** Link on review rows that returns to a step */
  edit: string;
  /** Compact header counter, `{current}` and `{total}` are replaced */
  stepCounter: string;
  /** Announced to screen readers on every step change, `{current}`, `{total}` and `{label}` are replaced */
  stepAnnouncement: string;
  /** Shown when `onComplete` rejects without a message */
  error: string;
  /** Accessible label of the step menu in the compact header of a non-linear wizard */
  goToStep: string;
  /** Read by screen readers after the label of a completed step in the step list */
  completed: string;
}

export interface WizardProps<V> {
  /** Steps in order, hidden ones are filtered with `step.when` */
  steps: WizardStep<V>[];
  /** Initial values when `values` is not controlled */
  initialValues: V;
  /** Controlled values */
  values?: V;
  /** Called with the next values on every change */
  onValuesChange?: (values: V) => void;
  /** Called after the last step passes validation; while its promise runs the finish button shows `labels.submitting`, a rejected promise is shown in an alert */
  onComplete: (values: V) => void | Promise<void>;
  /** Replaces the steps once `onComplete` succeeds; `reset` returns to the first step with the initial values */
  success?: (values: V, reset: () => void) => React.ReactNode;
  /** Called by the cancel button, the button is rendered only when set */
  onCancel?: () => void;
  /** Renders a final `Review` step with a summary of the values; its id is `wizard-review` in `step` and `onStepChange` */
  review?: (values: V) => React.ReactNode;
  /** Heading of the `review` step, rendered like `WizardStep.heading` */
  reviewHeading?: React.ReactNode;
  /** Line under the heading of the `review` step */
  reviewDescription?: string;
  /** Id of the first step shown */
  initialStep?: string;
  /** Controlled id of the active step, pair it with `onStepChange` */
  step?: string;
  /** Called with the id of the step the wizard moves to */
  onStepChange?: (stepId: string) => void;
  /** Overrides of the default English button and step labels */
  labels?: Partial<WizardLabels>;
  /** Blocks navigation, cancel and the step content while the host is busy, for example saving a draft */
  busy?: boolean;
  /** Allows jumping to any step and finishing from any step, every visible step is validated on finish */
  nonLinear?: boolean;
  /** Keeps the steps and the action buttons in place and scrolls only the step content; the parent must limit the height, as `WizardModal` does */
  scrollContent?: boolean;
  /** `auto` shows the step row when the wizard is at least 420px wide and a compact "Step 2 of 4" header otherwise; `vertical` lists the steps beside the content and falls back to the compact header below 480px; `auto` by default */
  orientation?: 'auto' | 'horizontal' | 'vertical';
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export const DEFAULT_WIZARD_LABELS: WizardLabels = {
  back: 'Back',
  next: 'Next',
  finish: 'Finish',
  submitting: 'Finishing…',
  cancel: 'Cancel',
  skip: 'Skip',
  review: 'Review',
  optional: 'Optional',
  edit: 'Edit',
  stepCounter: 'Step {current} of {total}',
  stepAnnouncement: 'Step {current} of {total}: {label}',
  error: 'Something went wrong',
  goToStep: 'Go to step',
  completed: 'completed',
};

export const WIZARD_REVIEW_STEP_ID = 'wizard-review';

const ROW_MIN_WIDTH = 420;

const VERTICAL_MIN_WIDTH = 480;

const PENDING_DELAY = 150;

const SKIP_ENTER_SELECTOR =
  'textarea, select, button:not([role="radio"]), a, [contenteditable="true"]';

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function WizardInner<V>({
  steps,
  initialValues,
  values,
  onValuesChange,
  onComplete,
  success,
  onCancel,
  review,
  reviewHeading,
  reviewDescription,
  initialStep,
  step,
  onStepChange,
  labels: labelsProp,
  nonLinear = false,
  busy = false,
  scrollContent = false,
  orientation = 'auto',
  className,
  style,
}: WizardProps<V>) {
  const labels = { ...DEFAULT_WIZARD_LABELS, ...labelsProp };
  const { ref, width } = useElementSize<HTMLDivElement>();
  const { ref: measureRef, height: contentHeight } = useElementSize<HTMLDivElement>();
  const [isCompleting, setIsCompleting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [slowCheck, setSlowCheck] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const compactHeadingRef = useRef<HTMLParagraphElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusedStepIdRef = useRef<string | undefined>(undefined);
  const previousIndexRef = useRef(0);
  const directionRef = useRef<'forward' | 'back'>('forward');
  const headingId = useId();

  const allSteps = useMemo<WizardStep<V>[]>(
    () =>
      review
        ? [
            ...steps,
            {
              id: WIZARD_REVIEW_STEP_ID,
              label: labels.review,
              heading: reviewHeading,
              description: reviewDescription,
              render: (ctx) => review(ctx.values),
            },
          ]
        : steps,
    [steps, review, reviewHeading, reviewDescription, labels.review]
  );

  const wizard = useWizard({
    steps: allSteps,
    initialValues,
    values,
    onValuesChange,
    nonLinear,
    busy,
    initialStepId: initialStep,
    activeStepId: step,
    onActiveStepChange: onStepChange,
  });
  const { activeStep, activeIndex, isFirst, isLast } = wizard;
  const total = String(wizard.steps.length);
  const counter = fill(labels.stepCounter, { current: String(activeIndex + 1), total });
  const isPending = wizard.isSubmitting || isCompleting;
  const showPending = isCompleting || slowCheck;
  const isLocked = isPending || busy;
  const layout =
    orientation === 'auto'
      ? width >= ROW_MIN_WIDTH
        ? 'horizontal'
        : 'compact'
      : orientation === 'vertical' && width > 0 && width < VERTICAL_MIN_WIDTH
        ? 'compact'
        : orientation;
  if (activeIndex !== previousIndexRef.current) {
    directionRef.current = activeIndex < previousIndexRef.current ? 'back' : 'forward';
    previousIndexRef.current = activeIndex;
  }
  const direction = directionRef.current;

  useEffect(() => {
    if (!wizard.isSubmitting) {
      setSlowCheck(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setSlowCheck(true), PENDING_DELAY);
    return () => window.clearTimeout(timer);
  }, [wizard.isSubmitting]);

  useEffect(() => {
    const stepId = activeStep?.id;
    const previousStepId = focusedStepIdRef.current;
    focusedStepIdRef.current = stepId;
    if (previousStepId === undefined || previousStepId === stepId || !activeStep) {
      return;
    }
    setAnnouncement(
      fill(labels.stepAnnouncement, {
        current: String(activeIndex + 1),
        total,
        label: activeStep.label,
      })
    );
    const field = getFirstField(contentRef.current);
    if (field && !opensListOnFocus(field)) {
      field.focus();
      return;
    }
    for (const heading of [stepHeadingRef.current, compactHeadingRef.current]) {
      heading?.focus();
      if (heading && document.activeElement === heading) {
        return;
      }
    }
    contentRef.current?.focus();
  }, [activeStep?.id]);

  useEffect(() => {
    if (attempt === 0) {
      return;
    }
    contentRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);

  const advance = async (move: () => WizardNextResult | Promise<WizardNextResult>) => {
    if (isLocked) {
      return;
    }
    setFailure(null);
    try {
      const result = await move();
      if (result === 'invalid') {
        setAttempt((count) => count + 1);
        return;
      }
      if (result !== 'complete') {
        return;
      }
      setIsCompleting(true);
      await onComplete(wizard.values);
      if (success) {
        setIsDone(true);
      }
    } catch (error) {
      setFailure(getErrorMessage(error, labels.error));
    } finally {
      setIsCompleting(false);
    }
  };

  const primaryMove = () => advance(nonLinear ? wizard.finish : wizard.next);

  const handleBack = () => {
    setFailure(null);
    wizard.back();
  };

  const handleReset = () => {
    setIsDone(false);
    setFailure(null);
    wizard.reset();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing) {
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest(SKIP_ENTER_SELECTOR) || target === contentRef.current) {
      return;
    }
    event.preventDefault();
    if (target.getAttribute('role') === 'radio') {
      target.click();
    }
    if (nonLinear && !isLast) {
      advance(wizard.next);
      return;
    }
    primaryMove();
  };

  const formContext = useMemo<WizardFormContextValue>(
    () => ({
      values: wizard.values as Record<string, unknown>,
      setValue: (name, value) => wizard.setValues({ [name]: value } as unknown as Partial<V>),
      errors: wizard.errors,
      goTo: (stepId) => {
        setFailure(null);
        wizard.goTo(stepId);
      },
      optionalLabel: labels.optional,
      editLabel: labels.edit,
    }),
    [wizard.values, wizard.setValues, wizard.errors, wizard.goTo, labels.optional, labels.edit]
  );

  const stepList = (
    <ol className={classes.steps} data-wizard-steps aria-label={counter}>
      {wizard.steps.map((item, index) => {
        const reached = isDone || index <= activeIndex;
        const completed = isDone || wizard.completedStepIds.includes(item.id);
        const unverified = !isDone && nonLinear && index < activeIndex && !completed;
        const active = !isDone && index === activeIndex;
        const reachable = !isDone && !isLocked && wizard.canGoTo(item.id);
        return (
          <li key={item.id} className={classes.stepItem}>
            <UnstyledButton
              className={classes.step}
              disabled={!reachable}
              tabIndex={layout === 'compact' ? -1 : undefined}
              aria-current={active ? 'step' : undefined}
              data-active={active || undefined}
              data-reached={reached || undefined}
              data-completed={(completed && !unverified) || undefined}
              data-unverified={unverified || undefined}
              onClick={() => {
                setFailure(null);
                wizard.goTo(item.id);
              }}
            >
              <span className={classes.stepBar} aria-hidden />
              <span className={classes.stepText}>
                <span className={classes.stepMarker}>
                  {completed && !unverified ? (
                    <IconCheck size={12} stroke={2.5} className={classes.stepCheck} aria-hidden />
                  ) : (
                    (item.icon ?? (
                      <>
                        {index + 1}
                        <span className={classes.stepDot}>.</span>
                      </>
                    ))
                  )}
                </span>
                <span className={classes.stepLabel}>
                  {item.label}
                  {completed && !unverified && (
                    <VisuallyHidden component="span">{`, ${labels.completed}`}</VisuallyHidden>
                  )}
                </span>
              </span>
            </UnstyledButton>
          </li>
        );
      })}
    </ol>
  );

  const compactHeader = layout === 'compact' && activeStep && !isDone && (
    <Stack gap={8} className={classes.compactHeader}>
      <Group gap={6} wrap="nowrap">
        <Text size="xs" c="dimmed" className={cx(classes.counter, classes.compactText)}>
          {counter}
        </Text>
        <Text size="xs" c="dimmed" className={classes.compactText}>
          ·
        </Text>
        <Text
          ref={compactHeadingRef}
          id={headingId}
          tabIndex={-1}
          size="sm"
          fw={500}
          truncate
          className={cx(classes.focusTarget, classes.compactText, classes.compactLabel)}
        >
          {activeStep.label}
        </Text>
        {nonLinear && (
          <Menu position="bottom-start" withinPortal>
            <Menu.Target>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                aria-label={labels.goToStep}
                disabled={isLocked}
              >
                <IconChevronDown size={14} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              {wizard.steps.map((item, index) => (
                <Menu.Item
                  key={item.id}
                  disabled={item.id === activeStep.id}
                  onClick={() => {
                    setFailure(null);
                    wizard.goTo(item.id);
                  }}
                >
                  {index + 1}. {item.label}
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      </Group>
      <span className={classes.compactBars} aria-hidden>
        {wizard.steps.map((item, index) => (
          <span key={item.id} data-reached={index <= activeIndex || undefined} />
        ))}
      </span>
    </Stack>
  );

  const stepContent = activeStep && (
    <Box
      key={activeStep.id}
      ref={contentRef}
      tabIndex={-1}
      aria-labelledby={headingId}
      role="group"
      data-step={activeStep.id}
      data-direction={direction}
      data-shake={attempt === 0 ? undefined : attempt % 2 ? 'odd' : 'even'}
      className={cx(classes.focusTarget, classes.content)}
    >
      {layout !== 'compact' && <VisuallyHidden id={headingId}>{activeStep.label}</VisuallyHidden>}
      {(activeStep.heading || activeStep.description || activeStep.optional) && (
        <Stack gap={4} className={classes.stepHeader} data-wizard-step-header>
          {activeStep.heading && (
            <Text
              ref={stepHeadingRef}
              component="h3"
              tabIndex={-1}
              className={cx(classes.heading, classes.focusTarget)}
            >
              {activeStep.heading}
            </Text>
          )}
          {(activeStep.description || activeStep.optional) && (
            <Text size="sm" c="dimmed" className={classes.description}>
              {[activeStep.optional && labels.optional, activeStep.description]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}
        </Stack>
      )}
      <Fieldset variant="unstyled" disabled={busy} className={classes.fieldset}>
        <WizardFormContext value={formContext}>
          {activeStep.render(wizard.context)}
        </WizardFormContext>
      </Fieldset>
    </Box>
  );

  const footer = (
    <Group justify="space-between" wrap="nowrap" gap="xs" className={classes.footer}>
      <Box>
        {!isFirst && (
          <Button
            variant="subtle"
            color="gray"
            size="sm"
            leftSection={<IconChevronLeft size={14} className={classes.backIcon} />}
            onClick={handleBack}
            disabled={isLocked}
            className={cx(classes.back, classes.secondary)}
          >
            {labels.back}
          </Button>
        )}
      </Box>
      <Group gap="xs" justify="flex-end" className={classes.footerActions}>
        {onCancel && (
          <Button
            variant="subtle"
            color="gray"
            size="sm"
            className={classes.secondary}
            onClick={onCancel}
            disabled={isCompleting || busy}
          >
            {labels.cancel}
          </Button>
        )}
        {activeStep?.optional && (
          <Button
            variant="subtle"
            color="gray"
            size="sm"
            className={classes.secondary}
            onClick={() => advance(wizard.skip)}
            disabled={isLocked}
          >
            {labels.skip}
          </Button>
        )}
        {nonLinear && !isLast && (
          <Button
            variant="default"
            size="sm"
            onClick={() => advance(wizard.next)}
            disabled={isLocked}
          >
            {labels.next}
          </Button>
        )}
        <Button
          size="sm"
          onClick={primaryMove}
          disabled={busy}
          aria-disabled={(isPending && !busy) || undefined}
          aria-busy={showPending || undefined}
          data-pending={showPending || undefined}
          data-completing={isCompleting || undefined}
          leftSection={
            showPending ? <Spinner size={12} className={classes.primarySpinner} /> : undefined
          }
          className={classes.primary}
        >
          {isCompleting ? labels.submitting : nonLinear || isLast ? labels.finish : labels.next}
        </Button>
      </Group>
    </Group>
  );

  return (
    <Box
      ref={ref}
      className={cx(classes.root, className)}
      style={style}
      data-layout={layout}
      data-scroll-content={scrollContent || undefined}
      data-done={isDone || undefined}
      data-pending={(isPending && !busy) || undefined}
    >
      <Box className={classes.frame}>
        {stepList}
        {compactHeader}
        <Box className={classes.card} onKeyDown={handleKeyDown}>
          <Box
            className={classes.viewport}
            style={
              scrollContent || contentHeight === 0
                ? undefined
                : {
                    height: `calc(${contentHeight}px + 2 * var(--ae-wizard-ring-width, ${rem(3)}))`,
                  }
            }
          >
            <Box ref={measureRef}>
              {isDone && success ? (
                <Box className={classes.successView}>{success(wizard.values, handleReset)}</Box>
              ) : (
                <Stack gap="md" className={classes.scrollArea} data-step-scroll>
                  {stepContent}
                  {failure && (
                    <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
                      {failure}
                    </Alert>
                  )}
                </Stack>
              )}
            </Box>
          </Box>
          {!isDone && <Divider className={classes.footerRule} />}
          {!isDone && footer}
        </Box>
      </Box>
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
    </Box>
  );
}

/** Multi-step flow with per-step validation, conditional steps, an optional review step and a success state */
export const Wizard = memo(WizardInner) as unknown as (<V>(
  props: WizardProps<V>
) => React.ReactElement) & {
  displayName?: string;
};

Wizard.displayName = 'Wizard';
