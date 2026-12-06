import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { setElementWidth } from '../primitives/_testing/element-width';
import { QuestionConfig, QuestionPrompt } from './QuestionPrompt';

const SINGLE: QuestionConfig = {
  kind: 'single',
  title: 'Pick a database',
  options: [
    { id: 'postgres', label: 'PostgreSQL' },
    { id: 'sqlite', label: 'SQLite' },
  ],
};

const MULTI: QuestionConfig = {
  kind: 'multi',
  title: 'Pick environments',
  options: [
    { id: 'dev', label: 'Development' },
    { id: 'staging', label: 'Staging' },
    { id: 'prod', label: 'Production' },
  ],
  maxSelections: 2,
};

describe('question/QuestionPrompt previews and notes', () => {
  it('disables Send until an option is chosen, then submits the selection', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[SINGLE]} onSubmit={onSubmit} />);

    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: /SQLite/ }));
    expect(send).toBeEnabled();

    await userEvent.click(send);
    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'single',
      selectedIds: ['sqlite'],
      text: undefined,
    });
  });

  it('toggles options in multi mode and respects maxSelections', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[MULTI]} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /Development/ }));
    await userEvent.click(screen.getByRole('button', { name: /Staging/ }));
    await userEvent.click(screen.getByRole('button', { name: /Production/ }));
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: /Production/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'multi',
      selectedIds: ['dev', 'staging'],
      text: undefined,
    });
  });

  it('submits custom text for allowCustom questions', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[{ ...SINGLE, allowCustom: true }]} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByPlaceholderText('Type your answer'), 'MongoDB');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'single', selectedIds: [], text: 'MongoDB' });
  });

  it('submits trimmed free text and reports skip', async () => {
    const onSubmit = jest.fn();
    const onSkip = jest.fn();
    render(
      <QuestionPrompt
        questions={[{ kind: 'text', title: 'Anything else?' }]}
        onSubmit={onSubmit}
        onSkip={onSkip}
      />
    );

    await userEvent.type(screen.getByPlaceholderText('Type your answer'), '  nope  ');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'text', text: 'nope' });

    await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('reports skip through onSubmit when no onSkip handler is given', async () => {
    const onSubmit = jest.fn();
    render(
      <QuestionPrompt questions={[{ kind: 'text', title: 'Anything else?' }]} onSubmit={onSubmit} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'skip' });
  });

  it('allows submitting a multi question with minSelections 0', () => {
    render(
      <QuestionPrompt
        questions={[{ ...MULTI, minSelections: 0 }]}
        onSubmit={() => {}}
        submitLabel="Send"
      />
    );
    expect(screen.getByRole('button', { name: 'Send' })).not.toBeDisabled();
  });

  it('shows Next instead of Send when more questions follow', () => {
    render(<QuestionPrompt questions={[SINGLE, MULTI]} questionIndex={1} onSubmit={() => {}} />);
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull();
  });
});

const PREVIEW: QuestionConfig = {
  kind: 'single',
  title: 'Pick a layout',
  options: [
    { id: 'grid', label: 'Grid', preview: { kind: 'markdown', content: 'Grid preview' } },
    { id: 'list', label: 'List', preview: { kind: 'markdown', content: 'List preview' } },
  ],
};

