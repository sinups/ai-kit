import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Box, Divider, Progress, rem, UnstyledButton } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import {
  IconArrowsDiagonal,
  IconArrowsDiagonalMinimize2,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconX,
} from '@tabler/icons-react';
import { Unfold } from '../../primitives/Unfold/Unfold';
import { cx } from '../../utils/cx';
import { fillTemplate } from '../../utils/fill-template';
import classes from './SetupGuide.module.css';

export interface SetupGuideTask {
  /** Stable task id, unique across all groups; `done` and `onChange` speak in these ids */
  id: string;
  /** Text of the task; cut with an ellipsis in the Default look and wrapped in the Modern look */
  label: string;
  /** The task starts finished; read at mount when neither `done` nor `defaultDone` is given */
  done?: boolean;
}

export interface SetupGuideGroup {
  /** Stable group id, unique in `groups`; `defaultOpened` speaks in these ids */
  id: string;
  /** Header of the group, a button that opens and closes it */
  title: string;
  /** Tasks of the group, in the order they unlock */
  tasks: SetupGuideTask[];
}

export interface SetupGuideLabels {
  /** Title of the panel and the accessible name of the bar, `Setup guide` by default */
  title: string;
  /** Link in the header shown with `onEdit`, `Edit` by default */
  edit: string;
  /** Accessible name of the button that folds the panel to its header, `Minimize` by default */
  minimize: string;
  /** Accessible name of the same button while the panel is folded, `Expand` by default */
  expand: string;
  /** Accessible name of the close button shown with `onClose`, `Close` by default */
  close: string;
  /** Spoken value of the bar, `{done}` and `{total}` are replaced */
  progress: string;
  /** Accessible name of the bar, `Setup guide progress` by default; a custom `title` without it names the bar too */
  progressName: string;
}

export const DEFAULT_SETUP_GUIDE_LABELS: SetupGuideLabels = {
  title: 'Setup guide',
  edit: 'Edit',
  minimize: 'Minimize',
  expand: 'Expand',
  close: 'Close',
  progress: '{done} of {total} tasks done',
  progressName: 'Setup guide progress',
};

