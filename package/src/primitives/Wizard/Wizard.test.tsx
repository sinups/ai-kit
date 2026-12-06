import React from 'react';
import { Autocomplete, Select, TagsInput, TextInput } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import type { WizardStep } from './wizard-state';
import { Wizard } from './Wizard';
import { WizardModal } from './WizardModal';
import {
  WizardChoiceCards,
  WizardReview,
  WizardSuccess,
  WizardTagsInput,
  WizardTextInput,
} from './WizardFields';

type Values = { name: string; remote: boolean; url: string };

const INITIAL: Values = { name: '', remote: false, url: '' };

const STEPS: WizardStep<Values>[] = [
  {
    id: 'name',
    label: 'Name',
    validate: (values) => (values.name ? null : { name: 'Name is required' }),
    render: ({ values, setValue, errors }) => (
      <TextInput
        label="Server name"
        value={values.name}
        error={errors.name}
        onChange={(event) => setValue('name', event.currentTarget.value)}
      />
    ),
  },
  { id: 'url', label: 'URL', when: (values) => values.remote, render: () => <div>URL step</div> },
  { id: 'confirm', label: 'Confirm', render: ({ values }) => <div>Confirm {values.name}</div> },
];

describe('primitives/Wizard', () => {
  it('blocks moving forward until the step is valid', async () => {
    render(<Wizard steps={STEPS} initialValues={INITIAL} onComplete={jest.fn()} />);

    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Name is required')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Server name'), 'files');
    expect(screen.queryByText('Name is required')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Confirm files')).toBeInTheDocument();
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument();
  });

  it('shows conditional steps, goes back and completes with the values', async () => {
    const onComplete = jest.fn();
    render(
      <Wizard
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs', remote: true }}
        onComplete={onComplete}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('URL step')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Server name')).toHaveValue('fs');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).toHaveBeenCalledWith({ name: 'fs', remote: true, url: '' });
  });

  it('waits for async validation', async () => {
    let resolve: (value: null) => void = () => {};
    const steps: WizardStep<Values>[] = [
      { ...STEPS[0], validate: () => new Promise((done) => (resolve = done)) },
      STEPS[2],
    ];
    render(<Wizard steps={steps} initialValues={INITIAL} onComplete={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    const next = screen.getByRole('button', { name: 'Next' });
    expect(next).toHaveAttribute('aria-disabled', 'true');
    await waitFor(() => expect(next).toHaveAttribute('data-pending', 'true'));
    expect(next).toHaveAttribute('aria-busy', 'true');
    expect(next).not.toBeDisabled();
    resolve(null);
    expect(await screen.findByText('Step 2 of 2')).toBeInTheDocument();
  });

  it('renders a review step and shows a rejected completion in an alert', async () => {
    const onComplete = jest.fn().mockRejectedValue(new Error('Server is unreachable'));
    render(
      <Wizard
        steps={[STEPS[2]]}
        initialValues={{ ...INITIAL, name: 'db' }}
        review={(values) => <div>Review {values.name}</div>}
        labels={{ finish: 'Create' }}
        onComplete={onComplete}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Review db')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('Server is unreachable')).toBeInTheDocument();
  });

  it('marks passed steps as completed in linear mode', async () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    const nameStep = screen.getByRole('button', { name: /Name/ });
    expect(nameStep).toHaveAttribute('data-completed', 'true');
    expect(nameStep).not.toHaveAttribute('data-unverified');
  });

  it('uses the stepper to return to visited steps only', async () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );

    const confirmStep = screen.getByRole('button', { name: /Confirm/ });
    await userEvent.click(confirmStep);
    expect(screen.getByLabelText('Server name')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(screen.getByLabelText('Server name')).toBeInTheDocument();
  });

  it('moves focus into the step content only after a step change', async () => {
    render(
      <Wizard steps={STEPS} initialValues={{ ...INITIAL, name: 'fs' }} onComplete={jest.fn()} />
    );
    expect(document.body).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Confirm', { selector: 'p' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Server name')).toHaveFocus();
  });

  it('skips an optional step without validating it', async () => {
    const validate = jest.fn(() => ({ token: 'Invalid token' }));
    const onComplete = jest.fn();
    const steps: WizardStep<Values>[] = [
      {
        id: 'token',
        label: 'Token',
        optional: true,
        validate,
        render: () => <div>Token step</div>,
      },
      STEPS[2],
    ];
    render(
      <Wizard
        orientation="horizontal"
        steps={steps}
        initialValues={{ ...INITIAL, name: 'fs' }}
        labels={{ skip: 'Not now' }}
        onComplete={onComplete}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(validate).not.toHaveBeenCalled();
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Not now' })).not.toBeInTheDocument();
    expect(screen.queryByText('Invalid token')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Token/ }));
    expect(screen.getByText('Token step')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Confirm/ }));
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('jumps to any step and validates every step on finish when non-linear', async () => {
    const onComplete = jest.fn();
    render(
      <Wizard
        nonLinear
        orientation="horizontal"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={onComplete}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /Confirm/ }));
    expect(screen.queryByLabelText('Server name')).not.toBeInTheDocument();
    const nameStep = screen.getByRole('button', { name: /Name/ });
    expect(nameStep).toHaveAttribute('data-unverified', 'true');
    expect(nameStep).toHaveTextContent('1');
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByText('Name is required')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Server name'), 'fs');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: /Name/ })).not.toHaveAttribute('data-unverified');
    await userEvent.click(screen.getByRole('button', { name: /Name/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).toHaveBeenCalledWith({ ...INITIAL, name: 'fs' });
  });

  it('offers a step menu in the compact header when non-linear', async () => {
    render(
      <Wizard
        nonLinear
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Go to step' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '2. Confirm' }));
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();
  });

  it('keeps the linear stepper and hides the step menu by default', () => {
    render(<Wizard steps={STEPS} initialValues={INITIAL} onComplete={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Go to step' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Finish' })).not.toBeInTheDocument();
  });

  it('calls onCancel and onClose when the modal wizard is cancelled', async () => {
    const onCancel = jest.fn();
    const onClose = jest.fn();
    render(
      <WizardModal
        opened
        title="Add server"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={jest.fn()}
        onCancel={onCancel}
        onClose={onClose}
      />
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape while the modal wizard is completing', async () => {
    let finish: () => void = () => {};
    const onComplete = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    const onCancel = jest.fn();
    const onClose = jest.fn();
    render(
      <WizardModal
        opened
        title="Add server"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'files' }}
        onComplete={onComplete}
        onCancel={onCancel}
        onClose={onClose}
      />
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).toHaveBeenCalledTimes(1);

    await userEvent.keyboard('{Escape}');
    expect(onCancel).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    finish();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled());
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('labels the step content by the step heading', () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={jest.fn()}
      />
    );
    expect(screen.getByRole('group', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Name' })).not.toHaveAttribute('aria-label');
    expect(screen.getByLabelText('Server name')).toHaveAttribute('id');
  });
  it('blocks navigation, cancel and fields while busy', async () => {
    const onCancel = jest.fn();
    const { rerender } = render(
      <Wizard
        busy
        orientation="horizontal"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
        onCancel={onCancel}
      />
    );

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Server name' })).toBeDisabled();

    rerender(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
        onCancel={onCancel}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();

    rerender(
      <Wizard
        busy
        orientation="horizontal"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
        onCancel={onCancel}
      />
    );
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Finish' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();
  });

  it('keeps the modal close button working while busy', async () => {
    const onClose = jest.fn();
    render(
      <WizardModal
        busy
        opened
        title="Add server"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={jest.fn()}
        onClose={onClose}
      />
    );

    const dialog = await screen.findByRole('dialog');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await userEvent.click(dialog.querySelector('.mantine-Modal-close') as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('scrolls only the step content inside the modal and keeps inline wizards unchanged', async () => {
    const { unmount } = render(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={jest.fn()}
      />
    );
    expect(document.querySelector('[data-scroll-content]')).toBeNull();
    unmount();

    render(
      <WizardModal
        opened
        orientation="horizontal"
        title="Add server"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={jest.fn()}
        onClose={jest.fn()}
      />
    );
    const dialog = await screen.findByRole('dialog');
    const root = dialog.querySelector('[data-scroll-content]') as HTMLElement;
    const scroller = root.querySelector('[data-step-scroll]') as HTMLElement;
    expect(scroller).toContainElement(screen.getByLabelText('Server name'));
    expect(scroller).not.toContainElement(screen.getByRole('button', { name: 'Next' }));
    expect(scroller).not.toContainElement(screen.getByRole('button', { name: 'Cancel' }));
    expect(scroller).not.toContainElement(root.querySelector('[data-wizard-steps]') as HTMLElement);
  });
  it('keeps the step and its buttons mounted when the layout changes', async () => {
    function Switcher() {
      const [vertical, setVertical] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setVertical(true)}>
            Switch layout
          </button>
          <Wizard
            orientation={vertical ? 'vertical' : 'horizontal'}
            steps={STEPS}
            initialValues={INITIAL}
            onComplete={jest.fn()}
          />
        </>
      );
    }
    const { container } = render(<Switcher />);
    const next = screen.getByRole('button', { name: 'Next' });
    const field = screen.getByLabelText('Server name');

    await userEvent.click(screen.getByRole('button', { name: 'Switch layout' }));
    expect(container.querySelector('[data-layout="vertical"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Next' })).toBe(next);
    expect(screen.getByLabelText('Server name')).toBe(field);
  });

  it('continues on Enter, focuses the first invalid field and marks the current step', async () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={INITIAL}
        onComplete={jest.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /Name/ })).toHaveAttribute('aria-current', 'step');
    await userEvent.click(screen.getByRole('button', { name: /Confirm/ }));
    screen.getByLabelText('Server name').focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByLabelText('Server name')).toHaveFocus();

    await userEvent.type(screen.getByLabelText('Server name'), 'fs{Enter}');
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Step 2 of 2: Confirm')
    );
  });

  it('shows the submitting label, then the success view, and resets', async () => {
    let finish: () => void = () => {};
    const onComplete = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    render(
      <Wizard
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        labels={{ submitting: 'Creating…' }}
        onComplete={onComplete}
        success={(values, reset) => (
          <WizardSuccess title={`${values.name} is ready`}>
            <button type="button" onClick={reset}>
              Start over
            </button>
          </WizardSuccess>
        )}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    const creating = screen.getByRole('button', { name: 'Creating…' });
    expect(creating).toHaveAttribute('aria-disabled', 'true');
    expect(creating).toHaveAttribute('data-pending', 'true');
    expect(creating).not.toBeDisabled();
    expect(creating).toHaveFocus();
    await userEvent.click(creating);
    expect(onComplete).toHaveBeenCalledTimes(1);
    finish();
    expect(await screen.findByText('fs is ready')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByLabelText('Server name')).toHaveValue('fs');
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
  });

  it('follows a controlled step and reports step changes', async () => {
    const onStepChange = jest.fn();
    const { rerender } = render(
      <Wizard
        step="confirm"
        onStepChange={onStepChange}
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onStepChange).toHaveBeenCalledWith('name');
    expect(screen.getByText('Confirm fs')).toBeInTheDocument();

    rerender(
      <Wizard
        step="name"
        onStepChange={onStepChange}
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );
    expect(screen.getByLabelText('Server name')).toHaveValue('fs');
  });

  it('starts at initialStep and shows the step heading', () => {
    render(
      <Wizard
        initialStep="confirm"
        steps={[
          STEPS[0],
          { ...STEPS[2], heading: 'Check the server', description: 'Nothing is saved yet.' },
        ]}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );
    expect(screen.getByRole('heading', { name: 'Check the server' })).toBeInTheDocument();
    expect(screen.getByText('Nothing is saved yet.')).toBeInTheDocument();
  });

  it('shows no pending state for a validation that settles at once', async () => {
    render(<Wizard steps={STEPS} initialValues={INITIAL} onComplete={jest.fn()} />);
    const next = screen.getByRole('button', { name: 'Next' });

    await userEvent.click(next);
    await new Promise((done) => setTimeout(done, 200));
    expect(next).not.toHaveAttribute('data-pending');
    expect(next).not.toHaveAttribute('aria-disabled');
  });

  it('focuses the invalid field and links its message after a failed Continue', async () => {
    render(<Wizard steps={STEPS} initialValues={INITIAL} onComplete={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    const field = screen.getByLabelText('Server name');
    expect(field).toHaveFocus();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Name is required');
  });

  it('tells screen readers which steps are completed', async () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={STEPS}
        initialValues={{ ...INITIAL, name: 'fs' }}
        onComplete={jest.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /Name/ })).not.toHaveAccessibleName(/completed/);
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: /^Name\s*, completed$/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Confirm/ })).not.toHaveAccessibleName(/completed/);
  });

  it('marks the direction of the step change and alternates the shake', async () => {
    const { container } = render(
      <Wizard steps={STEPS} initialValues={INITIAL} onComplete={jest.fn()} />
    );
    const content = () => container.querySelector('[data-step]') as HTMLElement;

    expect(content()).toHaveAttribute('data-direction', 'forward');
    expect(content()).not.toHaveAttribute('data-shake');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(content()).toHaveAttribute('data-shake', 'odd');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(content()).toHaveAttribute('data-shake', 'even');

    await userEvent.type(screen.getByLabelText('Server name'), 'fs');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(content()).toHaveAttribute('data-direction', 'forward');
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(content()).toHaveAttribute('data-direction', 'back');
  });

  it('follows controlled values and reports every change', async () => {
    const onValuesChange = jest.fn();
    function Controlled() {
      const [values, setValues] = React.useState(INITIAL);
      return (
        <Wizard
          steps={STEPS}
          initialValues={INITIAL}
          values={values}
          onValuesChange={(next) => {
            onValuesChange(next);
            setValues(next);
          }}
          onComplete={jest.fn()}
        />
      );
    }
    render(<Controlled />);

    await userEvent.type(screen.getByLabelText('Server name'), 'ab');
    expect(onValuesChange).toHaveBeenLastCalledWith({ ...INITIAL, name: 'ab' });
    expect(screen.getByLabelText('Server name')).toHaveValue('ab');
  });

  it('keeps the hidden step list out of the tab order in the compact layout', () => {
    render(<Wizard steps={STEPS} initialValues={INITIAL} onComplete={jest.fn()} />);
    const list = document.querySelector('[data-wizard-steps]') as HTMLElement;
    for (const button of Array.from(list.querySelectorAll('button'))) {
      expect(button).toHaveAttribute('tabindex', '-1');
    }
  });
});

