import React, { Fragment, memo, useMemo, useRef, useState } from 'react';
import { Badge, Button, Loader, useMantineTheme, type MantineColor } from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import { IconChevronDown } from '@tabler/icons-react';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../../utils/cx';
import { DEFAULT_BACKGROUND_TASK_LABELS, flattenTaskTree, summarizeTasks } from '../task-utils';
import type { BackgroundTask, BackgroundTaskLabels, BackgroundTaskSummary } from '../types';
import {
  DEFAULT_TASK_STATUS_PILL_LABELS,
  describeTaskStatusPill,
  getTaskStatusPillParts,
  type TaskStatusPillLabels,
  type TaskStatusPillPart,
} from './task-status-pill-parts';
import classes from './TaskStatusPill.module.css';

export type { TaskStatusPillLabels } from './task-status-pill-parts';

export interface TaskStatusPillProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  'children' | 'color' | 'onClick'
> {
  /** Tasks to summarize, nested `children` included */
  tasks?: BackgroundTask[];
  /** Counts subtasks from `children` as well as top-level tasks, `true` by default */
  countSubtasks?: boolean;
  /** Precomputed summary, takes precedence over `tasks` */
  summary?: BackgroundTaskSummary;
  /** Called on click, renders the pill as a button when set */
  onOpen?: () => void;
  /** Whether the list the pill opens is shown; sets `aria-expanded` and turns the chevron of the Modern look. Leave unset when the pill opens nothing that stays attached to it */
  opened?: boolean;
  /** Tasks waiting for the person, for example an approval or an answer; shown after the running count with an amber mark, `0` by default */
  needsYou?: number;
  /** Renders `pillEmpty` instead of nothing when there are no tasks, `false` by default */
  showWhenEmpty?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<BackgroundTaskLabels & TaskStatusPillLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
  /** Ref of the root element: the button with `onOpen`, the badge without it */
  ref?: React.Ref<HTMLElement>;
}

function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [previous, setPrevious] = useState<number | undefined>(undefined);
  if (shown !== value) {
    setPrevious(shown);
    setShown(value);
  }
  return (
    <span className={classes.counter} key={value} data-previous={previous}>
      <span className={classes.count} data-changed={previous !== undefined || undefined}>
        {value}
      </span>
    </span>
  );
}

function useCompact(signature: string) {
  const ref = useRef<HTMLSpanElement>(null);
  const room = useRef(0);
  const [compact, setCompact] = useState(false);
  const measured = useRef(signature);

  useIsomorphicEffect(() => {
    const parts = ref.current;
    const box = parts?.parentElement;
    const root = parts?.closest(`.${classes.root}`);
    const parent = root?.parentElement;
    if (!parts || !box || !parent) {
      return undefined;
    }
    if (measured.current !== signature) {
      measured.current = signature;
      room.current = -1;
    }
    const check = () => {
      const overflowing = box.scrollWidth > box.clientWidth + 1;
      const width = parent.clientWidth;
      if (!compact && overflowing) {
        room.current = width;
        setCompact(true);
      } else if (compact && width > room.current) {
        setCompact(false);
      }
    };
    check();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(check);
    observer.observe(parent);
    observer.observe(box);
    return () => observer.disconnect();
  }, [signature, compact]);

  return { ref, compact };
}

