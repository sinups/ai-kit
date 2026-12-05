import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, waitFor } from '@testing-library/react';
import type { RecommendationOption } from './recommendation-card';
import { RecommendationCard } from './RecommendationCard';

const OPTIONS: RecommendationOption[] = [
  {
    id: 'incremental',
    label: 'Incremental sync',
    reason: 'Only 4% of rows changed since yesterday.',
    signal: 3,
  },
  { id: 'full', label: 'Full refresh', reason: 'Rebuilds every table.', signal: 1 },
  { id: 'skip', label: 'Skip tonight', reason: 'Nothing runs until tomorrow.', signal: 0 },
];

describe('RecommendationCard', () => {
  it('shows the recommended option with its reason, signal and accept button', () => {
    render(<RecommendationCard options={OPTIONS} />);
    expect(screen.getByRole('region', { name: 'Smart recommendation' })).toBeInTheDocument();
    expect(screen.getByText('Only 4% of rows changed since yesterday.')).toBeInTheDocument();
    expect(screen.getByText('Strong signal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept incremental sync' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alternatives' })).toBeInTheDocument();
    expect(screen.queryByText('Alternative')).not.toBeInTheDocument();
  });

  it('folds and unfolds the reason from the header', async () => {
    render(<RecommendationCard options={OPTIONS} />);
    const header = screen.getByRole('button', { name: /Smart recommendation/ });
    expect(header).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(header.getAttribute('aria-controls')!)).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  });

  it('switches to an alternative from the menu', async () => {
    const onChange = jest.fn();
    render(<RecommendationCard options={OPTIONS} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Alternatives' }));
    const items = await screen.findAllByRole('menuitemradio');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAttribute('aria-checked', 'true');
    expect(items[0]).toHaveTextContent('Recommended');
    expect(items[1]).toHaveTextContent('Weak signal');
    await userEvent.click(items[1]);
    expect(onChange).toHaveBeenCalledWith('full', OPTIONS[1]);
    expect(screen.getByText('Rebuilds every table.')).toBeInTheDocument();
    expect(screen.getByText('Alternative')).toBeInTheDocument();
    expect(screen.getByText('Weak signal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept full refresh' })).toBeInTheDocument();
  });

  it('accepts with undo and moves focus between them', async () => {
    const onAccept = jest.fn();
    const onUndo = jest.fn();
    render(<RecommendationCard options={OPTIONS} onAccept={onAccept} onUndo={onUndo} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept incremental sync' }));
    expect(onAccept).toHaveBeenCalledWith(OPTIONS[0]);
    expect(screen.getAllByText('Incremental sync accepted').length).toBeGreaterThan(0);
    const undo = screen.getByRole('button', { name: 'Undo' });
    await waitFor(() => expect(undo).toHaveFocus());
    expect(screen.queryByRole('button', { name: 'Alternatives' })).not.toBeInTheDocument();
    await userEvent.click(undo);
    expect(onUndo).toHaveBeenCalledWith(OPTIONS[0]);
    expect(screen.getByRole('status')).toHaveTextContent('Incremental sync undone');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Accept incremental sync' })).toHaveFocus()
    );
  });

  it('follows controlled value and acceptedId', async () => {
    function Controlled() {
      const [value, setValue] = useState('incremental');
      const [acceptedId, setAcceptedId] = useState<string | null>(null);
      return (
        <RecommendationCard
          options={OPTIONS}
          value={value}
          onChange={setValue}
          acceptedId={acceptedId}
          onAccept={(option) => setAcceptedId(option.id)}
          onUndo={() => setAcceptedId(null)}
        />
      );
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole('button', { name: 'Alternatives' }));
    await userEvent.click((await screen.findAllByRole('menuitemradio'))[2]);
    await userEvent.click(screen.getByRole('button', { name: 'Accept skip tonight' }));
    expect(screen.getAllByText('Skip tonight accepted').length).toBeGreaterThan(0);
    expect(screen.getByText('No signal')).toBeInTheDocument();
  });

  it('waits for acceptedId when it is controlled', async () => {
    const onAccept = jest.fn();
    render(<RecommendationCard options={OPTIONS} acceptedId={null} onAccept={onAccept} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept incremental sync' }));
    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  function Saving({ fails = false }: { fails?: boolean }) {
    const [acceptedId, setAcceptedId] = useState<string | null>(null);
    const [accepting, setAccepting] = useState(false);
    return (
      <>
        <RecommendationCard
          options={OPTIONS}
          acceptedId={acceptedId}
          accepting={accepting}
          onAccept={() => setAccepting(true)}
        />
        <button type="button" onClick={() => setAccepting(false)}>
          fail
        </button>
        <button
          type="button"
          onClick={() => {
            setAccepting(false);
            if (!fails) {
              setAcceptedId('incremental');
            }
          }}
        >
          finish
        </button>
        <button type="button" onClick={() => setAcceptedId('incremental')}>
          later
        </button>
      </>
    );
  }

  it('announces and moves focus only once a controlled accept lands', async () => {
    render(<Saving />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept incremental sync' }));
    expect(screen.getByRole('status')).toHaveTextContent('');
    fireEvent.click(screen.getByRole('button', { name: 'finish' }));
    expect(screen.getByRole('status')).toHaveTextContent('Incremental sync accepted');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus());
  });

  it('keeps focus in the card while the accept is saved and gives it back when it fails', async () => {
    render(<Saving fails />);
    const accept = screen.getByRole('button', { name: 'Accept incremental sync' });
    accept.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('region', { name: 'Smart recommendation' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'fail' }));
    expect(accept).toHaveFocus();
  });

  it('forgets the focus move when a controlled save fails', async () => {
    render(<Saving fails />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept incremental sync' }));
    fireEvent.click(screen.getByRole('button', { name: 'finish' }));
    (document.activeElement as HTMLElement).blur();
    fireEvent.click(screen.getByRole('button', { name: 'later' }));
    expect(screen.getByRole('status')).toHaveTextContent('Incremental sync accepted');
    expect(screen.getByRole('button', { name: 'Undo' })).not.toHaveFocus();
  });

  it('keeps focus in the card when there is no Undo', async () => {
    render(<RecommendationCard options={OPTIONS} withUndo={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept incremental sync' }));
    await waitFor(() =>
      expect(screen.getByTitle('Incremental sync accepted').parentElement).toHaveFocus()
    );
  });

  it('hides Undo when withUndo is off and Alternatives with a single option', () => {
    const { rerender } = render(
      <RecommendationCard options={OPTIONS} defaultAcceptedId="full" withUndo={false} />
    );
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
    expect(screen.getByText('Full refresh accepted')).toBeInTheDocument();
    rerender(<RecommendationCard options={[OPTIONS[0]]} />);
    expect(screen.queryByRole('button', { name: 'Alternatives' })).not.toBeInTheDocument();
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<RecommendationCard options={[]} loading />);
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Loading recommendation');
    expect(screen.queryByRole('button', { name: /Accept/ })).not.toBeInTheDocument();
    rerender(<RecommendationCard options={[]} />);
    expect(screen.getByText('Nothing to recommend right now')).toBeInTheDocument();
    rerender(<RecommendationCard options={OPTIONS} error="Could not load" onRetry={onRetry} />);
    expect(screen.getByText('Could not load')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels, a title and a loader while accepting', () => {
    render(
      <RecommendationCard
        options={OPTIONS}
        title="Sync mode"
        accepting
        labels={{ accept: (label) => `Use ${label}`, signal: ['None', 'Low', 'Mid', 'High'] }}
      />
    );
    expect(screen.getByRole('region', { name: 'Sync mode' })).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Use Incremental sync' })).toHaveAttribute(
      'data-loading',
      'true'
    );
  });

  it('disables the actions', () => {
    render(<RecommendationCard options={OPTIONS} disabled />);
    expect(screen.getByRole('button', { name: 'Alternatives' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Accept incremental sync' })).toBeDisabled();
  });
});
