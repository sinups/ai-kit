import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { validateAiKitLook } from '../theme/ai-kit-look';
import { AddPermissionRuleWizard } from './AddPermissionRuleWizard';

const user = userEvent.setup({ delay: null });

describe('permissions/AddPermissionRuleWizard', () => {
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

    await user.click(await screen.findByRole('radio', { name: /Ask/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Enter a rule/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bash(npm run test:*)' }));
    expect(screen.getByRole('textbox', { name: 'Rule' })).toHaveValue('Bash(npm run test:*)');
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await user.click(screen.getByRole('radio', { name: /Project/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      screen.getByText('Ask before Bash commands starting with npm run test')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add rule' }));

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
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('textbox', { name: 'Rule' })).toHaveValue('Bash');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText(/allows every Bash call/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save rule' }));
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

    await user.click(await screen.findByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('radio', { name: /Project/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Add rule' }));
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

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(
      screen.getByRole('heading', { level: 3, name: 'Which calls does it match?' })
    ).toBeInTheDocument();
  });
  it('names every step with a heading and returns to a step from the review', async () => {
    render(<AddPermissionRuleWizard opened onClose={jest.fn()} onSubmit={jest.fn()} />);

    expect(await screen.findByRole('heading', { name: 'What should happen?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Which calls does it match?' })).toHaveFocus()
    );
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bash(npm run test:*)' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('heading', { name: 'Check the rule' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit: Effect' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Edit: Scope' }));
    expect(screen.getByRole('heading', { name: 'Where should it apply?' })).toBeInTheDocument();
  });
  it('still accepts looks that set the review tokens of the earlier table', () => {
    const variables = Object.fromEntries(
      [
        'intro-display',
        'review-radius',
        'review-shadow',
        'review-border-style',
        'review-label-width',
        'review-cell-padding',
        'review-label-bg',
        'review-label-weight',
      ].map((name) => [`permission-rule-wizard-${name}`, 'initial'])
    );
    const result = validateAiKitLook({
      name: 'old-review',
      extends: 'modern',
      tokens: {
        variables: {
          ...variables,
          'permission-rule-wizard-review-radius': '0px',
          'permission-rule-wizard-review-label-weight': '500',
          'permission-rule-wizard-intro-display': 'flex',
        },
      },
    });
    expect(result.issues).toEqual([]);
  });
});
