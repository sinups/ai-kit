import React from 'react';
import { within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { AGENT_MODELS, AGENTS } from '../fixtures';
import { AgentList } from './AgentList';

describe('agents/AgentList', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('groups agents by source and shows the model', () => {
    render(<AgentList agents={AGENTS} models={AGENT_MODELS} />);

    const groupLabels = screen
      .getAllByRole('group')
      .map(
        (group) => document.getElementById(group.getAttribute('aria-labelledby') ?? '')?.textContent
      );
    expect(groupLabels).toEqual(['Project', 'User', 'Plugin', 'Built-in']);
    const reviewer = screen.getByRole('option', { name: /Code reviewer/ });
    const model = within(reviewer).getAllByText('Qwen 2.5 Coder 32B');
    expect(model.map((node) => node.className)).toEqual([
      expect.stringContaining('inlineMeta'),
      expect.stringContaining('columnMeta'),
    ]);
    expect(screen.getAllByRole('img', { name: 'Read-only' })).toHaveLength(2);
  });

  it('gives an agent without a description a model-only second line and a model column', () => {
    render(<AgentList agents={[{ ...AGENTS[0], description: '' }]} models={AGENT_MODELS} />);

    const model = screen.getAllByText('Qwen 2.5 Coder 32B');
    expect(model.map((node) => node.className)).toEqual([
      expect.stringContaining('modelLine'),
      expect.stringContaining('columnMeta'),
    ]);
    expect(document.querySelector('[class*="separator"]')).toBeNull();
  });

  it('separates the inline model from the description with a hidden mark', () => {
    render(<AgentList agents={[AGENTS[0]]} models={AGENT_MODELS} />);

    const separator = document.querySelector('[class*="separator"]');
    expect(separator).toHaveAttribute('aria-hidden', 'true');
    expect(separator?.textContent).toBe('');
  });

  it('selects an agent and filters with search', async () => {
    const onSelect = jest.fn();
    render(<AgentList agents={AGENTS} onSelect={onSelect} />);

    await userEvent.click(screen.getByText('Test runner'));
    expect(onSelect).toHaveBeenCalledWith(AGENTS[1]);

    await userEvent.type(screen.getByRole('textbox', { name: 'Search agents' }), 'docs');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByText('Docs writer')).toBeInTheDocument();

    await userEvent.clear(screen.getByRole('textbox', { name: 'Search agents' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Search agents' }), 'nothing-here');
    expect(screen.getByText('No agents match the search', { selector: 'p' })).toBeInTheDocument();
  });

  it('filters agents by source', async () => {
    render(<AgentList agents={AGENTS} />);

    await userEvent.click(screen.getByRole('combobox', { name: 'Source' }));
    await userEvent.click(await screen.findByRole('option', { name: 'User (1)' }));
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option', { name: /Docs writer/ })).toBeInTheDocument();
  });

  it('hides search and source filter when turned off', () => {
    render(<AgentList agents={AGENTS} withSearch={false} withSourceFilter={false} />);

    expect(screen.queryByRole('textbox', { name: 'Search agents' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Source' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(AGENTS.length);
  });

  it('hides the source filter when all agents share one source', () => {
    render(<AgentList agents={AGENTS.filter((agent) => agent.source === 'project')} />);

    expect(screen.queryByRole('combobox', { name: 'Source' })).not.toBeInTheDocument();
  });

  it('disables edit and delete for read-only agents', async () => {
    const onEdit = jest.fn();
    const onDuplicate = jest.fn();
    const onDelete = jest.fn();
    render(
      <AgentList agents={AGENTS} onEdit={onEdit} onDuplicate={onDuplicate} onDelete={onDelete} />
    );

    const builtin = screen.getByRole('option', { name: /General purpose/ });
    await userEvent.click(within(builtin).getByRole('button', { name: /^Agent actions/ }));
    expect(await screen.findByRole('menuitem', { name: 'Edit' })).toBeDisabled();
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toBeDisabled();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Duplicate' }));
    expect(onDuplicate).toHaveBeenCalledWith(AGENTS[4]);

    const reviewer = screen.getByRole('option', { name: /Code reviewer/ });
    await userEvent.click(within(reviewer).getByRole('button', { name: /^Agent actions/ }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(AGENTS[0]);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('renders loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const onCreate = jest.fn();
    const { rerender } = render(<AgentList agents={[]} loading />);
    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<AgentList agents={[]} error="Could not load agents" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<AgentList agents={[]} onCreate={onCreate} />);
    expect(screen.getByText('No agents yet')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'New agent' })[0]);
    expect(onCreate).toHaveBeenCalled();
  });

  it('keeps search, filter and the toolbar button away while there are no agents', () => {
    const { rerender } = render(<AgentList agents={[]} onCreate={() => {}} />);
    expect(screen.queryByRole('textbox', { name: 'Search agents' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'New agent' })).toHaveLength(1);

    rerender(<AgentList agents={[]} onCreate={() => {}} loading />);
    expect(screen.queryByRole('textbox', { name: 'Search agents' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New agent' })).not.toBeInTheDocument();

    rerender(<AgentList agents={AGENTS} onCreate={() => {}} />);
    expect(screen.getByRole('textbox', { name: 'Search agents' })).toBeInTheDocument();
    const create = screen.getByRole('button', { name: 'New agent' });
    expect(create).toHaveAttribute('data-variant', 'light');
    expect(create).toHaveAttribute('data-part', 'create');
  });

  it('publishes stable action names on the menu items', async () => {
    render(
      <AgentList
        agents={[AGENTS[0]]}
        onEdit={() => {}}
        onDuplicate={() => {}}
        onDelete={() => {}}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Agent actions/ }));
    const items = await screen.findAllByRole('menuitem');
    expect(items.map((item) => item.getAttribute('data-action'))).toEqual([
      'edit',
      'duplicate',
      'delete',
    ]);
  });

  it('adds host attributes to every row with getRowProps', () => {
    render(
      <AgentList agents={AGENTS} getRowProps={(agent) => ({ 'data-cy': `agent-${agent.id}` })} />
    );
    const row = document.querySelector(`[data-cy="agent-${AGENTS[0].id}"]`);
    expect(row).toHaveAttribute('data-part', 'row');
    expect(document.querySelectorAll('[data-cy^="agent-"]')).toHaveLength(AGENTS.length);
  });
});