type Workspace = { name: string; slug: string; emails: string[]; plan: string };

const WORKSPACE_STEPS: WizardStep<Workspace>[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    validate: (values) => (values.slug ? null : { slug: 'Pick an address' }),
    render: () => (
      <>
        <WizardTextInput name="name" label="Workspace name" />
        <WizardTextInput
          name="slug"
          label="Workspace URL"
          prefix="acme.app/"
          description="Lowercase letters only"
        />
      </>
    ),
  },
  {
    id: 'team',
    label: 'Team',
    render: () => <WizardTagsInput name="emails" label="Email addresses" optional />,
  },
  {
    id: 'plan',
    label: 'Plan',
    render: () => (
      <WizardChoiceCards
        name="plan"
        label="Plan"
        options={[
          { value: 'free', title: 'Free', aside: '$0' },
          { value: 'pro', title: 'Pro', aside: '$12 / seat', badge: 'Popular' },
        ]}
      />
    ),
  },
  {
    id: 'review',
    label: 'Review',
    render: ({ values }) => (
      <WizardReview
        rows={[
          {
            label: 'Workspace',
            value: values.name,
            detail: `acme.app/${values.slug}`,
            step: 'workspace',
          },
          { label: 'Plan', value: values.plan, step: 'plan' },
        ]}
      />
    ),
  },
];

