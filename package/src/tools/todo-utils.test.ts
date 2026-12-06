import type { TodoItem } from './TodoTool';
import {
  DEFAULT_TODO_TOOL_LABELS,
  describeHiddenTodos,
  detectTodoChanges,
  getTodoBlockers,
  getTodoItemStatusLabel,
  getTodoStatusLabel,
  isAwaitingApproval,
  limitTodos,
} from './todo-utils';

const TODOS: TodoItem[] = [
  { id: 'a', content: 'Read', status: 'completed' },
  { id: 'b', content: 'Port', status: 'in_progress' },
  { id: 'c', content: 'Stories', status: 'pending', blockedBy: ['b', 'a'] },
  { id: 'd', content: 'Tests', status: 'pending', blockedBy: ['x'] },
  { id: 'e', content: 'Lint', status: 'in_progress' },
];

describe('tools/todo-utils', () => {
  it('keeps in-progress items first but preserves the original order', () => {
    const { visible, hidden } = limitTodos(TODOS, 3);
    expect(visible.map((item) => item.todo.id)).toEqual(['b', 'c', 'e']);
    expect(hidden).toEqual({ inProgress: 0, pending: 1, completed: 1 });
    expect(describeHiddenTodos(hidden, DEFAULT_TODO_TOOL_LABELS)).toBe('+1 pending, 1 completed');
    expect(limitTodos(TODOS, 0).visible).toHaveLength(5);
    expect(describeHiddenTodos(limitTodos(TODOS, 10).hidden, DEFAULT_TODO_TOOL_LABELS)).toBe('');
  });

  it('resolves unfinished blockers', () => {
    const blockers = getTodoBlockers(TODOS);
    expect(blockers.get(TODOS[2])).toEqual(['Port']);
    expect(blockers.get(TODOS[3])).toEqual(['x']);
    expect(blockers.get(TODOS[0])).toEqual([]);
    expect(blockers.get(TODOS[0])).toBe(blockers.get(TODOS[4]));
  });

  it('matches changed todos by id when the list was reordered', () => {
    const reordered = [TODOS[1], TODOS[0], { ...TODOS[2], status: 'in_progress' as const }];
    const changes = detectTodoChanges(TODOS, reordered);
    expect(changes.type).toBe('single');
    expect(changes.items.map((item) => item.todo.id)).toEqual(['c']);
    expect(changes.items[0].oldStatus).toBe('pending');
  });

  it('matches todos without ids by position and treats an empty old list as creation', () => {
    const before: TodoItem[] = [
      { content: 'Read', status: 'in_progress' },
      { content: 'Port', status: 'pending' },
    ];
    const after: TodoItem[] = [
      { content: 'Read', status: 'completed' },
      { content: 'Port', status: 'in_progress' },
    ];
    expect(detectTodoChanges(before, after).type).toBe('multiple');
    expect(detectTodoChanges(before, before).items).toEqual([]);
    expect(detectTodoChanges([], after).type).toBe('creation');
  });

  it('names every status', () => {
    expect(getTodoStatusLabel('completed', DEFAULT_TODO_TOOL_LABELS)).toBe('Done');
    expect(getTodoStatusLabel('in_progress', DEFAULT_TODO_TOOL_LABELS)).toBe('In progress');
    expect(getTodoStatusLabel('pending', DEFAULT_TODO_TOOL_LABELS)).toBe('Not started');
    expect(DEFAULT_TODO_TOOL_LABELS.progress(2, 5)).toBe('2 of 5 done');
  });

  it('reads a todo waiting for approval as such until it is completed', () => {
    const waiting: TodoItem = { content: 'Ship', status: 'pending', needsApproval: true };
    expect(isAwaitingApproval(waiting)).toBe(true);
    expect(isAwaitingApproval({ ...waiting, status: 'in_progress' })).toBe(true);
    expect(isAwaitingApproval({ ...waiting, status: 'completed' })).toBe(false);
    expect(isAwaitingApproval({ content: 'Ship', status: 'pending' })).toBe(false);
    expect(getTodoItemStatusLabel(waiting, DEFAULT_TODO_TOOL_LABELS)).toBe('Waiting for approval');
    expect(
      getTodoItemStatusLabel({ ...waiting, status: 'completed' }, DEFAULT_TODO_TOOL_LABELS)
    ).toBe('Done');
  });
});
