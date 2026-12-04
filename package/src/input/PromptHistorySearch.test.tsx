import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DEFAULT_PROMPT_HISTORY_SEARCH_LABELS, PromptHistorySearch } from './PromptHistorySearch';

const LONG = 'a'.repeat(200);
const HISTORY = [
  'Explain the upload client',
  'Summarize the changes\nin this branch\nplease',
  '   ',
  LONG,
  'Explain the upload client',
];

function renderSearch(props: Partial<React.ComponentProps<typeof PromptHistorySearch>> = {}) {
  const onSelect = jest.fn();
  const onClose = jest.fn();
  render(
    <PromptHistorySearch
      opened
      onClose={onClose}
      history={HISTORY}
      onSelect={onSelect}
      {...props}
    />
  );
  return { onSelect, onClose };
}

describe('input/PromptHistorySearch', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('is a dialog named after the prompt history, not the command palette', async () => {
    renderSearch();
    expect(await screen.findByRole('dialog', { name: 'Prompt history' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Command palette' })).not.toBeInTheDocument();
  });

  it('lists unique prompts newest first, cuts long first lines and counts lines', async () => {
    renderSearch();
    await screen.findByRole('combobox', { name: 'Find a previous prompt' });
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent('Explain the upload client');
    expect(options[1]).toHaveTextContent(`${'a'.repeat(160)}…`);
    expect(options[2]).toHaveTextContent('Summarize the changes');
    expect(options[2]).toHaveTextContent('3 lines');
  });

  it('picks the full prompt with the keyboard and closes', async () => {
    const { onSelect, onClose } = renderSearch();
    const input = await screen.findByRole('combobox', { name: 'Find a previous prompt' });
    await userEvent.type(input, 'branch');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.type(input, '{Enter}');
    expect(onSelect).toHaveBeenCalledWith(HISTORY[1]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('says no prompt matches the query', async () => {
    renderSearch();
    const input = await screen.findByRole('combobox', { name: 'Find a previous prompt' });
    await userEvent.type(input, 'zzqx');
    expect(screen.getByRole('status')).toHaveTextContent('No matching prompts');
  });

  it('says there is no history yet instead of no match', async () => {
    renderSearch({ history: [] });
    await screen.findByRole('combobox', { name: 'Find a previous prompt' });
    expect(screen.getByRole('status')).toHaveTextContent(
      DEFAULT_PROMPT_HISTORY_SEARCH_LABELS.noHistory
    );
    expect(screen.queryByText('No matching prompts')).not.toBeInTheDocument();
  });

  it('closes on Escape and takes label overrides', async () => {
    const { onClose } = renderSearch({ labels: { title: 'История', search: 'Найти' } });
    expect(await screen.findByRole('dialog', { name: 'История' })).toBeInTheDocument();
    const input = screen.getByRole('combobox', { name: 'Найти' });
    await userEvent.type(input, '{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
