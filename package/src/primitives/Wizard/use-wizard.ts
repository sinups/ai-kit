import { useCallback, useMemo, useRef, useState } from 'react';
import {
  canNavigateTo,
  findFirstInvalidStep,
  getVisibleSteps,
  hasWizardErrors,
  normalizeWizardErrors,
  resolveActiveIndex,
  withoutErrorKeys,
  type WizardErrors,
  type WizardStep,
  type WizardStepContext,
} from './wizard-state';

function removeId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : ids;
}

export type WizardNextResult = 'invalid' | 'next' | 'complete';

export interface UseWizardOptions<V> {
  /** All steps in order, including conditional ones */
  steps: WizardStep<V>[];
  /** Values used when `values` is not controlled */
  initialValues: V;
  /** Controlled values */
  values?: V;
  /** Called with the next values on every change */
  onValuesChange?: (values: V) => void;
  /** Allows jumping to any visible step and finishing from any step, for editing existing values */
  nonLinear?: boolean;
  /** Blocks every navigation while the host is doing work outside the wizard */
  busy?: boolean;
  /** Id of the first step shown when the active step is not controlled */
  initialStepId?: string;
  /** Controlled id of the active step, pair it with `onActiveStepChange` */
  activeStepId?: string;
  /** Called with the id of the step the wizard moves to */
  onActiveStepChange?: (stepId: string) => void;
}

export interface UseWizardReturn<V> {
  /** Steps visible for the current values */
  steps: WizardStep<V>[];
  /** Active step, `undefined` only when no step is visible */
  activeStep: WizardStep<V> | undefined;
  /** Index of the active step among visible steps */
  activeIndex: number;
  /** Current values of the whole wizard */
  values: V;
  /** Sets one value and clears its error */
  setValue: <K extends keyof V>(key: K, value: V[K]) => void;
  /** Merges a partial patch into the values and clears the errors of its keys */
  setValues: (patch: Partial<V>) => void;
  /** Errors of the last failed validation */
  errors: WizardErrors;
  /** Ids of steps that passed validation and were not edited since */
  completedStepIds: string[];
  /** Ids of optional steps skipped without validation */
  skippedStepIds: string[];
  /** Whether the active step is the first visible one */
  isFirst: boolean;
  /** Whether the active step is the last visible one */
  isLast: boolean;
  /** True while an async `validate` is running */
  isSubmitting: boolean;
  /** Validates the active step and moves forward, resolves to `complete` on the last step */
  next: () => Promise<WizardNextResult>;
  /** Validates every visible step in order; moves to the first invalid step, or resolves to `complete` */
  finish: () => Promise<WizardNextResult>;
  /** Whether any visible step can be reached and the wizard can be finished from any step */
  nonLinear: boolean;
  /** Moves past an optional step without validation, resolves to `complete` on the last step */
  skip: () => WizardNextResult;
  /** Moves to the previous visible step without validation */
  back: () => void;
  /** Moves to a visited step, returns false when the step cannot be reached */
  goTo: (stepId: string) => boolean;
  /** Whether `goTo` would move to the step now: a step before the active one, a step after completed ones, or any step when `nonLinear` */
  canGoTo: (stepId: string) => boolean;
  /** Returns to the first step with the initial values and clears progress and errors */
  reset: () => void;
  /** Context passed to `step.render` */
  context: WizardStepContext<V>;
}

