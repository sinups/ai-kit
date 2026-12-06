import type { TodoItem } from './TodoTool';

export interface HiddenTodos {
  /** Items in progress left out of the visible rows */
  inProgress: number;
  /** Items not started left out of the visible rows */
  pending: number;
  /** Finished items left out of the visible rows */
  completed: number;
}

export interface TodoToolLabels {
  /** Words before the items an item waits for, `Blocked by` by default */
  blockedBy: string;
  /** Word after the count of items in progress hidden by `maxVisible`, `in progress` by default */
  hiddenInProgress: string;
  /** Word after the count of items not started hidden by `maxVisible`, `pending` by default */
  hiddenPending: string;
  /** Word after the count of finished items hidden by `maxVisible`, `completed` by default */
  hiddenCompleted: string;
  /** Button that shows the items hidden by `maxVisible`, `Show all` by default */
  showAll: string;
  /** Button that hides them again, `Show less` by default */
  showLess: string;
  /** Placeholder while a new list is being written, `Creating to-do list...` by default */
  creating: string;
  /** Placeholder while an existing list is being rewritten, `Updating to-dos...` by default */
  updating: string;
  /** Accessible name of the list when `title` is not set, `To-dos` by default */
  listLabel: string;
  /** Status read out after a finished item, `Done` by default */
  statusCompleted: string;
  /** Status read out after the item being worked on, `In progress` by default */
  statusInProgress: string;
  /** Status read out after an item not started yet, `Not started` by default */
  statusPending: string;
  /** Accessible name of the `2/5` counter, `2 of 5 done` by default */
  progress: (completed: number, total: number) => string;
  /** Shown when the call failed and sent no error text, `Could not update the to-do list` by default */
  error: string;
  /** Shown when the call stopped before it finished, `The to-do update was interrupted` by default */
  interrupted: string;
  /** Badge on a todo with `needsApproval`, `Approval` by default */
  needsApproval: string;
  /** Status read out after a todo with `needsApproval`, `Waiting for approval` by default */
  statusNeedsApproval: string;
}

export const DEFAULT_TODO_TOOL_LABELS: TodoToolLabels = {
  blockedBy: 'Blocked by',
  hiddenInProgress: 'in progress',
  hiddenPending: 'pending',
  hiddenCompleted: 'completed',
  showAll: 'Show all',
  showLess: 'Show less',
  creating: 'Creating to-do list...',
  updating: 'Updating to-dos...',
  listLabel: 'To-dos',
  statusCompleted: 'Done',
  statusInProgress: 'In progress',
  statusPending: 'Not started',
  progress: (completed, total) => `${completed} of ${total} done`,
  error: 'Could not update the to-do list',
  interrupted: 'The to-do update was interrupted',
  needsApproval: 'Approval',
  statusNeedsApproval: 'Waiting for approval',
};

const PRIORITY: TodoItem['status'][] = ['in_progress', 'pending', 'completed'];

/** At most `maxVisible` todos in their original order, picking in-progress first, then pending, then completed */
export function limitTodos(
  todos: TodoItem[],
  maxVisible: number
): { visible: { todo: TodoItem; index: number }[]; hidden: HiddenTodos } {
  const indexed = todos.map((todo, index) => ({ todo, index }));
  if (maxVisible <= 0 || todos.length <= maxVisible) {
    return { visible: indexed, hidden: { inProgress: 0, pending: 0, completed: 0 } };
  }
  const chosen = new Set(
    PRIORITY.flatMap((status) => indexed.filter((item) => item.todo.status === status))
      .slice(0, maxVisible)
      .map((item) => item.index)
  );
  const hidden: HiddenTodos = { inProgress: 0, pending: 0, completed: 0 };
  for (const item of indexed) {
    if (chosen.has(item.index)) {
      continue;
    }
    if (item.todo.status === 'in_progress') {
      hidden.inProgress++;
    } else if (item.todo.status === 'completed') {
      hidden.completed++;
    } else {
      hidden.pending++;
    }
  }
  return { visible: indexed.filter((item) => chosen.has(item.index)), hidden };
}