function Parts({
  parts,
  partsRef,
}: {
  parts: TaskStatusPillPart[];
  partsRef: React.Ref<HTMLSpanElement>;
}) {
  return (
    <span className={classes.parts} ref={partsRef}>
      {parts.map((part, index) => (
        <Fragment key={part.kind}>
          {index > 0 && (
            <span className={classes.separator} aria-hidden>
              {' · '}
            </span>
          )}
          <span className={classes.part} data-kind={part.kind}>
            <span className={classes.mark} data-kind={part.kind} aria-hidden />
            <Count value={part.count} />
            <span className={classes.word}> {part.label}</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

function useTransitionAnnouncement(
  summary: BackgroundTaskSummary,
  needsYou: number,
  message: string
): string {
  const [previous, setPrevious] = useState({ summary, needsYou });
  const [announcement, setAnnouncement] = useState('');
  if (previous.summary !== summary || previous.needsYou !== needsYou) {
    const before = previous.summary;
    const active = summary.running + summary.queued;
    const wasActive = before.running + before.queued;
    if (
      summary.failed > before.failed ||
      needsYou > previous.needsYou ||
      (wasActive > 0 && active === 0)
    ) {
      setAnnouncement(message);
    }
    setPrevious({ summary, needsYou });
  }
  return announcement;
}

/** Compact background task indicator for a status bar or header, for example `2 running · 1 failed` */
export const TaskStatusPill = memo(function TaskStatusPill({
  tasks,
  summary: summaryProp,
  countSubtasks = true,
  onOpen,
  opened,
  needsYou: needsYouProp = 0,
  showWhenEmpty = false,
  labels: labelsProp,
  className,
  style,
  ref,
  ...others
}: TaskStatusPillProps) {
  const theme = useMantineTheme();
  const labels = {
    ...DEFAULT_BACKGROUND_TASK_LABELS,
    ...DEFAULT_TASK_STATUS_PILL_LABELS,
    ...labelsProp,
  };
  const summary = useMemo(
    () =>
      summaryProp ?? summarizeTasks(countSubtasks ? flattenTaskTree(tasks ?? []) : (tasks ?? [])),
    [summaryProp, tasks, countSubtasks]
  );
  const needsYou = Number.isFinite(needsYouProp) ? Math.max(0, Math.floor(needsYouProp)) : 0;
  const parts = getTaskStatusPillParts(summary, labels, needsYou);
  const name = describeTaskStatusPill(parts, labels);
  const announcement = useTransitionAnnouncement(summary, needsYou, name);
  const { ref: partsRef, compact } = useCompact(
    parts.map((part) => `${part.kind}${part.count}${part.label}`).join(' ')
  );

  if (parts.length === 0 && !showWhenEmpty) {
    return null;
  }

  const color: MantineColor =
    summary.running > 0 || summary.queued > 0 || needsYou > 0 ? theme.primaryColor : 'gray';
  const busy = summary.running > 0;
  const loader = busy ? (
    <Loader className={classes.loader} size={10} color={color} aria-hidden />
  ) : undefined;
  const content =
    parts.length > 0 ? (
      <Parts parts={parts} partsRef={partsRef} />
    ) : (
      <span className={classes.parts} ref={partsRef}>
        <span className={classes.part} data-kind="empty">
          <span className={classes.mark} data-kind="empty" aria-hidden />
          {labels.pillEmpty}
        </span>
      </span>
    );
  const withChevron = opened !== undefined;

  if (onOpen) {
    return (
      <>
        <Button
          {...others}
          ref={ref as React.Ref<HTMLButtonElement>}
          variant="light"
          color={color}
          size="compact-xs"
          radius="xl"
          onClick={onOpen}
          leftSection={loader}
          className={cx(classes.root, className)}
          classNames={{ section: classes.section }}
          style={style}
          aria-label={others['aria-label'] ?? name}
          aria-expanded={withChevron ? opened : undefined}
          aria-haspopup={withChevron ? 'dialog' : undefined}
          data-busy={busy || undefined}
          data-compact={compact || undefined}
          data-chevron={withChevron || undefined}
          data-opened={opened || undefined}
          data-needs-you={needsYou > 0 || undefined}
        >
          {content}
          {withChevron && <IconChevronDown className={classes.chevron} aria-hidden />}
        </Button>
        <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      </>
    );
  }

  return (
    <Badge
      {...others}
      ref={ref as React.Ref<HTMLDivElement>}
      variant="light"
      color={color}
      size="sm"
      tt="none"
      leftSection={loader}
      className={cx(classes.root, classes.badge, className)}
      classNames={{ section: classes.section }}
      style={style}
      role="status"
      data-busy={busy || undefined}
      data-compact={compact || undefined}
    >
      {content}
    </Badge>
  );
});

TaskStatusPill.displayName = 'TaskStatusPill';
