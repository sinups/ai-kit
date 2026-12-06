import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Box, Button, Group, Text, VisuallyHidden, type MantineColor } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { IconArrowRight } from '../icons';
import { Spinner } from '../Spinner/Spinner';
import { TextShimmer } from '../TextShimmer/TextShimmer';
import type { ToolPart } from '../types';
import { cx } from '../utils/cx';
import type { DurationUnits } from '../utils/format-elapsed';
import { formatToolDuration } from './tool-timing';
import {
  areToolPropsEqual,
  getPartInput,
  getPartOutput,
  getToolStatus,
} from '../utils/format-tool';
import {
  DEFAULT_TODO_TOOL_LABELS,
  describeHiddenTodos,
  detectTodoChanges,
  getTodoBlockers,
  getTodoItemStatusLabel,
  getTodoKey,
  getTodoStatusLabel,
  isAwaitingApproval,
  limitTodos,
  type TodoToolLabels,
} from './todo-utils';
import classes from './TodoTool.module.css';
import { useChatLabels } from '../labels/chat-labels';

export type { ChangeType, DetectedChanges, TodoChange } from './todo-utils';

export type TodoSubstep = {
  /** Stable id, used as the React key */
  id?: string;
  /** What was done or is being done inside the todo */
  content: string;
  /** `completed` by default */
  status?: 'pending' | 'in_progress' | 'completed';
  /** Short fact on the right: a file and line, a diff count, a test tally */
  meta?: string;
};

export type TodoAgent = {
  /** Name of the agent that owns the list, for example `Claude Code` */
  name: string;
  /** Mark shown before the name, 12px */
  icon?: React.ReactNode;
};

export type TodoItem = {
  /** Task text */
  content: string;
  /** `pending` is not started, `in_progress` is being worked on, `completed` is done */
  status: 'pending' | 'in_progress' | 'completed';
  /** Present-tense form shown next to the task while it is in progress */
  activeForm?: string;
  /** Stable id other todos refer to in `blockedBy` */
  id?: string;
  /** Ids of todos that must be completed first */
  blockedBy?: string[];
  /** Agent or teammate working on the todo */
  owner?: { name: string; color?: MantineColor };
  /** Second line under the task: what it covers or which tool does it */
  description?: string;
  /** How long the todo took, or has been running, in ms; shown on the right */
  durationMs?: number;
  /** The todo waits for a person to approve it: a dashed ring and an Approval badge until it is completed */
  needsApproval?: boolean;
  /** Smaller steps inside the todo, shown indented under it */
  substeps?: TodoSubstep[];
};

