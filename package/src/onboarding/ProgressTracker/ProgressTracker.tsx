import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Box, Progress, Text, UnstyledButton } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { IconCheck } from '@tabler/icons-react';
import { cx } from '../../utils/cx';
import { fillTemplate } from '../../utils/fill-template';
import classes from './ProgressTracker.module.css';

export interface ProgressTrackerStep {
  /** Stable id of the step, unique in the list; `done` and `onChange` speak in these ids */
  id: string;
  /** Text of the row, kept on one line and cut with an ellipsis */
  label: string;
  /** The step starts ticked; read at mount and when the step first appears */
  done?: boolean;
  /** Small icon at the end of the row, for example the app the step belongs to */
  icon?: React.ReactNode;
}

export interface ProgressTrackerLabels {
  /** Title of the checklist and the accessible name of the bar, `Getting started` by default */
  title: string;
  /** Spoken value of the bar, `{done}` and `{total}` are replaced */
  progress: string;
  /** Shown instead of the list when there are no steps, `No steps yet` by default */
  empty: string;
  /** Accessible name of a step without a label, `{index}` is replaced */
  step: string;
}

export const DEFAULT_PROGRESS_TRACKER_LABELS: ProgressTrackerLabels = {
  title: 'Getting started',
  progress: '{done} of {total} done',
  empty: 'No steps yet',
  step: 'Step {index}',
};

export interface ProgressTrackerProps {
  /** Steps of the checklist, in order */
  steps: ProgressTrackerStep[];
  /** Controlled ids of the ticked steps */
  done?: string[];
  /** Ids ticked at mount when `done` is not given, the steps with `done: true` by default */
  defaultDone?: string[];
  /** Called with the ids of the ticked steps and the steps with their new `done` flags */
  onChange?: (done: string[], steps: ProgressTrackerStep[]) => void;
  /** Ticks the open steps one after another and starts over when all are done; stops at the first click, key press or focus inside, and does not run under reduced motion */
  autoPlay?: boolean;
  /** Pause between two automatic ticks in ms, `2200` by default */
  interval?: number;
  /** Locale of the numbers, the locale of the runtime by default */
  locale?: string;
  /** Overrides of the default English labels */
  labels?: Partial<ProgressTrackerLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const initialDone = (steps: ProgressTrackerStep[]) =>
  steps.filter((step) => step.done).map((step) => step.id);

export const ProgressTracker = memo(function ProgressTracker({
  steps,
  done: doneProp,
  defaultDone,
  onChange,
  autoPlay = false,
  interval = 2200,
  locale,
  labels: labelsProp,
  className,
  style,
}: ProgressTrackerProps) {
  const labels = { ...DEFAULT_PROGRESS_TRACKER_LABELS, ...labelsProp };
  const titleId = useId();
  const [ownDone, setOwnDone] = useState<string[]>(() => defaultDone ?? initialDone(steps));
  const [playing, setPlaying] = useState(autoPlay);
  const reducedMotion = useReducedMotion();
  const doneIds = doneProp ?? ownDone;
  const doneKey = JSON.stringify(doneIds);
  const doneSet = useMemo(() => new Set<string>(JSON.parse(doneKey)), [doneKey]);

  useEffect(() => {
    setPlaying(autoPlay);
  }, [autoPlay]);

  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  const seen = useRef(new Set(steps.map((step) => step.id)));
  const stepKey = steps.map((step) => step.id).join('\n');
  const controlled = doneProp !== undefined;
  useEffect(() => {
    const fresh = stepsRef.current.filter((step) => !seen.current.has(step.id));
    fresh.forEach((step) => seen.current.add(step.id));
    const ticked = initialDone(fresh);
    if (!controlled && ticked.length > 0) {
      setOwnDone((previous) => [...previous, ...ticked]);
    }
  }, [stepKey, controlled]);

  const commit = (next: string[]) => {
    if (doneProp === undefined) {
      setOwnDone(next);
    }
    const nextSet = new Set(next);
    onChange?.(
      next,
      steps.map((step) => ({ ...step, done: nextSet.has(step.id) }))
    );
  };

  const toggle = (id: string) => {
    const next = doneSet.has(id) ? doneIds.filter((value) => value !== id) : [...doneIds, id];
    commit(steps.filter((step) => next.includes(step.id)).map((step) => step.id));
  };

  const commitRef = useRef(commit);
  commitRef.current = commit;
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;

  const running = playing && !reducedMotion;
  useEffect(() => {
    if (!running) {
      return;
    }
    const open = stepsRef.current.find((step) => !doneSet.has(step.id));
    const timer = window.setTimeout(
      () => {
        if (open) {
          toggleRef.current(open.id);
        } else {
          commitRef.current(initialDone(stepsRef.current));
        }
      },
      open ? interval : interval * 2
    );
    return () => window.clearTimeout(timer);
  }, [running, doneSet, interval]);

  const total = steps.length;
  const count = steps.filter((step) => doneSet.has(step.id)).length;
  const percent = total ? Math.round((count / total) * 100) : 0;
  const format = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const stop = () => setPlaying(false);
  const [sweep, setSweep] = useState({ count, key: 0 });
  if (sweep.count !== count) {
    setSweep({ count, key: sweep.key + 1 });
  }

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      role="group"
      aria-labelledby={titleId}
      data-complete={(total > 0 && count === total) || undefined}
      onPointerDown={playing ? stop : undefined}
      onKeyDown={playing ? stop : undefined}
      onFocus={playing ? stop : undefined}
    >
      <div className={classes.header}>
        <p className={classes.title} id={titleId} dir="auto">
          {labels.title}
        </p>
        {total > 0 && (
          <span className={classes.count} aria-hidden>
            <span className={classes.digit} key={count}>
              {format.format(count)}
            </span>
            /{format.format(total)}
          </span>
        )}
      </div>

      {total === 0 ? (
        <Text size="sm" className={classes.empty}>
          {labels.empty}
        </Text>
      ) : (
        <>
          <Progress.Root
            className={classes.bar}
            size="sm"
            radius="xl"
            role="progressbar"
            aria-label={labels.title}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={fillTemplate(labels.progress, {
              done: format.format(count),
              total: format.format(total),
            })}
          >
            <Progress.Section
              className={classes.fill}
              value={percent}
              color="var(--ae-primary)"
              withAria={false}
            >
              {sweep.key > 0 && <span key={sweep.key} className={classes.sweep} aria-hidden />}
            </Progress.Section>
          </Progress.Root>

          <ul className={classes.list}>
            {steps.map((step, index) => {
              const checked = doneSet.has(step.id);
              const named = step.label.trim() !== '';
              return (
                <li key={step.id}>
                  <UnstyledButton
                    className={classes.step}
                    role="checkbox"
                    tabIndex={0}
                    aria-checked={checked}
                    aria-label={
                      named
                        ? undefined
                        : fillTemplate(labels.step, { index: format.format(index + 1) })
                    }
                    data-done={checked || undefined}
                    onClick={() => toggle(step.id)}
                  >
                    <span className={classes.check} aria-hidden>
                      <IconCheck size={14} stroke={2.4} />
                    </span>
                    <span className={classes.label} title={named ? step.label : undefined}>
                      <span dir="auto">{step.label || ' '}</span>
                    </span>
                    {step.icon && (
                      <span className={classes.icon} aria-hidden>
                        {step.icon}
                      </span>
                    )}
                  </UnstyledButton>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Box>
  );
});

ProgressTracker.displayName = 'ProgressTracker';