export function describeHiddenTodos(hidden: HiddenTodos, labels: TodoToolLabels): string {
  const parts = [
    hidden.inProgress > 0 ? `${hidden.inProgress} ${labels.hiddenInProgress}` : '',
    hidden.pending > 0 ? `${hidden.pending} ${labels.hiddenPending}` : '',
    hidden.completed > 0 ? `${hidden.completed} ${labels.hiddenCompleted}` : '',
  ].filter(Boolean);
  return parts.length > 0 ? `+${parts.join(', ')}` : '';
}

const NO_BLOCKERS: string[] = [];

/** Contents of unfinished todos each todo lists in `blockedBy`, matched by `id`; unknown ids are shown as is */
export function getTodoBlockers(todos: readonly TodoItem[]): Map<TodoItem, string[]> {
  const byId = new Map<string, TodoItem>();
  for (const todo of todos) {
    if (todo.id !== undefined) {
      byId.set(todo.id, todo);
    }
  }
  return new Map(
    todos.map((todo) => {
      const blockers = (todo.blockedBy ?? []).flatMap((id) => {
        const blocker = byId.get(id);
        return blocker?.status === 'completed' ? [] : [blocker?.content ?? id];
      });
      return [todo, blockers.length > 0 ? blockers : NO_BLOCKERS];
    })
  );
}

export type TodoChange = {
  todo: TodoItem;
  oldStatus?: TodoItem['status'];
  newStatus: TodoItem['status'];
  index: number;
};

export type ChangeType = 'creation' | 'single' | 'multiple';

export type DetectedChanges = {
  type: ChangeType;
  items: TodoChange[];
};

/** Stable key of a todo: its `id`, or its position when the list has no ids */
export function getTodoKey(todo: TodoItem, index: number): string {
  return todo.id ?? `idx-${index}`;
}

/** Todos whose status differs from the previous list, matched by `id` and by position for items without one */
export function detectTodoChanges(oldTodos: TodoItem[], newTodos: TodoItem[]): DetectedChanges {
  if (!oldTodos || oldTodos.length === 0) {
    return {
      type: 'creation',
      items: newTodos.map((todo, index) => ({ todo, newStatus: todo.status, index })),
    };
  }

  const byId = new Map<string, TodoItem>();
  for (const todo of oldTodos) {
    if (todo.id !== undefined) {
      byId.set(todo.id, todo);
    }
  }

  const changes: TodoChange[] = [];
  newTodos.forEach((newTodo, index) => {
    const oldTodo =
      newTodo.id !== undefined && byId.size > 0 ? byId.get(newTodo.id) : oldTodos[index];
    if (!oldTodo || oldTodo.status !== newTodo.status) {
      changes.push({
        todo: newTodo,
        oldStatus: oldTodo?.status,
        newStatus: newTodo.status,
        index,
      });
    }
  });

  return { type: changes.length === 1 ? 'single' : 'multiple', items: changes };
}

export function getTodoStatusLabel(status: TodoItem['status'], labels: TodoToolLabels): string {
  if (status === 'completed') {
    return labels.statusCompleted;
  }
  return status === 'in_progress' ? labels.statusInProgress : labels.statusPending;
}

/** A todo that asked for approval and is not completed yet */
export function isAwaitingApproval(todo: TodoItem): boolean {
  return todo.needsApproval === true && todo.status !== 'completed';
}

/** Status read out after a todo: `statusNeedsApproval` while it waits for approval, otherwise by `status` */
export function getTodoItemStatusLabel(todo: TodoItem, labels: TodoToolLabels): string {
  return isAwaitingApproval(todo)
    ? labels.statusNeedsApproval
    : getTodoStatusLabel(todo.status, labels);
}
