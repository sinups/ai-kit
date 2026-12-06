import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import type { SuggestionDecisions, SuggestionSegment } from './suggestion-diff';
import { SuggestionDiff } from './SuggestionDiff';

const SEGMENTS: SuggestionSegment[] = [
  'The dashboard is now ',
  { id: 'live', remove: 'available', insert: 'live' },
  ' for all users. It loads ',
  { id: 'fast', remove: 'a lot faster than before', insert: 'twice as fast' },
  '.',
];

const focus = (element: HTMLElement) => act(() => element.focus());

const pending = () => screen.queryAllByRole('button', { name: /^Suggestion \d of \d/ });

describe('SuggestionDiff', () => {
  it('shows the header, the marks and the footer', () => {
    const { container } = render(
      <SuggestionDiff segments={SEGMENTS} instruction="Make it shorter" />
    );
    expect(
      screen.getByRole('region', { name: 'Suggested by AI Make it shorter' })
    ).toBeInTheDocument();
    expect(container.querySelector('del')).toHaveTextContent('available');
    expect(container.querySelector('ins')).toHaveTextContent('live');
    expect(pending()).toHaveLength(2);
    expect(pending()[0]).toHaveAccessibleName(
      'Suggestion 1 of 2: replace “available” with “live”. Press Y to accept, N to reject'
    );
    expect(screen.getByText('suggestions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept all' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reject all' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next suggestion' })).toBeInTheDocument();
  });

  it('takes decided and disabled suggestions out of the tab order with no role or name', () => {
    const { container, rerender } = render(
      <SuggestionDiff segments={SEGMENTS} defaultDecisions={{ live: 'accepted' }} />
    );
    const decided = container.querySelector('[data-suggestion-id="live"]')!;
    expect(decided).not.toHaveAttribute('role');
    expect(decided).not.toHaveAttribute('tabindex');
    expect(decided).not.toHaveAttribute('aria-label');
    expect(container.querySelector('[data-suggestion-id="fast"]')).toHaveAttribute('tabindex', '0');

    rerender(<SuggestionDiff segments={SEGMENTS} disabled />);
    expect(pending()).toHaveLength(0);
    expect(container.querySelector('[data-suggestion-id="fast"]')).not.toHaveAttribute(
      'aria-keyshortcuts'
    );
  });

  it('diffs original against suggested', () => {
    const { container } = render(
      <SuggestionDiff original="It is very big." suggested="It is huge." />
    );
    expect(container.querySelector('del')).toHaveTextContent('very big');
    expect(container.querySelector('ins')).toHaveTextContent('huge');
  });

  it('accepts with Y and moves focus to the next suggestion', async () => {
    const onAccept = jest.fn();
    const onChange = jest.fn();
    render(<SuggestionDiff segments={SEGMENTS} onAccept={onAccept} onChange={onChange} />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'y' });
    expect(onAccept).toHaveBeenCalledWith(SEGMENTS[1], 0);
    expect(onChange).toHaveBeenLastCalledWith(
      'The dashboard is now live for all users. It loads a lot faster than before.'
    );
    expect(pending()).toHaveLength(1);
    expect(document.activeElement).toBe(pending()[0]);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Accepted: replace “available” with “live”. 1 left'
    );
  });

  it('rejects with N and Backspace, resolves and moves focus to Undo', () => {
    const onReject = jest.fn();
    const onResolve = jest.fn();
    render(<SuggestionDiff segments={SEGMENTS} onReject={onReject} onResolve={onResolve} />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'n' });
    fireEvent.keyDown(document.activeElement!, { key: 'Backspace' });
    expect(onReject).toHaveBeenCalledTimes(2);
    expect(onResolve).toHaveBeenCalledWith(
      'The dashboard is now available for all users. It loads a lot faster than before.'
    );
    expect(screen.getByText('All changes reviewed')).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Undo' }));
  });

  it('accepts all, then undoes the batch', async () => {
    const onAcceptAll = jest.fn();
    const onUndo = jest.fn();
    render(<SuggestionDiff segments={SEGMENTS} onAcceptAll={onAcceptAll} onUndo={onUndo} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    expect(onAcceptAll).toHaveBeenCalledWith(['live', 'fast']);
    expect(pending()).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent('Accepted 2 suggestions');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalled();
    expect(pending()).toHaveLength(2);
    expect(document.activeElement).toBe(pending()[0]);
  });

  it('rejects all through the footer', async () => {
    const onRejectAll = jest.fn();
    render(<SuggestionDiff segments={SEGMENTS} onRejectAll={onRejectAll} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reject all' }));
    expect(onRejectAll).toHaveBeenCalledWith(['live', 'fast']);
  });

  it('decides through the popover without losing focus', async () => {
    const onAccept = jest.fn();
    render(<SuggestionDiff segments={SEGMENTS} onAccept={onAccept} />);
    focus(pending()[1]);
    const popover = screen.getByRole('group', { name: 'Review suggestion' });
    expect(popover).toHaveAttribute('data-open');
    fireEvent.click(screen.getByRole('button', { name: 'Accept suggestion', hidden: true }));
    expect(onAccept).toHaveBeenCalledWith(SEGMENTS[3], 1);
  });

  it('hides the popover with Escape', () => {
    render(<SuggestionDiff segments={SEGMENTS} />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(
      screen.getByRole('group', { name: 'Review suggestion', hidden: true })
    ).not.toHaveAttribute('data-open');
  });

  it('steps between suggestions with the arrows', async () => {
    render(<SuggestionDiff segments={SEGMENTS} />);
    await userEvent.click(screen.getByRole('button', { name: 'Next suggestion' }));
    expect(pending()[0]).toHaveAttribute('data-active');
    await userEvent.click(screen.getByRole('button', { name: 'Next suggestion' }));
    expect(pending()[1]).toHaveAttribute('data-active');
    await userEvent.click(screen.getByRole('button', { name: 'Previous suggestion' }));
    expect(pending()[0]).toHaveAttribute('data-active');
  });

  it('works controlled', () => {
    function Controlled() {
      const [decisions, setDecisions] = useState<SuggestionDecisions>({ live: 'accepted' });
      return (
        <>
          <SuggestionDiff
            segments={SEGMENTS}
            decisions={decisions}
            onDecisionsChange={setDecisions}
          />
          <output data-testid="decisions">{JSON.stringify(decisions)}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(pending()).toHaveLength(1);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'n' });
    expect(screen.getByTestId('decisions')).toHaveTextContent(
      '{"live":"accepted","fast":"rejected"}'
    );
  });

  it('hides the dropped side from screen readers once decided', () => {
    const { container } = render(
      <SuggestionDiff
        segments={SEGMENTS}
        defaultDecisions={{ live: 'accepted', fast: 'rejected' }}
      />
    );
    const [first, second] = container.querySelectorAll('[data-suggestion-id]');
    expect(first.querySelector('[data-side="remove"]')).toHaveAttribute('aria-hidden', 'true');
    expect(first.querySelector('[data-side="insert"]')).not.toHaveAttribute('aria-hidden');
    expect(second.querySelector('[data-side="insert"]')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('All changes reviewed')).toBeInTheDocument();
  });

  it('shows the empty, loading, error and disabled states', () => {
    const onRetry = jest.fn();
    const { rerender } = render(<SuggestionDiff original="Same." suggested="Same." />);
    expect(screen.getByText('No changes suggested')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Accept all' })).not.toBeInTheDocument();

    rerender(<SuggestionDiff segments={SEGMENTS} loading />);
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
    expect(pending()).toHaveLength(0);

    rerender(<SuggestionDiff segments={SEGMENTS} error="The model timed out" onRetry={onRetry} />);
    expect(screen.getByText('The model timed out')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<SuggestionDiff segments={SEGMENTS} disabled />);
    expect(pending()).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Accept all' })).toBeDisabled();
  });

  it('moves between suggestions with the left and right arrows', () => {
    render(<SuggestionDiff segments={SEGMENTS} />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(pending()[1]);
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(pending()[1]);
    expect(pending()).toHaveLength(2);
  });

  it('accepts with Enter', () => {
    const onAccept = jest.fn();
    render(<SuggestionDiff segments={SEGMENTS} onAccept={onAccept} />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    expect(onAccept).toHaveBeenCalledWith(SEGMENTS[1], 0);
  });

  it('keeps defaultDecisions when there is nothing to undo', () => {
    render(
      <SuggestionDiff
        segments={SEGMENTS}
        defaultDecisions={{ live: 'accepted', fast: 'rejected' }}
      />
    );
    expect(screen.getByText('All changes reviewed')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
    expect(pending()).toHaveLength(0);
  });

  it('undoes back to defaultDecisions, not to nothing', async () => {
    render(<SuggestionDiff segments={SEGMENTS} defaultDecisions={{ live: 'accepted' }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(pending()).toHaveLength(1);
    expect(pending()[0]).toHaveAttribute('data-suggestion-id', 'fast');
  });

  it('drops the undo history when the host changes controlled decisions', async () => {
    function Host() {
      const [decisions, setDecisions] = useState<SuggestionDecisions>({});
      return (
        <>
          <SuggestionDiff
            segments={SEGMENTS}
            decisions={decisions}
            onDecisionsChange={setDecisions}
          />
          <button
            type="button"
            onClick={() => setDecisions({ live: 'rejected', fast: 'rejected' })}
          >
            Reset from host
          </button>
        </>
      );
    }
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reset from host' }));
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  });

  it('keeps the undo history across its own controlled updates', async () => {
    function Host() {
      const [decisions, setDecisions] = useState<SuggestionDecisions>({});
      return (
        <SuggestionDiff
          segments={SEGMENTS}
          decisions={decisions}
          onDecisionsChange={setDecisions}
        />
      );
    }
    render(<Host />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'y' });
    fireEvent.keyDown(document.activeElement!, { key: 'n' });
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(pending()).toHaveLength(1);
    expect(pending()[0]).toHaveAttribute('data-suggestion-id', 'fast');
  });

  it('keeps the undo history when the host passes equal segments as a new array', async () => {
    function Host() {
      const [text, setText] = useState('');
      return (
        <>
          <SuggestionDiff segments={[...SEGMENTS]} onChange={setText} />
          <output>{text}</output>
        </>
      );
    }
    render(<Host />);
    focus(pending()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'y' });
    await userEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(pending()).toHaveLength(1);
    expect(pending()[0]).toHaveAttribute('data-suggestion-id', 'fast');
  });

  it('drops the undo history when the suggestions change', async () => {
    const { rerender } = render(<SuggestionDiff segments={SEGMENTS} />);
    await userEvent.click(screen.getByRole('button', { name: 'Accept all' }));
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
    rerender(
      <SuggestionDiff
        segments={['The dashboard is ', { id: 'up', remove: 'down', insert: 'up' }, '.']}
      />
    );
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  });

  it('takes labels', () => {
    render(
      <SuggestionDiff
        segments={SEGMENTS}
        labels={{ title: 'Vorschlag', acceptAll: 'Alle annehmen' }}
      />
    );
    expect(screen.getByRole('region', { name: 'Vorschlag' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alle annehmen' })).toBeInTheDocument();
  });
});