export function useWizard<V>({
  steps,
  initialValues,
  values: controlledValues,
  onValuesChange,
  nonLinear = false,
  busy = false,
  initialStepId,
  activeStepId: controlledStepId,
  onActiveStepChange,
}: UseWizardOptions<V>): UseWizardReturn<V> {
  const [uncontrolledValues, setUncontrolledValues] = useState(initialValues);
  const values = controlledValues ?? uncontrolledValues;
  const valuesRef = useRef(values);
  valuesRef.current = values;

  const [uncontrolledStepId, setUncontrolledStepId] = useState<string | null>(() => {
    const visibleAtStart = getVisibleSteps(steps, initialValues);
    const requested = visibleAtStart.find((step) => step.id === initialStepId);
    return (requested ?? visibleAtStart[0])?.id ?? null;
  });
  const activeId = controlledStepId ?? uncontrolledStepId;
  const onActiveStepChangeRef = useRef(onActiveStepChange);
  onActiveStepChangeRef.current = onActiveStepChange;
  const setActiveId = useCallback(
    (stepId: string) => {
      if (controlledStepId === undefined) {
        setUncontrolledStepId(stepId);
      }
      onActiveStepChangeRef.current?.(stepId);
    },
    [controlledStepId]
  );
  const [errors, setErrors] = useState<WizardErrors>({});
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);
  const [skippedStepIds, setSkippedStepIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const isLocked = () => submittingRef.current || busyRef.current;

  const visible = useMemo(() => getVisibleSteps(steps, values), [steps, values]);
  const activeIndex = resolveActiveIndex(steps, visible, activeId);
  const activeStep = visible[activeIndex];
  const isFirst = activeIndex <= 0;
  const isLast = activeIndex === visible.length - 1;

  const applyValues = useCallback(
    (patch: Partial<V>) => {
      const nextValues = { ...valuesRef.current, ...patch };
      valuesRef.current = nextValues;
      if (controlledValues === undefined) {
        setUncontrolledValues(nextValues);
      }
      onValuesChange?.(nextValues);
      setErrors((prev) => withoutErrorKeys(prev, Object.keys(patch)));
      if (activeStep) {
        setCompletedStepIds((prev) => removeId(prev, activeStep.id));
        setSkippedStepIds((prev) => removeId(prev, activeStep.id));
      }
    },
    [controlledValues, onValuesChange, activeStep]
  );

  const setValue = useCallback(
    <K extends keyof V>(key: K, value: V[K]) =>
      applyValues({ [key]: value } as unknown as Partial<V>),
    [applyValues]
  );

  const canGoTo = useCallback(
    (stepId: string) =>
      !busy &&
      canNavigateTo(
        visible,
        activeIndex,
        [...completedStepIds, ...skippedStepIds],
        stepId,
        nonLinear
      ),
    [visible, activeIndex, completedStepIds, skippedStepIds, nonLinear, busy]
  );

  const goTo = useCallback(
    (stepId: string) => {
      if (isLocked() || !canGoTo(stepId)) {
        return false;
      }
      setErrors({});
      setActiveId(stepId);
      return true;
    },
    [canGoTo, setActiveId]
  );

  const back = useCallback(() => {
    if (isLocked() || activeIndex <= 0) {
      return;
    }
    setErrors({});
    setActiveId(visible[activeIndex - 1].id);
  }, [visible, activeIndex, setActiveId]);

  const advanceFrom = useCallback(
    (stepId: string): WizardNextResult => {
      const nextVisible = getVisibleSteps(steps, valuesRef.current);
      const nextIndex = nextVisible.findIndex((step) => step.id === stepId) + 1;
      if (nextIndex === 0 || nextIndex >= nextVisible.length) {
        return 'complete';
      }
      setActiveId(nextVisible[nextIndex].id);
      return 'next';
    },
    [steps, setActiveId]
  );

  const skip = useCallback((): WizardNextResult => {
    if (isLocked() || !activeStep?.optional) {
      return 'invalid';
    }
    setErrors({});
    setCompletedStepIds((prev) => removeId(prev, activeStep.id));
    setSkippedStepIds((prev) => (prev.includes(activeStep.id) ? prev : [...prev, activeStep.id]));
    return advanceFrom(activeStep.id);
  }, [activeStep, advanceFrom]);

  const next = useCallback(async (): Promise<WizardNextResult> => {
    if (isLocked() || !activeStep) {
      return 'invalid';
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const stepErrors = normalizeWizardErrors(await activeStep.validate?.(valuesRef.current));
      setErrors(stepErrors);
      if (hasWizardErrors(stepErrors)) {
        return 'invalid';
      }
      setCompletedStepIds((prev) =>
        prev.includes(activeStep.id) ? prev : [...prev, activeStep.id]
      );
      setSkippedStepIds((prev) => removeId(prev, activeStep.id));
      return advanceFrom(activeStep.id);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [activeStep, advanceFrom]);

  const finish = useCallback(async (): Promise<WizardNextResult> => {
    if (isLocked()) {
      return 'invalid';
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const currentSteps = getVisibleSteps(steps, valuesRef.current);
      const failure = await findFirstInvalidStep(currentSteps, valuesRef.current);
      if (failure) {
        setActiveId(failure.stepId);
        setErrors(failure.errors);
        return 'invalid';
      }
      setErrors({});
      setSkippedStepIds([]);
      setCompletedStepIds(currentSteps.map((step) => step.id));
      return 'complete';
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [steps, setActiveId]);

  const reset = useCallback(() => {
    valuesRef.current = initialValues;
    if (controlledValues === undefined) {
      setUncontrolledValues(initialValues);
    }
    onValuesChange?.(initialValues);
    setErrors({});
    setCompletedStepIds([]);
    setSkippedStepIds([]);
    const first = getVisibleSteps(steps, initialValues)[0];
    if (first) {
      setActiveId(first.id);
    }
  }, [initialValues, controlledValues, onValuesChange, steps, setActiveId]);

  const context = useMemo<WizardStepContext<V>>(
    () => ({
      values,
      setValue,
      setValues: applyValues,
      errors,
      goTo: (stepId: string) => {
        goTo(stepId);
      },
      isFirst,
      isLast,
    }),
    [values, setValue, applyValues, errors, goTo, isFirst, isLast]
  );

  return {
    steps: visible,
    activeStep,
    activeIndex,
    values,
    setValue,
    setValues: applyValues,
    errors,
    completedStepIds: completedStepIds.filter((id) => visible.some((step) => step.id === id)),
    skippedStepIds: skippedStepIds.filter((id) => visible.some((step) => step.id === id)),
    isFirst,
    isLast,
    isSubmitting,
    next,
    finish,
    nonLinear,
    skip,
    back,
    goTo,
    canGoTo,
    reset,
    context,
  };
}
