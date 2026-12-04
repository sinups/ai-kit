import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { AddPermissionRuleWizard } from './AddPermissionRuleWizard';

describe('permissions/AddPermissionRuleWizard', () => {
  jest.setTimeout(60_000);

  it('creates a rule through behavior, rule, scope and review', async () => {
    const onSubmit = jest.fn();
    const onClose = jest.fn();
    render(
      <AddPermissionRuleWizard
        opened
        onClose={onClose}
        onSubmit={onSubmit}
        createId={() => 'new-rule'}
      />
    );

    await userEvent.click(await screen.findByRole('radio', { name: /Ask/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Enter a rule/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Bash(npm run test:*)' }));
    expect(screen.getByRole('textbox', { name: 'Rule' })).toHaveValue('Bash(npm run test:*)');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    await userEvent.click(screen.getByRole('radio', { name: /Project/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      screen.getByText('Ask before Bash commands starting with npm run test')
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add rule' }));

    expect(onSubmit).toHaveBeenCalledWith({
      id: 'new-rule',
      behavior: 'ask',
      toolName: 'Bash',
      specifier: 'npm run test:*',
      scope: 'project',
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('warns about broad allow rules and keeps the id when editing', async () => {
    const onSubmit = jest.fn();
    render(
      <AddPermissionRuleWizard
        opened
        onClose={jest.fn()}
        onSubmit={onSubmit}
        initialRule={{ id: 'r1', behavior: 'allow', toolName: 'Bash', scope: 'user' }}
      />
    );

    expect(await screen.findByText('Edit permission rule')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('textbox', { name: 'Rule' })).toHaveValue('Bash');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText(/allows every Bash call/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save rule' }));
    expect(onSubmit).toHaveBeenCalledWith({
      id: 'r1',
      behavior: 'allow',
      toolName: 'Bash',
      scope: 'user',
    });
  });

  it('preselects the first offered scope when the default scope is not offered', async () => {
    const onSubmit = jest.fn();
    render(
      <AddPermissionRuleWizard
        opened
        onClose={jest.fn()}
        onSubmit={onSubmit}
        scopes={['project', 'user']}
        createId={() => 'r2'}
        initialRule={{ behavior: 'deny', toolName: 'Read', specifier: '.env*' }}
      />
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('radio', { name: /Project/ })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add rule' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ id: 'r2', scope: 'project' }));
  });

  it('heads every step and keeps the behavior color on the selected radio unless a token overrides it', async () => {
    render(
      <AddPermissionRuleWizard
        opened
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        labels={{ behaviorHeading: 'Pick a behavior' }}
      />
    );

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Pick a behavior' })
    ).toBeInTheDocument();
    const indicator = screen
      .getByRole('radio', { name: /Allow/ })
      .querySelector('.mantine-RadioIndicator-indicator') as HTMLElement;
    expect(indicator.getAttribute('style')).toContain(
      '--radio-color: var(--ae-permission-rule-wizard-indicator-color, var(--mantine-color-green-filled))'
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      screen.getByRole('heading', { level: 3, name: 'Which calls does it match?' })
    ).toBeInTheDocument();
  });
});
