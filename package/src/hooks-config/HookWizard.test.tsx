import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { validateAiKitLook } from '../theme/ai-kit-look';
import { HookWizard } from './HookWizard';

const user = userEvent.setup({ delay: null });

const next = () => user.click(screen.getByRole('button', { name: 'Next' }));

describe('hooks-config/HookWizard', () => {
  it('creates a tool hook step by step', async () => {
    const onSubmit = jest.fn();
    const onClose = jest.fn();
    render(<HookWizard opened onClose={onClose} onSubmit={onSubmit} createId={() => 'new-hook'} />);

    expect(await screen.findByText('Add hook', { selector: 'h2' })).toBeInTheDocument();
    await next();
    expect(screen.getByText('Choose an event')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /Before tool use/ }));
    await next();
    await user.type(screen.getByRole('combobox', { name: 'Tool matcher' }), 'Bash');
    await next();

    await next();
    expect(screen.getByText('Enter a command')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Command' }), './check.sh');
    await next();

    await user.click(screen.getByRole('radio', { name: /Local/ }));
    await next();
    expect(screen.getByText(/"tool_name": "Bash"/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add hook' }));
    expect(onSubmit).toHaveBeenCalledWith({
      id: 'new-hook',
      event: 'PreToolUse',
      matcher: 'Bash',
      type: 'command',
      command: './check.sh',
      scope: 'local',
      enabled: true,
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('edits a hook without a matcher step and keeps the wizard open on failure', async () => {
    const onSubmit = jest.fn(() => Promise.reject(new Error('Settings file is read-only')));
    const onClose = jest.fn();
    render(
      <HookWizard
        opened
        onClose={onClose}
        onSubmit={onSubmit}
        initialHook={{
          id: 'stop',
          event: 'Stop',
          type: 'prompt',
          prompt: 'Are tests green?',
          scope: 'user',
        }}
      />
    );

    expect(await screen.findByText('Edit hook', { selector: 'h2' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Agent stopped/ })).toBeChecked();
    expect(screen.queryByText('Matcher')).not.toBeInTheDocument();

    await next();
    expect(screen.getByRole('textbox', { name: 'Prompt' })).toHaveValue('Are tests green?');
    await next();
    await next();
    await user.click(screen.getByRole('button', { name: 'Save hook' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'stop', event: 'Stop', prompt: 'Are tests green?' })
    );
    expect(await screen.findByText('Settings file is read-only')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('heads every step with overridable texts', async () => {
    render(
      <HookWizard
        opened
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        labels={{ eventHeading: 'Pick an event' }}
      />
    );

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Pick an event' })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /Session start/ }));
    await next();
    expect(
      screen.getByRole('heading', { level: 3, name: 'What should it do?' })
    ).toBeInTheDocument();
  });
  it('names every step with a heading and returns to a step from the review', async () => {
    render(
      <HookWizard
        opened
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        initialHook={{ event: 'Stop', type: 'command', command: './check.sh', scope: 'user' }}
      />
    );

    expect(
      await screen.findByRole('heading', { name: 'When should the hook run?' })
    ).toBeInTheDocument();
    await next();
    expect(screen.getByRole('heading', { name: 'What should it do?' })).toBeInTheDocument();
    await next();
    await next();

    expect(screen.getByRole('heading', { name: 'Check the hook' })).toBeInTheDocument();
    expect(screen.getByText('./check.sh').closest('pre')).toHaveAttribute('data-block');
    await user.click(screen.getByRole('button', { name: 'Edit: Command' }));
    expect(screen.getByRole('textbox', { name: 'Command' })).toHaveValue('./check.sh');
  });
  it('still accepts looks that set the review tokens of the earlier table', () => {
    const names = [
      'intro-display',
      'review-radius',
      'review-shadow',
      'review-label-width',
      'review-cell-padding',
      'review-label-bg',
      'review-label-weight',
      'code-padding',
      'code-bg',
    ];
    const result = validateAiKitLook({
      name: 'old-review',
      extends: 'modern',
      tokens: {
        variables: Object.fromEntries(names.map((name) => [`hook-wizard-${name}`, 'initial'])),
      },
    });
    expect(result.issues).toEqual([]);
  });
});