describe('primitives/Wizard fields', () => {
  it('binds the fields to the wizard values and errors', async () => {
    const onComplete = jest.fn();
    render(
      <Wizard
        orientation="horizontal"
        steps={WORKSPACE_STEPS}
        initialValues={{ name: '', slug: '', emails: [], plan: 'free' }}
        onComplete={onComplete}
      />
    );

    expect(screen.getByText('acme.app/')).toBeInTheDocument();
    expect(screen.getByText('Lowercase letters only')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByLabelText('Workspace URL')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Pick an address')).toBeInTheDocument();
    expect(screen.queryByText('Lowercase letters only')).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Workspace name'), 'Northwind');
    await userEvent.type(screen.getByLabelText('Workspace URL'), 'northwind');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Optional')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('combobox'), 'maya@northwind.studio,');
    expect(screen.getByText('maya@northwind.studio')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');

    await userEvent.click(screen.getByRole('radio', { name: /Pro/ }));
    expect(screen.getByRole('radio', { name: /Pro/ })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('acme.app/northwind')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit: Workspace' })).toHaveTextContent('Edit');
    await userEvent.click(screen.getByRole('button', { name: 'Edit: Plan' }));
    expect(screen.getByRole('radio', { name: /Pro/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onComplete).toHaveBeenCalledWith({
      name: 'Northwind',
      slug: 'northwind',
      emails: ['maya@northwind.studio'],
      plan: 'pro',
    });
  });

  it('focuses the step heading, not an Edit button, on the review step', async () => {
    render(
      <Wizard
        orientation="horizontal"
        initialStep="plan"
        steps={WORKSPACE_STEPS.map((step) =>
          step.id === 'review' ? { ...step, heading: 'Check everything' } : step
        )}
        initialValues={{ name: 'Acme', slug: 'acme', emails: [], plan: 'free' }}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Check everything' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Edit: Workspace' })).toHaveAttribute(
      'type',
      'button'
    );
  });

  it('focuses the chosen card when a step opens and moves the choice with arrows', async () => {
    render(
      <Wizard
        orientation="horizontal"
        initialStep="team"
        steps={WORKSPACE_STEPS}
        initialValues={{ name: 'Acme', slug: 'acme', emails: [], plan: 'free' }}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('radio', { name: /Free/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Pro/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('adds a typed address on Enter in the chip field instead of continuing', async () => {
    render(
      <Wizard
        orientation="horizontal"
        initialStep="team"
        steps={WORKSPACE_STEPS}
        initialValues={{ name: 'Acme', slug: 'acme', emails: [], plan: 'free' }}
        onComplete={jest.fn()}
      />
    );

    await userEvent.type(screen.getByRole('combobox'), 'maya@acme.dev{Enter}');
    expect(screen.getByText('maya@acme.dev')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /Free/ })).not.toBeInTheDocument();
  });

  it('refuses to render a field outside a wizard step', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<WizardTextInput name="name" />)).toThrow('inside a Wizard step');
    jest.restoreAllMocks();
  });
  it('moves focus to the step heading when the first field opens its list on focus', async () => {
    const steps: WizardStep<{ tool: string }>[] = [
      { id: 'intro', label: 'Intro', render: () => <div>Intro</div> },
      {
        id: 'tool',
        label: 'Tool',
        heading: 'Which tool?',
        render: ({ values, setValue }) => (
          <Autocomplete
            label="Tool"
            data-opens-list-on-focus
            data={['Bash', 'Read']}
            value={values.tool}
            onChange={(tool) => setValue('tool', tool)}
          />
        ),
      },
    ];
    render(
      <Wizard
        orientation="horizontal"
        steps={steps}
        initialValues={{ tool: '' }}
        onComplete={jest.fn()}
      />
    );

    const focused: string[] = [];
    const track = (event: FocusEvent) => focused.push((event.target as HTMLElement).tagName);
    document.addEventListener('focusin', track);
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    document.removeEventListener('focusin', track);
    expect(screen.getByRole('heading', { name: 'Which tool?' })).toHaveFocus();
    expect(focused).not.toContain('INPUT');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('focuses the step content when a list field comes first and the step has no heading', async () => {
    const steps: WizardStep<{ tool: string }>[] = [
      { id: 'intro', label: 'Intro', render: () => <div>Intro</div> },
      {
        id: 'tool',
        label: 'Tool',
        render: ({ values, setValue }) => (
          <Autocomplete
            label="Tool"
            data-opens-list-on-focus
            data={['Bash', 'Read']}
            value={values.tool}
            onChange={(tool) => setValue('tool', tool)}
          />
        ),
      },
    ];
    render(
      <Wizard
        orientation="horizontal"
        steps={steps}
        initialValues={{ tool: '' }}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('group', { name: 'Tool' })).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it.each([
    ['Select', Select],
    ['TagsInput', TagsInput],
  ] as const)('keeps focus on a first %s field, which opens nothing on focus', async (_, Field) => {
    const steps: WizardStep<Values>[] = [
      STEPS[2],
      {
        id: 'pick',
        label: 'Pick',
        heading: 'Pick a tool',
        render: () => <Field label="Tool" data={['Bash', 'Read']} />,
      },
    ];
    render(
      <Wizard
        orientation="horizontal"
        steps={steps}
        initialValues={INITIAL}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByLabelText('Tool', { selector: 'input' })).toHaveFocus();
  });

  it('keeps focus on a first field that opens nothing', async () => {
    const steps: WizardStep<Values>[] = [
      STEPS[2],
      { ...STEPS[0], id: 'again', heading: 'Name it' },
    ];
    render(
      <Wizard
        orientation="horizontal"
        steps={steps}
        initialValues={INITIAL}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByLabelText('Server name')).toHaveFocus();
  });

  it('keeps Back, Cancel and Skip quiet so only the main button is filled', async () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={[STEPS[2], { ...STEPS[0], id: 'later', optional: true }]}
        initialValues={INITIAL}
        onCancel={jest.fn()}
        onComplete={jest.fn()}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    for (const name of ['Back', 'Cancel', 'Skip']) {
      expect(screen.getByRole('button', { name })).toHaveAttribute('data-variant', 'subtle');
    }
  });

  it('shows a step icon without the number dot and the review heading', async () => {
    render(
      <Wizard
        orientation="horizontal"
        steps={[{ ...STEPS[2], icon: <svg data-testid="step-icon" /> }]}
        initialValues={INITIAL}
        review={() => <div>Summary</div>}
        reviewHeading="Check it"
        reviewDescription="Nothing is saved yet."
        onComplete={jest.fn()}
      />
    );

    const marker = screen.getByTestId('step-icon').parentElement as HTMLElement;
    expect(marker.textContent).toBe('');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Check it' })).toBeInTheDocument();
    expect(screen.getByText('Nothing is saved yet.')).toBeInTheDocument();
  });
});
