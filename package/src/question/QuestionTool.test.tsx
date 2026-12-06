import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { QuestionConfig } from './QuestionPrompt';
import { QuestionTool, type QuestionToolPart } from './QuestionTool';

const QUESTIONS: QuestionConfig[] = [
  {
    kind: 'single',
    title: 'Pick a database',
    options: [
      { id: 'postgres', label: 'PostgreSQL' },
      { id: 'sqlite', label: 'SQLite' },
    ],
  },
  { kind: 'text', title: 'Anything else?' },
];

function createPart(input: Partial<NonNullable<QuestionToolPart['input']>>): QuestionToolPart {
  return {
    type: 'tool-Question',
    toolCallId: 'q1',
    state: 'input-available',
    input: { questions: QUESTIONS, ...input },
  };
}

describe('question/QuestionTool', () => {
  it('hides the question navigation unless progress or review is enabled', () => {
    render(<QuestionTool part={createPart({})} />);
    expect(screen.queryByRole('navigation', { name: 'Questions' })).not.toBeInTheDocument();
  });

  it('marks answered questions and lets the user return to them', async () => {
    render(<QuestionTool part={createPart({ showProgress: true })} />);

    const nav = screen.getByRole('navigation', { name: 'Questions' });
    expect(screen.getByRole('button', { name: 'Question 1' })).toHaveAttribute(
      'aria-current',
      'step'
    );
    expect(screen.getByRole('button', { name: 'Question 2' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: /PostgreSQL/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Anything else?')).toBeInTheDocument();
    expect(nav).toContainElement(screen.getByRole('button', { name: 'Question 1, answered' }));

    await userEvent.click(screen.getByRole('button', { name: 'Question 1, answered' }));
    expect(screen.getByText('Pick a database')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /PostgreSQL/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('shows a review step, allows changing an answer and submits all answers', async () => {
    const onSubmitAnswers = jest.fn();
    render(<QuestionTool part={createPart({ review: true, onSubmitAnswers })} />);

    await userEvent.click(screen.getByRole('button', { name: /PostgreSQL/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.type(screen.getByPlaceholderText('Type your answer'), 'No');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Check your answers')).toBeInTheDocument();
    expect(screen.getByText('PostgreSQL')).toBeInTheDocument();
    expect(onSubmitAnswers).not.toHaveBeenCalled();

    await userEvent.click(screen.getAllByRole('button', { name: 'Change' })[0]);
    await userEvent.click(screen.getByRole('button', { name: /SQLite/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('SQLite')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Send answers' }));
    expect(onSubmitAnswers).toHaveBeenCalledWith({
      1: { kind: 'single', selectedIds: ['sqlite'], text: undefined },
      2: { kind: 'text', text: 'No' },
    });
    expect(screen.queryByText('Check your answers')).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Your answers' })).toHaveTextContent(
      '1: Pick a databaseSQLite • 2: Anything else?No'
    );
  });

  it('moves focus to the next question and then to the answers', async () => {
    render(<QuestionTool part={createPart({})} />);

    await userEvent.click(screen.getByRole('button', { name: /PostgreSQL/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Answered: PostgreSQL');

    await userEvent.type(screen.getByRole('textbox'), 'No');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    const summary = screen.getByRole('group', { name: 'Your answers' });
    expect(summary).toHaveFocus();
    expect(summary).toHaveTextContent('Pick a database');
    expect(summary).toHaveTextContent('PostgreSQL');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('moves focus to the review title and back to a question that is changed', async () => {
    render(<QuestionTool part={createPart({ review: true })} />);

    await userEvent.click(screen.getByRole('button', { name: /SQLite/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.type(screen.getByRole('textbox'), 'No');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Check your answers')).toHaveFocus();

    await userEvent.click(screen.getAllByRole('button', { name: 'Change' })[0]);
    expect(screen.getByRole('button', { name: /SQLite/ })).toHaveFocus();
  });

  it('leaves focus on the pager when it changes the question', async () => {
    render(<QuestionTool part={createPart({})} />);

    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous question' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(screen.getByText('2 of 2')).toBeInTheDocument();
    expect(screen.getByText('Anything else?')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Previous question' }));
    expect(screen.getByText('Pick a database')).toBeInTheDocument();
  });

  it('returns to a question left unanswered before it folds', async () => {
    render(<QuestionTool part={createPart({})} />);

    await userEvent.click(screen.getByRole('button', { name: 'Next question' }));
    await userEvent.type(screen.getByRole('textbox'), 'No');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByText('Pick a database')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Your answers' })).not.toBeInTheDocument();
  });

  it('records a skip as the answer of its question', async () => {
    const onSubmitAnswer = jest.fn();
    render(<QuestionTool part={createPart({ onSubmitAnswer })} labels={{ skipped: 'Passed' }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onSubmitAnswer).toHaveBeenCalledWith({ kind: 'skip' });
    expect(screen.getByRole('status')).toHaveTextContent('Answered: Passed');
    expect(screen.getByText('Anything else?')).toBeInTheDocument();
  });

  it('hides the pager and Skip for one question that must be answered', () => {
    render(<QuestionTool part={createPart({ questions: [QUESTIONS[0]], allowSkip: false })} />);
    expect(screen.queryByRole('button', { name: 'Next question' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Skip' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  it('shows the answer of a reloaded transcript from output.answer', () => {
    render(
      <QuestionTool
        part={{
          ...createPart({ questions: [QUESTIONS[0]] }),
          output: { answer: { kind: 'single', selectedIds: ['sqlite'] } },
        }}
      />
    );
    const summary = screen.getByRole('group', { name: 'Your answers' });
    expect(summary).toHaveTextContent('Pick a databaseSQLite');
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
  });

  it('lists every question of a reloaded transcript from output.answers', () => {
    render(
      <QuestionTool
        part={{
          ...createPart({}),
          output: { answers: { 1: { kind: 'single', selectedIds: ['postgres'] } } },
        }}
      />
    );
    const summary = screen.getByRole('group', { name: 'Your answers' });
    expect(summary).toHaveTextContent('1: Pick a databasePostgreSQL • 2: Anything else?Pending');
  });

  it('follows a controlled questionIndex and moves focus when the host advances', async () => {
    const onNextQuestion = jest.fn();
    function Host() {
      const [questionIndex, setQuestionIndex] = useState(1);
      return (
        <QuestionTool
          part={createPart({
            questionIndex,
            showProgress: true,
            onNextQuestion: () => {
              onNextQuestion();
              setQuestionIndex(2);
            },
          })}
        />
      );
    }
    render(<Host />);
    expect(screen.getByRole('button', { name: 'Question 1' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: /PostgreSQL/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onNextQuestion).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Anything else?')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Question 1, answered' })).toBeDisabled();
  });

  it('starts over when the tool call changes', async () => {
    function Host() {
      const [toolCallId, setToolCallId] = useState('q1');
      return (
        <>
          <button type="button" onClick={() => setToolCallId('q2')}>
            New call
          </button>
          <QuestionTool part={{ ...createPart({}), toolCallId }} />
        </>
      );
    }
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(screen.getByText('Anything else?')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'New call' }));
    expect(screen.getByText('Pick a database')).toBeInTheDocument();
  });

  it('takes the navigation, header and prompt text from labels', () => {
    render(
      <QuestionTool
        part={createPart({ showProgress: true })}
        labels={{
          steps: 'Fragen',
          header: { caption: 'Frage' },
          prompt: { skip: 'Überspringen' },
        }}
      />
    );
    expect(screen.getByRole('navigation', { name: 'Fragen' })).toBeInTheDocument();
    expect(screen.getByText('Frage')).toBeInTheDocument();
    expect(screen.getByText('Überspringen')).toBeInTheDocument();
  });
});

describe('question/QuestionTool header extras', () => {
  it('shows Needs you, the context and Later while open, and drops them once answered', async () => {
    const onLater = jest.fn();
    const { rerender } = render(
      <QuestionTool
        part={createPart({})}
        needsAttention
        context="Client dashboard"
        onLater={onLater}
      />
    );
    expect(screen.getByText('Needs you')).toBeInTheDocument();
    expect(screen.queryByText('Question')).not.toBeInTheDocument();
    expect(screen.getByText('Client dashboard')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(onLater).toHaveBeenCalledTimes(1);

    rerender(
      <QuestionTool
        part={{
          ...createPart({}),
          state: 'output-available',
          output: { answer: { kind: 'single', selectedIds: ['postgres'] } },
        }}
        needsAttention
        context="Client dashboard"
        onLater={onLater}
      />
    );
    expect(screen.queryByText('Needs you')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Later' })).not.toBeInTheDocument();
  });

  it('keeps the Question caption without the new props', () => {
    render(<QuestionTool part={createPart({})} />);
    expect(screen.getByText('Question')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Later' })).not.toBeInTheDocument();
  });

  it('takes the Needs you and Later labels from labels.header', () => {
    render(
      <QuestionTool
        part={createPart({})}
        needsAttention
        onLater={() => {}}
        labels={{ header: { needsYou: 'Braucht dich', later: 'Später' } }}
      />
    );
    expect(screen.getByText('Braucht dich')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Später' })).toBeInTheDocument();
  });
});
