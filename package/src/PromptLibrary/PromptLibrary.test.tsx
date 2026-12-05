import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { PromptLibrary } from './PromptLibrary';
import { PROMPT_TEMPLATES } from './fixtures';

function options() {
  return within(screen.getByRole('listbox', { name: 'Templates' })).getAllByRole('option');
}

function useButton() {
  return screen.getByRole('button', { name: 'Use prompt' });
}

describe('PromptLibrary', () => {
  it('lists the templates with their categories and opens the first one', () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    expect(screen.getByRole('region', { name: 'Prompts' })).toHaveTextContent('Prompts4');
    expect(options()).toHaveLength(4);
    expect(options()[0]).toHaveAttribute('aria-selected', 'true');
    expect(options()[0]).toHaveTextContent('Summarize a meetingNotes');
    expect(options()[0]).toHaveAttribute('tabindex', '0');
    expect(options()[1]).toHaveAttribute('tabindex', '-1');
    const panel = screen.getByRole('group', { name: 'Summarize a meeting' });
    expect(panel).toHaveTextContent('1 of 3 filled');
    expect(screen.getByRole('textbox', { name: 'length – How long it may be' })).toHaveValue(
      '150 words'
    );
    expect(screen.getByRole('group', { name: 'Preview' })).toHaveTextContent(
      'Summarize the meeting below for {audience} in under 150 words.'
    );
  });

  it('assembles the prompt as variables are typed and uses it once all are filled', async () => {
    const onUse = jest.fn();
    render(<PromptLibrary templates={PROMPT_TEMPLATES} onUse={onUse} />);
    expect(useButton()).toHaveAttribute('aria-disabled', 'true');
    expect(useButton()).toHaveAccessibleDescription('Fill 2 more variables to use the prompt');

    await userEvent.click(useButton());
    expect(onUse).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'audience – Who reads the summary' })).toHaveFocus();

    await userEvent.keyboard('the team');
    expect(screen.getByRole('group', { name: 'Summarize a meeting' })).toHaveTextContent(
      '2 of 3 filled'
    );
    await userEvent.type(screen.getByRole('textbox', { name: /^topic/ }), 'pricing');
    expect(useButton()).toHaveAttribute('aria-disabled', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('All variables filled');

    await userEvent.click(useButton());
    expect(onUse).toHaveBeenCalledWith(
      'Summarize the meeting below for the team in under 150 words. Lead with the decisions, then list open questions about pricing.',
      PROMPT_TEMPLATES[0],
      { audience: 'the team', length: '150 words', topic: 'pricing' }
    );
    expect(screen.getByRole('status')).toHaveTextContent('Used Summarize a meeting');
  });

  it('jumps to the next empty field on Enter and uses the prompt when none is left', async () => {
    const onUse = jest.fn();
    render(<PromptLibrary templates={PROMPT_TEMPLATES} defaultValue="release" onUse={onUse} />);
    await userEvent.type(screen.getByRole('textbox', { name: /^product/ }), 'Atlas{Enter}');
    expect(screen.getByRole('textbox', { name: /^version/ })).toHaveFocus();
    await userEvent.keyboard('2.4{Enter}');
    expect(screen.getByRole('textbox', { name: /^audience/ })).toHaveFocus();
    await userEvent.keyboard('developers{Enter}');
    expect(onUse).toHaveBeenCalledWith(
      'Write release notes for Atlas 2.4 for developers. Keep the tone friendly.',
      PROMPT_TEMPLATES[1],
      { product: 'Atlas', version: '2.4', audience: 'developers', tone: 'friendly' }
    );
  });

  it('shows the focused variable and its description in the footer', async () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    const footer = screen.getByRole('button', { name: 'Copy' }).parentElement as HTMLElement;
    expect(footer).toHaveTextContent('~32 tokens');
    await userEvent.click(screen.getByRole('textbox', { name: /^topic/ }));
    expect(footer).toHaveTextContent('topic · What the open questions are about');
  });

  it('moves through the list with the arrow keys, Home and End', async () => {
    const onChange = jest.fn();
    render(<PromptLibrary templates={PROMPT_TEMPLATES} onChange={onChange} />);
    options()[0].focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(options()[1]).toHaveFocus();
    expect(options()[1]).toHaveAttribute('aria-selected', 'true');
    expect(onChange).toHaveBeenLastCalledWith('release');
    expect(screen.getByRole('group', { name: 'Write release notes' })).toBeInTheDocument();
    await userEvent.keyboard('{End}');
    expect(options()[3]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(options()[3]).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowUp}');
    expect(options()[0]).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('summary');
  });

  it('keeps typed values per template while switching', async () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    await userEvent.type(screen.getByRole('textbox', { name: /^audience/ }), 'sales');
    await userEvent.click(options()[1]);
    expect(screen.getByRole('textbox', { name: /^audience/ })).toHaveValue('');
    await userEvent.click(options()[0]);
    expect(screen.getByRole('textbox', { name: /^audience/ })).toHaveValue('sales');
  });

  it('works controlled', async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>('error');
      const [values, setValues] = useState({ error: { error: 'TypeError' } });
      return (
        <>
          <PromptLibrary
            templates={PROMPT_TEMPLATES}
            value={value}
            onChange={setValue}
            values={values}
            onValuesChange={setValues as never}
          />
          <output data-testid="state">{`${value} ${JSON.stringify(values)}`}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(options()[2]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('textbox', { name: 'error' })).toHaveValue('TypeError');
    expect(useButton()).toHaveAttribute('aria-disabled', 'false');
    await userEvent.type(screen.getByRole('textbox', { name: 'error' }), '!');
    expect(screen.getByTestId('state')).toHaveTextContent('error {"error":{"error":"TypeError!"}}');
    await userEvent.click(options()[3]);
    expect(screen.getByTestId('state')).toHaveTextContent('standup');
  });

  it('ignores a controlled value that the parent does not change', async () => {
    const onChange = jest.fn();
    render(<PromptLibrary templates={PROMPT_TEMPLATES} value="summary" onChange={onChange} />);
    await userEvent.click(options()[1]);
    expect(onChange).toHaveBeenCalledWith('release');
    expect(options()[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('is ready at once for a template without variables', () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} defaultValue="standup" />);
    expect(useButton()).toHaveAttribute('aria-disabled', 'false');
    expect(screen.getByRole('group', { name: 'Daily standup' })).not.toHaveTextContent('filled');
  });

  it('shows a repeated variable as one field', () => {
    render(
      <PromptLibrary
        templates={[{ id: 'a', title: 'Twice', body: 'Hi {name}, bye {name}.' }]}
        defaultValues={{ a: { name: 'Ana' } }}
      />
    );
    expect(screen.getAllByRole('textbox', { name: 'name' })).toHaveLength(1);
    expect(screen.getByRole('group', { name: 'Twice' })).toHaveTextContent('bye Ana.');
  });

  it('filters by search, moves into the list with ArrowDown and clears with Escape', async () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    const search = screen.getByRole('searchbox', { name: 'Search templates' });
    await userEvent.type(search, 'release');
    expect(options()).toHaveLength(1);
    expect(options()[0]).toHaveAttribute('tabindex', '0');
    await userEvent.keyboard('{ArrowDown}');
    expect(options()[0]).toHaveFocus();
    expect(options()[0]).toHaveAttribute('aria-selected', 'true');
    search.focus();
    await userEvent.keyboard('{Escape}');
    expect(search).toHaveValue('');
    expect(options()).toHaveLength(4);
  });

  it('says when the search finds nothing and clears it', async () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    await userEvent.type(screen.getByRole('searchbox'), 'invoice');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByText('invoice', { selector: 'strong' }).parentElement).toHaveTextContent(
      'No templates match "invoice"'
    );
    expect(screen.getByRole('group', { name: 'Summarize a meeting' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(options()).toHaveLength(4);
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('keeps a translated no-match text whole when it does not repeat the query', async () => {
    render(
      <PromptLibrary templates={PROMPT_TEMPLATES} labels={{ noMatches: () => 'Nothing found' }} />
    );
    await userEvent.type(screen.getByRole('searchbox'), 'invoice');
    expect(screen.getByText('Nothing found')).toBeInTheDocument();
  });

  it('hides the search when it is not searchable', () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} searchable={false} />);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('copies the prompt and says so', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const onCopy = jest.fn();
    render(<PromptLibrary templates={PROMPT_TEMPLATES} defaultValue="standup" onCopy={onCopy} />);
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await act(async () => {});
    expect(writeText).toHaveBeenCalledWith('Turn my notes into a standup update.');
    expect(onCopy).toHaveBeenCalledWith('Turn my notes into a standup update.');
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard');
  });

  it('counts tokens with the given function', () => {
    render(
      <PromptLibrary templates={PROMPT_TEMPLATES} defaultValue="standup" countTokens={() => 1} />
    );
    expect(screen.getByText('~1 token')).toBeInTheDocument();
  });

  it('shows placeholders while loading', () => {
    render(<PromptLibrary templates={[]} loading />);
    expect(screen.getByRole('list', { name: 'Loading the prompts' })).toHaveAttribute('aria-busy');
    expect(screen.getByRole('button', { name: 'Copy' })).toBeDisabled();
    expect(useButton()).toHaveAttribute('aria-disabled', 'true');
  });

  it('shows an empty library', () => {
    render(<PromptLibrary templates={[]} />);
    expect(screen.getByText('No saved prompts')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Use prompt' })).not.toBeInTheDocument();
  });

  it('shows an error with Retry', async () => {
    const onRetry = jest.fn();
    render(<PromptLibrary templates={PROMPT_TEMPLATES} error="Could not load" onRetry={onRetry} />);
    expect(screen.getByText('Could not load')).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('translates Retry through its labels', () => {
    render(
      <PromptLibrary
        templates={PROMPT_TEMPLATES}
        error="Could not load"
        onRetry={() => {}}
        labels={{ retry: 'Try again' }}
      />
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('focuses a field when its padding is pressed', () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    const field = screen.getByRole('textbox', { name: /audience/ });
    fireEvent.mouseDown(field.closest('span') as HTMLElement);
    expect(field).toHaveFocus();
  });

  it('puts the tag and the count after the template title', () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    const head = screen.getByRole('group', { name: 'Summarize a meeting' }).firstElementChild!;
    expect(head.children).toHaveLength(2);
    expect(head.lastElementChild).toHaveTextContent(/Notes.*of 3 filled/);
  });

  it('marks an explicit tone and colours the other categories by order', () => {
    render(<PromptLibrary templates={PROMPT_TEMPLATES} />);
    const debug = within(options()[2]).getByText('Debug');
    const notes = within(options()[0]).getByText('Notes');
    expect(debug.closest('[data-explicit]')).not.toBeNull();
    expect(notes.closest('[data-explicit]')).toBeNull();
    expect(notes.closest('[style]')?.getAttribute('style')).toContain('--mantine-color-blue-9');
  });

  it('takes its labels', () => {
    render(
      <PromptLibrary
        templates={PROMPT_TEMPLATES}
        labels={{ title: 'Saved', use: 'Insert', filled: (filled, total) => `${filled}/${total}` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Saved' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Insert' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Summarize a meeting' })).toHaveTextContent('1/3');
  });
});