export interface SetupGuideProps {
  /** Groups of tasks, in order; tasks unlock one after another across the groups */
  groups: SetupGuideGroup[];
  /** Controlled ids of the finished tasks */
  done?: string[];
  /** Ids finished at mount when `done` is not given, the tasks with `done: true` by default */
  defaultDone?: string[];
  /** Called with the ids of all finished tasks after a task is ticked or unticked; a group that becomes finished folds and the next one opens, whether the tick came from a click or from `done` */
  onChange?: (done: string[]) => void;
  /** Ids of the groups open at mount, the first unfinished group by default */
  defaultOpened?: string[];
  /** Shows the Edit link in the header */
  onEdit?: () => void;
  /** Shows the close button in the header */
  onClose?: () => void;
  /** Shows the button that folds the panel to its header, `true` by default */
  withMinimize?: boolean;
  /** Controlled folded state of the panel */
  minimized?: boolean;
  /** Panel is folded at mount, `false` by default */
  defaultMinimized?: boolean;
  /** Called when the panel is folded or unfolded */
  onMinimizedChange?: (minimized: boolean) => void;
  /** Locale of the numbers, the locale of the runtime by default */
  locale?: string;
  /** Overrides of the default English labels */
  labels?: Partial<SetupGuideLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type TaskState = 'done' | 'current' | 'locked';

const FOLD_DELAY = 640;

const initialDone = (groups: SetupGuideGroup[]) =>
  groups.flatMap((group) => group.tasks.filter((task) => task.done).map((task) => task.id));

const isFinished = (group: SetupGuideGroup, done: Set<string>) =>
  group.tasks.length > 0 && group.tasks.every((task) => done.has(task.id));

const trackVars = () => ({
  root: {
    '--progress-size': `var(--ae-setup-guide-track-size, var(--ae-progress-size, ${rem(4)}))`,
    '--progress-radius': 'var(--mantine-radius-xl)',
  },
});

const revealTruncated = (event: React.PointerEvent<HTMLElement>) => {
  const element = event.currentTarget;
  if (element.scrollWidth > element.clientWidth) {
    element.title = element.textContent ?? '';
  } else {
    element.removeAttribute('title');
  }
};

export const SetupGuide = memo(function SetupGuide({
  groups,
  done: doneProp,
  defaultDone,
  onChange,
  defaultOpened,
  onEdit,
  onClose,
  withMinimize = true,
  minimized: minimizedProp,
  defaultMinimized = false,
  onMinimizedChange,
  locale,
  labels: labelsProp,
  className,
  style,
}: SetupGuideProps) {
  const labels = { ...DEFAULT_SETUP_GUIDE_LABELS, ...labelsProp };
  const progressName = labelsProp?.progressName ?? labelsProp?.title ?? labels.progressName;
  const baseId = useId();
  const reducedMotion = useReducedMotion();
  const [ownDone, setOwnDone] = useState<string[]>(() => defaultDone ?? initialDone(groups));
  const doneIds = doneProp ?? ownDone;
  const doneSet = useMemo(() => new Set(doneIds), [doneIds]);
  const [opened, setOpened] = useState<string[]>(() => {
    if (defaultOpened) {
      return defaultOpened;
    }
    const start = new Set(doneProp ?? defaultDone ?? initialDone(groups));
    const first = groups.find((group) => !isFinished(group, start)) ?? groups[0];
    return first ? [first.id] : [];
  });
  const [ownMinimized, setOwnMinimized] = useState(defaultMinimized);
  const minimized = minimizedProp ?? ownMinimized;
  const foldTimer = useRef<number | undefined>(undefined);
  const pendingFold = useRef<string | undefined>(undefined);
  const pendingFocus = useRef<{ open?: string; folded: string } | undefined>(undefined);
  const latestDone = useRef(doneSet);
  const finishedBefore = useRef<Set<string> | undefined>(undefined);

  const panelIdOf = (id: string) => `${baseId}-${id}`;
  const headerIdOf = (id: string) => `${baseId}-${id}-header`;

  const order = useMemo(
    () => groups.flatMap((group) => group.tasks.map((task) => task.id)),
    [groups]
  );

  const finishedIds = useMemo(
    () => groups.filter((group) => isFinished(group, doneSet)).map((group) => group.id),
    [groups, doneSet]
  );
  const finishedKey = finishedIds.join('\n');

  const stateOf = (id: string): TaskState => {
    if (doneSet.has(id)) {
      return 'done';
    }
    const index = order.indexOf(id);
    return index <= 0 || doneSet.has(order[index - 1]) ? 'current' : 'locked';
  };

  const cancelFold = () => {
    window.clearTimeout(foldTimer.current);
    pendingFold.current = undefined;
  };

  const foldAndOpenNext = (group: SetupGuideGroup) => {
    pendingFold.current = undefined;
    const done = latestDone.current;
    if (!isFinished(group, done)) {
      return;
    }
    const index = groups.indexOf(group);
    const following =
      groups.slice(index + 1).find((item) => !isFinished(item, done)) ??
      groups.find((item) => !isFinished(item, done));
    const panel = document.getElementById(panelIdOf(group.id));
    if (panel?.contains(document.activeElement)) {
      pendingFocus.current = { open: following?.id, folded: group.id };
    }
    setOpened((current) => {
      if (!current.includes(group.id)) {
        return current;
      }
      const rest = current.filter((id) => id !== group.id);
      return following && !rest.includes(following.id) ? [...rest, following.id] : rest;
    });
  };

  useEffect(() => {
    latestDone.current = doneSet;
  }, [doneSet]);

  useEffect(() => {
    const before = finishedBefore.current;
    const now = new Set(finishedIds);
    finishedBefore.current = now;
    if (pendingFold.current && !now.has(pendingFold.current)) {
      cancelFold();
    }
    if (!before) {
      return;
    }
    const fresh = groups.filter((group) => now.has(group.id) && !before.has(group.id));
    const group = fresh[fresh.length - 1];
    if (!group) {
      return;
    }
    window.clearTimeout(foldTimer.current);
    pendingFold.current = group.id;
    if (reducedMotion) {
      foldAndOpenNext(group);
    } else {
      foldTimer.current = window.setTimeout(() => foldAndOpenNext(group), FOLD_DELAY);
    }
  }, [finishedKey]);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) {
      return;
    }
    pendingFocus.current = undefined;
    const next =
      target.open === undefined
        ? null
        : document
            .getElementById(panelIdOf(target.open))
            ?.querySelector<HTMLElement>('[data-state="current"]');
    (next ?? document.getElementById(headerIdOf(target.folded)))?.focus();
  }, [opened]);

  useEffect(() => () => window.clearTimeout(foldTimer.current), []);

  const toggleTask = (id: string) => {
    if (stateOf(id) === 'locked') {
      return;
    }
    const nextSet = new Set(doneSet);
    if (nextSet.has(id)) {
      nextSet.delete(id);
    } else {
      nextSet.add(id);
    }
    const next = order.filter((taskId) => nextSet.has(taskId));
    if (doneProp === undefined) {
      setOwnDone(next);
    }
    onChange?.(next);
  };

  const toggleGroup = (id: string) => {
    cancelFold();
    setOpened((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const toggleMinimized = () => {
    const next = !minimized;
    if (minimizedProp === undefined) {
      setOwnMinimized(next);
    }
    onMinimizedChange?.(next);
  };

  const total = order.length;
  const count = order.filter((id) => doneSet.has(id)).length;
  const percent = total ? Math.round((count / total) * 100) : 0;
  const format = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const titleId = `${baseId}-title`;

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      role="region"
      aria-labelledby={titleId}
      data-minimized={minimized || undefined}
      data-complete={(total > 0 && count === total) || undefined}
    >
      <div className={classes.header}>
        <p className={classes.title} id={titleId} dir="auto" onPointerEnter={revealTruncated}>
          {labels.title}
        </p>
        <div className={classes.actions}>
          {onEdit && (
            <UnstyledButton className={classes.edit} onClick={onEdit}>
              {labels.edit}
            </UnstyledButton>
          )}
          {withMinimize && (
            <UnstyledButton
              className={classes.iconButton}
              aria-label={minimized ? labels.expand : labels.minimize}
              aria-expanded={!minimized}
              aria-controls={`${baseId}-body`}
              onClick={toggleMinimized}
            >
              <IconChevronUp
                className={classes.foldChevron}
                size={16}
                aria-hidden
                data-minimized={minimized || undefined}
              />
              <IconArrowsDiagonalMinimize2
                className={classes.foldIcon}
                size={18}
                aria-hidden
                data-shown={!minimized || undefined}
              />
              <IconArrowsDiagonal
                className={classes.foldIcon}
                size={18}
                aria-hidden
                data-shown={minimized || undefined}
              />
            </UnstyledButton>
          )}
          {onClose && (
            <UnstyledButton
              className={classes.iconButton}
              aria-label={labels.close}
              onClick={onClose}
            >
              <IconX size={16} aria-hidden />
            </UnstyledButton>
          )}
        </div>
      </div>

      <div className={classes.summary} data-folded={minimized || undefined}>
        <div className={classes.summaryContent}>
          <div className={classes.progress}>
            <Progress.Root
              className={classes.bar}
              size="xs"
              vars={trackVars}
              role="progressbar"
              aria-label={progressName}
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
              />
            </Progress.Root>
            <span className={classes.count} aria-hidden>
              {format.format(count)}/{format.format(total)}
            </span>
          </div>
        </div>
      </div>

      <Divider className={classes.divider} />

      <Unfold open={!minimized} id={`${baseId}-body`}>
        <ul className={classes.groups}>
          {groups.map((group) => {
            const open = opened.includes(group.id);
            const finished = isFinished(group, doneSet);
            const panelId = panelIdOf(group.id);
            return (
              <li key={group.id} className={classes.group} data-open={open || undefined}>
                <UnstyledButton
                  id={headerIdOf(group.id)}
                  className={classes.groupHeader}
                  aria-expanded={open}
                  aria-controls={panelId}
                  data-done={finished || undefined}
                  onClick={() => toggleGroup(group.id)}
                >
                  <span className={classes.groupTitle} onPointerEnter={revealTruncated}>
                    <span dir="auto">{group.title}</span>
                  </span>
                  <IconChevronDown
                    className={classes.chevron}
                    size={16}
                    aria-hidden
                    data-open={open || undefined}
                  />
                </UnstyledButton>
                <Unfold open={open} id={panelId} className={classes.groupBody}>
                  <ul className={classes.tasks} aria-label={group.title}>
                    {group.tasks.map((task) => {
                      const state = stateOf(task.id);
                      return (
                        <li key={task.id} className={classes.taskItem}>
                          <UnstyledButton
                            className={classes.task}
                            aria-pressed={state === 'done'}
                            disabled={state === 'locked'}
                            data-state={state}
                            onClick={() => toggleTask(task.id)}
                          >
                            <span className={classes.marker} aria-hidden>
                              <IconCheck size={12} stroke={2.6} />
                            </span>
                            <span className={classes.taskLabel} onPointerEnter={revealTruncated}>
                              <span dir="auto">{task.label}</span>
                            </span>
                          </UnstyledButton>
                        </li>
                      );
                    })}
                  </ul>
                </Unfold>
              </li>
            );
          })}
        </ul>
      </Unfold>
    </Box>
  );
});

SetupGuide.displayName = 'SetupGuide';