describe('question/QuestionPrompt', () => {
  let restore: () => void = () => {};
  afterEach(() => restore());

  it('shows the preview beside the options when wide', async () => {
    restore = setElementWidth(900);
    const { container } = render(<QuestionPrompt questions={[PREVIEW]} onSubmit={() => {}} />);

    expect(await screen.findByText('Grid preview')).toBeInTheDocument();
    expect(container.querySelector('[data-wide-preview]')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /List/ }));
    expect(screen.getByText('List preview')).toBeInTheDocument();
    expect(screen.queryByText('Grid preview')).not.toBeInTheDocument();
  });

  it('shows the preview under the chosen option when narrow', async () => {
    restore = setElementWidth(360);
    const { container } = render(<QuestionPrompt questions={[PREVIEW]} onSubmit={() => {}} />);

    expect(container.querySelector('[data-wide-preview]')).toBeNull();
    expect(screen.queryByText('Grid preview')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /List/ }));
    const preview = (await screen.findByText('List preview')).closest('[data-preview]');
    expect(preview).toHaveAttribute('data-preview', 'list');
    expect(screen.getByRole('button', { name: /List/ }).nextElementSibling).toBe(preview);
  });

  it('sends notes with the answer', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[{ ...SINGLE, allowNotes: true }]} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /SQLite/ }));
    await userEvent.type(screen.getByLabelText('Add a note (optional)'), ' local only ');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'single',
      selectedIds: ['sqlite'],
      text: undefined,
      notes: 'local only',
    });
  });

  it('takes the actions and placeholders from labels', () => {
    render(
      <QuestionPrompt
        questions={[{ kind: 'text', title: 'Anything else?', allowNotes: true }]}
        onSubmit={() => {}}
        labels={{
          submit: 'Senden',
          skip: 'Überspringen',
          answerPlaceholder: 'Antwort eingeben',
          notesPlaceholder: 'Notiz',
        }}
      />
    );
    expect(screen.getByText('Senden')).toBeInTheDocument();
    expect(screen.getByText('Überspringen')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Antwort eingeben')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Notiz')).toBeInTheDocument();
  });
});

describe('question/options as boxes', () => {
  it('draws squares for a multiple choice and keeps the answer the same', async () => {
    const onSubmit = jest.fn();
    render(
      <QuestionPrompt
        questions={[
          {
            kind: 'multi',
            control: 'checkbox',
            title: 'What should the agent touch?',
            options: [
              { id: 'tests', label: 'Tests' },
              { id: 'docs', label: 'Docs' },
            ],
          },
        ]}
        onSubmit={onSubmit}
      />
    );

    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(2);

    await userEvent.click(screen.getByRole('checkbox', { name: /Tests/ }));
    await userEvent.click(screen.getByRole('checkbox', { name: /Docs/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'multi', selectedIds: ['tests', 'docs'] })
    );
  });

  it('draws circles for a single choice', () => {
    render(
      <QuestionPrompt
        questions={[
          {
            kind: 'single',
            control: 'checkbox',
            title: 'Which environment?',
            options: [
              { id: 'staging', label: 'Staging' },
              { id: 'production', label: 'Production' },
            ],
          },
        ]}
        onSubmit={() => {}}
      />
    );

    expect(screen.getAllByRole('radio')).toHaveLength(2);
  });

  it('keeps the lettered rows without the flag', () => {
    render(
      <QuestionPrompt
        questions={[
          {
            kind: 'multi',
            title: 'What should the agent touch?',
            options: [{ id: 'tests', label: 'Tests' }],
          },
        ]}
        onSubmit={() => {}}
      />
    );

    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByRole('button', { name: /Tests/ })).toBeInTheDocument();
  });
});