export interface TodoToolProps {
  /** Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` */
  part: ToolPart;
  /** Chat status from `useChat()`, used to tell a pending tool from an interrupted one */
  chatStatus?: string;
  /** Name of the work the list belongs to. Adds a header with the name and a `2/5` counter of finished todos, and names the list for assistive tech */
  title?: React.ReactNode;
  /** Agent that works through the list, shown as a chip in the header next to the counter */
  agent?: TodoAgent;
  /** Icon before the text of each todo, for example the logo of the service the step uses; return `null` for none */
  renderIcon?: (todo: TodoItem, index: number) => React.ReactNode;
  /** Shows at most this many todos, in-progress first, with a summary of the rest */
  maxVisible?: number;
  /** Whether the todos hidden by `maxVisible` are shown, controlled */
  expanded?: boolean;
  /** Whether the todos hidden by `maxVisible` are shown at first, `false` by default */
  defaultExpanded?: boolean;
  /** Called when Show all or Show less is pressed */
  onExpandedChange?: (expanded: boolean) => void;
  /** Overrides of the default English labels */
  labels?: Partial<TodoToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const NO_TODOS: TodoItem[] = [];

function TodoMark({
  status,
  changed,
  still,
  halted,
  awaiting,
}: {
  status: TodoItem['status'];
  changed: boolean;
  still: boolean;
  halted: boolean;
  awaiting: boolean;
}) {
  return (
    <span
      className={classes.mark}
      data-status={status}
      data-changed={changed || undefined}
      data-halted={halted || undefined}
      data-awaiting={awaiting || undefined}
      aria-hidden
    >
      {status === 'completed' && (
        <svg viewBox="0 0 24 24" fill="none" className={classes.check}>
          <path d="M5 12.75L10 19L19 5" pathLength={1} className={classes.checkPath} />
        </svg>
      )}
      {status === 'in_progress' && (
        <>
          <IconArrowRight size={8} className={classes.arrow} />
          {!halted && <Spinner className={classes.spinner} data-still={still || undefined} />}
        </>
      )}
    </span>
  );
}

function TodoSubsteps({ substeps, labels }: { substeps: TodoSubstep[]; labels: TodoToolLabels }) {
  return (
    <ul className={classes.substeps}>
      {substeps.map((substep, index) => {
        const status = substep.status ?? 'completed';
        return (
          <li
            key={substep.id ?? `idx-${index}`}
            className={classes.substep}
            data-status={status}
            aria-current={status === 'in_progress' ? 'step' : undefined}
          >
            <span className={classes.substepDot} data-status={status} aria-hidden />
            <span className={classes.substepText}>
              {substep.content}
              <VisuallyHidden>, {getTodoStatusLabel(status, labels)}</VisuallyHidden>
            </span>
            {substep.meta && <span className={classes.substepMeta}>{substep.meta}</span>}
          </li>
        );
      })}
    </ul>
  );
}

const TodoListItem = memo(function TodoListItem({
  todo,
  icon,
  changedOnMount,
  still,
  halted,
  blockers,
  labels,
  durationUnits,
}: {
  todo: TodoItem;
  icon: React.ReactNode;
  changedOnMount: boolean;
  still: boolean;
  halted: boolean;
  blockers: string[];
  labels: TodoToolLabels;
  durationUnits: Partial<DurationUnits> | undefined;
}) {
  const [shown, setShown] = useState(todo.status);
  const [changed, setChanged] = useState(changedOnMount);
  if (shown !== todo.status) {
    setShown(todo.status);
    setChanged(true);
  }
  const running = todo.status === 'in_progress';
  const awaiting = isAwaitingApproval(todo);
  const duration =
    typeof todo.durationMs === 'number' && Number.isFinite(todo.durationMs) && todo.durationMs >= 0
      ? formatToolDuration(todo.durationMs, durationUnits)
      : undefined;
  const hasIcon = icon !== undefined && icon !== null && icon !== false;
  const hasSubsteps = todo.substeps !== undefined && todo.substeps.length > 0;

  return (
    <li
      className={classes.item}
      data-status={todo.status}
      data-awaiting={awaiting || undefined}
      data-substeps={hasSubsteps || undefined}
      data-timed={duration !== undefined || undefined}
      aria-current={running ? 'step' : undefined}
    >
      <TodoMark
        key={todo.status}
        status={todo.status}
        changed={changed}
        still={still}
        halted={halted}
        awaiting={awaiting}
      />
      {hasIcon && (
        <span className={classes.icon} aria-hidden>
          {icon}
        </span>
      )}
      <span className={classes.body}>
        <span
          className={classes.text}
          data-completed={todo.status === 'completed' || undefined}
          data-dimmed={!running || undefined}
        >
          {todo.content}
        </span>
        <VisuallyHidden>, {getTodoItemStatusLabel(todo, labels)}</VisuallyHidden>
        {todo.owner && (
          <Badge
            size="xs"
            variant="dot"
            color={todo.owner.color ?? 'gray'}
            tt="none"
            className={classes.owner}
          >
            {todo.owner.name}
          </Badge>
        )}
        {todo.description && <span className={classes.description}>{todo.description}</span>}
        {blockers.length > 0 && (
          <Text span size="xs" className={classes.blocked}>
            {labels.blockedBy} {blockers.join(', ')}
          </Text>
        )}
      </span>
      {running && !halted && todo.activeForm && (
        <span className={classes.activity} title={todo.activeForm}>
          {todo.activeForm}
        </span>
      )}
      {duration && <span className={classes.duration}>{duration}</span>}
      {awaiting && (
        <Badge
          size="sm"
          variant="light"
          color="orange"
          tt="none"
          className={classes.approval}
          aria-hidden
        >
          {labels.needsApproval}
        </Badge>
      )}
      {hasSubsteps && <TodoSubsteps substeps={todo.substeps ?? []} labels={labels} />}
    </li>
  );
});

function firstNonEmptyList(...candidates: unknown[]): TodoItem[] {
  for (const candidate of candidates) {
    if (Array.isArray(candidate) && candidate.length > 0) {
      return candidate as TodoItem[];
    }
  }
  return NO_TODOS;
}

function useStatusAnnouncement(todos: TodoItem[], labels: TodoToolLabels): string {
  const previous = useRef<Map<string, TodoItem['status']> | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const labelsRef = useRef(labels);
  labelsRef.current = labels;

  useEffect(() => {
    const before = previous.current;
    previous.current = new Map(todos.map((todo, index) => [getTodoKey(todo, index), todo.status]));
    if (!before) {
      return;
    }
    const changed = todos.filter((todo, index) => {
      const status = before.get(getTodoKey(todo, index));
      return status !== undefined && status !== todo.status;
    });
    if (changed.length > 0) {
      setAnnouncement(
        changed
          .map((todo) => `${todo.content}, ${getTodoStatusLabel(todo.status, labelsRef.current)}`)
          .join('. ')
      );
    }
  }, [todos]);

  return announcement;
}

/** Renders a `tool-TodoWrite` part as a checklist */
export const TodoTool = memo(function TodoTool({
  part,
  chatStatus,
  title,
  agent,
  renderIcon,
  maxVisible = 0,
  expanded,
  defaultExpanded,
  onExpandedChange,
  labels: labelsProp,
  className,
  style,
}: TodoToolProps) {
  const contextLabels = useChatLabels('todoTool');
  const durationUnits = useChatLabels('durationUnits');
  const labels = useMemo(
    () => ({ ...DEFAULT_TODO_TOOL_LABELS, ...contextLabels, ...labelsProp }),
    [contextLabels, labelsProp]
  );
  const [showAll, setShowAll] = useUncontrolled({
    value: expanded,
    defaultValue: defaultExpanded,
    finalValue: false,
    onChange: onExpandedChange,
  });
  const { isError, isInterrupted } = getToolStatus(part, chatStatus);
  const input = getPartInput(part);
  const output = getPartOutput(part);

  const isStreaming = part.state === 'input-streaming';
  const oldTodos: TodoItem[] = firstNonEmptyList(output?.oldTodos);
  const newTodos: TodoItem[] = firstNonEmptyList(input.todos, output?.newTodos);
  const live = chatStatus === 'streaming';
  const halted = isError || isInterrupted;
  const still = halted || (chatStatus !== undefined && !live);
  const firstRunning = newTodos.findIndex((todo) => todo.status === 'in_progress');
  const spinningKey =
    firstRunning === -1 ? undefined : getTodoKey(newTodos[firstRunning], firstRunning);

  const isCreation = oldTodos.length === 0;
  const changes = useMemo(() => detectTodoChanges(oldTodos, newTodos), [oldTodos, newTodos]);
  const [changedOnMount] = useState(
    () =>
      new Set(
        live && changes.type !== 'creation'
          ? changes.items
              .filter((change) => change.oldStatus !== undefined)
              .map((change) => getTodoKey(change.todo, change.index))
          : []
      )
  );
  const limited = useMemo(
    () => limitTodos(newTodos, showAll ? 0 : maxVisible),
    [newTodos, maxVisible, showAll]
  );
  const blockers = useMemo(() => getTodoBlockers(newTodos), [newTodos]);
  const announcement = useStatusAnnouncement(newTodos, labels);
  const canToggle = maxVisible > 0 && newTodos.length > maxVisible;
  const hiddenText = describeHiddenTodos(limited.hidden, labels);
  const completed = newTodos.filter((todo) => todo.status === 'completed').length;
  const hasTitle = title !== undefined && title !== null && title !== false && title !== '';
  const hasHeader = hasTitle || agent !== undefined;

  if (!isStreaming && part.state === 'output-available' && newTodos.length === 0) {
    return null;
  }

  const failure = isError && (
    <div className={classes.failure}>
      <ErrorMessage
        layout="row"
        fullWidth
        message={
          typeof part.errorText === 'string' && part.errorText ? part.errorText : labels.error
        }
      />
    </div>
  );
  const interruption = isInterrupted && !isError && (
    <Text size="xs" className={classes.note}>
      {labels.interrupted}
    </Text>
  );

  if (newTodos.length === 0) {
    return (
      <Box
        className={cx(classes.root, className)}
        style={style}
        data-error={isError || undefined}
        data-interrupted={isInterrupted || undefined}
      >
        {failure}
        {interruption}
        {!isError && !isInterrupted && (
          <div className={classes.placeholder}>
            <TextShimmer as="span" duration={1.2} className={classes.shimmer}>
              {isCreation ? labels.creating : labels.updating}
            </TextShimmer>
          </div>
        )}
      </Box>
    );
  }

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-change-type={changes.type}
      data-error={isError || undefined}
      data-interrupted={isInterrupted || undefined}
    >
      {hasHeader && (
        <div className={classes.header}>
          <span className={classes.title}>{title}</span>
          {agent && (
            <Badge
              size="md"
              variant="light"
              color="gray"
              tt="none"
              leftSection={agent.icon}
              className={classes.agent}
            >
              {agent.name}
            </Badge>
          )}
          <span className={classes.count}>
            <span aria-hidden>
              {completed}/{newTodos.length}
            </span>
            <VisuallyHidden>{labels.progress(completed, newTodos.length)}</VisuallyHidden>
          </span>
        </div>
      )}
      <ol
        className={classes.list}
        data-continues={canToggle || undefined}
        aria-label={typeof title === 'string' && title ? title : labels.listLabel}
      >
        {limited.visible.map(({ todo, index }) => {
          const key = getTodoKey(todo, index);
          return (
            <TodoListItem
              key={key}
              todo={todo}
              icon={renderIcon?.(todo, index)}
              changedOnMount={changedOnMount.has(key)}
              still={still || key !== spinningKey}
              halted={halted}
              blockers={blockers.get(todo) ?? []}
              labels={labels}
              durationUnits={durationUnits}
            />
          );
        })}
      </ol>
      {canToggle && (
        <Group gap={10} wrap="nowrap" className={classes.hidden}>
          <span className={classes.hiddenDot} aria-hidden />
          {hiddenText && (
            <Text size="xs" c="dimmed">
              {hiddenText}
            </Text>
          )}
          <Button
            variant="subtle"
            color="gray"
            size="compact-xs"
            aria-expanded={showAll}
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? labels.showLess : labels.showAll}
          </Button>
        </Group>
      )}
      {failure}
      {interruption}
      <VisuallyHidden role="status" aria-live="polite">
        {announcement}
      </VisuallyHidden>
    </Box>
  );
}, areToolPropsEqual);

TodoTool.displayName = 'TodoTool';
