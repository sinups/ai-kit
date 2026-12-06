import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ChatLabelsProvider } from '../labels/chat-labels';
import { TodoTool, type TodoItem } from './TodoTool';

const TODOS: TodoItem[] = [
  { id: 'read', content: 'Read the brief', status: 'completed' },
  {
    id: 'port',
    content: 'Port tool cards',
    status: 'in_progress',
    activeForm: 'Porting tool cards',
    owner: { name: 'ui', color: 'grape' },
  },
  { id: 'stories', content: 'Write stories', status: 'pending', blockedBy: ['port'] },
  { id: 'lint', content: 'Run lint', status: 'pending' },
];

const part = (todos: TodoItem[], extra: Record<string, unknown> = {}) => ({
  type: 'tool-TodoWrite',
  toolCallId: 't1',
  state: 'input-available' as const,
  input: { todos },
  ...extra,
});

const row = (text: string) => screen.getByText(text).closest('li') as HTMLElement;

describe('tools/TodoTool', () => {
  it('renders every todo with owner and blockers', () => {
    render(<TodoTool part={part(TODOS)} />);
    expect(screen.getByText('Read the brief')).toBeInTheDocument();
    expect(screen.getByText('ui')).toBeInTheDocument();
    expect(screen.getByText('Blocked by Port tool cards')).toBeInTheDocument();
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('limits visible todos and summarizes the rest', () => {
    render(<TodoTool part={part(TODOS)} maxVisible={2} />);
    expect(screen.getByText('Port tool cards')).toBeInTheDocument();
    expect(screen.getByText('Write stories')).toBeInTheDocument();
    expect(screen.queryByText('Read the brief')).not.toBeInTheDocument();
    expect(screen.getByText('+1 pending, 1 completed')).toBeInTheDocument();
  });

  it('is a named list whose items say their status and mark the current one', () => {
    render(<TodoTool part={part(TODOS)} />);
    expect(screen.getByRole('list', { name: 'To-dos' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(row('Read the brief')).toHaveTextContent('Read the brief, Done');
    expect(row('Port tool cards')).toHaveTextContent('Port tool cards, In progress');
    expect(row('Run lint')).toHaveTextContent('Run lint, Not started');
    expect(row('Port tool cards')).toHaveAttribute('aria-current', 'step');
    expect(row('Read the brief')).not.toHaveAttribute('aria-current');
  });

  it('shows activeForm only next to the todo in progress', () => {
    render(
      <TodoTool
        part={part([
          { content: 'Read', status: 'completed', activeForm: 'Reading' },
          { content: 'Port', status: 'in_progress', activeForm: 'Porting' },
          { content: 'Ship', status: 'pending', activeForm: 'Shipping' },
        ])}
      />
    );
    expect(screen.getByText('Porting')).toBeInTheDocument();
    expect(screen.queryByText('Reading')).not.toBeInTheDocument();
    expect(screen.queryByText('Shipping')).not.toBeInTheDocument();
  });

  it('adds a header with the title and a counter of finished todos', () => {
    const { rerender } = render(<TodoTool part={part(TODOS)} />);
    expect(screen.queryByText('1/4')).not.toBeInTheDocument();
    rerender(<TodoTool part={part(TODOS)} title="Port the kit" />);
    expect(screen.getByText('Port the kit')).toBeInTheDocument();
    expect(screen.getByText('1/4')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('1 of 4 done')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Port the kit' })).toBeInTheDocument();
  });

  it('toggles the hidden todos and reports the state on the button', async () => {
    render(<TodoTool part={part(TODOS)} maxVisible={2} />);
    const button = screen.getByRole('button', { name: 'Show all' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button);
    expect(screen.getByText('Read the brief')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Show less' }));
    expect(screen.queryByText('Read the brief')).not.toBeInTheDocument();
  });

  it('follows the expanded prop and reports the next value', async () => {
    const onExpandedChange = jest.fn();
    render(
      <TodoTool part={part(TODOS)} maxVisible={2} expanded onExpandedChange={onExpandedChange} />
    );
    expect(screen.getByText('Read the brief')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show less' }));
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Read the brief')).toBeInTheDocument();
  });

  it('holds the place of a list that is still being written', () => {
    const { rerender } = render(
      <TodoTool part={{ type: 'tool-TodoWrite', state: 'input-streaming', input: {} }} />
    );
    expect(screen.getByText('Creating to-do list...')).toBeInTheDocument();
    rerender(
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          state: 'input-streaming',
          input: {},
          output: { oldTodos: TODOS },
        }}
      />
    );
    expect(screen.getByText('Updating to-dos...')).toBeInTheDocument();
  });

  it('renders nothing for a finished call with an empty list', () => {
    const { container } = render(
      <TodoTool
        part={{ type: 'tool-TodoWrite', state: 'output-available', input: { todos: [] } }}
      />
    );
    expect(container.querySelector('ol')).toBeNull();
    expect(screen.queryByText('Creating to-do list...')).not.toBeInTheDocument();
  });

  it('reads the list from output.newTodos when the input has none', () => {
    render(
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          state: 'output-available',
          input: {},
          output: { newTodos: TODOS },
        }}
      />
    );
    expect(screen.getByText('Run lint')).toBeInTheDocument();
  });

  it('takes labels from the prop and from ChatLabelsProvider', () => {
    render(
      <ChatLabelsProvider labels={{ todoTool: { creating: 'Пишу список', blockedBy: 'Ждёт' } }}>
        <TodoTool part={{ type: 'tool-TodoWrite', state: 'input-streaming', input: {} }} />
        <TodoTool part={part(TODOS)} labels={{ statusCompleted: 'Готово' }} />
      </ChatLabelsProvider>
    );
    expect(screen.getByText('Пишу список')).toBeInTheDocument();
    expect(screen.getByText('Ждёт Port tool cards')).toBeInTheDocument();
    expect(row('Read the brief')).toHaveTextContent('Read the brief, Готово');
  });

  it('tells a new list from one and from several updates', () => {
    const old = TODOS.map((todo) => ({ ...todo, status: 'pending' as const }));
    const { container, rerender } = render(<TodoTool part={part(TODOS)} />);
    const type = () =>
      container.querySelector('[data-change-type]')?.getAttribute('data-change-type');
    expect(type()).toBe('creation');
    rerender(<TodoTool part={part(TODOS, { output: { oldTodos: old } })} />);
    expect(type()).toBe('multiple');
    rerender(
      <TodoTool
        part={part(TODOS, {
          output: { oldTodos: TODOS.map((todo) => (todo.id === 'read' ? old[0] : todo)) },
        })}
      />
    );
    expect(type()).toBe('single');
  });

  it('keeps the todo in progress bright while the answer is streaming', () => {
    render(<TodoTool part={part(TODOS)} chatStatus="streaming" />);
    expect(screen.getByText('Port tool cards')).not.toHaveAttribute('data-dimmed');
    expect(screen.getByText('Read the brief')).toHaveAttribute('data-dimmed');
    expect(screen.getByText('Run lint')).toHaveAttribute('data-dimmed');
  });

  it('renders todos without ids and shows an unknown blocker id as is', () => {
    render(
      <TodoTool
        part={part([
          { content: 'First', status: 'completed' },
          { content: 'Second', status: 'pending', blockedBy: ['ghost'] },
        ])}
      />
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Blocked by ghost')).toBeInTheDocument();
  });

  it('shows the error of a failed call under the list and instead of the placeholder', () => {
    const { rerender } = render(
      <TodoTool part={part(TODOS, { state: 'output-error', errorText: 'Todo file is locked' })} />
    );
    expect(screen.getByText('Todo file is locked')).toBeInTheDocument();
    expect(screen.getByText('Run lint')).toBeInTheDocument();
    rerender(<TodoTool part={{ type: 'tool-TodoWrite', state: 'output-error', input: {} }} />);
    expect(screen.getByText('Could not update the to-do list')).toBeInTheDocument();
    expect(screen.queryByText('Creating to-do list...')).not.toBeInTheDocument();
  });

  it('says that a call was interrupted and stops the spinner', () => {
    const { container, rerender } = render(<TodoTool part={part(TODOS)} chatStatus="ready" />);
    expect(screen.getByText('The to-do update was interrupted')).toBeInTheDocument();
    expect(container.querySelector('[data-halted]')).not.toBeNull();
    expect(container.querySelector('[data-still]')).toBeNull();
    expect(screen.queryByText('Porting tool cards')).not.toBeInTheDocument();
    rerender(
      <TodoTool
        part={{ type: 'tool-TodoWrite', state: 'input-streaming', input: {} }}
        chatStatus="ready"
      />
    );
    expect(screen.queryByText('Creating to-do list...')).not.toBeInTheDocument();
    expect(screen.getByText('The to-do update was interrupted')).toBeInTheDocument();
  });

  it('stops the todo in progress and hides its activeForm when the call failed', () => {
    const { container } = render(
      <TodoTool part={part(TODOS, { state: 'output-error', errorText: 'Todo file is locked' })} />
    );
    expect(container.querySelector('[data-status="in_progress"][data-halted]')).not.toBeNull();
    expect(
      container.querySelector('svg[data-still], [data-status="in_progress"] svg + svg')
    ).toBeNull();
    expect(screen.queryByText('Porting tool cards')).not.toBeInTheDocument();
  });

  it('turns only the first of several spinners', () => {
    const { container } = render(
      <TodoTool
        part={part([
          { id: 'a', content: 'First', status: 'in_progress' },
          { id: 'b', content: 'Second', status: 'in_progress' },
        ])}
        chatStatus="streaming"
      />
    );
    const marks = container.querySelectorAll('[data-status="in_progress"] > svg:last-child');
    expect(marks).toHaveLength(2);
    expect(marks[0]).not.toHaveAttribute('data-still');
    expect(marks[1]).toHaveAttribute('data-still');
  });

  it('marks and announces a todo whose status changed after the first render', () => {
    const { rerender } = render(<TodoTool part={part(TODOS)} />);
    const mark = (text: string) => row(text).firstElementChild as HTMLElement;
    expect(mark('Read the brief')).not.toHaveAttribute('data-changed');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    rerender(
      <>
        <TodoTool
          part={part(
            TODOS.map((todo) => (todo.id === 'port' ? { ...todo, status: 'completed' } : todo))
          )}
        />
      </>
    );
    expect(mark('Port tool cards')).toHaveAttribute('data-changed');
    expect(mark('Read the brief')).not.toHaveAttribute('data-changed');
    expect(screen.getByRole('status')).toHaveTextContent('Port tool cards, Done');
  });

  it('marks the todos an update finished only while the answer is live', () => {
    const old = TODOS.map((todo) => (todo.id === 'read' ? { ...todo, status: 'pending' } : todo));
    const update = part(TODOS, { state: 'output-available', output: { oldTodos: old } });
    const { unmount } = render(<TodoTool part={update} chatStatus="streaming" />);
    expect(row('Read the brief').firstElementChild).toHaveAttribute('data-changed');
    expect(row('Run lint').firstElementChild).not.toHaveAttribute('data-changed');
    unmount();
    render(<TodoTool part={update} chatStatus="ready" />);
    expect(row('Read the brief').firstElementChild).not.toHaveAttribute('data-changed');
  });

  it('shows an agent chip in the header, with or without a title', () => {
    const { rerender } = render(
      <TodoTool part={part(TODOS)} title="Fix the crash" agent={{ name: 'Claude Code' }} />
    );
    expect(screen.getByText('Claude Code')).toBeInTheDocument();
    expect(screen.getByText('1/4')).toBeInTheDocument();
    rerender(<TodoTool part={part(TODOS)} agent={{ name: 'Codex' }} />);
    expect(screen.getByText('Codex')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'To-dos' })).toBeInTheDocument();
  });

  it('renders the icon renderIcon returns and nothing for null', () => {
    const renderIcon = jest.fn((todo: TodoItem) =>
      todo.id === 'read' ? <svg data-testid="read-icon" /> : null
    );
    render(<TodoTool part={part(TODOS)} renderIcon={renderIcon} />);
    expect(screen.getByTestId('read-icon')).toBeInTheDocument();
    expect(renderIcon).toHaveBeenCalledWith(TODOS[1], 1);
    expect(row('Run lint').querySelector('[aria-hidden] > svg')).toBeNull();
  });

  it('shows the description and a formatted duration of a todo', () => {
    render(
      <TodoTool
        part={part([
          {
            id: 'a',
            content: 'Pull revenue',
            status: 'completed',
            description: 'Monthly revenue and ARR',
            durationMs: 1340,
          },
          { id: 'b', content: 'Draft memo', status: 'in_progress', durationMs: 34000 },
          { id: 'c', content: 'Send', status: 'pending', durationMs: Number.NaN },
        ])}
      />
    );
    expect(screen.getByText('Monthly revenue and ARR')).toBeInTheDocument();
    expect(screen.getByText('1.3s')).toBeInTheDocument();
    expect(screen.getByText('34s')).toBeInTheDocument();
    expect(row('Send')).not.toHaveTextContent(/\ds/);
  });

  it('formats durations with the units from ChatLabelsProvider', () => {
    render(
      <ChatLabelsProvider labels={{ durationUnits: { seconds: ' с' } }}>
        <TodoTool
          part={part([
            { id: 'a', content: 'Pull revenue', status: 'completed', durationMs: 1340 },
            { id: 'b', content: 'Draft memo', status: 'completed', durationMs: 8000 },
          ])}
        />
      </ChatLabelsProvider>
    );
    expect(row('Pull revenue')).toHaveTextContent('1.3 с');
    expect(row('Draft memo')).toHaveTextContent('8 с');
  });

  it('marks a todo that waits for approval until it is completed', () => {
    const waiting: TodoItem = {
      id: 'pr',
      content: 'Open a pull request',
      status: 'pending',
      needsApproval: true,
    };
    const { rerender } = render(<TodoTool part={part([waiting])} />);
    expect(row('Open a pull request')).toHaveAttribute('data-awaiting');
    expect(row('Open a pull request').firstElementChild).toHaveAttribute('data-awaiting');
    expect(screen.getByText('Approval').closest('[aria-hidden]')).not.toBeNull();
    expect(screen.getByText('Approval')).toBeInTheDocument();
    expect(row('Open a pull request')).toHaveTextContent(
      'Open a pull request, Waiting for approval'
    );
    rerender(<TodoTool part={part([{ ...waiting, status: 'completed' }])} />);
    expect(row('Open a pull request')).not.toHaveAttribute('data-awaiting');
    expect(screen.queryByText('Approval')).not.toBeInTheDocument();
    expect(row('Open a pull request')).toHaveTextContent('Open a pull request, Done');
  });

  it('renders sub-steps under their todo with status and meta', () => {
    render(
      <TodoTool
        part={part([
          {
            id: 'patch',
            content: 'Patch the form',
            status: 'in_progress',
            substeps: [
              { id: 'found', content: 'Found the empty-cart case', meta: 'cart.ts:142' },
              { id: 'guard', content: 'Added a guard', status: 'in_progress', meta: '+18 −3' },
              { content: 'Run the suite', status: 'pending' },
            ],
          },
        ])}
      />
    );
    const todo = row('Patch the form');
    const substeps = todo.querySelectorAll('ul > li');
    expect(substeps).toHaveLength(3);
    expect(substeps[0]).toHaveTextContent('Found the empty-cart case, Done');
    expect(substeps[0]).toHaveTextContent('cart.ts:142');
    expect(substeps[1]).toHaveAttribute('aria-current', 'step');
    expect(substeps[2]).toHaveTextContent('Run the suite, Not started');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });

  it('takes the approval texts from labels', () => {
    render(
      <TodoTool
        part={part([{ content: 'Deploy', status: 'pending', needsApproval: true }])}
        labels={{ needsApproval: 'Одобрение', statusNeedsApproval: 'Ждёт одобрения' }}
      />
    );
    expect(screen.getByText('Одобрение')).toBeInTheDocument();
    expect(row('Deploy')).toHaveTextContent('Deploy, Ждёт одобрения');
  });
});
