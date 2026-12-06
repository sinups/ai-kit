import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { IconPin } from '@tabler/icons-react';
import { MessageActionButton } from './MessageActionButton';
import { MessageActions } from '../MessageActions/MessageActions';

describe('message-actions/MessageActionButton', () => {
  it('sits in the toolbar after the built-in actions and is reached from the keyboard', async () => {
    const onPin = jest.fn();
    render(
      <MessageActions
        messageRole="assistant"
        text="Answer"
        visibility="hover"
        actions={<MessageActionButton label="Pin" icon={<IconPin size={16} />} onClick={onPin} />}
      />
    );
    const toolbar = screen.getByRole('toolbar');
    const buttons = Array.from(toolbar.querySelectorAll('button'));
    expect(buttons.at(-1)).toHaveAccessibleName('Pin');

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Pin' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onPin).toHaveBeenCalledTimes(1);
  });

  it('reports a pressed toggle and a disabled action', () => {
    render(
      <>
        <MessageActionButton label="Saved" icon={<IconPin size={16} />} active />
        <MessageActionButton label="Share" icon={<IconPin size={16} />} disabled />
      </>
    );
    expect(screen.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Share' })).toBeDisabled();
  });

  it('keeps the outline icon alone without solidIcon and pairs it with the solid one when given', () => {
    render(
      <>
        <MessageActionButton label="Pin" icon={<svg data-testid="pin-line" />} />
        <MessageActionButton
          label="Copy"
          icon={<svg data-testid="copy-line" />}
          solidIcon={<svg data-testid="copy-solid" />}
        />
      </>
    );
    const pin = screen.getByRole('button', { name: 'Pin' });
    expect(pin.querySelectorAll('svg')).toHaveLength(1);
    const line = screen.getByTestId('copy-line').parentElement!;
    const solid = screen.getByTestId('copy-solid').parentElement!;
    expect(line).not.toBe(solid);
    expect(line.parentElement).toBe(solid.parentElement);
    expect(screen.getByRole('button', { name: 'Copy' })).toContainElement(solid);
  });

  it('gives every built-in action a solid twin for the Modern look', () => {
    render(
      <MessageActions
        messageRole="assistant"
        text="Answer"
        visibility="always"
        onRetry={jest.fn()}
        onFeedback={jest.fn()}
        onBranch={jest.fn()}
      />
    );
    for (const name of ['Copy', 'Retry', 'Good response', 'Bad response', 'Branch from here']) {
      const button = screen.getByRole('button', { name });
      expect(button.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2);
    }
  });
});
