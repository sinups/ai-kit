import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { setElementWidth } from '../primitives/_testing/element-width';
import { PermissionModeSelector } from './PermissionModeSelector';
import type { PermissionMode } from './types';

function Controlled({ onChange }: { onChange?: (mode: PermissionMode) => void }) {
  const [mode, setMode] = useState<PermissionMode>('default');
  return (
    <PermissionModeSelector
      variant="segmented"
      value={mode}
      onChange={(next) => {
        setMode(next);
        onChange?.(next);
      }}
    />
  );
}

describe('permissions/PermissionModeSelector', () => {
  it('describes the selected mode and warns about bypass', async () => {
    const onChange = jest.fn();
    render(<Controlled onChange={onChange} />);

    expect(screen.getByRole('radiogroup', { name: 'Permission mode' })).toBeInTheDocument();
    expect(screen.getByText(/Ask before the first use/)).toBeInTheDocument();
    expect(screen.queryByText(/isolated environment/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: 'Bypass' }));
    expect(onChange).toHaveBeenCalledWith('bypass');
    expect(screen.getByText(/isolated environment/)).toBeInTheDocument();
  });

  it('renders a select with custom labels', () => {
    render(
      <PermissionModeSelector
        variant="select"
        value="plan"
        onChange={jest.fn()}
        labels={{ modes: { plan: { label: 'Planning', description: 'Only think' } } }}
      />
    );
    expect(screen.getByDisplayValue('Planning')).toBeInTheDocument();
    expect(screen.getByText('Only think')).toBeInTheDocument();
  });

  it('picks the segmented control or the select by its own width and the breakpoint', async () => {
    const restore = setElementWidth(400);
    try {
      const { unmount } = render(<PermissionModeSelector value="plan" onChange={jest.fn()} />);
      expect(await screen.findByRole('combobox', { name: 'Permission mode' })).toHaveValue('Plan');
      expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
      unmount();

      render(<PermissionModeSelector value="plan" onChange={jest.fn()} breakpoint={360} />);
      expect(await screen.findByRole('radio', { name: 'Plan' })).toBeChecked();
      expect(screen.getByRole('radiogroup', { name: 'Permission mode' })).toBeInTheDocument();
    } finally {
      restore();
    }
  });

  it('marks the segmented control as a tray for the looks', () => {
    render(<PermissionModeSelector variant="segmented" value="default" onChange={jest.fn()} />);
    expect(
      screen.getByRole('radiogroup', { name: 'Permission mode' }).closest('[data-variant]')
    ).toHaveAttribute('data-variant', 'tray');
  });

  it('shows the modes as pills that keep radio semantics and a hidden label', async () => {
    const onChange = jest.fn();
    render(
      <PermissionModeSelector
        variant="pills"
        value="default"
        onChange={onChange}
        modes={['default', 'acceptEdits', 'bypass']}
        withLabel={false}
        withDescription={false}
        labels={{
          modes: {
            default: { label: 'Always ask' },
            acceptEdits: { label: 'If risky' },
            bypass: { label: 'Full auto', dangerous: false },
          },
        }}
      />
    );
    const group = screen.getByRole('radiogroup', { name: 'Permission mode' });
    expect(group.closest('[data-variant]')).toHaveAttribute('data-variant', 'pills');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.queryByText('Permission mode', { selector: 'label' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: 'Full auto' }));
    expect(onChange).toHaveBeenCalledWith('bypass');
    expect(screen.queryByText(/isolated environment/)).not.toBeInTheDocument();
  });

  it('keeps the danger warning when the description is hidden', () => {
    render(
      <PermissionModeSelector
        variant="pills"
        value="bypass"
        onChange={jest.fn()}
        withDescription={false}
      />
    );
    expect(screen.getByText(/isolated environment/)).toBeInTheDocument();
    expect(screen.getByRole('radiogroup').closest('[data-variant="pills"]')).toHaveAttribute(
      'data-danger'
    );
  });

  it('marks the pills as dangerous only while a dangerous mode is selected', () => {
    render(<PermissionModeSelector variant="pills" value="plan" onChange={jest.fn()} />);
    expect(screen.getByRole('radiogroup').closest('[data-variant="pills"]')).not.toHaveAttribute(
      'data-danger'
    );
  });

  it('names the select by a hidden label', () => {
    render(
      <PermissionModeSelector
        variant="select"
        value="plan"
        onChange={jest.fn()}
        withLabel={false}
      />
    );
    expect(screen.getByRole('combobox', { name: 'Permission mode' })).toHaveValue('Plan');
  });
});