describe('question/QuestionPrompt keyboard and names', () => {
  const CUSTOM: QuestionConfig = {
    ...SINGLE,
    description: 'The service keeps user sessions',
    allowCustom: true,
    options: [
      { id: 'postgres', label: 'PostgreSQL', recommended: true },
      { id: 'sqlite', label: 'SQLite', description: 'One file' },
    ],
  };

  it('picks an option with its letter and moves focus to it', async () => {
    render(<QuestionPrompt questions={[CUSTOM]} onSubmit={() => {}} />);

    screen.getByRole('button', { name: /PostgreSQL/ }).focus();
    await userEvent.keyboard('b');
    const sqlite = screen.getByRole('button', { name: /SQLite/ });
    expect(sqlite).toHaveAttribute('aria-pressed', 'true');
    expect(sqlite).toHaveFocus();
    expect(sqlite).toHaveAttribute('aria-keyshortcuts', 'B');

    await userEvent.keyboard('c');
    expect(screen.getByRole('textbox', { name: 'Your own answer' })).toHaveFocus();
  });

  it('numbers the options past Z and picks none of them with a symbol key', async () => {
    const many: QuestionConfig = {
      kind: 'single',
      title: 'Pick a region',
      options: Array.from({ length: 28 }, (_, idx) => ({ id: `r${idx}`, label: `Region ${idx}` })),
    };
    render(<QuestionPrompt questions={[many]} onSubmit={() => {}} />);

    const last = screen.getByRole('button', { name: /Region 27/ });
    expect(last).toHaveTextContent('28');
    expect(last).not.toHaveAttribute('aria-keyshortcuts');
    expect(screen.getByRole('button', { name: /Region 25/ })).toHaveAttribute(
      'aria-keyshortcuts',
      'Z'
    );

    screen.getByRole('button', { name: /Region 0/ }).focus();
    await userEvent.keyboard('[[');
    expect(screen.getByRole('button', { name: /Region 26/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('moves focus through the options with the arrow keys, Home and End', async () => {
    render(<QuestionPrompt questions={[CUSTOM]} onSubmit={() => {}} />);
    const first = screen.getByRole('button', { name: /PostgreSQL/ });
    const second = screen.getByRole('button', { name: /SQLite/ });
    const custom = screen.getByRole('textbox', { name: 'Your own answer' });

    first.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(second).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(custom).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(second).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps letters typed into the custom answer as text and sends it on Enter', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[CUSTOM]} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Your own answer' }), 'ab{Enter}');
    expect(screen.getByRole('button', { name: /PostgreSQL/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'single', selectedIds: [], text: 'ab' });
  });

  it('does not send an empty custom answer on Enter', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[CUSTOM]} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Your own answer' }), '{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('sends a free-text answer with Ctrl+Enter and keeps Enter for a new line', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[{ kind: 'text', title: 'Why?' }]} onSubmit={onSubmit} />);

    const field = screen.getByRole('textbox', { name: 'Why?' });
    await userEvent.type(field, 'Because{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'text', text: 'Because' });
  });

  it('names the options by the question and shows its description and the recommended chip', () => {
    render(<QuestionPrompt questions={[CUSTOM]} onSubmit={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Pick a database' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Pick a database' })).toBeInTheDocument();
    expect(screen.getByText('The service keeps user sessions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /PostgreSQL/ })).toHaveTextContent('Recommended');
    expect(screen.getByRole('button', { name: /SQLite/ })).not.toHaveTextContent('Recommended');
    expect(screen.getByRole('button', { name: /PostgreSQL/ })).toHaveAttribute('data-recommended');
    expect(screen.getByRole('button', { name: /SQLite/ })).not.toHaveAttribute('data-recommended');
  });

  it('keeps the recommended chip beside the option until the form is narrower than a phone card', async () => {
    const restoreNarrow = setElementWidth(240);
    const narrow = render(<QuestionPrompt questions={[CUSTOM]} onSubmit={() => {}} />);
    await waitFor(() => expect(narrow.container.querySelector('[data-narrow]')).not.toBeNull());
    narrow.unmount();
    restoreNarrow();

    const restoreWide = setElementWidth(300);
    const wide = render(<QuestionPrompt questions={[CUSTOM]} onSubmit={() => {}} />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(wide.container.querySelector('[data-narrow]')).toBeNull();
    wide.unmount();
    restoreWide();
  });

  it('focuses the chosen option on mount with autoFocus, else the first control', () => {
    const { unmount } = render(
      <QuestionPrompt
        autoFocus
        questions={[CUSTOM]}
        initialAnswer={{ kind: 'single', selectedIds: ['sqlite'] }}
        onSubmit={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: /SQLite/ })).toHaveFocus();
    unmount();

    render(<QuestionPrompt autoFocus questions={[CUSTOM]} onSubmit={() => {}} />);
    expect(screen.getByRole('button', { name: /PostgreSQL/ })).toHaveFocus();
  });

  it('shows the preview of the option under the pointer', async () => {
    const withPreview: QuestionConfig = {
      ...SINGLE,
      options: [
        { id: 'postgres', label: 'PostgreSQL', preview: { kind: 'markdown', content: 'Rows' } },
        { id: 'sqlite', label: 'SQLite', preview: { kind: 'markdown', content: 'One file' } },
      ],
    };
    const restore = setElementWidth(800);
    const { container } = render(<QuestionPrompt questions={[withPreview]} onSubmit={() => {}} />);

    expect(await screen.findByText('Rows')).toBeInTheDocument();
    expect(container.querySelector('[data-preview="postgres"]')).toBeInTheDocument();
    await userEvent.hover(screen.getByRole('button', { name: /SQLite/ }));
    expect(await screen.findByText('One file')).toBeInTheDocument();
    expect(container.querySelector('[data-preview="sqlite"]')).toBeInTheDocument();
    restore();
  });
});

describe('question/QuestionPrompt tiles layout', () => {
  const TILES: QuestionConfig = {
    kind: 'single',
    title: 'Which empty state for the dashboard?',
    layout: 'tiles',
    options: [
      { id: 'illustration', label: 'Illustration', image: '/illustration.png' },
      { id: 'checklist', label: 'Setup checklist', recommended: true, media: <span>chart</span> },
      { id: 'sample', label: 'Sample data' },
    ],
    allowCustom: true,
  };

  it('numbers the tiles, shows the picture and picks a tile with its number key', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[TILES]} onSubmit={onSubmit} />);
    const group = screen.getByRole('group', { name: 'Which empty state for the dashboard?' });
    expect(group).toHaveAttribute('data-layout', 'tiles');
    const sample = screen.getByRole('button', { name: /Sample data/ });
    expect(sample).toHaveAttribute('aria-keyshortcuts', '3');
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(group.querySelector('img')).toHaveAttribute('src', '/illustration.png');
    expect(screen.getByText('chart')).toBeInTheDocument();
    expect(screen.getByText('Recommended')).toBeInTheDocument();

    screen.getByRole('button', { name: /Illustration/ }).focus();
    await userEvent.keyboard('3');
    expect(sample).toHaveAttribute('aria-pressed', 'true');
    expect(sample).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: /Setup checklist/ })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'single', selectedIds: ['sample'] });
  });

  it('tells the tile grid how many options share the row, and only in the tiles layout', () => {
    const { unmount } = render(<QuestionPrompt questions={[TILES]} onSubmit={jest.fn()} />);
    const tiles = screen.getByRole('group', { name: 'Which empty state for the dashboard?' });
    expect(tiles.style.getPropertyValue('--question-tiles-count')).toBe('3');
    unmount();

    render(<QuestionPrompt questions={[SINGLE]} onSubmit={jest.fn()} />);
    const list = screen.getByRole('group', { name: 'Pick a database' });
    expect(list.style.getPropertyValue('--question-tiles-count')).toBe('');
  });

  it('keeps letter keys in the list layout and takes numbers when optionKeys asks', async () => {
    render(
      <QuestionPrompt questions={[{ ...SINGLE, optionKeys: 'numbers' }]} onSubmit={jest.fn()} />
    );
    const sqlite = screen.getByRole('button', { name: /SQLite/ });
    expect(sqlite).toHaveAttribute('aria-keyshortcuts', '2');
    screen.getByRole('button', { name: /PostgreSQL/ }).focus();
    await userEvent.keyboard('b');
    expect(sqlite).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard('2');
    expect(sqlite).toHaveAttribute('aria-pressed', 'true');
  });

  it('sends a single answer on pick with submitOnSelect and hides the send button', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[{ ...TILES, submitOnSelect: true }]} onSubmit={onSubmit} />);
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Setup checklist/ }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'single', selectedIds: ['checklist'] });
  });

  it('brings the send button back for a typed answer with submitOnSelect', async () => {
    const onSubmit = jest.fn();
    render(<QuestionPrompt questions={[{ ...TILES, submitOnSelect: true }]} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Your own answer' }), 'Video');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledWith({ kind: 'single', selectedIds: [], text: 'Video' });
  });
});
