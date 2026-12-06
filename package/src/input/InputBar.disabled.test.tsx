import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import { ContextUsage } from '../ContextUsage/ContextUsage';
import { EffortSelector } from '../model-settings/EffortSelector/EffortSelector';
import { MicButton } from '../voice/MicButton/MicButton';
import { InputBar } from './InputBar';
import { ModelPicker } from './ModelPicker';
import { ModeSelector } from './ModeSelector';

const modes = [
  { id: 'agent', label: 'Agent' },
  { id: 'plan', label: 'Plan' },
];
const models = [
  { id: 'small', name: 'Small' },
  { id: 'large', name: 'Large' },
];

describe('disabled toolbar controls', () => {
  it('ModeSelector turns its trigger off and keeps the menu closed', () => {
    render(<ModeSelector modes={modes} defaultValue="agent" disabled />);
    const trigger = screen.getByRole('button', { name: 'Select mode: Agent' });
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute('data-disabled');

    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(screen.queryByText('Plan')).not.toBeInTheDocument();
  });

  it('ModelPicker turns its trigger off and ignores a host that holds it open', () => {
    render(<ModelPicker models={models} defaultValue="small" open disabled />);
    const trigger = screen.getByRole('button', { name: 'Select model: Small' });
    expect(trigger).toBeDisabled();

    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(screen.queryByText('Large')).not.toBeInTheDocument();
  });

  it('ContextUsage keeps its details closed on click, hover and opened', () => {
    render(<ContextUsage used={1000} total={200_000} opened disabled />);
    const ring = screen.getByRole('button', { name: /Context usage/ });
    expect(ring).toBeDisabled();
    expect(ring).toHaveAttribute('aria-expanded', 'false');

    fireEvent.mouseEnter(ring);
    fireEvent.click(ring);
    expect(screen.queryByText('1k / 200k tokens · <1%')).not.toBeInTheDocument();
  });

  it('leaves the controls working when disabled is not set', () => {
    render(
      <>
        <ModeSelector modes={modes} defaultValue="agent" />
        <ModelPicker models={models} defaultValue="small" />
        <ContextUsage used={1000} total={200_000} />
      </>
    );
    expect(screen.getByRole('button', { name: 'Select mode: Agent' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Select model: Small' })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Context usage/ })).toBeEnabled();
  });

  it('a disabled InputBar turns off the kit controls in its toolbar unless they opt out', () => {
    render(
      <InputBar
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        onAttach={() => {}}
        disabled
        leftActions={<ModeSelector modes={modes} defaultValue="agent" />}
        rightActions={
          <>
            <ContextUsage used={1000} total={200_000} />
            <EffortSelector variant="inline" value="medium" onChange={() => {}} />
            <ModelPicker models={models} defaultValue="small" disabled={false} />
            <MicButton state="idle" onToggle={() => {}} />
          </>
        }
      />
    );
    expect(screen.getByRole('button', { name: 'Select mode: Agent' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Context usage/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Reasoning effort/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Dictation' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Select model: Small' })).toBeEnabled();
  });

  it('an enabled InputBar leaves its toolbar controls on', () => {
    render(
      <InputBar
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        leftActions={<ModeSelector modes={modes} defaultValue="agent" />}
        rightActions={<MicButton state="idle" onToggle={() => {}} />}
      />
    );
    expect(screen.getByRole('button', { name: 'Select mode: Agent' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Dictation' })).toBeEnabled();
  });
});
