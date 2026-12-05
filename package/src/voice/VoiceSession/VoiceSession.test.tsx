import React from 'react';
import { act } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { VoiceSession, type VoiceSessionProps } from './VoiceSession';
import type { VoiceTurn } from './voice-session';

const AGENT = { name: 'atlas', displayName: 'Atlas' };
const PERSON = { name: 'Maya' };

const TURNS: VoiceTurn[] = [
  { id: 'p1', speaker: 'person', text: 'Was April charged twice?' },
  {
    id: 'a1',
    speaker: 'agent',
    text: 'The renewal ran before the switch was applied.',
    latency: { endpoint: 175, transcribe: 70, model: 220, voice: 115, network: 45 },
  },
  { id: 'p2', speaker: 'person', text: 'Thanks. I think April was charged twice too.' },
  {
    id: 'a2',
    speaker: 'agent',
    text: 'I can see both April charges.',
    spokenWords: 2,
    latency: { endpoint: 190, transcribe: 80, model: 560, voice: 170, network: 60 },
  },
];

function renderSession(props: Partial<VoiceSessionProps> = {}) {
  return render(
    <VoiceSession agent={AGENT} person={PERSON} status="speaking" turns={TURNS} {...props} />
  );
}

describe('voice/VoiceSession', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('names the call, shows the turn, the status and the last exchange word by word', () => {
    const { container } = renderSession({ subtitle: 'Billing support' });
    expect(screen.getByRole('region', { name: 'Voice call with Atlas' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Atlas' })).toBeInTheDocument();
    expect(screen.getByText('Billing support')).toBeInTheDocument();
    expect(screen.getByText('Turn 2')).toBeInTheDocument();
    expect(screen.getAllByRole('status').some((node) => node.textContent === 'Speaking')).toBe(
      true
    );
    const lines = container.querySelectorAll('[data-speaker]');
    expect([...lines].map((line) => line.getAttribute('data-speaker'))).toEqual([
      'person',
      'agent',
    ]);
    const agentWords = lines[1].querySelectorAll('[data-said]');
    expect([...agentWords].map((word) => word.textContent)).toEqual(['I ', 'can ']);
  });

  it('announces the last line said in full, not every word', () => {
    renderSession();
    const statuses = screen.getAllByRole('status').map((node) => node.textContent);
    expect(statuses).toContain('Maya: Thanks. I think April was charged twice too.');
  });

  it('shows the latest answer against the budget with its stages', () => {
    renderSession();
    expect(screen.getByText('1,060')).toBeInTheDocument();
    expect(screen.getByText('260 ms over')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: '1,060 ms of a 800 ms budget: Endpoint 190 ms, Transcribe 80 ms, Model 560 ms, Voice 170 ms, Network 60 ms',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('Model: 560 ms, 53% of the wait')).toBeInTheDocument();
    expect(screen.getByText('P50 843 ms')).toBeInTheDocument();
    expect(screen.getByText('2 turns')).toBeInTheDocument();
  });

  it('says how much time is left under the budget and measures while the agent thinks', () => {
    const turns = TURNS.slice(0, 2);
    const { rerender } = render(
      <VoiceSession agent={AGENT} person={PERSON} status="listening" turns={turns} />
    );
    expect(screen.getByText('175 ms under')).toBeInTheDocument();
    rerender(<VoiceSession agent={AGENT} person={PERSON} status="thinking" turns={turns} />);
    expect(screen.getByText('Measuring')).toBeInTheDocument();
  });

  it('highlights one stage of the legend on hover and keeps the legend out of the tab order', async () => {
    const user = userEvent.setup({ delay: null });
    const { container } = renderSession({ onBargeIn: () => {} });
    const model = screen.getByText('Model: 560 ms, 53% of the wait').closest('li');
    expect(model).not.toBeNull();
    await user.hover(model as HTMLElement);
    expect(model).toHaveAttribute('data-hot');
    expect(container.querySelector('[data-stage="endpoint"][data-dim]')).not.toBeNull();
    await user.unhover(model as HTMLElement);
    expect(model).not.toHaveAttribute('data-hot');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Barge in' })).toHaveFocus();
  });

  it('shows the number through a custom formatMs and a dash before the first answer', () => {
    renderSession({ formatMs: (ms) => `${(ms / 1000).toFixed(2)} s` });
    expect(screen.getByText('1.06 s')).toBeInTheDocument();
    expect(screen.queryByText('ms')).not.toBeInTheDocument();
  });

  it('leaves the turn and the budget mark out while connecting', () => {
    const { container } = render(<VoiceSession agent={AGENT} status="connecting" />);
    expect(screen.queryByText('Turn 1')).not.toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(container.querySelector('[class*="budget"]')).toBeNull();
  });

  it('pauses and barges in through its buttons, and stops the call time while paused', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onPausedChange = jest.fn();
    const onBargeIn = jest.fn();
    const startedAt = Date.now() - 99_000;
    renderSession({ startedAt, onPausedChange, onBargeIn });
    expect(screen.getByText('01:39')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(screen.getByText('01:41')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(onPausedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getAllByRole('status').some((node) => node.textContent === 'Paused')).toBe(true);
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(screen.getByText('01:41')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Barge in' }));
    expect(onBargeIn).toHaveBeenCalledTimes(1);
  });

  it('drops the actions when the call ended', () => {
    renderSession({
      status: 'ended',
      onPausedChange: () => {},
      onBargeIn: () => {},
      mic: { state: 'idle', onToggle: () => {} },
    });
    expect(screen.queryByRole('button', { name: 'Pause' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Barge in' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Dictation' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('status').some((node) => node.textContent === 'Call ended')).toBe(
      true
    );
  });

  it('waits for the first answer and invites speech while empty', () => {
    render(<VoiceSession agent={AGENT} status="connecting" />);
    expect(screen.getByText('The words show up here as they are spoken.')).toBeInTheDocument();
    expect(screen.getByText('Waiting for the first answer.')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('0 turns')).toBeInTheDocument();
  });

  it('marks an interrupted turn and hides the transcript on request', () => {
    const turns: VoiceTurn[] = [...TURNS.slice(0, 3), { ...TURNS[3], interrupted: true }];
    const { rerender } = render(
      <VoiceSession agent={AGENT} person={PERSON} status="listening" turns={turns} />
    );
    expect(screen.getByText('Interrupted')).toBeInTheDocument();
    rerender(
      <VoiceSession
        agent={AGENT}
        person={PERSON}
        status="listening"
        turns={turns}
        showTranscript={false}
      />
    );
    expect(screen.queryByText('Interrupted')).not.toBeInTheDocument();
  });

  it('anchors a finished line at its start, a line being said at its words, a cut line at its end', () => {
    const { container, rerender } = renderSession();
    const anchors = () =>
      [...container.querySelectorAll('[data-anchor]')].map((el) => el.getAttribute('data-anchor'));
    expect(anchors()).toEqual(['start', 'said']);
    rerender(
      <VoiceSession
        agent={AGENT}
        person={PERSON}
        status="listening"
        turns={[...TURNS.slice(0, 3), { ...TURNS[3], interrupted: true }]}
      />
    );
    expect(anchors()).toEqual(['start', 'end']);
  });

  it('shows a connection error with retry', async () => {
    const user = userEvent.setup({ delay: null });
    const onRetry = jest.fn();
    renderSession({ error: 'Connection lost', onRetry });
    expect(screen.getByText('Connection lost')).toBeInTheDocument();
    expect(screen.getByText('Disconnected')).toBeInTheDocument();
    expect(screen.queryByText('Speaking')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('opens the settings and keeps the menu open for check items', async () => {
    const user = userEvent.setup({ delay: null });
    const onTranscript = jest.fn();
    const onCopy = jest.fn();
    renderSession({
      settings: [
        {
          title: 'Call',
          items: [
            { id: 'transcript', label: 'Show transcript', checked: true, onSelect: onTranscript },
            { id: 'record', label: 'Record call', checked: false },
          ],
        },
        {
          title: 'Latency budget',
          exclusive: true,
          items: [
            { id: 'b600', label: '600 ms', checked: false },
            { id: 'b800', label: '800 ms', checked: true },
          ],
        },
        { items: [{ id: 'copy', label: 'Copy transcript', onSelect: onCopy }] },
      ],
    });
    await user.click(screen.getByRole('button', { name: 'Call settings' }));
    const check = await screen.findByRole('menuitemcheckbox', { name: 'Show transcript' });
    expect(check).toHaveAttribute('aria-checked', 'true');
    expect(check).toHaveAttribute('type', 'button');
    expect(screen.getByRole('menuitemcheckbox', { name: 'Record call' })).toHaveAttribute(
      'aria-checked',
      'false'
    );
    expect(screen.getByRole('menuitemradio', { name: '800 ms' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(screen.getByRole('menuitemradio', { name: '600 ms' })).toHaveAttribute(
      'aria-checked',
      'false'
    );
    await user.click(check);
    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('menuitem', { name: 'Copy transcript' })).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Copy transcript' }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('renders the microphone and takes labels and a money-free format', () => {
    renderSession({
      mic: { state: 'idle', onToggle: () => {} },
      formatMs: (ms) => `${(ms / 1000).toFixed(2)} s`,
      labels: { turn: (index) => `Ход ${index}`, bargeIn: 'Перебить' },
      onBargeIn: () => {},
    });
    expect(screen.getByRole('button', { name: 'Dictation' })).toBeInTheDocument();
    expect(screen.getByText('Ход 2')).toBeInTheDocument();
    expect(screen.getByText('0.26 s over')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Перебить' })).toBeInTheDocument();
  });
});
