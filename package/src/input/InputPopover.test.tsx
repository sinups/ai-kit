import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, waitFor } from '@testing-library/react';
import { Modal, Textarea } from '@mantine/core';
import { InputPopover } from './InputPopover';
import { ModelPicker } from './ModelPicker';
import { ModeSelector } from './ModeSelector';

const modes = [
  { id: 'agent', label: 'Agent' },
  { id: 'plan', label: 'Plan' },
];

const models = [
  { id: 'deepseek-v3', name: 'DeepSeek', version: 'V3' },
  { id: 'qwen-2.5-coder-32b', name: 'Qwen 2.5 Coder', version: '32B' },
];

describe('input/InputPopover', () => {
  it.each([
    [
      'ModeSelector',
      () => <ModeSelector modes={modes} defaultValue="agent" />,
      'Select mode: Agent',
    ],
    [
      'ModelPicker',
      () => <ModelPicker models={models} defaultValue="deepseek-v3" />,
      'Select model: DeepSeek V3',
    ],
  ])('%s closes on Escape and gives the focus back to its trigger', async (_, picker, name) => {
    render(picker());
    const trigger = screen.getByRole('button', { name });

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    );

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it.each([
    [
      'ModeSelector',
      () => <ModeSelector modes={modes} defaultValue="agent" />,
      'Select mode: Agent',
    ],
    [
      'ModelPicker',
      () => <ModelPicker models={models} defaultValue="deepseek-v3" />,
      'Select model: DeepSeek V3',
    ],
  ])('%s closes on a click outside of it', async (_, picker, name) => {
    render(
      <>
        <p>Transcript</p>
        {picker()}
      </>
    );
    const trigger = screen.getByRole('button', { name });

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(screen.getByText('Transcript'));
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  });

  it('closes only the picker when it sits in a modal', async () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Settings">
        <ModeSelector modes={modes} defaultValue="agent" />
      </Modal>
    );
    const trigger = screen.getByRole('button', { name: 'Select mode: Agent' });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(trigger);
    screen.getByRole('button', { name: /Plan/ }).focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps the picker open on Escape pressed in the text field', async () => {
    render(
      <>
        <Textarea aria-label="Message" />
        <ModeSelector modes={modes} defaultValue="agent" />
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Select mode: Agent' });
    await userEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Message' }), { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens on an arrow key, moves the focus inside and walks the marked rows in a loop', async () => {
    render(
      <InputPopover trigger={<button type="button">Sort</button>}>
        <button type="button" data-popover-item>
          Newest
        </button>
        <button type="button" data-popover-item disabled>
          Oldest
        </button>
        <button type="button" data-popover-item>
          Largest
        </button>
        <input aria-label="Filter" />
      </InputPopover>
    );
    const trigger = screen.getByRole('button', { name: 'Sort' });
    trigger.focus();

    await userEvent.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const newest = await screen.findByRole('button', { name: 'Newest' });
    await waitFor(() => expect(newest).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Largest' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(newest).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: 'Largest' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(newest).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Largest' })).toHaveFocus();

    const filter = screen.getByRole('textbox', { name: 'Filter' });
    filter.focus();
    await userEvent.keyboard('{Home}');
    expect(filter).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('keeps Tab inside the open panel', async () => {
    render(
      <>
        <InputPopover trigger={<button type="button">Sort</button>}>
          <button type="button">Newest</button>
          <button type="button">Largest</button>
        </InputPopover>
        <button type="button">After</button>
      </>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Sort' }));
    const newest = await screen.findByRole('button', { name: 'Newest' });
    await waitFor(() => expect(newest).toHaveFocus());

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Largest' })).toHaveFocus();
    await userEvent.tab();
    expect(newest).toHaveFocus();
  });
});
